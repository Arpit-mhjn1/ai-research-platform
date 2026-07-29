import uuid
from typing import Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.core.database import get_db
from app.core.exceptions import NotFoundException
from app.api.deps import get_current_active_user, get_s3_client
from app.models.user import User
from app.models.document import Document
from app.services.storage_service import StorageService
from app.services.parser_service import ParserService
from app.services.comparison_service import ComparisonService

router = APIRouter()


@router.get("/compare")
async def compare_two_documents(
    doc_a_id: uuid.UUID = Query(..., description="UUID of Document A"),
    doc_b_id: uuid.UUID = Query(..., description="UUID of Document B"),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
    s3_client = Depends(get_s3_client)
) -> Dict[str, Any]:
    """
    Perform side-by-side comparative analysis between Document A and Document B.
    Returns differences, common topics, new findings, contradictions, and comparison table.
    """
    res_a = await db.execute(select(Document).where(Document.id == doc_a_id, Document.user_id == current_user.id))
    doc_a = res_a.scalar_one_or_none()
    if not doc_a:
        raise NotFoundException(resource="Document A", resource_id=doc_a_id)

    res_b = await db.execute(select(Document).where(Document.id == doc_b_id, Document.user_id == current_user.id))
    doc_b = res_b.scalar_one_or_none()
    if not doc_b:
        raise NotFoundException(resource="Document B", resource_id=doc_b_id)

    storage = StorageService(s3_client=s3_client)
    try:
        bytes_a = storage.download_file(doc_a.s3_key)
        bytes_b = storage.download_file(doc_b.s3_key)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to read document files from storage: {e}")

    text_a = ParserService.parse_pdf(bytes_a)["full_text"] if doc_a.file_type == "pdf" else ParserService.parse_docx(bytes_a)["full_text"]
    text_b = ParserService.parse_pdf(bytes_b)["full_text"] if doc_b.file_type == "pdf" else ParserService.parse_docx(bytes_b)["full_text"]

    comparison = await ComparisonService.compare_documents(
        doc_a_title=doc_a.title,
        doc_a_text=text_a,
        doc_b_title=doc_b.title,
        doc_b_text=text_b
    )
    return comparison
