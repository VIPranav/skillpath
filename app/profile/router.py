from fastapi import APIRouter, HTTPException, UploadFile, File, Form, Request, BackgroundTasks
from typing import Optional, List
from io import BytesIO
import uuid
import logging
import httpx

from app.core.database import supabase
from app.core.auth import get_current_user, get_optional_user
from app.core.errors import NotFoundError, ValidationError, LLMError
from app.core.models import (
    ProfileBase, ProfileResponse, GoalUpdate,
    SkillCreate, SkillResponse, CertificationCreate, CertificationResponse,
    PublicProfileResponse
)

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api", tags=["profile"])


def ensure_profile(user: dict) -> dict:
    """Create the profiles row for a Neon Auth user on first access.

    Neon Managed Better Auth stores accounts in ``neon_auth.user``; it cannot
    run triggers into our ``public.profiles`` table, so we materialize the
    profile row lazily.
    """
    if supabase is None:
        return {}
    user_id = user["id"]
    existing = supabase.table("profiles").select("*").eq("id", user_id).execute()
    if existing.data:
        return existing.data[0]

    email = user.get("email") or ""
    display_name = user.get("name") or (email.split("@")[0] if email else None)
    record = {"id": user_id, "email": email, "display_name": display_name}
    created = supabase.table("profiles").insert(record).execute()
    if created.data:
        return created.data[0]
    refreshed = supabase.table("profiles").select("*").eq("id", user_id).execute()
    return refreshed.data[0] if refreshed.data else record


@router.get("/me", response_model=ProfileResponse)
async def get_profile(request: Request):
    user = await get_current_user(request)

    profile = ensure_profile(user)
    if not profile:
        raise NotFoundError("Profile not found")

    return profile


@router.put("/me/profile", response_model=ProfileResponse)
async def update_profile(profile_data: ProfileBase, request: Request):
    user = await get_current_user(request)

    update_data = profile_data.model_dump(exclude_unset=True)
    if not update_data:
        raise ValidationError("No fields to update")

    ensure_profile(user)
    response = supabase.table("profiles").update(update_data).eq("id", user["id"]).execute()

    if not response.data:
        raise NotFoundError("Profile not found")

    return response.data[0]


@router.post("/me/goal", response_model=ProfileResponse)
async def update_goal(goal: GoalUpdate, request: Request, background_tasks: BackgroundTasks):
    user = await get_current_user(request)
    goal_role = goal.goal_role or goal.target_role
    goal_company = goal.goal_company or goal.company

    if not goal_role:
        raise ValidationError("goal_role is required")

    ensure_profile(user)
    response = supabase.table("profiles").update({
        "goal_role": goal_role,
        "goal_company": goal_company,
    }).eq("id", user["id"]).execute()

    if not response.data:
        raise NotFoundError("Profile not found")

    async def adapt_to_goal():
        try:
            from app.agents.orchestrator import orchestrator

            await orchestrator.process_goal_change(user["id"], goal_role, goal_company)
        except Exception as error:
            logger.warning("Goal-change agent workflow failed: %s", error)

    # Let the Profiler/RoadmapPlanner agents adapt recommendations without
    # blocking the profile update response.
    background_tasks.add_task(adapt_to_goal)

    return response.data[0]


@router.post("/me/resume", response_model=dict)
async def upload_resume(
    request: Request,
    file: UploadFile = File(...),
):
    user = await get_current_user(request)
    
    filename = file.filename or ""
    lower_filename = filename.lower()
    if not lower_filename.endswith(('.pdf', '.docx', '.txt')):
        raise ValidationError("Only PDF, DOCX, and TXT files are allowed")

    content = await file.read(MAX_RESUME_BYTES + 1)
    if len(content) > MAX_RESUME_BYTES:
        raise ValidationError("Resume file is too large (maximum 5 MB)")

    text_content = extract_resume_text(lower_filename, content)
    if not text_content.strip():
        raise ValidationError("Could not extract text from resume")

    try:
        from app.llm.client import llm_client

        extracted = await llm_client.extract_resume_skills(text_content)
        if not isinstance(extracted, dict):
            extracted = {}
        
        skills_to_add = []
        for skill in (extracted.get("skills") or []):
            if isinstance(skill, str):
                name = skill.strip()
            elif isinstance(skill, dict):
                name = str(skill.get("name") or skill.get("skill") or "").strip()
            else:
                name = ""
            if name and name not in skills_to_add:
                skills_to_add.append(name)
        for skill_name in skills_to_add:
            existing = supabase.table("skills").select("id").eq("user_id", user["id"]).eq("name", skill_name).execute()
            if not existing.data:
                supabase.table("skills").insert({
                    "user_id": user["id"],
                    "name": skill_name,
                    "source": "resume",
                    "level": 50
                }).execute()
            else:
                supabase.table("skills").update({"source": "resume"}).eq("id", existing.data[0]["id"]).execute()
        
        supabase.table("agent_logs").insert({
            "agent_name": "resume_parser",
            "action": "resume_processed",
            "reasoning": f"Extracted {len(skills_to_add)} skills from resume",
            "user_id": user["id"],
            "metadata": {"skills_found": skills_to_add, "filename": file.filename}
        }).execute()
        
        return {
            "message": "Resume processed successfully",
            "skills_extracted": skills_to_add,
            "suggested_role": extracted.get("suggested_role"),
            "experience_summary": extracted.get("experience_summary")
        }
    
    except Exception as e:
        raise LLMError("Failed to process resume with LLM", str(e))


MAX_RESUME_BYTES = 5 * 1024 * 1024


