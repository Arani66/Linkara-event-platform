"""
Unit tests for AI backend health endpoint.
These tests run without a real database or API key.
"""
import pytest
from fastapi.testclient import TestClient
from unittest.mock import patch
import sys
import os

# Add parent directory to path so we can import main
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def get_test_client():
    """Import app inside function to allow env var mocking."""
    with patch.dict(os.environ, {
        "DATABASE_URL": "postgresql://fake:fake@localhost/fake",
        "GOOGLE_API_KEY": "fake-api-key",
        "JWT_SECRET": "test-secret-key-32-bytes-long-ok",
        "INTERNAL_API_KEY": "test-internal-key",
        "FRONTEND_URL": "http://localhost:5000"
    }):
        from main import app
        return TestClient(app)


class TestHealthEndpoint:
    """Tests for the /health endpoint."""

    def test_health_returns_200(self):
        """Health endpoint should return HTTP 200."""
        client = get_test_client()
        response = client.get("/health")
        assert response.status_code == 200

    def test_health_returns_ok_status(self):
        """Health endpoint should return status: ok."""
        client = get_test_client()
        response = client.get("/health")
        data = response.json()
        assert data["status"] == "ok"

    def test_health_returns_security_enabled(self):
        """Health endpoint should indicate security is enabled."""
        client = get_test_client()
        response = client.get("/health")
        data = response.json()
        assert data["security"] == "enabled"

    def test_health_returns_json(self):
        """Health endpoint should return JSON content type."""
        client = get_test_client()
        response = client.get("/health")
        assert "application/json" in response.headers["content-type"]