from pydantic import BaseModel, EmailStr
from typing import Optional

class UserBase(BaseModel):
    name: str
    email: EmailStr

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(UserBase):
    id: int
    
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: str | None = None

class AnalysisCreate(BaseModel):
    audio_path: Optional[str] = None
    parkinson_score: float
    depression_score: float
    speech_disorder_score: float
    features_json: str
    ai_explanation: Optional[str] = None

class AnalysisResponse(BaseModel):
    id: int
    user_id: int
    audio_path: Optional[str]
    parkinson_score: float
    depression_score: float
    speech_disorder_score: float
    features_json: str
    ai_explanation: Optional[str]
    
    class Config:
        from_attributes = True

class ChatRequest(BaseModel):
    message: str
