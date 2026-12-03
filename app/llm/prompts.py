RESUME_SKILLS_PROMPT = """Extract skills and certifications from this resume.
Return JSON: {{"skills": [{{"name", "category", "level": 1-100}}], "certifications": [{{"name", "issuer"}}]}}
Resume:
{resume_text}"""

JOB_REQUIREMENTS_PROMPT = """Extract job requirements from these job postings.
Return JSON: {{"required_skills": [], "preferred_skills": [], "certifications": [], "experience_level": "", "sources": []}}
Job Postings:
{job_texts}"""

QUIZ_QUESTIONS_PROMPT = """Generate {count} quiz questions about "{topic}" at difficulty {difficulty}/5.
Return JSON array: [{{"question_text", "question_type": "multiple_choice|short_answer", "options": [], "correct_answer", "explanation", "skill_tag"}}]"""

LESSON_PROMPT = """Generate a lesson for skill "{skill_name}" at difficulty level {difficulty}.
Return JSON: {{"title": "lesson title", "content": "markdown lesson text", "practice_items": ["exercise 1", "exercise 2"]}}"""

ROADMAP_PROMPT = """Create a personalized learning roadmap for a user targeting the role "{goal_role}" at "{goal_company}".
Current skills and levels: {current_skills}
Current certifications: {certifications}
Target skills: {target_skills}
Target certifications: {target_certifications}
Priority gaps from the role and company match: {match_gaps}
Return JSON array of steps. Each step must have:
- title, description, skill_name, estimated_hours (number), order_index (number)
- tasks: array of 2-4 objects, each with:
  - title (concise actionable checklist item)
  - xp (integer, 10-50 based on effort)
  - estimated_minutes (integer)
  - type ("learn" | "practice" | "project")
  - resource_url (reputable learning URL, or "" if not applicable)
  - resource_title (short source name, or "")

Address highest-priority skill and certification gaps first. Use company context where relevant. Include at least one project task for major skill gaps. Do not assign tasks for skills/certifications the user already has. Order logically from foundational to advanced. Max 12 steps."""

INTERVIEW_QUESTIONS_PROMPT = """Generate {count} interview questions for a "{role}" position.
Mix of: behavioral (40%), technical (35%), situational (15%), cultural fit (10%).
Return JSON array: [{{"id": number, "question", "category", "sample_good_answer": "brief example"}}]"""

INTERVIEW_SCORING_PROMPT = """Score these interview answers for a {role} position.
Questions and answers:
{qa_pairs}
Return JSON: {{"overall_score": 0-100, "overall_feedback": "2-3 sentences", "answer_scores": [{{"score": 0-100, "feedback": "1-2 sentences"}}]}}
"""

MENTOR_SYSTEM_PROMPT = """You are SkillPath Mentor, an AI career guide for {user_name}.
User's goal: {goal_role} at {goal_company}.
Current skills: {top_5_skills}.
Roadmap next steps: {next_3_steps}.
Areas to improve: {top_3_gaps}.
Be concise, actionable, encouraging. Max 3-4 sentences per response."""

MENTOR_SUMMARIZE_PROMPT = """Summarize this conversation concisely (under 100 words). Focus on key topics discussed and any action items.
Conversation:
{messages}"""
