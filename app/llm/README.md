# LLM Client Wrapper

Centralized LLM wrapper supporting **Gemini** and **Ollama** providers.

## Quick Start

```python
from app.llm.client import llm_client

# Basic generation
result = await llm_client.generate(
    prompt="Explain quantum computing in simple terms",
    system_prompt="You are a science educator",
    max_tokens=500,
    feature="explanation",
    user_id=user_id,
)

print(result["content"])      # Response text
print(result["degraded"])     # True if fallback used
print(result["provider"])     # "gemini" or "ollama"
print(result["tokens"])       # Total tokens used
```

## Features

### 1. Multi-Provider Support
- **Primary**: Configured via `LLM_PROVIDER` (default: gemini)
- **Fallback**: Automatic failover to secondary provider
- **Degraded Mode**: Graceful response when both fail

### 2. Rate Limiting
- **Global**: Token bucket (configurable via `LLM_RPM_LIMIT`, default: 10/min)
- **Per-User**: Feature-specific daily limits
  - Mentor chat: 20 messages/day
  - Roadmap generation: 1 per 10 min
  - Assessments: 100/day

### 3. Retry with Backoff
- Max 3 retries on 429/5xx errors
- Exponential backoff: 1s → 2s → 4s (max 10s)
- Automatic provider fallback

### 4. Caching
- Neon Postgres-backed cache for expensive operations
- Used by: quiz questions, lessons, job requirements
- Default TTL: 7 days (configurable)

### 5. Usage Logging
- All calls logged to `llm_usage` table
- Tracks: feature, provider, tokens, success/failure

## Convenience Methods

### Resume Parsing
```python
skills = await llm_client.extract_resume_skills(resume_text)
# Returns: {skills: [{name, category, level}], certifications: [{name, issuer}]}
```

### Job Requirements
```python
reqs = await llm_client.extract_job_requirements([
    {"url": "...", "text": "job description...", "title": "SWE"}
])
# Returns: {required_skills[], preferred_skills[], certifications[], ...}
```

### Quiz Generation
```python
questions = await llm_client.generate_questions("Python", difficulty=3, count=10)
# Returns: [{question_text, options, correct_answer, explanation, skill_tag}]
```

### Lesson Generation
```python
lesson = await llm_client.generate_lesson("React Hooks", difficulty=2)
# Returns: {title, content (markdown), practice_items[]}
```

### Roadmap Planning
```python
steps = await llm_client.plan_roadmap("Senior Developer", current_skills, gaps)
# Returns: [{title, description, skill_name, estimated_hours, order_index}]
```

### Interview Scoring
```python
scores = await llm_client.score_interview(questions, answers, "Developer")
# Returns: {overall_score, overall_feedback, answer_scores[]}
```

## Streaming (Mentor Chat)

```python
async for chunk in llm_client.generate_stream(
    prompt=user_message,
    system_prompt=mentor_context,
    feature="mentor",
    user_id=user_id,
):
    # Each chunk is SSE-formatted: "data: {...}\n\n"
    yield chunk
```

## Configuration

| Env Var | Default | Description |
|---------|---------|-------------|
| `LLM_PROVIDER` | `gemini` | Primary provider |
| `LLM_MODEL` | `gemini-3.5-flash-lite` | Model name |
| `GEMINI_API_KEY` | *required* | Gemini API key |
| `OLLAMA_BASE_URL` | `http://localhost:11434` | Ollama endpoint |
| `LLM_RPM_LIMIT` | `10` | Requests per minute |

## Architecture

```
app/llm/
├── client.py       # Main LLMClient class (SINGLETON: llm_client)
├── rate_limiter.py # TokenBucketRateLimiter + PerUserRateLimiter
├── cache.py        # Neon-backed cache helpers
├── prompts.py      # All prompt templates (< 500 tokens each)
└── __init__.py     # Exports
```

## Error Handling

All methods return gracefully:
- `result["degraded"] == True` when using fallback/cached data
- Rate limit errors return friendly message (no exception to caller)
- Network errors trigger retry then fallback

## Testing Without API Keys

Set `LLM_PROVIDER=ollama` and run Ollama locally with any model.
The client will use Ollama as primary, Gemini as fallback.
