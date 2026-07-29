import io
import uuid
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status, Response
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.core.database import get_db
from app.core.exceptions import NotFoundException
from app.api.deps import get_current_active_user, get_s3_client
from app.models.user import User
from app.models.document import Document, DocumentChunk
from app.models.summary import Summary, SummaryType
from app.models.presentation import GeneratedPresentation
from app.schemas.presentation import PresentationCreate, PresentationResponse
from app.services.storage_service import StorageService
from app.services.ppt_service import PptService

router = APIRouter()


@router.post("/generate", response_model=PresentationResponse, status_code=status.HTTP_201_CREATED)
async def generate_presentation(
    ppt_in: PresentationCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
    s3_client = Depends(get_s3_client)
):
    """
    Synthesize structured JSON slides (`SlideItem`), compile binary `.pptx` presentation using python-pptx,
    save to S3/MinIO, and store preview structure for Reveal.js web preview.
    """
    doc_res = await db.execute(select(Document).where(Document.id == ppt_in.document_id, Document.user_id == current_user.id))
    doc = doc_res.scalar_one_or_none()
    if not doc:
        raise NotFoundException(resource="Document", resource_id=ppt_in.document_id)

    # Fetch executive summary if available to guide slide generation
    sum_res = await db.execute(
        select(Summary).where(Summary.document_id == doc.id, Summary.summary_type == SummaryType.EXECUTIVE)
    )
    ex_summary = sum_res.scalar_one_or_none()
    summary_text = ex_summary.content if ex_summary else "Automated research extraction from document analysis."

    # Fetch document chunks for deep synthesis
    chunks_res = await db.execute(select(DocumentChunk).where(DocumentChunk.document_id == doc.id).order_by(DocumentChunk.chunk_index))
    doc_chunks = chunks_res.scalars().all()

    slides = await PptService.synthesize_document_slides(document_title=doc.title, all_chunks=doc_chunks, summary_text=summary_text)
    pptx_bytes = PptService.generate_pptx_bytes(title=ppt_in.title or doc.title, slides=slides, theme=ppt_in.theme)

    s3_key = f"users/{current_user.id}/presentations/{uuid.uuid4()}.pptx"
    storage = StorageService(s3_client=s3_client)
    storage.upload_file(io.BytesIO(pptx_bytes), s3_key, content_type="application/vnd.openxmlformats-officedocument.presentationml.presentation")

    presentation = GeneratedPresentation(
        user_id=current_user.id,
        document_id=doc.id,
        title=ppt_in.title or f"{doc.title} Presentation",
        slides_json=[s.model_dump() for s in slides],
        s3_key=s3_key,
        theme=ppt_in.theme
    )
    db.add(presentation)
    await db.commit()
    await db.refresh(presentation)
    return presentation


@router.get("/{document_id}", response_model=List[PresentationResponse])
async def get_document_presentations(
    document_id: uuid.UUID,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Retrieve all generated slide decks associated with a document."""
    result = await db.execute(
        select(GeneratedPresentation).where(GeneratedPresentation.document_id == document_id, GeneratedPresentation.user_id == current_user.id)
    )
    return result.scalars().all()


@router.get("/download/{presentation_id}")
async def download_presentation_file(
    presentation_id: uuid.UUID,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
    s3_client = Depends(get_s3_client)
):
    """Generate temporary presigned download URL for the compiled `.pptx` file or local route."""
    res = await db.execute(
        select(GeneratedPresentation).where(GeneratedPresentation.id == presentation_id, GeneratedPresentation.user_id == current_user.id)
    )
    ppt = res.scalar_one_or_none()
    if not ppt or not ppt.s3_key:
        raise NotFoundException(resource="Presentation", resource_id=presentation_id)

    return {"download_url": f"/api/v1/presentations/file/{ppt.id}", "title": ppt.title}


@router.get("/file/{presentation_id}")
async def get_presentation_file_content(
    presentation_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    s3_client = Depends(get_s3_client)
):
    """Stream raw `.pptx` binary content directly from storage or regenerate on-the-fly."""
    res = await db.execute(select(GeneratedPresentation).where(GeneratedPresentation.id == presentation_id))
    ppt = res.scalar_one_or_none()
    if not ppt or not ppt.s3_key:
        raise NotFoundException(resource="Presentation", resource_id=presentation_id)

    storage = StorageService(s3_client=s3_client)
    try:
        file_bytes = storage.download_file(ppt.s3_key)
    except Exception as e:
        # If file missing on disk/storage, regenerate on the fly
        doc_res = await db.execute(select(Document).where(Document.id == ppt.document_id))
        doc = doc_res.scalar_one_or_none()
        if not doc:
            raise NotFoundException(resource="Presentation file", resource_id=presentation_id)
        from app.schemas.presentation import SlideItem
        slides = [SlideItem(**s) if isinstance(s, dict) else s for s in ppt.slides_json]
        file_bytes = PptService.generate_pptx_bytes(title=ppt.title, slides=slides, theme=ppt.theme)
        storage.upload_file(io.BytesIO(file_bytes), ppt.s3_key, content_type="application/vnd.openxmlformats-officedocument.presentationml.presentation")

    clean_filename = "".join(c for c in ppt.title if c.isalnum() or c in (" ", "-", "_")).strip() or "CogniDoc_Presentation"
    return Response(
        content=file_bytes,
        media_type="application/vnd.openxmlformats-officedocument.presentationml.presentation",
        headers={
            "Access-Control-Allow-Origin": "*",
            "Content-Disposition": f'attachment; filename="{clean_filename}.pptx"',
        }
    )
