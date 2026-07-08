import json
from pathlib import Path
from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
from pydantic import BaseModel
from PIL import Image
from auth import verify_token, create_token
from config import PNG_DIR, WEB_DIR, ADMIN_USERNAME, ADMIN_PASSWORD, MOCKUP_META_FILE, COSTUMI_PNG_DIR, COSTUMI_WEB_DIR, COSTUMI_META_FILE

_COSTUMI_CATEGORIES = ("adulti", "juniores", "squadra")

router = APIRouter(prefix="/admin")

MAX_FILE_SIZE = 50 * 1024 * 1024  # 50 MB
_CONTACTS_FILE = Path(__file__).parent.parent / "contacts.json"


class LoginRequest(BaseModel):
    username: str
    password: str


@router.post("/login")
def login(data: LoginRequest):
    if data.username != ADMIN_USERNAME or data.password != ADMIN_PASSWORD:
        raise HTTPException(status_code=401, detail="Credenziali non valide")
    return {"access_token": create_token(data.username), "token_type": "bearer"}


def _load_mockup_meta() -> dict:
    if not MOCKUP_META_FILE.exists():
        return {}
    try:
        return json.loads(MOCKUP_META_FILE.read_text(encoding="utf-8"))
    except Exception:
        return {}


def _save_mockup_meta(meta: dict) -> None:
    MOCKUP_META_FILE.parent.mkdir(parents=True, exist_ok=True)
    MOCKUP_META_FILE.write_text(json.dumps(meta, ensure_ascii=False), encoding="utf-8")


@router.post("/upload", dependencies=[Depends(verify_token)])
async def upload_image(category: str = "", file: UploadFile = File(...)):
    if not file.filename.lower().endswith(".png"):
        raise HTTPException(status_code=400, detail="Solo file PNG sono accettati")

    safe_name = Path(file.filename).name
    png_path = PNG_DIR / safe_name
    if not png_path.resolve().is_relative_to(PNG_DIR.resolve()):
        raise HTTPException(status_code=400, detail="Nome file non valido")

    content = await file.read(MAX_FILE_SIZE + 1)
    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(status_code=413, detail="File troppo grande (max 50 MB)")

    stem = png_path.stem
    web_path = WEB_DIR / f"{stem}.webp"
    overwritten = web_path.exists()

    PNG_DIR.mkdir(parents=True, exist_ok=True)
    WEB_DIR.mkdir(parents=True, exist_ok=True)

    with open(png_path, "wb") as f:
        f.write(content)

    try:
        img = Image.open(png_path)
        if img.mode not in ("RGB", "RGBA"):
            img = img.convert("RGBA")
        if img.mode == "RGBA":
            background = Image.new("RGB", img.size, (255, 255, 255))
            background.paste(img, mask=img.split()[3])
            img = background
        img.save(web_path, "WEBP", quality=90)
    except Exception:
        png_path.unlink(missing_ok=True)
        raise HTTPException(status_code=422, detail="Impossibile processare il file PNG")

    if category:
        meta = _load_mockup_meta()
        meta[web_path.name] = category
        _save_mockup_meta(meta)

    return {"filename": web_path.name, "category": category, "overwritten": overwritten}


@router.get("/images", dependencies=[Depends(verify_token)])
def list_images_admin():
    if not WEB_DIR.exists():
        return []
    meta = _load_mockup_meta()
    return [
        {"filename": f.name, "category": meta.get(f.name, "")}
        for f in sorted(WEB_DIR.iterdir())
        if f.suffix == ".webp"
    ]


@router.delete("/images/{filename}", dependencies=[Depends(verify_token)])
def delete_image(filename: str):
    safe_name = Path(filename).name
    web_path = WEB_DIR / safe_name
    if not web_path.resolve().is_relative_to(WEB_DIR.resolve()):
        raise HTTPException(status_code=400, detail="Nome file non valido")
    if not web_path.exists():
        raise HTTPException(status_code=404, detail="Immagine non trovata")

    png_path = PNG_DIR / (web_path.stem + ".png")
    web_path.unlink()
    if png_path.exists():
        png_path.unlink()

    meta = _load_mockup_meta()
    meta.pop(safe_name, None)
    _save_mockup_meta(meta)

    return {"message": "Immagine eliminata"}


