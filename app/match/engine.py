from typing import List, Dict, Any, Tuple
import logging

logger = logging.getLogger(__name__)


class MatchEngine:
    REQUIRED_WEIGHT = 0.60
    PREFERRED_WEIGHT = 0.20
    CERT_WEIGHT = 0.10
    LEVEL_BONUS_WEIGHT = 0.10

    def calculate_match(
        self,
        user_skills: List[Dict[str, Any]],
        user_certs: List[Dict[str, Any]],
        job_reqs: Dict[str, Any],
    ) -> Dict[str, Any]:
        required_skills = job_reqs.get("required_skills", [])
        preferred_skills = job_reqs.get("preferred_skills", [])
        required_certs = job_reqs.get("certifications", [])

        req_score, req_matched, req_missing = self._score_required_skills(
            user_skills, required_skills
        )
        pref_score, pref_matched, pref_missing = self._score_preferred_skills(
            user_skills, preferred_skills
        )
        cert_score, cert_matched, cert_missing = self._score_certifications(
            user_certs, required_certs
        )

        matched_skill_names = [m["skill"] for m in req_matched] + [m["skill"] for m in pref_matched]
        level_bonus = self._calculate_level_bonus(user_skills, matched_skill_names)

        total_percent = (
            req_score * self.REQUIRED_WEIGHT
            + pref_score * self.PREFERRED_WEIGHT
            + cert_score * self.CERT_WEIGHT
            + level_bonus * self.LEVEL_BONUS_WEIGHT
        )

        matched = req_matched + pref_matched + cert_matched
        missing = req_missing + pref_missing + cert_missing

        breakdown = [
            {
                "category": "required_skills",
                "score": round(req_score * self.REQUIRED_WEIGHT, 1),
                "possible": round(self.REQUIRED_WEIGHT * 100, 1),
                "details": {
                    "matched": len(req_matched),
                    "total": len(required_skills),
                    "percent": round(req_score, 1),
                    "items": req_matched,
                },
            },
            {
                "category": "preferred_skills",
                "score": round(pref_score * self.PREFERRED_WEIGHT, 1),
                "possible": round(self.PREFERRED_WEIGHT * 100, 1),
                "details": {
                    "matched": len(pref_matched),
                    "total": len(preferred_skills),
                    "percent": round(pref_score, 1),
                    "items": pref_matched,
                },
            },
            {
                "category": "certifications",
                "score": round(cert_score * self.CERT_WEIGHT, 1),
                "possible": round(self.CERT_WEIGHT * 100, 1),
                "details": {
                    "matched": len(cert_matched),
                    "total": len(required_certs),
                    "percent": round(cert_score, 1),
                    "items": cert_matched,
                },
            },
            {
                "category": "skill_level_bonus",
                "score": round(level_bonus * self.LEVEL_BONUS_WEIGHT, 1),
                "possible": round(self.LEVEL_BONUS_WEIGHT * 100, 1),
                "details": {
                    "avg_level": round(level_bonus, 1),
                    "percent": round(level_bonus, 1),
                },
            },
        ]

        return {
            "percent": round(min(total_percent, 100), 1),
            "matched": matched,
            "missing": missing,
            "breakdown": breakdown,
            "gap_analysis": self.get_top_gaps(
                {"percent": total_percent, "missing": missing}
            ),
        }

    def _score_required_skills(
        self, user_skills: List[Dict], required: List[str]
    ) -> Tuple[float, List[Dict], List[Dict]]:
        return self._score_skill_category(user_skills, required, "required")

    def _score_preferred_skills(
        self, user_skills: List[Dict], preferred: List[str]
    ) -> Tuple[float, List[Dict], List[Dict]]:
        return self._score_skill_category(user_skills, preferred, "preferred")

    def _score_skill_category(
        self, user_skills: List[Dict], skills: List[str], importance: str
    ) -> Tuple[float, List[Dict], List[Dict]]:
        matched = []
        missing = []

        user_skill_map = {}
        for skill in user_skills:
            name = skill.get("name", "").lower().strip()
            user_skill_map[name] = skill

        for skill_name in skills:
            skill_lower = skill_name.lower().strip()
            
            if skill_lower in user_skill_map:
                user_skill = user_skill_map[skill_lower]
                matched.append({
                    "skill": skill_name,
                    "status": "have",
                    "level": user_skill.get("level", 0),
                    "source": user_skill.get("source", "unknown"),
                })
            else:
                missing.append({
                    "skill": skill_name,
                    "status": "missing",
                    "importance": importance,
                    "lesson_link": f"/lessons/next?skill={skill_name.replace(' ', '%20')}",
                })

        if len(skills) == 0:
            return 100.0, [], []

        percent = (len(matched) / len(skills)) * 100
        return percent, matched, missing

    def _score_certifications(
        self, user_certs: List[Dict], required_certs: List[str]
    ) -> Tuple[float, List[Dict], List[Dict]]:
        matched = []
        missing = []

        user_cert_map = {}
        for cert in user_certs:
            name = cert.get("name", "").lower().strip()
            user_cert_map[name] = cert

        for cert_name in required_certs:
            cert_lower = cert_name.lower().strip()

            if cert_lower in user_cert_map:
                user_cert = user_cert_map[cert_lower]
                matched.append({
                    "skill": cert_name,
                    "status": "have",
                    "level": 100,
                    "source": "certification",
                    "issuer": user_cert.get("issuer", "Unknown"),
                })
            else:
                missing.append({
                    "skill": cert_name,
                    "status": "missing",
                    "importance": "certification",
                    "lesson_link": f"/lessons/next?skill={cert_name.replace(' ', '%20')}",
                })

        if len(required_certs) == 0:
            return 100.0, [], []

        percent = (len(matched) / len(required_certs)) * 100
        return percent, matched, missing

    def _calculate_level_bonus(
        self, user_skills: List[Dict], matched_skill_names: List[str]
    ) -> float:
        if not matched_skill_names:
            return 0.0

        levels = []
        user_skill_map = {s.get("name", "").lower(): s for s in user_skills}

        for skill_name in matched_skill_names:
            skill_lower = skill_name.lower().strip()
            if skill_lower in user_skill_map:
                skill = user_skill_map[skill_lower]
                level = skill.get("level", 0)
                if skill.get("source") in {"assessed", "assessment"}:
                    levels.append(level)

        if not levels:
            return 50.0

        return sum(levels) / len(levels)

    def get_top_gaps(self, match_result: Dict, limit: int = 3) -> List[Dict]:
        missing = match_result.get("missing", [])
        
        priority_order = {"required": 0, "certification": 1, "preferred": 2}
        sorted_gaps = sorted(
            missing,
            key=lambda x: priority_order.get(x.get("importance", "preferred"), 99),
        )

        top_gaps = []
        for gap in sorted_gaps[:limit]:
            top_gaps.append({
                "skill": gap["skill"],
                "importance": gap.get("importance", "unknown"),
                "lesson_available": True,
                "lesson_link": gap.get("lesson_link"),
            })

        return top_gaps
