import uuid
from sqlalchemy import Column, String, Float, ForeignKey, JSON, Uuid as UUID
from sqlalchemy.orm import relationship
from app.core.database import Base


class AIDetectionReport(Base):
    """
    SQLAlchemy 2.0 ORM model for RoBERTa/DeBERTa-v3 AI content detection metrics.
    """
    __tablename__ = "ai_detection_reports"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    document_id = Column(UUID(as_uuid=True), ForeignKey("documents.id", ondelete="CASCADE"), nullable=False, index=True)
    ai_probability = Column(Float, nullable=False)     # e.g., 0.85 (85% AI)
    human_probability = Column(Float, nullable=False)  # e.g., 0.15 (15% Human)
    perplexity = Column(Float, nullable=False)         # Linguistic perplexity score
    burstiness = Column(Float, nullable=False)         # Sentence length/structure variance
    confidence = Column(Float, nullable=False)         # Model prediction confidence score
    model_used = Column(String(128), default="roberta-base-openai-detector", nullable=False)
    segment_analysis_json = Column(JSON, default=list, nullable=False)  # Per-paragraph score breakdown

    # Relationships
    document = relationship("Document", back_populates="ai_detection_reports", lazy="selectin")
