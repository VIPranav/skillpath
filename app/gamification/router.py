from fastapi import APIRouter, Depends, HTTPException, Request
from typing import Optional, List, Dict, Any
from datetime import datetime, timedelta

from app.core.database import supabase
from app.core.auth import get_current_user
from app.core.errors import NotFoundError
from app.core.models import (
    GamificationResponse, NotificationResponse, GameResult,
    GameSubmit, AnswerSubmit
)

router = APIRouter(prefix="/api", tags=["gamification"])

XP_CORRECT_ANSWER = 10
XP_LESSON_COMPLETE = 50
XP_LOGIN_BONUS = 5
XP_DAILY_STREAK_MULTIPLIER = 2
HEARTS_MAX = 5
HEART_REGEN_MINUTES = 30
DAILY_GOAL_TARGET = 5
LEAGUE_THRESHOLDS = {"bronze": 0, "silver": 500, "gold": 2000, "platinum": 5000, "diamond": 10000}


def calculate_league(xp: int) -> str:
    league = "bronze"
    for name, threshold in sorted(LEAGUE_THRESHOLDS.items(), key=lambda x: x[1], reverse=True):
        if xp >= threshold:
            league = name
            break
    return league


async def add_xp(user_id: str, amount: int, reason: str = "activity") -> int:
    profile_resp = supabase.table("profiles").select("xp").eq("id", user_id).single().execute()
    current_xp = profile_resp.data.get("xp", 0) if profile_resp.data else 0
    new_xp = current_xp + amount
    new_league = calculate_league(new_xp)
    
    supabase.table("profiles").update({
        "xp": new_xp,
        "league": new_league
    }).eq("id", user_id).execute()
    
    supabase.table("agent_logs").insert({
        "agent_name": "gamification",
        "action": "xp_gain",
        "reasoning": reason,
        "user_id": user_id,
        "metadata": {"xp_gained": amount, "new_total": new_xp, "reason": reason}
    }).execute()
    
    return new_xp


async def check_and_award_badges(user_id: str) -> List[Dict]:
    profile_resp = supabase.table("profiles").select("*").eq("id", user_id).single().execute()
    if not profile_resp.data:
        return []
    
    profile = profile_resp.data
    
    earned_resp = supabase.table("user_badges").select("badge_id").eq("user_id", user_id).execute()
    earned_ids = {b["badge_id"] for b in (earned_resp.data or [])}
    
    badges_resp = supabase.table("badges").select("*").execute()
    newly_earned = []
    
    for badge in (badges_resp.data or []):
        if badge["id"] in earned_ids:
            continue
        
        should_award = False
        cond_type = badge["condition_type"]
        cond_val = badge["condition_value"]
        
        if cond_type == "xp_threshold":
            should_award = profile["xp"] >= cond_val.get("threshold", 0)
        elif cond_type == "streak_days":
            should_award = profile["streak"] >= cond_val.get("days", 0)
        elif cond_type == "assessments_completed":
            completed = supabase.table("assessments").select("id", count="exact").eq("user_id", user_id).eq("status", "completed").execute()
            count = completed.count if hasattr(completed, 'count') else len(completed.data or [])
            should_award = count >= cond_val.get("count", 0)
        elif cond_type == "skills_mastered":
            mastered = supabase.table("skills").select("id", count="exact").eq("user_id", user_id).gte("level", 80).execute()
            count = mastered.count if hasattr(mastered, 'count') else len(mastered.data or [])
            should_award = count >= cond_val.get("count", 0)
        
        if should_award:
            supabase.table("user_badges").insert({
                "user_id": user_id,
                "badge_id": badge["id"]
            }).execute()
            
            supabase.table("notifications").insert({
                "user_id": user_id,
                "type": "badge_earned",
                "title": f"Badge Earned: {badge['name']}",
                "message": badge["description"]
            }).execute()
            
            newly_earned.append(badge)
    
    return newly_earned


async def create_notification(user_id: str, ntype: str, title: str, message: str, action_url: str = None):
    supabase.table("notifications").insert({
        "user_id": user_id,
        "type": ntype,
        "title": title,
        "message": message,
        "action_url": action_url
    }).execute()


