from fastapi import Request, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import Response
from typing import Optional
import jwt
from app.core.config import settings

security = HTTPBearer(auto_error=False)

PUBLIC_PATHS = {
    "/health",
    "/docs",
    "/openapi.json",
    "/redoc",
}

PUBLIC_PREFIXES = (
    "/public/",
)


class AuthMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next) -> Response:
        path = request.url.path
        
        if path in PUBLIC_PATHS or path.startswith(PUBLIC_PREFIXES):
            return await call_next(request)
        
        auth_header = request.headers.get("Authorization")
        
        if not auth_header or not auth_header.startswith("Bearer "):
            request.state.user = None
            if not any(path.startswith(p) for p in PUBLIC_PREFIXES) and path not in PUBLIC_PATHS:
                return Response(status_code=401, content='{"detail":"Missing or invalid authorization header"}', media_type="application/json")
            return await call_next(request)
        
        token = auth_header.split(" ")[1]
        
        try:
            payload = jwt.decode(
                token,
                options={"verify_signature": False}
            )
            request.state.user = {
                "id": payload.get("sub"),
                "email": payload.get("email"),
                "role": payload.get("role", "authenticated"),
            }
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
