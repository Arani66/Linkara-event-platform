# FastAPI entry point
# AI Backend server

from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from agents.root_agent import create_root_agent
from database.connection import fetch_one, execute_query
from config.settings import settings
from tools.search_listings import get_embedding
import json
import os

app = FastAPI(
    title="Linkara AI Backend",
    description="AI Agents for Linkara Platform",
    version="1.0.0"
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Store active chat sessions
active_sessions = {}

# ============================================================
# HEALTH CHECK
# ============================================================
@app.get("/")
async def root():
    return {
        "status": "Linkara AI Backend Running",
        "version": "1.0.0",
        "agents": ["Explorer Agent"]
    }

@app.get("/health")
async def health():
    return {"status": "ok"}

# ============================================================
# WEBSOCKET CHAT ENDPOINT
# ============================================================
@app.websocket("/ws/chat/{sponsor_user_id}")
async def websocket_chat(websocket: WebSocket, sponsor_user_id: int):
    await websocket.accept()
    
    print(f"✅ Sponsor {sponsor_user_id} connected")
    
    # Get sponsor info from DB
    sponsor = fetch_one(
        """SELECT s.*, u.email, u.full_name 
        FROM sponsors s 
        JOIN users u ON s.user_id = u.id 
        WHERE s.user_id = :user_id""",  # ✅ Use :param
        {'user_id': sponsor_user_id}
    )
    
    if not sponsor:
        await websocket.send_json({
            "error": "Sponsor not found",
            "message": "Could not find your sponsor profile. Please contact support."
        })
        await websocket.close()
        return
    
    # Create root agent for this sponsor
    root_agent = create_root_agent(sponsor_user_id)
    
    # Send welcome message
    await websocket.send_json({
        "agent": "system",
        "message": f"👋 Welcome back, {sponsor['full_name'] or sponsor['email']}! I'm your Linkara AI Assistant. I can help you:\n\n🔍 Find sponsorship opportunities\n📋 Check your direct proposals\n💡 Get personalized recommendations\n\nWhat can I help you with today?"
    })
    
    # Conversation history
    history = []
    
    try:
        while True:
            # Receive message from frontend
            data = await websocket.receive_text()
            
            print(f"📨 Message from sponsor {sponsor_user_id}: {data}")
            
            # Add to history
            history.append({"role": "user", "content": data})
            
            # Send typing indicator
            await websocket.send_json({
                "agent": "system",
                "typing": True
            })
            
            # Process with root agent
            result = root_agent(data, history[:-1])  # Pass history without current msg
            
            # Add response to history
            history.append({
                "role": "assistant", 
                "content": result["response"]
            })
            
            # Keep history manageable (last 20 messages)
            if len(history) > 20:
                history = history[-20:]
            
            # Send response
            await websocket.send_json({
                "agent": result["agent"],
                "message": result["response"],
                "typing": False
            })
            
            print(f"📤 Response sent to sponsor {sponsor_user_id}")
    
    except WebSocketDisconnect:
        print(f"❌ Sponsor {sponsor_user_id} disconnected")
    except Exception as e:
        print(f"❌ Error for sponsor {sponsor_user_id}: {e}")
        await websocket.send_json({
            "agent": "system",
            "message": "Sorry, something went wrong. Please try again.",
            "error": str(e)
        })

# ============================================================
# REST API ENDPOINTS
# ============================================================
class ChatRequest(BaseModel):
    sponsor_user_id: int
    message: str
    history: list = []

@app.post("/api/chat")
async def chat_rest(request: ChatRequest):
    """REST API alternative to WebSocket"""
    
    sponsor = fetch_one(
        "SELECT * FROM sponsors WHERE user_id = :user_id",  # ✅ Use :param
        {'user_id': request.sponsor_user_id}
    )
    
    if not sponsor:
        raise HTTPException(status_code=404, detail="Sponsor not found")
    
    root_agent = create_root_agent(request.sponsor_user_id)
    result = root_agent(request.message, request.history)
    
    return result

# ============================================================
# EMBEDDING ENDPOINT (for Node.js to call when creating listings)
# ============================================================
class EmbeddingRequest(BaseModel):
    listing_id: int
    text: str

@app.post("/api/embed-listing")
async def embed_listing(request: EmbeddingRequest):
    """
    Generate and store embedding for a sponsorship listing.
    Called by Node.js backend when community admin creates a listing.
    """
    try:
        embedding = get_embedding(request.text)
        
        if not embedding:
            raise HTTPException(
                status_code=500, 
                detail="Failed to generate embedding"
            )
        
        # Convert to PostgreSQL vector format
        embedding_str = "[" + ",".join(map(str, embedding)) + "]"
        
        # Update listing with embedding
        execute_query(
            """UPDATE sponsorship_listing 
               SET embedding = CAST(:embedding AS vector)
               WHERE id = :listing_id""",
            {
                'embedding': embedding_str,
                'listing_id': request.listing_id
            }
        )
        
        return {
            "success": True,
            "listing_id": request.listing_id,
            "message": "Embedding stored successfully"
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ============================================================
# RUN SERVER
# ============================================================
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=settings.AI_BACKEND_PORT,
        reload=True
    )