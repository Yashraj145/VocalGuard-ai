import os
import time
from dotenv import load_dotenv
from google import genai

load_dotenv()

GEMINI_MODEL = "gemini-2.5-flash"
_gemini_client = None

# Scoped clinical co-pilot prompt that ties directly to the fairness narrative
GEMINI_EXPLANATION_PROMPT = """
You are a clinical AI assistant explaining a voice health screening result to a doctor.

The patient's risk scores are:
{risk_details}

The top contributing acoustic features (from feature attribution analysis) are:
{shap_features}

The fairness score for this prediction is {fairness_score:.2f}.
Bias flags raised: {bias_flags}

Write a clear, professional explanation covering:
1. What the risk scores mean clinically.
2. Which specific acoustic features drove the prediction (pathology markers only).
3. Whether the clinician should trust this result or seek a second opinion based on the fairness score.

Do NOT mention demographics like age, gender, or accent as reasons for the risk score.
Keep the response concise (4-6 sentences). This is a decision support tool, not a diagnosis.
"""


def _get_client():
    global _gemini_client
    if _gemini_client is None:
        api_key = os.getenv("GEMINI_API_KEY")
        if not api_key:
            raise ValueError("GEMINI_API_KEY not set in environment")
        _gemini_client = genai.Client(api_key=api_key)
    return _gemini_client


def generate_ai_explanation(
    risks: dict,
    feature_attributions: list[dict] | None = None,
    fairness_score: float = 0.0,
    bias_flags: list[str] | None = None,
) -> str:
    """
    Use Gemini to generate a clinically-scoped explanation of the screening results.
    Now includes fairness context and feature attribution data.
    """
    # Build human-readable risk details
    risk_lines = []
    for condition, info in risks.items():
        level = info.get("level", "Unknown")
        score = info.get("score", 0.0)
        risk_lines.append(f"  - {condition}: {level} ({score:.1%})")
    risk_details = "\n".join(risk_lines)

    # Build SHAP/attribution feature list
    if feature_attributions:
        shap_lines = []
        for f in feature_attributions[:5]:
            category = f.get("category", "unknown").upper()
            shap_lines.append(
                f"  - {f['feature']}: attribution={f['attribution']:.2f} [{category}]"
            )
        shap_features = "\n".join(shap_lines)
    else:
        shap_features = "  (Feature attribution data not available)"

    flags_str = ", ".join(bias_flags) if bias_flags else "None"

    prompt = GEMINI_EXPLANATION_PROMPT.format(
        risk_details=risk_details,
        shap_features=shap_features,
        fairness_score=fairness_score,
        bias_flags=flags_str,
    )

    for attempt in range(3):
        try:
            response = _get_client().models.generate_content(
                model=GEMINI_MODEL,
                contents=prompt
            )
            return response.text or "AI explanation unavailable."
        except Exception as e:
            print(f"Gemini attempt {attempt + 1} failed: {e}")
            if attempt < 2:
                time.sleep(2 ** attempt)
    return "AI explanation unavailable due to a service error."


def chat_with_gemini(message: str) -> str:
    system_prompt = (
        "You are VocalGuard AI, a friendly health assistant. "
        "You help users understand voice-based health screening results. "
        "You can answer questions about COPD, anxiety, Parkinson's, depression, "
        "voice health, and general wellness. "
        "Keep responses concise (2-4 sentences). "
        "Always remind users to consult a healthcare professional for medical advice."
    )
    full_prompt = f"{system_prompt}\n\nUser: {message}\nAssistant:"

    for attempt in range(3):
        try:
            response = _get_client().models.generate_content(
                model=GEMINI_MODEL,
                contents=full_prompt
            )
            return response.text or "I couldn't generate a response. Please try again."
        except Exception as e:
            print(f"Chat attempt {attempt + 1} failed: {e}")
            if attempt < 2:
                time.sleep(2 ** attempt)

    return "I'm currently unavailable. Please try again in a moment."
