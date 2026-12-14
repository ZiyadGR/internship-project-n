from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
# Settings inherit from pydantic base settings and settingsConfigDict tells it should load from .env file for storing sensitives informations 
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
    )

    secret_key: SecretStr
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 30 # Change the number for the expiration date

# Loaded from .env file
settings = Settings() # type: ignore[call-arg] 
