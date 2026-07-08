from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIMiddleware
from config import PNG_DIR, WEB_DIR, CORS_ORIGIN, COSTUMI_PNG_DIR, COSTUMI_WEB_DIR
from limiter import limiter
from routers import images, admin, contact, instagram, costumi

app = FastAPI(title="Divise Sportive Personalizzate")

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)
app.add_middleware(SlowAPIMiddleware)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[CORS_ORIGIN],
    allow_methods=["*"],
    allow_headers=["*"],
)

PNG_DIR.mkdir(parents=True, exist_ok=True)
WEB_DIR.mkdir(parents=True, exist_ok=True)
COSTUMI_PNG_DIR.mkdir(parents=True, exist_ok=True)
COSTUMI_WEB_DIR.mkdir(parents=True, exist_ok=True)

app.include_router(images.router)
app.include_router(admin.router)
app.include_router(contact.router)
app.include_router(instagram.router)
app.include_router(costumi.router)


@app.get("/")
def read_root():
    return {"status": "ok"}
