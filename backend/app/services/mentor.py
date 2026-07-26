import logging
import uuid
from datetime import datetime
from typing import List, Optional

from app.database import is_supabase_configured, get_supabase, memory_db
from app.schemas.mentor import (
    MentorChatRequest,
    MentorChatResponse,
    ChatMessage,
)
from app.orchestrators.llm_orchestrator import llm_orchestrator

logger = logging.getLogger(__name__)

TEMPLATE_RESPONSES = [
    "Great question! Let me help you break this down step by step.",
    "This topic is best understood by practicing a few problems. Would you like me to suggest some?",
    "Many students find this area challenging. The key is to focus on the fundamentals first.",
    "I'd recommend revising the core concepts before attempting advanced problems in this area.",
    "Let me provide you with a structured approach to tackle this topic effectively.",
    "That's an excellent area to focus on. Here's what I suggest...",
    "I see you're putting in consistent effort! Let's make sure you're studying efficiently.",
    "Based on your progress, I recommend focusing on your weak areas first.",
]


async def chat(
    user_id: str,
    user_name: str,
    message: str,
    conversation_id: Optional[str] = None,
) -> MentorChatResponse:
    try:
        conv_id = conversation_id or str(uuid.uuid4())

        chat_history = []
        if is_supabase_configured():
            try:
                from app.database import use_memory_for_user
                if not use_memory_for_user(user_id):
                    supabase = get_supabase()
                    result = supabase.table("mentor_chats").select("*").eq("conversation_id", conv_id).order("created_at").execute()
                    if result.data:
                        chat_history = [
                            ChatMessage(role=msg["role"], content=msg["content"])
                            for msg in result.data
                        ]
                else:
                    for msg in memory_db.mentor_chats:
                        if msg["conversation_id"] == conv_id:
                            chat_history.append(ChatMessage(role=msg["role"], content=msg["content"]))
            except Exception as db_err:
                logger.warning(f"Supabase mentor_chats fetch failed, using memory: {db_err}")
                for msg in memory_db.mentor_chats:
                    if msg["conversation_id"] == conv_id:
                        chat_history.append(ChatMessage(role=msg["role"], content=msg["content"]))
        else:
            for msg in memory_db.mentor_chats:
                if msg["conversation_id"] == conv_id:
                    chat_history.append(ChatMessage(role=msg["role"], content=msg["content"]))

        try:
            reply = await llm_orchestrator.chat_with_mentor(
                student_name=user_name,
                student_id=user_id,
                message=message,
                chat_history=[m.model_dump() for m in chat_history],
            )
        except Exception as e:
            logger.warning(f"LLM mentor chat failed, using template: {e}")
            import random
            reply = random.choice(TEMPLATE_RESPONSES)

        now = datetime.utcnow().isoformat()
        chat_records = [
            {"conversation_id": conv_id, "role": "user", "content": message, "created_at": now},
            {"conversation_id": conv_id, "role": "assistant", "content": reply, "created_at": now},
        ]
        saved_to_db = False
        if is_supabase_configured():
            from app.database import use_memory_for_user
            if not use_memory_for_user(user_id):
                try:
                    supabase = get_supabase()
                    supabase.table("mentor_chats").insert(chat_records).execute()
                    saved_to_db = True
                except Exception as db_err:
                    logger.warning(f"Supabase mentor_chats insert failed, using memory: {db_err}")
        if not saved_to_db:
            memory_db.mentor_chats.extend(chat_records)

        return MentorChatResponse(reply=reply, conversation_id=conv_id)

    except Exception as e:
        logger.exception(f"Failed to process mentor chat for user {user_id}")
        raise


async def chat_with_mentor(user_id: str, data: MentorChatRequest) -> MentorChatResponse:
    return await chat(
        user_id=user_id,
        user_name="",
        message=data.message,
        conversation_id=data.conversation_id,
    )
