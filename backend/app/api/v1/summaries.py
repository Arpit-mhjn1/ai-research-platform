import uuid
from typing import List, Dict
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.core.database import get_db
from app.core.exceptions import NotFoundException
from app.api.deps import get_current_active_user
from app.models.user import User
from app.models.document import Document
from app.models.summary import Summary, SummaryType
from app.schemas.summary import SummaryCreate, SummaryResponse
from app.services.rag_service import RagService

router = APIRouter()


from typing import Union

@router.post("/generate", response_model=SummaryResponse)
async def generate_summary(
    summary_in: SummaryCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Generate structured summary (Executive, Detailed, Bullet, Chapter-wise, Key Findings, Limitations, Future Work, Keywords)
    using LLM and store in PostgreSQL.
    """
    doc_uuid = uuid.UUID(str(summary_in.document_id))
    doc_result = await db.execute(
        select(Document).where(Document.id == doc_uuid, Document.user_id == current_user.id)
    )
    doc = doc_result.scalar_one_or_none()
    if not doc:
        raise NotFoundException(resource="Document", resource_id=str(summary_in.document_id))

    # Check if this summary type already exists
    exist_result = await db.execute(
        select(Summary).where(Summary.document_id == doc_uuid, Summary.summary_type == summary_in.summary_type)
    )
    existing = exist_result.scalar_one_or_none()

    # Generate summary using specialized document summary synthesis engine
    rag = RagService()
    ai_result = await rag.generate_document_summary(
        document_id=str(doc.id),
        doc_title=doc.title,
        summary_type=summary_in.summary_type.value,
        custom_instructions=summary_in.custom_instructions or ""
    )

    if existing:
        existing.content = ai_result["answer"]
        existing.structured_json = {"type": summary_in.summary_type.value, "citations_count": len(ai_result.get("citations", []))}
        db.add(existing)
        summary_obj = existing
    else:
        # Build structured format
        summary_obj = Summary(
            document_id=doc_uuid,
            summary_type=summary_in.summary_type,
            content=ai_result["answer"],
            structured_json={"type": summary_in.summary_type.value, "citations_count": len(ai_result.get("citations", []))}
        )
        db.add(summary_obj)

    await db.commit()
    await db.refresh(summary_obj)
    return summary_obj


from pydantic import BaseModel
class MindMapResponse(BaseModel):
    mermaid_syntax: str

@router.post("/mindmap/{document_id}", response_model=MindMapResponse)
async def generate_mindmap(
    document_id: Union[str, uuid.UUID],
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Generates Mermaid.js mindmap syntax for a document using local LLM."""
    doc_uuid = uuid.UUID(str(document_id))
    doc_result = await db.execute(
        select(Document).where(Document.id == doc_uuid, Document.user_id == current_user.id)
    )
    doc = doc_result.scalar_one_or_none()
    if not doc:
        raise NotFoundException(resource="Document", resource_id=str(document_id))

    rag = RagService()
    # Fetch all chunks using local fallback for context
    all_chunks = rag._local_fallback_search(query="", document_ids=[str(doc.id)], top_k=20)
    mermaid_syntax = rag._local_mindmap_synthesis(doc_title=doc.title, all_chunks=all_chunks)
    
    return MindMapResponse(mermaid_syntax=mermaid_syntax)

class InfographicResponse(BaseModel):
    title: str
    subtitle: str
    stats: List[Dict[str, str]]
    points: List[Dict[str, str]]

@router.post("/infographic/{document_id}", response_model=InfographicResponse)
async def generate_infographic(
    document_id: Union[str, uuid.UUID],
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Generates structured JSON for an infographic using local LLM."""
    doc_uuid = uuid.UUID(str(document_id))
    doc_result = await db.execute(
        select(Document).where(Document.id == doc_uuid, Document.user_id == current_user.id)
    )
    doc = doc_result.scalar_one_or_none()
    if not doc:
        raise NotFoundException(resource="Document", resource_id=str(document_id))

    rag = RagService()
    # Fetch all chunks using local fallback for context
    all_chunks = rag._local_fallback_search(query="", document_ids=[str(doc.id)], top_k=20)
    infographic_data = rag._local_infographic_synthesis(doc_title=doc.title, all_chunks=all_chunks)
    
    return InfographicResponse(**infographic_data)

@router.get("/{document_id}", response_model=List[SummaryResponse])
async def get_document_summaries(
    document_id: Union[str, uuid.UUID],
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Retrieve all saved summaries for a specific document."""
    doc_uuid = uuid.UUID(str(document_id))
    doc_result = await db.execute(
        select(Document).where(Document.id == doc_uuid, Document.user_id == current_user.id)
    )
    if not doc_result.scalar_one_or_none():
        raise NotFoundException(resource="Document", resource_id=str(document_id))

    result = await db.execute(select(Summary).where(Summary.document_id == doc_uuid))
    return result.scalars().all()
