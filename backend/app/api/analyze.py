import json
import traceback
import numpy as np
from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException
from fastapi.responses import StreamingResponse
from fastapi.concurrency import run_in_threadpool
from sqlalchemy.ext.asyncio import AsyncSession
from io import BytesIO
from datetime import datetime
from reportlab.lib.pagesizes import letter
from reportlab.lib.colors import HexColor
from reportlab.pdfgen import canvas
from typing import Optional

from app.database.db import get_db
from app.database.schemas import AnalysisResponse
from app.models.user_model import User
from app.models.analysis_model import Analysis
from app.auth.auth_service import get_current_user
from app.ml.feature_extractor import extract_features
from app.ml.inference.predictor import predict_from_audio
from app.ml.audio_preprocessing import AudioValidationError
from app.ml.fairness_engine import (
    run_counterfactual_test,
    compute_feature_attribution,
    generate_fairness_certificate,
    simulate_demographic_prediction,
    DEMOGRAPHIC_PROFILES,
)
from app.services.gemini_service import generate_ai_explanation

router = APIRouter(prefix="/api/analysis", tags=["Analysis"])

def score_to_level(score: float) -> str:
    """Convert a 0.0-1.0 probability score to a human-readable risk level."""
    if score >= 0.6:
        return "High"
    elif score >= 0.3:
        return "Moderate"
    return "Low"

