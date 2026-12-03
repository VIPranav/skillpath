# Job Research & Skill Match Modules

## Overview

This module provides two key capabilities for PathUp:

### 1. Job Research (`app/jobs/`)
- **Endpoint**: `POST /api/jobs/research`
- Scrapes company career pages, job boards, and search engines
- Uses LLM to extract structured requirements from scraped content
- Caches results for 7 days
- Respects robots.txt and rate limits

### 2. Skill Matching (`app/match/`)
- **Endpoint**: `GET /api/match?role=&company=`
- Pure Python matching algorithm (no LLM calls)
- Calculates match percentage based on weighted scoring
- Returns detailed breakdown with gaps and lesson recommendations

## Quick Start

### 1. Run Database Seed
```bash
# Apply seed data for demo
psql "$DATABASE_URL_UNPOOLED" -f supabase/seed_jobs.sql
```

### 2. Test Job Research Endpoint
```bash
curl -X POST http://localhost:8000/api/jobs/research \
  -H "Content-Type: application/json" \
  -d '{"company": "Google", "role": "Software Engineer"}'
```

**Response:**
```json
{
  "company": "Google",
  "role": "Software Engineer",
  "required_skills": ["Python", "Java", "Data Structures", "Algorithms", "System Design"],
  "preferred_skills": ["Go", "Kubernetes", "Cloud Computing", "Machine Learning"],
  "certifications": ["AWS Certified Cloud Practitioner", "Google Cloud Professional"],
  "experience_level": "3-5 years",
  "sources": [...],
  "cached": false,
  "degraded": false,
  "researched_at": "2024-01-15T10:30:00Z"
}
```

### 3. Test Skill Match Endpoint
```bash
curl "http://localhost:8000/api/match?role=Software%20Engineer&company=Google"
```

**Response:**
```json
{
  "percent": 72.5,
  "matched": [
    {"skill": "Python", "status": "have", "level": 85, "source": "assessed"},
    {"skill": "Java", "status": "have", "level": 70, "source": "course"}
  ],
  "missing": [
    {"skill": "System Design", "status": "missing", "importance": "required", "lesson_link": "/lessons/next?skill=System%20Design"}
  ],
  "breakdown": [...],
  "sources": [...],
  "degraded": false
}
```

## Architecture

### Job Research Flow
```
Request → Check Cache → [Hit] → Return Cached
                      → [Miss] → Scrape URLs → LLM Extract → Cache → Return
```

### Match Algorithm Weights
| Category | Weight | Description |
|----------|--------|-------------|
| Required Skills | 60% | Must-have skills for the role |
| Preferred Skills | 20% | Nice-to-have skills |
| Certifications | 10% | Required certifications |
| Level Bonus | 10% | Average assessed skill level |

## Files Structure

```
app/jobs/
├── __init__.py      # Module exports
├── router.py        # POST /api/jobs/research endpoint
├── scraper.py       # JobScraper class (robots.txt, rate limiting)
└── search_urls.py   # URL building utilities

app/match/
├── __init__.py      # Module exports
├── router.py        # GET /api/match endpoint
└── engine.py        # MatchEngine (pure Python algorithm)

supabase/
└── seed_jobs.sql    # Pre-seeded data for 5 companies
```

## Seeded Companies

| Company | Role | Key Skills |
|---------|------|------------|
| Google | Software Engineer | Python, Java, Algorithms, System Design |
| Microsoft | Software Engineer | C#, .NET, Azure, SQL |
| Meta | Frontend Engineer | JavaScript, React, TypeScript, HTML/CSS |
| Amazon | Backend Engineer | Java, Python, AWS, Microservices |
| Spotify | Data Engineer | Python, SQL, Spark, ETL |

## Testing Without External Services

The seed data allows testing without actual web scraping:

1. Run `seed_jobs.sql` to populate cache
2. Call `/api/match?role=Software Engineer&company=Google`
3. Returns match based on seeded requirements

## Error Handling

- **Scraping failures**: Falls back to role-based generic requirements, sets `degraded: true`
- **Cache misses**: Returns 404 with message to call `/jobs/research` first
- **Network timeouts**: 15 second timeout per request, graceful degradation
- **Robots.txt**: Respected for all domains, skipped if unavailable
