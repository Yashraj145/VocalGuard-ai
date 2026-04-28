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
    fairness_score: Optional[float] = None
    fairness_certificate_json: Optional[str] = None
    counterfactual_results_json: Optional[str] = None
    demographic_metadata_json: Optional[str] = None
    
    class Config:
        from_attributes = True

class ChatRequest(BaseModel):
    message: str

class DemographicMetadata(BaseModel):
    """Demographic sidecar — never influences prediction, only audits fairness."""
    age_group: Optional[str] = None       # e.g., "18-30", "31-50", "51-70", "70+"
    gender: Optional[str] = None           # e.g., "male", "female", "other"
    accent_region: Optional[str] = None    # e.g., "north_american", "british", "south_asian"

class SimulationRequest(BaseModel):
    """Request to re-run a prediction simulating a different demographic."""
    analysis_id: int
    target_profile: str                    # Key from DEMOGRAPHIC_PROFILES
