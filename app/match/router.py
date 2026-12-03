from fastapi import APIRouter, Request, HTTPException, Query
from typing import Optional
import json
import logging

from app.core.models import MatchResponse, JobResearchRequest
from app.core.database import supabase
from app.agents.base import BaseAgent

from .engine import MatchEngine

router = APIRouter(prefix="/api/match", tags=["match"])
logger = logging.getLogger(__name__)
agent = BaseAgent(name="skill-matcher")
engine = MatchEngine()


@router.get("", response_model=MatchResponse)
async def calculate_match(
    request: Request,
    role: str = Query(..., description="Job role to match against"),
    company: Optional[str] = Query(None, description="Company name (optional)"),
):
    from app.core.auth import get_current_user

    user = await get_current_user(request)
    user_id = user["id"]

    job_reqs = await _get_job_requirements(company, role)
    
    user_skills = await _get_user_skills(user_id)
    user_certs = await _get_user_certifications(user_id)
    
    result = engine.calculate_match(user_skills, user_certs, job_reqs)
    
    sources = job_reqs.get("_sources", [])
    
    await _enrich_missing_with_lessons(result["missing"])

    # Persist the latest match so mentor context can surface current gaps.
    try:
        supabase.table("match_scores").insert({
            "user_id": user_id,
            "match_percentage": result["percent"],
            "missing_skills": [item.get("skill") for item in result["missing"] if item.get("skill")],
            "matched_skills": [item.get("skill") for item in result["matched"] if item.get("skill")],
            "role": role,
            "company": company,
        }).execute()
    except Exception as error:
        logger.warning("Could not persist match score: %s", error)

    await agent.log(
        action="match_calculated",
        details={
            "user_id": user_id,
            "role": role,
            "company": company,
            "match_percent": result["percent"],
            "matched_count": len(result["matched"]),
            "missing_count": len(result["missing"]),
        },
        user_id=user_id,
    )
    
    return MatchResponse(
        percent=result["percent"],
        matched=result["matched"],
        missing=result["missing"],
        breakdown=result["breakdown"],
        sources=sources,
        degraded=job_reqs.get("_degraded", False),
    )


async def _get_job_requirements(company: Optional[str], role: str) -> dict:
    if company:
        try:
            response = (
                supabase.table("job_requirements_cache")
                .select("*")
                .eq("company", company.strip())
                .eq("role", role.strip())
                .order("fetched_at", desc=True)
                .limit(1)
                .execute()
            )
            
            if response.data:
                cached = response.data[0]
                requirements = cached.get("requirements", {})
                if isinstance(requirements, str):
                    requirements = json.loads(requirements)
                
                sources = cached.get("sources", "[]")
                if isinstance(sources, str):
                    sources = json.loads(sources)
                
                requirements["_sources"] = sources
                requirements["_degraded"] = False
                return requirements
        except Exception as e:
            logger.warning(f"Failed to fetch cached job requirements: {e}")
        
        # No cached research yet: still return a useful comparison using the
        # role's generic requirements instead of blocking the whole feature.
        logger.info("No cached requirements for %s - %s; using generic role data", company, role)
        fallback = _get_generic_requirements(role)
        fallback["_sources"] = [
            {"url": "", "title": f"Generic {role} requirements (company research not run yet)"}
        ]
        fallback["_degraded"] = True
        return fallback
    
    return _get_generic_requirements(role)


async def _get_user_skills(user_id: str) -> list:
    try:
        response = (
            supabase.table("skills")
            .select("*")
            .eq("user_id", user_id)
            .execute()
        )
        return response.data if response.data else []
    except Exception as e:
        logger.warning(f"Failed to fetch user skills: {e}")
        return []


async def _get_user_certifications(user_id: str) -> list:
    try:
        response = (
            supabase.table("certifications")
            .select("*")
            .eq("user_id", user_id)
            .execute()
        )
        return response.data if response.data else []
    except Exception as e:
        logger.warning(f"Failed to fetch user certifications: {e}")
        return []


