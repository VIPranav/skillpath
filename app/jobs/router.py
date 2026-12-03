from fastapi import APIRouter, Request
from datetime import datetime, timezone, timedelta
from typing import Optional
import json
import logging

from app.core.models import JobResearchRequest
from app.core.database import supabase
from app.llm.client import llm_client
from app.llm.cache import get_cached_or_generate
from app.agents.base import BaseAgent

from .scraper import JobScraper

router = APIRouter(prefix="/api/jobs", tags=["jobs"])
logger = logging.getLogger(__name__)
agent = BaseAgent(name="job-researcher")

CACHE_TTL_DAYS = 7


@router.post("/research")
async def research_job(request: Request, body: JobResearchRequest) -> dict:
    company = body.company.strip()
    role = body.role.strip()
    
    cached = await _check_cache(company, role)
    if cached:
        cached["cached"] = True
        cached["degraded"] = False
        return cached
    
    scraper = JobScraper()
    try:
        scraped_data = await scraper.research_company(company, role)
        
        degraded = len(scraped_data) == 0
        
        if scraped_data:
            page_texts = "\n\n---\n\n".join([
                f"Source: {item['url']}\nTitle: {item['title']}\nContent: {item['text_snippet']}"
                for item in scraped_data
            ])
            
            requirements = await llm_client.extract_job_requirements(page_texts)
        else:
            requirements = _get_fallback_requirements(company, role)
            degraded = True
        
        sources = [{"url": item["url"], "title": item["title"], "snippet": item["text_snippet"][:500]} for item in scraped_data] if scraped_data else []
        
        result = {
            "company": company,
            "role": role,
            "required_skills": requirements.get("required_skills", []),
            "preferred_skills": requirements.get("preferred_skills", []),
            "certifications": requirements.get("certifications", []),
            "experience_level": requirements.get("experience_level", "Not specified"),
            "sources": sources,
            "cached": False,
            "degraded": degraded,
            "researched_at": datetime.now(timezone.utc).isoformat(),
        }
        
        await _cache_result(company, role, requirements, sources)
        
        await agent.log(
            action="job_research_completed",
            details={
                "company": company,
                "role": role,
                "sources_count": len(scraped_data),
                "required_skills_count": len(requirements.get("required_skills", [])),
                "degraded": degraded,
            },
        )
        
        return result
    
    finally:
        await scraper.close()


async def _check_cache(company: str, role: str) -> Optional[dict]:
    try:
        expires_at = datetime.now(timezone.utc) - timedelta(days=CACHE_TTL_DAYS)
        
        response = supabase.table("job_requirements_cache")\
            .select("*")\
            .eq("company", company)\
            .eq("role", role)\
            .gte("expires_at", expires_at.isoformat())\
            .order("fetched_at", desc=True)\
            .limit(1)\
            .execute()
        
        if response.data:
            cached = response.data[0]
            requirements = cached.get("requirements", {})
            if isinstance(requirements, str):
                requirements = json.loads(requirements)
            
            sources = cached.get("sources", "[]")
            if isinstance(sources, str):
                sources = json.loads(sources)
            
            return {
                "company": cached["company"],
                "role": cached["role"],
                "required_skills": requirements.get("required_skills", []),
                "preferred_skills": requirements.get("preferred_skills", []),
                "certifications": requirements.get("certifications", []),
                "experience_level": requirements.get("experience_level", "Not specified"),
                "sources": sources,
                "cached": True,
                "degraded": False,
                "researched_at": cached.get("fetched_at"),
            }
    except Exception as e:
        logger.warning(f"Cache check failed: {e}")
    
    return None


async def _cache_result(company: str, role: str, requirements: dict, sources: list):
    try:
        expires_at = datetime.now(timezone.utc) + timedelta(days=CACHE_TTL_DAYS)
        
        supabase.table("job_requirements_cache").insert({
            "company": company,
            "role": role,
            "requirements": requirements,
            "sources": sources,
            "fetched_at": datetime.now(timezone.utc).isoformat(),
            "expires_at": expires_at.isoformat(),
        }).execute()
    except Exception as e:
        logger.warning(f"Failed to cache result: {e}")


def _get_fallback_requirements(company: str, role: str) -> dict:
    role_lower = role.lower()
    
    if "frontend" in role_lower or "front-end" in role_lower or "front end" in role_lower:
        return {
            "required_skills": ["JavaScript", "HTML", "CSS", "React", "TypeScript"],
            "preferred_skills": ["Next.js", "GraphQL", "Testing", "Performance Optimization"],
            "certifications": [],
            "experience_level": "2-3 years",
        }
    elif "backend" in role_lower or "back-end" in role_lower or "back end" in role_lower:
        return {
            "required_skills": ["Python", "Java", "REST APIs", "SQL", "System Design"],
            "preferred_skills": ["Kubernetes", "Redis", "Message Queues", "CI/CD"],
            "certifications": ["AWS Solutions Architect Associate"],
            "experience_level": "3-5 years",
        }
    elif "fullstack" in role_lower or "full-stack" in role_lower or "full stack" in role_lower:
        return {
            "required_skills": ["JavaScript", "Python", "React", "SQL", "REST APIs"],
            "preferred_skills": ["TypeScript", "Docker", "AWS", "GraphQL"],
            "certifications": ["AWS Cloud Practitioner"],
            "experience_level": "3-5 years",
        }
    elif "data" in role_lower and ("engineer" in role_lower or "scientist" in role_lower or "analyst" in role_lower):
        return {
            "required_skills": ["Python", "SQL", "ETL", "Data Modeling", "Statistics"],
            "preferred_skills": ["Spark", "Airflow", "dbt", "Machine Learning"],
            "certifications": ["GCP Data Engineer"],
            "experience_level": "2-4 years",
        }
    elif "devops" in role_lower or "sre" in role_lower or "platform" in role_lower:
        return {
            "required_skills": ["Linux", "Docker", "Kubernetes", "CI/CD", "Cloud (AWS/GCP/Azure)"],
            "preferred_skills": ["Terraform", "Monitoring", "Python", "Networking"],
            "certifications": ["Kubernetes Administrator", "AWS DevOps Engineer"],
            "experience_level": "3-5 years",
        }
    else:
        return {
            "required_skills": ["Python", "JavaScript", "Git", "Data Structures", "Problem Solving"],
            "preferred_skills": ["Cloud Computing", "Agile/Scrum", "Testing", "Documentation"],
            "certifications": [],
            "experience_level": "2-4 years",
        }
