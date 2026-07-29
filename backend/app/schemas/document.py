from datetime import datetime
from typing import Optional, Dict, Any, List, Union
from uuid import UUID
from pydantic import BaseModel, ConfigDict
from app.models.document import DocumentStatus


class DocumentChunkResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: Union[str, UUID]
    document_id: Union[str, UUID]
    chunk_index: int
    content: str
    page_number: int
    section_title: Optional[str] = None
    metadata_json: Dict[str, Any]


class DocumentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: Union[str, UUID]
    user_id: Union[str, UUID]
    title: str
    file_name: str
    file_type: str
    file_size: int
    s3_key: str
    status: DocumentStatus
    page_count: int
    error_message: Optional[str] = None
    metadata_json: Dict[str, Any]
    created_at: datetime
    updated_at: datetime


class DocumentUploadResponse(BaseModel):
    document_id: Union[str, UUID]
    file_name: str
    status: DocumentStatus
    message: str


class DocumentListResponse(BaseModel):
    total: int
    items: List[DocumentResponse]
