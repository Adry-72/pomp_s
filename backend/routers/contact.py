import json
import smtplib
import logging
import threading
from email.message import EmailMessage
from pathlib import Path
from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, Request, BackgroundTasks
from pydantic import BaseModel, field_validator
from limiter import limiter
from config import SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, NOTIFY_EMAIL

router = APIRouter()
logger = logging.getLogger(__name__)

_FILE = Path(__file__).parent.parent / "contacts.json"
_file_lock = threading.Lock()


class ContactRequest(BaseModel):
    name: str
    contact: str
    message: str

    @field_validator("name", "contact", "message", mode="before")
    @classmethod
    def strip_and_validate(cls, v: object, info) -> str:
        if not isinstance(v, str):
            raise ValueError("Stringa richiesta")
        v = v.strip()
        limits = {"name": 100, "contact": 200, "message": 2000}
        max_len = limits.get(info.field_name, 2000)
        if not v:
            raise ValueError("Il campo non può essere vuoto")
        if len(v) > max_len:
            raise ValueError(f"Massimo {max_len} caratteri consentiti")
        return v


def _send_email_notification(name: str, contact: str, message: str) -> None:
    if not SMTP_USER or not SMTP_PASSWORD:
        return
    try:
        msg = EmailMessage()
        msg["Subject"] = f"Nuovo preventivo da {name}"
        msg["From"] = SMTP_USER
        msg["To"] = NOTIFY_EMAIL
        msg.set_content(
            f"Hai ricevuto una nuova richiesta di preventivo:\n\n"
            f"Nome: {name}\n"
            f"Contatto: {contact}\n\n"
            f"Messaggio:\n{message}"
        )
        with smtplib.SMTP(SMTP_HOST, SMTP_PORT, timeout=10) as s:
            s.starttls()
            s.login(SMTP_USER, SMTP_PASSWORD)
            s.send_message(msg)
    except Exception:
        logger.warning("Impossibile inviare notifica email per nuovo contatto", exc_info=True)


@router.post("/contact")
@limiter.limit("5/hour")
def submit_contact(request: Request, data: ContactRequest, background_tasks: BackgroundTasks):
    with _file_lock:
        entries = []
        if _FILE.exists():
            try:
                entries = json.loads(_FILE.read_text(encoding="utf-8"))
            except Exception:
                pass
        entries.append({
            "name": data.name,
            "contact": data.contact,
            "message": data.message,
            "date": datetime.now(timezone.utc).isoformat(),
        })
        _FILE.write_text(json.dumps(entries, ensure_ascii=False, indent=2), encoding="utf-8")

    background_tasks.add_task(_send_email_notification, data.name, data.contact, data.message)
    return {"ok": True}
