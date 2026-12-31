from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )

    # Runtime Settings
    ENV: str = "development"
    PORT: int = 8000
    LOG_LEVEL: str = "info"

    # Database (Neon Serverless PostgreSQL)
    DATABASE_URL: str = "postgresql://interloc_owner:npg_vULD5FBJO4fw@ep-noisy-heart-azfxxuaz-pooler.c-3.ap-southeast-1.aws.neon.tech/interloc?sslmode=require"

    # Security & Authentication
    JWT_SECRET: str = "e7b415a782f93d18e24c5bb20d6c95a28938927163f8510ad6e58933b91a27e4"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440

    # Bank Switch SLA (Milliseconds)
    SWITCH_SLA_MAX_LATENCY_MS: int = 45

    # DPDP Act 2023 & Compliance
    DPDP_SALT_SECRET_KEY: str = "9a15b3c7d8e2f14068593a2b1c4e7f80"
    AUDIT_GENESIS_HASH: str = "0" * 64

    # Financial Liability Defaults (INR)
    RBI_MAX_COMP_LIMIT: float = 25000.0
    RBI_MAX_ELIGIBLE_LOSS: float = 50000.0
    RBI_BANK_SHARE_RATIO: float = 0.35
    CUSTOMER_HOLD_FRICTION_COST: float = 180.0
    CUSTOMER_FALSE_BLOCK_COST: float = 750.0

    # CORS Allowed Origins
    CORS_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://localhost:8000",
        "https://interloc.eclipseindia.xyz",
        "https://appassets.androidplatform.net"
    ]


settings = Settings()
