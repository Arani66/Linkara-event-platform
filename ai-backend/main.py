# ai-backend/main.py
# Secure FastAPI entry point with JWT authentication

from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException, Header, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
from agents.root_agent import create_root_agent
from database.connection import fetch_one, execute_query
from config.settings import settings
from tools.search_listings import get_embedding
import jwt
import json
import os

app = FastAPI(
    title="Linkara AI Backend",
    description="Secure AI Agents for Linkara Platform",
    version="1.0.0"
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL, "http://localhost:5000", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# JWT Configuration
JWT_SECRET = os.getenv("JWT_SECRET", "your-secret-key-from-nodejs-backend")
JWT_ALGORITHM = "HS256"

# ============================================================
# AUTHENTICATION
# ============================================================

def verify_jwt_token(authorization: str = Header(None)) -> int:
    """
    Verify JWT token and return authenticated user_id.
    
    Args:
        authorization: Bearer token from Authorization header
    
    Returns:
        user_id: Authenticated user's ID
    
    Raises:
        HTTPException: If token is invalid or missing
    """
    if not authorization:
        raise HTTPException(
            status_code=401,
            detail="Missing authorization header. Please log in."
        )
    
    # Remove "Bearer " prefix
    if not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=401,
            detail="Invalid authorization format. Use 'Bearer <token>'"
        )
    
    token = authorization.replace("Bearer ", "")
    
    try:
        # Decode JWT token
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        
        # Extract user_id (adjust field name based on your JWT structure)
        user_id = payload.get('userId') or payload.get('user_id') or payload.get('id')
        
        if not user_id:
            raise HTTPException(
                status_code=401,
                detail="Invalid token payload. User ID not found."
            )
        
        return int(user_id)
    
    except jwt.ExpiredSignatureError:
        raise HTTPException(
            status_code=401,
            detail="Token expired. Please log in again."
        )
    except jwt.InvalidTokenError as e:
        raise HTTPException(
            status_code=401,
            detail=f"Invalid token: {str(e)}"
        )
    except Exception as e:
        raise HTTPException(
            status_code=401,
            detail=f"Authentication failed: {str(e)}"
        )

def verify_sponsor_access(user_id: int) -> dict:
    """
    Verify that the authenticated user is a sponsor.
    
    Args:
        user_id: Authenticated user's ID
    
    Returns:
        sponsor: Sponsor record from database
    
    Raises:
        HTTPException: If user is not a sponsor
    """
    sponsor = fetch_one(
        """SELECT s.*, u.email, u.full_name 
           FROM sponsors s 
           JOIN users u ON s.user_id = u.id 
           WHERE s.user_id = :user_id""",
        {'user_id': user_id}
    )
    
    if not sponsor:
        raise HTTPException(
            status_code=403,
            detail="Access denied. Sponsor account required."
        )
    
    return sponsor

# ============================================================
# HEALTH CHECK
# ============================================================

@app.get("/")
async def root():
    return {
        "status": "Linkara AI Backend Running",
        "version": "1.0.0",
        "agents": ["Explorer Agent"],
        "security": "JWT Authentication Enabled"
    }

@app.get("/health")
async def health():
    return {"status": "ok", "security": "enabled"}

# ============================================================
# SECURE REST API ENDPOINTS
# ============================================================

class ChatRequest(BaseModel):
    message: str
    history: list = []

