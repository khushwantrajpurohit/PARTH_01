import logging
from typing import Optional

logger = logging.getLogger(__name__)

FALLBACK_RESPONSE = (
    "I apologize, but I'm currently unable to process your request "
    "due to a temporary issue with my language models. "
    "Please try again in a few moments."
)

FALLBACK_STRUCTURED = {"error": "Service unavailable", "fallback": True}


class ModelRouter:
    """Routes LLM requests to Ollama (local), with Mistral/Grok as cloud fallbacks."""

    def __init__(self):
        self.ollama = self._init_ollama()
        self.mistral = self._init_mistral()
        self.grok = self._init_grok()

    def _init_ollama(self):
        try:
            from langchain_ollama import ChatOllama
            from app.config import settings
            logger.info(f"Using Ollama ({settings.OLLAMA_MODEL}) at {settings.OLLAMA_BASE_URL}")
            return ChatOllama(
                base_url=settings.OLLAMA_BASE_URL,
                model=settings.OLLAMA_MODEL,
                temperature=0.3,
            )
        except ImportError:
            logger.warning("langchain-ollama not installed, trying OpenAI-compatible endpoint")
        try:
            from langchain_openai import ChatOpenAI
            from app.config import settings
            logger.info(f"Using Ollama via OpenAI-compatible API ({settings.OLLAMA_MODEL})")
            return ChatOpenAI(
                api_key="ollama",
                base_url=f"{settings.OLLAMA_BASE_URL}/v1",
                model=settings.OLLAMA_MODEL,
                temperature=0.3,
            )
        except ImportError:
            logger.warning("langchain_openai not installed, Ollama unavailable")
        except Exception as e:
            logger.warning(f"Ollama init via OpenAI API failed: {e}")
        return None

    def _init_mistral(self):
        try:
            from langchain_mistralai import ChatMistralAI
            from app.config import settings

            if not settings.MISTRAL_API_KEY or "your-" in settings.MISTRAL_API_KEY:
                return None
            return ChatMistralAI(
                api_key=settings.MISTRAL_API_KEY,
                model="mistral-large-latest",
                temperature=0.3,
            )
        except ImportError:
            return None
        except Exception as e:
            logger.warning(f"Failed to initialize Mistral: {e}")
            return None

    def _init_grok(self):
        try:
            from langchain_openai import ChatOpenAI
            from app.config import settings

            if not settings.GROK_API_KEY:
                logger.warning("GROK_API_KEY not set, Grok unavailable")
                return None
            return ChatOpenAI(
                api_key=settings.GROK_API_KEY,
                base_url=settings.GROK_API_BASE,
                model="grok-beta",
                temperature=0.7,
            )
        except ImportError:
            logger.warning("langchain_openai not installed, Grok unavailable")
            return None
        except Exception as e:
            logger.error(f"Failed to initialize Grok: {e}")
            return None

    def route(self, task_type: str, prompt: str, structured_output: bool = False) -> str:
        # Always try Ollama first (local, free)
        result = self._call_ollama(prompt)
        if result is not None:
            return result

        if task_type == "structured":
            result = self._call_mistral(prompt)
            if result is not None:
                return result
            logger.info("Mistral failed, falling back to Grok for structured task")
            result = self._call_grok(prompt)
            if result is not None:
                return result
        else:
            result = self._call_grok(prompt)
            if result is not None:
                return result
            logger.info("Grok failed, falling back to Mistral for conversational task")
            result = self._call_mistral(prompt)
            if result is not None:
                return result

        logger.error("All models failed, returning fallback response")
        return FALLBACK_RESPONSE

    def generate_structured(self, prompt: str, output_schema: dict) -> dict:
        if self.ollama is not None:
            try:
                response = self.ollama.invoke(prompt)
                return self._parse_json(response.content)
            except Exception as e:
                logger.error(f"Ollama structured generation failed: {e}")

        if self.mistral is not None:
            try:
                response = self.mistral.invoke(prompt)
                return self._parse_json(response.content)
            except Exception as e:
                logger.error(f"Mistral structured generation failed: {e}")

        if self.grok is not None:
            try:
                response = self.grok.invoke(prompt)
                return self._parse_json(response.content)
            except Exception as e:
                logger.error(f"Grok fallback structured generation failed: {e}")

        return FALLBACK_STRUCTURED

    def generate_chat(self, messages: list) -> str:
        if self.ollama is not None:
            try:
                response = self.ollama.invoke(messages)
                return response.content
            except Exception as e:
                logger.error(f"Ollama chat generation failed: {e}")

        if self.grok is not None:
            try:
                response = self.grok.invoke(messages)
                return response.content
            except Exception as e:
                logger.error(f"Grok chat generation failed: {e}")

        if self.mistral is not None:
            try:
                mistral_messages = self._convert_to_mistral_messages(messages)
                response = self.mistral.invoke(mistral_messages)
                return response.content
            except Exception as e:
                logger.error(f"Mistral fallback chat generation failed: {e}")

        return FALLBACK_RESPONSE

    def _call_ollama(self, prompt: str) -> Optional[str]:
        if self.ollama is None:
            return None
        try:
            response = self.ollama.invoke(prompt)
            return response.content
        except Exception as e:
            logger.error(f"Ollama call failed: {e}")
            return None

    def _call_mistral(self, prompt: str) -> Optional[str]:
        if self.mistral is None:
            return None
        try:
            response = self.mistral.invoke(prompt)
            return response.content
        except Exception as e:
            logger.error(f"Mistral call failed: {e}")
            return None

    def _call_grok(self, prompt: str) -> Optional[str]:
        if self.grok is None:
            return None
        try:
            response = self.grok.invoke(prompt)
            return response.content
        except Exception as e:
            logger.error(f"Grok call failed: {e}")
            return None

    def _parse_json(self, text: str) -> dict:
        import re
        import json

        try:
            return json.loads(text)
        except json.JSONDecodeError:
            pass

        match = re.search(r"```(?:json)?\s*([\s\S]*?)```", text)
        if match:
            try:
                return json.loads(match.group(1).strip())
            except json.JSONDecodeError:
                pass

        match = re.search(r"\{[\s\S]*\}", text)
        if match:
            try:
                return json.loads(match.group(0))
            except json.JSONDecodeError:
                pass

        logger.warning("Could not parse structured output as JSON")
        return FALLBACK_STRUCTURED

    def _convert_to_mistral_messages(self, messages: list) -> list:
        """Convert generic message format to Mistral-compatible format."""
        converted = []
        for msg in messages:
            if isinstance(msg, dict):
                converted.append(msg)
            elif hasattr(msg, "role") and hasattr(msg, "content"):
                converted.append({"role": msg.role, "content": msg.content})
            else:
                converted.append({"role": "user", "content": str(msg)})
        return converted
