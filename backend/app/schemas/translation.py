from datetime import datetime
from typing import Optional
from uuid import UUID
from pydantic import BaseModel, ConfigDict


class TranslationRequest(BaseModel):
    document_id: UUID
    target_language: str  # e.g., "es", "fr", "de", "zh", "ja", "ar", "hi"
    preserve_equations: bool = True
    preserve_tables: bool = True


class TranslationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    document_id: UUID
    user_id: UUID
    source_language: str
    target_language: str
    translated_content: str
    s3_key: Optional[str] = None
    created_at: datetime
