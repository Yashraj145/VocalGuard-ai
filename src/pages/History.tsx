import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, ChevronRight, Activity } from 'lucide-react';
import { apiClient } from '../services/apiClient';
import toast from 'react-hot-toast';

const scoreToLevel = (score: number): string => {
  if (score >= 0.6) return 'High';
  if (score >= 0.3) return 'Moderate';
  return 'Low';
};

const levelColor = (level: string): string => {
  switch (level) {
    case 'High': return 'text-red-400 bg-red-500/10';
    case 'Moderate': return 'text-yellow-400 bg-yellow-500/10';
    default: return 'text-green-400 bg-green-500/10';
  }
};

const History: React.FC = () => {
  const navigate = useNavigate();
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await apiClient.get('/users/history');
        setHistory(response.data);
      } catch (err) {
        toast.error('Failed to load history');
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  if (loading) return <div className="p-8 text-center text-gray-400">Loading history...</div>;

  return (
    <div className="w-full flex flex-col space-y-6 pb-20 md:pb-0 animate-fade-in">
      <header className="mb-2">
        <h1 className="text-2xl font-bold font-sans flex items-center">
          <Clock className="w-6 h-6 mr-2 text-primary" />
          Analysis History
        </h1>
        <p className="text-gray-400 text-sm mt-1">Review your past voice health screenings.</p>
      </header>

      <div className="space-y-4">
        {history.length === 0 ? (
          <div className="bg-surface border border-gray-800 rounded-2xl p-8 text-center shadow-lg">
            <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <Activity className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-gray-300 font-medium mb-1">No previous analyses</p>
            <p className="text-gray-500 text-sm">Your recorded sessions will appear here.</p>
          </div>
        ) : (
          history.map((item) => {
            const pLevel = scoreToLevel(item.parkinson_score);
            const dLevel = scoreToLevel(item.depression_score);
            const sLevel = scoreToLevel(item.speech_disorder_score);
            return (
              <div 
                key={item.id}
                onClick={() => navigate(`/results/${item.id}`)}
                className="bg-surface border border-gray-800 rounded-2xl p-5 shadow-sm cursor-pointer hover:border-primary/50 hover:bg-gray-800/50 transition-all flex justify-between items-center group"
              >
                <div>
                  <p className="text-white font-medium mb-2">{new Date(item.created_at).toLocaleDateString()}</p>
                  <div className="flex flex-wrap gap-2">
                    <span className={`text-xs px-2 py-1 rounded-lg font-medium ${levelColor(pLevel)}`}>
                      Parkinson's: {pLevel}
                    </span>
                    <span className={`text-xs px-2 py-1 rounded-lg font-medium ${levelColor(dLevel)}`}>
                      Depression: {dLevel}
                    </span>
                    <span className={`text-xs px-2 py-1 rounded-lg font-medium ${levelColor(sLevel)}`}>
                      Speech: {sLevel}
                    </span>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-500 group-hover:text-primary transition-colors" />
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default History;
