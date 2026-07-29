from datetime import datetime
from typing import Optional, Dict, Any, List
from uuid import UUID
from pydantic import BaseModel, ConfigDict


class SlideItem(BaseModel):
    title: str
    layout: str = "title_bullet"  # title_bullet, chart, comparison, quote
    bullets: List[str] = []
    notes: Optional[str] = None
    chart_data: Optional[Dict[str, Any]] = None


class PresentationCreate(BaseModel):
    document_id: UUID
    title: Optional[str] = None
    slide_count: int = 10
    theme: str = "modern_dark"
    include_charts: bool = True
    include_references: bool = True


class PresentationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    user_id: UUID
    document_id: UUID
    title: str
    slides_json: List[SlideItem]
    s3_key: Optional[str] = None
    theme: str
    created_at: datetime
