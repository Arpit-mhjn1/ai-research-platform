from datetime import datetime
from typing import Dict, Any, Optional, Union
from uuid import UUID
from pydantic import BaseModel, ConfigDict
from app.models.summary import SummaryType


class SummaryCreate(BaseModel):
    document_id: Union[str, UUID]
    summary_type: SummaryType = SummaryType.EXECUTIVE
    custom_instructions: Optional[str] = None


class SummaryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: Union[str, UUID]
    document_id: Union[str, UUID]
    summary_type: SummaryType
    content: str
    structured_json: Dict[str, Any]
    created_at: datetime
