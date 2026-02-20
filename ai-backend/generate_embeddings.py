#!/usr/bin/env python
"""
Generate embeddings for all sponsorship listings
Run this after seeding the database with sample listings
"""

import requests
import psycopg2
from time import sleep

# Configuration
AI_BACKEND_URL = "http://localhost:8000"
DB_CONFIG = {
    "host": "localhost",
    "port": 5002,
    "database": "sdgp",
    "user": "postgres",
    "password": "postgres"
}

def get_all_listings():
    """Fetch all sponsorship listings from database"""
    conn = psycopg2.connect(**DB_CONFIG)
    cursor = conn.cursor()
    
    query = """
        SELECT id, title, description, category, location 
        FROM sponsorship_listing 
        WHERE is_active = true
        ORDER BY id
    """
    
    cursor.execute(query)
    listings = cursor.fetchall()
    
    cursor.close()
    conn.close()
    
    return listings

def generate_embedding(listing_id, text):
    """Call AI backend to generate and store embedding"""
    try:
        response = requests.post(
            f"{AI_BACKEND_URL}/api/embed-listing",
            json={
                "listing_id": listing_id,
                "text": text
            },
            timeout=10
        )
        
        if response.status_code == 200:
            return True, response.json()
        else:
            return False, response.text
    except Exception as e:
        return False, str(e)

def main():
    print("🤖 Generating embeddings for all sponsorship listings...")
    print("=" * 60)
    
    # Get all listings
    listings = get_all_listings()
    print(f"\n📊 Found {len(listings)} sponsorship listings\n")
    
    success_count = 0
    failed_count = 0
    
    for listing in listings:
        listing_id, title, description, category, location = listing
        
        # Combine text for embedding
        text = f"{title} {description or ''} {category or ''} {location or ''}".strip()
        
        print(f"Processing listing #{listing_id}: {title[:50]}...")
        
        # Generate embedding
        success, result = generate_embedding(listing_id, text)
        
        if success:
            print(f"  ✅ Embedding generated successfully")
            success_count += 1
        else:
            print(f"  ❌ Failed: {result}")
            failed_count += 1
        
        # Small delay to avoid overwhelming the server
        sleep(0.5)
    
    print("\n" + "=" * 60)
    print(f"🎉 Complete!")
    print(f"   ✅ Success: {success_count}")
    print(f"   ❌ Failed: {failed_count}")
    print(f"   📊 Total: {len(listings)}")
    print("\n💡 Next step: Test AI agent with semantic search!")
    print("   Example: 'Find tech events in Colombo'")

if __name__ == "__main__":
    main()