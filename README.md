# 🎙️🛡️ VocalGuard AI

**Your Voice, Your Health's First Line of Defense**

An AI-powered health screening platform that analyzes voice recordings to assess risks for neurological and mental health conditions in real-time, leveraging clinical datasets and advanced audio processing.

<div align="center">

[![Google Technology](https://img.shields.io/badge/Google_Tech-Gemini_AI-4285F4?logo=google&logoColor=white)](https://ai.google.dev/)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![FastAPI](https://img.shields.io/badge/FastAPI-Python-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Librosa](https://img.shields.io/badge/Audio-Librosa-FF6F00?logo=python&logoColor=white)](https://librosa.org/)

</div>

---

## 🌟 Overview

VocalGuard transforms a simple 15-second voice recording into actionable health insights. Built on cutting-edge machine learning and authentic clinical datasets, our platform democratizes early disease detection through robust voice biomarker analysis and conversational AI.

## ✨ Key Features

- **🎯 Real-Time AI Inference**: Live risk probabilities utilizing trained ML models (Random Forest, SVM, XGBoost) directly assessing `.joblib` pipelines.
- **🛡️ Advanced Audio Preprocessing**: High-pass filtering, spectral noise reduction, and pre-emphasis ensuring clinical-grade SNR (Signal-to-Noise Ratio) quality validation before extraction.
- **🔬 23-Feature Extraction**: Utilizing `librosa` to extract MFCCs, pitch metrics (jitter, shimmer), and energy variation directly from user audio.
- **🤖 Google Gemini AI Integration**:
  - **Health Insight Generator**: Translates complex bio-acoustic risk data into clear, natural language explanations.
  - **Floating Health Chatbot**: Interactive widget for real-time user questions, powered by `gemini-2.0-flash-lite`.
- **📊 Interactive Dashboard**: Visual health trends over time via `Recharts`, daily vocal hygiene tips, and PDF report generation.
- **🔒 Secure Architecture**: Complete JWT authentication with solid `bcrypt` hashing, React Router protected routes, and strict SQLite data persistence mode.

## 🏥 Supported Health Conditions

Trained exclusively on validated real-world clinical datasets (e.g., UCI Parkinson, EATD-Corpus, Istanbul Speech Dataset), VocalGuard assesses risks for:
1. **🧠 Parkinson's Disease (Neurological)**: Motor speech and coordination indicators.
2. **💔 Depression (Mental Health)**: Mood-related acoustic variations and flat affect parameters.
3. **🗣️ Speech Disorders (Vocal Track)**: General phonetic and vocal tract irregularities.

---

## 🏗️ Technical Architecture

```text
VocalGuard/
├── backend/
│   ├── app/
│   │   ├── api/             # FastAPI REST Endpoints (Auth, Inference, Reports)
│   │   ├── ml/              # Librosa Extraction, Audio Preprocessing, Model Inference
│   │   └── database/        # SQLite schemas & persistence functions
│   ├── tests/               # Pytest coverage for routes and ML
│   └── main.py              # Application Entry Point
│
├── frontend (src)/
│   ├── components/          # Reusable UI elements (GeminiChatbot, NavBars, RiskBadge)
│   ├── pages/               # Protected React-Router screens (Dashboard, Profile)
│   ├── services/            # API Clients (axios wrapper)
│   ├── utils/               # Shared utilities (timeUtils, audio context)
│   └── __tests__/           # Vitest and RTL component tests
```

### 🧠 Tech Stack
**Frontend**: React 18, Vite, TailwindCSS 3 (Dark healthcare theme), Zustand (State), React-hot-toast, Recharts.
**Backend**: Python FastAPI, Uvicorn, SQLite, bcrypt, PyJWT, python-dotenv.
**AI/ML**: Scikit-Learn, Librosa, NumPy, Google `google-genai` SDK.

---

## 🚀 Quick Start & Installation

### Prerequisites
- Node.js 18+ and npm
- Python 3.10+
- FFmpeg (Installed and configured in PATH)
- Google Gemini API Key

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/vocalguard.git
cd vocalguard
```

### 2. Frontend Setup
```bash
cd vocalguard_ai_health_screening_web_prototype_nhhfg8
npm install
npm run dev
```
*Frontend runs locally on `http://localhost:5173`.*

### 3. Backend Setup
```bash
cd vocalguard_ai_health_screening_web_prototype_nhhfg8/backend
python -m venv venv

# Activate (Windows)
venv\Scripts\activate
# Activate (Mac/Linux)
source venv/bin/activate

pip install -r requirements.txt
```

### 4. Environment Variables
Create a `.env` file in the `backend/` directory:
```env
GEMINI_API_KEY=your_gemini_api_key_here
SECRET_KEY=your_jwt_secret_key
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

### 5. Launch Backend Server
```bash
uvicorn main:app --port 8000 --reload
```
*Backend runs locally on `http://127.0.0.1:8000`. Full API documentation available at `/docs`.*

---

## 📈 Recent Major Updates

- **Real Clinical Datasets**: Deprecated synthetic heuristic generation; entirely migrated to pre-trained sklearn models trained on verified datasets.
- **Production-Grade Audio Pipeline**: Replaced basic wav processing with SNR validation, spectral gating, and noise reduction blocks to mitigate poor consumer microphone quality.
- **Secure Auth Migration**: Resolved critical registration 500 errors by migrating to explicit `bcrypt` implementations.
- **Memory Optimization**: Squashed massive browser memory leaks tied to `URL.createObjectURL` retention spans in the Voice Component.
- **Testing Suites**: Introduced foundational E2E and Unit testing via Pytest (backend) and Vitest (frontend) for CI/CD readiness.
- **Complete UI/UX Overhaul**: Eliminated intrusive native alerts in favor of toast notifications, removed orphaned redundant code ("screens" folder), and stabilized routing with Error Boundaries.

---

## ⚠️ Medical Disclaimer

> **VocalGuard is an AI prototype intended primarily for educational, research, and hackathon demonstration purposes. It is NOT a certified medical diagnostic tool.** The health risk scores and AI insights do not substitute for professional medical advice, diagnosis, or treatment. Always consult a qualified healthcare provider for clinical concerns.

---
*Built with ❤️ by Team VocalGuard*
