import asyncio
from fastapi import FastAPI, Request, Query, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from typing import Optional
import logging
import json

from app.core.config import settings
from app.core.auth import AuthMiddleware
from app.core.errors import register_error_handlers
from app.core.database import supabase
from app.core.models import HealthResponse, CatalogItem

from app.profile.router import router as profile_router
from app.gamification.router import router as gamification_router
from app.assessment.router import router as assessment_router
from app.learning.router import router as learning_router
from app.jobs.router import router as jobs_router
from app.match.router import router as match_router
from app.mentor.router import router as mentor_router
from app.interview.router import router as interview_router

logger = logging.getLogger(__name__)

app = FastAPI(
    title=settings.APP_NAME,
    description="SkillPath - Career/Learning Guidance Portal API",
    version="1.0.0"
)

configured_origins = settings.CORS_ORIGINS
if isinstance(configured_origins, str):
    origins = [origin.strip() for origin in configured_origins.split(",") if origin.strip()]
else:
    origins = [origin.strip() for origin in configured_origins if origin.strip()]
# Vite is commonly opened as either localhost or 127.0.0.1. Browsers treat
# those as different origins, so allow the matching loopback spelling when
# one of them is configured.
for origin in tuple(origins):
    if origin.startswith("http://localhost:"):
        loopback_origin = origin.replace("http://localhost:", "http://127.0.0.1:", 1)
        if loopback_origin not in origins:
            origins.append(loopback_origin)
    elif origin.startswith("http://127.0.0.1:"):
        localhost_origin = origin.replace("http://127.0.0.1:", "http://localhost:", 1)
        if localhost_origin not in origins:
            origins.append(localhost_origin)
    if origin in {"http://localhost:5173", "http://127.0.0.1:5173"}:
        for host in ("localhost", "127.0.0.1"):
            fallback_origin = f"http://{host}:5174"
            if fallback_origin not in origins:
                origins.append(fallback_origin)
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.add_middleware(AuthMiddleware)

register_error_handlers(app)

app.include_router(profile_router)
app.include_router(gamification_router)
app.include_router(assessment_router)
app.include_router(learning_router)
app.include_router(jobs_router)
app.include_router(match_router)
app.include_router(mentor_router)
app.include_router(interview_router)


@app.get("/health", response_model=HealthResponse, tags=["system"])
async def health_check():
    return HealthResponse(status="healthy", app_name=settings.APP_NAME, version="1.0.0")


@app.get("/api/catalog", response_model=list[CatalogItem], tags=["catalog"])
async def get_catalog(request: Request):
    user_id = getattr(request.state, "user", None)
    if user_id:
        user_id = user_id.get("id") if isinstance(user_id, dict) else user_id
    
    items = []
    
    try:
        lessons_resp = supabase.table("lessons").select("skill_name, title, difficulty, estimated_minutes, topic").execute()
        if lessons_resp.data:
            for lesson in lessons_resp.data:
                items.append(CatalogItem(
                    skill_name=lesson.get("skill_name", ""),
                    title=lesson.get("title", ""),
                    difficulty=lesson.get("difficulty"),
                    estimated_minutes=lesson.get("estimated_minutes"),
                    topic=lesson.get("topic", "skill")
                ))
    except Exception as e:
        logger.warning(f"Failed to fetch lessons for catalog: {e}")
    
    default_paths = [
        CatalogItem(skill_name="Software Engineer", title="Software Engineering Career Path", difficulty=3, estimated_minutes=120, topic="career_path"),
        CatalogItem(skill_name="Frontend Engineer", title="Frontend Development Career Path", difficulty=3, estimated_minutes=100, topic="career_path"),
        CatalogItem(skill_name="Backend Engineer", title="Backend Development Career Path", difficulty=3, estimated_minutes=120, topic="career_path"),
        CatalogItem(skill_name="Data Engineer", title="Data Engineering Career Path", difficulty=4, estimated_minutes=150, topic="career_path"),
        CatalogItem(skill_name="DevOps Engineer", title="DevOps/SRE Career Path", difficulty=4, estimated_minutes=130, topic="career_path"),
        CatalogItem(skill_name="Python", title="Python Programming", difficulty=2, estimated_minutes=60, topic="skill"),
        CatalogItem(skill_name="JavaScript", title="JavaScript Fundamentals", difficulty=2, estimated_minutes=45, topic="skill"),
        CatalogItem(skill_name="React", title="React Framework", difficulty=3, estimated_minutes=90, topic="skill"),
        CatalogItem(skill_name="SQL", title="SQL Databases", difficulty=2, estimated_minutes=50, topic="skill"),
        CatalogItem(skill_name="System Design", title="System Design Basics", difficulty=4, estimated_minutes=120, topic="skill"),
    ]
    
    for dp in default_paths:
        if not any(i.skill_name == dp.skill_name and i.topic == dp.topic for i in items):
            items.append(dp)
    
    return items


