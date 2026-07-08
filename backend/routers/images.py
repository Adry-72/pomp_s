import json
from pathlib import Path
from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse
from config import WEB_DIR, MOCKUP_META_FILE

router = APIRouter(prefix="/images")


def _load_meta() -> dict:
    if not MOCKUP_META_FILE.exists():
        return {}
    try:
        return json.loads(MOCKUP_META_FILE.read_text(encoding="utf-8"))
    except Exception:
        return {}


@router.get("")
def list_images():
    if not WEB_DIR.exists():
        return []
    meta = _load_meta()
    return [
        {"filename": f.name, "category": meta.get(f.name, "")}
        for f in sorted(WEB_DIR.iterdir())
        if f.suffix == ".webp"
    ]


@router.get("/{filename}")
def get_image(filename: str):
    safe_name = Path(filename).name
    path = WEB_DIR / safe_name
    if not path.resolve().is_relative_to(WEB_DIR.resolve()):
        raise HTTPException(status_code=400, detail="Nome file non valido")
    if not path.exists():
        raise HTTPException(status_code=404, detail="Immagine non trovata")
    return FileResponse(path, headers={"Cache-Control": "public, max-age=86400"})
