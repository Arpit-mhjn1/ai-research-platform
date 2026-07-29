from celery import shared_task
import logging

logger = logging.getLogger(__name__)

@shared_task(name="process_document_pipeline")
def process_document_pipeline(document_id: str):
    """
    Dummy Celery task for processing documents.
    In the real system, this will call ParserService and RagService.
    Currently, the backend routes to inline processing.
    """
    logger.info(f"Received document processing task for ID: {document_id}")
    return {"status": "success", "document_id": document_id}
