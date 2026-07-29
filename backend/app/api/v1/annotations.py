import uuid
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.core.database import get_db
from app.core.exceptions import NotFoundException
from app.api.deps import get_current_active_user
from app.models.user import User
from app.models.document import Document
from app.models.annotation import Annotation
from app.schemas.annotation import AnnotationCreate, AnnotationUpdate, AnnotationResponse

router = APIRouter()


from typing import Union

@router.post("", response_model=AnnotationResponse, status_code=status.HTTP_201_CREATED)
@router.post("/", response_model=AnnotationResponse, status_code=status.HTTP_201_CREATED)
async def create_annotation(
    ann_in: AnnotationCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Create a new highlight, comment, bookmark, or note on a specific page of a PDF document."""
    doc_uuid = uuid.UUID(str(ann_in.document_id))
    doc_res = await db.execute(select(Document).where(Document.id == doc_uuid, Document.user_id == current_user.id))
    if not doc_res.scalar_one_or_none():
        raise NotFoundException(resource="Document", resource_id=str(ann_in.document_id))

    annotation = Annotation(
        document_id=doc_uuid,
        user_id=current_user.id,
        page_number=ann_in.page_number,
        selected_text=ann_in.selected_text,
        comment=ann_in.comment,
        color=ann_in.color,
        position_json=ann_in.position_json
    )
    db.add(annotation)
    await db.commit()
    await db.refresh(annotation)
    return annotation


@router.get("/{document_id}", response_model=List[AnnotationResponse])
async def list_document_annotations(
    document_id: Union[str, uuid.UUID],
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Retrieve all annotations for a document."""
    doc_uuid = uuid.UUID(str(document_id))
    result = await db.execute(
        select(Annotation).where(Annotation.document_id == doc_uuid, Annotation.user_id == current_user.id).order_by(Annotation.page_number.asc())
    )
    return result.scalars().all()


@router.patch("/{annotation_id}", response_model=AnnotationResponse)
async def update_annotation(
    annotation_id: Union[str, uuid.UUID],
    ann_in: AnnotationUpdate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Update existing annotation comment or highlight color."""
    ann_uuid = uuid.UUID(str(annotation_id))
    result = await db.execute(select(Annotation).where(Annotation.id == ann_uuid, Annotation.user_id == current_user.id))
    ann = result.scalar_one_or_none()
    if not ann:
        raise NotFoundException(resource="Annotation", resource_id=str(annotation_id))

    if ann_in.comment is not None:
        ann.comment = ann_in.comment
    if ann_in.color is not None:
        ann.color = ann_in.color
    if ann_in.position_json is not None:
        ann.position_json = ann_in.position_json

    await db.commit()
    await db.refresh(ann)
    return ann


@router.delete("/{annotation_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_annotation(
    annotation_id: Union[str, uuid.UUID],
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Delete an annotation."""
    ann_uuid = uuid.UUID(str(annotation_id))
    result = await db.execute(select(Annotation).where(Annotation.id == ann_uuid, Annotation.user_id == current_user.id))
    ann = result.scalar_one_or_none()
    if not ann:
        raise NotFoundException(resource="Annotation", resource_id=str(annotation_id))

    await db.delete(ann)
    await db.commit()
