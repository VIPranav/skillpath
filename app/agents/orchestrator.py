import logging
from typing import Optional
from app.agents.base import BaseAgent
from app.agents.event_bus import event_bus
from app.core.database import supabase

logger = logging.getLogger(__name__)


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
            steps = await llm_client.plan_roadmap(goal_role, skills, match_gaps)

            existing = (
                supabase.table("roadmaps")
                .select("id")
                .eq("user_id", user_id)
                .execute()
            )

            roadmap_data = {
                "user_id": user_id,
                "goal_role": goal_role,
                "status": "active",
                "steps": steps,
            }

            if existing.data and len(existing.data) > 0:
                roadmap_id = existing.data[0]["id"]
                supabase.table("roadmaps").update(roadmap_data).eq("id", roadmap_id).execute()
            else:
                result = supabase.table("roadmaps").insert(roadmap_data).execute()
                roadmap_id = result.data[0]["id"] if result.data else None

            await event_bus.emit("roadmap_updated", {
                "user_id": user_id,
                "roadmap_id": roadmap_id,
                "step_count": len(steps),
            })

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
        await self.roadmap_planner.regenerate(user_id, goal_role)


orchestrator = Orchestrator()
