from datetime import datetime
from typing import Optional, Dict, Any, Union
from uuid import UUID
from pydantic import BaseModel, ConfigDict, Field


class AnnotationCreate(BaseModel):
    document_id: Union[str, UUID]
    page_number: int = Field(1, ge=1)
    selected_text: Optional[str] = None
    comment: Optional[str] = None
    color: str = "#FFEB3B"
    position_json: Dict[str, Any] = {}


class AnnotationUpdate(BaseModel):
    comment: Optional[str] = None
    color: Optional[str] = None
    position_json: Optional[Dict[str, Any]] = None


class AnnotationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: Union[str, UUID]
    document_id: Union[str, UUID]
    user_id: Union[str, UUID]
    page_number: int
    selected_text: Optional[str] = None
    comment: Optional[str] = None
    color: str
    position_json: Dict[str, Any]
    created_at: datetime
