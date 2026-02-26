#!/usr/bin/env python
"""
Generate embeddings for all sponsorship opportunities.
Run this after seeding the database with sample opportunities.
"""

import requests
import psycopg2
import os
from dotenv import load_dotenv
from time import sleep

load_dotenv()

AI_BACKEND_URL = "http://localhost:8000"
DATABASE_URL = os.getenv("DATABASE_URL")
INTERNAL_API_KEY = os.getenv("INTERNAL_API_KEY", "your-internal-api-key")

def get_all_opportunities():
    """Fetch all active sponsorship opportunities from database"""
    conn = psycopg2.connect(DATABASE_URL, sslmode='require')
    cursor = conn.cursor()
    
    # ✅ Updated: table is now sponsorship_opportunities
    query = """
        SELECT id, title, description, category, location 
        FROM sponsorship_opportunities 
        WHERE is_active = true
        ORDER BY id
    """
    
    cursor.execute(query)
    opportunities = cursor.fetchall()
    
    cursor.close()
    conn.close()
    
    return opportunities

def generate_embedding(opportunity_id, text):
    """Call AI backend to generate and store embedding"""
    try:
        response = requests.post(
            f"{AI_BACKEND_URL}/api/embed-listing",
            json={
                "listing_id": opportunity_id,
                "text": text,
                "api_key": INTERNAL_API_KEY,  # ✅ Required by EmbeddingRequest model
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
    print("🤖 Generating embeddings for all sponsorship opportunities...")
    print("=" * 60)
    
    opportunities = get_all_opportunities()
    print(f"\n📊 Found {len(opportunities)} sponsorship opportunities\n")
    
    success_count = 0
    failed_count = 0
    
    for opportunity in opportunities:
        opp_id, title, description, category, location = opportunity
        
        text = f"{title} {description or ''} {category or ''} {location or ''}".strip()
        
        print(f"Processing opportunity #{opp_id}: {title[:50]}...")
        
        success, result = generate_embedding(opp_id, text)
        
        if success:
            print(f"  ✅ Embedding generated successfully")
            success_count += 1
        else:
            print(f"  ❌ Failed: {result}")
            failed_count += 1
        
        sleep(0.5)
    
    print("\n" + "=" * 60)
    print(f"🎉 Complete!")
    print(f"   ✅ Success: {success_count}")
    print(f"   ❌ Failed: {failed_count}")
    print(f"   📊 Total: {len(opportunities)}")
    print("\n💡 Next step: Test AI agent with semantic search!")
    print("   Example: 'Find tech events in Colombo'")

if __name__ == "__main__":
    main()