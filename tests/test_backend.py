import asyncio

from fastapi.testclient import TestClient

from app.agents.base import BaseAgent
from app.core.models import MatchResponse
from app.main import app
from app.match.engine import MatchEngine
from app.profile.router import extract_resume_text


def test_health_works_without_supabase_config():
    client = TestClient(app, raise_server_exceptions=False)

    response = client.get("/health")

    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "healthy"
    assert body["app_name"] == "SkillPath"


def test_protected_routes_require_authentication():
    client = TestClient(app, raise_server_exceptions=False)

    response = client.get("/api/me")

    assert response.status_code == 401
    assert response.json()["detail"] == "Missing or invalid authorization header"


def test_invalid_bearer_token_is_rejected(monkeypatch):
    from app.core.config import settings

    monkeypatch.setattr(settings, "SUPABASE_JWT_SECRET", "test-secret")
    client = TestClient(app, raise_server_exceptions=False)

    response = client.get("/api/me", headers={"Authorization": "Bearer not-a-jwt"})

    assert response.status_code == 401
    assert response.json()["detail"] == "Invalid token"


def test_match_engine_output_matches_api_response_model():
    engine = MatchEngine()

    result = engine.calculate_match(
        user_skills=[{"name": "Python", "level": 80, "source": "assessment"}],
        user_certs=[],
        job_reqs={
            "required_skills": ["Python"],
            "preferred_skills": [],
            "certifications": [],
        },
    )

    response = MatchResponse(**result, sources=[], degraded=False)

    assert response.percent >= 0
    assert response.matched[0]["skill"] == "Python"
    assert isinstance(response.breakdown, list)


def test_agent_logging_is_safe_without_database():
    agent = BaseAgent(name="test")

    asyncio.run(agent.log(action="test", details={"ok": True}))


def test_txt_resume_text_extraction():
    assert extract_resume_text("resume.txt", b"Python, SQL") == "Python, SQL"
