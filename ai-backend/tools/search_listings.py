# Search sponsorship_opportunities table
from database.connection import fetch_all, fetch_one, execute_query
from config.settings import settings
from google import genai
import json
import requests

# Initialize Gemini client lazily to avoid startup crash if key is missing
client = None


def get_embedding(text: str) -> list:
    """Generate embedding for text using Gemini REST API"""
    try:
        if not settings.GOOGLE_API_KEY:
            print("GOOGLE_API_KEY is not configured. Embedding generation is unavailable.")
            return None

        url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-001:embedContent?key={settings.GOOGLE_API_KEY}"
        headers = {"Content-Type": "application/json"}
        data = {
            "content": {"parts": [{"text": text}]},
            "outputDimensionality": 768
        }
        response = requests.post(url, json=data, headers=headers, timeout=10)
        if response.status_code == 200:
            result = response.json()
            if 'embedding' in result and 'values' in result['embedding']:
                return result['embedding']['values']
        return None
    except Exception as e:
        print(f"Embedding exception: {e}")
        return None


def search_all_listings(
    category: str = None,
    min_budget: float = None,
    max_budget: float = None,
    keywords: str = None
) -> str:
    """Search sponsorship opportunities with filters."""
    try:
        query = """
            SELECT 
                so.id,
                so.title,
                so.description,
                so.category,
                so.budget_required,
                so.event_date,
                so.deadline,
                so.event_reach,
                so.pdf_url,
                so.image_url,
                c.name as community_name,
                u.email as admin_email,
                u.full_name as admin_name
            FROM sponsorship_opportunities so
            JOIN communities c ON so.community_id = c.id
            JOIN users u ON c.admin_id = u.id
            WHERE so.is_active = true
        """
        params = {}

        if category:
            query += " AND LOWER(so.category) ILIKE :category"
            params['category'] = f"%{category.lower()}%"

        if min_budget is not None:
            query += " AND so.budget_required >= :min_budget"
            params['min_budget'] = min_budget

        if max_budget is not None:
            query += " AND so.budget_required <= :max_budget"
            params['max_budget'] = max_budget

        if keywords:
            query += """ AND (
                so.title ILIKE :keywords OR
                so.description ILIKE :keywords OR
                so.category ILIKE :keywords
            )"""
            params['keywords'] = f"%{keywords}%"

        query += " ORDER BY so.created_at DESC LIMIT 10"
        results = fetch_all(query, params)

        if not results:
            return json.dumps({
                "found": False,
                "message": "No sponsorship opportunities found matching your criteria.",
                "listings": []
            })

        return json.dumps({
            "found": True,
            "count": len(results),
            "listings": [
                {
                    "id": r['id'],
                    "title": r['title'],
                    "description": r['description'],
                    "category": r['category'],
                    "budget_required": float(r['budget_required']) if r['budget_required'] else None,
                    "event_date": str(r['event_date']) if r['event_date'] else None,
                    "deadline": str(r['deadline']) if r['deadline'] else None,
                    "event_reach": r['event_reach'],
                    "pdf_url": r['pdf_url'],
                    "image_url": r['image_url'],
                    "community_name": r['community_name'],
                    "admin_email": r['admin_email'],
                    "admin_name": r['admin_name']
                }
                for r in results
            ]
        })

    except Exception as e:
        return json.dumps({"error": f"Search failed: {str(e)}"})


def vector_search_listings(query_text: str, limit: int = 5) -> str:
    """Semantic vector search for opportunities."""
    try:
        query_embedding = get_embedding(query_text)

        if not query_embedding:
            return search_all_listings(keywords=query_text)

        embedding_str = "[" + ",".join(map(str, query_embedding)) + "]"

        query = """
            SELECT 
                so.id,
                so.title,
                so.description,
                so.category,
                so.budget_required,
                so.event_date,
                so.deadline,
                so.event_reach,
                so.pdf_url,
                so.image_url,
                c.name as community_name,
                u.email as admin_email,
                u.full_name as admin_name,
                1 - (so.embedding <=> CAST(:embedding AS vector)) as similarity
            FROM sponsorship_opportunities so
            JOIN communities c ON so.community_id = c.id
            JOIN users u ON c.admin_id = u.id
            WHERE so.is_active = true
            AND so.embedding IS NOT NULL
            ORDER BY so.embedding <=> CAST(:embedding AS vector)
            LIMIT :limit
        """

        results = fetch_all(query, {'embedding': embedding_str, 'limit': limit})

        if not results:
            return json.dumps({
                "found": False,
                "message": "No similar opportunities found.",
                "listings": []
            })

        return json.dumps({
            "found": True,
            "count": len(results),
            "search_type": "semantic",
            "listings": [
                {
                    "id": r['id'],
                    "title": r['title'],
                    "description": r['description'],
                    "category": r['category'],
                    "budget_required": float(r['budget_required']) if r['budget_required'] else None,
                    "event_date": str(r['event_date']) if r['event_date'] else None,
                    "deadline": str(r['deadline']) if r['deadline'] else None,
                    "event_reach": r['event_reach'],
                    "pdf_url": r['pdf_url'],
                    "image_url": r['image_url'],
                    "community_name": r['community_name'],
                    "admin_email": r['admin_email'],
                    "admin_name": r['admin_name'],
                    "similarity_score": round(float(r['similarity']), 3)
                }
                for r in results
            ]
        })

    except Exception as e:
        return json.dumps({"error": f"Vector search failed: {str(e)}"})


def get_listing_by_id(listing_id: int) -> str:
    """Get full details of a specific opportunity."""
    try:
        query = """
            SELECT 
                so.*,
                c.name as community_name,
                c.description as community_description,
                u.email as admin_email,
                u.full_name as admin_name
            FROM sponsorship_opportunities so
            JOIN communities c ON so.community_id = c.id
            JOIN users u ON c.admin_id = u.id
            WHERE so.id = :listing_id
            AND so.is_active = true
        """

        result = fetch_one(query, {'listing_id': listing_id})

        if not result:
            return json.dumps({
                "found": False,
                "message": f"No opportunity found with ID {listing_id}"
            })

        return json.dumps({
            "found": True,
            "listing": {
                "id": result['id'],
                "title": result['title'],
                "description": result['description'],
                "category": result['category'],
                "budget_required": float(result['budget_required']) if result['budget_required'] else None,
                "event_date": str(result['event_date']) if result['event_date'] else None,
                "deadline": str(result['deadline']) if result['deadline'] else None,
                "event_reach": result['event_reach'],
                "pdf_url": result['pdf_url'],
                "image_url": result['image_url'],
                "community_name": result['community_name'],
                "community_description": result['community_description'],
                "admin_name": result['admin_name'],
                "admin_email": result['admin_email']
            }
        })

    except Exception as e:
        return json.dumps({"error": f"Failed to get opportunity: {str(e)}"})