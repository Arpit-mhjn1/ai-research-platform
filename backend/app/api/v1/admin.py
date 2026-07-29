from typing import Dict, Any, List
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func
from app.core.database import get_db
from app.api.deps import get_current_admin_user
from app.models.user import User
from app.models.document import Document
from app.models.chat import Chat
from app.models.summary import Summary
from app.models.citation import Citation
from app.models.presentation import GeneratedPresentation
from app.models.translation import TranslationHistory
from app.models.ai_detection import AIDetectionReport

router = APIRouter()


@router.get("/metrics")
async def get_system_metrics(
    admin_user: User = Depends(get_current_admin_user),
    db: AsyncSession = Depends(get_db)
) -> Dict[str, Any]:
    """
    Retrieve comprehensive system metrics and database statistics for the Admin Panel dashboard.
    Enforces role-based access control checking for ADMIN role.
    """
    users_count = (await db.execute(select(func.count(User.id)))).scalar() or 0
    docs_count = (await db.execute(select(func.count(Document.id)))).scalar() or 0
    chats_count = (await db.execute(select(func.count(Chat.id)))).scalar() or 0
    summaries_count = (await db.execute(select(func.count(Summary.id)))).scalar() or 0
    citations_count = (await db.execute(select(func.count(Citation.id)))).scalar() or 0
    ppts_count = (await db.execute(select(func.count(GeneratedPresentation.id)))).scalar() or 0
    trans_count = (await db.execute(select(func.count(TranslationHistory.id)))).scalar() or 0
    ai_reports_count = (await db.execute(select(func.count(AIDetectionReport.id)))).scalar() or 0

    total_storage_bytes = (await db.execute(select(func.sum(Document.file_size)))).scalar() or 0

    return {
        "status": "healthy",
        "system_stats": {
            "total_users": users_count,
            "total_documents": docs_count,
            "total_chat_sessions": chats_count,
            "total_summaries_generated": summaries_count,
            "total_citations_extracted": citations_count,
            "total_presentations_generated": ppts_count,
            "total_translations_completed": trans_count,
            "total_ai_detection_reports": ai_reports_count,
        },
        "storage_analytics": {
            "total_bytes": total_storage_bytes,
            "total_mb": round(total_storage_bytes / (1024 * 1024), 2),
            "total_gb": round(total_storage_bytes / (1024 * 1024 * 1024), 4),
        }
    }


@router.get("/users")
async def list_all_platform_users(
    admin_user: User = Depends(get_current_admin_user),
    db: AsyncSession = Depends(get_db)
) -> List[Dict[str, Any]]:
    """Admin endpoint to list all registered users across the platform."""
    result = await db.execute(select(User).order_by(User.created_at.desc()))
    users = result.scalars().all()
    return [
        {
            "id": str(u.id),
            "email": u.email,
            "full_name": u.full_name,
            "role": u.role.value,
            "is_active": u.is_active,
            "created_at": u.created_at.isoformat() if u.created_at else None,
        }
        for u in users
    ]
