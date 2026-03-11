export interface AnalysisResult {
  level: 'Low' | 'Moderate' | 'High';
  confidence: number;
  reason: string;
}

export interface VocalGuardAnalysisResponse {
  copd_risk: AnalysisResult;
  anxiety_risk: AnalysisResult;
  parkinsons_risk: AnalysisResult; // New
  depression_risk: AnalysisResult; // New
  ai_explanation?: string;
  features_used: {
    mfcc_mean: number[];
    pitch_variation: number; // Changed from pitch_range
    energy: number;
    jitter: number;
    shimmer?: number;
    formants?: number[]; // Added formants (mocked simply)
  };
}


export const analyzeVoice = async (
  audioData: Blob | File
): Promise<VocalGuardAnalysisResponse> => {

  const formData = new FormData();

  const file =
    audioData instanceof File
      ? audioData
      : new File([audioData], "recording.webm", { type: "audio/webm" });

  formData.append("file", file);

  const response = await fetch("http://127.0.0.1:8000/analyze", {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const text = await response.text();
    console.error("Backend error:", text);
    throw new Error("Failed to analyze voice");
  }

  const data = await response.json();
  console.log("Backend response:", data);

  return data;
};


export const generateReport = async (
  results: VocalGuardAnalysisResponse
): Promise<Blob> => {
  const response = await fetch("http://127.0.0.1:8000/generate-report", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      copd_risk: results.copd_risk,
      anxiety_risk: results.anxiety_risk,
      parkinsons_risk: results.parkinsons_risk,
      depression_risk: results.depression_risk,
      ai_explanation: results.ai_explanation || "AI explanation unavailable.",
    }),
  });

  if (!response.ok) {
    throw new Error("Failed to generate report");
  }

  return response.blob();
};


export const chatWithGemini = async (message: string): Promise<string> => {
  const response = await fetch("http://127.0.0.1:8000/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message }),
  });

  if (!response.ok) {
    throw new Error("Chat request failed");
  }

  const data = await response.json();
  return data.reply;
};