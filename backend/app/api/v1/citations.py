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
from app.models.citation import Citation
from app.schemas.citation import CitationResponse, CitationExportRequest, DerivedSourcesAnalysis
from app.services.storage_service import StorageService
from app.services.parser_service import ParserService
from app.services.citation_service import CitationService
from app.services.rag_service import RagService
from typing import Union

router = APIRouter()

@router.post("/extract/{document_id}", response_model=CitationResponse)
async def extract_and_save_citations(
    document_id: Union[str, uuid.UUID],
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
    s3_client = Depends(get_s3_client)
):
    """
    Extract exact bibliographic metadata (DOI, Authors, Journal, Year) via SciSpacy & CrossRef API,
    format APA, MLA, IEEE, BibTeX, and RIS citations, and persist to database.
    """
    doc_uuid = uuid.UUID(str(document_id))
    doc_res = await db.execute(select(Document).where(Document.id == doc_uuid, Document.user_id == current_user.id))
    doc = doc_res.scalar_one_or_none()
    if not doc:
        raise NotFoundException(resource="Document", resource_id=str(document_id))

    # Check if citation record exists
    exist_res = await db.execute(select(Citation).where(Citation.document_id == doc_uuid))
    existing = exist_res.scalar_one_or_none()
    if existing:
        return existing

    storage = StorageService(s3_client=s3_client)
    file_bytes = storage.download_file(doc.s3_key)
    text = ParserService.parse_pdf(file_bytes)["full_text"] if doc.file_type == "pdf" else ParserService.parse_docx(file_bytes)["full_text"]

    metadata = await CitationService.extract_doi_and_metadata(text=text, document_title=doc.title)
    formats = CitationService.format_citations(metadata)

    citation = Citation(
        document_id=doc.id,
        title=metadata.get("title"),
        authors=metadata.get("authors", []),
        doi=metadata.get("doi"),
        journal=metadata.get("journal"),
        publisher=metadata.get("publisher"),
        publication_year=metadata.get("publication_year"),
        apa=formats["apa"],
        mla=formats["mla"],
        ieee=formats["ieee"],
        bibtex=formats["bibtex"],
        ris=formats["ris"]
    )
    db.add(citation)
    await db.commit()
    await db.refresh(citation)
    return citation


@router.get("/{document_id}", response_model=List[CitationResponse])
async def get_document_citations(
    document_id: Union[str, uuid.UUID],
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Retrieve saved citation records for a document."""
    doc_uuid = uuid.UUID(str(document_id))
    result = await db.execute(select(Citation).where(Citation.document_id == doc_uuid))
    return result.scalars().all()


@router.post("/export")
async def export_citations_bulk(
    export_req: CitationExportRequest,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Export formatted citations (APA, MLA, IEEE, BibTeX, RIS) across multiple selected documents."""
    doc_uuids = [uuid.UUID(str(did)) for did in export_req.document_ids]
    result = await db.execute(select(Citation).where(Citation.document_id.in_(doc_uuids)))
    citations = result.scalars().all()

    fmt = export_req.format.lower()
    exported = []
    for c in citations:
        val = getattr(c, fmt, c.apa)
        if val:
            exported.append(val)

    return {"format": fmt, "content": "\n\n".join(exported), "total": len(exported)}


@router.get("/derive/{document_id}", response_model=DerivedSourcesAnalysis)
@router.post("/derive/{document_id}", response_model=DerivedSourcesAnalysis)
async def derive_document_external_sources(
    document_id: Union[str, uuid.UUID],
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Analyze the full document contents and derive what could be possible sources from which information
    in the document is sourced (Academic books, treatises, legal acts, and reference literature).
    """
    doc_uuid = uuid.UUID(str(document_id))
    doc_res = await db.execute(select(Document).where(Document.id == doc_uuid, Document.user_id == current_user.id))
    doc = doc_res.scalar_one_or_none()
    if not doc:
        raise NotFoundException(resource="Document", resource_id=str(document_id))

    rag = RagService()
    all_chunks = rag.search_documents(query="references bibliography books natyashastra monuments painting sculpture", document_ids=[str(doc.id)], top_k=60)
    
    # Convert dict chunks from search_documents back to object-like access for derive_document_sources
    class ChunkObj:
        def __init__(self, d):
            self.id = d.get("id", "")
            self.page_number = d.get("page_number", 1)
            self.chunk_index = d.get("chunk_index", 0)
            self.content = d.get("content", "")

    obj_chunks = [ChunkObj(c) for c in all_chunks]
    result = await CitationService.derive_document_sources(
        document_id=str(doc.id),
        document_title=doc.title,
        all_chunks=obj_chunks
    )
    return result
