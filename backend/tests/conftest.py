import pytest
import os
import hmac
import hashlib
from fastapi.testclient import TestClient
from app.main import app


@pytest.fixture
def client():
    """Provides a test client for FastAPI integration tests."""
    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture(autouse=True)
def webhook_secret(monkeypatch):
    secret = os.urandom(32).hex()
    monkeypatch.setenv("RAZORPAY_WEBHOOK_SECRET", secret)
    return secret


def generate_signature(body: bytes, secret: str) -> str:
    """Generates valid Razorpay HMAC-SHA256 signature for test requests."""
    return hmac.new(
        secret.encode("utf-8"),
        body,
        hashlib.sha256
    ).hexdigest()
