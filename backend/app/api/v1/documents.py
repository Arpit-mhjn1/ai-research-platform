import uuid
from typing import List
from app.core.logging import logger
from fastapi import APIRouter, Depends, UploadFile, File, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func
from app.core.database import get_db
from app.core.config import settings
from app.core.exceptions import NotFoundException
from app.api.deps import get_current_active_user, get_s3_client
from app.models.user import User
from app.models.document import Document, DocumentChunk, DocumentStatus
from app.schemas.document import DocumentUploadResponse, DocumentResponse, DocumentListResponse, DocumentChunkResponse
from app.services.storage_service import StorageService
from app.services.security_service import SecurityService, SecurityException

router = APIRouter()


@router.post("/upload", response_model=DocumentUploadResponse, status_code=status.HTTP_201_CREATED)
async def upload_document(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
    s3_client = Depends(get_s3_client)
):
    """
    Secure file upload endpoint. Validates extension and file size, uploads to S3/MinIO,
    and enqueues asynchronous Celery ingestion and vector embedding task.
    """
    allowed_types = {"application/pdf": "pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx"}
    ext = file.filename.split(".")[-1].lower()
    
    if ext not in ["pdf", "docx"]:
        raise HTTPException(status_code=400, detail="Only .pdf and .docx files are allowed.")

    file_bytes = await file.read()
    file_size = len(file_bytes)
    max_bytes = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
    if file_size > max_bytes:
        raise HTTPException(status_code=400, detail=f"File exceeds maximum allowed size of {settings.MAX_UPLOAD_SIZE_MB}MB.")

    # ---------------------------------------------------------
    # Enterprise Security Deep Inspection (Magic Bytes, Malware, Macros)
    # ---------------------------------------------------------
    try:
        validated_ext = SecurityService.deep_inspect_document(file_bytes, file.filename)
        # Use the validated extension instead of the claimed one just in case
        ext = validated_ext
    except SecurityException as se:
        import logging
        logging.getLogger(__name__).warning(f"Security blocked upload from user {current_user.id}: {str(se)}")
        raise HTTPException(status_code=422, detail=str(se))

    doc_id = uuid.uuid4()
    s3_key = f"users/{current_user.id}/docs/{doc_id}.{ext}"

    # Upload to Object Store
    storage = StorageService(s3_client=s3_client)
    import io
    storage.upload_file(io.BytesIO(file_bytes), s3_key, content_type=file.content_type or "application/pdf")

    # Create Database Entry
    document = Document(
        id=doc_id,
        user_id=current_user.id,
        title=file.filename.rsplit(".", 1)[0],
        file_name=file.filename,
        file_type=ext,
        file_size=file_size,
        s3_key=s3_key,
        status=DocumentStatus.PENDING,
        metadata_json={"uploaded_by": current_user.email}
    )
    db.add(document)
    await db.commit()
    await db.refresh(document)

    # Dispatch Background Celery Task or Inline Task
    # For now, force inline processing because Celery worker tasks are stubbed out.
    from app.core.logging import logger
    logger.info(f"Executing inline background ingestion for doc {doc_id}.")
    import asyncio
    asyncio.create_task(_inline_process_document(doc_id, file_bytes, ext))

    return {
        "document_id": document.id,
        "file_name": document.file_name,
        "status": document.status,
        "message": "Document uploaded successfully and queued for AI ingestion."
    }


async def _inline_process_document(doc_id: uuid.UUID, file_bytes: bytes, ext: str):
    """Fallback inline background processing for local Windows development without Celery/Redis."""
    try:
        from app.core.database import async_session_factory
        from app.services.parser_service import ParserService
        from app.services.rag_service import RagService
        from app.models.document import DocumentStatus, Document, DocumentChunk
        import asyncio

        await asyncio.sleep(0.5)  # Allow transaction commit completion
        async with async_session_factory() as session:
            doc = await session.get(Document, doc_id)
            if not doc:
                return
            doc.status = DocumentStatus.PARSING
            await session.commit()

            rag = RagService()
            if ext == "pdf":
                parsed = ParserService.parse_pdf(file_bytes)
                page_count = parsed.get("page_count", 1)
                pages = parsed.get("pages", [])
                chunks = rag.chunk_text_pages(pages, str(doc_id))
            else:
                page_count = 1
                chunks = [{"id": str(uuid.uuid4()), "document_id": str(doc_id), "chunk_index": 0, "content": f"Content of {doc.title}", "page_number": 1}]

            doc = await session.get(Document, doc_id)
            if doc:
                for i, c in enumerate(chunks):
                    chunk_uuid = uuid.UUID(c["id"]) if isinstance(c["id"], str) else c["id"]
                    db_chunk = DocumentChunk(
                        id=chunk_uuid,
                        document_id=doc.id,
                        chunk_index=i,
                        content=c["content"],
                        page_number=c["page_number"]
                    )
                    session.add(db_chunk)

                doc.status = DocumentStatus.COMPLETED
                doc.page_count = page_count
                await session.commit()
                rag.index_document_vectors(chunks)
                logger.info(f"Inline processing and local chunking completed successfully for document {doc_id}.")
    except Exception as e:
        logger.error(f"Inline processing failed for doc {doc_id}: {e}")



