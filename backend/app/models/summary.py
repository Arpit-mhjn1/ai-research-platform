import enum
import uuid
from sqlalchemy import Column, ForeignKey, Enum, JSON, Text, Uuid as UUID
from sqlalchemy.orm import relationship
from app.core.database import Base


class SummaryType(str, enum.Enum):
    EXECUTIVE = "executive"
    DETAILED = "detailed"
    BULLET = "bullet"
    CHAPTER_WISE = "chapter_wise"
    KEY_FINDINGS = "key_findings"
    LIMITATIONS = "limitations"
    FUTURE_WORK = "future_work"
    KEYWORDS = "keywords"


class Summary(Base):
    """
    SQLAlchemy 2.0 ORM model for multi-format document summaries generated via LLM.
    """
    __tablename__ = "summaries"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    document_id = Column(UUID(as_uuid=True), ForeignKey("documents.id", ondelete="CASCADE"), nullable=False, index=True)
    summary_type = Column(Enum(SummaryType), default=SummaryType.EXECUTIVE, nullable=False, index=True)
    content = Column(Text, nullable=False)
    structured_json = Column(JSON, default=dict, nullable=False)  # For chapter breakdown and structured items

    # Relationships
    document = relationship("Document", back_populates="summaries", lazy="selectin")