@app.get("/api/roadmap", tags=["roadmap"])
async def get_roadmap(request: Request):
    from app.core.auth import get_current_user
    user = await get_current_user(request)
    user_id = user["id"]
    
    roadmap_resp = (
        supabase.table("roadmaps")
        .select("*")
        .eq("user_id", user_id)
        .eq("status", "active")
        .order("created_at", desc=True)
        .limit(1)
        .execute()
    )
    
    if not roadmap_resp.data:
        return {"roadmap": None, "message": "No active roadmap. Set a goal and generate one."}
    
    roadmap = roadmap_resp.data[0]
    
    steps_resp = (
        supabase.table("roadmap_steps")
        .select("*")
        .eq("roadmap_id", roadmap["id"])
        .order("order_index")
        .execute()
    )
    
    return {
        "id": roadmap["id"],
        "goal_role": roadmap.get("goal_role"),
        "goal_company": roadmap.get("goal_company"),
        "current_state": roadmap.get("current_state") or {},
        "target_state": roadmap.get("target_state") or {},
        "readiness_score": roadmap.get("readiness_score"),
        "status": roadmap.get("status"),
        "generated_at": roadmap.get("generated_at"),
        "version": roadmap.get("version"),
        "steps": steps_resp.data or [],
    }


@app.patch("/api/roadmap/steps/{step_id}/tasks", tags=["roadmap"])
async def update_roadmap_step_tasks(step_id: int, request: Request, body: Optional[dict] = None):
    from app.core.auth import get_current_user

    user = await get_current_user(request)
    tasks = body.get("tasks") if body else None
    if not isinstance(tasks, list):
        raise HTTPException(status_code=422, detail="tasks must be a list")

    roadmap_resp = (
        supabase.table("roadmaps")
        .select("id")
        .eq("user_id", user["id"])
        .eq("status", "active")
        .order("created_at", desc=True)
        .limit(1)
        .execute()
    )
    if not roadmap_resp.data:
        raise HTTPException(status_code=404, detail="Active roadmap not found")

    roadmap_id = roadmap_resp.data[0]["id"]
    step_resp = (
        supabase.table("roadmap_steps")
        .update({"tasks": tasks})
        .eq("id", step_id)
        .eq("roadmap_id", roadmap_id)
        .execute()
    )
    if not step_resp.data:
        raise HTTPException(status_code=404, detail="Roadmap step not found")
    return {"tasks": step_resp.data[0].get("tasks", tasks)}


