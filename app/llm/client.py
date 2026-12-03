import json
import time
import asyncio
import logging
from typing import Any, Optional, Type, AsyncGenerator
import httpx
from pydantic import BaseModel

from app.core.config import settings
from app.llm.rate_limiter import global_rate_limiter, RateLimitError
from app.llm.cache import get_cached_or_generate, make_cache_key
from app.llm.prompts import (
    RESUME_SKILLS_PROMPT,
    JOB_REQUIREMENTS_PROMPT,
    QUIZ_QUESTIONS_PROMPT,
    LESSON_PROMPT,
    ROADMAP_PROMPT,
    INTERVIEW_QUESTIONS_PROMPT,
    INTERVIEW_SCORING_PROMPT,
    MENTOR_SYSTEM_PROMPT,
    MENTOR_SUMMARIZE_PROMPT,
)

logger = logging.getLogger(__name__)


def parse_json_response(content: str, default: Any = None) -> Any:
    """Extract JSON from an LLM response, tolerating markdown fences."""
    if not content or not isinstance(content, str):
        return default

    text = content.strip().lstrip("\ufeff")
    if text.startswith("```"):
        first_newline = text.find("\n")
        if first_newline != -1:
            text = text[first_newline + 1 :]
        if text.rstrip().endswith("```"):
            text = text.rstrip()[:-3]
        text = text.strip()

    try:
        return json.loads(text)
    except (json.JSONDecodeError, TypeError):
        pass

    # Fall back to the outermost JSON object/array in the response.
    for opener, closer in (("[", "]"), ("{", "}")):
        start = text.find(opener)
        end = text.rfind(closer)
        if start != -1 and end > start:
            try:
                return json.loads(text[start : end + 1])
            except (json.JSONDecodeError, TypeError):
                continue

    return default


class LLMError(Exception):
    pass


