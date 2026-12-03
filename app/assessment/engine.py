import json
import logging
import re
from typing import Any, Optional, Tuple

from app.core.database import supabase
from app.llm.client import llm_client
from app.assessment.fallback_questions import get_fallback_questions

logger = logging.getLogger(__name__)


class AssessmentEngine:
    def __init__(self):
        self.llm = llm_client

    async def get_or_generate_questions(
        self, topic: str, difficulty: int = 3, count: int = 10
    ) -> list[dict]:
        """Get cached questions or generate new batch"""
        try:
            result = (
                supabase.table("quiz_questions")
                .select("*")
                .eq("topic", topic)
                .eq("difficulty", difficulty)
                .limit(count)
                .execute()
            )

            if result.data and len(result.data) >= count:
                logger.info(f"Found {len(result.data)} cached questions for {topic}")
                return result.data[:count]

            all_topic_questions = (
                supabase.table("quiz_questions")
                .select("*")
                .eq("topic", topic)
                .execute()
            )

            if all_topic_questions.data and len(all_topic_questions.data) >= count:
                logger.info(
                    f"Using {count} questions from {len(all_topic_questions.data)} total for {topic}"
                )
                return all_topic_questions.data[:count]
        except Exception as e:
            logger.warning(f"Error fetching cached questions: {e}")

        logger.info(f"Generating {count} new questions for {topic} at difficulty {difficulty}")
        generated = await self.llm.generate_questions(topic, difficulty, count)
        if not isinstance(generated, list):
            generated = []
        generated = [q for q in generated if isinstance(q, dict)]

        if not generated:
            logger.info(f"LLM unavailable; using built-in questions for {topic}")
            generated = get_fallback_questions(topic, difficulty, count)

        stored_questions = []
        seen_questions = set()
        supported_types = {"multiple_choice", "true_false", "fill_blank", "code"}

        for question in generated:
            question_text = str(question.get("question_text") or "").strip()
            if not question_text or question_text in seen_questions:
                continue
            seen_questions.add(question_text)

            question_type = question.get("question_type") or "multiple_choice"
            # The base schema only knows these enum values. Skip richer types
            # so one bad LLM question cannot abort the whole assessment.
            if question_type not in supported_types:
                continue

            try:
                question_data = {
                    "topic": topic,
                    "difficulty": difficulty,
                    "question_type": question_type,
                    "question_text": question_text,
                    "options": json.dumps(question.get("options")) if question.get("options") else None,
                    "correct_answer": question.get("correct_answer", ""),
                    "explanation": question.get("explanation", ""),
                    "skill_tag": question.get("skill_tag", ""),
                }
                insert_resp = supabase.table("quiz_questions").insert(question_data).execute()
                if insert_resp.data:
                    stored_questions.append(insert_resp.data[0])
            except Exception as e:
                logger.warning(f"Failed to cache question: {e}")

        if len(stored_questions) < count:
            for question in get_fallback_questions(topic, difficulty, count):
                question_text = question["question_text"]
                if question_text in seen_questions:
                    continue
                seen_questions.add(question_text)
                try:
                    insert_resp = supabase.table("quiz_questions").insert({
                        "topic": topic,
                        "difficulty": difficulty,
                        **question,
                    }).execute()
                    if insert_resp.data:
                        stored_questions.append(insert_resp.data[0])
                except Exception as e:
                    logger.warning(f"Failed to cache fallback question: {e}")

        return stored_questions[:count]


    def score_question(
        self, question: dict, user_answer: str
    ) -> Tuple[bool, str]:
        """Score based on question type - pure Python, no LLM needed"""
        question_type = question.get("question_type", "multiple_choice")
        correct_answer = question.get("correct_answer", "")
        options = question.get("options")

        if isinstance(options, str):
            try:
                options = json.loads(options)
            except (json.JSONDecodeError, TypeError):
                options = None

        is_correct, explanation = self._score_by_type(
            question_type, user_answer, correct_answer, options
        )

        if explanation is None:
            explanation = question.get("explanation", "")

        return is_correct, explanation

    def _score_by_type(
        self,
        question_type: str,
        user_answer: str,
        correct_answer: str,
        options: Optional[Any] = None,
    ) -> Tuple[bool, Optional[str]]:
        """Pure Python scoring logic by question type"""

        user_normalized = user_answer.strip() if user_answer else ""
        correct_normalized = correct_answer.strip() if correct_answer else ""

        if question_type == "multiple_choice":
            user_lower = user_normalized.lower()
            correct_lower = correct_normalized.lower()

            if options and isinstance(options, list):
                for i, opt in enumerate(options):
                    opt_str = str(opt).strip().lower()
                    if user_lower == opt_str or user_lower == str(i + 1) or user_lower == str(i):
                        if opt_str == correct_lower or str(opt).strip() == correct_normalized:
                            return True, None
                        break

            if user_lower == correct_lower:
                return True, None

            if user_normalized in correct_normalized or correct_normalized in user_normalized:
                similarity = self._calculate_similarity(user_normalized.lower(), correct_normalized.lower())
                if similarity > 0.85:
                    return True, None

            return False, f"The correct answer is: {correct_answer}"

        elif question_type == "match_pairs":
            try:
                user_pairs = self._parse_pairs(user_normalized)
                correct_pairs = self._parse_pairs(correct_normalized)

                if not user_pairs or not correct_pairs:
                    return False, "Invalid pair format"

                user_set = set((k.lower(), v.lower()) for k, v in user_pairs)
                correct_set = set((k.lower(), v.lower()) for k, v in correct_pairs)

                if user_set == correct_set:
                    return True, None

                missing = correct_set - user_set
                extra = user_set - correct_set
                feedback_parts = []
                if missing:
                    feedback_parts.append(f"Missing pairs: {list(missing)}")
                if extra:
                    feedback_parts.append(f"Incorrect pairs: {list(extra)}")

                return False, "; ".join(feedback_parts) if feedback_parts else "Some pairs are incorrect"
            except Exception as e:
                logger.warning(f"Error scoring match_pairs: {e}")
                return False, f"The correct answer is: {correct_answer}"

        elif question_type == "fill_blank":
            user_lower = user_normalized.lower()
            correct_lower = correct_normalized.lower()

            acceptable_answers = [correct_lower]

            if ";" in correct_lower or "," in correct_lower:
                delimiters = [";", ","]
                for delim in delimiters:
                    if delim in correct_lower:
                        acceptable_answers.extend([a.strip() for a in correct_lower.split(delim)])

            for acceptable in acceptable_answers:
                acceptable = acceptable.strip().strip("'\"")
                if user_lower == acceptable:
                    return True, None
                if acceptable in user_lower or user_lower in acceptable:
                    if self._calculate_similarity(user_lower, acceptable) > 0.8:
                        return True, None

            common_variations = {
                "true": ["yes", "1", "correct", "right"],
                "false": ["no", "0", "incorrect", "wrong"],
                "color": ["colour"],
                "center": ["centre"],
                "programme": ["program"],
            }

            for base, variations in common_variations.items():
                if correct_lower == base and user_lower in variations:
                    return True, None
                if user_lower == base and correct_lower in variations:
                    return True, None

            return False, f"The correct answer is: {correct_answer}"

        elif question_type == "order_steps":
            try:
                user_order = self._parse_order(user_normalized)
                correct_order = self._parse_order(correct_normalized)

                if not user_order or not correct_order:
                    return False, "Invalid order format"

                user_normalized_order = [str(x).lower().strip() for x in user_order]
                correct_normalized_order = [str(x).lower().strip() for x in correct_order]

                if user_normalized_order == correct_normalized_order:
                    return True, None

                first_wrong = None
                for i, (u, c) in enumerate(zip(user_normalized_order, correct_normalized_order)):
                    if u != c:
                        first_wrong = i + 1
                        break

                if first_wrong:
                    return False, f"Order incorrect starting at step {first_wrong}. Correct order: {correct_answer}"
                return False, f"The correct order is: {correct_answer}"
            except Exception as e:
                logger.warning(f"Error scoring order_steps: {e}")
                return False, f"The correct answer is: {correct_answer}"

        elif question_type == "true_false":
            user_lower = user_normalized.lower()
            correct_bool = correct_normalized.lower() in ("true", "t", "1", "yes")
            user_bool = user_lower in ("true", "t", "1", "yes")

            if user_bool == correct_bool:
                return True, None
            return False, f"The correct answer is: {correct_answer}"

        else:
            user_lower = user_normalized.lower()
            correct_lower = correct_normalized.lower()

            if user_lower == correct_lower:
                return True, None

            if self._calculate_similarity(user_lower, correct_lower) > 0.85:
                return True, None

            return False, f"The correct answer is: {correct_answer}"

    def _parse_pairs(self, text: str) -> list[tuple[str, str]]:
        """Parse pairs from text like 'A-1,B-2' or 'A:1, B:2'"""
        pairs = []
        text = text.strip()

        if text.startswith("[") and text.endswith("]"):
            try:
                data = json.loads(text)
                if isinstance(data, list):
                    for item in data:
                        if isinstance(item, (list, tuple)) and len(item) >= 2:
                            pairs.append((str(item[0]), str(item[1])))
                        elif isinstance(item, dict):
                            for k, v in item.items():
                                pairs.append((str(k), str(v)))
                return pairs
            except json.JSONDecodeError:
                pass

        patterns = [
            r"([^,\[\]]+)\s*[-=:]\s*([^,\[\]]+)",
            r"\(([^,]+),\s*([^)]+)\)",
            r"'([^']+)'\s*:\s*'([^']+)'",
            r'"([^"]+)"\s*:\s*"([^"]+)"',
        ]

        for pattern in patterns:
            matches = re.findall(pattern, text, re.IGNORECASE)
            if matches:
                pairs.extend([(m[0].strip(), m[1].strip()) for m in matches])
                if pairs:
                    return pairs

        return pairs

    def _parse_order(self, text: str) -> list:
        """Parse ordered list from text"""
        text = text.strip()

        if text.startswith("[") and text.endswith("]"):
            try:
                data = json.loads(text)
                if isinstance(data, list):
                    return data
            except json.JSONDecodeError:
                pass

        items = re.split(r"[,\n;]+", text)
        items = [item.strip().strip("\"'").strip() for item in items if item.strip()]
        return items

    def _calculate_similarity(self, s1: str, s2: str) -> float:
        """Calculate simple character-level similarity ratio"""
        if not s1 or not s2:
            return 0.0

        longer = s1 if len(s1) > len(s2) else s2
        shorter = s2 if len(s1) > len(s2) else s1

        if len(longer) == 0:
            return 1.0

        matches = sum(1 for a, b in zip(longer, shorter) if a == b)
        return (2 * matches) / (len(longer) + len(shorter))

    def adapt_difficulty(self, current: float, is_correct: bool) -> float:
        """Calculate next difficulty level adaptively"""
        if is_correct:
            return min(5.0, current + 0.5)
        else:
            return max(1.0, current - 0.5)

    def update_skill_level(
        self, user_id: str, skill_name: str, is_correct: bool
    ) -> int:
        """Update and return new skill level using exponential moving average"""
        try:
            skill_resp = (
                supabase.table("skills")
                .select("*")
                .eq("user_id", user_id)
                .eq("name", skill_name)
                .limit(1)
                .execute()
            )

            if skill_resp.data:
                skill = skill_resp.data[0]
                current_level = skill.get("level", 0)
                accuracy = 1.0 if is_correct else 0.0
                new_level = current_level * 0.8 + (accuracy * 100) * 0.2
                new_level_clamped = int(max(0, min(100, new_level)))

                supabase.table("skills").update({"level": new_level_clamped}).eq(
                    "id", skill["id"]
                ).execute()

                return new_level_clamped
            else:
                initial_level = 50 if is_correct else 10
                supabase.table("skills").insert({
                    "user_id": user_id,
                    "name": skill_name,
                    "level": initial_level,
                    "source": "assessment",
                    "category": self._infer_category(skill_name),
                }).execute()

                return initial_level
        except Exception as e:
            logger.error(f"Error updating skill level: {e}")
            return 0

    def _infer_category(self, skill_name: str) -> str:
        """Infer category from skill name"""
        skill_lower = skill_name.lower()
        categories = {
            "python": "Programming",
            "javascript": "Programming",
            "java": "Programming",
            "react": "Frontend",
            "vue": "Frontend",
            "angular": "Frontend",
            "sql": "Database",
            "database": "Database",
            "data": "Data Science",
            "ml": "Machine Learning",
            "ai": "Machine Learning",
            "devops": "DevOps",
            "cloud": "Cloud",
            "aws": "Cloud",
            "docker": "DevOps",
            "kubernetes": "DevOps",
        }

        for key, category in categories.items():
            if key in skill_lower:
                return category

        return "General"

    def check_weak_skills(self, assessment_id: str) -> list[str]:
        """Return list of skills with < 50% accuracy in this assessment"""
        weak_skills = []

        try:
            attempts_resp = (
                supabase.table("attempts")
                .select("question_id, is_correct")
                .eq("assessment_id", assessment_id)
                .execute()
            )

            if not attempts_resp.data:
                return weak_skills

            attempts = attempts_resp.data
            question_ids = list(set(a["question_id"] for a in attempts))

            if not question_ids:
                return weak_skills

            questions_resp = (
                supabase.table("quiz_questions")
                .select("id, skill_tag")
                .in_("id", question_ids)
                .execute()
            )

            question_skills = {}
            for q in (questions_resp.data or []):
                question_skills[q["id"]] = q.get("skill_tag", "General")

            skill_stats = {}
            for attempt in attempts:
                skill = question_skills.get(attempt["question_id"], "General")
                if skill not in skill_stats:
                    skill_stats[skill] = {"total": 0, "correct": 0}
                skill_stats[skill]["total"] += 1
                if attempt["is_correct"]:
                    skill_stats[skill]["correct"] += 1

            for skill, stats in skill_stats.items():
                if stats["total"] > 0:
                    accuracy = stats["correct"] / stats["total"]
                    if accuracy < 0.5:
                        weak_skills.append(skill)

        except Exception as e:
            logger.error(f"Error checking weak skills: {e}")

        return weak_skills

    def calculate_progress(
        self, assessment_id: str, total_questions: int
    ) -> dict:
        """Calculate current progress of an assessment"""
        try:
            attempts_resp = (
                supabase.table("attempts")
                .select("is_correct")
                .eq("assessment_id", assessment_id)
                .execute()
            )

            attempts = attempts_resp.data or []
            answered = len(attempts)
            correct = sum(1 for a in attempts if a.get("is_correct"))

            return {
                "answered": answered,
                "total": total_questions,
                "correct": correct,
                "wrong": answered - correct,
                "percentage": round((correct / answered * 100), 1) if answered > 0 else 0,
                "is_complete": answered >= total_questions,
            }
        except Exception as e:
            logger.error(f"Error calculating progress: {e}")
            return {"answered": 0, "total": total_questions, "correct": 0, "wrong": 0, "percentage": 0, "is_complete": False}

    def pick_next_question(
        self, questions: list[dict], used_question_ids: set[int], difficulty: float
    ) -> Optional[dict]:
        """Pick the next question at the target difficulty level"""
        target_difficulty = round(difficulty)

        available = [
            q for q in questions if q["id"] not in used_question_ids
        ]

        exact_match = [q for q in available if q.get("difficulty") == target_difficulty]
        if exact_match:
            return exact_match[0]

        closest = min(
            available,
            key=lambda q: abs(q.get("difficulty", 3) - target_difficulty),
            default=None,
        )
        return closest


assessment_engine = AssessmentEngine()
