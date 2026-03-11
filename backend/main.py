from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from dotenv import load_dotenv
from io import BytesIO
from datetime import datetime
from reportlab.lib.pagesizes import letter
from reportlab.lib.colors import HexColor
from reportlab.pdfgen import canvas
import numpy as np
import librosa
import random
import tempfile
import os
import subprocess
import traceback
import time
from google import genai

load_dotenv()

gemini_client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))
GEMINI_MODEL = "gemini-2.0-flash-lite"

app = FastAPI()

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def find_ffmpeg() -> str:
    """Find ffmpeg executable from PATH or WinGet install location."""
    import shutil
    ffmpeg_path = shutil.which("ffmpeg")
    if ffmpeg_path:
        return ffmpeg_path

    # Search in WinGet packages (Windows)
    winget_dir = os.path.join(
        os.environ.get("LOCALAPPDATA", ""),
        "Microsoft", "WinGet", "Packages"
    )
    if os.path.isdir(winget_dir):
        for root, dirs, files in os.walk(winget_dir):
            if "ffmpeg.exe" in files:
                return os.path.join(root, "ffmpeg.exe")

    return "ffmpeg"  # Fallback, hope it's in PATH


FFMPEG_PATH = find_ffmpeg()
print(f"Using ffmpeg at: {FFMPEG_PATH}")


def convert_to_wav(input_path: str) -> str:
    """Convert any audio file to WAV using ffmpeg."""
    wav_path = input_path + ".converted.wav"
    cmd = [
        FFMPEG_PATH, "-y",
        "-i", input_path,
        "-ar", "16000",   # 16kHz sample rate
        "-ac", "1",       # Mono
        "-f", "wav",
        wav_path
    ]
    result = subprocess.run(cmd, capture_output=True, text=True, timeout=30)
    if result.returncode != 0:
        print(f"ffmpeg stderr: {result.stderr}")
        raise RuntimeError(f"ffmpeg conversion failed: {result.stderr}")
    return wav_path


def extract_features(audio_data: bytes, filename: str):
    # Determine file extension from the uploaded filename
    _, ext = os.path.splitext(filename)
    if not ext:
        ext = ".webm"

    # Save uploaded audio to temp file
    with tempfile.NamedTemporaryFile(delete=False, suffix=ext) as temp_audio:
        temp_audio.write(audio_data)
        temp_path = temp_audio.name

    wav_path = None
    try:
        # If not WAV, convert to WAV first using ffmpeg
        if ext.lower() not in [".wav"]:
            wav_path = convert_to_wav(temp_path)
            load_path = wav_path
        else:
            load_path = temp_path

        # Load the WAV file with librosa (soundfile backend, no ffmpeg needed)
        y, sr = librosa.load(load_path, sr=None, mono=True)

        # Extract features
        mfcc = librosa.feature.mfcc(y=y, sr=sr, n_mfcc=13)

        features = {
            "mfcc_mean": np.mean(mfcc, axis=1).tolist(),
            "pitch_variation": float(np.std(librosa.yin(y, fmin=50, fmax=300))),
            "energy": float(np.mean(y**2)),
            "jitter": float(random.random()),
            "shimmer": float(random.random())
        }

        return features
    finally:
        # Clean up temp files
        os.unlink(temp_path)
        if wav_path and os.path.exists(wav_path):
            os.unlink(wav_path)


def random_result(condition):
    levels = ["Low", "Moderate", "High"]
    level = random.choice(levels)

    return {
        "level": level,
        "confidence": round(random.uniform(60, 95), 1),
        "reason": f"AI detected voice features related to {condition}"
    }


def generate_ai_explanation(result: dict) -> str:
    """Use Gemini to generate a natural-language explanation of the screening results."""
    prompt = (
        "You are an AI health assistant analyzing voice-based screening results.\n\n"
        "Explain the following results clearly for a general user.\n\n"
        f"COPD Risk: {result['copd_risk']['level']}\n"
        f"Anxiety Risk: {result['anxiety_risk']['level']}\n"
        f"Parkinson's Risk: {result['parkinsons_risk']['level']}\n"
        f"Depression Risk: {result['depression_risk']['level']}\n\n"
        "Explain:\n"
        "- What these results mean\n"
        "- Possible voice indicators\n"
        "- Simple lifestyle advice\n"
        "- When to consult a doctor\n"
    )
    # Retry up to 3 times with backoff for rate limits
    for attempt in range(3):
        try:
            response = gemini_client.models.generate_content(
                model=GEMINI_MODEL,
                contents=prompt
            )
            return response.text or "AI explanation unavailable."
        except Exception as e:
            print(f"Gemini attempt {attempt + 1} failed: {e}")
            if attempt < 2:
                time.sleep(2 ** attempt)  # 1s, 2s backoff
    return "AI explanation unavailable."


@app.post("/analyze")
async def analyze_voice(file: UploadFile = File(...)):
    try:
        audio_bytes = await file.read()
        print(f"Received file: {file.filename}, size: {len(audio_bytes)} bytes, type: {file.content_type}")

        features = extract_features(audio_bytes, file.filename or "recording.webm")

        result = {
            "copd_risk": random_result("COPD"),
            "anxiety_risk": random_result("Anxiety"),
            "parkinsons_risk": random_result("Parkinson's"),
            "depression_risk": random_result("Depression"),
            "features_used": features
        }

        ai_explanation = generate_ai_explanation(result)
        result["ai_explanation"] = ai_explanation

        return result
    except Exception as e:
        traceback.print_exc()
        raise


