import enum
import uuid
from sqlalchemy import Column, String, Integer, ForeignKey, Enum, JSON, Text, Uuid as UUID
from sqlalchemy.orm import relationship
from pgvector.sqlalchemy import Vector
from app.core.database import Base


class DocumentStatus(str, enum.Enum):
    PENDING = "pending"
    PARSING = "parsing"
    EMBEDDING = "embedding"
    COMPLETED = "completed"
    ERROR = "error"


class Document(Base):
    """
    SQLAlchemy 2.0 ORM model for uploaded research papers, PDFs, and DOCX files.
    """
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(512), index=True, nullable=False)
    file_name = Column(String(512), nullable=False)
    file_type = Column(String(64), nullable=False)  # pdf, docx, txt
    file_size = Column(Integer, nullable=False)     # size in bytes
    s3_key = Column(String(1024), nullable=False, unique=True)
    status = Column(Enum(DocumentStatus), default=DocumentStatus.PENDING, nullable=False, index=True)
    page_count = Column(Integer, default=0, nullable=False)
    error_message = Column(Text, nullable=True)
    metadata_json = Column(JSON, default=dict, nullable=False)

    # Relationships
    owner = relationship("User", back_populates="documents", lazy="selectin")
    chunks = relationship("DocumentChunk", back_populates="document", cascade="all, delete-orphan", lazy="selectin")
    summaries = relationship("Summary", back_populates="document", cascade="all, delete-orphan", lazy="selectin")
    citations = relationship("Citation", back_populates="document", cascade="all, delete-orphan", lazy="selectin")
    presentations = relationship("GeneratedPresentation", back_populates="document", cascade="all, delete-orphan", lazy="selectin")
    translations = relationship("TranslationHistory", back_populates="document", cascade="all, delete-orphan", lazy="selectin")
    ai_detection_reports = relationship("AIDetectionReport", back_populates="document", cascade="all, delete-orphan", lazy="selectin")
    annotations = relationship("Annotation", back_populates="document", cascade="all, delete-orphan", lazy="selectin")


class DocumentChunk(Base):
    """
    SQLAlchemy 2.0 ORM model for semantic document chunks stored with pgvector embeddings.
    """
    __tablename__ = "document_chunks"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    document_id = Column(UUID(as_uuid=True), ForeignKey("documents.id", ondelete="CASCADE"), nullable=False, index=True)
    chunk_index = Column(Integer, nullable=False)
    content = Column(Text, nullable=False)
    page_number = Column(Integer, default=1, nullable=False)
    section_title = Column(String(512), nullable=True)
    embedding = Column(Vector(1536), nullable=True)  # pgvector vector storage
    metadata_json = Column(JSON, default=dict, nullable=False)

    # Relationships
    document = relationship("Document", back_populates="chunks")
