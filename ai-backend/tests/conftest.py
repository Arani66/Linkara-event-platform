"""
Pytest configuration and shared fixtures for AI backend tests.
"""
import pytest
import os
from unittest.mock import patch


@pytest.fixture(autouse=True)
def mock_env_vars():
    """Automatically mock environment variables for all tests."""
    with patch.dict(os.environ, {
        "DATABASE_URL": "postgresql://fake:fake@localhost/fake",
        "GOOGLE_API_KEY": "fake-api-key-for-testing",
        "JWT_SECRET": "test-secret-key-32-bytes-long-ok",
        "INTERNAL_API_KEY": "test-internal-api-key",
        "FRONTEND_URL": "http://localhost:5000"
    }):
        yield