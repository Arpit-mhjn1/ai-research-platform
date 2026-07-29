import enum
import uuid
from sqlalchemy import Column, String, Integer, ForeignKey, Enum, JSON, Text, Uuid as UUID
from sqlalchemy.orm import relationship
from app.core.database import Base


class MessageRole(str, enum.Enum):
    USER = "user"
    ASSISTANT = "assistant"
    SYSTEM = "system"


class Chat(Base):
    """
    SQLAlchemy 2.0 ORM model for conversational RAG chat sessions.
    """
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(512), default="New Research Conversation", nullable=False)
    document_ids_json = Column(JSON, default=list, nullable=False)  # List of UUID strings attached to this chat

    # Relationships
    user = relationship("User", back_populates="chats", lazy="selectin")
    messages = relationship("ChatMessage", back_populates="chat", cascade="all, delete-orphan", order_by="ChatMessage.created_at", lazy="selectin")


class ChatMessage(Base):
    """
    SQLAlchemy 2.0 ORM model for individual messages inside a RAG session with citation references.
    """
    __tablename__ = "chat_messages"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    chat_id = Column(UUID(as_uuid=True), ForeignKey("chats.id", ondelete="CASCADE"), nullable=False, index=True)
    role = Column(Enum(MessageRole), default=MessageRole.USER, nullable=False)
    content = Column(Text, nullable=False)
    citations_json = Column(JSON, default=list, nullable=False)  # List of citation objects: {"chunk_id":..., "page_number":..., "quote":...}
    tokens_used = Column(Integer, default=0, nullable=False)

    # Relationships
    chat = relationship("Chat", back_populates="messages")
