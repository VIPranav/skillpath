import logging
from typing import Optional
from urllib.parse import quote_plus
from app.agents.base import BaseAgent
from app.agents.event_bus import event_bus
from app.core.database import supabase

logger = logging.getLogger(__name__)


def _default_task_resources(skill_name: str, goal_role: str) -> tuple[str, str]:
    skill = (skill_name or goal_role or "software development").strip()
    query = quote_plus(f"learn {skill} tutorial")
    return f"https://www.youtube.com/results?search_query={query}", "YouTube"


def _normalize_roadmap_task(task, skill_name: str, goal_role: str) -> dict | None:
    default_url, default_source = _default_task_resources(skill_name, goal_role)
    if isinstance(task, dict):
        title = str(task.get("title") or "").strip()
        completed = bool(task.get("completed", False))
        xp = task.get("xp")
        minutes = task.get("estimated_minutes") or task.get("minutes") or task.get("duration_minutes")
        task_type = str(task.get("type") or ("project" if "project" in title.lower() else "learn")).lower()
        resource_url = str(task.get("resource_url") or task.get("url") or "").strip()
        resource_title = str(task.get("resource_title") or task.get("source") or "").strip()
    else:
        title = str(task or "").strip()
        completed = False
        xp = minutes = None
        task_type = "project" if "project" in title.lower() else "learn"
        resource_url = ""
        resource_title = ""
    if not title:
        return None
    if task_type not in {"learn", "practice", "project"}:
        task_type = "project" if "project" in title.lower() else "learn"
    try:
        xp_val = int(xp) if xp is not None else (35 if task_type == "project" else 20)
    except (TypeError, ValueError):
        xp_val = 35 if task_type == "project" else 20
    try:
        minutes_val = int(minutes) if minutes is not None else (90 if task_type == "project" else 45)
    except (TypeError, ValueError):
        minutes_val = 90 if task_type == "project" else 45
    if not resource_url:
        if task_type == "project":
            resource_url = f"https://github.com/search?q={quote_plus((skill_name or goal_role) + ' project')}&type=repositories"
            resource_title = "GitHub Projects"
        else:
            resource_url, resource_title = default_url, default_source
    if not resource_title:
        resource_title = "Resource"
    return {
        "title": title,
        "completed": completed,
        "xp": max(5, min(100, xp_val)),
        "estimated_minutes": max(10, min(480, minutes_val)),
        "type": task_type,
        "resource_url": resource_url,
        "resource_title": resource_title,
    }


class ProfilerAgent(BaseAgent):
    def __init__(self):
        super().__init__("Profiler")

    async def handle_goal_change(self, user_id: str, new_goal: str, company: Optional[str] = None):
        await self.log(
            action="goal_changed",
            reasoning=f"User changed goal to {new_goal}" + (f" at {company}" if company else ""),
            user_id=user_id,
            metadata={"goal_role": new_goal, "goal_company": company},
        )
        await event_bus.emit("goal_changed", {"user_id": user_id, "goal_role": new_goal, "company": company})


class AssessorAgent(BaseAgent):
    def __init__(self):
        super().__init__("Assessor")

    async def handle_assessment_complete(self, user_id: str, topic: str, score: int, total: int):
        percentage = (score / total * 100) if total > 0 else 0
        weak_skill = percentage < 60

        await self.log(
            action="assessment_completed",
            reasoning=f"Assessment on {topic}: {score}/{total} ({percentage:.0f}%)" + (" - WEAK" if weak_skill else ""),
            user_id=user_id,
            metadata={"topic": topic, "score": score, "total": total, "percentage": percentage},
        )

        await event_bus.emit("assessment_completed", {
            "user_id": user_id,
            "topic": topic,
            "score": score,
            "total": total,
            "percentage": percentage,
            "is_weak_skill": weak_skill,
        })

        if weak_skill:
            await event_bus.emit("weak_skill", {
                "user_id": user_id,
                "skill": topic,
                "score": percentage,
            })


