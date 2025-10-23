from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
from passlib.context import CryptContext
from jose import JWTError, jwt
from paypalcheckoutsdk.core import PayPalHttpClient, SandboxEnvironment, LiveEnvironment
from paypalcheckoutsdk.orders import OrdersCreateRequest, OrdersCaptureRequest

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Security
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()
SECRET_KEY = os.environ.get('SECRET_KEY', 'your-secret-key-change-in-production')
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30 * 24 * 60  # 30 days

# PayPal Setup
PAYPAL_CLIENT_ID = os.environ.get('PAYPAL_CLIENT_ID', '')
PAYPAL_SECRET = os.environ.get('PAYPAL_SECRET', '')
PAYPAL_MODE = os.environ.get('PAYPAL_MODE', 'sandbox')

if PAYPAL_CLIENT_ID and PAYPAL_SECRET:
    if PAYPAL_MODE == 'live':
        environment = LiveEnvironment(client_id=PAYPAL_CLIENT_ID, client_secret=PAYPAL_SECRET)
    else:
        environment = SandboxEnvironment(client_id=PAYPAL_CLIENT_ID, client_secret=PAYPAL_SECRET)
    paypal_client = PayPalHttpClient(environment)
else:
    paypal_client = None

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Models
class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    username: str
    email: EmailStr
    password_hash: str
    is_admin: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserRegister(BaseModel):
    username: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: str
    username: str
    email: str
    is_admin: bool

class HostingPlan(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    game_type: str  # CS1.6, CS2, FiveM
    name: str
    price: float
    features: List[str]
    discount_percent: int = 0

class Order(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    plan_id: str
    game_type: str
    plan_name: str
    original_price: float
    discount_applied: float
    final_price: float
    coupon_code: Optional[str] = None
    payment_status: str = "pending"  # pending, completed, failed
    paypal_order_id: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class OrderCreate(BaseModel):
    plan_id: str
    coupon_code: Optional[str] = None

class Coupon(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    code: str
    discount_percent: int
    expiry_date: datetime
    active: bool = True
    max_uses: int = 100
    current_uses: int = 0

class CouponValidate(BaseModel):
    code: str

class Ticket(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    subject: str
    message: str
    status: str = "open"  # open, in_progress, closed
    responses: List[dict] = Field(default_factory=list)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class TicketCreate(BaseModel):
    subject: str
    message: str

class TicketResponse(BaseModel):
    message: str

class PayPalOrderCreate(BaseModel):
    order_id: str

# Helper Functions
def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid authentication credentials")
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid authentication credentials")
    
    user = await db.users.find_one({"id": user_id}, {"_id": 0})
    if user is None:
        raise HTTPException(status_code=401, detail="User not found")
    return user

# Auth Routes
@api_router.post("/auth/register")
async def register(user_data: UserRegister):
    # Check if user exists
    existing_user = await db.users.find_one({"$or": [{"email": user_data.email}, {"username": user_data.username}]}, {"_id": 0})
    if existing_user:
        raise HTTPException(status_code=400, detail="User already exists")
    
    # Create user
    user = User(
        username=user_data.username,
        email=user_data.email,
        password_hash=hash_password(user_data.password)
    )
    
    doc = user.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.users.insert_one(doc)
    
    # Create token
    access_token = create_access_token(data={"sub": user.id})
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": UserResponse(
            id=user.id,
            username=user.username,
            email=user.email,
            is_admin=user.is_admin
        )
    }

@api_router.post("/auth/login")
async def login(user_data: UserLogin):
    user = await db.users.find_one({"email": user_data.email}, {"_id": 0})
    if not user or not verify_password(user_data.password, user['password_hash']):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    access_token = create_access_token(data={"sub": user['id']})
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": UserResponse(
            id=user['id'],
            username=user['username'],
            email=user['email'],
            is_admin=user.get('is_admin', False)
        )
    }

@api_router.get("/auth/me", response_model=UserResponse)
async def get_me(current_user: dict = Depends(get_current_user)):
    return UserResponse(
        id=current_user['id'],
        username=current_user['username'],
        email=current_user['email'],
        is_admin=current_user.get('is_admin', False)
    )

# Hosting Plans Routes
@api_router.get("/hosting/plans")
async def get_plans():
    plans = await db.plans.find({}, {"_id": 0}).to_list(1000)
    return plans