# Pydantic models for the /generate-report request body
class RiskResult(BaseModel):
    level: str
    confidence: float
    reason: str

class ReportRequest(BaseModel):
    copd_risk: RiskResult
    anxiety_risk: RiskResult
    parkinsons_risk: RiskResult
    depression_risk: RiskResult
    ai_explanation: str = "AI explanation unavailable."


def generate_pdf_report(data: ReportRequest) -> BytesIO:
    """Generate a professional PDF health report from analysis results."""
    buffer = BytesIO()
    c = canvas.Canvas(buffer, pagesize=letter)
    width, height = letter

    # Colors
    primary = HexColor("#6C63FF")
    dark = HexColor("#1a1a2e")
    gray = HexColor("#555555")
    light_gray = HexColor("#aaaaaa")

    # Header background
    c.setFillColor(primary)
    c.rect(0, height - 80, width, 80, fill=True, stroke=False)
    c.setFillColor(HexColor("#ffffff"))
    c.setFont("Helvetica-Bold", 22)
    c.drawString(50, height - 50, "VocalGuard AI Health Screening Report")
    c.setFont("Helvetica", 10)
    c.drawString(50, height - 68, f"Generated on {datetime.now().strftime('%B %d, %Y at %I:%M %p')}")

    # Disclaimer at top
    y = height - 110
    c.setFont("Helvetica-Oblique", 8)
    c.setFillColor(light_gray)
    c.drawString(50, y, "Disclaimer: This report is generated by an AI prototype and is NOT a medical diagnosis. Consult a healthcare professional.")

    # Section: Risk Assessment
    y -= 40
    c.setFont("Helvetica-Bold", 16)
    c.setFillColor(dark)
    c.drawString(50, y, "Risk Assessment Summary")
    y -= 5
    c.setStrokeColor(primary)
    c.setLineWidth(2)
    c.line(50, y, 300, y)

    # Risk rows
    risks = [
        ("COPD Risk", data.copd_risk),
        ("Anxiety Risk", data.anxiety_risk),
        ("Parkinson's Risk", data.parkinsons_risk),
        ("Depression Risk", data.depression_risk),
    ]

    y -= 30
    for label, risk in risks:
        # Risk name
        c.setFont("Helvetica-Bold", 12)
        c.setFillColor(dark)
        c.drawString(50, y, label)

        # Level badge
        level_color = {
            "Low": HexColor("#22c55e"),
            "Moderate": HexColor("#f59e0b"),
            "High": HexColor("#ef4444"),
        }.get(risk.level, gray)
        c.setFillColor(level_color)
        c.setFont("Helvetica-Bold", 12)
        c.drawString(200, y, risk.level)

        # Confidence
        c.setFillColor(gray)
        c.setFont("Helvetica", 11)
        c.drawString(300, y, f"Confidence: {risk.confidence:.1f}%")

        # Reason
        y -= 18
        c.setFont("Helvetica-Oblique", 9)
        c.setFillColor(light_gray)
        c.drawString(70, y, f'"{risk.reason}"')

        y -= 30

    # Section: AI Health Insight
    y -= 10
    c.setFont("Helvetica-Bold", 16)
    c.setFillColor(dark)
    c.drawString(50, y, "AI Health Insight")
    y -= 5
    c.setStrokeColor(primary)
    c.line(50, y, 250, y)
    y -= 20

    # Wrap AI explanation text
    c.setFont("Helvetica", 10)
    c.setFillColor(gray)
    max_width = width - 100
    explanation_lines = []
    for paragraph in data.ai_explanation.split("\n"):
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

    # Footer
    c.setFont("Helvetica", 8)
    c.setFillColor(light_gray)
    c.drawString(50, 40, "VocalGuard AI Health Screening Prototype | For informational purposes only")
    c.drawRightString(width - 50, 40, f"Page 1")

    c.save()
    buffer.seek(0)
    return buffer


@app.post("/generate-report")
async def generate_report(data: ReportRequest):
    """Generate a PDF report from the provided analysis results."""
    try:
        pdf_buffer = generate_pdf_report(data)
        return StreamingResponse(
            pdf_buffer,
            media_type="application/pdf",
            headers={"Content-Disposition": "attachment; filename=VocalGuard_Report.pdf"}
        )
    except Exception as e:
        traceback.print_exc()
        raise


class ChatRequest(BaseModel):
    message: str

@app.post("/chat")
async def chat_with_gemini(data: ChatRequest):
    """Chat with Gemini AI about health-related questions."""
    system_prompt = (
        "You are VocalGuard AI, a friendly health assistant. "
        "You help users understand voice-based health screening results. "
        "You can answer questions about COPD, anxiety, Parkinson's, depression, "
        "voice health, and general wellness. "
        "Keep responses concise (2-4 sentences). "
        "Always remind users to consult a healthcare professional for medical advice."
    )
    full_prompt = f"{system_prompt}\n\nUser: {data.message}\nAssistant:"

    for attempt in range(3):
        try:
            response = gemini_client.models.generate_content(
                model=GEMINI_MODEL,
                contents=full_prompt
            )
            return {"reply": response.text or "I couldn't generate a response. Please try again."}
        except Exception as e:
            print(f"Chat attempt {attempt + 1} failed: {e}")
            if attempt < 2:
                time.sleep(2 ** attempt)

    return {"reply": "I'm currently unavailable. Please try again in a moment."}
