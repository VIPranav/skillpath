# Assessment Module

The Assessment module provides adaptive quiz functionality for PathUp, including placement assessments, real-time difficulty adjustment, and skill level tracking.

## Features

- **Adaptive Difficulty**: Questions get harder/easier based on performance
- **Multiple Question Types**: multiple_choice, match_pairs, fill_blank, order_steps, true_false
- **Pure Python Scoring**: No LLM calls needed for answer evaluation
- **Skill Level Tracking**: Exponential moving average for skill progression
- **Weak Skill Detection**: Automatically identifies skills needing improvement
- **Event Emission**: Emits `weak_skill` events when accuracy < 50%

## File Structure

```
app/assessment/
├── __init__.py      # Module exports
├── router.py        # API endpoints (start, answer, result)
├── engine.py        # AssessmentEngine class with all logic
└── README.md        # This file
```

## API Endpoints

### POST /api/assessment/start
Start a new assessment session.

**Request Body:**
```json
{
  "topic": "Python Basics",
  "total_questions": 10,
  "difficulty": 3
}
```

**Response:**
```json
{
  "assessment_id": "uuid",
  "question": { ... },
  "question_number": 1,
  "total_questions": 10,
  "current_difficulty": 3.0
}
```

### POST /api/assessment/submit
Submit an answer and get the next question.

**Request Body:**
```json
{
  "question_id": 1,
  "user_answer": "def",
  "time_taken_seconds": 15
}
```

**Response:**
```json
{
  "correct": true,
  "explanation": "The def keyword is used to define functions...",
  "next_question": { ... },
  "progress": { "answered": 5, "total": 10, "correct": 4, ... },
  "current_skill_level": 65,
  "xp_gained": 10,
  "hearts_remaining": 5,
  "assessment_complete": false
}
```

### GET /api/assessment/{id}/result
Get final results of a completed assessment.

**Response includes:**
- Score and percentage
- Weak skills list (accuracy < 50%)
- Per-skill breakdown

## Adaptive Difficulty Algorithm

```python
# Correct answer: increase by 0.5 (max 5)
# Wrong answer: decrease by 0.5 (min 1)
new_difficulty = clamp(current_difficulty + (-0.5 or +0.5), 1, 5)
```

## Skill Level Calculation (EMA)

```python
new_level = old_level * 0.8 + (accuracy * 100) * 0.2
# Clamped to 0-100 range
```

## Question Scoring (Pure Python)

| Type | Scoring Logic |
|------|---------------|
| multiple_choice | Case-insensitive match on option text or ID |
| match_pairs | Compare sets of parsed key-value pairs |
| fill_blank | Normalized match with common variations |
| order_steps | Sequence comparison |
| true_false | Boolean value comparison |

## Testing

### Run with existing seed data:
```bash
# The seed_assessment.sql contains 30 pre-generated questions:
# - Python Basics (10 questions, mixed types)
# - SQL Fundamentals (10 questions, mixed types)
# - React Essentials (10 questions, mixed types)

# Apply seeds to your Neon Postgres database (set DATABASE_URL_UNPOOLED):
psql -U postgres -d pathup -f supabase/seed_assessment.sql
psql -U postgres -d pathup -f supabase/seed_learning.sql
```

### Test the API:

1. **Start an assessment:**
```bash
curl -X POST http://localhost:8000/api/assessment/start \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"topic": "Python Basics", "total_questions": 10}'
```

2. **Submit an answer:**
```bash
curl -X POST http://localhost:8000/api/assessment/submit \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"question_id": 1, "user_answer": "def"}'
```

3. **Get results:**
```bash
curl http://localhost:8000/api/assessment/{assessment_id}/result \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## Integration Points

- **Gamification**: Awards XP (+10 correct), loses hearts (-1 wrong)
- **Event Bus**: Emits `weak_skill` event when skill accuracy < 50%
- **LLM Client**: Used only for question generation (batch of 10)
- **Cache**: Checks `quiz_questions` table before generating

## Dependencies

- `core.models`: AssessmentStart, AnswerSubmit, GameResult
- `core.database`: Neon Postgres client (PostgREST-compatible)
- `llm.client`: llm_client for question generation
- `agents.event_bus`: event_bus for emitting weak_skill events
- `gamification.router`: add_xp, check_and_award_badges functions
