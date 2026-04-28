from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from datetime import timedelta

from app.database.db import get_db
from app.database.schemas import UserCreate, UserLogin, UserResponse, Token
from app.models.user_model import User
from app.models.analysis_model import Analysis
from app.auth.auth_service import get_password_hash, verify_password, create_access_token, ACCESS_TOKEN_EXPIRE_MINUTES, get_current_user

router = APIRouter(prefix="/api/users", tags=["Users"])

@router.post("/register", response_model=UserResponse)
async def register(user: UserCreate, db: AsyncSession = Depends(get_db)):
    stmt = select(User).where(User.email == user.email)
    result = await db.execute(stmt)
    existing_user = result.scalars().first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
        
    hashed_password = get_password_hash(user.password)
    db_user = User(name=user.name, email=user.email, password_hash=hashed_password)
    db.add(db_user)
    await db.commit()
    await db.refresh(db_user)
    return db_user

@router.post("/login", response_model=Token)
async def login(user_credentials: UserLogin, db: AsyncSession = Depends(get_db)):
    stmt = select(User).where(User.email == user_credentials.email)
    result = await db.execute(stmt)
    user = result.scalars().first()
    
    if not user or not verify_password(user_credentials.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
        
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.email}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@router.get("/profile", response_model=UserResponse)
async def get_profile(current_user: User = Depends(get_current_user)):
    return current_user

@router.get("/history")
async def get_history(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(Analysis).where(Analysis.user_id == current_user.id).order_by(Analysis.created_at.desc())
    result = await db.execute(stmt)
    analyses = result.scalars().all()
    return [
        {
            "id": a.id,
            "parkinson_score": a.parkinson_score,
            "depression_score": a.depression_score,
            "speech_disorder_score": a.speech_disorder_score,
            "ai_explanation": a.ai_explanation,
            "created_at": str(a.created_at),
            "fairness_score": a.fairness_score,
            "fairness_certificate_json": a.fairness_certificate_json,
            "counterfactual_results_json": a.counterfactual_results_json,
            "demographic_metadata_json": a.demographic_metadata_json,
        }
        for a in analyses
    ]
