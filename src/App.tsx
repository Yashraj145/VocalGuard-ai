import React, { useState, useCallback, useEffect } from 'react';
import BottomNavBar from './components/BottomNavBar';
import HomeScreen from './screens/HomeScreen';
import VoiceInputScreen from './screens/VoiceInputScreen';
import ResultsDashboardScreen from './screens/ResultsDashboardScreen';
import HistoryScreen from './screens/HistoryScreen';
import ProfileScreen from './screens/ProfileScreen';
import PrivacyNotice from './components/PrivacyNotice';
import useAudioRecorder from './hooks/useAudioRecorder';
import { analyzeVoice, VocalGuardAnalysisResponse } from './api/mockApi';
import DesktopLayout from './layouts/DesktopLayout';
import MobileHeader from './components/MobileHeader'; // Renamed Header to MobileHeader

// Updated Tab type to reflect mobile bottom nav: Home, Record, Results, Profile
type Tab = 'home' | 'record' | 'results' | 'profile';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [analysisResults, setAnalysisResults] = useState<VocalGuardAnalysisResponse | null>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [analysisProgress, setAnalysisProgress] = useState<number>(0); // 0-100
  const [currentHistoryItem, setCurrentHistoryItem] = useState<VocalGuardAnalysisResponse | null>(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768); // Tailwind's 'md' breakpoint

  const { isRecording, audioBlob, error: recorderError, recordingTime, startRecording, stopRecording, resetRecording } = useAudioRecorder();

  // Effect to handle window resize for responsiveness
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleStartAssessment = useCallback(() => {
    setActiveTab('record'); // Changed from 'assess' to 'record'
    resetRecording();
    setUploadedFile(null);
    setAnalysisResults(null);
    setAnalysisProgress(0);
  }, [resetRecording]);

  const handleSubmitAnalysis = useCallback(async (audioData: Blob | File) => {
    setActiveTab('record'); // Stay on record screen during analysis
    setAnalysisProgress(0);

    const progressInterval = setInterval(() => {
      setAnalysisProgress(prev => {
        if (prev < 90) return prev + Math.random() * 5; // Simulate gradual progress
        return prev;
      });
    }, 300);

    try {
      const results = await analyzeVoice(audioData);
      setAnalysisResults(results);
      setAnalysisProgress(100); // Ensure it reaches 100%
      setTimeout(() => setActiveTab('results'), 500); // Short delay to show 100% then navigate to results
    } catch (err) {
      console.error('Analysis failed:', err);
      alert('Failed to analyze voice. Please try again.');
      setActiveTab('record'); // Go back to input on error
    } finally {
      clearInterval(progressInterval);
    }
  }, []);

  const handleViewHistoryItem = useCallback((item: VocalGuardAnalysisResponse) => {
    setCurrentHistoryItem(item);
    setActiveTab('results'); // Navigate to results screen to show history item
  }, []);

  const renderScreenContent = () => {
    switch (activeTab) {
      case 'home':
        return <HomeScreen onStartAssessment={handleStartAssessment} />;
      case 'record': // Renamed from 'assess'
        return (
          <VoiceInputScreen
            isRecording={isRecording}
            audioBlob={audioBlob}
            uploadedFile={uploadedFile}
            recorderError={recorderError}
            recordingTime={recordingTime}
            analysisProgress={analysisProgress}
            startRecording={startRecording}
            stopRecording={stopRecording}
            resetRecording={resetRecording}
            setUploadedFile={setUploadedFile}
            handleSubmitAnalysis={handleSubmitAnalysis}
            isMobile={isMobile} // Pass isMobile prop
          />
        );
      case 'results':
        return (
          <ResultsDashboardScreen
            analysisResults={analysisResults || currentHistoryItem} // Show current or history item
            onStartNewAssessment={handleStartAssessment}
            isAnalyzing={analysisProgress > 0 && analysisProgress < 100}
            analysisProgress={analysisProgress}
            isMobile={isMobile} // Pass isMobile prop
            onViewHistoryItem={handleViewHistoryItem} // Pass for potential history access from results
          />
        );
      case 'profile':
        return <ProfileScreen />;
      // History screen is now accessed via DesktopLayout's SideNavBar or from Results/Profile on mobile
      default:
        return <HomeScreen onStartAssessment={handleStartAssessment} />;
    }
  };

  if (isMobile) {
    return (
      <div className="min-h-screen bg-background font-sans text-text flex flex-col items-center relative overflow-hidden pb-20"> {/* pb-20 for bottom nav */}
        <MobileHeader /> {/* Mobile-specific header */}
        <main className="flex-grow flex flex-col items-center w-full max-w-md px-4 pt-4 z-10"> {/* Max-width for mobile-first */}
          {renderScreenContent()}
        </main>
        <PrivacyNotice />
        <BottomNavBar activeTab={activeTab} setActiveTab={setActiveTab} onRecordClick={handleStartAssessment} />
      </div>
    );
  }

  // Desktop Layout
  return (
    <DesktopLayout activeTab={activeTab} setActiveTab={setActiveTab}>
      {renderScreenContent()}
      {/* History screen is rendered directly by DesktopLayout based on activeTab */}
      {activeTab === 'history' && <HistoryScreen onViewHistoryItem={handleViewHistoryItem} />}
    </DesktopLayout>
  );
};

export default App;
