import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Mic, Activity, Clock, Lightbulb, ShieldCheck, BarChart3 } from 'lucide-react';
import { useAuthStore } from '../services/authStore';
import { apiClient } from '../services/apiClient';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, ReferenceLine } from 'recharts';

interface HistoryItem {
  id: number;
  parkinson_score: number;
  depression_score: number;
  speech_disorder_score: number;
  fairness_score: number | null;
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
  const [chartMode, setChartMode] = useState<'health' | 'fairness'>('health');

  useEffect(() => {
    setDailyTip(VOCAL_TIPS[Math.floor(Math.random() * VOCAL_TIPS.length)]);
    
    const fetchHistory = async () => {
      try {
        const response = await apiClient.get('/users/history');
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

  const chartData = history.map(item => ({
    date: new Date(item.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    "Parkinson's": Math.round(item.parkinson_score * 100),
    "Depression": Math.round(item.depression_score * 100),
    "Speech Disorder": Math.round(item.speech_disorder_score * 100),
    "Fairness": item.fairness_score != null ? Math.round(item.fairness_score * 100) : null,
  }));

  // Compute average fairness score
  const fairnessScores = history
    .filter(h => h.fairness_score != null)
    .map(h => h.fairness_score as number);
  const avgFairness = fairnessScores.length > 0
    ? Math.round((fairnessScores.reduce((a, b) => a + b, 0) / fairnessScores.length) * 100)
    : null;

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
          <p className="text-white/80 text-sm mb-4">Check your vocal bio-markers with AI + Fairness Analysis</p>
          <div className="flex items-center text-white text-sm font-medium">
            Start Recording <ArrowRight className="w-4 h-4 ml-1" />
          </div>
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-3 gap-4">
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

        {/* Fairness Summary Card */}
        <div className="bg-surface border border-gray-800 rounded-2xl p-4 flex flex-col">
          <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center mb-3">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <h3 className="font-semibold mb-1 text-sm">Avg Fairness</h3>
          {avgFairness !== null ? (
            <p className="text-lg font-bold text-emerald-400">{avgFairness}%</p>
          ) : (
            <p className="text-xs text-gray-400">Run an assessment</p>
          )}
        </div>

        <div className="bg-surface border border-gray-800 rounded-2xl p-4 flex flex-col pt-5">
          <div className="flex items-start">
             <Lightbulb className="w-5 h-5 text-yellow-400 mr-2 shrink-0 mt-0.5" />
             <div>
                <h3 className="font-semibold mb-1 text-sm text-yellow-100">Daily Tip</h3>
                <p className="text-xs text-gray-400 leading-relaxed">{dailyTip}</p>
             </div>
          </div>
        </div>
      </div>

      {/* Chart with Toggle */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-lg flex items-center">
            <Activity className="w-5 h-5 mr-2 text-primary" />
            {chartMode === 'health' ? 'Health Trends' : 'Bias Drift Timeline'}
          </h3>
          <div className="flex bg-surface border border-gray-800 rounded-xl overflow-hidden">
            <button
              onClick={() => setChartMode('health')}
              className={`px-3 py-1.5 text-xs font-medium transition-colors ${
                chartMode === 'health' ? 'bg-primary text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              Health
            </button>
            <button
              onClick={() => setChartMode('fairness')}
              className={`px-3 py-1.5 text-xs font-medium transition-colors ${
                chartMode === 'fairness' ? 'bg-emerald-600 text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              Fairness
            </button>
          </div>
        </div>
        <div className="bg-surface border border-gray-800 rounded-2xl p-4 md:p-6 shadow-lg">
          {loading ? (
             <div className="h-64 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
             </div>
          ) : history.length < 2 ? (
            <div className="h-64 flex flex-col items-center justify-center text-center">
              <p className="text-gray-400 text-sm mb-4">Complete at least two assessments to view your trends over time.</p>
              <button 
                onClick={() => navigate('/analyze')}
                className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white text-sm font-medium border border-gray-700 rounded-xl transition-all"
              >
                Run assessment
              </button>
            </div>
          ) : chartMode === 'health' ? (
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
          ) : (
            /* Fairness / Bias Drift Chart */
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 5, right: 20, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                  <XAxis dataKey="date" stroke="#888" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `${val}%`} domain={[0, 100]} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', borderRadius: '0.5rem' }}
                    itemStyle={{ fontSize: '14px' }}
                    formatter={(value: number) => [`${value}%`]}
                  />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                  {/* Fairness concern threshold at 90% */}
                  <ReferenceLine y={90} stroke="#f59e0b" strokeDasharray="5 5" label={{ value: 'Fair (90%)', fill: '#f59e0b', fontSize: 10, position: 'right' }} />
                  {/* Confidence Guard cutoff at 75% — below this triggers "Unreliable" */}
                  <ReferenceLine y={75} stroke="#ef4444" strokeDasharray="4 3" label={{ value: 'Unreliable (75%)', fill: '#ef4444', fontSize: 10, position: 'right' }} />
                  <Line
                    type="monotone"
                    dataKey="Fairness"
                    stroke="#10b981"
                    strokeWidth={3}
                    dot={{ r: 4, fill: '#10b981' }}
                    activeDot={{ r: 6 }}
                    connectNulls
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
        {chartMode === 'fairness' && (
          <p className="text-xs text-gray-500 mt-2 text-center">
            Fairness should stay above 90% (amber). Below 75% (red) triggers clinician override.
            A drop indicates the model may be developing demographic bias.
          </p>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
