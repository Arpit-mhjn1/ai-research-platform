from fastapi import HTTPException, status
from typing import Any, Dict, Optional


class CogniDocException(Exception):
    """Base class for all custom enterprise exceptions in CogniDoc platform."""
    def __init__(self, message: str, details: Optional[Dict[str, Any]] = None):
        self.message = message
        self.details = details or {}
        super().__init__(self.message)


class NotFoundException(HTTPException):
    def __init__(self, resource: str, resource_id: Any):
        super().__init__(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"{resource} with identifier '{resource_id}' was not found.",
        )


class UnauthorizedException(HTTPException):
    def __init__(self, detail: str = "Could not validate authentication credentials."):
        super().__init__(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=detail,
            headers={"WWW-Authenticate": "Bearer"},
        )


class ForbiddenException(HTTPException):
    def __init__(self, detail: str = "You do not have sufficient permissions to perform this action."):
        super().__init__(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=detail,
        )


class DocumentParsingException(CogniDocException):
    """Raised when PyMuPDF or Unstructured.io fails to extract content."""
    pass


class VectorIndexException(CogniDocException):
    """Raised during Qdrant or pgvector insertion/retrieval failures."""
    pass


class ExternalServiceException(CogniDocException):
    """Raised when an external API (Gemini, CrossRef, SciSpacy) fails or rate-limits."""
    pass