class JobResearcherAgent(BaseAgent):
    def __init__(self):
        super().__init__("JobResearcher")

    async def handle_job_research(self, user_id: str, company: str, role: str):
        await self.log(
            action="job_research_started",
            reasoning=f"Starting job research for {role} at {company}",
            user_id=user_id,
            metadata={"company": company, "role": role},
        )


class RoadmapPlannerAgent(BaseAgent):
    def __init__(self):
        super().__init__("RoadmapPlanner")

    async def regenerate(self, user_id: str, goal_role: str, current_skills: list = None, gaps: list = None):
        from app.llm.client import llm_client

        await self.log(
            action="roadmap_regeneration",
            reasoning=f"Regenerating roadmap for goal: {goal_role}",
            user_id=user_id,
            metadata={"goal_role": goal_role},
        )

        skills = current_skills or []
        match_gaps = gaps or []

        try:
            steps = await llm_client.plan_roadmap(
                goal_role,
                skills,
                match_gaps,
                target_skills=[
                    gap for gap in match_gaps if isinstance(gap, str)
                ] or None,
            )
            if not isinstance(steps, list):
                steps = []
            steps = [step for step in steps if isinstance(step, dict)]

            if not steps:
                # Keep the learner moving even when the LLM is unavailable.
                priority_skills = list(dict.fromkeys(match_gaps or [goal_role]))[:8]
                steps = []
                for skill in priority_skills:
                    learn_url, learn_src = _default_task_resources(skill, goal_role)
                    steps.append({
                        "title": f"Build practical skills in {skill}",
                        "description": f"Close the {skill} gap for your {goal_role} goal with focused study and a portfolio exercise.",
                        "skill_name": skill,
                        "estimated_hours": 5,
                        "tasks": [
                            {"title": f"Study the core {skill} concepts", "xp": 20, "estimated_minutes": 60, "type": "learn", "resource_url": learn_url, "resource_title": learn_src},
                            {"title": f"Complete guided practice in {skill}", "xp": 25, "estimated_minutes": 90, "type": "practice", "resource_url": learn_url, "resource_title": learn_src},
                            {"title": f"Build a small {skill} project related to {goal_role}", "xp": 40, "estimated_minutes": 150, "type": "project", "resource_url": f"https://github.com/search?q={quote_plus(skill + ' beginner project')}&type=repositories", "resource_title": "GitHub Projects"},
                        ],
                    })

            # Steps live in their own table; ``roadmaps`` has no ``steps`` column.
            existing = (
                supabase.table("roadmaps")
                .select("id, version")
                .eq("user_id", user_id)
                .eq("status", "active")
                .order("created_at", desc=True)
                .limit(1)
                .execute()
            )

            if existing.data:
                old_roadmap = existing.data[0]
                supabase.table("roadmaps").update({"status": "archived"}).eq(
                    "id", old_roadmap["id"]
                ).execute()
                version = (old_roadmap.get("version") or 1) + 1
            else:
                version = 1

            result = supabase.table("roadmaps").insert({
                "user_id": user_id,
                "goal_role": goal_role,
                "status": "active",
                "version": version,
            }).execute()
            roadmap_id = result.data[0]["id"] if result.data else None

            step_records = []
            for index, step in enumerate(steps):
                raw_tasks = step.get("tasks") or []
                if not isinstance(raw_tasks, list):
                    raw_tasks = [raw_tasks]
                tasks = []
                for task in raw_tasks:
                    normalized = _normalize_roadmap_task(task, step.get("skill_name", "") or goal_role)
                    if normalized:
                        tasks.append(normalized)
                est_hours = step.get("estimated_hours")
                if est_hours is None and tasks:
                    est_hours = round(sum(int(t.get("estimated_minutes", 0)) for t in tasks) / 60, 1)
                step_records.append({
                    "roadmap_id": roadmap_id,
                    "order_index": index,
                    "title": step.get("title", f"Step {index + 1}"),
                    "description": step.get("description", ""),
                    "skill_name": step.get("skill_name", ""),
                    "estimated_hours": est_hours,
                    "status": "not_started",
                    "tasks": tasks,
                })

            if step_records:
                supabase.table("roadmap_steps").insert(step_records).execute()

            await event_bus.emit("roadmap_updated", {
                "user_id": user_id,
                "roadmap_id": roadmap_id,
                "step_count": len(steps),
            })

            try:
                supabase.table("notifications").insert({
                    "user_id": user_id,
                    "type": "roadmap_updated",
                    "title": "Roadmap Updated",
                    "message": f"Your learning roadmap for {goal_role} has been refreshed.",
                    "action_url": "/roadmap",
                    "read": False,
                }).execute()
            except Exception as notification_error:
                logger.warning(f"Could not create roadmap notification: {notification_error}")

            return steps
        except Exception as e:
            logger.error(f"Roadmap regeneration failed for {user_id}: {e}")
            await self.log(
                action="roadmap_failed",
                reasoning=f"Failed to regenerate roadmap: {str(e)[:200]}",
                user_id=user_id,
            )
            return []


