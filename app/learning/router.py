import json
import logging
from typing import Optional, List, Dict, Any

from fastapi import APIRouter, Request, HTTPException, Query
from pydantic import BaseModel, Field

from app.core.database import supabase
from app.core.auth import get_current_user
from app.llm.client import llm_client
from app.learning.recommender import LessonRecommender
from app.gamification.router import add_xp, check_and_award_badges

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/learning", tags=["learning"])

lesson_recommender = LessonRecommender()


class LessonResponse(BaseModel):
    id: Optional[int] = None
    skill_name: str
    title: str
    content: str
    practice_items: List[Dict[str, Any]] = []
    difficulty: int
    estimated_minutes: Optional[int] = None
    from_cache: bool = True


class NextLessonResponse(BaseModel):
    lesson: Optional[LessonResponse] = None
    recommended_skills: List[str] = []
    reasoning: str = ""


class GameTypeSubmit(BaseModel):
    game_type: str = Field(..., description="Practice type: quiz, flashcard, coding")
    skill: str = Field(..., description="Skill being practiced")
    results: List[Dict[str, Any]] = Field(default_factory=list)


class GameSubmitResult(BaseModel):
    xp_gained: int
    hearts_remaining: Optional[int] = None
    current_streak: int = 0
    new_badges: List[str] = []
    summary: str = ""


@router.get("/lessons/next", response_model=NextLessonResponse)
async def get_next_lesson(
    request: Request,
    skill: Optional[str] = Query(None, description="Optional skill hint"),
):
    user = await get_current_user(request)

    recommendation = await lesson_recommender.recommend_next(user["id"], skill_hint=skill)

    if not recommendation.get("skill_name"):
        return NextLessonResponse(
            lesson=None,
            recommended_skills=recommendation.get("alternative_skills", []),
            reasoning=recommendation.get("reasoning", "No lessons available"),
        )

    lesson = await _get_or_generate_lesson(
        skill_name=recommendation["skill_name"],
        difficulty=recommendation.get("difficulty", 1),
    )

    if not lesson:
        return NextLessonResponse(
            lesson=None,
            recommended_skills=recommendation.get("alternative_skills", []),
            reasoning="Could not generate lesson content",
        )

    return NextLessonResponse(
        lesson=lesson,
        recommended_skills=recommendation.get("alternative_skills", []),
        reasoning=recommendation.get("reasoning", ""),
    )


@router.get("/lessons/{lesson_id}", response_model=LessonResponse)
async def get_lesson_by_id(lesson_id: int, request: Request):
    lesson_resp = (
        supabase.table("lessons")
        .select("*")
        .eq("id", lesson_id)
        .single()
        .execute()
    )

    if not lesson_resp.data:
        raise HTTPException(status_code=404, detail="Lesson not found")

    return _format_lesson_response(lesson_resp.data, from_cache=True)


