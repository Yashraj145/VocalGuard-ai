from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database.db import Base

class Analysis(Base):
    __tablename__ = "analyses"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    audio_path = Column(String, nullable=True)
    parkinson_score = Column(Float, default=0.0)
    depression_score = Column(Float, default=0.0)
    speech_disorder_score = Column(Float, default=0.0)
    features_json = Column(String)
    ai_explanation = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Fairness & Bias Detection fields
    fairness_score = Column(Float, default=0.0)
    fairness_certificate_json = Column(String, nullable=True)
    counterfactual_results_json = Column(String, nullable=True)
    demographic_metadata_json = Column(String, nullable=True)

    user = relationship("User")
