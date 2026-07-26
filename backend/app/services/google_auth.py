import logging
import uuid
from datetime import datetime
from typing import Optional

from app.config import settings
from app.database import is_supabase_configured, get_supabase, memory_db
from app.schemas.auth import UserOut
from app.services.auth import generate_token

logger = logging.getLogger(__name__)


def verify_google_token(id_token: str) -> Optional[dict]:
    try:
        from google.oauth2 import id_token as google_id_token
        from google.auth.transport import requests as google_requests

        if not settings.GOOGLE_CLIENT_ID:
            logger.warning("GOOGLE_CLIENT_ID not configured")
            return None

        info = google_id_token.verify_oauth2_token(
            id_token,
            google_requests.Request(),
            settings.GOOGLE_CLIENT_ID,
        )
        if info.get("iss") not in ["accounts.google.com", "https://accounts.google.com"]:
            raise ValueError("Wrong issuer")
        return info
    except Exception as e:
        logger.warning(f"Google token verification failed: {e}")
        return None


async def google_login(id_token: str) -> Optional[dict]:
    info = verify_google_token(id_token)
    if not info:
        return None

    email = info.get("email", "")
    name = info.get("name", email.split("@")[0] if email else "User")
    google_id = info.get("sub", "")

    existing_user = None
    if is_supabase_configured():
        supabase = get_supabase()
        if supabase:
            try:
                result = supabase.table("users").select("*").eq("email", email).execute()
                if result.data:
                    existing_user = result.data[0]
            except Exception:
                pass

    if not existing_user:
        for uid, stored_user in memory_db.users.items():
            if stored_user.get("email") == email:
                existing_user = {**stored_user, "id": uid}
                break

    if existing_user:
        user_id = existing_user["id"]
    else:
        user_id = str(uuid.uuid4())
        now = datetime.utcnow().isoformat()
        user_data = {
            "id": user_id,
            "name": name,
            "email": email,
            "password_hash": f"google_{google_id}",
            "onboarding_complete": False,
            "streak_count": 0,
            "created_at": now,
        }
        if is_supabase_configured():
            supabase = get_supabase()
            if supabase:
                try:
                    result = supabase.table("users").insert({
                        "name": name,
                        "email": email,
                        "password_hash": f"google_{google_id}",
                    }).execute()
                    if result.data:
                        user_data["id"] = result.data[0]["id"]
                        user_data["onboarding_complete"] = result.data[0].get("onboarding_complete", False)
                except Exception as e:
                    logger.warning(f"Failed to create user in Supabase: {e}")
        memory_db.users[user_id] = user_data

    user = UserOut(
        id=user_id,
        name=existing_user["name"] if existing_user else name,
        email=email,
        onboarding_complete=existing_user.get("onboarding_complete", False) if existing_user else False,
        streak_count=existing_user.get("streak_count", 0) if existing_user else 0,
        created_at=existing_user.get("created_at", datetime.utcnow().isoformat()) if existing_user else datetime.utcnow().isoformat(),
    )

    token = generate_token(user.id)
    return {"access_token": token, "user": user}
