# Search sponsorship_opportunities table
from database.connection import fetch_all, fetch_one, execute_query
from config.settings import settings
from google import genai
import json
import numpy as np
import requests

# Initialize Gemini client lazily to avoid startup crash if key is missing
client = None

from config.settings import settings

def get_embedding(text: str) -> list:
    """Generate embedding for text using Gemini REST API"""
    try:
        if not settings.GOOGLE_API_KEY:
            print("GOOGLE_API_KEY is not configured. Embedding generation is unavailable.")
            return None

        url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-001:embedContent?key={settings.GOOGLE_API_KEY}"
        
        headers = {"Content-Type": "application/json"}
        
        data = {
            "content": {
                "parts": [{"text": text}]
            },
            "outputDimensionality": 768
        }
        
        response = requests.post(url, json=data, headers=headers, timeout=10)
        
        if response.status_code == 200:
            result = response.json()
            if 'embedding' in result and 'values' in result['embedding']:
                return result['embedding']['values']
            else:
                print(f"Unexpected response: {result}")
                return None
        else:
            print(f"Embedding error: {response.status_code} - {response.text}")
            return None
            
    except Exception as e:
        print(f"Embedding exception: {e}")
        return None

    
def search_all_listings(
    category: str = None,
    location: str = None,
    min_budget: float = None,
    max_budget: float = None,
    keywords: str = None
) -> str:
    """
    Search sponsorship opportunities with filters.
    Used when sponsor asks: 'What events are available to sponsor?'
    """
    try:
        query = """
            SELECT 
                sl.id,
                sl.title,
                sl.description,
                sl.category,
                sl.location,
                sl.budget_required,
                sl.event_date,
                sl.event_time,
                sl.contact_email,
                sl.event_reach,
                sl.visibility,
                c.name as community_name,
                u.email as admin_email
            FROM sponsorship_opportunities sl
            JOIN communities c ON sl.community_id = c.id
            JOIN users u ON c.admin_id = u.id
            WHERE sl.is_active = true
        """
        
        params = {}
        
        if category:
            query += " AND LOWER(sl.category) ILIKE :category"
            params['category'] = f"%{category.lower()}%"
        
        if location:
            query += " AND LOWER(sl.location) ILIKE :location"
            params['location'] = f"%{location.lower()}%"
        
        if min_budget is not None:
            query += " AND sl.budget_required >= :min_budget"
            params['min_budget'] = min_budget
        
        if max_budget is not None:
            query += " AND sl.budget_required <= :max_budget"
            params['max_budget'] = max_budget
        
        if keywords:
            query += """ AND (
                sl.title ILIKE :keywords OR 
                sl.description ILIKE :keywords OR
                sl.category ILIKE :keywords
            )"""
            params['keywords'] = f"%{keywords}%"
        
        query += " ORDER BY sl.created_at DESC LIMIT 10"
        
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
                    "location": r['location'],
                    "budget_required": float(r['budget_required']) if r['budget_required'] else None,
                    "event_date": str(r['event_date']) if r['event_date'] else None,
                    "event_time": str(r['event_time']) if r['event_time'] else None,
                    "contact_email": r['contact_email'],
                    "event_reach": r['event_reach'],
                    "community_name": r['community_name'],
                    "admin_email": r['admin_email']
                }
                for r in results
            ]
        })
    
    except Exception as e:
        return json.dumps({"error": f"Search failed: {str(e)}"})


def vector_search_listings(query_text: str, limit: int = 5) -> str:
    """
    Semantic vector search for opportunities.
    Used for: 'Find something matching my interests'
    Falls back to keyword search if embedding fails.
    """
    try:
        query_embedding = get_embedding(query_text)
        
        if not query_embedding:
            return search_all_listings(keywords=query_text)
        
        embedding_str = "[" + ",".join(map(str, query_embedding)) + "]"
        
        query = """
            SELECT 
                sl.id,
                sl.title,
                sl.description,
                sl.category,
                sl.location,
                sl.budget_required,
                sl.event_date,
                sl.event_time,
                sl.contact_email,
                sl.event_reach,
                sl.visibility,
                c.name as community_name,
                u.email as admin_email,
                1 - (sl.embedding <=> :embedding::vector) as similarity
            FROM sponsorship_opportunities sl
            JOIN communities c ON sl.community_id = c.id
            JOIN users u ON c.admin_id = u.id
            WHERE sl.is_active = true
            AND sl.embedding IS NOT NULL
            ORDER BY sl.embedding <=> :embedding::vector
            LIMIT :limit
        """
        
        results = fetch_all(query, {
            'embedding': embedding_str,
            'limit': limit
        })
        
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
                    "location": r['location'],
                    "budget_required": float(r['budget_required']) if r['budget_required'] else None,
                    "event_date": str(r['event_date']) if r['event_date'] else None,
                    "event_time": str(r['event_time']) if r['event_time'] else None,
                    "contact_email": r['contact_email'],
                    "event_reach": r['event_reach'],
                    "community_name": r['community_name'],
                    "admin_email": r['admin_email'],
                    "similarity_score": round(float(r['similarity']), 3)
                }
                for r in results
            ]
        })
    
    except Exception as e:
        return json.dumps({"error": f"Vector search failed: {str(e)}"})


def get_listing_by_id(listing_id: int) -> str:
    """
    Get full details of a specific opportunity.
    Used for: 'Tell me more about listing #3'
    """
    try:
        query = """
            SELECT 
                sl.*,
                c.name as community_name,
                c.description as community_description,
                u.email as admin_email,
                u.full_name as admin_name
            FROM sponsorship_opportunities sl
            JOIN communities c ON sl.community_id = c.id
            JOIN users u ON c.admin_id = u.id
            WHERE sl.id = :listing_id
            AND sl.is_active = true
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
                "location": result['location'],
                "budget_required": float(result['budget_required']) if result['budget_required'] else None,
                "event_date": str(result['event_date']) if result['event_date'] else None,
                "event_time": str(result['event_time']) if result['event_time'] else None,
                "contact_email": result['contact_email'],
                "event_reach": result['event_reach'],
                "visibility": result['visibility'],
                "community_name": result['community_name'],
                "community_description": result['community_description'],
                "admin_name": result['admin_name'],
                "admin_email": result['admin_email']
            }
        })
    
    except Exception as e:
        return json.dumps({"error": f"Failed to get opportunity: {str(e)}"})