def extract_resume_text(filename: str, content: bytes) -> str:
    """Extract plain text from supported resume formats."""
    if filename.endswith(".pdf"):
        from pypdf import PdfReader

        reader = PdfReader(BytesIO(content))
        return "\n".join(page.extract_text() or "" for page in reader.pages)

    if filename.endswith(".docx"):
        from docx import Document

        document = Document(BytesIO(content))
        paragraphs = [paragraph.text for paragraph in document.paragraphs]
        table_cells = [
            cell.text
            for table in document.tables
            for row in table.rows
            for cell in row.cells
        ]
        return "\n".join(paragraphs + table_cells)

    return content.decode("utf-8", errors="ignore")


async def _extract_with_gemini(content: str, settings) -> dict:
    from app.llm.client import parse_json_response

    url = f"https://generativelanguage.googleapis.com/v1beta/models/{settings.LLM_MODEL}:generateContent?key={settings.GEMINI_API_KEY}"
    
    prompt = f"""Extract the following from this resume text:
1. Technical skills (list of skill names)
2. Suggested job role based on experience
3. Brief experience summary (2-3 sentences)

Resume content:
{content[:8000]}

Respond in JSON format:
{{"skills": ["skill1", "skill2"], "suggested_role": "role", "experience_summary": "summary"}}"""
    
    async with httpx.AsyncClient(timeout=60.0) as client:
        resp = await client.post(url, json={
            "contents": [{"parts": [{"text": prompt}]}],
            "generationConfig": {"temperature": 0.3}
        })
        resp.raise_for_status()
        result = resp.json()
        
        text = result["candidates"][0]["content"]["parts"][0]["text"]
        return parse_json_response(text, {}) or {}


async def _extract_with_ollama(content: str, settings) -> dict:
    from app.llm.client import parse_json_response

    url = f"{settings.OLLAMA_BASE_URL}/api/generate"
    model = (settings.OLLAMA_MODEL or "").strip() or settings.LLM_MODEL
    
    prompt = f"""Extract skills from this resume. Return JSON only.
Resume: {content[:6000]}
{{"skills": ["skill1"], "suggested_role": "role", "experience_summary": "summary"}}"""
    
    async with httpx.AsyncClient(timeout=120.0) as client:
        resp = await client.post(url, json={
            "model": model,
            "prompt": prompt,
            "format": "json",
            "stream": False
        })
        resp.raise_for_status()
        payload = resp.json()
        text = payload.get("response") or payload.get("message", {}).get("content", "")
        return parse_json_response(text, {}) or {}


@router.get("/me/skills", response_model=List[SkillResponse])
async def get_skills(request: Request):
    user = await get_current_user(request)
    
    response = supabase.table("skills").select("*").eq("user_id", user["id"]).order("name").execute()
    
    return response.data or []


@router.post("/me/skills", response_model=SkillResponse, status_code=201)
async def create_skill(skill: SkillCreate, request: Request):
    user = await get_current_user(request)
    
    existing = supabase.table("skills").select("id").eq("user_id", user["id"]).eq("name", skill.name).execute()
    if existing.data:
        raise HTTPException(status_code=409, detail="Skill already exists")
    
    response = supabase.table("skills").insert({
        **skill.model_dump(),
        "user_id": user["id"]
    }).execute()
    
    return response.data[0]


@router.get("/me/certifications", response_model=List[CertificationResponse])
async def get_certifications(request: Request):
    user = await get_current_user(request)
    
    response = supabase.table("certifications").select("*").eq("user_id", user["id"]).order("created_at", desc=True).execute()
    
    return response.data or []


@router.post("/me/certifications", response_model=CertificationResponse, status_code=201)
async def create_certification(cert: CertificationCreate, request: Request):
    user = await get_current_user(request)
    
    response = supabase.table("certifications").insert({
        **cert.model_dump(),
        "user_id": user["id"]
    }).execute()
    
    return response.data[0]


@router.get("/public/profile/{slug}", response_model=PublicProfileResponse)
async def get_public_profile(slug: str, request: Request):
    response = supabase.table("profiles").select("*").eq("slug", slug).execute()
    
    if not response.data:
        raise NotFoundError("Profile not found")
    
    profile = response.data[0]
    
    badge_count_resp = supabase.table("user_badges").select("id", count="exact").eq("user_id", profile["id"]).execute()
    skill_count_resp = supabase.table("skills").select("id", count="exact").eq("user_id", profile["id"]).execute()
    skills_resp = supabase.table("skills").select("name, level, source").eq("user_id", profile["id"]).order("name").execute()
    certifications_resp = (
        supabase.table("certifications")
        .select("name, issuer, issue_date, certificate_url")
        .eq("user_id", profile["id"])
        .order("created_at", desc=True)
        .execute()
    )
    badges_resp = (
        supabase.table("user_badges")
        .select("earned_at, badges(name, description, icon)")
        .eq("user_id", profile["id"])
        .order("earned_at", desc=True)
        .execute()
    )
    badges = []
    for earned in badges_resp.data or []:
        badge = earned.get("badges") or {}
        if isinstance(badge, list):
            badge = badge[0] if badge else {}
        if badge:
            badges.append({**badge, "earned_at": earned.get("earned_at")})
    
    return PublicProfileResponse(
        display_name=profile.get("display_name"),
        avatar_url=profile.get("avatar_url"),
        bio=profile.get("bio"),
        goal_role=profile.get("goal_role"),
        xp=profile.get("xp", 0),
        streak=profile.get("streak", 0),
        league=profile.get("league", "bronze"),
        badge_count=badge_count_resp.count if hasattr(badge_count_resp, 'count') else 0,
        skill_count=skill_count_resp.count if hasattr(skill_count_resp, 'count') else 0,
        projects=profile.get("projects") or [],
        skills=skills_resp.data or [],
        certifications=certifications_resp.data or [],
        badges=badges,
        slug=profile.get("slug"),
        created_at=profile.get("created_at"),
    )