@router.post("/", response_model=AnalysisResponse)
async def analyze_voice(
    file: UploadFile = File(...),
    age_group: Optional[str] = Form(None),
    gender: Optional[str] = Form(None),
    accent_region: Optional[str] = Form(None),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    try:
        audio_bytes = await file.read()
        # Run CPU bound computations in a threadpool to prevent blocking the event loop
        features = await run_in_threadpool(
            extract_features, audio_bytes, file.filename or "recording.webm"
        )
        
        # Get the preprocessed audio samples and quality metrics
        audio_samples = features.pop("_audio_samples", [])
        quality_metrics = features.pop("_quality_metrics", {})
        
        # Run ML model inference on the preprocessed audio
        if len(audio_samples) > 0:
            y = np.array(audio_samples, dtype=np.float32)
            scores = await run_in_threadpool(predict_from_audio, y)
        else:
            scores = {
                "parkinson_score": 0.1,
                "depression_score": 0.1,
                "speech_disorder_score": 0.1,
            }
        
        # === FAIRNESS ENGINE ===
        # Build demographic sidecar (never influences prediction)
        demographic_metadata = {}
        if age_group:
            demographic_metadata["age_group"] = age_group
        if gender:
            demographic_metadata["gender"] = gender
        if accent_region:
            demographic_metadata["accent_region"] = accent_region

        # Run counterfactual bias test
        fairness_data = {}
        fairness_certificate = {}
        fairness_score_val = 0.0

        if len(audio_samples) > 0:
            fairness_data = await run_in_threadpool(
                run_counterfactual_test, y, predict_from_audio
            )
            
            # Compute feature attribution for XAI
            feature_attributions = compute_feature_attribution(features)
            
            # Generate the fairness certificate
            fairness_certificate = generate_fairness_certificate(
                original_scores=scores,
                fairness_data=fairness_data,
                feature_attributions=feature_attributions,
                demographic_metadata=demographic_metadata,
            )
            fairness_score_val = fairness_data.get("aggregate", {}).get("fairness_score", 0.0)

        # Merge quality metrics into features for storage
        features["quality"] = quality_metrics
        
        # Build a human-readable risk dict for Gemini AI explanation
        risks_for_ai = {
            "Parkinson's": {"level": score_to_level(scores["parkinson_score"]), "score": scores["parkinson_score"]},
            "Depression": {"level": score_to_level(scores["depression_score"]), "score": scores["depression_score"]},
            "Speech Disorder": {"level": score_to_level(scores["speech_disorder_score"]), "score": scores["speech_disorder_score"]},
        }
        ai_explanation = await run_in_threadpool(
            generate_ai_explanation,
            risks_for_ai,
            feature_attributions=feature_attributions if len(audio_samples) > 0 else None,
            fairness_score=fairness_score_val,
            bias_flags=fairness_data.get("aggregate", {}).get("bias_flags", []) if fairness_data else [],
        )
        
        db_analysis = Analysis(
            user_id=current_user.id,
            audio_path=file.filename,
            parkinson_score=scores["parkinson_score"],
            depression_score=scores["depression_score"],
            speech_disorder_score=scores["speech_disorder_score"],
            features_json=json.dumps(features),
            ai_explanation=ai_explanation,
            fairness_score=fairness_score_val,
            fairness_certificate_json=json.dumps(fairness_certificate) if fairness_certificate else None,
            counterfactual_results_json=json.dumps(fairness_data) if fairness_data else None,
            demographic_metadata_json=json.dumps(demographic_metadata) if demographic_metadata else None,
        )
        
        db.add(db_analysis)
        await db.commit()
        await db.refresh(db_analysis)
        
        return db_analysis

    except AudioValidationError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")


@router.get("/fairness-profiles")
async def get_fairness_profiles(
    current_user: User = Depends(get_current_user),
):
    """Return the available demographic profiles for the What-If simulator."""
    return {
        key: {"label": config["label"]}
        for key, config in DEMOGRAPHIC_PROFILES.items()
    }


def generate_pdf_report(analysis) -> BytesIO:
    buffer = BytesIO()
    c = canvas.Canvas(buffer, pagesize=letter)
    width, height = letter

    primary = HexColor("#6C63FF")
    dark = HexColor("#1a1a2e")
    gray = HexColor("#555555")
    light_gray = HexColor("#aaaaaa")

    c.setFillColor(primary)
    c.rect(0, height - 80, width, 80, fill=True, stroke=False)
    c.setFillColor(HexColor("#ffffff"))
    c.setFont("Helvetica-Bold", 22)
    c.drawString(50, height - 50, "VocalGuard AI Health Screening Report")
    c.setFont("Helvetica", 10)
    c.drawString(50, height - 68, f"Generated on {datetime.now().strftime('%B %d, %Y at %I:%M %p')}")

    y = height - 110
    c.setFont("Helvetica-Oblique", 8)
    c.setFillColor(light_gray)
    c.drawString(50, y, "Disclaimer: This report is generated by an AI prototype and is NOT a medical diagnosis. Consult a healthcare professional.")

    y -= 40
    c.setFont("Helvetica-Bold", 16)
    c.setFillColor(dark)
    c.drawString(50, y, "Risk Assessment Summary")
    y -= 5
    c.setStrokeColor(primary)
    c.setLineWidth(2)
    c.line(50, y, 300, y)

    risks = [
        ("Parkinson's Risk", analysis.parkinson_score),
        ("Depression Risk", analysis.depression_score),
        ("Speech Disorder Risk", analysis.speech_disorder_score),
    ]

    y -= 30
    for label, score in risks:
        level = score_to_level(score)
        c.setFont("Helvetica-Bold", 12)
        c.setFillColor(dark)
        c.drawString(50, y, label)

        level_color = {
            "Low": HexColor("#22c55e"),
            "Moderate": HexColor("#f59e0b"),
            "High": HexColor("#ef4444"),
        }.get(level, gray)
        c.setFillColor(level_color)
        c.setFont("Helvetica-Bold", 12)
        c.drawString(200, y, level)

        c.setFillColor(gray)
        c.setFont("Helvetica", 11)
        c.drawString(300, y, f"Score: {score:.1%}")

        y -= 25

    # Fairness Section
    y -= 20
    c.setFont("Helvetica-Bold", 16)
    c.setFillColor(dark)
    c.drawString(50, y, "Fairness & Bias Assessment")
    y -= 5
    c.setStrokeColor(HexColor("#10b981"))
    c.setLineWidth(2)
    c.line(50, y, 320, y)
    y -= 25

    fairness_score = analysis.fairness_score or 0.0
    fairness_level = "High" if fairness_score >= 0.9 else "Moderate" if fairness_score >= 0.7 else "Low"
    fairness_color = {
        "High": HexColor("#22c55e"),
        "Moderate": HexColor("#f59e0b"),
        "Low": HexColor("#ef4444"),
    }.get(fairness_level, gray)

    c.setFont("Helvetica-Bold", 12)
    c.setFillColor(dark)
    c.drawString(50, y, "Fairness Score:")
    c.setFillColor(fairness_color)
    c.drawString(200, y, f"{fairness_score:.1%} ({fairness_level})")
    y -= 20

    c.setFont("Helvetica", 10)
    c.setFillColor(gray)
    c.drawString(50, y, "This score measures demographic independence of the prediction.")
    y -= 15
    c.drawString(50, y, "A score above 90% indicates low demographic bias in the model output.")

    y -= 30
    c.setFont("Helvetica-Bold", 16)
    c.setFillColor(dark)
    c.drawString(50, y, "AI Health Insight")
    y -= 5
    c.setStrokeColor(primary)
    c.line(50, y, 250, y)
    y -= 20

    if analysis.ai_explanation:
        c.setFont("Helvetica", 10)
        c.setFillColor(gray)
        max_width = width - 100
        explanation_lines = []
        for paragraph in analysis.ai_explanation.split("\\n"):
            words = paragraph.split()
            current_line = ""
            for word in words:
                test_line = f"{current_line} {word}".strip()
                if c.stringWidth(test_line, "Helvetica", 10) < max_width:
                    current_line = test_line
                else:
                    explanation_lines.append(current_line)
                    current_line = word
            explanation_lines.append(current_line)

        for line in explanation_lines:
            if y < 80:
                c.showPage()
                y = height - 50
            c.drawString(50, y, line)
            y -= 15

    c.setFont("Helvetica", 8)
    c.setFillColor(light_gray)
    c.drawString(50, 40, "VocalGuard AI Health Screening Prototype | For clinician review, not autonomous diagnosis")
    c.drawRightString(width - 50, 40, f"Page 1")

    c.save()
    buffer.seek(0)
    return buffer


@router.post("/report/{analysis_id}")
async def generate_report(
    analysis_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    from sqlalchemy.future import select
    stmt = select(Analysis).where(Analysis.id == analysis_id, Analysis.user_id == current_user.id)
    result = await db.execute(stmt)
    analysis = result.scalars().first()
    
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis not found")
        
    try:
        pdf_buffer = generate_pdf_report(analysis)
        return StreamingResponse(
            pdf_buffer,
            media_type="application/pdf",
            headers={"Content-Disposition": f"attachment; filename=VocalGuard_Report_{analysis.id}.pdf"}
        )
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail="Failed to generate report")