class LLMClient:
    def __init__(self):
        self._gemini_client: Optional[httpx.AsyncClient] = None
        self._ollama_client: Optional[httpx.AsyncClient] = None
        self._gemini_loop = None
        self._ollama_loop = None
        self._rate_limiter = global_rate_limiter
        self._primary_provider = settings.LLM_PROVIDER
        self._fallback_provider = "ollama" if self._primary_provider == "gemini" else "gemini"
        self._model = settings.LLM_MODEL
        self._ollama_model = (settings.OLLAMA_MODEL or "").strip() or None
        self._timeout = httpx.Timeout(60.0, connect=10.0)
        self._max_retries = 3

    @property
    def _has_gemini_key(self) -> bool:
        key = (settings.GEMINI_API_KEY or "").strip()
        return bool(key) and not key.lower().startswith(("your-", "your_", "replace"))

    async def _resolve_ollama_model(self) -> str:
        """Pick an installed Ollama model instead of reusing the Gemini name."""
        if self._ollama_model:
            return self._ollama_model

        configured = (self._model or "").strip()
        if configured and "gemini" not in configured.lower():
            self._ollama_model = configured
            return self._ollama_model

        try:
            client = self._get_ollama_client()
            response = await client.get(f"{settings.OLLAMA_BASE_URL}/api/tags", timeout=5.0)
            response.raise_for_status()
            models = response.json().get("models") or []
            if models:
                # Prefer the smallest installed model: large models may not fit
                # in the machine's available memory.
                models = sorted(models, key=lambda item: item.get("size") or float("inf"))
                self._ollama_model = models[0].get("name") or models[0].get("model")
        except Exception as error:
            logger.warning("Could not discover Ollama models: %s", error)

        if not self._ollama_model:
            self._ollama_model = "llama3.2"
        logger.info("Using Ollama model %s", self._ollama_model)
        return self._ollama_model

    def _get_gemini_client(self) -> httpx.AsyncClient:
        loop = asyncio.get_running_loop()
        if (
            self._gemini_client is None
            or self._gemini_client.is_closed
            or self._gemini_loop is not loop
        ):
            self._gemini_client = httpx.AsyncClient(timeout=self._timeout)
            self._gemini_loop = loop
        return self._gemini_client

    def _get_ollama_client(self) -> httpx.AsyncClient:
        loop = asyncio.get_running_loop()
        if (
            self._ollama_client is None
            or self._ollama_client.is_closed
            or self._ollama_loop is not loop
        ):
            self._ollama_client = httpx.AsyncClient(timeout=self._timeout)
            self._ollama_loop = loop
        return self._ollama_client

    async def close(self):
        if self._gemini_client and not self._gemini_client.is_closed:
            await self._gemini_client.aclose()
        if self._ollama_client and not self._ollama_client.is_closed:
            await self._ollama_client.aclose()
        self._gemini_client = None
        self._ollama_client = None
        self._gemini_loop = None
        self._ollama_loop = None

    async def _call_gemini(
        self,
        prompt: str,
        system_prompt: str = "",
        max_tokens: int = 1024,
        temperature: float = 0.7,
        response_model: Type[BaseModel] = None,
    ) -> dict:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{self._model}:generateContent"
        params = {"key": settings.GEMINI_API_KEY}

        contents = []
        if system_prompt:
            contents.append({"role": "user", "parts": [{"text": f"[System Instructions]\n{system_prompt}"}]})
        contents.append({"role": "user", "parts": [{"text": prompt}]})

        body = {
            "contents": contents,
            "generationConfig": {
                "maxOutputTokens": max_tokens,
                "temperature": temperature,
                "responseMimeType": "application/json" if response_model else "text/plain",
            },
        }

        client = self._get_gemini_client()
        response = await client.post(url, params=params, json=body)
        response.raise_for_status()
        data = response.json()

        text_content = ""
        if "candidates" in data and len(data["candidates"]) > 0:
            candidate = data["candidates"][0]
            if "content" in candidate and "parts" in candidate["content"]:
                for part in candidate["content"]["parts"]:
                    if "text" in part:
                        text_content += part["text"]

        usage_metadata = data.get("usageMetadata", {})
        prompt_tokens = usage_metadata.get("promptTokenCount", 0)
        completion_tokens = usage_metadata.get("candidatesTokenCount", 0)

        result = {
            "content": text_content,
            "prompt_tokens": prompt_tokens,
            "completion_tokens": completion_tokens,
            "provider": "gemini",
            "model": self._model,
        }

        if response_model and text_content:
            try:
                parsed = json.loads(text_content)
                result["parsed"] = response_model.model_validate(parsed) if isinstance(parsed, dict) else parsed
            except (json.JSONDecodeError, Exception) as e:
                logger.warning(f"Failed to parse JSON response: {e}")

        return result

    async def _call_ollama(
        self,
        prompt: str,
        system_prompt: str = "",
        max_tokens: int = 1024,
        temperature: float = 0.7,
        response_model: Type[BaseModel] = None,
    ) -> dict:
        url = f"{settings.OLLAMA_BASE_URL}/api/chat"
        model = await self._resolve_ollama_model()

        messages = []
        if system_prompt:
            messages.append({"role": "system", "content": system_prompt})
        messages.append({"role": "user", "content": prompt})

        body = {
            "model": model,
            "messages": messages,
            "stream": False,
            "options": {
                "num_predict": max_tokens,
                "temperature": temperature,
            },
        }

        client = self._get_ollama_client()
        response = await client.post(url, json=body)
        response.raise_for_status()
        data = response.json()

        text_content = data.get("message", {}).get("content", "")
        prompt_count = data.get("prompt_eval_count", 0)
        eval_count = data.get("eval_count", 0)

        result = {
            "content": text_content,
            "prompt_tokens": prompt_count,
            "completion_tokens": eval_count,
            "provider": "ollama",
            "model": model,
        }

        if response_model and text_content:
            try:
                parsed = json.loads(text_content)
                result["parsed"] = response_model.model_validate(parsed) if isinstance(parsed, dict) else parsed
            except (json.JSONDecodeError, Exception) as e:
                logger.warning(f"Failed to parse Ollama JSON response: {e}")

        return result

    async def _call_with_retry(
        self,
        provider: str,
        prompt: str,
        system_prompt: str = "",
        max_tokens: int = 1024,
        temperature: float = 0.7,
        response_model: Type[BaseModel] = None,
    ) -> dict:
        call_fn = self._call_gemini if provider == "gemini" else self._call_ollama
        last_error = None

        for attempt in range(self._max_retries):
            try:
                return await call_fn(prompt, system_prompt, max_tokens, temperature, response_model)
            except httpx.HTTPStatusError as e:
                last_error = e
                status_code = e.response.status_code
                if status_code == 429 or status_code >= 500:
                    if attempt < self._max_retries - 1:
                        wait_time = min(2 ** attempt, 10)
                        logger.warning(f"{provider} returned {status_code}, retrying in {wait_time}s (attempt {attempt + 1})")
                        await asyncio.sleep(wait_time)
                        continue
                raise
            except (httpx.ConnectError, httpx.ReadTimeout) as e:
                last_error = e
                if attempt < self._max_retries - 1:
                    wait_time = min(2 ** attempt, 10)
                    logger.warning(f"{provider} connection error, retrying in {wait_time}s (attempt {attempt + 1})")
                    await asyncio.sleep(wait_time)
                    continue
                raise

        raise LLMError(f"All retries exhausted for {provider}: {last_error}")

    async def _log_usage(self, feature: str, user_id: Optional[str], result: dict, success: bool):
        payload = {
            "feature": feature,
            "user_id": user_id,
            "provider": result.get("provider", "unknown"),
            "model": result.get("model", "unknown"),
            "prompt_tokens": result.get("prompt_tokens", 0),
            "completion_tokens": result.get("completion_tokens", 0),
            "total_tokens": result.get("prompt_tokens", 0) + result.get("completion_tokens", 0),
            "success": success,
            "cached": False,
        }
        try:
            from app.core.database import supabase
            supabase.table("llm_usage").insert(payload).execute()
        except Exception as e:
            # Older databases do not have llm_usage.user_id yet.
            if "user_id" in str(e):
                payload.pop("user_id", None)
                try:
                    from app.core.database import supabase
                    supabase.table("llm_usage").insert(payload).execute()
                    return
                except Exception as retry_error:
                    e = retry_error
            logger.warning(f"Failed to log LLM usage: {e}")

    async def generate(
        self,
        prompt: str,
        system_prompt: str = "",
        response_model: Type[BaseModel] = None,
        max_tokens: int = 1024,
        temperature: float = 0.7,
        feature: str = "unknown",
        user_id: str = None,
    ) -> dict:
        try:
            await self._rate_limiter.acquire()
        except RateLimitError:
            logger.warning(f"Rate limited on {feature}")
            return {"content": "", "degraded": True, "provider": "rate_limited", "tokens": 0}

        result = None
        degraded = False
        provider_used = self._primary_provider

        providers = [self._primary_provider]
        if self._fallback_provider and self._fallback_provider != self._primary_provider:
            providers.append(self._fallback_provider)

        # Don't waste time on a Gemini call when no usable key is configured.
        if not self._has_gemini_key:
            providers = [provider for provider in providers if provider != "gemini"]
        if not providers:
            providers = [self._primary_provider]

        last_error = None
        for index, provider in enumerate(providers):
            try:
                result = await self._call_with_retry(
                    provider, prompt, system_prompt, max_tokens, temperature, response_model
                )
                provider_used = provider
                degraded = index > 0
                break
            except Exception as provider_error:
                last_error = provider_error
                logger.warning(f"Provider ({provider}) failed: {provider_error}")

        if result is None:
            logger.error(f"All providers failed: {last_error}")
            await self._log_usage(feature, user_id, {"provider": "none"}, False)
            return {
                "content": "I'm having trouble right now. Please try again in a moment.",
                "degraded": True,
                "provider": "none",
                "tokens": 0,
            }

        total_tokens = result.get("prompt_tokens", 0) + result.get("completion_tokens", 0)
        await self._log_usage(feature, user_id, result, True)

        return {
            "content": result.get("content", ""),
            "degraded": degraded,
            "provider": provider_used,
            "tokens": total_tokens,
            "parsed": result.get("parsed"),
        }

    async def generate_stream(
        self,
        prompt: str,
        system_prompt: str = "",
        feature: str = "mentor",
        user_id: str = None,
    ) -> AsyncGenerator[str, None]:
        try:
            await self._rate_limiter.acquire()
        except RateLimitError:
            yield f"data: {json.dumps({'error': 'Rate limit exceeded. Please slow down.'})}\n\n"
            return

        provider = self._primary_provider
        providers = [self._primary_provider, self._fallback_provider]
        if not self._has_gemini_key:
            providers = [item for item in providers if item != "gemini"]
        if not providers:
            providers = [provider]

        for provider in providers:
            yielded = False
            try:
                async for chunk in self._stream_from_provider(provider, prompt, system_prompt):
                    yielded = True
                    yield chunk
                return
            except Exception as e:
                logger.warning(f"Stream failed on {provider}: {e}")
                if yielded:
                    # The client already received partial content; stop cleanly.
                    yield f"data: {json.dumps({'error': 'Stream interrupted'})}\n\n"
                    return

        logger.error("Stream failed on all providers")
        yield f"data: {json.dumps({'error': 'Service temporarily unavailable'})}\n\n"

    async def _stream_from_provider(self, provider: str, prompt: str, system_prompt: str) -> AsyncGenerator[str, None]:
        if provider == "gemini":
            async for chunk in self._stream_gemini(prompt, system_prompt):
                yield chunk
        else:
            async for chunk in self._stream_ollama(prompt, system_prompt):
                yield chunk

    async def _stream_gemini(self, prompt: str, system_prompt: str) -> AsyncGenerator[str, None]:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{self._model}:streamGenerateContent?alt=sse&key={settings.GEMINI_API_KEY}"

        contents = []
        if system_prompt:
            contents.append({"role": "user", "parts": [{"text": f"[System]\n{system_prompt}"}]})
        contents.append({"role": "user", "parts": [{"text": prompt}]})

        body = {
            "contents": contents,
            "generationConfig": {
                "maxOutputTokens": 2048,
                "temperature": 0.7,
            },
        }

        client = self._get_gemini_client()
        async with client.stream("POST", url, json=body) as response:
            response.raise_for_status()
            async for line in response.aiter_lines():
                if line.startswith("data: "):
                    data_str = line[6:]
                    try:
                        data = json.loads(data_str)
                        if "candidates" in data:
                            for candidate in data["candidates"]:
                                if "content" in candidate and "parts" in candidate["content"]:
                                    for part in candidate["content"]["parts"]:
                                        if "text" in part:
                                            yield f"data: {json.dumps({'content': part['text']})}\n\n"
                    except json.JSONDecodeError:
                        pass
        yield "data: [DONE]\n\n"

    async def _stream_ollama(self, prompt: str, system_prompt: str) -> AsyncGenerator[str, None]:
        url = f"{settings.OLLAMA_BASE_URL}/api/chat"
        model = await self._resolve_ollama_model()

        messages = []
        if system_prompt:
            messages.append({"role": "system", "content": system_prompt})
        messages.append({"role": "user", "content": prompt})

        body = {
            "model": model,
            "messages": messages,
            "stream": True,
            "options": {"num_predict": 2048, "temperature": 0.7},
        }

        client = self._get_ollama_client()
        async with client.stream("POST", url, json=body) as response:
            response.raise_for_status()
            async for line in response.aiter_lines():
                if line:
                    try:
                        data = json.loads(line)
                        if data.get("done"):
                            yield "data: [DONE]\n\n"
                            return
                        msg = data.get("message", {})
                        content = msg.get("content", "")
                        if content:
                            yield f"data: {json.dumps({'content': content})}\n\n"
                    except json.JSONDecodeError:
                        pass

    async def extract_resume_skills(self, resume_text: str) -> dict:
        cache_key = make_cache_key("resume_skills", resume_text[:500])

        async def _generate():
            prompt = RESUME_SKILLS_PROMPT.format(resume_text=resume_text[:4000])
            result = await self.generate(
                prompt=prompt,
                response_model=None,
                max_tokens=2048,
                temperature=0.3,
                feature="resume_parser",
            )
            content = result.get("content", "")
            data = parse_json_response(content, None)
            return data if isinstance(data, dict) else {"skills": [], "certifications": []}

        data, cached = await get_cached_or_generate(cache_key, _generate, ttl_seconds=86400 * 7)
        return data

    async def extract_job_requirements(self, page_texts: list[dict]) -> dict:
        pages = [p for p in (page_texts or []) if isinstance(p, dict)]
        job_str = json.dumps([
            {
                "url": p.get("url", ""),
                "title": p.get("title", ""),
                "text": (p.get("text") or p.get("text_snippet") or "")[:1000],
            }
            for p in pages[:5]
        ])
        cache_key = make_cache_key("job_reqs", job_str[:500])

        async def _generate():
            prompt = JOB_REQUIREMENTS_PROMPT.format(job_texts=job_str[:6000])
            result = await self.generate(
                prompt=prompt,
                max_tokens=2048,
                temperature=0.3,
                feature="job_parser",
            )
            content = result.get("content", "")
            data = parse_json_response(content, None)
            return data if isinstance(data, dict) else {"required_skills": [], "preferred_skills": [], "certifications": [], "experience_level": "", "sources": []}

        data, cached = await get_cached_or_generate(cache_key, _generate, ttl_seconds=86400 * 3)
        return data

    async def generate_questions(self, topic: str, difficulty: int, count: int = 10) -> list[dict]:
        cache_key = make_cache_key("questions", topic, difficulty, count)

        async def _generate():
            prompt = QUIZ_QUESTIONS_PROMPT.format(count=count, topic=topic, difficulty=difficulty)
            result = await self.generate(
                prompt=prompt,
                max_tokens=4096,
                temperature=0.8,
                feature="question_gen",
            )
            content = result.get("content", "")
            data = parse_json_response(content, None)
            return data if isinstance(data, list) else []

        data, cached = await get_cached_or_generate(cache_key, _generate, ttl_seconds=86400 * 30)
        return data

    async def generate_lesson(self, skill_name: str, difficulty: int = 1) -> dict:
        cache_key = make_cache_key("lesson", skill_name, difficulty)

        async def _generate():
            prompt = LESSON_PROMPT.format(skill_name=skill_name, difficulty=difficulty)
            result = await self.generate(
                prompt=prompt,
                max_tokens=3000,
                temperature=0.7,
                feature="lesson_gen",
            )
            content = result.get("content", "")
            data = parse_json_response(content, None)
            return data if isinstance(data, dict) else {}

        data, cached = await get_cached_or_generate(cache_key, _generate, ttl_seconds=86400 * 30)
        return data

    async def plan_roadmap(
        self,
        goal_role: str,
        current_skills: list,
        match_gaps: list,
        goal_company: str = "any company",
        certifications: list = None,
        target_skills: list = None,
        target_certifications: list = None,
    ) -> list[dict]:
        skills_str = ", ".join(
            f"{s.get('name', s)} ({s.get('level', 0)}%)" if isinstance(s, dict) else str(s)
            for s in (current_skills or [])[:20]
        ) or "none identified"
        certifications_str = ", ".join(
            cert.get("name", "") if isinstance(cert, dict) else str(cert)
            for cert in (certifications or [])[:20]
        ) or "none"
        target_skills_str = ", ".join((target_skills or [])[:20]) or "not specified"
        target_certifications_str = ", ".join((target_certifications or [])[:10]) or "none specified"
        gaps_str = ", ".join((match_gaps or [])[:20]) or "general improvement"

        async def _generate():
            prompt = ROADMAP_PROMPT.format(
                goal_role=goal_role,
                goal_company=goal_company or "any company",
                current_skills=skills_str,
                certifications=certifications_str,
                target_skills=target_skills_str,
                target_certifications=target_certifications_str,
                match_gaps=gaps_str,
            )
            result = await self.generate(
                prompt=prompt,
                max_tokens=4096,
                temperature=0.6,
                feature="roadmap_planning",
            )
            content = result.get("content", "")
            data = parse_json_response(content, None)
            return data if isinstance(data, list) else []

        cache_key = make_cache_key(
            "roadmap",
            goal_role,
            goal_company,
            skills_str,
            certifications_str,
            target_skills_str,
            target_certifications_str,
            gaps_str,
        )
        data, cached = await get_cached_or_generate(cache_key, _generate, ttl_seconds=86400)
        return data

    async def score_interview(self, questions: list, answers: list, role: str) -> dict:
        qa_pairs = "\n".join([f"Q{i+1}: {q}\nA{i+1}: {a}" for i, (q, a) in enumerate(zip(questions, answers))])
        prompt = INTERVIEW_SCORING_PROMPT.format(role=role, qa_pairs=qa_pairs)

        result = await self.generate(
            prompt=prompt,
            max_tokens=2048,
            temperature=0.3,
            feature="interview_scoring",
        )
        content = result.get("content", "")
        data = parse_json_response(content, None)
        return data if isinstance(data, dict) else {"overall_score": 0, "overall_feedback": "Unable to score.", "answer_scores": []}

    def build_mentor_system_prompt(
        self,
        user_name: str = "there",
        goal_role: str = "",
        goal_company: str = "",
        top_5_skills: str = "",
        next_3_steps: str = "",
        top_3_gaps: str = "",
    ) -> str:
        return MENTOR_SYSTEM_PROMPT.format(
            user_name=user_name or "there",
            goal_role=goal_role or "your career",
            goal_company=goal_company or "a great company",
            top_5_skills=top_5_skills or "not yet assessed",
            next_3_steps=next_3_steps or "set your goal to see next steps",
            top_3_gaps=top_3_gaps or "complete an assessment to find out",
        )

    async def summarize_chat(self, messages: list[dict]) -> str:
        msgs_text = "\n".join([f"{m.get('role', 'unknown')}: {m.get('content', '')}" for m in messages[-20:]])
        prompt = MENTOR_SUMMARIZE_PROMPT.format(messages=msgs_text)

        result = await self.generate(
            prompt=prompt,
            max_tokens=300,
            temperature=0.5,
            feature="chat_summary",
        )
        return result.get("content", "Conversation about career development.")


llm_client = LLMClient()
