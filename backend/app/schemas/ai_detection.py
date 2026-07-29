from datetime import datetime
from typing import Dict, Any, List
from uuid import UUID
from pydantic import BaseModel, ConfigDict


class AIDetectionRequest(BaseModel):
    document_id: UUID


class AIDetectionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    document_id: UUID
    ai_probability: float
    human_probability: float
    perplexity: float
    burstiness: float
    confidence: float
    model_used: str
    segment_analysis_json: List[Dict[str, Any]]
    created_at: datetime