@router.get("/gamification", response_model=GamificationResponse)
async def get_gamification_status(request: Request):
    user = await get_current_user(request)
    
    profile_resp = supabase.table("profiles").select("*").eq("id", user["id"]).single().execute()
    
    if not profile_resp.data:
        raise NotFoundError("Profile not found")
    
    profile = profile_resp.data
    
    today_start = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0).isoformat()
    
    logs_today = supabase.table("agent_logs").select("id, action, created_at")\
        .eq("user_id", user["id"])\
        .gte("created_at", today_start)\
        .execute()
    
    activities = []
    for log in (logs_today.data or []):
        activities.append({"action": log["action"], "time": log["created_at"]})
    
    activity_count = len(activities)
    
    badges_resp = supabase.table("user_badges").select("badge_id, earned_at")\
        .eq("user_id", user["id"])\
        .order("earned_at", desc=True)\
        .limit(5)\
        .execute()
    
    recent_badges = []
    for ub in (badges_resp.data or []):
        badge_detail = supabase.table("badges").select("*").eq("id", ub["badge_id"]).single().execute()
        if badge_detail.data:
            recent_badges.append({
                "name": badge_detail.data["name"],
                "icon": badge_detail.data["icon"],
                "earned_at": ub["earned_at"]
            })
    
    current_xp = profile.get("xp", 0)
    next_milestone = None
    thresholds = sorted([(k, v) for k, v in LEAGUE_THRESHOLDS.items() if v > current_xp], key=lambda x: x[1])
    if thresholds:
        next_league, next_threshold = thresholds[0]
        next_milestone = {
            "league": next_league,
            "xp_needed": next_threshold - current_xp,
            "current_progress": current_xp
        }
    
    return GamificationResponse(
        xp=current_xp,
        streak=profile.get("streak", 0),
        streak_freeze=profile.get("streak_freeze", 0),
        hearts=profile.get("hearts", 5),
        league=profile.get("league", "bronze"),
        daily_goal_progress={
            "activities_today": activity_count,
            "goal": DAILY_GOAL_TARGET,
            "completed": activity_count >= DAILY_GOAL_TARGET,
            "activities": activities[-10:]
        },
        recent_badges=recent_badges,
        next_milestone=next_milestone
    )


@router.get("/notifications", response_model=List[NotificationResponse])
async def get_notifications(request: Request, unread_only: bool = False, limit: int = 50):
    user = await get_current_user(request)
    
    query = supabase.table("notifications").select("*").eq("user_id", user["id"])
    
    if unread_only:
        query = query.eq("read", False)
    
    response = query.order("created_at", desc=True).limit(limit).execute()
    
    return response.data or []


@router.patch("/notifications/{notification_id}/read", response_model=NotificationResponse)
async def mark_notification_read(notification_id: int, request: Request):
    user = await get_current_user(request)
    
    response = supabase.table("notifications").update({"read": True})\
        .eq("id", notification_id)\
        .eq("user_id", user["id"])\
        .execute()
    
    if not response.data:
        raise NotFoundError("Notification not found")
    
    return response.data[0]


@router.post("/gamification/daily-login")
async def daily_login_bonus(request: Request):
    user = await get_current_user(request)
    
    profile_resp = supabase.table("profiles").select("*").eq("id", user["id"]).single().execute()
    profile = profile_resp.data
    
    now = datetime.utcnow()
    last_login = datetime.fromisoformat(profile["last_login_at"]) if profile.get("last_login_at") else None
    
    new_streak = profile.get("streak", 0)
    streak_freeze = profile.get("streak_freeze", 0)
    xp_gain = XP_LOGIN_BONUS
    
    if last_login:
        days_since = (now.date() - last_login.date()).days
        if days_since == 1:
            new_streak += 1
            xp_gain += min(new_streak * XP_DAILY_STREAK_MULTIPLIER, 20)
        elif days_since > 1:
            if days_since == 2 and streak_freeze > 0:
                streak_freeze -= 1
            else:
                new_streak = 0
    else:
        new_streak = 1
    
    supabase.table("profiles").update({
        "streak": new_streak,
        "streak_freeze": streak_freeze,
        "last_login_at": now.isoformat(),
        "xp": profile.get("xp", 0) + xp_gain,
        "league": calculate_league(profile.get("xp", 0) + xp_gain)
    }).eq("id", user["id"]).execute()
    
    await create_notification(
        user["id"], "achievement",
        "Daily Login Bonus!",
        f"You earned {xp_gain} XP. Streak: {new_streak} days"
    )
    
    newly_earned = await check_and_award_badges(user["id"])
    
    return {
        "xp_gained": xp_gain,
        "new_streak": new_streak,
        "streak_freeze_remaining": streak_freeze,
        "badges_earned": [b["name"] for b in newly_earned]
    }


