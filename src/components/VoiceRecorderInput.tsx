import React, { useRef } from 'react';
import { Mic, Square, UploadCloud, Loader2 } from 'lucide-react';
import { twMerge } from 'tailwind-merge';
import useAudioRecorder from '../hooks/useAudioRecorder';
import { formatTime } from '../utils/timeUtils';
import { toast } from 'react-hot-toast';


interface VoiceRecorderInputProps {
  onSubmit: (audioData: File | Blob) => Promise<void>;
  isAnalyzing: boolean;
  analysisProgress: number;
  uploadedFile: File | null;
  setUploadedFile: (file: File | null) => void;
}

const VoiceRecorderInput: React.FC<VoiceRecorderInputProps> = ({
  onSubmit,
  isAnalyzing,
  analysisProgress,
  uploadedFile,
  setUploadedFile,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { isRecording, audioBlob, recordingTime, startRecording, stopRecording, resetRecording } = useAudioRecorder();

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        toast.error("File is too large (max 10MB)");
        return;
      }
      setUploadedFile(file);
      resetRecording();
    }
  };

  const handleStartAnalysis = () => {
    if (uploadedFile) {
      onSubmit(uploadedFile);
    } else if (audioBlob) {
      onSubmit(audioBlob);
    }
  };



  if (isAnalyzing) {
    return (
      <div className="flex flex-col items-center justify-center w-full max-w-sm p-8 bg-surface border border-gray-800 rounded-3xl shadow-xl">
        <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
        <h3 className="text-xl font-bold mb-2">Analyzing Audio...</h3>
        <div className="w-full bg-gray-800 rounded-full h-3 mb-2 overflow-hidden">
          <div className="bg-primary h-3 rounded-full transition-all duration-300" style={{ width: `${analysisProgress}%` }}></div>
        </div>
        <p className="text-gray-400 text-sm">{Math.round(analysisProgress)}%</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-sm p-8 bg-surface border border-gray-800 rounded-3xl shadow-xl">
      <div className="flex items-center space-x-4 mb-8 w-full justify-center">
        <button 
          onClick={isRecording ? stopRecording : startRecording}
          className={twMerge(
            "w-24 h-24 rounded-full flex flex-col items-center justify-center transition-all",
            isRecording 
              ? "bg-red-500/20 text-red-500 border-2 border-red-500 animate-pulse" 
              : audioBlob 
                ? "bg-green-500/20 text-green-500 border-2 border-green-500" 
                : "bg-primary/20 text-primary border-2 border-primary hover:bg-primary hover:text-white"
          )}
        >
          {isRecording ? <Square fill="currentColor" className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
          <span className="text-xs font-bold mt-1">{isRecording ? formatTime(recordingTime) : audioBlob ? "Recorded" : "Record"}</span>
        </button>

        <div className="text-gray-500 text-sm font-medium">OR</div>

        <button 
          onClick={() => fileInputRef.current?.click()}
          className={twMerge(
            "w-24 h-24 rounded-full flex flex-col items-center justify-center transition-all border-2 border-dashed",
            uploadedFile 
              ? "bg-blue-500/20 text-blue-500 border-blue-500" 
              : "bg-gray-800 border-gray-600 text-gray-400 hover:bg-gray-700 hover:text-white"
          )}
        >
          <UploadCloud className="w-8 h-8 mb-1" />
          <span className="text-xs font-bold text-center px-1" style={{ wordBreak: 'break-all' }}>
            {uploadedFile ? uploadedFile.name.substring(0, 8) + '...' : "Upload"}
          </span>
        </button>
        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          accept="audio/*" 
          onChange={handleFileUpload} 
        />
      </div>

      <button 
        onClick={handleStartAnalysis}
        disabled={!audioBlob && !uploadedFile}
        className="w-full py-4 rounded-xl font-bold transition-all disabled:bg-gray-800 disabled:text-gray-500 bg-primary hover:bg-primary-hover text-white shadow-lg shadow-primary/20 disabled:shadow-none"
      >
        Analyze Audio
      </button>
    </div>
  );
};

export default VoiceRecorderInput;
