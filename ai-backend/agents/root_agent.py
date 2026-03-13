# Root coordinator agent
from agents.explorer_agent import create_explorer_agent
from agents.booker_agent import create_booker_agent, _booker_state_cache


def create_root_agent(user_id: int, user_role: str = "sponsor"):
    """
    Root Agent - Coordinator that routes to specialist agents.
    Routes to Explorer Agent and Booker Agent.
    """
    
    # Create specialist agents
    explorer_chat = None
    explorer_init_error = None
    booker_chat = create_booker_agent(user_id, user_role)

    def get_explorer_chat():
        nonlocal explorer_chat, explorer_init_error

        if user_role != "sponsor":
            return None

        if explorer_chat:
            return explorer_chat

        if explorer_init_error:
            return None

        try:
            explorer_chat = create_explorer_agent(user_id)
            return explorer_chat
        except Exception as e:
            explorer_init_error = str(e)
            return None
    
    def chat(user_message: str, history: list = []) -> dict:
        """
        Route message to appropriate agent based on intent.
        """
        
        # Keywords for routing — intentionally specific to meeting/booking intent.
        # Avoid generic words like 'time' or 'calendar' that appear in Explorer queries.
        meeting_keywords = [
            'book a meeting', 'book meeting', 'schedule a meeting', 'schedule meeting',
            'can you book', 'can you schedule', 'book a', 'set up a meeting',
            'availability', 'reschedule', 'cancel meeting',
            'time slot', 'time slots', 'open slot', 'open slots',
            'slot', 'appointment', 'meet with', 'meeting with',
        ]
        
        message_lower = user_message.lower()
        
        # If user has an active booking session (pending slots or in-progress booking),
        # always route to booker regardless of keywords
        active_booking_state = _booker_state_cache.get(user_id, {})
        has_active_booking = bool(
            active_booking_state.get("last_proposed_slots")
            # community_id alone doesn't mean active booking session
            # only treat as active if there are pending slots to confirm
        )

        # Check if meeting-related
        is_meeting_request = has_active_booking or any(
            keyword in message_lower 
            for keyword in meeting_keywords
        )
        
        if is_meeting_request:
            return booker_chat(user_message, history)

        explorer = get_explorer_chat()
        if explorer:
            return explorer(user_message, history)

        if explorer_init_error and "api key" in explorer_init_error.lower():
            return {
                "agent": "root",
                "response": "Explorer features are temporarily unavailable because GOOGLE_API_KEY is not configured. Meeting scheduling with Booker is still available."
            }

        return booker_chat(user_message, history)
    
    return chat