@app.post("/api/roadmap/regenerate", tags=["roadmap"])
async def regenerate_roadmap(request: Request, body: Optional[dict] = None):
    from app.core.auth import get_current_user
    from app.llm.rate_limiter import per_user_rate_limiter
    from datetime import datetime, timezone
    
    user = await get_current_user(request)
    user_id = user["id"]
    
    allowed, _ = await per_user_rate_limiter.check_limit(user_id, "roadmaps")
    if not allowed:
        raise HTTPException(status_code=429, detail="Roadmap can only be regenerated once every 10 minutes.")
    
    profile_resp = supabase.table("profiles").select("*").eq("id", user_id).single().execute()
    profile = profile_resp.data if profile_resp.data else {}
    
    goal_role = body.get("target_role") if body else None
    goal_role = goal_role or profile.get("goal_role")
    goal_company = body.get("company") if body else None
    goal_company = goal_company or profile.get("goal_company")
    
    if not goal_role:
        raise HTTPException(status_code=422, detail="Please set a goal role before generating a roadmap.")
    
    skills_resp = supabase.table("skills").select("name, level").eq("user_id", user_id).execute()
    current_skills = skills_resp.data or []
    certs_resp = supabase.table("certifications").select("name, issuer").eq("user_id", user_id).execute()
    current_certifications = certs_resp.data or []

    from app.match.engine import MatchEngine
    from app.match.router import _get_generic_requirements

    job_requirements = _get_generic_requirements(goal_role)
    if goal_company:
        try:
            cached_requirements = (
                supabase.table("job_requirements_cache")
                .select("requirements")
                .eq("company", goal_company.strip())
                .eq("role", goal_role.strip())
                .order("fetched_at", desc=True)
                .limit(1)
                .execute()
            )
            if cached_requirements.data:
                cached_value = cached_requirements.data[0].get("requirements", {})
                if isinstance(cached_value, str):
                    cached_value = json.loads(cached_value)
                if isinstance(cached_value, dict):
                    job_requirements = cached_value
        except Exception as error:
            logger.warning("Could not load company requirements for roadmap: %s", error)

    match_result = MatchEngine().calculate_match(current_skills, current_certifications, job_requirements)
    match_gaps = [gap.get("skill", "") for gap in match_result["missing"] if gap.get("skill")]
    target_skills = list(dict.fromkeys(
        (job_requirements.get("required_skills") or []) + (job_requirements.get("preferred_skills") or [])
    ))
    target_certifications = job_requirements.get("certifications") or []

    current_state = {
        "skills": current_skills,
        "certifications": current_certifications,
    }
    target_state = {
        "skills": target_skills,
        "certifications": target_certifications,
    }
    
    from app.llm.client import llm_client
    try:
        roadmap_data = await asyncio.wait_for(
            llm_client.plan_roadmap(
                goal_role,
                current_skills,
                match_gaps,
                goal_company=goal_company or "any company",
                certifications=current_certifications,
                target_skills=target_skills,
                target_certifications=target_certifications,
            ),
            timeout=45,
        )
    except Exception as error:
        logger.warning("LLM roadmap planning failed; using gap-based fallback: %s", error)
        roadmap_data = []

    if not isinstance(roadmap_data, list):
        roadmap_data = []
    roadmap_data = [step for step in roadmap_data if isinstance(step, dict)]
    if not roadmap_data:
        priority_skills = list(dict.fromkeys(match_gaps or target_skills or [goal_role]))[:8]
        roadmap_data = [
            {
                "title": f"Build practical skills in {skill}",
                "description": f"Close the {skill} gap for your {goal_role} goal with focused study and a portfolio exercise.",
                "skill_name": skill,
                "estimated_hours": 5,
                "tasks": [
                    f"Study the core {skill} concepts",
                    f"Complete guided practice in {skill}",
                    f"Build a small {skill} project related to {goal_role}",
                ],
            }
            for skill in priority_skills
        ]
    
    existing_roadmap_resp = (
        supabase.table("roadmaps")
        .select("id, version")
        .eq("user_id", user_id)
        .eq("status", "active")
        .limit(1)
        .execute()
    )
    
    if existing_roadmap_resp.data:
        old_roadmap = existing_roadmap_resp.data[0]
        supabase.table("roadmaps").update({"status": "archived"}).eq("id", old_roadmap["id"]).execute()
        new_version = old_roadmap.get("version", 1) + 1
    else:
        new_version = 1
    
    roadmap_create = supabase.table("roadmaps").insert({
        "user_id": user_id,
        "goal_role": goal_role,
        "goal_company": goal_company,
        "current_state": current_state,
        "target_state": target_state,
        "readiness_score": match_result["percent"],
        "status": "active",
        "version": new_version,
    }).execute()
    
    if not roadmap_create.data:
        raise Exception("Failed to create roadmap")
    
    roadmap_id = roadmap_create.data[0]["id"]
    
    steps_to_insert = []
    for i, step in enumerate(roadmap_data or []):
        task_titles = step.get("tasks") or [
            f"Review the core concepts for {step.get('skill_name') or goal_role}",
            f"Complete a practical exercise for {step.get('skill_name') or goal_role}",
            "Write down key takeaways and remaining questions",
        ]
        tasks = [
            {"title": task.get("title", "").strip(), "completed": bool(task.get("completed", False))}
            if isinstance(task, dict)
            else {"title": str(task).strip(), "completed": False}
            for task in task_titles
            if (task.get("title", "").strip() if isinstance(task, dict) else str(task).strip())
        ]
        steps_to_insert.append({
            "roadmap_id": roadmap_id,
            "order_index": i,
            "title": step.get("title", f"Step {i+1}"),
            "description": step.get("description", ""),
            "skill_name": step.get("skill_name", ""),
            "estimated_hours": step.get("estimated_hours"),
            "status": "not_started",
            "tasks": tasks,
        })
    
    if steps_to_insert:
        supabase.table("roadmap_steps").insert(steps_to_insert).execute()
    
    supabase.table("notifications").insert({
        "user_id": user_id,
        "type": "roadmap_updated",
        "title": "Roadmap Updated",
        "message": f"Your learning roadmap for {goal_role} has been regenerated.",
        "action_url": "/roadmap",
    }).execute()
    
    final_steps = supabase.table("roadmap_steps").select("*").eq("roadmap_id", roadmap_id).order("order_index").execute()
    
    return {
        "id": roadmap_id,
        "goal_role": goal_role,
        "goal_company": goal_company,
        "current_state": current_state,
        "target_state": target_state,
        "readiness_score": match_result["percent"],
        "version": new_version,
        "steps": final_steps.data or [],
        "generated_at": datetime.now(timezone.utc).isoformat(),
    }


