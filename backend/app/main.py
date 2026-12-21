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
from uuid import uuid4

@asynccontextmanager
async def lifespan(_app: FastAPI):
    # Startup
    await init_db()
    yield
    # Shutdown
    await engine.dispose()


app = FastAPI(lifespan = lifespan)

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler) # type: ignore[arg-type]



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



app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    
)

@app.middleware("http")
async def add_request_id(request: Request, call_next):
    request_id = uuid4()
    request.state.request_id = request_id

    response = await call_next(request)
    response.headers["X-Request-ID"] = str(request_id)
    return response

app.include_router(router_users, prefix="/api/users", tags=["User"])
app.include_router(router_solutions, prefix="/api/solutions", tags=["Solution"])
app.include_router(router_audit_events, prefix="/api/admin", tags=["Audit"])