@router.get("/messages", dependencies=[Depends(verify_token)])
def list_messages():
    if not _CONTACTS_FILE.exists():
        return []
    try:
        return json.loads(_CONTACTS_FILE.read_text(encoding="utf-8"))
    except Exception:
        return []


def _load_costumi_meta() -> dict:
    if not COSTUMI_META_FILE.exists():
        return {}
    try:
        return json.loads(COSTUMI_META_FILE.read_text(encoding="utf-8"))
    except Exception:
        return {}


def _save_costumi_meta(meta: dict) -> None:
    COSTUMI_META_FILE.parent.mkdir(parents=True, exist_ok=True)
    COSTUMI_META_FILE.write_text(json.dumps(meta, ensure_ascii=False), encoding="utf-8")


def _convert_png_to_webp(png_path: Path, web_path: Path) -> None:
    img = Image.open(png_path)
    if img.mode not in ("RGB", "RGBA"):
        img = img.convert("RGBA")
    if img.mode == "RGBA":
        bg = Image.new("RGB", img.size, (255, 255, 255))
        bg.paste(img, mask=img.split()[3])
        img = bg
    img.save(web_path, "WEBP", quality=90)


@router.post("/costumi/upload", dependencies=[Depends(verify_token)])
async def upload_costume(category: str, file: UploadFile = File(...)):
    if category not in _COSTUMI_CATEGORIES:
        raise HTTPException(status_code=400, detail="Categoria non valida (adulti/juniores/squadra)")
    if not file.filename.lower().endswith(".png"):
        raise HTTPException(status_code=400, detail="Solo file PNG sono accettati")

    safe_name = Path(file.filename).name
    png_path = COSTUMI_PNG_DIR / safe_name
    if not png_path.resolve().is_relative_to(COSTUMI_PNG_DIR.resolve()):
        raise HTTPException(status_code=400, detail="Nome file non valido")

    content = await file.read(MAX_FILE_SIZE + 1)
    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(status_code=413, detail="File troppo grande (max 50 MB)")

    COSTUMI_PNG_DIR.mkdir(parents=True, exist_ok=True)
    COSTUMI_WEB_DIR.mkdir(parents=True, exist_ok=True)

    with open(png_path, "wb") as f:
        f.write(content)

    web_path = COSTUMI_WEB_DIR / f"{png_path.stem}.webp"
    try:
        _convert_png_to_webp(png_path, web_path)
    except Exception:
        png_path.unlink(missing_ok=True)
        raise HTTPException(status_code=422, detail="Impossibile processare il file PNG")

    meta = _load_costumi_meta()
    meta[web_path.name] = category
    _save_costumi_meta(meta)

    return {"filename": web_path.name, "category": category}


@router.get("/costumi", dependencies=[Depends(verify_token)])
def list_costumi_admin():
    if not COSTUMI_WEB_DIR.exists():
        return []
    meta = _load_costumi_meta()
    return [
        {"filename": f.name, "category": meta.get(f.name, "")}
        for f in sorted(COSTUMI_WEB_DIR.iterdir())
        if f.suffix == ".webp"
    ]


@router.delete("/costumi/{filename}", dependencies=[Depends(verify_token)])
def delete_costume(filename: str):
    safe = Path(filename).name
    web_path = COSTUMI_WEB_DIR / safe
    if not web_path.resolve().is_relative_to(COSTUMI_WEB_DIR.resolve()):
        raise HTTPException(status_code=400, detail="Nome file non valido")
    if not web_path.exists():
        raise HTTPException(status_code=404, detail="Costume non trovato")

    png_path = COSTUMI_PNG_DIR / (web_path.stem + ".png")
    web_path.unlink()
    if png_path.exists():
        png_path.unlink()

    meta = _load_costumi_meta()
    meta.pop(safe, None)
    _save_costumi_meta(meta)

    return {"message": "Costume eliminato"}