class MentorAgent(BaseAgent):
    def __init__(self):
        super().__init__("Mentor")

    async def handle_chat_message(self, user_id: str, message: str):
        await self.log(
            action="chat_message",
            reasoning=f"User sent message: {message[:100]}...",
            user_id=user_id,
        )


class Orchestrator:
    def __init__(self):
        self.profiler = ProfilerAgent()
        self.assessor = AssessorAgent()
        self.job_researcher = JobResearcherAgent()
        self.roadmap_planner = RoadmapPlannerAgent()
        self.mentor = MentorAgent()
        self._setup_event_handlers()

    def _setup_event_handlers(self):
        event_bus.on("weak_skill", self._handle_weak_skill)

    async def _handle_weak_skill(self, data: dict):
        user_id = data.get("user_id")
        skill = data.get("skill") or data.get("skill_name") or "this skill"
        # Assessment events report accuracy as a fraction (0–1), while the
        # Assessor agent reports a percentage (0–100).
        score = data.get("score")
        if score is None:
            score = data.get("accuracy")
            if score is not None:
                score = float(score) * 100
        score = float(score or 0)

        await self.roadmap_planner.log(
            action="weak_skill_detected",
            reasoning=f"Weak skill detected: {skill} ({score}%) - may need roadmap adjustment",
            user_id=user_id,
            metadata={"skill": skill, "score": score},
        )

        try:
            from app.core.database import supabase
            supabase.table("notifications").insert({
                "user_id": user_id,
                "type": "suggestion",
                "title": f"Improve your {skill} skills",
                "message": f"You scored {score:.0f}% on {skill}. Start a focused lesson, then reassess to track your progress.",
                "action_url": f"/learn?skill={skill}",
                "read": False,
            }).execute()
        except Exception as e:
            logger.warning(f"Failed to create suggestion notification: {e}")

    async def process_goal_change(self, user_id: str, goal_role: str, company: str = None):
        await self.profiler.handle_goal_change(user_id, goal_role, company)

        # A goal change should immediately re-plan the learner's path using
        # their real skill profile and the gaps for the new role.
        skills = []
        certifications = []
        gaps = []
        try:
            skills = (
                supabase.table("skills")
                .select("name, level")
                .eq("user_id", user_id)
                .execute()
                .data
                or []
            )
            certifications = (
                supabase.table("certifications")
                .select("name, issuer")
                .eq("user_id", user_id)
                .execute()
                .data
                or []
            )

            from app.match.engine import MatchEngine
            from app.match.router import _get_generic_requirements

            requirements = _get_generic_requirements(goal_role)
            match = MatchEngine().calculate_match(skills, certifications, requirements)
            gaps = [gap.get("skill") for gap in match["missing"] if gap.get("skill")]
        except Exception as error:
            logger.warning(f"Could not calculate gaps for goal change: {error}")

        await self.roadmap_planner.regenerate(user_id, goal_role, skills, gaps)


orchestrator = Orchestrator()
