from typing import Optional

import jwt
from fastapi import HTTPException, Request, status
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import Response

from app.core.config import settings

JWKS_CLIENT = (
    jwt.PyJWKClient(
        f"{settings.SUPABASE_URL.rstrip('/')}/auth/v1/.well-known/jwks.json",
        cache_keys=True,
    )
    if settings.SUPABASE_URL
    else None
)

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
    issuer = f"{settings.SUPABASE_URL.rstrip('/')}/auth/v1" if settings.SUPABASE_URL else None

    if JWKS_CLIENT:
        try:
            signing_key = JWKS_CLIENT.get_signing_key_from_jwt(token)
            return jwt.decode(
                token,
                signing_key.key,
                algorithms=[signing_key.algorithm_name],
                audience="authenticated",
                issuer=issuer,
            )
        except jwt.PyJWKClientError:
            if not settings.SUPABASE_JWT_SECRET:
                raise

    if not settings.SUPABASE_JWT_SECRET:
        raise jwt.InvalidTokenError("No JWT verification key is configured")

    return jwt.decode(
        token,
        settings.SUPABASE_JWT_SECRET,
        algorithms=["HS256"],
        audience="authenticated",
        issuer=issuer,
    )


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

        if not settings.SUPABASE_JWT_SECRET and not JWKS_CLIENT:
            return Response(
                status_code=503,
                content='{"detail":"No Supabase JWT verification key is configured"}',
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
