from typing import Optional
from urllib.parse import urlsplit, urlunsplit

import jwt
from fastapi import HTTPException, Request, status
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import Response

from app.core.config import settings


def _origin(url: str) -> str:
    """Scheme + host (Neon issues tokens with this as iss/aud)."""
    parts = urlsplit(url.strip())
    return urlunsplit((parts.scheme, parts.netloc, "", "", "")).rstrip("/")


def _auth_base() -> str:
    return settings.NEON_AUTH_BASE_URL.rstrip("/")


def _jwks_url() -> Optional[str]:
    if settings.NEON_AUTH_JWKS_URL:
        return settings.NEON_AUTH_JWKS_URL.strip()
    base = _auth_base()
    if base:
        return f"{base}/.well-known/jwks.json"
    return None


def _issuers() -> list[str]:
    base = _auth_base()
    if not base:
        return []
    origin = _origin(base)
    issuers = [origin]
    if base != origin:
        issuers.append(base)
    return issuers


def _audiences() -> list[str]:
    base = _auth_base()
    values = ["authenticated"]
    if base:
        origin = _origin(base)
        values.append(origin)
        if base != origin:
            values.append(base)
    return values


def _make_jwks_client() -> Optional[jwt.PyJWKClient]:
    url = _jwks_url()
    return jwt.PyJWKClient(url, cache_keys=True) if url else None


JWKS_CLIENT = _make_jwks_client()

PUBLIC_PATHS = {
    "/health",
    "/docs",
    "/openapi.json",
    "/redoc",
}

PUBLIC_PREFIXES = (
    "/api/public/",
    "/public/",
)


def decode_access_token(token: str) -> dict:
    client = JWKS_CLIENT
    if client is None:
        raise jwt.InvalidTokenError("No Neon Auth JWT verification key is configured")

    signing_key = client.get_signing_key_from_jwt(token)
    kwargs: dict = {
        "algorithms": [signing_key.algorithm_name],
        "audience": _audiences(),
        "options": {"require": ["exp", "sub", "aud"]},
    }
    issuers = _issuers()
    if issuers:
        kwargs["issuer"] = issuers
        kwargs["options"]["require"].append("iss")
    return jwt.decode(token, signing_key.key, **kwargs)


class AuthMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next) -> Response:
        path = request.url.path

        if request.method == "OPTIONS":
            return await call_next(request)

        if path in PUBLIC_PATHS or any(path.startswith(p) for p in PUBLIC_PREFIXES):
            return await call_next(request)

        auth_header = request.headers.get("Authorization")

        if not auth_header or not auth_header.startswith("Bearer "):
            request.state.user = None
            return Response(
                status_code=401,
                content='{"detail":"Missing or invalid authorization header"}',
                media_type="application/json",
            )

        token = auth_header.removeprefix("Bearer ").strip()

        if not JWKS_CLIENT:
            return Response(
                status_code=503,
                content='{"detail":"No Neon Auth JWT verification key is configured"}',
                media_type="application/json",
            )

        try:
            payload = decode_access_token(token)
            user_id = payload.get("sub")
            if not user_id:
                raise jwt.InvalidTokenError("Token has no subject")

            request.state.user = {
                "id": user_id,
                "email": payload.get("email"),
                "role": payload.get("role", "authenticated"),
                "name": payload.get("name"),
            }
            request.state.user_id = user_id
        except jwt.PyJWTError:
            request.state.user = None
            return Response(status_code=401, content='{"detail":"Invalid token"}', media_type="application/json")

        return await call_next(request)


async def get_current_user(request: Request) -> dict:
    user = getattr(request.state, "user", None)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return user


async def get_optional_user(request: Request) -> Optional[dict]:
    return getattr(request.state, "user", None)


async def get_current_user_optional(request: Request) -> Optional[dict]:
    """Backward-compatible alias for optional authentication."""
    return await get_optional_user(request)
