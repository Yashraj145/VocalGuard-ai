# 🎙️ VocalGuard AI — Voice-Based Health Screening

<div align="center">

**AI-powered voice analysis for early detection of COPD, Anxiety, Parkinson's, and Depression**

Built with React + FastAPI + Google Gemini AI

[![Google Technology](https://img.shields.io/badge/Google_Tech-Gemini_AI-4285F4?logo=google&logoColor=white)](https://ai.google.dev/)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![FastAPI](https://img.shields.io/badge/FastAPI-Python-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

</div>

---

## 📋 Overview

VocalGuard is an AI-powered web application that screens for potential health conditions by analyzing voice recordings. Users can record or upload audio, and the system extracts acoustic features (MFCC, pitch, jitter, shimmer, energy) using **Librosa** to assess risk levels for:

- 🫁 **COPD** — Chronic Obstructive Pulmonary Disease
- 🧠 **Anxiety** — Generalized Anxiety Indicators
- 🏃 **Parkinson's Disease** — Motor Speech Indicators
- 💔 **Depression** — Mood-Related Voice Patterns

### 🔗 Google Technology Integration

VocalGuard uses **Google Gemini AI** (`gemini-2.0-flash-lite`) in two distinct ways:

1. **AI Health Insight** — After analysis, Gemini generates a natural-language explanation of the results, covering what the risk levels mean, possible voice indicators, lifestyle advice, and when to consult a doctor.
2. **AI Health Chatbot** — A floating chatbot widget powered by Gemini lets users ask follow-up health questions in real-time.

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🎤 **Voice Recording** | Record directly from microphone with live timer |
| 📁 **File Upload** | Upload existing audio files for analysis |
| 📊 **Risk Dashboard** | 4-condition risk assessment with confidence scores |
| 🤖 **AI Health Insight** | Gemini-generated explanation of results |
| 💬 **AI Chatbot** | Floating Gemini-powered health assistant |
| 📄 **PDF Report** | Download branded health report as PDF |
| 📱 **Responsive Design** | Mobile + Desktop layouts with dark theme |
| 🔒 **Privacy First** | No voice data stored; processed locally |

---

## 🏗️ Tech Stack

### Frontend
- **React 18** + TypeScript
- **Vite** — Build tool
- **TailwindCSS 3** — Custom dark healthcare-tech theme
- **Lucide React** — Icon library

### Backend
- **Python FastAPI** — REST API
- **Librosa** — Audio feature extraction (MFCC, pitch, jitter, shimmer, energy)
- **Google Gemini AI** (`google-genai` SDK) — AI explanations + chatbot
- **ReportLab** — PDF report generation
- **FFmpeg** — Audio format conversion

---

## 📁 Project Structure

```
VocalGuard/
├── backend/
│   ├── main.py              # FastAPI server (all endpoints)
│   ├── .env                 # Gemini API key (not committed)
│   └── .gitignore           # Excludes .env, venv/, __pycache__/
│
├── src/
│   ├── api/
│   │   └── mockApi.ts       # API functions (analyzeVoice, generateReport, chatWithGemini)
│   ├── components/
│   │   ├── GeminiChatbot.tsx # Floating AI chatbot widget
│   │   ├── VoiceRecorderInput.tsx
│   │   ├── SideNavBar.tsx
│   │   ├── BottomNavBar.tsx
│   │   ├── PrivacyNotice.tsx
│   │   └── ui/              # Reusable UI components (Button, Card, ProgressBar, RiskBadge, Spinner)
│   ├── screens/
│   │   ├── HomeScreen.tsx
│   │   ├── VoiceInputScreen.tsx
│   │   ├── ResultsDashboardScreen.tsx
│   │   ├── HistoryScreen.tsx
│   │   └── ProfileScreen.tsx
│   ├── hooks/
│   │   └── useAudioRecorder.ts  # Custom hook for microphone recording
│   ├── layouts/
│   │   └── DesktopLayout.tsx
│   └── App.tsx              # Root component with routing + state
│
├── tailwind.config.js       # Custom theme (dark healthcare colors)
├── package.json
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18+ and npm
- **Python** 3.10+
- **FFmpeg** installed and in PATH
- **Google Gemini API Key** — Get one at [Google AI Studio](https://aistudio.google.com/apikey)

### 1. Clone the Repository

```bash
git clone https://github.com/Yashraj145/VocalGuard-ai.git
cd VocalGuard-ai
```

### 2. Setup Frontend

```bash
npm install
npm run dev
```

Frontend will run at `http://localhost:5173`

### 3. Setup Backend

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate

# macOS/Linux
source venv/bin/activate

pip install fastapi uvicorn librosa numpy python-dotenv google-genai reportlab
```

### 4. Configure Environment

Create `backend/.env`:

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

### 5. Start Backend Server

```bash
cd backend
uvicorn main:app --reload
```

Backend will run at `http://127.0.0.1:8000`

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/analyze` | Upload audio file → Returns risk assessment + AI explanation |
| `POST` | `/generate-report` | Send results JSON → Returns branded PDF report |
| `POST` | `/chat` | Send message → Returns Gemini AI health assistant reply |

### API Documentation

Visit `http://127.0.0.1:8000/docs` for the interactive Swagger UI.

---

## 🎨 UI Design

- **Dark Healthcare-Tech Theme** with custom color palette
- **Responsive** — Mobile bottom nav + Desktop sidebar
- **Glassmorphism** card effects with subtle shadows
- **Micro-animations** — Pulse recording button, waveform bars, fade-in transitions
- **Custom fonts** — Inter + Poppins

---

## 📄 PDF Report

The generated PDF includes:
- 🟣 Branded header with VocalGuard logo
- 📅 Date and timestamp
- 🚦 Color-coded risk levels (Green/Amber/Red)
- 📊 Confidence scores for each condition
- 🤖 AI Health Insight section (Gemini-generated)
- ⚠️ Medical disclaimer

---

## ⚠️ Disclaimer

> **VocalGuard is a prototype and is NOT a medical diagnostic tool.** The risk assessments are generated for demonstration purposes. Always consult a qualified healthcare professional for medical advice, diagnosis, or treatment.

---

## 👥 Team

Built for the **Google Hackathon** 🏆

---

## 📜 License

This project is for educational and hackathon purposes.
