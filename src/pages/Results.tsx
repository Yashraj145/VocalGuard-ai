import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Download, ShieldAlert, CheckCircle2, AlertTriangle } from 'lucide-react';
import { apiClient } from '../services/apiClient';
import ReportCard from '../components/ReportCard';
import FairnessScoreCard from '../components/FairnessScoreCard';
import CounterfactualResults from '../components/CounterfactualResults';
import BiasMetricsPanel from '../components/BiasMetricsPanel';
import FairnessCertificate from '../components/FairnessCertificate';
import ConfidenceGuard from '../components/ConfidenceGuard';
import toast from 'react-hot-toast';

interface AnalysisData {
  id: number;
  parkinson_score: number;
  depression_score: number;
  speech_disorder_score: number;
  ai_explanation: string;
  created_at: string;
  fairness_score: number | null;
  fairness_certificate_json: string | null;
  counterfactual_results_json: string | null;
  demographic_metadata_json: string | null;
}

const Results: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [data, setData] = useState<AnalysisData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalysis = async () => {
      try {
        const response = await apiClient.get('/users/history');
        const found = response.data.find((item: any) => item.id.toString() === id);
        if (found) {
          setData(found);
        } else {
          toast.error("Analysis not found");
          navigate('/history');
        }
      } catch (err) {
        toast.error("Failed to load results");
      } finally {
        setLoading(false);
      }
    };
    if (id) {
      fetchAnalysis();
    } else {
      navigate(-1);
    }
  }, [id, navigate]);

  const handleDownloadPDF = async () => {
    try {
      const response = await apiClient.post(`/analysis/report/${id}`, {}, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `VocalGuard_Report_${id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
    } catch (err) {
      toast.error('Failed to download PDF report');
    }
  };

  if (loading) return <div className="p-8 text-center text-gray-400">Loading results...</div>;
  if (!data) return null;

  // Parse fairness JSON data
  const fairnessCertificate = data.fairness_certificate_json
    ? JSON.parse(data.fairness_certificate_json)
    : null;

  const counterfactualData = data.counterfactual_results_json
    ? JSON.parse(data.counterfactual_results_json)
    : null;

  const biasFlags = fairnessCertificate?.bias_flags || [];
  const featureAttributions = fairnessCertificate?.xai_top_features
    ? fairnessCertificate.xai_top_features.map((f: any) => ({
        feature: f.feature,
        value: 0,
        attribution: f.attribution,
        category: f.category,
      }))
    : [];

  const aggregate = counterfactualData?.aggregate || { fairness_score: 0, max_delta: 0 };

  return (
    <div className="w-full flex flex-col space-y-6 pb-20 md:pb-0 animate-fade-in fade-in-up">
      <header className="flex justify-between items-center mb-2">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center text-gray-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-5 h-5 mr-1" />
          Back
        </button>
        <button 
          onClick={handleDownloadPDF}
          className="flex items-center text-primary text-sm font-medium hover:underline bg-primary/10 px-3 py-1.5 rounded-lg"
        >
          <Download className="w-4 h-4 mr-2" />
          PDF Report
        </button>
      </header>

      {/* Clinician Review Banner — Task 2.2 */}
      <div className="bg-yellow-900/30 border border-yellow-500/40 rounded-lg p-3 text-yellow-200 text-sm flex items-start gap-2">
        <AlertTriangle className="w-5 h-5 text-yellow-400 shrink-0 mt-0.5" />
        <p>
          <strong>Decision support tool only.</strong> This AI result requires clinician
          review before any medical action is taken. Not for autonomous diagnosis.
        </p>
      </div>

      {/* Confidence / Reliability Banner */}
      {data.fairness_score != null && (
        <ConfidenceGuard 
          fairnessScore={data.fairness_score} 
          maxDelta={aggregate.max_delta} 
        />
      )}

      <div>
        <h1 className="text-2xl font-bold font-sans">Analysis Results</h1>
        <p className="text-gray-400 text-sm mt-1">Recorded on {new Date(data.created_at).toLocaleDateString()}</p>
      </div>

      {/* === HERO: Counterfactual Bias Test Results — Moved ABOVE Risk Scores (Task 2.1) === */}
      {counterfactualData && counterfactualData.profile_results && (
        <CounterfactualResults
          originalScores={counterfactualData.original_scores}
          profileResults={counterfactualData.profile_results}
          aggregate={counterfactualData.aggregate}
        />
      )}

      {/* Risk Assessment + Fairness Score — Side by Side on Desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Risk Assessment Card */}
        <div className="bg-surface border border-gray-800 rounded-3xl p-6 shadow-xl relative overflow-hidden">
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-primary/10 rounded-full blur-3xl"></div>
          <h2 className="text-lg font-bold mb-4 flex items-center relative z-10">
            <ShieldAlert className="w-5 h-5 text-primary mr-2" />
            Risk Assessment
          </h2>
          
          <div className="grid grid-cols-1 gap-4 relative z-10">
            <ReportCard title="Parkinson's" score={data.parkinson_score} />
            <ReportCard title="Depression" score={data.depression_score} />
            <ReportCard title="Speech Disorder" score={data.speech_disorder_score} />
          </div>
        </div>

        {/* Fairness Score Card */}
        {data.fairness_score != null && (
          <FairnessScoreCard
            fairnessScore={data.fairness_score}
            biasFlags={biasFlags}
            equalizedOddsDiff={fairnessCertificate?.equalized_odds_diff}
            demographicParityDiff={fairnessCertificate?.demographic_parity_diff}
          />
        )}
      </div>

      {/* Feature Attribution (XAI) */}
      {featureAttributions.length > 0 && (
        <BiasMetricsPanel attributions={featureAttributions} />
      )}

      {/* AI Insight Card */}
      <div className="bg-gradient-to-br from-indigo-900/40 to-purple-900/40 border border-indigo-500/20 rounded-3xl p-6 shadow-xl">
        <h2 className="text-lg font-bold mb-4 flex items-center text-indigo-300">
          <CheckCircle2 className="w-5 h-5 mr-2" />
          AI Health Insight
        </h2>
        <div className="text-gray-300 text-sm leading-relaxed space-y-4">
          {data.ai_explanation?.split('\n').map((paragraph, idx) => (
             <p key={idx}>{paragraph}</p>
          ))}
        </div>
      </div>

      {/* Fairness Certificate (JSON) */}
      {fairnessCertificate && (
        <FairnessCertificate certificate={fairnessCertificate} />
      )}

      {/* Disclaimer */}
      <div className="text-center text-xs text-gray-600 py-4 border-t border-gray-800">
        For clinician review, not autonomous diagnosis. VocalGuard is a decision support tool.
      </div>
    </div>
  );
};

export default Results;
