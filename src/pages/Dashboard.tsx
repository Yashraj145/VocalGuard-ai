import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Mic, Activity, Clock, Lightbulb } from 'lucide-react';
import { useAuthStore } from '../services/authStore';
import { apiClient } from '../services/apiClient';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface HistoryItem {
  id: number;
  parkinson_score: number;
  depression_score: number;
  speech_disorder_score: number;
  created_at: string;
}

const VOCAL_TIPS = [
  "Stay hydrated! Drink plenty of water throughout the day to keep your vocal cords fully lubricated.",
  "Avoid clearing your throat constantly, as it slams vocal cords together. Take a sip of water instead.",
  "Give your voice a rest after extended periods of speaking or singing.",
  "Avoid excessive caffeine and alcohol, which can dehydrate your vocal folds.",
  "Warm up your voice before presentations or long conversations."
];

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [dailyTip, setDailyTip] = useState("");

  useEffect(() => {
    // Select a random tip on load
    setDailyTip(VOCAL_TIPS[Math.floor(Math.random() * VOCAL_TIPS.length)]);
    
    const fetchHistory = async () => {
      try {
        const response = await apiClient.get('/users/history');
        // Sort chronologically for the chart
        const sorted = response.data.sort((a: HistoryItem, b: HistoryItem) => 
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        );
        setHistory(sorted);
      } catch (error) {
        console.error('Failed to fetch history:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  // Format data for Recharts
  const chartData = history.map(item => ({
    date: new Date(item.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    "Parkinson's": Math.round(item.parkinson_score * 100),
    "Depression": Math.round(item.depression_score * 100),
    "Speech Disorder": Math.round(item.speech_disorder_score * 100)
  }));

  return (
    <div className="w-full flex flex-col space-y-6 animate-fade-in pb-20 md:pb-0">
      <header className="flex justify-between items-center mb-2">
        <div>
          <h1 className="text-2xl font-bold font-sans">Hello, {user?.name?.split(' ')[0] || 'User'} 👋</h1>
          <p className="text-gray-400 text-sm mt-1">Ready for your voice health check?</p>
        </div>
        <div className="w-12 h-12 bg-primary/20 rounded-full items-center justify-center cursor-pointer border border-primary/30 hidden md:flex" onClick={() => navigate('/profile')}>
          <span className="text-primary font-bold text-lg">{user?.name?.charAt(0) || 'U'}</span>
        </div>
      </header>

      {/* Main CTA */}
      <div 
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-primary-hover p-6 shadow-xl cursor-pointer hover:shadow-primary/20 hover:-translate-y-1 transition-all duration-300"
        onClick={() => navigate('/analyze')}
      >
        <div className="absolute -right-4 -top-4 w-32 h-32 bg-white opacity-10 rounded-full blur-2xl"></div>
        <div className="relative z-10">
          <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center mb-4 border border-white/20">
            <Mic className="text-white w-6 h-6" />
          </div>
          <h2 className="text-white text-xl font-bold mb-1">New Assessment</h2>
          <p className="text-white/80 text-sm mb-4">Check your vocal bio-markers with AI</p>
          <div className="flex items-center text-white text-sm font-medium">
            Start Recording <ArrowRight className="w-4 h-4 ml-1" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div 
          onClick={() => navigate('/history')}
          className="bg-surface border border-gray-800 rounded-2xl p-4 flex flex-col cursor-pointer hover:bg-gray-800/50 transition-colors"
        >
          <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center mb-3">
            <Clock className="w-4 h-4 text-blue-400" />
          </div>
          <h3 className="font-semibold mb-1">History</h3>
          <p className="text-xs text-gray-400">View past sessions</p>
        </div>
        <div 
          className="bg-surface border border-gray-800 rounded-2xl p-4 flex flex-col pt-5"
        >
          <div className="flex items-start">
             <Lightbulb className="w-5 h-5 text-yellow-400 mr-2 shrink-0 mt-0.5" />
             <div>
                <h3 className="font-semibold mb-1 text-sm text-yellow-100">Daily Tip</h3>
                <p className="text-xs text-gray-400 leading-relaxed">{dailyTip}</p>
             </div>
          </div>
        </div>
      </div>

      {/* Analytics Chart */}
      <div>
        <h3 className="font-semibold text-lg mb-4 flex items-center">
          <Activity className="w-5 h-5 mr-2 text-primary" />
          Health Trends
        </h3>
        <div className="bg-surface border border-gray-800 rounded-2xl p-4 md:p-6 shadow-lg">
          {loading ? (
             <div className="h-64 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
             </div>
          ) : history.length < 2 ? (
            <div className="h-64 flex flex-col items-center justify-center text-center">
              <p className="text-gray-400 text-sm mb-4">Complete at least two assessments to view your health trends over time.</p>
              <button 
                onClick={() => navigate('/analyze')}
                className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white text-sm font-medium border border-gray-700 rounded-xl transition-all"
              >
                Run assessment
              </button>
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 5, right: 20, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                  <XAxis dataKey="date" stroke="#888" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `${val}%`} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', borderRadius: '0.5rem' }}
                    itemStyle={{ fontSize: '14px' }}
                    formatter={(value: number) => [`${value}%`]}
                  />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                  <Line type="monotone" dataKey="Parkinson's" stroke="#ef4444" strokeWidth={2} dot={{ r: 3 }} activeDot={{ r: 5 }} />
                  <Line type="monotone" dataKey="Depression" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3 }} activeDot={{ r: 5 }} />
                  <Line type="monotone" dataKey="Speech Disorder" stroke="#eab308" strokeWidth={2} dot={{ r: 3 }} activeDot={{ r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