@router.post("/games/submit", response_model=GameSubmitResult)
async def submit_game_results(body: GameTypeSubmit, request: Request):
    user = await get_current_user(request)

    total_correct = 0
    total_wrong = 0
    streak_count = 0
    max_streak = 0
    xp_gained = 0
    first_time_bonus = 0

    for i, result in enumerate(body.results):
        is_correct = result.get("is_correct", False)

        if is_correct:
            total_correct += 1
            streak_count += 1
            max_streak = max(max_streak, streak_count)

            base_xp = 10
            streak_bonus = min(streak_count - 1, 5) * 2
            xp_gained += base_xp + streak_bonus
        else:
            total_wrong += 1
            streak_count = 0

    if total_correct > 0:
        prev_practice = (
            supabase.table("agent_logs")
            .select("id")
            .eq("user_id", user["id"])
            .eq("action", "game_complete")
            .eq("metadata->>skill", body.skill)
            .execute()
        )

        if not prev_practice.data or len(prev_practice.data) == 0:
            first_time_bonus = 20
            xp_gained += first_time_bonus

    if xp_gained > 0:
        await add_xp(user["id"], xp_gained, f"game:{body.game_type}:{body.skill}")

    hearts_remaining = None
    if total_wrong > 0:
        profile_resp = (
            supabase.table("profiles")
            .select("hearts, streak")
            .eq("id", user["id"])
            .single()
            .execute()
        )

        if profile_resp.data:
            current_hearts = profile_resp.data.get("hearts", 5)
            new_hearts = max(0, current_hearts - total_wrong)
            supabase.table("profiles").update({"hearts": new_hearts}).eq(
                "id", user["id"]
            ).execute()
            hearts_remaining = new_hearts

            current_streak = profile_resp.data.get("streak", 0)
            if total_correct > 0 and max_streak > 2:
                new_streak = current_streak + 1
                supabase.table("profiles").update({"streak": new_streak}).eq(
                    "id", user["id"]
                ).execute()
            else:
                new_streak = current_streak
        else:
            new_streak = 0
    else:
        profile_resp = (
            supabase.table("profiles")
            .select("streak")
            .eq("id", user["id"])
            .single()
            .execute()
        )
        new_streak = profile_resp.data.get("streak", 0) if profile_resp.data else 0

    if body.game_type == "quiz":
        skill_update_amount = min(total_correct * 5, 20)
        skill_resp = (
            supabase.table("skills")
            .select("*")
            .eq("user_id", user["id"])
            .eq("name", body.skill)
            .limit(1)
            .execute()
        )

        if skill_resp.data:
            skill = skill_resp.data[0]
            new_level = min(100, skill.get("level", 0) + skill_update_amount)
            supabase.table("skills").update({"level": new_level}).eq(
                "id", skill["id"]
            ).execute()
        else:
            supabase.table("skills").insert({
                "user_id": user["id"],
                "name": body.skill,
                "level": skill_update_amount,
                "source": "assessment",
            }).execute()

    supabase.table("agent_logs").insert({
        "agent_name": "learning",
        "action": "game_complete",
        "reasoning": f"Completed {body.game_type} practice for {body.skill}",
        "user_id": user["id"],
        "metadata": {
            "game_type": body.game_type,
            "skill": body.skill,
            "correct": total_correct,
            "wrong": total_wrong,
            "xp_gained": xp_gained,
        },
    }).execute()

    newly_earned = await check_and_award_badges(user["id"])

    summary_parts = [f"Scored {total_correct}/{len(body.results)} correct"]
    if xp_gained > 0:
        summary_parts.append(f"+{xp_gained} XP")
    if first_time_bonus > 0:
        summary_parts.append("(includes first-time bonus!)")
    if max_streak >= 3:
        summary_parts.append(f"Max streak: {max_streak}")

    return GameSubmitResult(
        xp_gained=xp_gained,
        hearts_remaining=hearts_remaining,
        current_streak=new_streak,
        new_badges=[b["name"] for b in newly_earned],
        summary=". ".join(summary_parts),
    )


@router.get("/skills/{skill_name}/progress")
async def get_skill_progress(skill_name: str, request: Request):
    user = await get_current_user(request)

    skill_resp = (
        supabase.table("skills")
        .select("*")
        .eq("user_id", user["id"])
        .eq("name", skill_name)
        .limit(1)
        .execute()
    )

    skill_data = skill_resp.data[0] if skill_resp.data else {"level": 0, "source": "none"}

    lessons_resp = (
        supabase.table("lessons")
        .select("id, title, difficulty")
        .eq("skill_name", skill_name)
        .order("difficulty")
        .execute()
    )

    assessment_ids = _get_user_assessment_ids(user["id"])
    assessment_attempts = []
    if assessment_ids:
        assessments_for_skill = (
            supabase.table("attempts")
            .select("is_correct, quiz_questions(skill_tag)")
            .in_("assessment_id", assessment_ids)
            .execute()
        )
        assessment_attempts = assessments_for_skill.data or []

    skill_attempts = [
        a for a in assessment_attempts
        if (a.get("quiz_questions") or {}).get("skill_tag") == skill_name
    ]

    total_attempts = len(skill_attempts)
    correct_attempts = sum(1 for a in skill_attempts if a.get("is_correct"))

    return {
        "skill_name": skill_name,
        "current_level": skill_data.get("level", 0),
        "source": skill_data.get("source", "none"),
        "available_lessons": len(lessons_resp.data or []),
        "lessons": lessons_resp.data or [],
        "total_practice_attempts": total_attempts,
        "practice_accuracy": round(
            (correct_attempts / total_attempts * 100), 1
        ) if total_attempts > 0 else None,
        "next_difficulty": lesson_recommender.calculate_lesson_difficulty(
            skill_data.get("level", 0)
        ),
    }


