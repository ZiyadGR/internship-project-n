from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import Literal

class Settings(BaseSettings):
# Settings inherit from pydantic base settings and settingsConfigDict tells it should load from .env file for storing sensitives informations 
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
    )

    cors_origins: str = ""

    @property
    def cors_origins_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]
    
    secret_key: SecretStr
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 30 # Change the number for the expiration date
    cookie_secure: bool = True
    cookie_samesite: Literal["lax", "strict", "none"] = "lax"

# Loaded from .env file
settings = Settings() # type: ignore[call-arg] 
