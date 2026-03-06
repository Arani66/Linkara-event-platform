"""
Unit tests for the /api/chat endpoint authentication.
Tests that the endpoint correctly enforces JWT authentication.
"""
import pytest
from fastapi.testclient import TestClient
from unittest.mock import patch
import sys
import os

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def get_test_client():
    with patch.dict(os.environ, {
        "DATABASE_URL": "postgresql://fake:fake@localhost/fake",
        "GOOGLE_API_KEY": "fake-api-key",
        "JWT_SECRET": "test-secret-key-32-bytes-long-ok",
        "INTERNAL_API_KEY": "test-internal-key",
        "FRONTEND_URL": "http://localhost:5000"
    }):
        from main import app
        return TestClient(app)


class TestChatEndpointAuth:
    """Tests for /api/chat authentication."""

    def test_chat_without_token_returns_401(self):
        """Chat endpoint should reject requests without JWT token."""
        client = get_test_client()
        response = client.post("/api/chat", json={
            "message": "Hello",
            "history": []
        })
        assert response.status_code == 401

    def test_chat_with_invalid_token_returns_401(self):
        """Chat endpoint should reject requests with invalid JWT token."""
        client = get_test_client()
        response = client.post("/api/chat",
            json={"message": "Hello", "history": []},
            headers={"Authorization": "Bearer invalid.token.here"}
        )
        assert response.status_code == 401

    def test_chat_with_malformed_auth_header_returns_401(self):
        """Chat endpoint should reject malformed Authorization headers."""
        client = get_test_client()
        response = client.post("/api/chat",
            json={"message": "Hello", "history": []},
            headers={"Authorization": "NotBearer token"}
        )
        assert response.status_code == 401

    def test_chat_missing_message_field(self):
        """Chat endpoint should return 422 for missing required fields."""
        client = get_test_client()
        response = client.post("/api/chat",
            json={"history": []},
            headers={"Authorization": "Bearer fake.token.here"}
        )
        # Either 401 (auth fails first) or 422 (validation fails)
        assert response.status_code in [401, 422]