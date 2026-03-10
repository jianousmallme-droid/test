from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes_items import mock_router, router as items_router
from app.core.config import settings
from app.db.base import Base
from app.db.session import engine
from app.models import execution_log, operation_item  # noqa: F401

app = FastAPI(title=settings.app_name)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup():
    Base.metadata.create_all(bind=engine)


@app.get(f"{settings.api_prefix}/health")
def health_check():
    return {"status": "ok"}


app.include_router(items_router, prefix=settings.api_prefix)
app.include_router(mock_router, prefix=settings.api_prefix)
