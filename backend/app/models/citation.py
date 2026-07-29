import uuid
from sqlalchemy import Column, String, Integer, ForeignKey, Text, JSON, Uuid as UUID
from sqlalchemy.orm import relationship
from app.core.database import Base


class Citation(Base):
    """
    SQLAlchemy 2.0 ORM model for scientific citations automatically extracted via SciSpacy & CrossRef API.
    """
    __tablename__ = "citations"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    document_id = Column(UUID(as_uuid=True), ForeignKey("documents.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(1024), nullable=True)
    authors = Column(JSON, default=list, nullable=False)  # List of author name strings
    doi = Column(String(256), nullable=True, index=True)
    journal = Column(String(512), nullable=True)
    publisher = Column(String(512), nullable=True)
    publication_year = Column(Integer, nullable=True)

    # Formatted Citations
    apa = Column(Text, nullable=True)
    mla = Column(Text, nullable=True)
    ieee = Column(Text, nullable=True)
    bibtex = Column(Text, nullable=True)
    ris = Column(Text, nullable=True)

    # Relationships
    document = relationship("Document", back_populates="citations", lazy="selectin")
