from datetime import datetime
from typing import Optional, Dict, Any, List
from uuid import UUID
from pydantic import BaseModel, ConfigDict
from app.models.chat import MessageRole


class ChatMessageCreate(BaseModel):
    role: MessageRole = MessageRole.USER
    content: str


class ChatMessageResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    chat_id: UUID
    role: MessageRole
    content: str
    citations_json: List[Dict[str, Any]]
    tokens_used: int
    created_at: datetime


class ChatCreate(BaseModel):
    title: Optional[str] = "New Research Conversation"
    document_ids: List[str] = []


class ChatResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    user_id: UUID
    title: str
    document_ids_json: List[str]
    messages: List[ChatMessageResponse] = []
    created_at: datetime
    updated_at: datetime


class ChatStreamQuery(BaseModel):
    chat_id: UUID
    query: str
    document_ids: Optional[List[str]] = None
