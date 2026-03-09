# Search proposals table (direct invites)
from database.connection import fetch_all, fetch_one
import json

def get_direct_invites(sponsor_user_id: int) -> str:
    """
    Get proposals sent directly to this sponsor.
    Used for: 'Show me my direct invites' or 'Show me proposals waiting for my review'
    """
    try:
        query = """
            SELECT 
                p.id,
                p.event_name,
                p.category,
                p.budget,
                p.deadline,
                p.status,
                p.sponsor_decision,
                p.pdf_file_url,
                p.created_at,
                c.name as community_name,
                u.email as admin_email,
                u.full_name as admin_name
            FROM proposals p
            JOIN sponsors s ON p.sponsor_id = s.id
            JOIN communities c ON p.community_id = c.id
            JOIN users u ON c.admin_id = u.id
            WHERE s.user_id = :user_id
            AND p.status = 'sent'
            ORDER BY p.created_at DESC
        """
        
        results = fetch_all(query, {'user_id': sponsor_user_id})
        
        if not results:
            return json.dumps({
                "found": False,
                "message": "You have no direct proposals at the moment.",
                "proposals": []
            })
        
        return json.dumps({
            "found": True,
            "count": len(results),
            "proposals": [
                {
                    "id": r['id'],
                    "event_name": r['event_name'],
                    "category": r['category'],
                    "budget": float(r['budget']) if r['budget'] else None,
                    "deadline": str(r['deadline']) if r['deadline'] else None,
                    "status": r['status'],
                    "sponsor_decision": r['sponsor_decision'],
                    "pdf_url": r['pdf_file_url'],
                    "community_name": r['community_name'],
                    "admin_email": r['admin_email'],
                    "admin_name": r['admin_name'],
                    "received_at": str(r['created_at'])
                }
                for r in results
            ]
        })
    
    except Exception as e:
        return json.dumps({"error": f"Failed to get proposals: {str(e)}"})


def get_pending_proposals(sponsor_user_id: int) -> str:
    """
    Get proposals waiting for sponsor's decision.
    Used for: 'Show me proposals waiting for my review'
    """
    try:
        query = """
            SELECT 
                p.id,
                p.event_name,
                p.category,
                p.budget,
                p.deadline,
                p.pdf_file_url,
                p.created_at,
                c.name as community_name,
                u.email as admin_email
            FROM proposals p
            JOIN sponsors s ON p.sponsor_id = s.id
            JOIN communities c ON p.community_id = c.id
            JOIN users u ON c.admin_id = u.id
            WHERE s.user_id = :user_id
            AND p.status = 'sent'
            AND p.sponsor_decision = 'pending'
            ORDER BY p.deadline ASC
        """
        
        results = fetch_all(query, {'user_id': sponsor_user_id})
        
        if not results:
            return json.dumps({
                "found": False,
                "message": "No pending proposals waiting for your review.",
                "proposals": []
            })
        
        # Check for urgent ones (deadline within 7 days)
        from datetime import datetime, timedelta
        today = datetime.now().date()
        urgent = []
        normal = []
        
        for r in results:
            proposal = {
                "id": r['id'],
                "event_name": r['event_name'],
                "category": r['category'],
                "budget": float(r['budget']) if r['budget'] else None,
                "deadline": str(r['deadline']) if r['deadline'] else None,
                "pdf_url": r['pdf_file_url'],
                "community_name": r['community_name'],
                "admin_email": r['admin_email'],
                "received_at": str(r['created_at'])
            }
            
            if r['deadline']:
                days_left = (r['deadline'] - today).days
                proposal['days_until_deadline'] = days_left
                if days_left <= 7:
                    proposal['urgent'] = True
                    urgent.append(proposal)
                else:
                    normal.append(proposal)
            else:
                normal.append(proposal)
        
        return json.dumps({
            "found": True,
            "total": len(results),
            "urgent_count": len(urgent),
            "urgent_proposals": urgent,
            "normal_proposals": normal
        })
    
    except Exception as e:
        return json.dumps({"error": f"Failed to get pending proposals: {str(e)}"})