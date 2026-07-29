import pytest
from datetime import timedelta
from jose import jwt
from app.core.security import (
    get_password_hash,
    verify_password,
    create_access_token,
    create_refresh_token,
    decode_token,
)
from app.core.config import settings

def test_password_hashing():
    raw_pwd = "SuperSecretPassword123!"
    hashed = get_password_hash(raw_pwd)
    
    assert hashed != raw_pwd
    assert verify_password(raw_pwd, hashed) is True
    assert verify_password("WrongPassword!", hashed) is False

def test_jwt_token_generation_and_decoding():
    user_id = "user-uuid-test-999"
    access_token = create_access_token(subject=user_id, expires_delta=timedelta(minutes=15))
    
    assert isinstance(access_token, str)
    assert len(access_token) > 20
    
    payload = decode_token(access_token)
    assert payload is not None
    assert payload.get("sub") == user_id
    assert payload.get("type") == "access"

def test_refresh_token_generation():
    user_id = "user-uuid-test-888"
    refresh_token = create_refresh_token(subject=user_id)
    
    payload = decode_token(refresh_token)
    assert payload is not None
    assert payload.get("sub") == user_id
    assert payload.get("type") == "refresh"

def test_decode_invalid_token():
    invalid_token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.invalid.signature"
    payload = decode_token(invalid_token)
    assert payload is None
