import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import VoiceRecorderInput from '../components/VoiceRecorderInput';
import { apiClient } from '../services/apiClient';
import toast from 'react-hot-toast';

const Analyze: React.FC = () => {
  const navigate = useNavigate();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);

  const handleSubmitAnalysis = async (audioData: Blob | File) => {
    setIsAnalyzing(true);
    setAnalysisProgress(0);

    const progressInterval = setInterval(() => {
      setAnalysisProgress(prev => {
        if (prev < 90) return prev + Math.random() * 5;
        return prev;
      });
    }, 300);

    try {
      const formData = new FormData();
      formData.append('file', audioData);

      const response = await apiClient.post('/analysis/', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setAnalysisProgress(100);
      clearInterval(progressInterval);
      
      // Delay navigation slightly to let the progress bar show 100%
      setTimeout(() => {
        navigate(`/results/${response.data.id}`);
      }, 500);
      
    } catch (err: any) {
      console.error('Analysis failed:', err);
      toast.error(err.response?.data?.detail || 'Failed to analyze voice. Please try again.');
      clearInterval(progressInterval);
      setIsAnalyzing(false);
      setAnalysisProgress(0);
    }
  };

  return (
    <div className="w-full h-full flex flex-col pt-8">
      <div className="mb-6 text-center">
        <h2 className="text-2xl font-bold mb-2">Voice Assessment</h2>
        <p className="text-gray-400">Record 5-10 seconds of your voice for AI analysis.</p>
      </div>
      
      <div className="flex-grow flex items-center justify-center">
        <VoiceRecorderInput 
          onSubmit={handleSubmitAnalysis}
          isAnalyzing={isAnalyzing}
          analysisProgress={analysisProgress}
          uploadedFile={uploadedFile}
          setUploadedFile={setUploadedFile}
        />
      </div>
    </div>
  );
};

export default Analyze;
