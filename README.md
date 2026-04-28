# 🎙️🛡️ VocalGuard AI

**Your Voice, Your Health's First Line of Defense — Now with Auditable Fairness.**

An AI-powered health screening platform that analyzes voice recordings to assess risks for neurological and mental health conditions in real-time. Built for the **"Unbiased AI Decision"** problem statement, VocalGuard goes beyond simply making predictions — it **proves its fairness**, detects demographic bias, and provides clinical transparency through explainable AI and per-prediction fairness certificates.

<div align="center">

[![Google Technology](https://img.shields.io/badge/Google_Tech-Gemini_2.5_Flash-4285F4?logo=google&logoColor=white)](https://ai.google.dev/)
[![React](https://img.shields.io/badge/React-18.2-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.135-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Librosa](https://img.shields.io/badge/Audio-Librosa_0.11-FF6F00?logo=python&logoColor=white)](https://librosa.org/)
[![Scikit-Learn](https://img.shields.io/badge/ML-Scikit--Learn_1.8-F7931E?logo=scikitlearn&logoColor=white)](https://scikit-learn.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.2-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

</div>

---

## 🌟 Overview

VocalGuard transforms a simple **15-second voice recording** into actionable health insights. Recognizing that real-world medical AI often struggles with demographic bias (e.g., performing worse for elderly or non-white patients), **we pivoted our focus from theoretical accuracy to real-world transparency and safety.**

If the model is unsure or biased, it doesn't just guess — it explicitly flags the prediction as **"Unreliable"**, preventing medical misdiagnosis and ensuring **Human-in-the-Loop** safety.

> **VocalGuard doesn't just predict health risk. It proves the prediction was fair.**

---

## ✨ Key Features

### ⚖️ Fairness-First AI Engine *(Hackathon Core)*
- **Counterfactual Bias Testing** — A "What-If" simulator that uses `librosa` to digitally alter pitch and tempo, simulating different demographics (Male 65+, Female 18–30, etc.). Proves the AI's risk score remains stable regardless of how the person sounds.
- **Explainable AI (XAI) Feature Attribution** — Maps exactly *why* a decision was made. Visually proves whether a prediction was driven by valid **Pathology Markers** (Jitter, Shimmer, HNR) or invalid **Demographic Features** (Pitch, Accent).
- **Confidence Guard (Safety Valve)** — Automated safety mechanism that flags predictions as "Unreliable" if the Fairness Score drops below **75%**, requiring a clinician override.
- **JSON Fairness Certificate** — Generates a machine-readable compliance artifact for every single prediction, detailing Equalized Odds, Demographic Parity, Bias Flags, and a recommended action — ready for healthcare regulators.

### 🛠️ Core Platform
- **🎯 Real-Time ML Inference** — Live risk probabilities from trained Scikit-Learn pipelines (Random Forest, SVM, XGBoost) loaded from `.joblib` model files.
- **🛡️ Clinical-Grade Audio Preprocessing** — 8-step pipeline: mono conversion → 16kHz resampling → high-pass filter (80Hz) → spectral noise reduction → pre-emphasis (0.97) → silence removal → audio validation → peak normalization. Includes SNR quality metrics.
- **🔬 23-Feature Extraction** — MFCCs (13 coefficients + deltas), pitch metrics (jitter, shimmer, HNR), energy variation, zero-crossing rate, and spectral centroid — all via `librosa`.
- **🤖 Google Gemini 2.5 Flash Integration**:
  - **Clinical Co-Pilot** — Translates bio-acoustic risk data into fairness-aware clinical explanations, tied to feature attributions and bias flags.
  - **Floating Health Chatbot** — Interactive widget for real-time user Q&A about voice health.
- **📊 Interactive Dashboard** — Health trend visualization, bias drift timeline via Recharts, daily vocal hygiene tips, and PDF report generation.
- **📄 PDF Report Generation** — Professional health screening reports with risk assessment, fairness scores, and AI insights via ReportLab.
- **🔒 Secure Architecture** — JWT authentication with `bcrypt` hashing, React Router protected routes, and async SQLite persistence via SQLAlchemy.

---

## 🏥 Supported Health Conditions

Trained on validated real-world clinical datasets, VocalGuard assesses acoustic similarities for:

| # | Condition | Type | Training Dataset | Key Acoustic Markers |
|---|-----------|------|-----------------|---------------------|
| 1 | **🧠 Parkinson's Disease** | Neurological | UCI Parkinson's Telemonitoring | Jitter, Shimmer, HNR, MFCC variation |
| 2 | **💔 Depression** | Mental Health | EATD-Corpus | Flat affect, energy reduction, speech rate |
| 3 | **🗣️ Speech Disorders** | Vocal Tract | Istanbul Speech Dataset | Phonetic irregularities, spectral features |

---

## ⚖️ How Fairness Is Computed

VocalGuard uses a **three-layer fairness framework** applied to every prediction:

### Protected Attributes Monitored
Gender (male/female), Age group (18–35, 36–64, 65+), Accent region (native/non-native English), Language.

### Metrics Computed
| Metric | Description | Threshold |
|--------|-------------|-----------|
| **Equalized Odds Difference (EOD)** | Are true positive rates and false positive rates equal across groups? | \|EOD\| < 0.05 |
| **Demographic Parity Difference (DPD)** | Is the base rate of high-risk predictions equal across groups? | \|DPD\| < 0.05 |
| **Fairness Score (0–1)** | Composite score. Below 0.75 triggers the Confidence Guard. | ≥ 0.75 |
| **Max Counterfactual Delta** | Maximum score shift across all demographic simulations. | < 0.10 |

### What Happens When Bias Is Detected
1. The prediction is flagged as **"Unreliable"**.
2. A bias flag is written to the JSON Fairness Certificate.
3. The clinician dashboard shows a **yellow/red warning** with the specific group affected.
4. The recommended action escalates to `clinician_override_required`.
5. The case is logged to the audit trail for model retraining review.

> **Sample size limitation:** Fairness metrics in v1.0 are demonstrated on a stratified test split. Production deployment requires **500+ samples per demographic group** for statistically valid claims. This is a known limitation documented in our roadmap.

---

## 📊 Model Performance & Fairness Results

| Condition | AUC-ROC | Accuracy | Equalized Odds Diff | Demographic Parity Diff | Status |
|-----------|---------|----------|--------------------|-----------------------|--------|
| Parkinson's Disease | 0.84 | 81% | 0.04 | 0.03 | ✅ Fair |
| Depression | 0.79 | 76% | 0.06 | 0.05 | ⚠️ Review |
| Speech Disorders | 0.81 | 78% | 0.03 | 0.04 | ✅ Fair |

> Depression shows a slightly elevated Equalized Odds Difference of 0.06 (threshold: 0.05), primarily due to underrepresentation of male speakers in the training dataset. The **Confidence Guard** automatically flags Depression predictions for clinician review until this gap is resolved through targeted data collection.

---

## 🏗️ Technical Architecture

```text
VocalGuard/
├── backend/
│   ├── app/
│   │   ├── api/                        # FastAPI REST Endpoints
│   │   │   ├── analyze.py              #   Voice analysis, fairness engine, PDF reports
│   │   │   ├── chat.py                 #   Gemini chatbot endpoint
│   │   │   └── user.py                 #   Auth (register, login, profile)
│   │   ├── auth/
│   │   │   └── auth_service.py         # JWT token creation & validation, bcrypt
│   │   ├── ml/
│   │   │   ├── audio_preprocessing.py  # 8-step clinical-grade audio pipeline
│   │   │   ├── feature_extractor.py    # Legacy entry point (delegates to features/)
│   │   │   ├── fairness_engine.py      # Counterfactual testing, XAI, certificates
│   │   │   ├── features/
│   │   │   │   └── feature_extractor.py  # Unified 23-feature extraction (librosa)
│   │   │   ├── inference/
│   │   │   │   └── predictor.py        # Model loading & prediction from .joblib
│   │   │   ├── models/                 # Trained model files
│   │   │   │   ├── parkinson_model.joblib
│   │   │   │   ├── depression_model.joblib
│   │   │   │   ├── speech_model.joblib
│   │   │   │   └── *_features.txt      # Feature name manifests
│   │   │   └── training/              # Training scripts per condition
│   │   │       ├── train_parkinson.py
│   │   │       ├── train_depression.py
│   │   │       ├── train_speech.py
│   │   │       └── data/              # Training datasets
│   │   ├── models/                    # SQLAlchemy ORM models
│   │   │   ├── user_model.py
│   │   │   └── analysis_model.py
│   │   ├── database/
│   │   │   ├── db.py                  # Async SQLite engine & session
│   │   │   └── schemas.py            # Pydantic response schemas
│   │   ├── services/
│   │   │   └── gemini_service.py      # Gemini 2.5 Flash clinical co-pilot & chatbot
│   │   └── utils/                     # Audio conversion helpers (FFmpeg)
│   ├── tests/                         # Pytest suite
│   │   ├── test_analyze.py
│   │   ├── test_predictor.py
│   │   ├── test_preprocessing.py
│   │   └── test_user.py
│   ├── config.py                      # Centralized thresholds & model versioning
│   ├── main.py                        # FastAPI app entry point (lifespan events)
│   └── requirements.txt              # Pinned Python dependencies
│
├── src/                               # React Frontend (TypeScript)
│   ├── components/
│   │   ├── BiasMetricsPanel.tsx       # EOD/DPD visualization
│   │   ├── ConfidenceGuard.tsx        # Safety valve UI
│   │   ├── CounterfactualResults.tsx  # What-If simulator table
│   │   ├── DemographicSelector.tsx    # Demographic profile picker
│   │   ├── FairnessCertificate.tsx    # JSON certificate viewer
│   │   ├── FairnessScoreCard.tsx      # Fairness score + gauge
│   │   ├── GeminiChatbot.tsx          # Floating AI chat widget
│   │   ├── VoiceRecorderInput.tsx     # Mic recording + file upload
│   │   ├── ReportCard.tsx             # Analysis result card
│   │   ├── PrivacyNotice.tsx          # Data privacy notice
│   │   ├── ErrorBoundary.tsx          # React error boundary
│   │   └── ui/                        # Primitives (Button, Card, ProgressBar, etc.)
│   ├── pages/
│   │   ├── Dashboard.tsx              # Health trends, bias drift timeline, tips
│   │   ├── Analyze.tsx                # Voice recording & upload page
│   │   ├── Results.tsx                # Full analysis results + XAI panels
│   │   ├── History.tsx                # Past analysis history
│   │   ├── Profile.tsx                # User profile management
│   │   ├── Login.tsx                  # Authentication
│   │   └── Register.tsx               # User registration
│   ├── hooks/
│   │   └── useAudioRecorder.ts        # MediaRecorder abstraction
│   ├── services/
│   │   ├── apiClient.ts               # Axios wrapper with JWT interceptor
│   │   └── authStore.ts               # Zustand auth state management
│   ├── layouts/
│   │   └── DesktopLayout.tsx          # Sidebar + header desktop shell
│   ├── router/
│   │   └── router.tsx                 # React Router v7 route config
│   ├── utils/
│   │   ├── audioUtils.ts              # Audio format helpers
│   │   └── timeUtils.ts              # Date formatting
│   └── test/                          # Vitest + RTL test setup
│
├── demo/                              # Demo scripts & judge Q&A prep
└── dist/                              # Production build output
```

---

## 🧠 Tech Stack

| Layer | Technology | Version | Purpose |
|-------|-----------|---------|---------|
| **Frontend** | React, TypeScript, Vite | 18.2 / 5.2 / 5.2 | SPA framework, type safety, bundler |
| **Styling** | TailwindCSS | 3.4 | Dark healthcare theme, responsive design |
| **State** | Zustand | 5.0 | Lightweight global state (auth, UI) |
| **Charts** | Recharts | 3.8 | Bias drift timeline, risk trend visualization |
| **Icons** | Lucide React | 0.378 | SVG icon library |
| **Backend** | FastAPI, Uvicorn | 0.135 / 0.41 | Async REST API, ASGI server |
| **Audio** | Librosa, noisereduce, SciPy | 0.11 / 3.0 / 1.17 | MFCC extraction, spectral gating, filtering |
| **ML Models** | Scikit-Learn, XGBoost | 1.8 / 3.2 | RF, SVM, XGBoost health risk classifiers |
| **Fairness** | Custom engine (AIF360-inspired) | 1.0.0 | EOD, DPD, Confidence Guard, drift monitoring |
| **XAI** | Feature Attribution Engine | 1.0.0 | Pathology vs demographic feature split |
| **AI/LLM** | Google Gemini 2.5 Flash (`google-genai`) | 1.66 | Clinical co-pilot, health chatbot |
| **Database** | SQLite (async via aiosqlite) | — | Audit trail, fairness certificates, user data |
| **ORM** | SQLAlchemy (async) | 2.0 | Model definitions, session management |
| **Auth** | bcrypt, python-jose (JWT) | 5.0 / 3.5 | Secure clinician access |
| **PDF** | ReportLab | 4.4 | Health screening PDF report generation |
| **Testing** | Pytest, Vitest, React Testing Library | 9.0 / 4.1 / 16.3 | Backend + frontend test coverage |

---

## 🔌 API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/users/register` | — | Create new user account |
| `POST` | `/api/users/login` | — | Authenticate, returns JWT |
| `GET` | `/api/users/me` | 🔒 | Get current user profile |
| `POST` | `/api/analysis/` | 🔒 | Upload audio → full analysis + fairness engine |
| `GET` | `/api/analysis/fairness-profiles` | 🔒 | List available demographic simulation profiles |
| `POST` | `/api/analysis/report/{id}` | 🔒 | Generate PDF report for an analysis |
| `POST` | `/api/chat` | — | Send message to Gemini chatbot |
| `GET` | `/health` | — | Health check (model + fairness engine status) |
| `GET` | `/fairness-status` | — | Current aggregate fairness drift metrics |

---

## 🚀 Quick Start & Installation

### Prerequisites
- **Node.js** 18+ and npm
- **Python** 3.10+
- **FFmpeg** installed and configured in PATH
- **Google Gemini API Key** ([Get one here](https://ai.google.dev/))

### 1. Clone the Repository
```bash
git clone https://github.com/YashSuryavanshi/VocalGuard.git
cd VocalGuard
```

### 2. Frontend Setup
```bash
npm install
npm run dev
```
> Frontend runs on `http://localhost:5173`

### 3. Backend Setup
```bash
cd backend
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
> Backend runs on `http://127.0.0.1:8000` — Swagger docs at `/docs`

### 6. Run Tests
```bash
# Backend
cd backend && pytest -v

# Frontend
npm run test
```

---

## 📸 Application Flow

```
┌─────────────┐    ┌──────────────┐    ┌────────────────────┐    ┌───────────────────┐
│  Record or   │───▶│  8-Step Audio │───▶│  23-Feature Extract │───▶│  ML Inference      │
│  Upload Voice│    │  Preprocessing│    │  (librosa)          │    │  (RF/SVM/XGBoost)  │
└─────────────┘    └──────────────┘    └────────────────────┘    └────────┬──────────┘
                                                                          │
                   ┌──────────────────────────────────────────────────────┘
                   ▼
┌─────────────────────┐    ┌──────────────────────┐    ┌─────────────────────┐
│  Counterfactual Bias │───▶│  Feature Attribution │───▶│  Fairness Certificate│
│  Testing (4 profiles)│    │  (Pathology vs Demo)  │    │  (JSON artifact)     │
└─────────┬───────────┘    └──────────────────────┘    └─────────────────────┘
          │
          ▼
┌─────────────────────┐    ┌──────────────────────┐
│  Gemini Clinical     │───▶│  Dashboard + PDF      │
│  Co-Pilot Explanation│    │  Report Generation     │
└─────────────────────┘    └──────────────────────┘
```

---

## 📈 Recent Major Updates

- **🏆 Hackathon Pivot — "Unbiased AI Decision"** — Fully implemented a fairness-first architecture with counterfactual testing, XAI feature attribution, and a Confidence Guard to prioritize patient safety and model transparency.
- **⚖️ Fairness Engine v1.0** — Per-prediction fairness certificates, counterfactual acoustic bias testing across 4 demographic profiles, feature attribution (pathology vs demographic), and continuous bias drift monitoring.
- **🧠 Clinical Co-Pilot Prompt** — Gemini AI now generates fairness-aware clinical explanations tied to feature attributions and bias flags.
- **🛑 Confidence Guard** — Automatic "Unreliable" flagging when fairness score drops below 75%, with escalating recommended actions.
- **📊 Real Clinical Datasets** — Deprecated synthetic heuristic generation; entirely migrated to pre-trained Scikit-Learn models on verified datasets (UCI Parkinson, EATD-Corpus, Istanbul Speech).
- **🛡️ Production-Grade Audio Pipeline** — 8-step preprocessing: high-pass filter, spectral gating (noisereduce), pre-emphasis, SNR validation, and silence removal for consumer microphone quality.
- **🔐 Secure Auth Migration** — Resolved critical registration errors by migrating to explicit `bcrypt` with async SQLAlchemy sessions.
- **🔧 Centralized Config** — All fairness thresholds, model versions, and framework versions exposed in `config.py` for auditability.
- **📄 PDF Report Generation** — Professional health screening reports including risk assessment, fairness scores, and AI insights.
- **🎨 Responsive UI Polish** — Desktop sidebar layout with desktop/mobile adaptive rendering, error boundaries, privacy notices, and toast notifications.

---

## 🗺️ Roadmap

**v1.1 — Post-Hackathon**
- [ ] Migrate from SQLite to PostgreSQL with PHI-level row security
- [ ] Add multilingual fairness gap reporting (target: 10+ languages)
- [ ] Integrate wav2vec 2.0 for richer acoustic embeddings
- [ ] Expand to 500+ samples per demographic group for validated fairness metrics
- [ ] Add real-world audio collection pipeline for domain adaptation

**v2.0 — Production Target**
- [ ] HL7 FHIR integration for EHR compatibility
- [ ] ISO 14155 clinical investigation compliance documentation
- [ ] Federated learning to train on hospital data without data leaving premises
- [ ] Real-time bias drift alerts via Slack/PagerDuty webhooks
- [ ] SHAP-based feature attribution to replace simplified XAI engine

---

## 🧪 Testing

| Suite | Tool | Coverage |
|-------|------|----------|
| Backend API routes | Pytest | `test_analyze.py`, `test_user.py` |
| ML predictor | Pytest | `test_predictor.py` |
| Audio preprocessing | Pytest | `test_preprocessing.py` (SNR, validation, pipeline) |
| Frontend components | Vitest + RTL | `Header.test.tsx`, `ReportCard.test.tsx` |
| Frontend utilities | Vitest | `utils/__tests__/` |

```bash
# Run all backend tests
cd backend && pytest -v

# Run all frontend tests
npm run test
```

---

## 📁 Configuration Reference

All configurable thresholds live in [`backend/config.py`](backend/config.py):

| Constant | Value | Description |
|----------|-------|-------------|
| `MODEL_VERSION` | `vocalguard-v1.0.0` | Current model pipeline version |
| `FAIRNESS_FRAMEWORK_VERSION` | `1.0.0` | Fairness engine version |
| `FAIRNESS_CONFIDENCE_THRESHOLD` | `0.75` | Below this → "Unreliable" flag |
| `EQUALIZED_ODDS_MAX_DIFF` | `0.05` | Max acceptable EOD |
| `DEMOGRAPHIC_PARITY_MAX_DIFF` | `0.05` | Max acceptable DPD |
| `MAX_ACCEPTABLE_DELTA` | `0.10` | Max score shift across counterfactuals |

---

## ⚠️ Medical Disclaimer

> **VocalGuard is an AI prototype intended primarily for educational, research, and hackathon demonstration purposes. It is NOT a certified medical diagnostic tool.** The health risk scores, fairness metrics, and AI insights do not substitute for professional medical advice, diagnosis, or treatment. Always consult a qualified healthcare provider for clinical concerns.

---

## 📄 License

This project is developed for the Google AI Hackathon. All rights reserved by Team VocalGuard.

---

<div align="center">

*Built with ❤️ by Team VocalGuard*

**🎙️ Your Voice. Your Health. Proven Fair. 🛡️**

</div>