@router.post("/gamification/submit-answers", response_model=GameResult)
async def submit_answers(submission: GameSubmit, request: Request):
    user = await get_current_user(request)
    
    assessment_resp = supabase.table("assessments").select("*")\
        .eq("id", submission.assessment_id)\
        .eq("user_id", user["id"])\
        .eq("status", "in_progress")\
        .single().execute()
    
    if not assessment_resp.data:
        raise NotFoundError("Assessment not found or already completed")
    
    correct_answers = []
    wrong_answers = []
    total_xp = 0
    
    for answer in submission.answers:
        question_resp = supabase.table("quiz_questions").select("*").eq("id", answer.question_id).single().execute()
        
        if not question_resp.data:
            continue
        
        question = question_resp.data
        is_correct = answer.user_answer.strip().lower() == question["correct_answer"].strip().lower()
        
        supabase.table("attempts").insert({
            "assessment_id": submission.assessment_id,
            "question_id": answer.question_id,
            "user_answer": answer.user_answer,
            "is_correct": is_correct,
            "time_taken_seconds": answer.time_taken_seconds
        }).execute()
        
        if is_correct:
            correct_answers.append({
                "question_id": answer.question_id,
                "question_text": question["question_text"][:100],
                "explanation": question.get("explanation", "")
            })
            total_xp += XP_CORRECT_ANSWER
        else:
            wrong_answers.append({
                "question_id": answer.question_id,
                "question_text": question["question_text"][:100],
                "correct_answer": question["correct_answer"],
                "your_answer": answer.user_answer
            })
    
    score = len(correct_answers)
    total = len(submission.answers)
    
    hearts_lost = len(wrong_answers)
    if hearts_lost > 0:
        profile_resp = supabase.table("profiles").select("hearts").eq("id", user["id"]).single().execute()
        current_hearts = profile_resp.data.get("hearts", HEARTS_MAX) if profile_resp.data else HEARTS_MAX
        new_hearts = max(0, current_hearts - hearts_lost)
        supabase.table("profiles").update({"hearts": new_hearts}).eq("id", user["id"]).execute()
    
    new_xp = await add_xp(user["id"], total_xp, f"assessment:{submission.assessment_id}")
    
    supabase.table("assessments").update({
        "status": "completed",
        "completed_at": datetime.utcnow().isoformat(),
        "score": score
    }).eq("id", submission.assessment_id).execute()
    
    newly_earned = await check_and_award_badges(user["id"])
    
    if score == total:
        await create_notification(
            user["id"], "achievement",
            "Perfect Score!",
            f"You got all {total} questions correct! +{total_xp} XP"
        )
    
    return GameResult(
        assessment_id=submission.assessment_id,
        score=score,
        total_questions=total,
        percentage=round((score / total * 100), 1) if total > 0 else 0,
        xp_gained=total_xp,
        correct_answers=correct_answers,
        wrong_answers=wrong_answers
    )


@router.post("/gamification/lesson-complete")
async def complete_lesson(skill_name: str, request: Request):
    user = await get_current_user(request)
    
    new_xp = await add_xp(user["id"], XP_LESSON_COMPLETE, f"lesson:{skill_name}")
    
    skill_resp = supabase.table("skills").select("*").eq("user_id", user["id"]).eq("name", skill_name).single().execute()
    
    if skill_resp.data:
        new_level = min(100, skill_resp.data.get("level", 0) + 10)
        supabase.table("skills").update({"level": new_level}).eq("id", skill_resp.data["id"]).execute()
    else:
        supabase.table("skills").insert({
            "user_id": user["id"],
            "name": skill_name,
            "level": 10,
            "source": "assessment"
        }).execute()
    
    newly_earned = await check_and_award_badges(user["id"])
    
    return {
        "xp_gained": XP_LESSON_COMPLETE,
        "new_total_xp": new_xp,
        "skill_improved": skill_name,
        "badges_earned": [b["name"] for b in newly_earned]
    }


@router.post("/gamification/use-streak-freeze")
async def use_streak_freeze(request: Request):
    user = await get_current_user(request)
    
    profile_resp = supabase.table("profiles").select("streak_freeze").eq("id", user["id"]).single().execute()
    
    if not profile_resp.data or profile_resp.data.get("streak_freeze", 0) <= 0:
        raise HTTPException(status_code=400, detail="No streak freezes available")
    
    supabase.table("profiles").update({
        "streak_freeze": profile_resp.data["streak_freeze"] - 1
    }).eq("id", user["id"]).execute()
    
    return {"message": "Streak freeze activated", "remaining": profile_resp.data["streak_freeze"] - 1}


@router.post("/gamification/regen-hearts")
async def regen_hearts(request: Request):
    user = await get_current_user(request)
    
    profile_resp = supabase.table("profiles").select("hearts").eq("id", user["id"]).single().execute()
    
    if not profile_resp.data:
        raise NotFoundError("Profile not found")
    
    current_hearts = profile_resp.data.get("hearts", 0)
    
    if current_hearts >= HEARTS_MAX:
        return {"message": "Hearts already full", "hearts": current_hearts}
    
    new_hearts = min(HEARTS_MAX, current_hearts + 1)
    
    supabase.table("profiles").update({"hearts": new_hearts}).eq("id", user["id"]).execute()
    
    return {"hearts": new_hearts, "max_hearts": HEARTS_MAX}
