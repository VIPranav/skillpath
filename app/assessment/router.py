import logging
from typing import Optional
from datetime import datetime

from fastapi import APIRouter, Request, HTTPException
from pydantic import BaseModel, Field

from app.core.database import supabase
from app.core.auth import get_current_user
from app.core.models import AssessmentStart, AnswerSubmit, GameResult
from app.assessment.engine import assessment_engine
from app.gamification.router import add_xp, check_and_award_badges
from app.agents.event_bus import event_bus

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/assessment", tags=["assessment"])

XP_CORRECT = 10
HEART_PENALTY = 1


class AssessmentResponse(BaseModel):
    assessment_id: str
    question: dict
    question_number: int
    total_questions: int
    current_difficulty: float


class AnswerResponse(BaseModel):
    correct: bool
    explanation: str
    next_question: Optional[dict] = None
    progress: dict
    current_skill_level: Optional[int] = None
    xp_gained: int = 0
    hearts_remaining: Optional[int] = None
    assessment_complete: bool = False
    final_result: Optional[dict] = None


class AssessmentStartExtended(BaseModel):
    topic: str = Field(..., max_length=100)
    total_questions: int = Field(10, ge=1, le=50)
    difficulty: Optional[int] = Field(3, ge=1, le=5)


@router.post("/start", response_model=AssessmentResponse)
async def start_assessment(request: Request, body: AssessmentStartExtended):
    user = await get_current_user(request)

    try:
        create_resp = supabase.table("assessments").insert({
            "user_id": user["id"],
            "topic": body.topic,
            "status": "in_progress",
            "total_questions": body.total_questions,
        }).execute()

        if not create_resp.data:
            raise HTTPException(status_code=500, detail="Failed to create assessment")

        assessment = create_resp.data[0]
        assessment_id = assessment["id"]

        questions = await assessment_engine.get_or_generate_questions(
            topic=body.topic,
            difficulty=body.difficulty or 3,
            count=body.total_questions,
        )

        if not questions:
            supabase.table("assessments").update({"status": "abandoned"}).eq(
                "id", assessment_id
            ).execute()
            raise HTTPException(
                status_code=500,
                detail="No questions available for this topic",
            )

        first_question = questions[0]

        return AssessmentResponse(
            assessment_id=str(assessment_id),
            question={
                "id": first_question["id"],
                "question_type": first_question.get("question_type"),
                "question_text": first_question.get("question_text"),
                "options": first_question.get("options"),
                "difficulty": first_question.get("difficulty"),
            },
            question_number=1,
            total_questions=body.total_questions,
            current_difficulty=float(body.difficulty or 3),
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error starting assessment: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to start assessment: {str(e)}")


@router.post("/answer", response_model=AnswerResponse)
async def submit_answer(request: Request, body: AnswerSubmit):
    user = await get_current_user(request)

    # The first answer has no attempt row yet, so prefer the explicit
    # assessment id sent by the client. Fall back to looking up the active
    # assessment through a previous attempt for older clients.
    assessment = None
    if body.assessment_id:
        assess_resp = (
            supabase.table("assessments")
            .select("*")
            .eq("id", body.assessment_id)
            .eq("user_id", user["id"])
            .eq("status", "in_progress")
            .limit(1)
            .execute()
        )
        if assess_resp.data:
            assessment = assess_resp.data[0]

    if not assessment:
        attempts_resp = (
            supabase.table("attempts")
            .select("assessment_id")
            .eq("question_id", body.question_id)
            .execute()
        )

        for attempt in (attempts_resp.data or []):
            assess_resp = (
                supabase.table("assessments")
                .select("*")
                .eq("id", attempt["assessment_id"])
                .eq("user_id", user["id"])
                .eq("status", "in_progress")
                .limit(1)
                .execute()
            )
            if assess_resp.data:
                assessment = assess_resp.data[0]
                break

    if not assessment:
        raise HTTPException(
            status_code=404,
            detail="No active assessment found for this question",
        )
    assessment_id = assessment["id"]

    question_resp = (
        supabase.table("quiz_questions")
        .select("*")
        .eq("id", body.question_id)
        .single()
        .execute()
    )

    if not question_resp.data:
        raise HTTPException(status_code=404, detail="Question not found")

    question = question_resp.data

    is_correct, explanation = assessment_engine.score_question(question, body.user_answer)

    supabase.table("attempts").insert({
        "assessment_id": assessment_id,
        "question_id": body.question_id,
        "user_answer": body.user_answer,
        "is_correct": is_correct,
        "time_taken_seconds": body.time_taken_seconds,
    }).execute()

    progress = assessment_engine.calculate_progress(assessment_id, assessment.get("total_questions", 10))

    current_difficulty = float(assessment.get("current_difficulty") or 3.0)
    new_difficulty = assessment_engine.adapt_difficulty(current_difficulty, is_correct)
    skill_tag = question.get("skill_tag") or assessment.get("topic", "General")

    new_skill_level = assessment_engine.update_skill_level(
        user["id"], skill_tag, is_correct
    )

    xp_gained = 0
    hearts_remaining = None

    if is_correct:
        xp_gained = XP_CORRECT
        await add_xp(user["id"], xp_gained, f"assessment_answer:{assessment_id}")
    else:
        profile_resp = (
            supabase.table("profiles")
            .select("hearts")
            .eq("id", user["id"])
            .single()
            .execute()
        )
        if profile_resp.data:
            current_hearts = profile_resp.data.get("hearts", 5)
            new_hearts = max(0, current_hearts - HEART_PENALTY)
            supabase.table("profiles").update({"hearts": new_hearts}).eq(
                "id", user["id"]
            ).execute()
            hearts_remaining = new_hearts

    supabase.table("assessments").update({
        "current_difficulty": new_difficulty,
    }).eq("id", assessment_id).execute()

    next_question = None
    assessment_complete = False
    final_result = None

    if progress["is_complete"]:
        assessment_complete = True
        final_result = await _finalize_assessment(
            user["id"], assessment_id, progress, assessment.get("topic", "General")
        )
    else:
        all_questions = await assessment_engine.get_or_generate_questions(
            topic=assessment["topic"],
            difficulty=int(new_difficulty),
            count=assessment.get("total_questions", 10),
        )

        used_ids_resp = (
            supabase.table("attempts")
            .select("question_id")
            .eq("assessment_id", assessment_id)
            .execute()
        )
        used_ids = set(a["question_id"] for a in (used_ids_resp.data or []))

        next_question = assessment_engine.pick_next_question(
            all_questions, used_ids, new_difficulty
        )

        if next_question:
            next_question = {
                "id": next_question["id"],
                "question_type": next_question.get("question_type"),
                "question_text": next_question.get("question_text"),
                "options": next_question.get("options"),
                "difficulty": next_question.get("difficulty"),
            }

    return AnswerResponse(
        correct=is_correct,
        explanation=explanation,
        next_question=next_question,
        progress=progress,
        current_skill_level=new_skill_level,
        xp_gained=xp_gained,
        hearts_remaining=hearts_remaining,
        assessment_complete=assessment_complete,
        final_result=final_result,
    )


@router.get("/{assessment_id}/result")
async def get_assessment_result(assessment_id: str, request: Request):
    user = await get_current_user(request)

    assessment_resp = (
        supabase.table("assessments")
        .select("*")
        .eq("id", assessment_id)
        .eq("user_id", user["id"])
        .single()
        .execute()
    )

    if not assessment_resp.data:
        raise HTTPException(status_code=404, detail="Assessment not found")

    assessment = assessment_resp.data

    attempts_resp = (
        supabase.table("attempts")
        .select("*, quiz_questions(question_text, skill_tag, correct_answer)")
        .eq("assessment_id", assessment_id)
        .execute()
    )

    attempts = attempts_resp.data or []
    total = len(attempts)
    correct = sum(1 for a in attempts if a.get("is_correct"))

    weak_skills = assessment_engine.check_weak_skills(assessment_id)

    return {
        "assessment_id": assessment_id,
        "topic": assessment.get("topic"),
        "status": assessment.get("status"),
        "score": assessment.get("score", correct),
        "total_questions": total,
        "percentage": round((correct / total * 100), 1) if total > 0 else 0,
        "started_at": assessment.get("started_at"),
        "completed_at": assessment.get("completed_at"),
        "weak_skills": weak_skills,
        "skill_breakdown": _calculate_skill_breakdown(attempts),
    }


async def _finalize_assessment(
    user_id: str, assessment_id: str, progress: dict, topic: str = "General"
) -> dict:
    """Finalize an assessment and calculate results"""
    score = progress["correct"]
    total = progress["total"]

    supabase.table("assessments").update({
        "status": "completed",
        "completed_at": datetime.utcnow().isoformat(),
        "score": score,
    }).eq("id", assessment_id).execute()

    weak_skills = assessment_engine.check_weak_skills(assessment_id)

    # Keep assessment outcomes in the agent activity stream and let the
    # Assessor publish adaptive follow-up recommendations.
    try:
        from app.agents.orchestrator import orchestrator
        await orchestrator.assessor.handle_assessment_complete(
            user_id, topic, score, total
        )
    except Exception as exc:
        logger.warning("Could not publish assessment outcome to agents: %s", exc)

    for skill in weak_skills:
        await event_bus.emit("weak_skill", {
            "user_id": user_id,
            "assessment_id": assessment_id,
            "skill": skill,
            "accuracy": _get_skill_accuracy(assessment_id, skill),
        })

    newly_earned = await check_and_award_badges(user_id)

    if score == total:
        supabase.table("notifications").insert({
            "user_id": user_id,
            "type": "achievement",
            "title": "Perfect Score!",
            "message": f"You got all {total} questions correct on your assessment!",
        }).execute()

    return {
        "score": score,
        "total": total,
        "percentage": round((score / total * 100), 1) if total > 0 else 0,
        "weak_skills": weak_skills,
        "badges_earned": [b["name"] for b in newly_earned],
        "completed_at": datetime.utcnow().isoformat(),
    }


def _calculate_skill_breakdown(attempts: list) -> list[dict]:
    """Calculate per-skill accuracy breakdown"""
    skill_stats = {}

    for attempt in attempts:
        question = attempt.get("quiz_questions") or {}
        skill = question.get("skill_tag", attempt.get("skill_tag", "General"))

        if skill not in skill_stats:
            skill_stats[skill] = {"total": 0, "correct": 0}

        skill_stats[skill]["total"] += 1
        if attempt.get("is_correct"):
            skill_stats[skill]["correct"] += 1

    breakdown = []
    for skill, stats in skill_stats.items():
        breakdown.append({
            "skill": skill,
            "total": stats["total"],
            "correct": stats["correct"],
            "accuracy": round(
                (stats["correct"] / stats["total"] * 100), 1
            ) if stats["total"] > 0 else 0,
        })

    return sorted(breakdown, key=lambda x: x["accuracy"])


def _get_skill_accuracy(assessment_id: str, skill: str) -> float:
    """Get accuracy for a specific skill in an assessment"""
    try:
        attempts_resp = (
            supabase.table("attempts")
            .select("is_correct, quiz_questions(skill_tag)")
            .eq("assessment_id", assessment_id)
            .execute()
        )

        relevant = [
            a for a in (attempts_resp.data or [])
            if (a.get("quiz_questions") or {}).get("skill_tag") == skill
        ]

        if not relevant:
            return 0.0

        correct = sum(1 for a in relevant if a.get("is_correct"))
        return round(correct / len(relevant), 2)
    except Exception:
        return 0.0
