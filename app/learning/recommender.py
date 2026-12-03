import logging
from typing import Optional, Dict, Any, List

from app.core.database import supabase

logger = logging.getLogger(__name__)


class LessonRecommender:
    def __init__(self):
        pass

    async def recommend_next(
        self, user_id: str, skill_hint: str = None
    ) -> dict:
        """
        Recommend next lesson based on:
        1. If skill_hint provided, prioritize that
        2. Find weakest skill related to user's goal
        3. Check what lessons exist vs what's needed
        4. Consider roadmap progression
        """
        if skill_hint:
            skill_level = self._get_skill_level(user_id, skill_hint)
            difficulty = self.calculate_lesson_difficulty(skill_level)

            has_lesson = self._check_lesson_exists(skill_hint, difficulty)

            return {
                "skill_name": skill_hint,
                "difficulty": difficulty,
                "reasoning": f"Requested lesson for {skill_hint}",
                "alternative_skills": [],
                "has_cached_lesson": has_lesson,
            }

        weakest_skill = self._find_weakest_goal_skill(user_id)

        if weakest_skill:
            skill_level = self._get_skill_level(user_id, weakest_skill)
            difficulty = self.calculate_lesson_difficulty(skill_level)

            return {
                "skill_name": weakest_skill,
                "difficulty": difficulty,
                "reasoning": f"Weakest goal-related skill: {weakest_skill}",
                "alternative_skills": self._get_alternative_skills(user_id, exclude=weakest_skill),
                "has_cached_lesson": self._check_lesson_exists(weakest_skill, difficulty),
            }

        roadmap_skill = self._get_next_roadmap_skill(user_id)

        if roadmap_skill:
            skill_level = self._get_skill_level(user_id, roadmap_skill)
            difficulty = self.calculate_lesson_difficulty(skill_level)

            return {
                "skill_name": roadmap_skill,
                "difficulty": difficulty,
                "reasoning": f"Next step in your learning roadmap: {roadmap_skill}",
                "alternative_skills": self._get_alternative_skills(user_id, exclude=roadmap_skill),
                "has_cached_lesson": self._check_lesson_exists(roadmap_skill, difficulty),
            }

        lowest_skill = self._find_lowest_skill(user_id)

        if lowest_skill:
            skill_level = self._get_skill_level(user_id, lowest_skill)
            difficulty = self.calculate_lesson_difficulty(skill_level)

            return {
                "skill_name": lowest_skill,
                "difficulty": difficulty,
                "reasoning": f"Lowest overall skill level: {lowest_skill}",
                "alternative_skills": self._get_alternative_skills(user_id, exclude=lowest_skill),
                "has_cached_lesson": self._check_lesson_exists(lowest_skill, difficulty),
            }

        return {
            "skill_name": "",
            "difficulty": 1,
            "reasoning": "No skills found. Complete an assessment to get started.",
            "alternative_skills": ["Python", "SQL", "JavaScript"],
            "has_cached_lesson": False,
        }

    def calculate_lesson_difficulty(self, current_skill_level: int) -> int:
        """
        Map skill level (0-100) to lesson difficulty (1-5):
        0-20: 1, 21-40: 2, 41-60: 3, 61-80: 4, 81-100: 5
        """
        if current_skill_level <= 20:
            return 1
        elif current_skill_level <= 40:
            return 2
        elif current_skill_level <= 60:
            return 3
        elif current_skill_level <= 80:
            return 4
        else:
            return 5

    def _get_skill_level(self, user_id: str, skill_name: str) -> int:
        """Get current skill level for a user"""
        try:
            resp = (
                supabase.table("skills")
                .select("level")
                .eq("user_id", user_id)
                .eq("name", skill_name)
                .single()
                .execute()
            )
            return resp.data.get("level", 0) if resp.data else 0
        except Exception:
            return 0

    def _find_weakest_goal_skill(self, user_id: str) -> Optional[str]:
        """Find the weakest skill among skills related to user's goal"""
        try:
            profile_resp = (
                supabase.table("profiles")
                .select("goal_role")
                .eq("id", user_id)
                .single()
                .execute()
            )

            if not profile_resp.data or not profile_resp.data.get("goal_role"):
                return None

            goal_role = profile_resp.data["goal_role"].lower()

            goal_keywords = {
                "python developer": ["Python", "Django", "Flask"],
                "javascript developer": ["JavaScript", "TypeScript", "Node.js"],
                "react developer": ["React", "JavaScript", "TypeScript"],
                "full stack": ["JavaScript", "Python", "SQL", "React"],
                "data scientist": ["Python", "SQL", "Machine Learning", "Statistics"],
                "backend developer": ["Python", "Java", "Node.js", "SQL", "APIs"],
                "frontend developer": ["React", "JavaScript", "CSS", "HTML", "TypeScript"],
                "devops engineer": ["Docker", "Kubernetes", "AWS", "Linux", "CI/CD"],
                "data analyst": ["SQL", "Python", "Excel", "Data Visualization"],
                "machine learning engineer": ["Python", "Machine Learning", "TensorFlow", "PyTorch"],
            }

            relevant_skills = []
            for role, skills in goal_keywords.items():
                if role in goal_role or any(kw in goal_role for kw in role.split()):
                    relevant_skills.extend(skills)

            if not relevant_skills:
                return None

            relevant_skills = list(set(relevant_skills))

            skills_resp = (
                supabase.table("skills")
                .select("name, level")
                .eq("user_id", user_id)
                .in_("name", relevant_skills)
                .order("level")
                .execute()
            )

            if skills_resp.data:
                return skills_resp.data[0]["name"]

            missing = [s for s in relevant_skills]
            for s in (skills_resp.data or []):
                if s["name"] in missing:
                    missing.remove(s["name"])

            return missing[0] if missing else relevant_skills[0]

        except Exception as e:
            logger.warning(f"Error finding weakest goal skill: {e}")
            return None

    def _find_lowest_skill(self, user_id: str) -> Optional[str]:
        """Find the user's absolute lowest skill"""
        try:
            resp = (
                supabase.table("skills")
                .select("name, level")
                .eq("user_id", user_id)
                .order("level")
                .limit(1)
                .execute()
            )

            if resp.data:
                return resp.data[0]["name"]
            return None
        except Exception:
            return None

    def _get_next_roadmap_skill(self, user_id: str) -> Optional[str]:
        """Get the next skill from the user's active roadmap"""
        try:
            roadmap_resp = (
                supabase.table("roadmaps")
                .select("id")
                .eq("user_id", user_id)
                .eq("status", "active")
                .single()
                .execute()
            )

            if not roadmap_resp.data:
                return None

            step_resp = (
                supabase.table("roadmap_steps")
                .select("skill_name, status")
                .eq("roadmap_id", roadmap_resp.data["id"])
                .in_("status", ["not_started", "in_progress"])
                .order("order_index")
                .limit(1)
                .execute()
            )

            if step_resp.data and step_resp.data[0].get("skill_name"):
                return step_resp.data[0]["skill_name"]

            return None
        except Exception as e:
            logger.warning(f"Error getting roadmap skill: {e}")
            return None

    def _check_lesson_exists(self, skill_name: str, difficulty: int) -> bool:
        """Check if a cached lesson exists for this skill/difficulty"""
        try:
            resp = (
                supabase.table("lessons")
                .select("id")
                .eq("skill_name", skill_name)
                .eq("difficulty", difficulty)
                .execute()
            )
            return bool(resp.data and len(resp.data) > 0)
        except Exception:
            return False

    def _get_alternative_skills(
        self, user_id: str, exclude: str = None, limit: int = 5
    ) -> List[str]:
        """Get alternative skill recommendations"""
        try:
            query = supabase.table("skills").select("name, level").eq("user_id", user_id)

            if exclude:
                query = query.neq("name", exclude)

            resp = query.order("level").limit(limit + 1).execute()

            skills = [s["name"] for s in (resp.data or []) if s["name"] != exclude]

            if len(skills) < limit:
                popular = ["Python", "JavaScript", "SQL", "React", "Git", "Docker"]
                for p in popular:
                    if p != exclude and p not in skills:
                        skills.append(p)
                    if len(skills) >= limit:
                        break

            return skills[:limit]
        except Exception:
            return ["Python", "JavaScript", "SQL"][:limit]
