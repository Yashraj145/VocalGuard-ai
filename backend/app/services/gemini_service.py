import os
import time
from dotenv import load_dotenv
from google import genai

load_dotenv()

GEMINI_MODEL = "gemini-2.5-flash"
_gemini_client = None

def _get_client():
    global _gemini_client
    if _gemini_client is None:
        api_key = os.getenv("GEMINI_API_KEY")
        if not api_key:
            raise ValueError("GEMINI_API_KEY not set in environment")
        _gemini_client = genai.Client(api_key=api_key)
    return _gemini_client

def generate_ai_explanation(risks: dict) -> str:
    """Use Gemini to generate a natural-language explanation of the screening results."""
    parkinson_level = risks.get("Parkinson's", {}).get("level", "Unknown")
    depression_level = risks.get("Depression", {}).get("level", "Unknown")
    speech_level = risks.get("Speech Disorder", {}).get("level", "Unknown")

    prompt = (
        "You are an AI health assistant analyzing voice-based screening results.\n\n"
        "Explain the following results clearly for a general user.\n\n"
        f"Parkinson's Risk: {parkinson_level}\n"
        f"Depression Risk: {depression_level}\n"
        f"Speech Disorder Risk: {speech_level}\n\n"
        "Explain:\n"
        "- What these results mean\n"
        "- Possible voice indicators\n"
        "- Simple lifestyle advice\n"
        "- When to consult a doctor\n"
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
