import os
from pathlib import Path
from dotenv import load_dotenv

load_dotenv()

BASE_DIR = Path(__file__).parent
PNG_DIR = BASE_DIR / "images" / "png"
WEB_DIR = BASE_DIR / "images" / "web"
MOCKUP_META_FILE = BASE_DIR / "images" / "meta.json"
COSTUMI_PNG_DIR = BASE_DIR / "images" / "costumi" / "png"
COSTUMI_WEB_DIR = BASE_DIR / "images" / "costumi" / "web"
COSTUMI_META_FILE = BASE_DIR / "images" / "costumi" / "meta.json"

ADMIN_USERNAME = os.getenv("ADMIN_USERNAME", "admin")
ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "changeme")
SECRET_KEY = os.getenv("SECRET_KEY", "dev-secret-key-change-in-production")
ALGORITHM = "HS256"
TOKEN_EXPIRE_MINUTES = int(os.getenv("TOKEN_EXPIRE_MINUTES", "480"))
CORS_ORIGIN = os.getenv("CORS_ORIGIN", "http://localhost:3000")
INSTAGRAM_ACCESS_TOKEN = os.getenv("INSTAGRAM_ACCESS_TOKEN", "")
INSTAGRAM_USER_ID = os.getenv("INSTAGRAM_USER_ID", "me")

# Instagram token file: persiste il token rinnovato automaticamente tra i riavvii
INSTAGRAM_TOKEN_FILE = BASE_DIR / "instagram_token.json"

# Notifiche email per nuovi preventivi
SMTP_HOST = os.getenv("SMTP_HOST", "smtp.gmail.com")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
SMTP_USER = os.getenv("SMTP_USER", "")
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD", "")
NOTIFY_EMAIL = os.getenv("NOTIFY_EMAIL", "turtoropompilio@gmail.com")
