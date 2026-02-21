# Root coordinator agent
from agents.explorer_agent import create_explorer_agent
from config.settings import settings

def create_root_agent(sponsor_user_id: int):
    """
    Root Agent - Coordinator that routes to specialist agents.
    Currently routes to Explorer Agent.
    Meeting Agent will be added later.
    """
    
    # Create specialist agents
    explorer_chat = create_explorer_agent(sponsor_user_id)
    
    def chat(user_message: str, history: list = []) -> dict:
        """
        Route message to appropriate agent based on intent.
        """
        
        # Keywords for routing
        meeting_keywords = [
            'meeting', 'schedule', 'book', 'calendar', 
            'appointment', 'availability', 'slot', 'time'
        ]
        
        message_lower = user_message.lower()
        
        # Check if meeting-related (for future Meeting Agent)
        is_meeting_request = any(
            keyword in message_lower 
            for keyword in meeting_keywords
        )
        
        if is_meeting_request:
            # Meeting Agent not built yet - inform user
            return {
                "agent": "root",
                "response": "Meeting scheduling is coming soon! For now, I can help you find sponsorship opportunities. What kind of events are you looking for? 🔍"
            }
        else:
            # Route to Explorer Agent
            return explorer_chat(user_message, history)
    
    return chat