from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from app.database.db import engine, init_db
from app.schemas.config import settings
from app.routers.users import router_users
from app.routers.solutions import router_solutions
from app.routers.audit_events import router_audit_events
from fastapi.responses import JSONResponse
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from app.limiter import limiter
from app.server_logging import get_route_template
from uuid import uuid4
import json
import logging
from datetime import datetime, timezone
from time import perf_counter


@asynccontextmanager
async def lifespan(_app: FastAPI):
    # Startup
    await init_db()
    yield
    # Shutdown
    await engine.dispose()


app = FastAPI(lifespan = lifespan)


app.state.limiter = limiter


def log_rate_limit(request: Request, exc: RateLimitExceeded):
    request_logger.warning(
        "%s",
        json.dumps({
            "event": "http.rate_limited",
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "request_id": str(request.state.request_id),
            "route": get_route_template(request),
            "ip_address": request.client.host if request.client else None,
        }),
    )
    return _rate_limit_exceeded_handler(request, exc)


app.add_exception_handler(RateLimitExceeded, log_rate_limit) # type: ignore[arg-type]


@app.middleware("http")
async def origin_check(request: Request, call_next):
    if request.method in {"POST", "PUT", "PATCH", "DELETE"}:
        origin = request.headers.get("origin")
        # The browser's same-origin Swagger UI must work even when the CORS
        # allowlist is reserved for separately hosted frontends.
        same_origin = f"{request.url.scheme}://{request.url.netloc}"
        if origin and origin != same_origin and origin not in settings.cors_origins_list:
            return JSONResponse({"detail": "Origin not allowed"}, status_code=403)
    return await call_next(request)



REQUEST_ID_HEADER = "X-Request-ID"

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=[REQUEST_ID_HEADER],
    
)

request_logger = logging.getLogger("uvicorn.error")


@app.middleware("http")
async def add_request_id(request: Request, call_next):
    request_id = uuid4()
    request.state.request_id = request_id
    started_at = perf_counter()

    response = await call_next(request)
    response.headers[REQUEST_ID_HEADER] = str(request_id)

    request_logger.info(
        "%s",
        json.dumps({
            "event": "http.request",
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "request_id": str(request_id),
            "method": request.method,
            "route": get_route_template(request),
            "status_code": response.status_code,
            "duration_ms": round((perf_counter() - started_at) * 1000, 2),
        }),
    )

    return response


@app.exception_handler(Exception)
async def log_unexpected_error(request: Request, exc: Exception):
    request_id = getattr(request.state, "request_id", None) or uuid4()

    request_logger.error(
        "%s",
        json.dumps({
            "event": "http.unexpected_error",
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "request_id": str(request_id),
            "method": request.method,
            "route": get_route_template(request),
            "status_code": 500,
            "error_type": type(exc).__name__,
        }),
    )

    response = JSONResponse(
        status_code=500,
        content={"detail": "Internal server error"},
        headers={REQUEST_ID_HEADER: str(request_id)},
    )

    # The outer server-error handler builds this response outside CORSMiddleware.
    origin = request.headers.get("origin")
    response.headers.add_vary_header("Origin")
    if origin and origin in settings.cors_origins_list:
        response.headers["Access-Control-Allow-Origin"] = origin
        response.headers["Access-Control-Allow-Credentials"] = "true"
        response.headers["Access-Control-Expose-Headers"] = REQUEST_ID_HEADER

    return response

app.include_router(router_users, prefix="/api/users", tags=["User"])
app.include_router(router_solutions, prefix="/api/solutions", tags=["Solution"])
app.include_router(router_audit_events, prefix="/api/admin", tags=["Audit"])
