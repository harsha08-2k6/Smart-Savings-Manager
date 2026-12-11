from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.config import settings
from app.routers import excel, microsoft_auth, sync


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    yield
    # Shutdown


app = FastAPI(
    title="Smart Money Manager - Excel Sync Service",
    description="FastAPI service for Microsoft Excel Online synchronization",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(microsoft_auth.router, prefix="/api/excel", tags=["Microsoft Auth"])
app.include_router(excel.router, prefix="/api/excel", tags=["Excel Integration"])
app.include_router(sync.router, prefix="/api/sync", tags=["Synchronization"])


@app.get("/")
async def root():
    return {"message": "Smart Money Manager Excel Sync Service", "version": "1.0.0"}


@app.get("/health")
async def health_check():
    return {"status": "healthy"}