@api_router.get("/hosting/plans/{game_type}")
async def get_plans_by_game(game_type: str):
    plans = await db.plans.find({"game_type": game_type.upper()}, {"_id": 0}).to_list(1000)
    return plans

# Coupons Routes
@api_router.post("/coupons/validate")
async def validate_coupon(coupon_data: CouponValidate, current_user: dict = Depends(get_current_user)):
    coupon = await db.coupons.find_one({"code": coupon_data.code.upper()}, {"_id": 0})
    
    if not coupon:
        raise HTTPException(status_code=404, detail="Cupon invalid")
    
    if not coupon['active']:
        raise HTTPException(status_code=400, detail="Cupon inactiv")
    
    if coupon['current_uses'] >= coupon['max_uses']:
        raise HTTPException(status_code=400, detail="Cupon expirat (utilizat maxim)")
    
    expiry = datetime.fromisoformat(coupon['expiry_date']) if isinstance(coupon['expiry_date'], str) else coupon['expiry_date']
    if expiry < datetime.now(timezone.utc):
        raise HTTPException(status_code=400, detail="Cupon expirat")
    
    return {
        "valid": True,
        "discount_percent": coupon['discount_percent'],
        "code": coupon['code']
    }

# Orders Routes
@api_router.post("/orders/create")
async def create_order(order_data: OrderCreate, current_user: dict = Depends(get_current_user)):
    # Get plan
    plan = await db.plans.find_one({"id": order_data.plan_id}, {"_id": 0})
    if not plan:
        raise HTTPException(status_code=404, detail="Plan not found")
    
    original_price = plan['price']
    discount_applied = 0
    coupon_code = None
    
    # Apply coupon if provided
    if order_data.coupon_code:
        coupon = await db.coupons.find_one({"code": order_data.coupon_code.upper()}, {"_id": 0})
        if coupon and coupon['active']:
            expiry = datetime.fromisoformat(coupon['expiry_date']) if isinstance(coupon['expiry_date'], str) else coupon['expiry_date']
            if coupon['current_uses'] < coupon['max_uses'] and expiry > datetime.now(timezone.utc):
                discount_applied = coupon['discount_percent']
                coupon_code = coupon['code']
    
    final_price = original_price * (1 - discount_applied / 100)
    
    # Create order
    order = Order(
        user_id=current_user['id'],
        plan_id=plan['id'],
        game_type=plan['game_type'],
        plan_name=plan['name'],
        original_price=original_price,
        discount_applied=discount_applied,
        final_price=final_price,
        coupon_code=coupon_code
    )
    
    doc = order.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.orders.insert_one(doc)
    
    # Update coupon usage
    if coupon_code:
        await db.coupons.update_one(
            {"code": coupon_code},
            {"$inc": {"current_uses": 1}}
        )
    
    return order

