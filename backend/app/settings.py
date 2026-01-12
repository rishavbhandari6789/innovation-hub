from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    mongo_uri: str = "mongodb://mongo:27017"
    mongo_db: str = "innovation_hub"
    cors_origins: str = "*"  # comma-separated or '*'

settings = Settings()
