import json
import uuid
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status, Query
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.core.database import get_db
from app.core.exceptions import NotFoundException
from app.api.deps import get_current_active_user
from app.models.user import User
from app.models.chat import Chat, ChatMessage, MessageRole
from app.schemas.chat import ChatCreate, ChatResponse, ChatMessageCreate, ChatMessageResponse
from app.services.rag_service import RagService

router = APIRouter()


@router.post("/", response_model=ChatResponse, status_code=status.HTTP_201_CREATED)
async def create_chat(
    chat_in: ChatCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Create a new conversational RAG session associated with selected document IDs."""
    chat = Chat(
        user_id=current_user.id,
        title=chat_in.title or "New Research Conversation",
        document_ids_json=chat_in.document_ids
    )
    db.add(chat)
    await db.commit()
    await db.refresh(chat)
    return chat


@router.get("/", response_model=List[ChatResponse])
async def list_chats(
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Retrieve all chat sessions for the current user."""
    result = await db.execute(
        select(Chat).where(Chat.user_id == current_user.id).order_by(Chat.created_at.desc())
    )
    return result.scalars().all()


from typing import Union

@router.get("/{chat_id}/messages", response_model=List[ChatMessageResponse])
async def get_chat_messages(
    chat_id: Union[str, uuid.UUID],
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Fetch complete message history for a chat session."""
    chat_uuid = uuid.UUID(str(chat_id))
    chat_result = await db.execute(
        select(Chat).where(Chat.id == chat_uuid, Chat.user_id == current_user.id)
    )
    if not chat_result.scalar_one_or_none():
        raise NotFoundException(resource="Chat", resource_id=str(chat_id))

    msg_result = await db.execute(
        select(ChatMessage).where(ChatMessage.chat_id == chat_id).order_by(ChatMessage.created_at.asc())
    )
    return msg_result.scalars().all()


@router.post("/{chat_id}/query", response_model=ChatMessageResponse)
async def query_chat(
    chat_id: Union[str, uuid.UUID],
    msg_in: ChatMessageCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Execute standard (non-streaming) conversational RAG query across attached documents.
    Stores user query and AI assistant response with exact citation markers.
    """
    chat_uuid = uuid.UUID(str(chat_id))
    chat_result = await db.execute(
        select(Chat).where(Chat.id == chat_uuid, Chat.user_id == current_user.id)
    )
    chat = chat_result.scalar_one_or_none()
    if not chat:
        raise NotFoundException(resource="Chat", resource_id=str(chat_id))

    # Save user message
    user_msg = ChatMessage(
        chat_id=chat.id,
        role=MessageRole.USER,
        content=msg_in.content,
        citations_json=[]
    )
    db.add(user_msg)
    await db.commit()

    # Perform RAG retrieval
    rag = RagService()
    doc_ids = chat.document_ids_json if chat.document_ids_json else None
    retrieved = rag.search_documents(query=msg_in.content, document_ids=doc_ids, top_k=5)
    
    # Generate response
    ai_result = await rag.generate_answer(query=msg_in.content, retrieved_chunks=retrieved)
    
    # Save assistant message
    asst_msg = ChatMessage(
        chat_id=chat.id,
        role=MessageRole.ASSISTANT,
        content=ai_result["answer"],
        citations_json=ai_result["citations"],
        tokens_used=ai_result.get("tokens_used", 0)
    )
    db.add(asst_msg)
    await db.commit()
    await db.refresh(asst_msg)
    return asst_msg


@router.get("/{chat_id}/stream")
async def stream_chat(
    chat_id: Union[str, uuid.UUID],
    query: str = Query(...),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Server-Sent Events (SSE) streaming endpoint for real-time AI response rendering.
    Allows the UI to display tokens word-by-word with instant citation cards.
    """
    chat_uuid = uuid.UUID(str(chat_id))
    chat_result = await db.execute(
        select(Chat).where(Chat.id == chat_uuid, Chat.user_id == current_user.id)
    )
    chat = chat_result.scalar_one_or_none()
    if not chat:
        raise NotFoundException(resource="Chat", resource_id=str(chat_id))

    # Save user query
    user_msg = ChatMessage(
        chat_id=chat.id,
        role=MessageRole.USER,
        content=query,
        citations_json=[]
    )
    db.add(user_msg)
    await db.commit()

    rag = RagService()
    doc_ids = chat.document_ids_json if chat.document_ids_json else None
    retrieved = rag.search_documents(query=query, document_ids=doc_ids, top_k=15)

    async def event_generator():
        full_text = []
        citations_list = []
        async for sse_chunk in rag.stream_answer(query=query, retrieved_chunks=retrieved):
            yield sse_chunk
            if "data: " in sse_chunk and "[DONE]" not in sse_chunk:
                try:
                    payload = json.loads(sse_chunk.replace("data: ", "").strip())
                    if payload.get("type") == "token":
                        full_text.append(payload.get("content", ""))
                    elif payload.get("type") == "citations":
                        citations_list.extend(payload.get("citations", []))
                except Exception:
                    pass

        # Persist completed assistant message after stream completes using a fresh session
        try:
            from app.core.database import async_session_factory
            async with async_session_factory() as fresh_db:
                asst_msg = ChatMessage(
                    chat_id=chat.id,
                    role=MessageRole.ASSISTANT,
                    content="".join(full_text) or "AI synthesis complete.",
                    citations_json=citations_list
                )
                fresh_db.add(asst_msg)
                await fresh_db.commit()
        except Exception as e:
            logger.error(f"Error persisting streamed chat message: {e}")

        yield "data: [DONE]\n\n"

    return StreamingResponse(event_generator(), media_type="text/event-stream")
