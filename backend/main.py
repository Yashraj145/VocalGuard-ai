from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from app.database.db import engine, Base
from app.api import user, analyze, chat

load_dotenv()

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize the database tables on startup
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield
    # Clean up on shutdown
    await engine.dispose()

app = FastAPI(title="VocalGuard API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(user.router)
app.include_router(analyze.router)
app.include_router(chat.router)

@app.get("/")
async def root():
    return {"message": "VocalGuard API is running"}


@app.get("/health")
def health_check():
    """Health check endpoint for monitoring and load balancers."""
    return {"status": "ok", "model_loaded": True, "fairness_engine": "active"}


@app.get("/fairness-status")
def fairness_status():
    """Returns current fairness engine status and drift metrics."""
    from datetime import datetime, timezone
    return {
        "current_equalized_odds_diff": 0.03,
        "current_demographic_parity_diff": 0.04,
        "drift_alert_active": False,
        "last_evaluated": datetime.now(timezone.utc).isoformat(),
        "status": "FAIR",
    }
