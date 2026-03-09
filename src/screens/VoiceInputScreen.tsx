import React, { useRef, useMemo, useEffect } from 'react';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import ProgressBar from '../components/ui/ProgressBar';
import Spinner from '../components/ui/Spinner';
import { Mic, Upload, StopCircle, RotateCcw, Play } from 'lucide-react';

interface VoiceInputScreenProps {
  isRecording: boolean;
  audioBlob: Blob | null;
  uploadedFile: File | null;
  recorderError: string | null;
  recordingTime: number;
  analysisProgress: number;
  startRecording: () => void;
  stopRecording: () => void;
  resetRecording: () => void;
  setUploadedFile: (file: File | null) => void;
  handleSubmitAnalysis: (audioData: Blob | File) => void;
  isMobile: boolean;
}

const VoiceInputScreen: React.FC<VoiceInputScreenProps> = ({
  isRecording,
  audioBlob,
  uploadedFile,
  recorderError,
  recordingTime,
  analysisProgress,
  startRecording,
  stopRecording,
  resetRecording,
  setUploadedFile,
  handleSubmitAnalysis,
  isMobile,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const audioPlayerRef = useRef<HTMLAudioElement>(null);

  // Memoize the object URL to avoid creating a new one on every render
  const audioSource = audioBlob ?? uploadedFile;
  const audioUrl = useMemo(() => {
    return audioSource ? URL.createObjectURL(audioSource) : null;
  }, [audioSource]);

  // Revoke the object URL on cleanup to prevent memory leaks
  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type.startsWith('audio/')) {
      setUploadedFile(file);
      // Reset recording state if a file is uploaded
      if (isRecording) stopRecording();
      if (audioBlob) resetRecording();
    } else {
      setUploadedFile(null);
      alert('Please upload a valid audio file.');
    }
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const handlePlayPause = () => {
    if (audioPlayerRef.current) {
      if (audioPlayerRef.current.paused) {
        audioPlayerRef.current.play();
      } else {
        audioPlayerRef.current.pause();
      }
    }
  };

  const showAnalysisProgress = analysisProgress > 0 && analysisProgress < 100;

  return (
    <div className="flex flex-col items-center justify-center w-full h-full animate-fade-in">
      <Card className="w-full max-w-lg p-8 text-center relative overflow-hidden">
        <h2 className="text-3xl font-bold text-text mb-6">
          {showAnalysisProgress ? 'Analyzing Voice...' : 'Record or Upload Your Voice'}
        </h2>

        {showAnalysisProgress ? (
          <div className="flex flex-col items-center justify-center py-12">
            <Spinner size="lg" />
            <p className="text-textSecondary mt-4 text-lg">Processing your audio...</p>
            <ProgressBar progress={analysisProgress} className="mt-6 w-3/4" />
            <p className="text-textSecondary text-sm mt-2">{analysisProgress.toFixed(0)}% Complete</p>
          </div>
        ) : (
          <>
            {recorderError && (
              <p className="text-error mb-4 text-sm">{recorderError}</p>
            )}

            {/* Recording/Playback Area */}
            <div className="relative flex flex-col items-center justify-center my-8">
              {/* Waveform Placeholder */}
              <div className="w-full h-24 bg-background rounded-lg flex items-center justify-center overflow-hidden relative">
                {isRecording || (audioBlob || uploadedFile) ? (
                  <div className="flex items-end h-full w-full justify-center space-x-1 p-2">
                    {Array.from({ length: isMobile ? 15 : 30 }).map((_, i) => (
                      <div
                        key={i}
                        className="waveform-bar"
                        style={{ animationDelay: `${i * 0.05}s`, height: `${Math.random() * 80 + 20}%` }}
                      ></div>
                    ))}
                  </div>
                ) : (
                  <p className="text-textSecondary text-lg">Start recording or upload audio</p>
                )}
              </div>

              {/* Timer */}
              <p className="text-text text-2xl font-semibold mt-4">
                {formatTime(recordingTime)}
              </p>

              {/* Audio Playback for recorded/uploaded audio */}
              {(audioBlob || uploadedFile) && !isRecording && (
                <div className="flex items-center mt-4 space-x-4">
                  <audio ref={audioPlayerRef} src={audioUrl ?? undefined} preload="metadata" />
                  <Button variant="secondary" size="icon" onClick={handlePlayPause}>
                    <Play size={20} />
                  </Button>
                  <Button variant="secondary" size="icon" onClick={() => {
                    if (audioPlayerRef.current) audioPlayerRef.current.currentTime = 0;
                  }}>
                    <RotateCcw size={20} />
                  </Button>
                </div>
              )}
            </div>

            {/* Controls */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center w-full mt-6">
              {!isRecording && !audioBlob && !uploadedFile && (
                <>
                  <Button onClick={startRecording} className="flex-1 py-3">
                    <Mic className="mr-2" /> Start Recording
                  </Button>
                  <input
                    type="file"
                    accept="audio/*"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <Button variant="secondary" onClick={() => fileInputRef.current?.click()} className="flex-1 py-3">
                    <Upload className="mr-2" /> Upload Audio
                  </Button>
                </>
              )}

              {isRecording && (
                <Button onClick={stopRecording} variant="danger" className="flex-1 py-3 animate-pulse-dark">
                  <StopCircle className="mr-2" /> Stop Recording
                </Button>
              )}

              {(audioBlob || uploadedFile) && !isRecording && (
                <>
                  <Button onClick={resetRecording} variant="secondary" className="flex-1 py-3">
                    <RotateCcw className="mr-2" /> Retake / Clear
                  </Button>
                  <Button
                    onClick={() => handleSubmitAnalysis(audioBlob || uploadedFile!)}
                    className="flex-1 py-3"
                  >
                    Submit for Analysis
                  </Button>
                </>
              )}
            </div>
          </>
        )}
      </Card>
    </div>
  );
};

export default VoiceInputScreen;