async def _get_or_generate_lesson(
    skill_name: str, difficulty: int = 1
) -> Optional[LessonResponse]:
    """Get cached lesson or generate new one"""
    lesson_resp = (
        supabase.table("lessons")
        .select("*")
        .eq("skill_name", skill_name)
        .eq("difficulty", difficulty)
        .execute()
    )

    if lesson_resp.data:
        return _format_lesson_response(lesson_resp.data[0], from_cache=True)

    any_lesson_resp = (
        supabase.table("lessons")
        .select("*")
        .eq("skill_name", skill_name)
        .order("difficulty")
        .limit(1)
        .execute()
    )

    if any_lesson_resp.data:
        return _format_lesson_response(any_lesson_resp.data[0], from_cache=True)

    logger.info(f"Generating new lesson for {skill_name} at difficulty {difficulty}")
    generated = await llm_client.generate_lesson(skill_name, difficulty)

    if not generated or not generated.get("content"):
        logger.warning(f"Failed to generate lesson for {skill_name}; using built-in lesson")
        from app.learning.fallback_lessons import get_fallback_lesson

        generated = get_fallback_lesson(skill_name, difficulty)

    practice_items = generated.get("practice_items", [])
    if isinstance(practice_items, str):
        try:
            practice_items = json.loads(practice_items)
        except (json.JSONDecodeError, TypeError):
            practice_items = []

    insert_resp = supabase.table("lessons").insert({
        "skill_name": skill_name,
        "title": generated.get("title", f"{skill_name} - Level {difficulty}"),
        "content": generated.get("content", ""),
        "practice_items": practice_items,
        "difficulty": difficulty,
        "estimated_minutes": generated.get("estimated_minutes"),
    }).execute()

    if insert_resp.data:
        return _format_lesson_response(insert_resp.data[0], from_cache=False)

    return LessonResponse(
        skill_name=skill_name,
        title=generated.get("title", f"{skill_name} - Level {difficulty}"),
        content=generated.get("content", ""),
        practice_items=practice_items,
        difficulty=difficulty,
        estimated_minutes=generated.get("estimated_minutes"),
        from_cache=False,
    )


def _format_lesson_response(lesson_data: dict, from_cache: bool = True) -> LessonResponse:
    """Format database lesson record to response model"""
    practice_items = lesson_data.get("practice_items", [])
    if isinstance(practice_items, str):
        try:
            practice_items = json.loads(practice_items)
        except (json.JSONDecodeError, TypeError):
            practice_items = []

    return LessonResponse(
        id=lesson_data.get("id"),
        skill_name=lesson_data.get("skill_name", ""),
        title=lesson_data.get("title", ""),
        content=lesson_data.get("content", ""),
        practice_items=practice_items,
        difficulty=lesson_data.get("difficulty", 1),
        estimated_minutes=lesson_data.get("estimated_minutes"),
        from_cache=from_cache,
    )


def _get_user_assessment_ids(user_id: str) -> list[str]:
    """Get all assessment IDs for a user"""
    resp = (
        supabase.table("assessments")
        .select("id")
        .eq("user_id", user_id)
        .eq("status", "completed")
        .execute()
    )
    return [a["id"] for a in (resp.data or [])]
