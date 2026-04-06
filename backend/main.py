from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from routes import pacientes, personal, sucursales, atenciones, diagnosticos
from routes import analytics
import os

# ── Middleware ──────────
class NgrokSkipWarning(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        response = await call_next(request)
        response.headers["ngrok-skip-browser-warning"] = "true"
        return response

# ── App ───────────────────────────────────────────────────────────
app = FastAPI(title="API Clínica", version="1.0.0")

# ── Middlewares ───────────────────────────────────────────────────
app.add_middleware(NgrokSkipWarning)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],         
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers API ───────────────────────────────────────────────────
app.include_router(pacientes.router)
app.include_router(personal.router)
app.include_router(sucursales.router)
app.include_router(atenciones.router)
app.include_router(diagnosticos.router)
app.include_router(analytics.router)

BASE_DIR  = os.path.dirname(os.path.abspath(__file__))
BUILD_DIR = os.path.join(BASE_DIR,"..","frontend", "build")

app.mount(
    "/static",
    StaticFiles(directory=os.path.join(BUILD_DIR, "static")),
    name="static",
)

# ── Catch-all: cualquier ruta ────────
@app.get("/{full_path:path}")
async def serve_react(full_path: str):
    return FileResponse(os.path.join(BUILD_DIR, "index.html"))