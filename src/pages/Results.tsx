import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Download, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { apiClient } from '../services/apiClient';
import ReportCard from '../components/ReportCard';
import toast from 'react-hot-toast';

interface AnalysisData {
  id: number;
  parkinson_score: number;
  depression_score: number;
  speech_disorder_score: number;
  ai_explanation: string;
  created_at: string;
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

      <div>
        <h1 className="text-2xl font-bold font-sans">Analysis Results</h1>
        <p className="text-gray-400 text-sm mt-1">Recorded on {new Date(data.created_at).toLocaleDateString()}</p>
      </div>

      {/* Overview Card */}
      <div className="bg-surface border border-gray-800 rounded-3xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-primary/10 rounded-full blur-3xl"></div>
        <h2 className="text-lg font-bold mb-4 flex items-center relative z-10">
          <ShieldAlert className="w-5 h-5 text-primary mr-2" />
          Risk Assessment
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 relative z-10">
          <ReportCard title="Parkinson's" score={data.parkinson_score} />
          <ReportCard title="Depression" score={data.depression_score} />
          <ReportCard title="Speech Disorder" score={data.speech_disorder_score} />
        </div>
      </div>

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
    </div>
  );
};

export default Results;
