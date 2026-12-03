import uuid
import logging
from typing import Optional
from datetime import datetime
from fastapi import APIRouter, Request, HTTPException
from pydantic import BaseModel

from app.core.auth import get_current_user_optional
from app.core.database import supabase
from app.llm.client import llm_client

logger = logging.getLogger(__name__)
router = APIRouter()


class InterviewStartRequest(BaseModel):
    role: str
    question_count: int = 5
    difficulty: Optional[int] = None


class InterviewAnswerRequest(BaseModel):
    session_id: str
    question_index: int
    answer: str


@router.post("/api/interview/start")
async def start_interview(request: Request, body: InterviewStartRequest):
    user = await get_current_user_optional(request)
    if not user:
        raise HTTPException(status_code=401, detail="Authentication required")

    user_id = user["id"]
    session_id = str(uuid.uuid4())

    try:
        from app.llm.prompts import INTERVIEW_QUESTIONS_PROMPT
        prompt = INTERVIEW_QUESTIONS_PROMPT.format(
            count=body.question_count,
            role=body.role,
        )

        result = await llm_client.generate(
            prompt=prompt,
            max_tokens=2048,
            temperature=0.8,
            feature="interview_gen",
            user_id=user_id,
        )

        from app.llm.client import parse_json_response

        content = result.get("content", "")
        questions = parse_json_response(content, None)

        if not isinstance(questions, list) or len(questions) == 0:
            questions = _get_fallback_questions(body.role, body.question_count)

        safe_questions = []
        for i, q in enumerate(questions[:body.question_count]):
            if isinstance(q, str):
                q = {"question": q}
            if not isinstance(q, dict):
                continue
            safe_questions.append({
                "id": i,
                "question": q.get("question", f"Tell us about your experience with {body.role}"),
                "category": q.get("category", "general"),
                "_sample_answer": q.get("sample_good_answer", ""),
            })

        if not safe_questions:
            safe_questions = _get_fallback_questions(body.role, body.question_count)

        session_data = {
            "id": session_id,
            "user_id": user_id,
            "role": body.role,
            "difficulty": body.difficulty,
            "status": "in_progress",
            "questions": safe_questions,
            "answers": [],
            "current_question": 0,
            "created_at": datetime.utcnow().isoformat() + "Z",
        }

        supabase.table("interview_sessions").insert(session_data).execute()

        return {
            "session_id": session_id,
            "role": body.role,
            "total_questions": len(safe_questions),
            "questions": [
                {"id": q["id"], "question": q["question"], "category": q["category"]}
                for q in safe_questions
            ],
        }
    except Exception as e:
        logger.error(f"Failed to start interview: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to start interview: {str(e)}")


@router.post("/api/interview/answer")
async def submit_answer(request: Request, body: InterviewAnswerRequest):
    user = await get_current_user_optional(request)
    if not user:
        raise HTTPException(status_code=401, detail="Authentication required")

    user_id = user["id"]

    try:
        session_result = (
            supabase.table("interview_sessions")
            .select("*")
            .eq("id", body.session_id)
            .eq("user_id", user_id)
            .single()
            .execute()
        )

        if not session_result.data:
            raise HTTPException(status_code=404, detail="Interview session not found")

        session = session_result.data

        if session.get("status") == "completed":
            raise HTTPException(status_code=400, detail="Interview already completed")

        questions = session.get("questions", [])
        answers = session.get("answers", [])

        if body.question_index >= len(questions):
            raise HTTPException(status_code=400, detail="Invalid question index")

        while len(answers) <= body.question_index:
            answers.append("")

        answers[body.question_index] = body.answer
        current_q = body.question_index + 1

        is_last_answer = current_q >= len(questions)

        update_data = {
            "answers": answers,
            "current_question": current_q,
        }

        if is_last_answer:
            update_data["status"] = "scoring"

        supabase.table("interview_sessions").update(update_data).eq("id", body.session_id).execute()

        if not is_last_answer:
            next_q = questions[current_q]
            return {
                "completed": False,
                "next_question": {
                    "id": next_q["id"],
                    "question": next_q["question"],
                    "category": next_q["category"],
                },
                "remaining_count": len(questions) - current_q,
                "answered_count": current_q,
            }

        question_texts = [q["question"] for q in questions]
        scoring_result = await llm_client.score_interview(question_texts, answers[:len(questions)], session.get("role", ""))

        overall_score = scoring_result.get("overall_score", 0)
        feedback = scoring_result.get("overall_feedback", "Interview completed.")
        answer_scores = scoring_result.get("answer_scores", [])

        xp_gained = max(0, int(overall_score * 2))

        final_update = {
            "status": "completed",
            "score": overall_score,
            "feedback": feedback,
            "answer_scores": answer_scores,
            "xp_gained": xp_gained,
            "completed_at": datetime.utcnow().isoformat() + "Z",
        }

        supabase.table("interview_sessions").update(final_update).eq("id", body.session_id).execute()

        try:
            profile = (
                supabase.table("profiles")
                .select("xp")
                .eq("id", user_id)
                .single()
                .execute()
            )
            if profile.data:
                current_xp = profile.data.get("xp", 0)
                new_xp = current_xp + xp_gained
                supabase.table("profiles").update({"xp": new_xp}).eq("id", user_id).execute()

                supabase.table("xp_transactions").insert({
                    "user_id": user_id,
                    "amount": xp_gained,
                    "source": "interview",
                    "source_id": body.session_id,
                    "description": f"Interview score: {overall_score}",
                }).execute()
        except Exception as e:
            logger.warning(f"Failed to award XP for interview: {e}")

        return {
            "completed": True,
            "session_id": body.session_id,
            "score": overall_score,
            "feedback": feedback,
            "answer_scores": answer_scores,
            "xp_gained": xp_gained,
            "total_questions": len(questions),
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Failed to process interview answer: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to process answer: {str(e)}")


@router.get("/api/interview/sessions")
async def list_interview_sessions(request: Request, limit: int = 10):
    user = await get_current_user_optional(request)
    if not user:
        raise HTTPException(status_code=401, detail="Authentication required")

    try:
        result = (
            supabase.table("interview_sessions")
            .select("id, role, status, score, xp_gained, created_at, completed_at")
            .eq("user_id", user["id"])
            .order("created_at", desc=True)
            .limit(limit)
            .execute()
        )
        return {"sessions": result.data or []}
    except Exception as e:
        logger.error(f"Failed to list interviews: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch sessions")


def _get_fallback_questions(role: str, count: int) -> list[dict]:
    fallbacks = [
        {"question": f"Tell me about yourself and your interest in {role}.", "category": "behavioral"},
        {"question": f"What do you consider your greatest strength relevant to {role}?", "category": "behavioral"},
        {"question": f"Describe a challenging project you worked on and how you handled it.", "category": "situational"},
        {"question": f"How do you stay current with developments in the {role} field?", "category": "technical"},
        {"question": f"Where do you see yourself in 2-3 years?", "category": "behavioral"},
        {"question": f"Describe a time you had to learn a new skill quickly.", "category": "situational"},
        {"question": f"How do you handle disagreements with team members?", "category": "cultural fit"},
        {"question": f"What motivates you in your work?", "category": "cultural fit"},
        {"question": f"Describe a time when you had to meet a tight deadline.", "category": "situational"},
        {"question": f"Why do you want to work in this role?", "category": "behavioral"},
    ]
    return fallbacks[:count]
