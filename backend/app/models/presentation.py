import uuid
from sqlalchemy import Column, String, ForeignKey, JSON, Uuid as UUID
from sqlalchemy.orm import relationship
from app.core.database import Base


class GeneratedPresentation(Base):
    """
    SQLAlchemy 2.0 ORM model for AI-generated PowerPoint presentations (.pptx) and Reveal.js slide decks.
    """
    __tablename__ = "generated_presentations"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    document_id = Column(UUID(as_uuid=True), ForeignKey("documents.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(512), nullable=False)
    slides_json = Column(JSON, default=list, nullable=False)  # Structured slide data: [{"title":..., "bullets":..., "chart_data":...}]
    s3_key = Column(String(1024), nullable=True)             # S3 key of the generated binary .pptx file
    theme = Column(String(128), default="modern_dark", nullable=False)

    # Relationships
    user = relationship("User", back_populates="presentations", lazy="selectin")
    document = relationship("Document", back_populates="presentations", lazy="selectin")