@app.get("/api/agent-log", tags=["system"])
async def get_agent_logs(request: Request, limit: int = Query(50, ge=1, le=200)):
    from app.core.auth import get_current_user
    user = await get_current_user(request)
    
    resp = (
        supabase.table("agent_logs")
        .select("*")
        .eq("user_id", user["id"])
        .order("created_at", desc=True)
        .limit(limit)
        .execute()
    )
    return {"logs": resp.data or [], "count": len(resp.data) if resp.data else 0}


@app.get("/api/usage", tags=["system"])
async def get_usage_stats(request: Request):
    from app.core.auth import get_current_user
    user = await get_current_user(request)
    
    resp = (
        supabase.table("llm_usage")
        .select("*")
        .order("created_at", desc=True)
        .limit(100)
        .execute()
    )
    
    logs = resp.data or []
    total_calls = len(logs)
    total_tokens = sum(l.get("total_tokens", 0) for l in logs)
    
    by_feature = {}
    today_calls = 0
    from datetime import datetime, timezone
    today_start = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
    
    for log in logs:
        feature = log.get("feature", "unknown")
        by_feature[feature] = by_feature.get(feature, 0) + 1
        
        try:
            created = log.get("created_at", "")
            if created and isinstance(created, str) and created > today_start.isoformat():
                today_calls += 1
        except Exception:
            pass
    
    return {
        "total_calls": total_calls,
        "total_tokens": total_tokens,
        "by_feature": by_feature,
        "today_calls": today_calls,
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=settings.DEBUG)
