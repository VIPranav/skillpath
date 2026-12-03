import json
import logging
from datetime import datetime, timezone
from typing import Optional
from fastapi import APIRouter, Request, HTTPException
from sse_starlette.sse import EventSourceResponse
from pydantic import BaseModel

from app.core.auth import get_current_user_optional
from app.core.database import supabase
from app.llm.client import llm_client
from app.agents.orchestrator import orchestrator

logger = logging.getLogger(__name__)
router = APIRouter()


class MentorChatRequest(BaseModel):
    message: str
    session_id: Optional[str] = None


@router.post("/api/mentor/chat")
async def mentor_chat(request: Request, body: MentorChatRequest):
    from app.llm.rate_limiter import per_user_rate_limiter

    user = await get_current_user_optional(request)
    user_id = user.get("id") if user else None

    if user_id:
        allowed, remaining = await per_user_rate_limiter.check_limit(user_id, "mentor_messages")
        if not allowed:
            return EventSourceResponse(
                _error_stream("Daily message limit reached (20 messages). Try again tomorrow!")
            )

    user_data = await _get_user_context(user_id)

    system_prompt = llm_client.build_mentor_system_prompt(
        user_name=user_data.get("display_name") or "there",
        goal_role=user_data.get("goal_role", ""),
        goal_company=user_data.get("goal_company", ""),
        top_5_skills=user_data.get("top_skills", ""),
        next_3_steps=user_data.get("next_steps", ""),
        top_3_gaps=user_data.get("top_gaps", ""),
    )

    history, summary = await _get_chat_history(user_id, body.session_id)

    context_messages = []
    if summary:
        context_messages.append(f"[Previous conversation summary]: {summary}")
    for msg in history[-6:]:
        role = msg.get("role", "user")
        content = msg.get("content", "")
        context_messages.append(f"{role}: {content}")

    full_prompt = "\n".join(context_messages) + f"\nuser: {body.message}"

    if user_id:
        try:
            supabase.table("chat_messages").insert({
                "user_id": user_id,
                "session_id": body.session_id or "default",
                "role": "user",
                "content": body.message,
            }).execute()
        except Exception as e:
            logger.warning(f"Failed to save user message: {e}")

    await orchestrator.mentor.handle_chat_message(user_id or "anonymous", body.message)

    async def event_generator():
        full_response = ""
        try:
            async for chunk in llm_client.generate_stream(
                prompt=full_prompt,
                system_prompt=system_prompt,
                feature="mentor",
                user_id=user_id,
            ):
                yield chunk
                if chunk.startswith("data: ") and not chunk.startswith("data: [DONE]"):
                    try:
                        data = json.loads(chunk[6:])
                        if "content" in data:
                            full_response += data["content"]
                    except (json.JSONDecodeError, KeyError):
                        pass
                elif chunk.startswith("data: ") and "[DONE]" in chunk:
                    break
                elif chunk.startswith("data: ") and "error" in chunk:
                    return
        except Exception as e:
            logger.error(f"Streaming error: {e}")
            yield f"data: {json.dumps({'error': 'Stream interrupted'})}\n\n"
            return

        if user_id and full_response:
            try:
                msg_count_result = (
                    supabase.table("chat_messages")
                    .select("id")
                    .eq("user_id", user_id)
                    .execute()
                )
                msg_count = len(msg_count_result.data) if msg_count_result.data else 0

                supabase.table("chat_messages").insert({
                    "user_id": user_id,
                    "session_id": body.session_id or "default",
                    "role": "assistant",
                    "content": full_response,
                }).execute()

                if msg_count > 0 and (msg_count + 1) % 10 == 0:
                    all_msgs = (
                        supabase.table("chat_messages")
                        .select("role, content")
                        .eq("user_id", user_id)
                        .order("created_at", desc=False)
                        .limit(50)
                        .execute()
                    )
                    if all_msgs.data:
                        new_summary = await llm_client.summarize_chat(all_msgs.data)
                        supabase.table("chat_summaries").upsert({
                            "user_id": user_id,
                            "summary": new_summary,
                            "updated_at": datetime.now(timezone.utc).isoformat(),
                        }, on_conflict="user_id").execute()
            except Exception as e:
                logger.warning(f"Failed to save assistant message or update summary: {e}")

    return EventSourceResponse(event_generator())


