import uvicorn

from app.server_logging import UVICORN_LOG_CONFIG

if __name__ == "__main__":
    uvicorn.run(
        "app.main:app",
        host="127.0.0.1",
        port=8000,
        reload=True,
        reload_dirs=["app"],
        access_log=False,
        log_config=UVICORN_LOG_CONFIG,
    )