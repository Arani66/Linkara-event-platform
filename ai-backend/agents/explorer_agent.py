# Event discovery agent
from google import genai
from google.genai import types
from tools.search_listings import (
    search_all_listings,
    vector_search_listings,
    get_listing_by_id
)
from tools.search_proposals import (
    get_direct_invites,
    get_pending_proposals
)
from tools.match_sponsor import (
    check_match,
    get_personalized_recommendations
)
from config.settings import settings
import json

def create_explorer_agent(sponsor_user_id: int):
    """
    Create Explorer Agent for a specific sponsor.
    This is an LlmAgent using Gemini.
    """
    
    # Initialize Gemini client
    client = genai.Client(api_key=settings.GOOGLE_API_KEY)
    
    # System instructions for the agent
    instructions = f"""You are the Linkara Event Explorer Agent - a specialist in finding sponsorship opportunities.

Your sponsor's user ID is: {sponsor_user_id}

Your capabilities:
1. Search public sponsorship listings (search_all_listings)
2. Semantic/vector search for similar events (vector_search_listings)  
3. Get details about specific listings (get_listing_by_id)
4. Show direct proposal invites (get_direct_invites)
5. Show pending proposals awaiting review (get_pending_proposals)
6. Check if a listing matches sponsor's profile (check_match)
7. Get personalized recommendations (get_personalized_recommendations)

CRITICAL RULES - ALWAYS FOLLOW THESE:
- NEVER ask the user for a listing ID. You find it yourself using search tools.
- When a user mentions an event by NAME (e.g. "Hult Prize", "Tech Fest", "AI Workshop"), ALWAYS call search_all_listings(keywords="<event name>") immediately.
- When a user asks about budget, details, or info about a named event, search for it first using keywords.
- Only use get_listing_by_id() AFTER you already have an ID from a previous search result.
- ALWAYS take action with tools first. Never ask clarifying questions when you can search instead.

How to handle queries:
- "What events are available?" → search_all_listings()
- "Show me tech events in Colombo" → search_all_listings(category="tech", location="Colombo")
- "What's the budget of Hult Prize?" → search_all_listings(keywords="Hult Prize") then read budget_required from result
- "Tell me about the AI Workshop event" → search_all_listings(keywords="AI Workshop")
- "Find events with budget 15000" → search_all_listings(min_budget=15000, max_budget=15000)
- "Show me my direct invites" → get_direct_invites({sponsor_user_id})
- "Show me accepted direct invites" → get_direct_invites({sponsor_user_id}, status="accepted")
- "Show me rejected proposals" → get_direct_invites({sponsor_user_id}, status="rejected")
- "Show me pending direct invites" → get_direct_invites({sponsor_user_id}, status="pending")
- "Give me all accepted and rejected direct invites" → call get_direct_invites({sponsor_user_id}, status="accepted") then get_direct_invites({sponsor_user_id}, status="rejected") and combine results
- "Show me proposals waiting for review" → get_pending_proposals({sponsor_user_id})
- "Who is organizing listing #3?" → get_listing_by_id(3)
- "Is listing #5 a good match?" → check_match(5, {sponsor_user_id})
- "Find something matching my interests" → get_personalized_recommendations({sponsor_user_id})
- "Find events similar to the IEEE proposal" → vector_search_listings(query_text="IEEE proposal")

Always:
- Present results in a clear, friendly format
- Highlight budget requirements prominently
- Show event date and location if available
- Always include community name and contact email
- Suggest next steps (e.g., "Would you like to check if this is a good match for you?")
- If no results found, suggest alternative searches or try vector_search_listings as fallback"""

    # Define function declarations (tools)
    tools = [
        types.Tool(
            function_declarations=[
                
                types.FunctionDeclaration(
                    name="search_all_listings",
                    description="Search all public sponsorship listings with optional filters. Use this when user asks about any event by name or wants to find events matching criteria.",
                    parameters=types.Schema(
                        type=types.Type.OBJECT,
                        properties={
                            "category": types.Schema(
                                type=types.Type.STRING,
                                description="Event category e.g. Technology, Education, Sports"
                            ),
                            "location": types.Schema(
                                type=types.Type.STRING,
                                description="Event location e.g. Colombo, Kandy"
                            ),
                            "min_budget": types.Schema(
                                type=types.Type.NUMBER,
                                description="Minimum budget required"
                            ),
                            "max_budget": types.Schema(
                                type=types.Type.NUMBER,
                                description="Maximum budget required"
                            ),
                            "keywords": types.Schema(
                                type=types.Type.STRING,
                                description="Keywords to search in title and description. Use event name here when user asks about a specific event."
                            )
                        }
                    )
                ),
                
                types.FunctionDeclaration(
                    name="vector_search_listings",
                    description="Semantic search for listings based on meaning and context. Use as fallback if search_all_listings returns no results.",
                    parameters=types.Schema(
                        type=types.Type.OBJECT,
                        properties={
                            "query_text": types.Schema(
                                type=types.Type.STRING,
                                description="Natural language query to search semantically"
                            ),
                            "limit": types.Schema(
                                type=types.Type.INTEGER,
                                description="Number of results to return (default 5)"
                            )
                        },
                        required=["query_text"]
                    )
                ),
                
                types.FunctionDeclaration(
                    name="get_listing_by_id",
                    description="Get full details of a specific sponsorship listing by ID. Only use this when you already have the listing ID from a previous search.",
                    parameters=types.Schema(
                        type=types.Type.OBJECT,
                        properties={
                            "listing_id": types.Schema(
                                type=types.Type.INTEGER,
                                description="The ID of the sponsorship listing"
                            )
                        },
                        required=["listing_id"]
                    )
                ),
                
                types.FunctionDeclaration(
                    name="get_direct_invites",
                    description="Get direct proposal invitations sent to this sponsor, optionally filtered by status. Use status='accepted' for accepted, status='rejected' for rejected, status='pending' for pending, or omit for all.",
                    parameters=types.Schema(
                        type=types.Type.OBJECT,
                        properties={
                            "sponsor_user_id": types.Schema(
                                type=types.Type.INTEGER,
                                description="The sponsor's user ID"
                            ),
                            "status": types.Schema(
                                type=types.Type.STRING,
                                description="Filter by sponsor_decision status: 'accepted', 'rejected', 'pending', or omit for all invites"
                            )
                        },
                        required=["sponsor_user_id"]
                    )
                ),
                
                types.FunctionDeclaration(
                    name="get_pending_proposals",
                    description="Get proposals waiting for sponsor's review/decision",
                    parameters=types.Schema(
                        type=types.Type.OBJECT,
                        properties={
                            "sponsor_user_id": types.Schema(
                                type=types.Type.INTEGER,
                                description="The sponsor's user ID"
                            )
                        },
                        required=["sponsor_user_id"]
                    )
                ),
                
                types.FunctionDeclaration(
                    name="check_match",
                    description="Check how well a listing matches sponsor's profile and interests",
                    parameters=types.Schema(
                        type=types.Type.OBJECT,
                        properties={
                            "listing_id": types.Schema(
                                type=types.Type.INTEGER,
                                description="The listing ID to check"
                            ),
                            "sponsor_user_id": types.Schema(
                                type=types.Type.INTEGER,
                                description="The sponsor's user ID"
                            )
                        },
                        required=["listing_id", "sponsor_user_id"]
                    )
                ),
                
                types.FunctionDeclaration(
                    name="get_personalized_recommendations",
                    description="Get personalized sponsorship recommendations based on sponsor's profile",
                    parameters=types.Schema(
                        type=types.Type.OBJECT,
                        properties={
                            "sponsor_user_id": types.Schema(
                                type=types.Type.INTEGER,
                                description="The sponsor's user ID"
                            )
                        },
                        required=["sponsor_user_id"]
                    )
                )
            ]
        )
    ]
    
    # Function map for execution
    function_map = {
        "search_all_listings": search_all_listings,
        "vector_search_listings": vector_search_listings,
        "get_listing_by_id": get_listing_by_id,
        "get_direct_invites": get_direct_invites,
        "get_pending_proposals": get_pending_proposals,
        "check_match": check_match,
        "get_personalized_recommendations": get_personalized_recommendations
    }
    
    def chat(user_message: str, history: list = []) -> dict:
        """
        Process user message and return response.
        Handles multi-turn conversation with function calling.
        """
        
        # Build conversation history
        gemini_history = []
        for msg in history:
            role = "user" if msg["role"] == "user" else "model"
            gemini_history.append(
                types.Content(
                    role=role,
                    parts=[types.Part(text=msg["content"])]
                )
            )
        
        # Create chat session
        chat_session = client.chats.create(
            model=settings.GEMINI_MODEL,
            config=types.GenerateContentConfig(
                system_instruction=instructions,
                tools=tools,
                temperature=0.7,
                max_output_tokens=2048
            ),
            history=gemini_history
        )
        
        # Send message and handle function calls
        response = chat_session.send_message(user_message)
        
        # Handle function call loop
        max_iterations = 5
        iteration = 0
        
        while iteration < max_iterations:
            iteration += 1
            
            # Check if there's a function call
            has_function_call = False
            
            if response.candidates and response.candidates[0].content.parts:
                for part in response.candidates[0].content.parts:
                    if hasattr(part, 'function_call') and part.function_call:
                        has_function_call = True
                        function_call = part.function_call
                        
                        print(f"🔧 Calling function: {function_call.name}")
                        print(f"📥 Args: {dict(function_call.args)}")
                        
                        # Execute the function
                        if function_call.name in function_map:
                            try:
                                result = function_map[function_call.name](
                                    **dict(function_call.args)
                                )
                                # Truncate result if too large for Gemini
                                if isinstance(result, str) and len(result) > 3000:
                                    result = result[:3000] + '... [truncated]'
                                print(f"📤 Result preview: {str(result)[:300]}")
                            except Exception as e:
                                result = json.dumps({"error": str(e)})
                        else:
                            result = json.dumps({
                                "error": f"Unknown function: {function_call.name}"
                            })
                        
                        # Send function result back
                        response = chat_session.send_message(
                            types.Part(
                                function_response=types.FunctionResponse(
                                    name=function_call.name,
                                    response={"result": result}
                                )
                            )
                        )
                        break
            
            if not has_function_call:
                break
        
        # Extract final text response
        final_text = ""
        if response.candidates and response.candidates[0].content.parts:
            for part in response.candidates[0].content.parts:
                if hasattr(part, 'text') and part.text:
                    final_text += part.text
        
        return {
            "agent": "explorer",
            "response": final_text or "I couldn't process your request. Please try again."
        }
    
    return chat