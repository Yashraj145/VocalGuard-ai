import React, { useState } from 'react';
import Card from '../components/ui/Card';
import RiskBadge from '../components/ui/RiskBadge';
import ProgressBar from '../components/ui/ProgressBar';
import Button from '../components/ui/Button';
import Spinner from '../components/ui/Spinner';
import { VocalGuardAnalysisResponse, AnalysisResult, generateReport } from '../api/mockApi';
import { ChevronDown, ChevronUp, RefreshCcw, Save, Download, Sparkles, Wind, Brain, Activity, HeartCrack } from 'lucide-react';
import { twMerge } from 'tailwind-merge';

interface ResultsDashboardScreenProps {
  analysisResults: VocalGuardAnalysisResponse | null;
  onStartNewAssessment: () => void;
  isAnalyzing: boolean;
  analysisProgress: number;
  isMobile: boolean;
  onViewHistoryItem: (item: VocalGuardAnalysisResponse) => void; // For future use, if history items can be viewed from here
}

// Define a type for the conditions to iterate over them
interface VocalGuardCondition {
  key: keyof Omit<VocalGuardAnalysisResponse, 'features_used' | 'ai_explanation'>;
  title: string;
  icon: React.ElementType; // For Lucide icons
}

const conditions: VocalGuardCondition[] = [
  { key: 'copd_risk', title: 'COPD Risk', icon: Wind },
  { key: 'anxiety_risk', title: 'Anxiety Risk', icon: Brain },
  { key: 'parkinsons_risk', title: 'Parkinson\'s Risk', icon: Activity },
  { key: 'depression_risk', title: 'Depression Risk', icon: HeartCrack },
];

