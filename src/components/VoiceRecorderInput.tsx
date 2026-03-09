import React from 'react';
import { Mic, Square, Play, Pause } from 'lucide-react';
import { twMerge } from 'tailwind-merge';

interface VoiceRecorderInputProps {
  isRecording: boolean;
  recordingTime: number;
  startRecording: () => void;
  stopRecording: () => void;
  audioBlob: Blob | null;
  isMobile: boolean; // New prop
}

const VoiceRecorderInput: React.FC<VoiceRecorderInputProps> = ({
  isRecording,
  recordingTime,
  startRecording,
  stopRecording,
  audioBlob,
  isMobile,
}) => {
  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const renderWaveform = () => (
    <div className="flex items-end h-16 gap-1 overflow-hidden">
      {Array.from({ length: 20 }).map((_, i) => (
        <div
          key={i}
          className="waveform-bar"
          style={{ animationDelay: `${i * 0.05}s` }}
        ></div>
      ))}
    </div>
  );

  return (
    <div className={twMerge(
      "flex flex-col items-center justify-center w-full",
      isMobile ? "min-h-[250px]" : "min-h-[200px]"
    )}>
      {isMobile && (
        <div className="absolute top-4 left-0 right-0 flex justify-center items-center gap-4 text-textSecondary text-lg font-medium">
          {isRecording && renderWaveform()}
          <span>{formatTime(recordingTime)}</span>
          {!isRecording && audioBlob && <span className="text-sm text-success">Recorded</span>}
        </div>
      )}

      <div className={twMerge(
        "relative flex items-center justify-center rounded-full transition-all duration-300 ease-in-out",
        isMobile ? "w-40 h-40" : "w-32 h-32", // Smaller for desktop
        isRecording ? "bg-error animate-pulse-dark" : "bg-primary hover:scale-105 active:scale-95"
      )}>
        <button
          onClick={isRecording ? stopRecording : startRecording}
          className="w-full h-full flex items-center justify-center text-white focus:outline-none"
          aria-label={isRecording ? "Stop recording" : "Start recording"}
        >
          {isRecording ? (
            <Square size={isMobile ? 48 : 36} fill="currentColor" />
          ) : (
            <Mic size={isMobile ? 48 : 36} />
          )}
        </button>
      </div>

      {!isMobile && (
        <div className="mt-6 flex flex-col items-center gap-2">
          <p className="text-textSecondary text-lg font-medium">
            {isRecording ? "Recording..." : audioBlob ? "Ready for Analysis" : "Tap to Record"}
          </p>
          <span className="text-textSecondary text-sm">{formatTime(recordingTime)}</span>
          {isRecording && renderWaveform()}
        </div>
      )}
    </div>
  );
};

export default VoiceRecorderInput;
