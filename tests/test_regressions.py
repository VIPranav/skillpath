import asyncio
import re
from pathlib import Path

from app.core.config import settings
from app.llm import client as llm_client_module
from app.llm.prompts import LESSON_PROMPT
from app.profile import router as profile_router


def test_summarize_chat_uses_defined_prompt(monkeypatch):
    captured = {}

    async def fake_generate(**kwargs):
        captured.update(kwargs)
        return {"content": "A short summary."}

    monkeypatch.setattr(llm_client_module.llm_client, "generate", fake_generate)

    result = asyncio.run(
        llm_client_module.llm_client.summarize_chat(
            [{"role": "user", "content": "How do I learn SQL?"}]
        )
    )

    assert result == "A short summary."
    assert "How do I learn SQL?" in captured["prompt"]


def test_lesson_prompt_renders_json_without_doubled_braces():
    rendered = LESSON_PROMPT.format(skill_name="React", difficulty=2)

    assert "{{" not in rendered
    assert "}}" not in rendered
    assert '"title"' in rendered


def test_all_llm_prompts_format_without_brace_errors():
    from app.llm import prompts

    rendered = [
        prompts.RESUME_SKILLS_PROMPT.format(resume_text="Python and SQL"),
        prompts.JOB_REQUIREMENTS_PROMPT.format(job_texts="[]"),
        prompts.QUIZ_QUESTIONS_PROMPT.format(count=5, topic="Python", difficulty=2),
        prompts.LESSON_PROMPT.format(skill_name="React", difficulty=2),
        prompts.ROADMAP_PROMPT.format(
            goal_role="Full Stack Developer",
            goal_company="Acme",
            current_skills="Python (70%)",
            certifications="none",
            target_skills="JavaScript, React",
            target_certifications="none",
            match_gaps="JavaScript, React",
        ),
        prompts.INTERVIEW_QUESTIONS_PROMPT.format(count=5, role="Full Stack Developer"),
        prompts.INTERVIEW_SCORING_PROMPT.format(
            role="Full Stack Developer",
            qa_pairs="Q1: Tell me about yourself\nA1: I build web apps.",
        ),
        prompts.MENTOR_SYSTEM_PROMPT.format(
            user_name="Ada",
            goal_role="Full Stack Developer",
            goal_company="Acme",
            top_5_skills="Python",
            next_3_steps="Learn React",
            top_3_gaps="JavaScript",
        ),
        prompts.MENTOR_SUMMARIZE_PROMPT.format(messages="user: hello"),
    ]

    for prompt in rendered:
        assert "{{" not in prompt
        assert "}}" not in prompt


def test_extract_job_requirements_accepts_scraped_pages(monkeypatch):
    captured = {}

    async def fake_get_cached_or_generate(cache_key, generate_fn, ttl_seconds=0):
        return await generate_fn(), False

    async def fake_generate(**kwargs):
        captured.update(kwargs)
        return {"content": '{"required_skills": ["Python"]}'}

    monkeypatch.setattr(
        llm_client_module, "get_cached_or_generate", fake_get_cached_or_generate
    )
    monkeypatch.setattr(llm_client_module.llm_client, "generate", fake_generate)

    result = asyncio.run(
        llm_client_module.llm_client.extract_job_requirements(
            [
                {
                    "url": "https://example.com/jobs/1",
                    "title": "Backend Engineer",
                    "text_snippet": "We need strong Python and SQL skills.",
                }
            ]
        )
    )

    assert result["required_skills"] == ["Python"]
    assert "We need strong Python and SQL skills." in captured["prompt"]


def test_extract_with_ollama_parses_response_payload(monkeypatch):
    class FakeResponse:
        def raise_for_status(self):
            return None

        def json(self):
            return {
                "response": (
                    '{"skills": ["Python"], "suggested_role": "Backend Engineer",'
                    ' "experience_summary": "Built APIs."}'
                )
            }

    class FakeAsyncClient:
        def __init__(self, *args, **kwargs):
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, *args):
            return False

        async def post(self, *args, **kwargs):
            return FakeResponse()

    monkeypatch.setattr(profile_router.httpx, "AsyncClient", FakeAsyncClient)

    result = asyncio.run(profile_router._extract_with_ollama("resume text", settings))

    assert result["skills"] == ["Python"]
    assert result["suggested_role"] == "Backend Engineer"


def test_schema_and_migration_define_llm_cache_and_usage_user_id():
    root = Path(__file__).resolve().parents[1]
    schema = (root / "supabase" / "schema.sql").read_text()
    migration = root / "supabase" / "migrations" / "20261204_llm_cache_and_usage_user.sql"

    assert "CREATE TABLE llm_cache" in schema
    assert re.search(r"CREATE TABLE llm_usage \(.*?user_id", schema, re.S)
    assert migration.exists()
    assert "CREATE TABLE IF NOT EXISTS llm_cache" in migration.read_text()
