from fastapi import FastAPI, APIRouter, HTTPException, Depends, status, WebSocket, WebSocketDisconnect
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import asyncio
import json
import subprocess
import psutil
import time
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone
import jwt
from passlib.context import CryptContext
import bcrypt

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Security
security = HTTPBearer()
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
JWT_SECRET = "your-secret-key-change-in-production"
JWT_ALGORITHM = "HS256"

# WebSocket connection manager
class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def broadcast(self, message: str):
        for connection in self.active_connections:
            try:
                await connection.send_text(message)
            except:
                self.disconnect(connection)

manager = ConnectionManager()

# Models
class AdminUser(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    username: str
    password_hash: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class AdminUserCreate(BaseModel):
    username: str
    password: str

class LoginRequest(BaseModel):
    username: str
    password: str

class Player(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    server_id: str
    name: str
    steam_id: str
    discord_id: Optional[str] = None
    ip_address: str
    is_online: bool = True
    is_whitelisted: bool = False
    is_banned: bool = False
    ban_reason: Optional[str] = None
    last_seen: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    play_time: int = 0  # in minutes

class PlayerAction(BaseModel):
    action: str  # kick, ban, unban
    reason: Optional[str] = None

class Resource(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    status: str  # running, stopped, error
    description: Optional[str] = None
    version: Optional[str] = None
    author: Optional[str] = None

class ServerStats(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    status: str  # online, offline, starting, stopping
    players_online: int
    max_players: int
    uptime: str
    cpu_usage: float
    memory_usage: float
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class LogEntry(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    level: str  # info, warning, error
    message: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# Helper functions
def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def create_jwt_token(username: str) -> str:
    payload = {
        "username": username,
        "exp": datetime.now(timezone.utc).timestamp() + 86400  # 24 hours
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = jwt.decode(credentials.credentials, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        username = payload.get("username")
        if username is None:
            raise HTTPException(status_code=401, detail="Invalid token")
        return username
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

# Mock FiveM server functions (replace with actual integration)
async def get_fivem_server_status():
    """Mock function - replace with actual FiveM server status check"""
    return {
        "status": "online",
        "players_online": 42,
        "max_players": 64,
        "uptime": "2d 15h 30m"
    }

async def get_fivem_players():
    """Mock function - replace with actual FiveM player data"""
    mock_players = [
        {
            "id": str(uuid.uuid4()),
            "server_id": "main_server",
            "name": "Player_001",
            "steam_id": "steam:110000100000001",
            "ip_address": "192.168.1.100",
            "is_online": True,
            "is_whitelisted": True,
            "is_banned": False,
            "last_seen": datetime.now(timezone.utc),
            "play_time": 1250
        },
        {
            "id": str(uuid.uuid4()),
            "server_id": "main_server",
            "name": "AdminUser",
            "steam_id": "steam:110000100000002",
            "ip_address": "192.168.1.101",
            "is_online": True,
            "is_whitelisted": True,
            "is_banned": False,
            "last_seen": datetime.now(timezone.utc),
            "play_time": 2800
        }
    ]
    return mock_players

async def get_fivem_resources():
    """Mock function - replace with actual FiveM resource management"""
    mock_resources = [
        {
            "id": str(uuid.uuid4()),
            "name": "es_extended",
            "status": "running",
            "description": "ESX Framework",
            "version": "1.9.4",
            "author": "ESX-Org"
        },
        {
            "id": str(uuid.uuid4()),
            "name": "mysql-async",
            "status": "running",
            "description": "MySQL Async Library",
            "version": "3.3.2",
            "author": "brouznouf"
        },
        {
            "id": str(uuid.uuid4()),
            "name": "chat",
            "status": "running",
            "description": "Basic Chat Resource",
            "version": "1.0.0",
            "author": "Cfx.re"
        }
    ]
    return mock_resources

# Authentication routes
@api_router.post("/auth/register")
async def register_admin(user_data: AdminUserCreate):
    existing_user = await db.admin_users.find_one({"username": user_data.username})
    if existing_user:
        raise HTTPException(status_code=400, detail="Username already exists")
    
    hashed_password = hash_password(user_data.password)
    admin_user = AdminUser(username=user_data.username, password_hash=hashed_password)
    await db.admin_users.insert_one(admin_user.dict())
    
    return {"message": "Admin user created successfully"}

@api_router.post("/auth/login")
async def login_admin(login_data: LoginRequest):
    user = await db.admin_users.find_one({"username": login_data.username})
    if not user or not verify_password(login_data.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_jwt_token(login_data.username)
    return {"token": token, "username": login_data.username}

# Server management routes
@api_router.get("/server/status")
async def get_server_status(current_user: str = Depends(get_current_user)):
    status_data = await get_fivem_server_status()
    
    # Get system stats
    cpu_usage = psutil.cpu_percent(interval=1)
    memory = psutil.virtual_memory()
    
    stats = ServerStats(
        status=status_data["status"],
        players_online=status_data["players_online"],
        max_players=status_data["max_players"],
        uptime=status_data["uptime"],
        cpu_usage=cpu_usage,
        memory_usage=memory.percent
    )
    
    # Store in database
    await db.server_stats.insert_one(stats.dict())
    
    return stats

@api_router.post("/server/restart")
async def restart_server(current_user: str = Depends(get_current_user)):
    # Mock server restart - replace with actual FiveM server restart logic
    await manager.broadcast(json.dumps({
        "type": "server_action",
        "message": f"Server restart initiated by {current_user}",
        "timestamp": datetime.now(timezone.utc).isoformat()
    }))
    
    return {"message": "Server restart initiated"}

@api_router.post("/server/stop")
async def stop_server(current_user: str = Depends(get_current_user)):
    await manager.broadcast(json.dumps({
        "type": "server_action",
        "message": f"Server stop initiated by {current_user}",
        "timestamp": datetime.now(timezone.utc).isoformat()
    }))
    
    return {"message": "Server stop initiated"}

@api_router.post("/server/start")
async def start_server(current_user: str = Depends(get_current_user)):
    await manager.broadcast(json.dumps({
        "type": "server_action",
        "message": f"Server start initiated by {current_user}",
        "timestamp": datetime.now(timezone.utc).isoformat()
    }))
    
    return {"message": "Server start initiated"}

# Player management routes
@api_router.get("/players", response_model=List[Player])
async def get_players(current_user: str = Depends(get_current_user)):
    players_data = await get_fivem_players()
    return [Player(**player) for player in players_data]

@api_router.post("/players/{player_id}/kick")
async def kick_player(player_id: str, action: PlayerAction, current_user: str = Depends(get_current_user)):
    # Mock kick player - replace with actual FiveM server command
    await manager.broadcast(json.dumps({
        "type": "player_action",
        "message": f"Player {player_id} kicked by {current_user}. Reason: {action.reason or 'No reason provided'}",
        "timestamp": datetime.now(timezone.utc).isoformat()
    }))
    
    return {"message": f"Player {player_id} kicked successfully"}

@api_router.post("/players/{player_id}/ban")
async def ban_player(player_id: str, action: PlayerAction, current_user: str = Depends(get_current_user)):
    # Update player ban status in database
    await db.players.update_one(
        {"id": player_id},
        {"$set": {"is_banned": True, "ban_reason": action.reason}}
    )
    
    await manager.broadcast(json.dumps({
        "type": "player_action",
        "message": f"Player {player_id} banned by {current_user}. Reason: {action.reason or 'No reason provided'}",
        "timestamp": datetime.now(timezone.utc).isoformat()
    }))
    
    return {"message": f"Player {player_id} banned successfully"}

@api_router.post("/players/{player_id}/whitelist")
async def whitelist_player(player_id: str, current_user: str = Depends(get_current_user)):
    await db.players.update_one(
        {"id": player_id},
        {"$set": {"is_whitelisted": True}}
    )
    
    return {"message": f"Player {player_id} whitelisted successfully"}

# Resource management routes
@api_router.get("/resources", response_model=List[Resource])
async def get_resources(current_user: str = Depends(get_current_user)):
    resources_data = await get_fivem_resources()
    return [Resource(**resource) for resource in resources_data]

@api_router.post("/resources/{resource_name}/restart")
async def restart_resource(resource_name: str, current_user: str = Depends(get_current_user)):
    await manager.broadcast(json.dumps({
        "type": "resource_action",
        "message": f"Resource {resource_name} restarted by {current_user}",
        "timestamp": datetime.now(timezone.utc).isoformat()
    }))
    
    return {"message": f"Resource {resource_name} restarted successfully"}

@api_router.post("/resources/{resource_name}/stop")
async def stop_resource(resource_name: str, current_user: str = Depends(get_current_user)):
    await manager.broadcast(json.dumps({
        "type": "resource_action",
        "message": f"Resource {resource_name} stopped by {current_user}",
        "timestamp": datetime.now(timezone.utc).isoformat()
    }))
    
    return {"message": f"Resource {resource_name} stopped successfully"}

# Logs routes
@api_router.get("/logs")
async def get_logs(current_user: str = Depends(get_current_user)):
    # Mock logs - replace with actual log reading
    mock_logs = [
        {
            "id": str(uuid.uuid4()),
            "level": "info",
            "message": "Server started successfully",
            "timestamp": datetime.now(timezone.utc)
        },
        {
            "id": str(uuid.uuid4()),
            "level": "info",
            "message": "Player connected: Player_001",
            "timestamp": datetime.now(timezone.utc)
        },
        {
            "id": str(uuid.uuid4()),
            "level": "warning",
            "message": "High CPU usage detected",
            "timestamp": datetime.now(timezone.utc)
        }
    ]
    
    return [LogEntry(**log) for log in mock_logs]

# WebSocket for real-time updates
@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            # Send periodic server status updates
            await asyncio.sleep(10)  # Send update every 10 seconds
            status_data = await get_fivem_server_status()
            await websocket.send_text(json.dumps({
                "type": "server_status",
                "data": status_data,
                "timestamp": datetime.now(timezone.utc).isoformat()
            }))
    except WebSocketDisconnect:
        manager.disconnect(websocket)

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()