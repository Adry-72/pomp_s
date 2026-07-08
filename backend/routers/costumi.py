import json
from pathlib import Path
from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse
from config import COSTUMI_WEB_DIR, COSTUMI_META_FILE

router = APIRouter(prefix="/costumi")


def _load_meta() -> dict:
    if not COSTUMI_META_FILE.exists():
        return {}
    try:
        return json.loads(COSTUMI_META_FILE.read_text(encoding="utf-8"))
    except Exception:
        return {}


@router.get("")
def list_costumi(category: str | None = None):
    if not COSTUMI_WEB_DIR.exists():
        return []
    meta = _load_meta()
    items = []
    for f in sorted(COSTUMI_WEB_DIR.iterdir()):
        if f.suffix != ".webp":
            continue
        cat = meta.get(f.name, "")
        if category and cat != category:
            continue
        items.append({"filename": f.name, "category": cat})
    return items


@router.get("/image/{filename}")
def get_costume_image(filename: str):
    safe = Path(filename).name
    path = COSTUMI_WEB_DIR / safe
    if not path.resolve().is_relative_to(COSTUMI_WEB_DIR.resolve()) or not path.exists():
        raise HTTPException(status_code=404, detail="Immagine non trovata")
    return FileResponse(path, media_type="image/webp")
