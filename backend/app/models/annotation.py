import uuid
from sqlalchemy import Column, String, Integer, ForeignKey, Text, JSON, Uuid as UUID
from sqlalchemy.orm import relationship
from app.core.database import Base


class Annotation(Base):
    """
    SQLAlchemy 2.0 ORM model storing user highlights, comments, bookmarks, and notes inside PDFs.
    """
    __tablename__ = "annotations"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    document_id = Column(UUID(as_uuid=True), ForeignKey("documents.id", ondelete="CASCADE"), nullable=False, index=True)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    page_number = Column(Integer, default=1, nullable=False)
    selected_text = Column(Text, nullable=True)  # Highlighted snippet
    comment = Column(Text, nullable=True)        # User note/comment
    color = Column(String(32), default="#FFEB3B", nullable=False)  # Hex color (yellow, green, pink, etc.)
    position_json = Column(JSON, default=dict, nullable=False)     # Bounding box coordinates {x1, y1, x2, y2}

    # Relationships
    document = relationship("Document", back_populates="annotations", lazy="selectin")
    user = relationship("User", back_populates="annotations", lazy="selectin")
