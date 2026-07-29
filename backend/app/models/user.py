import enum
import uuid
from sqlalchemy import Column, String, Boolean, Enum, JSON, Uuid as UUID
from sqlalchemy.orm import relationship
from app.core.database import Base


class UserRole(str, enum.Enum):
    ADMIN = "admin"
    RESEARCHER = "researcher"
    USER = "user"


class User(Base):
    """
    SQLAlchemy 2.0 ORM model representing platform users with Role-Based Access Control (RBAC).
    """
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(255), nullable=True)
    role = Column(Enum(UserRole), default=UserRole.USER, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    is_verified = Column(Boolean, default=False, nullable=False)
    preferences = Column(JSON, default=lambda: {"theme": "dark", "language": "en", "notifications": True}, nullable=False)

    # Relationships
    documents = relationship("Document", back_populates="owner", cascade="all, delete-orphan", lazy="selectin")
    chats = relationship("Chat", back_populates="user", cascade="all, delete-orphan", lazy="selectin")
    presentations = relationship("GeneratedPresentation", back_populates="user", cascade="all, delete-orphan", lazy="selectin")
    annotations = relationship("Annotation", back_populates="user", cascade="all, delete-orphan", lazy="selectin")
