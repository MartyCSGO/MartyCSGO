from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Dict, Any
from datetime import datetime, timezone
import uuid

# Base Models
class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    username: str
    email: EmailStr
    password_hash: str
    is_admin: bool = False
    wallet_balance: float = 0.0
    referral_code: str = Field(default_factory=lambda: str(uuid.uuid4())[:8].upper())
    referred_by: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserRegister(BaseModel):
    username: str
    email: EmailStr
    password: str
    referral_code: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: str
    username: str
    email: str
    is_admin: bool
    wallet_balance: float
    referral_code: str

# Server Models
class GameServer(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    order_id: str
    game_type: str
    plan_name: str
    server_ip: str
    server_port: int
    ftp_host: str
    ftp_username: str
    ftp_password: str
    status: str = "running"  # running, stopped, suspended
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    expires_at: datetime
    auto_renew: bool = True

class ServerAction(BaseModel):
    action: str  # start, stop, restart

class ServerStats(BaseModel):
    cpu_usage: float
    ram_usage: float
    disk_usage: float
    uptime: int
    players_online: int
    players_max: int

# Hosting Plans
class HostingPlan(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    game_type: str
    name: str
    price: float
    features: List[str]
    discount_percent: int = 0

# Orders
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
    payment_method: str = "paypal"  # paypal, wallet
    payment_status: str = "pending"
    paypal_order_id: Optional[str] = None
    invoice_number: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class OrderCreate(BaseModel):
    plan_id: str
    coupon_code: Optional[str] = None
    payment_method: str = "paypal"

# Coupons
class Coupon(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    code: str
    discount_percent: int
    expiry_date: datetime
    active: bool = True
    max_uses: int = 100
    current_uses: int = 0

class CouponCreate(BaseModel):
    code: str
    discount_percent: int
    expiry_days: int
    max_uses: int = 100

class CouponValidate(BaseModel):
    code: str

# Tickets
class Ticket(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    subject: str
    message: str
    status: str = "open"
    priority: str = "normal"  # low, normal, high, urgent
    responses: List[dict] = Field(default_factory=list)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class TicketCreate(BaseModel):
    subject: str
    message: str
    priority: str = "normal"

class TicketResponse(BaseModel):
    message: str

class TicketUpdate(BaseModel):
    status: Optional[str] = None
    priority: Optional[str] = None

# Notifications
class Notification(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    title: str
    message: str
    type: str  # info, success, warning, error
    read: bool = False
    link: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class NotificationCreate(BaseModel):
    user_id: str
    title: str
    message: str
    type: str = "info"
    link: Optional[str] = None

# Invoices
class Invoice(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    invoice_number: str
    user_id: str
    order_id: str
    amount: float
    status: str = "paid"  # paid, pending, cancelled
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# Wallet
class WalletTransaction(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    amount: float
    type: str  # credit, debit
    description: str
    balance_after: float
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class WalletTopUp(BaseModel):
    amount: float

# Affiliate
class AffiliateEarning(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    referrer_id: str
    referee_id: str
    order_id: str
    commission: float
    status: str = "pending"  # pending, paid
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# Admin Stats
class AdminStats(BaseModel):
    total_users: int
    total_orders: int
    total_revenue: float
    active_servers: int
    pending_tickets: int
    recent_orders: List[Dict[str, Any]]
    revenue_chart: List[Dict[str, Any]]

# PayPal
class PayPalOrderCreate(BaseModel):
    order_id: str
