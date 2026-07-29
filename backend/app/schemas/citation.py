from datetime import datetime
from typing import Optional, List
from uuid import UUID
from pydantic import BaseModel, ConfigDict


class CitationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    document_id: UUID
    title: Optional[str] = None
    authors: List[str]
    doi: Optional[str] = None
    journal: Optional[str] = None
    publisher: Optional[str] = None
    publication_year: Optional[int] = None
    apa: Optional[str] = None
    mla: Optional[str] = None
    ieee: Optional[str] = None
    bibtex: Optional[str] = None
    ris: Optional[str] = None
    created_at: datetime


class CitationExportRequest(BaseModel):
    document_ids: List[UUID]
    format: str = "apa"  # apa, mla, ieee, bibtex, ris


class DerivedSourceItem(BaseModel):
    category: str
    source_title: str
    authors_or_institution: Optional[str] = None
    citation_marker: str
    context_excerpt: str
    url_or_doi: Optional[str] = None
    confidence_score: float = 0.95


class DerivedSourcesAnalysis(BaseModel):
    document_id: UUID
    document_title: str
    synthesis_summary: str
    derived_sources: List[DerivedSourceItem]
    total_sources_found: int
