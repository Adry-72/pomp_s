import time
import json
import logging
import httpx
from fastapi import APIRouter
from config import INSTAGRAM_ACCESS_TOKEN, INSTAGRAM_USER_ID, INSTAGRAM_TOKEN_FILE

router = APIRouter(prefix="/instagram")
logger = logging.getLogger(__name__)

_cache: dict = {"data": [], "ts": 0.0}
_CACHE_TTL = 1800  # 30 minuti
_REFRESH_INTERVAL = 50 * 24 * 3600  # 50 giorni (token scade a 60)

_IG_BASE = "https://graph.instagram.com"
_FIELDS = "id,caption,media_type,media_url,thumbnail_url,permalink,timestamp"

# Stato del token in memoria — caricato da file al primo avvio, poi aggiornato via auto-refresh
_state: dict = {"token": INSTAGRAM_ACCESS_TOKEN, "refreshed_at": 0.0}


def _load_persisted_token() -> None:
    if INSTAGRAM_TOKEN_FILE.exists():
        try:
            data = json.loads(INSTAGRAM_TOKEN_FILE.read_text(encoding="utf-8"))
            if data.get("token"):
                _state["token"] = data["token"]
            _state["refreshed_at"] = float(data.get("refreshed_at", 0.0))
        except Exception:
            pass


def _persist_token(token: str, refreshed_at: float) -> None:
    try:
        INSTAGRAM_TOKEN_FILE.write_text(
            json.dumps({"token": token, "refreshed_at": refreshed_at}),
            encoding="utf-8",
        )
    except Exception:
        logger.warning("Impossibile salvare il token Instagram nel file", exc_info=True)


_load_persisted_token()


def _image_url(post: dict) -> str:
    if post.get("media_type") == "VIDEO":
        return post.get("thumbnail_url", "")
    return post.get("media_url", "")


async def _maybe_refresh_token() -> None:
    """Auto-rinnova il token se sono passati più di 50 giorni dall'ultimo refresh."""
    now = time.time()
    if not _state["token"] or (now - _state["refreshed_at"]) < _REFRESH_INTERVAL:
        return
    try:
        async with httpx.AsyncClient(timeout=10) as client:
            res = await client.get(
                f"{_IG_BASE}/refresh_access_token",
                params={"grant_type": "ig_refresh_token", "access_token": _state["token"]},
            )
            res.raise_for_status()
            new_token = res.json().get("access_token")
            if new_token:
                _state["token"] = new_token
                _state["refreshed_at"] = now
                _persist_token(new_token, now)
                logger.info("Token Instagram rinnovato automaticamente")
    except Exception:
        logger.warning("Auto-refresh del token Instagram fallito", exc_info=True)


@router.get("/feed")
async def get_feed(limit: int = 12):
    global _cache
    await _maybe_refresh_token()
    now = time.time()

    if _cache["data"] and (now - _cache["ts"]) < _CACHE_TTL:
        return _cache["data"]

    if not _state["token"]:
        return []

    try:
        async with httpx.AsyncClient(timeout=10) as client:
            res = await client.get(
                f"{_IG_BASE}/{INSTAGRAM_USER_ID}/media",
                params={
                    "fields": _FIELDS,
                    "limit": limit,
                    "access_token": _state["token"],
                },
            )
            res.raise_for_status()
            raw = res.json().get("data", [])
    except Exception:
        return _cache["data"]

    posts = [
        {
            "id": p["id"],
            "caption": (p.get("caption") or "")[:200],
            "media_type": p.get("media_type", "IMAGE"),
            "media_url": _image_url(p),
            "permalink": p.get("permalink", ""),
            "timestamp": p.get("timestamp", ""),
        }
        for p in raw
        if _image_url(p)
    ]

    _cache = {"data": posts, "ts": now}
    return posts


@router.get("/refresh-token")
async def refresh_token():
    """Chiama questo endpoint per rinnovare manualmente il token prima della scadenza (60 giorni)."""
    if not _state["token"]:
        return {"error": "Nessun token configurato nel file .env"}
    try:
        async with httpx.AsyncClient(timeout=10) as client:
            res = await client.get(
                f"{_IG_BASE}/refresh_access_token",
                params={
                    "grant_type": "ig_refresh_token",
                    "access_token": _state["token"],
                },
            )
            res.raise_for_status()
            data = res.json()
            new_token = data.get("access_token")
            if new_token:
                _state["token"] = new_token
                _state["refreshed_at"] = time.time()
                _persist_token(new_token, _state["refreshed_at"])
            return {
                "new_token": new_token,
                "expires_in_days": data.get("expires_in", 0) // 86400,
                "note": "Token aggiornato e salvato in instagram_token.json. Aggiorna anche INSTAGRAM_ACCESS_TOKEN nel file .env come backup.",
            }
    except Exception as e:
        return {"error": str(e)}
