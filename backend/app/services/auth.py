import uuid
import hashlib
import secrets
import logging
from datetime import datetime, timedelta
from typing import Optional

import jwt

from app.config import settings
from app.database import is_supabase_configured, memory_db, get_supabase
from app.schemas.auth import UserOut

logger = logging.getLogger(__name__)


def hash_password(password: str) -> str:
    salt = secrets.token_hex(16)
    pwd_hash = hashlib.sha256((salt + password).encode()).hexdigest()
    return f"{salt}${pwd_hash}"


def verify_password(plain: str, hashed: str) -> bool:
    try:
        salt, pwd_hash = hashed.split("$")
        return hashlib.sha256((salt + plain).encode()).hexdigest() == pwd_hash
    except ValueError:
        return False


def generate_token(user_id: str) -> str:
    payload = {
        "sub": user_id,
        "exp": datetime.utcnow() + timedelta(hours=settings.JWT_EXPIRATION_HOURS),
    }
    return jwt.encode(payload, settings.JWT_SECRET, algorithm=settings.JWT_ALGORITHM)


def decode_token(token: str):
    try:
        return jwt.decode(token, settings.JWT_SECRET, algorithms=[settings.JWT_ALGORITHM])
    except Exception:
        return None


async def create_user(name: str, email: str, password: str) -> UserOut:
    hashed = hash_password(password)
    if is_supabase_configured():
        supabase = get_supabase()
        if supabase:
            try:
                result = supabase.table("users").insert({
                    "name": name,
                    "email": email,
                    "password_hash": hashed,
                }).execute()
                data = result.data[0]
                return UserOut(**data)
            except Exception:
                logger.warning("Supabase users table is unavailable; using local auth storage.")
    user_id = str(uuid.uuid4())
    now = datetime.utcnow().isoformat()
    memory_db.users[user_id] = {
        "id": user_id,
        "name": name,
        "email": email,
        "password_hash": hashed,
        "onboarding_complete": False,
        "streak_count": 0,
        "created_at": now,
    }
    return UserOut(
        id=user_id,
        name=name,
        email=email,
        created_at=now,
    )


def get_user_by_email(email: str) -> Optional[UserOut]:
    if is_supabase_configured():
        supabase = get_supabase()
        if supabase:
            try:
                result = supabase.table("users").select("*").eq("email", email).execute()
                if result.data:
                    return UserOut(**result.data[0])
            except Exception:
                logger.warning("Supabase users table is unavailable; checking local auth storage.")
    for user in memory_db.users.values():
        if user["email"] == email:
            return UserOut(**{k: v for k, v in user.items() if k != "password_hash"})
    return None


def get_user_by_id(user_id: str) -> Optional[UserOut]:
    if is_supabase_configured():
        supabase = get_supabase()
        if supabase:
            try:
                result = supabase.table("users").select("*").eq("id", user_id).execute()
                if result.data:
                    return UserOut(**result.data[0])
            except Exception:
                logger.warning("Supabase users table is unavailable; checking local auth storage.")
    user = memory_db.users.get(user_id)
    if user:
        return UserOut(**{k: v for k, v in user.items() if k != "password_hash"})
    return None


async def authenticate_user(email: str, password: str) -> Optional[UserOut]:
    if is_supabase_configured():
        supabase = get_supabase()
        if supabase:
            try:
                result = supabase.table("users").select("*").eq("email", email).execute()
                if not result.data:
                    return None
                user_data = result.data[0]
                if not verify_password(password, user_data.get("password_hash", "")):
                    return None
                return UserOut(**{k: v for k, v in user_data.items() if k != "password_hash"})
            except Exception:
                logger.warning("Supabase users table is unavailable; checking local auth storage.")
    for user in memory_db.users.values():
        if user["email"] == email:
            if verify_password(password, user["password_hash"]):
                return UserOut(**{k: v for k, v in user.items() if k != "password_hash"})
                return None
    return None
