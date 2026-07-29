import io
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
from app.models.translation import TranslationHistory
from app.schemas.translation import TranslationRequest, TranslationResponse
from app.services.storage_service import StorageService
from app.services.parser_service import ParserService
from app.services.translation_service import TranslationService

router = APIRouter()


@router.post("/translate", response_model=TranslationResponse, status_code=status.HTTP_201_CREATED)
async def translate_document(
    req: TranslationRequest,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
    s3_client = Depends(get_s3_client)
):
    """
    Translate document into target language (100+ supported) preserving LaTeX equations and Markdown tables.
    Saves translated content in object storage and PostgreSQL.
    """
    doc_res = await db.execute(select(Document).where(Document.id == req.document_id, Document.user_id == current_user.id))
    doc = doc_res.scalar_one_or_none()
    if not doc:
        raise NotFoundException(resource="Document", resource_id=req.document_id)

    storage = StorageService(s3_client=s3_client)
    file_bytes = storage.download_file(doc.s3_key)
    text = ParserService.parse_pdf(file_bytes)["full_text"] if doc.file_type == "pdf" else ParserService.parse_docx(file_bytes)["full_text"]

    translated = await TranslationService.translate_text(
        text=text,
        target_lang=req.target_language,
        preserve_equations=req.preserve_equations,
        preserve_tables=req.preserve_tables
    )

    # Check if this exact translation already exists and update it with upgraded engine output
    exist_res = await db.execute(
        select(TranslationHistory).where(TranslationHistory.document_id == doc.id, TranslationHistory.target_language == req.target_language)
    )
    existing = exist_res.scalar_one_or_none()
    if existing:
        existing.translated_content = translated
        storage.upload_file(io.BytesIO(translated.encode("utf-8")), existing.s3_key, content_type="text/plain; charset=utf-8")
        await db.commit()
        await db.refresh(existing)
        return existing

    s3_key = f"users/{current_user.id}/translations/{uuid.uuid4()}_{req.target_language}.txt"
    storage.upload_file(io.BytesIO(translated.encode("utf-8")), s3_key, content_type="text/plain; charset=utf-8")

    trans_obj = TranslationHistory(
        document_id=doc.id,
        user_id=current_user.id,
        source_language="en",
        target_language=req.target_language,
        translated_content=translated,
        s3_key=s3_key
    )
    db.add(trans_obj)
    await db.commit()
    await db.refresh(trans_obj)
    return trans_obj


@router.get("/{document_id}", response_model=List[TranslationResponse])
async def get_document_translations(
    document_id: uuid.UUID,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Retrieve all saved translations for a document."""
    result = await db.execute(
        select(TranslationHistory).where(TranslationHistory.document_id == document_id, TranslationHistory.user_id == current_user.id)
    )
    return result.scalars().all()
