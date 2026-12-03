from fastapi import Request, FastAPI
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from starlette.exceptions import HTTPException as StarletteHTTPException


class NotFoundError(Exception):
    def __init__(self, detail: str = "Resource not found"):
        self.detail = detail
        super().__init__(self.detail)


class UnauthorizedError(Exception):
    def __init__(self, detail: str = "Unauthorized"):
        self.detail = detail
        super().__init__(self.detail)


class RateLimitError(Exception):
    def __init__(self, detail: str = "Rate limit exceeded"):
        self.detail = detail
        super().__init__(self.detail)


class LLMError(Exception):
    def __init__(self, detail: str = "LLM service error", original_error: str = ""):
        self.detail = detail
        self.original_error = original_error
        super().__init__(self.detail)


class ValidationError(Exception):
    def __init__(self, detail: str = "Validation failed"):
        self.detail = detail
        super().__init__(self.detail)


async def not_found_handler(request: Request, exc: NotFoundError) -> JSONResponse:
    return JSONResponse(
        status_code=404,
        content={"detail": exc.detail, "error_type": "not_found"}
    )


async def unauthorized_handler(request: Request, exc: UnauthorizedError) -> JSONResponse:
    return JSONResponse(
        status_code=401,
        content={"detail": exc.detail, "error_type": "unauthorized"}
    )


async def rate_limit_handler(request: Request, exc: RateLimitError) -> JSONResponse:
    return JSONResponse(
        status_code=429,
        content={"detail": exc.detail, "error_type": "rate_limited"},
        headers={"Retry-After": "60"}
    )


async def llm_error_handler(request: Request, exc: LLMError) -> JSONResponse:
    return JSONResponse(
        status_code=502,
        content={
            "detail": exc.detail,
            "error_type": "llm_error",
            "original_error": exc.original_error if exc.original_error else None
        }
    )


async def validation_error_handler(request: Request, exc: ValidationError) -> JSONResponse:
    return JSONResponse(
        status_code=422,
        content={"detail": exc.detail, "error_type": "validation_error"}
    )


async def http_exception_handler(request: Request, exc: StarletteHTTPException) -> JSONResponse:
    return JSONResponse(
        status_code=exc.status_code,
        content={"detail": exc.detail}
    )


async def general_validation_handler(request: Request, exc: RequestValidationError) -> JSONResponse:
    return JSONResponse(
        status_code=422,
        content={"detail": exc.errors(), "error_type": "validation_error"}
    )


async def general_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error", "error_type": "internal_server_error"},
    )


def register_error_handlers(app: FastAPI) -> None:
    app.add_exception_handler(NotFoundError, not_found_handler)
    app.add_exception_handler(UnauthorizedError, unauthorized_handler)
    app.add_exception_handler(RateLimitError, rate_limit_handler)
    app.add_exception_handler(LLMError, llm_error_handler)
    app.add_exception_handler(ValidationError, validation_error_handler)
    app.add_exception_handler(StarletteHTTPException, http_exception_handler)
    app.add_exception_handler(RequestValidationError, general_validation_handler)
    app.add_exception_handler(Exception, general_exception_handler)