@app.post("/api/chat")
async def chat_rest(
    request: ChatRequest,
    authorization: str = Header(None)
):
    """
    Secure chat endpoint with JWT authentication.
    
    Security:
    - Requires valid JWT token in Authorization header
    - Verifies user is a sponsor
    - Uses authenticated user_id (doesn't trust frontend)
    """
    
    # ✅ Step 1: Verify JWT token and get authenticated user ID
    authenticated_user_id = verify_jwt_token(authorization)
    
    print(f"✅ Authenticated user ID: {authenticated_user_id}")
    
    # ✅ Step 2: Verify user is a sponsor
    sponsor = verify_sponsor_access(authenticated_user_id)
    
    print(f"✅ Sponsor verified: {sponsor['full_name']} ({sponsor['email']})")
    
    # ✅ Step 3: Create agent with VERIFIED user ID (not from request body)
    root_agent = create_root_agent(authenticated_user_id)
    
    # ✅ Step 4: Process message
    try:
        result = root_agent(request.message, request.history)
        
        print(f"📤 Response sent to sponsor {authenticated_user_id}")
        
        return result
    
    except Exception as e:
        print(f"❌ Error processing message: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to process message: {str(e)}"
        )

# ============================================================
# WEBSOCKET (Optional - with JWT)
# ============================================================

@app.websocket("/ws/chat")
async def websocket_chat(websocket: WebSocket):
    """
    Secure WebSocket endpoint.
    Client must send JWT token in first message.
    """
    await websocket.accept()
    
    try:
        # First message should contain JWT token
        auth_data = await websocket.receive_json()
        
        if 'token' not in auth_data:
            await websocket.send_json({
                "error": "Authentication required",
                "message": "Please send your JWT token in the first message"
            })
            await websocket.close(code=1008)  # Policy violation
            return
        
        # Verify token
        try:
            payload = jwt.decode(auth_data['token'], JWT_SECRET, algorithms=[JWT_ALGORITHM])
            user_id = payload.get('userId') or payload.get('user_id') or payload.get('id')
            
            if not user_id:
                raise Exception("Invalid token payload")
            
            user_id = int(user_id)
        
        except Exception as e:
            await websocket.send_json({
                "error": "Invalid token",
                "message": str(e)
            })
            await websocket.close(code=1008)
            return
        
        # Verify sponsor
        sponsor = verify_sponsor_access(user_id)
        
        print(f"✅ WebSocket: Sponsor {user_id} connected")
        
        # Create agent
        root_agent = create_root_agent(user_id)
        
        # Send welcome
        await websocket.send_json({
            "agent": "system",
            "message": f"👋 Welcome, {sponsor['full_name']}! I'm your AI assistant."
        })
        
        # Chat loop
        history = []
        
        while True:
            data = await websocket.receive_text()
            
            history.append({"role": "user", "content": data})
            
            result = root_agent(data, history[:-1])
            
            history.append({"role": "assistant", "content": result["response"]})
            
            if len(history) > 20:
                history = history[-20:]
            
            await websocket.send_json({
                "agent": result["agent"],
                "message": result["response"]
            })
    
    except WebSocketDisconnect:
        print(f"❌ WebSocket disconnected")
    except Exception as e:
        print(f"❌ WebSocket error: {e}")
        await websocket.send_json({
            "error": "Server error",
            "message": str(e)
        })

# ============================================================
# EMBEDDING ENDPOINT (Public - for Node.js backend)
# ============================================================

class EmbeddingRequest(BaseModel):
    listing_id: int
    text: str
    api_key: str  # Simple API key for Node.js backend

@app.post("/api/embed-listing")
async def embed_listing(request: EmbeddingRequest):
    """
    Generate and store embedding for a sponsorship listing.
    Called by Node.js backend when community admin creates a listing.
    
    Security: Requires API key from Node.js backend
    """
    
    # Simple API key check (shared secret between backends)
    INTERNAL_API_KEY = os.getenv("INTERNAL_API_KEY", "your-internal-api-key")
    
    if request.api_key != INTERNAL_API_KEY:
        raise HTTPException(status_code=403, detail="Invalid API key")
    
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
    
    print("🔐 Starting Linkara AI Backend with JWT Authentication")
    print(f"📝 JWT Secret: {JWT_SECRET[:10]}...")
    print(f"🌐 CORS Origins: {settings.FRONTEND_URL}")
    
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=settings.AI_BACKEND_PORT,
        reload=True
    )