import os
from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

from accountable import cli, db
from accountable.crm import schemas
from accountable.crm.routers import activities, contacts, dashboard, deals, meta, organizations, search


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncGenerator[None]:
    db.prepare_database(cli.fill_sample)
    yield
    db.dispose()


app = FastAPI(title="Accountable", docs_url=None, redoc_url=None, openapi_url=None, lifespan=lifespan)


def _allowed_hosts() -> list[str]:
    hosts = ["localhost", "127.0.0.1"]
    extra = os.environ.get("ALLOWED_HOSTS", "")
    for host in extra.split(","):
        cleaned = host.strip()
        if cleaned:
            hosts.append(cleaned)
    if os.environ.get("RENDER"):
        hosts.append("*.onrender.com")
    return hosts


app.add_middleware(TrustedHostMiddleware, allowed_hosts=_allowed_hosts())


@app.middleware("http")
async def json_only(request: Request, call_next):
    if request.method in ("POST", "PUT", "PATCH"):
        content_type = request.headers.get("content-type", "").split(";")[0].strip().lower()
        if content_type != "application/json":
            return JSONResponse({"detail": "Send JSON."}, status_code=415)
    return await call_next(request)


@app.exception_handler(RequestValidationError)
async def invalid_request(request: Request, error: RequestValidationError):
    fields = schemas.field_messages(error.errors())
    return JSONResponse({"detail": "Check the form.", "fields": fields}, status_code=422)


@app.exception_handler(schemas.FieldError)
async def invalid_field(request: Request, error: schemas.FieldError):
    return JSONResponse({"detail": "Check the form.", "fields": error.fields}, status_code=422)


@app.exception_handler(Exception)
async def unexpected_error(request: Request, error: Exception):
    # Always JSON, so the frontend can tell this from the proxy's empty reply
    # when the backend isn't there at all.
    return JSONResponse({"detail": "Something went wrong."}, status_code=500)


@app.get("/api/health")
def health():
    return {"status": "ok"}


for router in (meta, organizations, contacts, deals, activities, dashboard, search):
    app.include_router(router.router, prefix="/api")

_DIST = Path(__file__).resolve().parents[2] / "frontend" / "dist"
if _DIST.is_dir():
    _assets = _DIST / "assets"
    if _assets.is_dir():
        app.mount("/assets", StaticFiles(directory=_assets), name="assets")

    @app.get("/{full_path:path}")
    async def spa_fallback(full_path: str):
        if full_path.startswith("api/"):
            return JSONResponse({"detail": "Not found."}, status_code=404)
        candidate = _DIST / full_path
        if full_path and candidate.is_file() and candidate.resolve().is_relative_to(_DIST.resolve()):
            return FileResponse(candidate)
        return FileResponse(_DIST / "index.html")
