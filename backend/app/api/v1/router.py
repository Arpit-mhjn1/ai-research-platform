from fastapi import APIRouter
from app.api.v1.auth import router as auth_router
from app.api.v1.users import router as users_router
from app.api.v1.documents import router as documents_router
from app.api.v1.chats import router as chats_router
from app.api.v1.summaries import router as summaries_router
from app.api.v1.comparisons import router as comparisons_router
from app.api.v1.citations import router as citations_router
from app.api.v1.presentations import router as presentations_router
from app.api.v1.ai_detections import router as ai_detections_router
from app.api.v1.translations import router as translations_router
from app.api.v1.annotations import router as annotations_router
from app.api.v1.search import router as search_router
from app.api.v1.admin import router as admin_router

api_router = APIRouter()

api_router.include_router(auth_router, prefix="/auth", tags=["Authentication & JWT"])
api_router.include_router(users_router, prefix="/users", tags=["User Settings & Profile"])
api_router.include_router(documents_router, prefix="/documents", tags=["Documents & Ingestion"])
api_router.include_router(chats_router, prefix="/chats", tags=["Conversational RAG & SSE"])
api_router.include_router(summaries_router, prefix="/summaries", tags=["Document Summarization"])
api_router.include_router(comparisons_router, prefix="/comparisons", tags=["Multi-Document Comparison"])
api_router.include_router(citations_router, prefix="/citations", tags=["Scientific Citations Hub"])
api_router.include_router(presentations_router, prefix="/presentations", tags=["Presentation Generator"])
api_router.include_router(ai_detections_router, prefix="/ai-detections", tags=["AI Content Detection"])
api_router.include_router(translations_router, prefix="/translations", tags=["Multi-Lingual Translation"])
api_router.include_router(annotations_router, prefix="/annotations", tags=["PDF Annotations & Notes"])
api_router.include_router(search_router, prefix="/search", tags=["Semantic Search Engine"])
api_router.include_router(admin_router, prefix="/admin", tags=["Admin Dashboard & RBAC"])
