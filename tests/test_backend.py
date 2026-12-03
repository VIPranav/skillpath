import asyncio
import time
from types import SimpleNamespace

import jwt
from cryptography.hazmat.primitives.asymmetric import ec

from fastapi.testclient import TestClient

from app.agents.base import BaseAgent
from app.core import auth as auth_module
from app.core.config import settings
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
    assert body["app_name"] == settings.APP_NAME


def test_protected_routes_require_authentication():
    client = TestClient(app, raise_server_exceptions=False)

    response = client.get("/api/me")

    assert response.status_code == 401
    assert response.json()["detail"] == "Missing or invalid authorization header"


def test_cors_preflight_does_not_require_authentication():
    client = TestClient(app, raise_server_exceptions=False)

    response = client.options(
        "/api/me",
        headers={
            "Origin": "http://localhost:5173",
            "Access-Control-Request-Method": "GET",
            "Access-Control-Request-Headers": "authorization,content-type",
        },
    )

    assert response.status_code == 200
    assert response.headers["access-control-allow-origin"] == "http://localhost:5173"


def test_invalid_bearer_token_is_rejected(monkeypatch):
    from app.core.config import settings

    monkeypatch.setattr(settings, "SUPABASE_JWT_SECRET", "test-secret")
    client = TestClient(app, raise_server_exceptions=False)

    response = client.get("/api/me", headers={"Authorization": "Bearer not-a-jwt"})

    assert response.status_code == 401
    assert response.json()["detail"] == "Invalid token"


def test_es256_access_token_is_verified_with_jwks(monkeypatch):
    private_key = ec.generate_private_key(ec.SECP256R1())
    project_url = "https://example.supabase.co"
    monkeypatch.setattr(settings, "SUPABASE_URL", project_url)
    monkeypatch.setattr(settings, "SUPABASE_JWT_SECRET", "")
    monkeypatch.setattr(
        auth_module,
        "JWKS_CLIENT",
        SimpleNamespace(
            get_signing_key_from_jwt=lambda _token: SimpleNamespace(
                key=private_key.public_key(),
                algorithm_name="ES256",
            )
        ),
    )
    token = jwt.encode(
        {
            "sub": "user-123",
            "aud": "authenticated",
            "iss": f"{project_url}/auth/v1",
            "exp": int(time.time()) + 60,
        },
        private_key,
        algorithm="ES256",
        headers={"kid": "test-key"},
    )

    claims = auth_module.decode_access_token(token)

    assert claims["sub"] == "user-123"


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
