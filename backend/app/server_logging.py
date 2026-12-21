import logging
from copy import deepcopy

from starlette.requests import Request
from uvicorn.config import LOGGING_CONFIG


class RedactUvicornException(logging.Filter):
    def filter(self, record: logging.LogRecord) -> bool:
        if record.exc_info or record.exc_text:
            exception_type = record.exc_info[0] if record.exc_info else None
            record.msg = "Uvicorn exception (%s)"
            record.args = (
                exception_type.__name__ if exception_type else "unknown",
            )
            record.exc_info = None
            record.exc_text = None
            record.stack_info = None

        return True


UVICORN_LOG_CONFIG = deepcopy(LOGGING_CONFIG)
UVICORN_LOG_CONFIG.setdefault("filters", {})["redact_uvicorn_exception"] = {
    "()": RedactUvicornException,
}
UVICORN_LOG_CONFIG["loggers"]["uvicorn.error"].setdefault("filters", []).append(
    "redact_uvicorn_exception"
)


def get_route_template(request: Request) -> str | None:
    route_context = request.scope.get("fastapi", {}).get("effective_route_context")
    if route_context is not None:
        route_template = getattr(route_context, "path_format", None)
        if route_template is not None:
            return route_template

    route = request.scope.get("route")
    return getattr(route, "path_format", None) or getattr(route, "path", None)