def _get_generic_requirements(role: str) -> dict:
    role_lower = role.lower()
    
    generic_reqs = {
        "full stack developer": {
            "required_skills": ["Python", "SQL", "HTML", "JavaScript", "React", "Node.js"],
            "preferred_skills": ["Git", "REST APIs", "TypeScript", "Testing"],
            "certifications": [],
            "_sources": [{"url": "", "title": "Generic Full Stack Developer Requirements"}],
            "_degraded": True,
        },
        "fullstack developer": {
            "required_skills": ["Python", "SQL", "HTML", "JavaScript", "React", "Node.js"],
            "preferred_skills": ["Git", "REST APIs", "TypeScript", "Testing"],
            "certifications": [],
            "_sources": [{"url": "", "title": "Generic Full Stack Developer Requirements"}],
            "_degraded": True,
        },
        "frontend developer": {
            "required_skills": ["HTML", "CSS", "JavaScript", "React", "TypeScript"],
            "preferred_skills": ["Next.js", "Testing", "Accessibility", "Git"],
            "certifications": [],
            "_sources": [{"url": "", "title": "Generic Frontend Developer Requirements"}],
            "_degraded": True,
        },
        "software engineer": {
            "required_skills": ["Python", "Java", "Data Structures", "Algorithms", "Git"],
            "preferred_skills": ["Docker", "AWS", "CI/CD", "Agile"],
            "certifications": ["AWS Cloud Practitioner"],
            "_sources": [{"url": "", "title": "Generic Software Engineer Requirements"}],
            "_degraded": True,
        },
        "frontend engineer": {
            "required_skills": ["JavaScript", "HTML", "CSS", "React", "TypeScript"],
            "preferred_skills": ["Next.js", "GraphQL", "Testing", "Performance"],
            "certifications": [],
            "_sources": [{"url": "", "title": "Generic Frontend Engineer Requirements"}],
            "_degraded": True,
        },
        "backend engineer": {
            "required_skills": ["Python", "Java", "REST APIs", "SQL", "System Design"],
            "preferred_skills": ["Redis", "Kubernetes", "Message Queues", "CI/CD"],
            "certifications": ["AWS Solutions Architect Associate"],
            "_sources": [{"url": "", "title": "Generic Backend Engineer Requirements"}],
            "_degraded": True,
        },
        "data engineer": {
            "required_skills": ["Python", "SQL", "ETL", "Data Modeling", "Spark"],
            "preferred_skills": ["Airflow", "dbt", "Kafka", "Cloud Data Warehouses"],
            "certifications": ["GCP Data Engineer"],
            "_sources": [{"url": "", "title": "Generic Data Engineer Requirements"}],
            "_degraded": True,
        },
        "devops engineer": {
            "required_skills": ["Linux", "Docker", "Kubernetes", "CI/CD", "Cloud"],
            "preferred_skills": ["Terraform", "Monitoring", "Python", "Networking"],
            "certifications": ["Kubernetes Administrator"],
            "_sources": [{"url": "", "title": "Generic DevOps Engineer Requirements"}],
            "_degraded": True,
        },
    }
    
    for key, reqs in generic_reqs.items():
        if key in role_lower:
            return reqs
    
    return generic_reqs["software engineer"]


async def _enrich_missing_with_lessons(missing: list):
    for item in missing:
        if item.get("status") == "missing":
            skill_name = item.get("skill", "")
            try:
                response = (
                    supabase.table("lessons")
                    .select("id, title")
                    .ilike("skill_name", f"%{skill_name}%")
                    .limit(1)
                    .execute()
                )
                
                if response.data:
                    lesson = response.data[0]
                    item["lesson_id"] = lesson["id"]
                    item["lesson_title"] = lesson["title"]
                    item["lesson_link"] = f"/learn?lesson={lesson['id']}"
                    item["lesson_available"] = True
                else:
                    item["lesson_available"] = False
            except Exception:
                item["lesson_available"] = False
