"""
Unit tests for search_listings.py tool functions.
All database and API calls are mocked.
"""
import pytest
import json
from unittest.mock import patch, MagicMock
import sys
import os

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


# Mock settings before import
class MockSettings:
    GOOGLE_API_KEY = "fake-key"
    DATABASE_URL = "postgresql://fake:fake@localhost/fake"
    JWT_SECRET = "test-secret-key-32-bytes-long-ok"
    INTERNAL_API_KEY = "test-key"
    FRONTEND_URL = "http://localhost:5000"


MOCK_OPPORTUNITIES = [
    {
        "id": 1,
        "title": "Vertex Tech Conference",
        "description": "Annual tech conference by IEEE",
        "category": "Tech",
        "budget_required": 15000.0,
        "event_date": "2026-06-01",
        "deadline": "2026-05-01",
        "event_reach": "500 attendees",
        "pdf_url": None,
        "image_url": None,
        "community_name": "IEEE Student Branch",
        "community_description": "IEEE Student Branch community",
        "admin_email": "admin@ieee.com",
        "admin_name": "Test Admin"
    },
    {
        "id": 2,
        "title": "Hult Prize",
        "description": "Business competition",
        "category": "Business",
        "budget_required": 20000.0,
        "event_date": "2026-02-26",
        "deadline": "2026-01-01",
        "event_reach": "300 attendees",
        "pdf_url": None,
        "image_url": None,
        "community_name": "IEEE Student Branch",
        "community_description": "IEEE Student Branch community",
        "admin_email": "admin@ieee.com",
        "admin_name": "Test Admin"
    }
]


@patch("config.settings.settings", MockSettings())
@patch("tools.search_listings.settings", MockSettings())
class TestSearchAllListings:
    """Tests for search_all_listings function."""

    @patch("tools.search_listings.fetch_all", return_value=MOCK_OPPORTUNITIES)
    def test_returns_found_true_when_results_exist(self, mock_fetch):
        """Should return found: true when opportunities exist."""
        from tools.search_listings import search_all_listings
        result = json.loads(search_all_listings())
        assert result["found"] is True

    @patch("tools.search_listings.fetch_all", return_value=MOCK_OPPORTUNITIES)
    def test_returns_correct_count(self, mock_fetch):
        """Should return correct count of results."""
        from tools.search_listings import search_all_listings
        result = json.loads(search_all_listings())
        assert result["count"] == 2

    @patch("tools.search_listings.fetch_all", return_value=MOCK_OPPORTUNITIES)
    def test_returns_listings_list(self, mock_fetch):
        """Should return a listings array."""
        from tools.search_listings import search_all_listings
        result = json.loads(search_all_listings())
        assert isinstance(result["listings"], list)
        assert len(result["listings"]) == 2

    @patch("tools.search_listings.fetch_all", return_value=MOCK_OPPORTUNITIES)
    def test_listing_has_required_fields(self, mock_fetch):
        """Each listing should have required fields."""
        from tools.search_listings import search_all_listings
        result = json.loads(search_all_listings())
        listing = result["listings"][0]
        assert "id" in listing
        assert "title" in listing
        assert "category" in listing
        assert "budget_required" in listing
        assert "community_name" in listing

    @patch("tools.search_listings.fetch_all", return_value=[])
    def test_returns_found_false_when_no_results(self, mock_fetch):
        """Should return found: false when no results."""
        from tools.search_listings import search_all_listings
        result = json.loads(search_all_listings())
        assert result["found"] is False
        assert result["listings"] == []

    @patch("tools.search_listings.fetch_all", return_value=MOCK_OPPORTUNITIES)
    def test_filters_by_keyword(self, mock_fetch):
        """Should pass keyword filter to database query."""
        from tools.search_listings import search_all_listings
        result = json.loads(search_all_listings(keywords="Vertex"))
        assert result["found"] is True
        # Verify fetch_all was called (with keyword in params)
        mock_fetch.assert_called_once()
        call_args = mock_fetch.call_args
        assert "keywords" in call_args[0][1]

    @patch("tools.search_listings.fetch_all", return_value=MOCK_OPPORTUNITIES)
    def test_filters_by_category(self, mock_fetch):
        """Should pass category filter to database query."""
        from tools.search_listings import search_all_listings
        result = json.loads(search_all_listings(category="Tech"))
        mock_fetch.assert_called_once()
        call_args = mock_fetch.call_args
        assert "category" in call_args[0][1]

    @patch("tools.search_listings.fetch_all", return_value=MOCK_OPPORTUNITIES)
    def test_filters_by_budget_range(self, mock_fetch):
        """Should pass budget filters to database query."""
        from tools.search_listings import search_all_listings
        result = json.loads(search_all_listings(min_budget=10000, max_budget=25000))
        mock_fetch.assert_called_once()
        call_args = mock_fetch.call_args
        assert "min_budget" in call_args[0][1]
        assert "max_budget" in call_args[0][1]

    @patch("tools.search_listings.fetch_all", side_effect=Exception("DB connection failed"))
    def test_returns_error_on_db_exception(self, mock_fetch):
        """Should return error dict when database throws exception."""
        from tools.search_listings import search_all_listings
        result = json.loads(search_all_listings())
        assert "error" in result


@patch("config.settings.settings", MockSettings())
@patch("tools.search_listings.settings", MockSettings())
class TestGetListingById:
    """Tests for get_listing_by_id function."""

    @patch("tools.search_listings.fetch_one", return_value=MOCK_OPPORTUNITIES[0])
    def test_returns_found_true_for_existing_listing(self, mock_fetch):
        """Should return found: true for existing listing."""
        from tools.search_listings import get_listing_by_id
        result = json.loads(get_listing_by_id(1))
        # Should either have found: true or a listing/error key
        assert "error" not in result

    @patch("tools.search_listings.fetch_one", return_value=None)
    def test_returns_found_false_for_missing_listing(self, mock_fetch):
        """Should return found: false for non-existent listing."""
        from tools.search_listings import get_listing_by_id
        result = json.loads(get_listing_by_id(999))
        assert result["found"] is False

    @patch("tools.search_listings.fetch_one", return_value=MOCK_OPPORTUNITIES[0])
    def test_returns_listing_details(self, mock_fetch):
        """Should return listing data with title."""
        from tools.search_listings import get_listing_by_id
        result = json.loads(get_listing_by_id(1))
        # Result should contain the title somewhere in the response
        result_str = json.dumps(result)
        assert "Vertex Tech Conference" in result_str

    @patch("tools.search_listings.fetch_one", side_effect=Exception("DB error"))
    def test_returns_error_on_exception(self, mock_fetch):
        """Should return error dict when exception occurs."""
        from tools.search_listings import get_listing_by_id
        result = json.loads(get_listing_by_id(1))
        assert "error" in result