import pytest
from pydantic import ValidationError
from app.schemas.user import UserCreate, UserResponse
from app.schemas.summary import SummaryCreate
from app.schemas.annotation import AnnotationCreate

def test_user_create_valid_schema():
    data = {
        "email": "test.researcher@cognidoc.ai",
        "password": "SecurePassword123!",
        "full_name": "Dr. Alan Turing"
    }
    user = UserCreate(**data)
    assert user.email == "test.researcher@cognidoc.ai"
    assert user.full_name == "Dr. Alan Turing"

def test_user_create_invalid_email():
    with pytest.raises(ValidationError):
        UserCreate(email="not-an-email", password="pwd")

from app.models.summary import SummaryType

def test_summary_create_schema():
    schema = SummaryCreate(document_id="doc-123", summary_type=SummaryType.EXECUTIVE)
    assert schema.summary_type == SummaryType.EXECUTIVE
    assert schema.custom_instructions is None

def test_annotation_create_schema():
    ann = AnnotationCreate(
        document_id="doc-456",
        page_number=3,
        comment="Crucial formula on page 3",
        color="#FFEB3B"
    )
    assert ann.page_number == 3
    assert ann.color == "#FFEB3B"

def test_annotation_invalid_page():
    with pytest.raises(ValidationError):
        AnnotationCreate(document_id="doc-456", page_number=-1, comment="Invalid page")
