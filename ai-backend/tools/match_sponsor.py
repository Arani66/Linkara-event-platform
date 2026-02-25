# Match listings to sponsor profile
from database.connection import fetch_one, fetch_all
from tools.search_listings import vector_search_listings
import json

def get_sponsor_profile(sponsor_user_id: int) -> dict:
    """Get sponsor's profile from database"""
    query = """
        SELECT 
            s.id,
            s.company_name,
            s.preferred_categories,
            s.min_budget,
            s.max_budget,
            s.past_categories,
            s.location,
            u.email,
            u.full_name
        FROM sponsors s
        JOIN users u ON s.user_id = u.id
        WHERE s.user_id = :user_id
    """
    return fetch_one(query, {'user_id': sponsor_user_id})

def check_match(listing_id: int, sponsor_user_id: int) -> str:
    """
    Check if a listing is a good match for sponsor.
    Used for: 'Is this a good match for me?'
    """
    try:
        # Get sponsor profile
        sponsor = get_sponsor_profile(sponsor_user_id)
        if not sponsor:
            return json.dumps({"error": "Sponsor profile not found"})
        
        # ✅ Only change: FROM sponsorship_listing → FROM sponsorship_opportunities
        listing_query = """
            SELECT sl.*, c.name as community_name
            FROM sponsorship_opportunities sl
            JOIN communities c ON sl.community_id = c.id
            WHERE sl.id = :listing_id AND sl.is_active = true
        """
        listing = fetch_one(listing_query, {'listing_id': listing_id})
        
        if not listing:
            return json.dumps({"error": f"Listing {listing_id} not found"})
        
        # Calculate match scores
        match_reasons = []
        mismatch_reasons = []
        score = 0
        max_score = 0
        
        # 1. Category match (40 points)
        max_score += 40
        preferred_cats = sponsor.get('preferred_categories') or []
        if isinstance(preferred_cats, str):
            import json as j
            preferred_cats = j.loads(preferred_cats)
        
        listing_category = (listing.get('category') or '').lower()
        
        if any(listing_category in cat.lower() or cat.lower() in listing_category 
               for cat in preferred_cats):
            score += 40
            match_reasons.append(f"✅ Category '{listing['category']}' matches your interests")
        else:
            mismatch_reasons.append(f"⚠️ Category '{listing['category']}' doesn't match your preferred categories")
        
        # 2. Budget match (40 points)
        max_score += 40
        budget_required = listing.get('budget_required')
        min_budget = sponsor.get('min_budget')
        max_budget = sponsor.get('max_budget')
        
        if budget_required and min_budget and max_budget:
            if float(min_budget) <= float(budget_required) <= float(max_budget):
                score += 40
                match_reasons.append(f"✅ Budget ${budget_required:,.2f} fits your range (${min_budget:,.2f} - ${max_budget:,.2f})")
            elif float(budget_required) < float(min_budget):
                score += 20
                match_reasons.append(f"⚠️ Budget ${budget_required:,.2f} is below your minimum but could still work")
            else:
                mismatch_reasons.append(f"❌ Budget ${budget_required:,.2f} exceeds your maximum of ${max_budget:,.2f}")
        
        # 3. Past category experience (20 points)
        max_score += 20
        past_cats = sponsor.get('past_categories') or []
        if isinstance(past_cats, str):
            import json as j
            past_cats = j.loads(past_cats)
        
        if any(listing_category in cat.lower() or cat.lower() in listing_category 
               for cat in past_cats):
            score += 20
            match_reasons.append(f"✅ You have past experience sponsoring similar events")
        
        # Calculate percentage
        match_percentage = int((score / max_score) * 100) if max_score > 0 else 0
        
        # Determine match level
        if match_percentage >= 80:
            match_level = "Excellent Match! 🌟"
        elif match_percentage >= 60:
            match_level = "Good Match ✅"
        elif match_percentage >= 40:
            match_level = "Partial Match ⚠️"
        else:
            match_level = "Poor Match ❌"
        
        return json.dumps({
            "listing_id": listing_id,
            "listing_title": listing['title'],
            "community_name": listing['community_name'],
            "match_percentage": match_percentage,
            "match_level": match_level,
            "match_reasons": match_reasons,
            "mismatch_reasons": mismatch_reasons,
            "recommendation": "Highly recommended to proceed!" if match_percentage >= 60 
                            else "Consider carefully before proceeding"
        })
    
    except Exception as e:
        return json.dumps({"error": f"Match check failed: {str(e)}"})


def get_personalized_recommendations(sponsor_user_id: int) -> str:
    """
    Get personalized event recommendations for sponsor.
    Used for: 'Find something matching my interests'
    """
    try:
        sponsor = get_sponsor_profile(sponsor_user_id)
        if not sponsor:
            return json.dumps({"error": "Sponsor profile not found"})
        
        # Build search query from sponsor profile
        preferred_cats = sponsor.get('preferred_categories') or []
        if isinstance(preferred_cats, str):
            import json as j
            preferred_cats = j.loads(preferred_cats)
        
        search_text = f"{' '.join(preferred_cats)} sponsorship events"
        
        # Use vector search
        vector_results = vector_search_listings(search_text, limit=5)
        results_data = json.loads(vector_results)
        
        if not results_data.get('found'):
            return json.dumps({
                "found": False,
                "message": "No matching listings found for your profile"
            })
        
        # Add match scores to each result
        listings_with_scores = []
        for listing in results_data['listings']:
            match_result = json.loads(check_match(listing['id'], sponsor_user_id))
            listing['match_percentage'] = match_result.get('match_percentage', 0)
            listing['match_level'] = match_result.get('match_level', 'Unknown')
            listing['match_reasons'] = match_result.get('match_reasons', [])
            listings_with_scores.append(listing)
        
        # Sort by match percentage
        listings_with_scores.sort(key=lambda x: x['match_percentage'], reverse=True)
        
        return json.dumps({
            "found": True,
            "sponsor_profile": {
                "company": sponsor['company_name'],
                "preferred_categories": preferred_cats,
                "budget_range": f"${sponsor.get('min_budget', 0):,.2f} - ${sponsor.get('max_budget', 0):,.2f}"
            },
            "recommendations": listings_with_scores
        })
    
    except Exception as e:
        return json.dumps({"error": f"Recommendations failed: {str(e)}"})