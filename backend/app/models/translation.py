import uuid
from sqlalchemy import Column, String, ForeignKey, Text, Uuid as UUID
from sqlalchemy.orm import relationship
from app.core.database import Base


class TranslationHistory(Base):
    """
    SQLAlchemy 2.0 ORM model tracking multi-language translations while preserving technical formatting.
    """
    __tablename__ = "translation_history"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    document_id = Column(UUID(as_uuid=True), ForeignKey("documents.id", ondelete="CASCADE"), nullable=False, index=True)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    source_language = Column(String(32), default="en", nullable=False)
    target_language = Column(String(32), nullable=False)
    translated_content = Column(Text, nullable=False)
    s3_key = Column(String(1024), nullable=True)  # Key for downloaded PDF/DOCX of translation

    # Relationships
    document = relationship("Document", back_populates="translations", lazy="selectin")
