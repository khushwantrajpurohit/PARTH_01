import json
from typing import Optional, Any
from app.config import settings

try:
    import redis.asyncio as aioredis

    _redis: Optional[aioredis.Redis] = None

    def get_redis() -> aioredis.Redis:
        global _redis
        if _redis is None:
            _redis = aioredis.from_url(settings.REDIS_URL, decode_responses=True)
        return _redis

except ImportError:
    get_redis = lambda: None


class MemoryCache:
    _store: dict = {}

    @classmethod
    async def get(cls, key: str) -> Optional[str]:
        return cls._store.get(key)

    @classmethod
    async def set(cls, key: str, value: str, ex: int = 300) -> None:
        cls._store[key] = value

    @classmethod
    async def delete(cls, key: str) -> None:
        cls._store.pop(key, None)

    @classmethod
    async def exists(cls, key: str) -> bool:
        return key in cls._store


async def cache_get(key: str) -> Optional[str]:
    r = get_redis()
    if r:
        return await r.get(key)
    return await MemoryCache.get(key)


async def cache_set(key: str, value: str, ex: int = 300) -> None:
    r = get_redis()
    if r:
        await r.set(key, value, ex=ex)
    else:
        await MemoryCache.set(key, value, ex=ex)


async def cache_delete(key: str) -> None:
    r = get_redis()
    if r:
        await r.delete(key)
    else:
        await MemoryCache.delete(key)


async def cache_get_or_set(key: str, factory, ex: int = 300) -> Any:
    cached = await cache_get(key)
    if cached:
        return json.loads(cached)
    value = await factory()
    await cache_set(key, json.dumps(value, default=str), ex=ex)
    return value
