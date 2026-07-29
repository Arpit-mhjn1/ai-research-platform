from typing import List, Dict, Any
from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.core.database import get_db
from app.api.deps import get_current_active_user
from app.models.user import User
from app.models.document import Document
from app.services.rag_service import RagService

router = APIRouter()


@router.get("/semantic-search")
async def semantic_search_across_all_documents(
    query: str = Query(..., description="Natural language search query across all uploaded papers"),
    top_k: int = Query(10, ge=1, le=50),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
) -> Dict[str, Any]:
    """
    Perform hybrid semantic retrieval across all documents uploaded by the user.
    Supports complex natural language queries like:
    - 'Find papers discussing transformers'
    - 'Find mentions of diabetes methodology'
    - 'Find documents citing OpenAI models'
    """
    # Get all document IDs owned by user
    doc_result = await db.execute(select(Document.id, Document.title).where(Document.user_id == current_user.id))
    user_docs = {str(row.id): row.title for row in doc_result.all()}
    if not user_docs:
        return {"query": query, "total_matches": 0, "results": []}

    rag = RagService()
    hits = rag.search_documents(query=query, document_ids=list(user_docs.keys()), top_k=top_k)

    # Enrich hits with document titles
    enriched = []
    for h in hits:
        doc_id = h.get("document_id")
        enriched.append({
            "chunk_id": h.get("id"),
            "document_id": doc_id,
            "document_title": user_docs.get(doc_id, "Unknown Document"),
            "page_number": h.get("page_number", 1),
            "similarity_score": round(h.get("score", 0.0), 4),
            "snippet": h.get("content", "")
        })

    return {
        "query": query,
        "total_matches": len(enriched),
        "results": enriched
    }
