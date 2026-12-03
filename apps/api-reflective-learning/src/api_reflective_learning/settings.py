"""Runtime configuration for the Reflective Learning API, read from the environment.

Every variable uses the ``REFLECTIVE_`` prefix and may also come from a gitignored
``.env`` file (see ``.env.example``). The defaults target the local Supabase CLI stack,
whose URLs and keys are fixed public demo values; real keys are never committed.
"""

from __future__ import annotations

from functools import lru_cache
from typing import Literal

from py_reflective_nlp import DEFAULT_EMBEDDING_MODEL, DEFAULT_GEMINI_MODEL
from pydantic import Field, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Typed service settings."""

    model_config = SettingsConfigDict(
        env_prefix="REFLECTIVE_", env_file=".env", env_file_encoding="utf-8", extra="ignore"
    )

    database_url: str = Field(
        default="postgresql://postgres:postgres@127.0.0.1:55322/postgres",
        description="Postgres DSN the API uses to reach the private `reflective` schema.",
    )
    database_schema: str = Field(default="reflective", description="Schema holding the tables.")
    supabase_url: str = Field(
        default="http://127.0.0.1:55321",
        description="Supabase project URL; JWKS and issuer are derived from it.",
    )
    jwt_secret: str | None = Field(
        default=None,
        description="HS256 secret for legacy projects. When unset, tokens are checked via JWKS.",
    )
    cors_origins: list[str] = Field(
        default_factory=lambda: ["http://localhost:4200", "http://127.0.0.1:4200"],
        description="Browser origins allowed to call the API.",
    )
    embedding_backend: Literal["hash", "fastembed"] = Field(
        default="fastembed",
        description=(
            "`fastembed` grades with a real Hugging Face sentence model, downloaded once "
            "on startup and cached under FASTEMBED_CACHE_PATH. `hash` only measures word "
            "overlap and is meant for offline tests."
        ),
    )
    embedding_model: str = Field(
        default=DEFAULT_EMBEDDING_MODEL,
        description="Hugging Face model id for the `fastembed` backend.",
    )
    content_pipeline: Literal["semantic", "statistical"] = Field(
        default="semantic",
        description=(
            "`semantic` extracts keywords as spaCy noun phrases ranked by the embedding "
            "model and builds topic-aware questions. `statistical` is the older YAKE + "
            "TextRank merge with template questions and needs no models."
        ),
    )
    gemini_api_key: SecretStr | None = Field(
        default=None,
        description=(
            "Google AI Studio key. When set, open questions are written by Gemini (one "
            "call per topic); without it, or when every LLM fails, local prompts are used."
        ),
    )
    gemini_model: str = Field(
        default=DEFAULT_GEMINI_MODEL, description="Gemini model id for open questions."
    )
    fallback_llm_base_url: str | None = Field(
        default=None,
        description=(
            "OpenAI-compatible endpoint tried after Gemini (Groq, OpenRouter, Hugging Face "
            "router, or Ollama at http://localhost:11434/v1)."
        ),
    )
    fallback_llm_model: str | None = Field(
        default=None, description="Model id for the fallback endpoint."
    )
    fallback_llm_api_key: SecretStr | None = Field(
        default=None, description="Key for the fallback endpoint (any text for Ollama)."
    )
    seed_legacy_topics: bool = Field(
        default=False, description="Import the bundled legacy topics on startup when missing."
    )

    @property
    def auth_issuer(self) -> str:
        """Expected ``iss`` claim of Supabase access tokens."""
        return f"{self.supabase_url.rstrip('/')}/auth/v1"

    @property
    def jwks_url(self) -> str:
        """Supabase JWKS endpoint for asymmetric signing keys."""
        return f"{self.auth_issuer}/.well-known/jwks.json"


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    """Return the process-wide settings (cached)."""
    return Settings()
