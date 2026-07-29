import uuid
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.core.database import get_db
from app.core.exceptions import NotFoundException
from app.api.deps import get_current_active_user, get_s3_client
from app.models.user import User
from app.models.document import Document
from app.models.ai_detection import AIDetectionReport
from app.schemas.ai_detection import AIDetectionRequest, AIDetectionResponse
from app.services.storage_service import StorageService
from app.services.parser_service import ParserService
from app.services.ai_detection_service import AIDetectorService

router = APIRouter()


@router.post("/analyze", response_model=AIDetectionResponse, status_code=status.HTTP_201_CREATED)
async def analyze_document_ai_content(
    req: AIDetectionRequest,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
    s3_client = Depends(get_s3_client)
):
    """
    Perform linguistic analysis using RoBERTa/DeBERTa logic.
    Calculates exact Perplexity, Burstiness, and per-paragraph Human vs. AI probabilities.
    """
    doc_res = await db.execute(select(Document).where(Document.id == req.document_id, Document.user_id == current_user.id))
    doc = doc_res.scalar_one_or_none()
    if not doc:
        raise NotFoundException(resource="Document", resource_id=req.document_id)

    # Check if detection report already exists
    exist_res = await db.execute(select(AIDetectionReport).where(AIDetectionReport.document_id == doc.id))
    existing = exist_res.scalar_one_or_none()
    if existing:
        return existing

    storage = StorageService(s3_client=s3_client)
    file_bytes = storage.download_file(doc.s3_key)
    text = ParserService.parse_pdf(file_bytes)["full_text"] if doc.file_type == "pdf" else ParserService.parse_docx(file_bytes)["full_text"]

    metrics = AIDetectorService.calculate_metrics(text)

    report = AIDetectionReport(
        document_id=doc.id,
        ai_probability=metrics["ai_probability"],
        human_probability=metrics["human_probability"],
        perplexity=metrics["perplexity"],
        burstiness=metrics["burstiness"],
        confidence=metrics["confidence"],
        model_used=metrics["model_used"],
        segment_analysis_json=metrics["segment_analysis"]
    )
    db.add(report)
    await db.commit()
    await db.refresh(report)
    return report


@router.get("/{document_id}", response_model=AIDetectionResponse)
async def get_ai_detection_report(
    document_id: uuid.UUID,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Retrieve saved AI detection report for a document."""
    result = await db.execute(select(AIDetectionReport).where(AIDetectionReport.document_id == document_id))
    report = result.scalar_one_or_none()
    if not report:
        raise NotFoundException(resource="AIDetectionReport", resource_id=document_id)
    return report
