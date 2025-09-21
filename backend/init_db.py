#!/usr/bin/env python3
"""Initialize the database with a default admin user"""

import asyncio
import os
from motor.motor_asyncio import AsyncIOMotorClient
from passlib.context import CryptContext
from datetime import datetime, timezone
import uuid

# MongoDB connection
mongo_url = os.environ.get('MONGO_URL', 'mongodb://localhost:27017')
db_name = os.environ.get('DB_NAME', 'test_database')

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

async def init_database():
    print("Initializing FiveM Panel Database...")
    
    client = AsyncIOMotorClient(mongo_url)
    db = client[db_name]
    
    # Check if admin user already exists
    existing_admin = await db.admin_users.find_one({"username": "admin"})
    if existing_admin:
        print("Admin user already exists!")
        return
    
    # Create default admin user
    admin_user = {
        "id": str(uuid.uuid4()),
        "username": "admin", 
        "password_hash": pwd_context.hash("admin123"),
        "created_at": datetime.now(timezone.utc)
    }
    
    await db.admin_users.insert_one(admin_user)
    print("✅ Created default admin user:")
    print("   Username: admin")
    print("   Password: admin123")
    
    # Create indexes
    await db.admin_users.create_index("username", unique=True)
    await db.players.create_index("steam_id", unique=True)
    await db.server_stats.create_index("timestamp")
    print("✅ Created database indexes")
    
    client.close()
    print("Database initialization complete!")

if __name__ == "__main__":
    asyncio.run(init_database())