import React from 'react';
import { ShieldCheck, ShieldAlert, AlertTriangle } from 'lucide-react';
import { twMerge } from 'tailwind-merge';

interface FairnessScoreCardProps {
  fairnessScore: number; // 0.0 - 1.0
  biasFlags?: string[];
  equalizedOddsDiff?: number;
  demographicParityDiff?: number;
}

const FairnessScoreCard: React.FC<FairnessScoreCardProps> = ({
  fairnessScore,
  biasFlags = [],
  equalizedOddsDiff,
  demographicParityDiff,
}) => {
  const percentage = Math.round(fairnessScore * 100);
  const hasBias = biasFlags.length > 0;

  const getLevel = () => {
    if (fairnessScore >= 0.9) return 'High';
    if (fairnessScore >= 0.7) return 'Moderate';
    return 'Low';
  };

  const level = getLevel();

  const config = {
    High: {
      border: 'border-emerald-500/30',
      bg: 'from-emerald-900/40 to-teal-900/40',
      icon: <ShieldCheck className="w-6 h-6 text-emerald-400" />,
      badgeBg: 'bg-emerald-500/20 text-emerald-400',
      progressBg: 'bg-emerald-400',
      glow: 'bg-emerald-500/10',
      label: 'Fair Model',
      desc: 'Prediction is demographically independent.',
    },
    Moderate: {
      border: 'border-yellow-500/30',
      bg: 'from-yellow-900/40 to-amber-900/40',
      icon: <AlertTriangle className="w-6 h-6 text-yellow-400" />,
      badgeBg: 'bg-yellow-500/20 text-yellow-400',
      progressBg: 'bg-yellow-400',
      glow: 'bg-yellow-500/10',
      label: 'Caution',
      desc: 'Some demographic sensitivity detected.',
    },
    Low: {
      border: 'border-red-500/30',
      bg: 'from-red-900/40 to-rose-900/40',
      icon: <ShieldAlert className="w-6 h-6 text-red-400" />,
      badgeBg: 'bg-red-500/20 text-red-400',
      progressBg: 'bg-red-400',
      glow: 'bg-red-500/10',
      label: 'Bias Detected',
      desc: 'Prediction may be influenced by demographics.',
    },
  };

  const c = config[level];

  const getMetricColor = (value: number, threshold: number) => {
    return value <= threshold ? 'text-emerald-400' : 'text-red-400';
  };

  return (
    <div className={twMerge(
      "relative overflow-hidden rounded-3xl border p-6 shadow-xl",
      `bg-gradient-to-br ${c.bg} ${c.border}`
    )}>
      <div className={twMerge("absolute -top-10 -right-10 w-32 h-32 rounded-full blur-3xl", c.glow)} />
      
      <div className="relative z-10">
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-black/30 flex items-center justify-center backdrop-blur-sm">
              {c.icon}
            </div>
            <div>
              <h3 className="font-bold text-white text-lg">Fairness Score</h3>
              <p className="text-xs text-gray-400 mt-0.5">{c.desc}</p>
            </div>
          </div>
          <span className={twMerge("text-xs font-bold px-3 py-1 rounded-full", c.badgeBg)}>
            {c.label}
          </span>
        </div>

        {/* Score Display */}
        <div className="flex items-end gap-2 mb-3">
          <span className="text-4xl font-black text-white tabular-nums">{percentage}</span>
          <span className="text-lg text-gray-400 mb-1">%</span>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-black/40 rounded-full h-2 overflow-hidden mb-4">
          <div
            className={twMerge("h-2 rounded-full transition-all duration-700 ease-out", c.progressBg)}
            style={{ width: `${percentage}%` }}
          />
        </div>

        {/* Fix 3: Metric Detail Rows — fill empty space */}
        <div className="space-y-2.5 pt-2 border-t border-white/10">
          {equalizedOddsDiff != null && (
            <div className="flex justify-between items-center">
              <span className="text-xs text-gray-400">Equalized Odds Diff</span>
              <span className="text-xs font-medium">
                <span className={getMetricColor(equalizedOddsDiff, 0.05)}>
                  {equalizedOddsDiff.toFixed(4)}
                </span>
                <span className="text-gray-600 ml-1">/ 0.05</span>
              </span>
            </div>
          )}

          {demographicParityDiff != null && (
            <div className="flex justify-between items-center">
              <span className="text-xs text-gray-400">Demographic Parity Diff</span>
              <span className="text-xs font-medium">
                <span className={getMetricColor(demographicParityDiff, 0.05)}>
                  {demographicParityDiff.toFixed(4)}
                </span>
                <span className="text-gray-600 ml-1">/ 0.05</span>
              </span>
            </div>
          )}

          <div className="flex justify-between items-center">
            <span className="text-xs text-gray-400">Bias flags raised</span>
            <span className={twMerge(
              "text-xs font-medium",
              biasFlags.length === 0 ? 'text-emerald-400' : 'text-red-400'
            )}>
              {biasFlags.length === 0 ? 'None' : biasFlags.length}
            </span>
          </div>
        </div>

        {/* Bias Flag Tags */}
        {hasBias && (
          <div className="flex flex-wrap gap-2 mt-3">
            {biasFlags.map((flag, idx) => (
              <span
                key={idx}
                className="text-xs px-2 py-1 rounded-lg bg-red-500/15 text-red-300 border border-red-500/20"
              >
                ⚠ {flag.replace(/_/g, ' ')}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default FairnessScoreCard;
