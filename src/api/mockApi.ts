import { blobToArrayBuffer, fileToArrayBuffer } from '../utils/audioUtils';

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
  features_used: {
    mfcc_mean: number[];
    pitch_variation: number; // Changed from pitch_range
    energy: number;
    jitter: number;
    shimmer?: number;
    formants?: number[]; // Added formants (mocked simply)
  };
}

const generateRandomResult = (condition: string): AnalysisResult => {
  const levels: ('Low' | 'Moderate' | 'High')[] = ['Low', 'Moderate', 'High'];
  const level = levels[Math.floor(Math.random() * levels.length)];
  const confidence = parseFloat((Math.random() * 50 + 50).toFixed(1)); // 50-100%

  let reason = '';
  switch (condition) {
    case 'COPD':
      if (level === 'High') reason = 'Detected significant breathy speech and prolonged pauses, strong indicators of COPD.';
      else if (level === 'Moderate') reason = 'Detected some breathy speech and uneven pauses, common indicators of COPD.';
      else reason = 'No significant breathy speech or unusual pauses detected.';
      break;
    case 'Anxiety':
      if (level === 'High') reason = 'High pitch variability and rapid speech rhythm suggest elevated anxiety.';
      else if (level === 'Moderate') reason = 'Moderate pitch variability and slightly faster speech rhythm suggest some anxiety.';
      else reason = 'Stable pitch and normal speech rhythm detected.';
      break;
    case 'Parkinsons': // New condition
      if (level === 'High') reason = 'Detected reduced pitch variability and monotonic tone, signs of vocal hypophonia.';
      else if (level === 'Moderate') reason = 'Some vocal tremor and reduced loudness observed, common in early Parkinson\'s.';
      else reason = 'Voice characteristics are within typical ranges for Parkinson\'s.';
      break;
    case 'Depression': // New condition
      if (level === 'High') reason = 'Low speech energy and slow speech rate suggest depressive tone.';
      else if (level === 'Moderate') reason = 'Reduced vocal range and flat intonation detected, consistent with depressive affect.';
      else reason = 'Normal speech energy and intonation detected.';
      break;
  }
  return { level, confidence, reason };
};

const generateRandomFeatures = () => ({
  mfcc_mean: Array.from({ length: 13 }, () => parseFloat((Math.random() * 10 - 5).toFixed(2))),
  pitch_variation: parseFloat((Math.random() * 5 + 1).toFixed(2)), // Updated name
  energy: parseFloat(Math.random().toFixed(2)),
  jitter: parseFloat((Math.random() * 3).toFixed(2)),
  shimmer: parseFloat((Math.random() * 3).toFixed(2)),
  formants: Array.from({ length: 3 }, () => parseFloat((Math.random() * 1000 + 500).toFixed(0))), // Mocked formants
});

export const analyzeVoice = async (audioData: Blob | File): Promise<VocalGuardAnalysisResponse> => {
  console.log('Simulating voice analysis for audio data:', audioData);

  // Simulate audio processing (e.g., converting to ArrayBuffer)
  let processedAudioData: ArrayBuffer;
  if (audioData instanceof Blob) {
    processedAudioData = await blobToArrayBuffer(audioData);
  } else { // File
    processedAudioData = await fileToArrayBuffer(audioData);
  }

  // Simulate network delay and processing time
  await new Promise(resolve => setTimeout(resolve, 2500 + Math.random() * 1500)); // 2.5 to 4 seconds

  const response: VocalGuardAnalysisResponse = {
    copd_risk: generateRandomResult('COPD'),
    anxiety_risk: generateRandomResult('Anxiety'),
    parkinsons_risk: generateRandomResult('Parkinsons'), // New
    depression_risk: generateRandomResult('Depression'), // New
    features_used: generateRandomFeatures(),
  };

  console.log('Simulated analysis result:', response);
  return response;
};