@router.get("/api/mentor/history")
async def get_mentor_history(request: Request, limit: int = 50):
    user = await get_current_user_optional(request)
    if not user:
        raise HTTPException(status_code=401, detail="Authentication required")

    user_id = user["id"]

    try:
        result = (
            supabase.table("chat_messages")
            .select("*")
            .eq("user_id", user_id)
            .order("created_at", desc=True)
            .limit(limit)
            .execute()
        )
        messages = reversed(result.data) if result.data else []

        summary_result = (
            supabase.table("chat_summaries")
            .select("summary")
            .eq("user_id", user_id)
            .execute()
        )
        summary = summary_result.data[0].get("summary", "") if summary_result.data else ""

        return {"messages": list(messages), "summary": summary}
    except Exception as e:
        logger.error(f"Failed to fetch mentor history: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch chat history")


async def _get_user_context(user_id: Optional[str]) -> dict:
    context = {
        "display_name": "",
        "goal_role": "",
        "goal_company": "",
        "top_skills": "",
        "next_steps": "",
        "top_gaps": "",
    }

    if not user_id:
        return context

    try:
        profile = (
            supabase.table("profiles")
            .select("display_name, goal_role, goal_company")
            .eq("id", user_id)
            .single()
            .execute()
        )
        if profile.data:
            context["display_name"] = profile.data.get("display_name", "")
            context["goal_role"] = profile.data.get("goal_role", "")
            context["goal_company"] = profile.data.get("goal_company", "")

        skills = (
            supabase.table("skills")
            .select("name, level")
            .eq("user_id", user_id)
            .order("level", desc=True)
            .limit(5)
            .execute()
        )
        if skills.data:
            skill_strs = [f"{s['name']} (Lvl {s['level']})" for s in skills.data]
            context["top_skills"] = ", ".join(skill_strs)

        roadmap = (
            supabase.table("roadmaps")
            .select("id")
            .eq("user_id", user_id)
            .eq("status", "active")
            .order("created_at", desc=True)
            .limit(1)
            .execute()
        )
        if roadmap.data:
            steps_resp = (
                supabase.table("roadmap_steps")
                .select("title, status")
                .eq("roadmap_id", roadmap.data[0]["id"])
                .in_("status", ["not_started", "in_progress"])
                .order("order_index")
                .limit(3)
                .execute()
            )
            step_strs = [
                s.get("title", "")
                for s in (steps_resp.data or [])
                if s.get("title")
            ]
            context["next_steps"] = ". ".join(step_strs) if step_strs else ""

        match = (
            supabase.table("match_scores")
            .select("missing_skills")
            .eq("user_id", user_id)
            .order("created_at", desc=True)
            .limit(1)
            .execute()
        )
        if match.data and match.data[0].get("missing_skills"):
            gaps = match.data[0]["missing_skills"][:3]
            context["top_gaps"] = ", ".join(gaps) if isinstance(gaps, list) else str(gaps)[:100]

    except Exception as e:
        logger.warning(f"Error getting user context: {e}")

    return context


async def _get_chat_history(user_id: Optional[str], session_id: Optional[str]) -> tuple[list, str]:
    if not user_id:
        return [], ""

    query = supabase.table("chat_messages").select("role, content").eq("user_id", user_id)
    if session_id:
        query = query.eq("session_id", session_id)

    result = query.order("created_at", desc=False).limit(20).execute()
    messages = result.data if result.data else []

    summary = ""
    try:
        sum_result = (
            supabase.table("chat_summaries")
            .select("summary")
            .eq("user_id", user_id)
            .single()
            .execute()
        )
        if sum_result.data:
            summary = sum_result.data.get("summary", "")
    except Exception:
        pass

    return messages, summary


def _error_stream(message: str):
    async def gen():
        yield f"data: {json.dumps({'error': message})}\n\n"
        yield "data: [DONE]\n\n"
    return gen()