const ResultsDashboardScreen: React.FC<ResultsDashboardScreenProps> = ({
  analysisResults,
  onStartNewAssessment,
  isAnalyzing,
  analysisProgress,
  isMobile,
}) => {
  const [expandedFeatures, setExpandedFeatures] = useState<Record<string, boolean>>({});
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [pdfDownloaded, setPdfDownloaded] = useState(false);

  const toggleFeatures = (key: string) => {
    setExpandedFeatures(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSaveReport = async () => {
    if (!analysisResults || isGeneratingPdf) return;

    setIsGeneratingPdf(true);
    setPdfDownloaded(false);
    try {
      const pdfBlob = await generateReport(analysisResults);
      const url = URL.createObjectURL(pdfBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'VocalGuard_Report.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setPdfDownloaded(true);
      setTimeout(() => setPdfDownloaded(false), 3000);
    } catch (err) {
      console.error('PDF generation failed:', err);
      alert('Failed to generate report. Make sure the backend server is running.');
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  if (isAnalyzing) {
    return (
      <div className="flex flex-col items-center justify-center h-full w-full animate-fade-in">
        <Card className="w-full max-w-md p-8 text-center">
          <Spinner size="lg" />
          <h2 className="text-2xl font-bold text-text mt-6 mb-3">Analyzing Your Voice...</h2>
          <p className="text-textSecondary mb-6">Please wait while we process your assessment.</p>
          <ProgressBar progress={analysisProgress} className="w-3/4 mx-auto" />
          <p className="text-textSecondary text-sm mt-2">{analysisProgress.toFixed(0)}% Complete</p>
        </Card>
      </div>
    );
  }

  if (!analysisResults) {
    return (
      <div className="flex flex-col items-center justify-center h-full w-full animate-fade-in">
        <Card className="w-full max-w-md p-8 text-center">
          <h2 className="text-2xl font-bold text-text mb-4">No Analysis Results Yet</h2>
          <p className="text-textSecondary mb-6">Start a new assessment to see your health insights.</p>
          <Button onClick={onStartNewAssessment}>
            <RefreshCcw className="mr-2" /> Start New Assessment
          </Button>
        </Card>
      </div>
    );
  }

  const { features_used } = analysisResults;

  return (
    <div className="flex flex-col items-center w-full h-full animate-fade-in">
      <h2 className="text-3xl font-bold text-text mb-8 text-center">Your VocalGuard Assessment</h2>

      <div className={twMerge(
        "grid gap-6 w-full",
        isMobile ? "grid-cols-1 max-w-md" : "grid-cols-2 lg:grid-cols-4 max-w-full"
      )}>
        {conditions.map((condition) => {
          const result = analysisResults[condition.key] as AnalysisResult;
          if (!result) return null; // Handle cases where a result might be missing

          return (
            <Card key={condition.key} className="flex flex-col justify-between hover:shadow-lg transition-shadow duration-300">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold text-text flex items-center">
                  {/* Using a generic icon for now, specific icons would be better */}
                  <condition.icon className="mr-2 text-primary" size={24} />
                  {condition.title}
                </h3>
                <RiskBadge level={result.level} />
              </div>
              <div className="mb-4">
                <p className="text-textSecondary text-sm mb-1">Confidence Score:</p>
                <ProgressBar progress={result.confidence} />
                <p className="text-textSecondary text-xs mt-1 text-right">{result.confidence.toFixed(1)}%</p>
              </div>
              <p className="text-text text-base mb-4 italic">"{result.reason}"</p>

              {/* Feature Breakdown Toggle */}
              <div className="border-t border-border pt-4 mt-auto">
                <button
                  onClick={() => toggleFeatures(condition.key)}
                  className="w-full flex justify-between items-center text-primary hover:text-primary/80 transition-colors duration-200 text-sm font-medium"
                >
                  <span>Feature Breakdown</span>
                  {expandedFeatures[condition.key] ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </button>
                {expandedFeatures[condition.key] && (
                  <div className="mt-3 text-textSecondary text-sm space-y-1 animate-fade-in">
                    {features_used && (
                      <>
                        {features_used.pitch_variation !== undefined && <p>Pitch Variation: {features_used.pitch_variation.toFixed(2)}</p>}
                        {features_used.jitter !== undefined && <p>Jitter: {features_used.jitter.toFixed(2)}</p>}
                        {features_used.energy !== undefined && <p>Energy: {features_used.energy.toFixed(2)}</p>}
                        {features_used.shimmer !== undefined && <p>Shimmer: {features_used.shimmer.toFixed(2)}</p>}
                        {features_used.mfcc_mean && <p>MFCC Mean (first 3): {features_used.mfcc_mean.slice(0, 3).map(f => f.toFixed(2)).join(', ')}...</p>}
                        {features_used.formants && <p>Formants (first 3): {features_used.formants.slice(0, 3).map(f => f.toFixed(0)).join(', ')}...</p>}
                      </>
                    )}
                    {!features_used && <p>No detailed features available.</p>}
                  </div>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      {/* AI Health Insight Section */}
      {analysisResults.ai_explanation && (
        <Card className="w-full max-w-4xl mt-8 relative overflow-hidden">
          <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-primary to-purple-400" />
          <div className="pl-4">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="text-primary" size={22} />
              <h3 className="text-xl font-bold text-text">AI Health Insight</h3>
              <span className="text-xs bg-primary/20 text-primary px-2 py-0.5 rounded-full font-medium">Powered by Gemini</span>
            </div>
            <div className="text-textSecondary text-sm leading-relaxed whitespace-pre-line">
              {analysisResults.ai_explanation}
            </div>
          </div>
        </Card>
      )}

      <div className="mt-10 flex flex-col sm:flex-row gap-4 w-full max-w-md">
        <Button onClick={onStartNewAssessment} className="flex-1 py-3">
          <RefreshCcw className="mr-2" /> Repeat Assessment
        </Button>
        <Button
          variant="secondary"
          className="flex-1 py-3"
          onClick={handleSaveReport}
          disabled={isGeneratingPdf}
        >
          {isGeneratingPdf ? (
            <><Spinner size="sm" /> Generating...</>
          ) : pdfDownloaded ? (
            <><Download className="mr-2" /> Downloaded!</>
          ) : (
            <><Save className="mr-2" /> Save Report</>
          )}
        </Button>
      </div>
    </div>
  );
};

export default ResultsDashboardScreen;

