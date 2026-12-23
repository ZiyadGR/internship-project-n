from typing import Literal

from pydantic import AnyHttpUrl, Field, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
# Settings inherit from pydantic base settings and settingsConfigDict tells it should load from .env file for storing sensitives informations 
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        hide_input_in_errors=True,
    )

    cors_origins: str = ""
    database_url: str | None = None  # Optional override for isolated SQLite databases.

    @property
    def cors_origins_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]
    
    secret_key: SecretStr = Field(min_length=32)
    algorithm: str = "HS256"
    access_token_expire_minutes: int = Field(default=30, gt=0)
    cookie_secure: bool = True
    cookie_samesite: Literal["lax", "strict", "none"] = "lax"

    # Optional until the OpenReplay instance has been configured.
    openreplay_base_url: AnyHttpUrl | None = None
    openreplay_api_key: SecretStr | None = Field(default=None, min_length=1)
    openreplay_portal_project_key: str | None = Field(default=None, min_length=1)

# Loaded from .env file
settings = Settings() # type: ignore[call-arg] 