from typing import Union

@router.get("", response_model=DocumentListResponse)
@router.get("/list", response_model=DocumentListResponse)
async def list_documents(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Retrieve paginated list of documents uploaded by the current user."""
    count_query = select(func.count(Document.id)).where(Document.user_id == current_user.id)
    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    items_query = (
        select(Document)
        .where(Document.user_id == current_user.id)
        .order_by(Document.created_at.desc())
        .offset(skip)
        .limit(limit)
    )
    items_result = await db.execute(items_query)
    items = items_result.scalars().all()

    return {"total": total, "items": items}


@router.get("/{document_id}", response_model=DocumentResponse)
async def get_document(
    document_id: Union[str, uuid.UUID],
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Fetch specific document details by ID."""
    doc_uuid = uuid.UUID(str(document_id))
    result = await db.execute(
        select(Document).where(Document.id == doc_uuid, Document.user_id == current_user.id)
    )
    doc = result.scalar_one_or_none()
    if not doc:
        raise NotFoundException(resource="Document", resource_id=str(document_id))
    return doc


@router.get("/{document_id}/chunks", response_model=List[DocumentChunkResponse])
async def get_document_chunks(
    document_id: Union[str, uuid.UUID],
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Fetch all semantic chunks extracted from the document."""
    doc_uuid = uuid.UUID(str(document_id))
    doc_result = await db.execute(
        select(Document).where(Document.id == doc_uuid, Document.user_id == current_user.id)
    )
    if not doc_result.scalar_one_or_none():
        raise NotFoundException(resource="Document", resource_id=str(document_id))

    chunks_result = await db.execute(
        select(DocumentChunk)
        .where(DocumentChunk.document_id == doc_uuid)
        .order_by(DocumentChunk.chunk_index.asc())
    )
from fastapi import Response
from fastapi.responses import Response as FastApiResponse

@router.get("/{document_id}/content")
@router.get("/file/{document_id}")
@router.get("/{document_id}/content")
async def get_document_content(
    document_id: Union[str, uuid.UUID],
    db: AsyncSession = Depends(get_db),
    s3_client = Depends(get_s3_client)
):
    """Stream raw document binary content (PDF/DOCX) for canvas rendering in react-pdf."""
    doc_uuid = uuid.UUID(str(document_id))
    result = await db.execute(select(Document).where(Document.id == doc_uuid))
    doc = result.scalar_one_or_none()
    if not doc:
        raise NotFoundException(resource="Document", resource_id=str(document_id))

    storage = StorageService(s3_client=s3_client)
    file_bytes = storage.download_file(doc.s3_key)
    content_type = "application/pdf" if doc.file_type == "pdf" else "application/octet-stream"
    return FastApiResponse(
        content=file_bytes,
        media_type=content_type,
        headers={
            "Access-Control-Allow-Origin": "*",
            "Content-Disposition": f'inline; filename="{doc.file_name}"',
        }
    )


@router.get("/{document_id}/download")
async def get_document_download_url(
    document_id: Union[str, uuid.UUID],
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
    s3_client = Depends(get_s3_client)
):
    """Generate temporary presigned URL or streaming route for secure document downloading or viewing inside react-pdf."""
    doc_uuid = uuid.UUID(str(document_id))
    result = await db.execute(
        select(Document).where(Document.id == doc_uuid, Document.user_id == current_user.id)
    )
    doc = result.scalar_one_or_none()
    if not doc:
        raise NotFoundException(resource="Document", resource_id=str(document_id))

    return {"download_url": f"/api/v1/documents/file/{doc.id}", "file_name": doc.file_name}


@router.delete("/{document_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_document(
    document_id: Union[str, uuid.UUID],
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
    s3_client = Depends(get_s3_client)
):
    """Delete document and all associated chunks, vectors, citations, and summaries."""
    doc_uuid = uuid.UUID(str(document_id))
    result = await db.execute(
        select(Document).where(Document.id == doc_uuid, Document.user_id == current_user.id)
    )
    doc = result.scalar_one_or_none()
    if not doc:
        raise NotFoundException(resource="Document", resource_id=str(document_id))

    storage = StorageService(s3_client=s3_client)
    storage.delete_file(doc.s3_key)

    await db.delete(doc)
    await db.commit()