@api_router.get("/orders/my")
async def get_my_orders(current_user: dict = Depends(get_current_user)):
    orders = await db.orders.find({"user_id": current_user['id']}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return orders

# PayPal Routes
@api_router.post("/paypal/create-order")
async def create_paypal_order(order_data: PayPalOrderCreate, current_user: dict = Depends(get_current_user)):
    if not paypal_client:
        raise HTTPException(status_code=500, detail="PayPal not configured")
    
    # Get order
    order = await db.orders.find_one({"id": order_data.order_id, "user_id": current_user['id']}, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    # Create PayPal order
    request = OrdersCreateRequest()
    request.prefer('return=representation')
    request.request_body({
        "intent": "CAPTURE",
        "purchase_units": [{
            "reference_id": order['id'],
            "amount": {
                "currency_code": "USD",
                "value": str(round(order['final_price'], 2))
            },
            "description": f"{order['game_type']} - {order['plan_name']}"
        }]
    })
    
    try:
        response = paypal_client.execute(request)
        paypal_order_id = response.result.id
        
        # Update order with PayPal order ID
        await db.orders.update_one(
            {"id": order['id']},
            {"$set": {"paypal_order_id": paypal_order_id}}
        )
        
        return {"paypal_order_id": paypal_order_id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/paypal/capture-order/{paypal_order_id}")
async def capture_paypal_order(paypal_order_id: str, current_user: dict = Depends(get_current_user)):
    if not paypal_client:
        raise HTTPException(status_code=500, detail="PayPal not configured")
    
    request = OrdersCaptureRequest(paypal_order_id)
    
    try:
        response = paypal_client.execute(request)
        
        # Update order status
        await db.orders.update_one(
            {"paypal_order_id": paypal_order_id, "user_id": current_user['id']},
            {"$set": {"payment_status": "completed"}}
        )
        
        return {"status": "completed", "capture_id": response.result.id}
    except Exception as e:
        await db.orders.update_one(
            {"paypal_order_id": paypal_order_id, "user_id": current_user['id']},
            {"$set": {"payment_status": "failed"}}
        )
        raise HTTPException(status_code=500, detail=str(e))

# Tickets Routes
@api_router.post("/tickets")
async def create_ticket(ticket_data: TicketCreate, current_user: dict = Depends(get_current_user)):
    ticket = Ticket(
        user_id=current_user['id'],
        subject=ticket_data.subject,
        message=ticket_data.message
    )
    
    doc = ticket.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.tickets.insert_one(doc)
    
    return ticket

@api_router.get("/tickets/my")
async def get_my_tickets(current_user: dict = Depends(get_current_user)):
    tickets = await db.tickets.find({"user_id": current_user['id']}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return tickets

@api_router.get("/tickets/all")
async def get_all_tickets(current_user: dict = Depends(get_current_user)):
    if not current_user.get('is_admin', False):
        raise HTTPException(status_code=403, detail="Admin only")
    
    tickets = await db.tickets.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return tickets

@api_router.post("/tickets/{ticket_id}/respond")
async def respond_to_ticket(ticket_id: str, response_data: TicketResponse, current_user: dict = Depends(get_current_user)):
    ticket = await db.tickets.find_one({"id": ticket_id}, {"_id": 0})
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    
    # Check if user owns ticket or is admin
    if ticket['user_id'] != current_user['id'] and not current_user.get('is_admin', False):
        raise HTTPException(status_code=403, detail="Not authorized")
    
    response_obj = {
        "message": response_data.message,
        "user_id": current_user['id'],
        "username": current_user['username'],
        "is_admin": current_user.get('is_admin', False),
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.tickets.update_one(
        {"id": ticket_id},
        {"$push": {"responses": response_obj}}
    )
    
    return {"success": True, "response": response_obj}

@api_router.patch("/tickets/{ticket_id}/status")
async def update_ticket_status(ticket_id: str, status: str, current_user: dict = Depends(get_current_user)):
    if not current_user.get('is_admin', False):
        raise HTTPException(status_code=403, detail="Admin only")
    
    await db.tickets.update_one(
        {"id": ticket_id},
        {"$set": {"status": status}}
    )
    
    return {"success": True}

# Admin Routes
@api_router.get("/admin/stats")
async def get_admin_stats(current_user: dict = Depends(get_current_user)):
    if not current_user.get('is_admin', False):
        raise HTTPException(status_code=403, detail="Admin only")
    
    total_users = await db.users.count_documents({})
    total_orders = await db.orders.count_documents({})
    pending_tickets = await db.tickets.count_documents({"status": "open"})
    
    # Calculate total revenue
    orders = await db.orders.find({"payment_status": "completed"}, {"_id": 0, "final_price": 1}).to_list(10000)
    total_revenue = sum([order.get('final_price', 0) for order in orders])
    
    return {
        "total_users": total_users,
        "total_orders": total_orders,
        "total_revenue": total_revenue,
        "pending_tickets": pending_tickets
    }

@api_router.get("/admin/users")
async def get_all_users(current_user: dict = Depends(get_current_user)):
    if not current_user.get('is_admin', False):
        raise HTTPException(status_code=403, detail="Admin only")
    
    users = await db.users.find({}, {"_id": 0, "password_hash": 0}).to_list(10000)
    return users

@api_router.get("/admin/coupons")
async def get_all_coupons(current_user: dict = Depends(get_current_user)):
    if not current_user.get('is_admin', False):
        raise HTTPException(status_code=403, detail="Admin only")
    
    coupons = await db.coupons.find({}, {"_id": 0}).to_list(1000)
    return coupons

class CouponCreate(BaseModel):
    code: str
    discount_percent: int
    expiry_days: int
    max_uses: int = 100

@api_router.post("/admin/coupons")
async def create_coupon(coupon_data: CouponCreate, current_user: dict = Depends(get_current_user)):
    if not current_user.get('is_admin', False):
        raise HTTPException(status_code=403, detail="Admin only")
    
    coupon = Coupon(
        code=coupon_data.code.upper(),
        discount_percent=coupon_data.discount_percent,
        expiry_date=datetime.now(timezone.utc) + timedelta(days=coupon_data.expiry_days),
        max_uses=coupon_data.max_uses
    )
    
    doc = coupon.model_dump()
    doc['expiry_date'] = doc['expiry_date'].isoformat()
    await db.coupons.insert_one(doc)
    
    return coupon

class CouponUpdate(BaseModel):
    active: bool

@api_router.patch("/admin/coupons/{coupon_id}")
async def update_coupon(coupon_id: str, coupon_update: CouponUpdate, current_user: dict = Depends(get_current_user)):
    if not current_user.get('is_admin', False):
        raise HTTPException(status_code=403, detail="Admin only")
    
    await db.coupons.update_one(
        {"id": coupon_id},
        {"$set": {"active": coupon_update.active}}
    )
    
    return {"success": True}

# Server Management Routes
class GameServer(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    order_id: str
    game_type: str
    plan_name: str
    server_ip: str = "192.168.1.100"
    server_port: int = 27015
    ftp_host: str = "ftp.gamehost.ro"
    ftp_username: str
    ftp_password: str
    status: str = "running"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    expires_at: datetime
    auto_renew: bool = True

@api_router.get("/servers/my")
async def get_my_servers(current_user: dict = Depends(get_current_user)):
    servers = await db.servers.find({"user_id": current_user['id']}, {"_id": 0}).to_list(1000)
    return servers

@api_router.get("/servers/{server_id}")
async def get_server(server_id: str, current_user: dict = Depends(get_current_user)):
    server = await db.servers.find_one({"id": server_id, "user_id": current_user['id']}, {"_id": 0})
    if not server:
        raise HTTPException(status_code=404, detail="Server not found")
    return server

class ServerAction(BaseModel):
    action: str

@api_router.post("/servers/{server_id}/action")
async def perform_server_action(server_id: str, action: ServerAction, current_user: dict = Depends(get_current_user)):
    server = await db.servers.find_one({"id": server_id, "user_id": current_user['id']}, {"_id": 0})
    if not server:
        raise HTTPException(status_code=404, detail="Server not found")
    
    new_status = "running" if action.action == "start" else "stopped" if action.action == "stop" else server['status']
    
    await db.servers.update_one(
        {"id": server_id},
        {"$set": {"status": new_status}}
    )
    
    return {"success": True, "status": new_status}

@api_router.get("/servers/{server_id}/stats")
async def get_server_stats(server_id: str, current_user: dict = Depends(get_current_user)):
    server = await db.servers.find_one({"id": server_id, "user_id": current_user['id']}, {"_id": 0})
    if not server:
        raise HTTPException(status_code=404, detail="Server not found")
    
    # Mock stats - in production would query actual server
    import random
    return {
        "cpu_usage": random.randint(10, 80),
        "ram_usage": random.randint(30, 90),
        "disk_usage": random.randint(20, 70),
        "uptime": random.randint(3600, 86400),
        "players_online": random.randint(0, 20),
        "players_max": 32
    }

# Notifications Routes
class Notification(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    title: str
    message: str
    type: str = "info"
    read: bool = False
    link: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

@api_router.get("/notifications/my")
async def get_my_notifications(current_user: dict = Depends(get_current_user)):
    notifications = await db.notifications.find({"user_id": current_user['id']}, {"_id": 0}).sort("created_at", -1).limit(50).to_list(50)
    return notifications

@api_router.patch("/notifications/{notif_id}/read")
async def mark_notification_read(notif_id: str, current_user: dict = Depends(get_current_user)):
    await db.notifications.update_one(
        {"id": notif_id, "user_id": current_user['id']},
        {"$set": {"read": True}}
    )
    return {"success": True}

# Wallet Routes  
class WalletTopUp(BaseModel):
    amount: float

@api_router.post("/wallet/topup")
async def topup_wallet(topup: WalletTopUp, current_user: dict = Depends(get_current_user)):
    # In production, integrate with payment gateway
    new_balance = current_user.get('wallet_balance', 0) + topup.amount
    
    await db.users.update_one(
        {"id": current_user['id']},
        {"$set": {"wallet_balance": new_balance}}
    )
    
    # Create transaction record
    transaction = {
        "id": str(uuid.uuid4()),
        "user_id": current_user['id'],
        "amount": topup.amount,
        "type": "credit",
        "description": "Wallet top-up",
        "balance_after": new_balance,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.wallet_transactions.insert_one(transaction)
    
    return {"success": True, "new_balance": new_balance}

@api_router.get("/wallet/transactions")
async def get_wallet_transactions(current_user: dict = Depends(get_current_user)):
    transactions = await db.wallet_transactions.find({"user_id": current_user['id']}, {"_id": 0}).sort("created_at", -1).to_list(100)
    return transactions

# Affiliate Routes
@api_router.get("/affiliate/stats")
async def get_affiliate_stats(current_user: dict = Depends(get_current_user)):
    referrals = await db.users.count_documents({"referred_by": current_user['referral_code']})
    earnings = await db.affiliate_earnings.find({"referrer_id": current_user['id']}, {"_id": 0}).to_list(1000)
    total_earned = sum([e.get('commission', 0) for e in earnings])
    
    return {
        "referral_code": current_user.get('referral_code', ''),
        "total_referrals": referrals,
        "total_earned": total_earned,
        "earnings": earnings
    }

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

# Initialize default data
@app.on_event("startup")
async def startup_event():
    # Create default plans if none exist
    plans_count = await db.plans.count_documents({})
    if plans_count == 0:
        default_plans = [
            # CS 1.6 Plans
            {
                "id": str(uuid.uuid4()),
                "game_type": "CS1.6",
                "name": "Starter",
                "price": 9.99,
                "features": ["10 sloturi", "SSD Storage", "DDoS Protection", "24/7 Support"]
            },
            {
                "id": str(uuid.uuid4()),
                "game_type": "CS1.6",
                "name": "Professional",
                "price": 19.99,
                "features": ["20 sloturi", "SSD Storage", "DDoS Protection", "24/7 Support", "Custom Plugins"]
            },
            {
                "id": str(uuid.uuid4()),
                "game_type": "CS1.6",
                "name": "Premium",
                "price": 29.99,
                "features": ["32 sloturi", "NVMe Storage", "DDoS Protection", "Priority Support", "Custom Plugins", "Fast Delivery"]
            },
            # CS2 Plans
            {
                "id": str(uuid.uuid4()),
                "game_type": "CS2",
                "name": "Starter",
                "price": 14.99,
                "features": ["10 sloturi", "SSD Storage", "DDoS Protection", "24/7 Support"]
            },
            {
                "id": str(uuid.uuid4()),
                "game_type": "CS2",
                "name": "Professional",
                "price": 24.99,
                "features": ["20 sloturi", "SSD Storage", "DDoS Protection", "24/7 Support", "Custom Maps"]
            },
            {
                "id": str(uuid.uuid4()),
                "game_type": "CS2",
                "name": "Premium",
                "price": 39.99,
                "features": ["32 sloturi", "NVMe Storage", "DDoS Protection", "Priority Support", "Custom Maps", "Fast Delivery"]
            },
            # FiveM Plans
            {
                "id": str(uuid.uuid4()),
                "game_type": "FIVEM",
                "name": "Starter",
                "price": 19.99,
                "features": ["32 sloturi", "SSD Storage", "DDoS Protection", "24/7 Support"]
            },
            {
                "id": str(uuid.uuid4()),
                "game_type": "FIVEM",
                "name": "Professional",
                "price": 34.99,
                "features": ["64 sloturi", "SSD Storage", "DDoS Protection", "24/7 Support", "Custom Scripts"]
            },
            {
                "id": str(uuid.uuid4()),
                "game_type": "FIVEM",
                "name": "Premium",
                "price": 49.99,
                "features": ["128 sloturi", "NVMe Storage", "DDoS Protection", "Priority Support", "Custom Scripts", "Fast Delivery"]
            }
        ]
        await db.plans.insert_many(default_plans)
        logger.info("Default plans created")
    
    # Create default coupons
    coupons_count = await db.coupons.count_documents({})
    if coupons_count == 0:
        default_coupons = [
            {
                "id": str(uuid.uuid4()),
                "code": "WELCOME20",
                "discount_percent": 20,
                "expiry_date": (datetime.now(timezone.utc) + timedelta(days=30)).isoformat(),
                "active": True,
                "max_uses": 100,
                "current_uses": 0
            },
            {
                "id": str(uuid.uuid4()),
                "code": "GAMING50",
                "discount_percent": 50,
                "expiry_date": (datetime.now(timezone.utc) + timedelta(days=7)).isoformat(),
                "active": True,
                "max_uses": 50,
                "current_uses": 0
            }
        ]
        await db.coupons.insert_many(default_coupons)
        logger.info("Default coupons created")
