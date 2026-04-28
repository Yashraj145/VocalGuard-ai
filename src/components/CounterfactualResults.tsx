import React, { useState } from 'react';
import { BarChart3, ChevronDown, ChevronUp, CheckCircle, XCircle } from 'lucide-react';
import { twMerge } from 'tailwind-merge';

interface ProfileResult {
  profile: string;
  label: string;
  scores: { parkinson_score: number; depression_score: number; speech_disorder_score: number };
  deltas: { parkinson_score: number; depression_score: number; speech_disorder_score: number };
  max_delta: number;
  is_fair: boolean;
}

interface CounterfactualResultsProps {
  originalScores: { parkinson_score: number; depression_score: number; speech_disorder_score: number };
  profileResults: ProfileResult[];
  aggregate: {
    mean_delta: number;
    max_delta: number;
    fairness_score: number;
    profiles_tested: number;
    profiles_fair: number;
  };
}

const CounterfactualResults: React.FC<CounterfactualResultsProps> = ({
  originalScores,
  profileResults,
  aggregate,
}) => {
  const [expanded, setExpanded] = useState(false);

  const formatScore = (s: number) => `${Math.round(s * 100)}%`;
  const formatDelta = (d: number) => {
    const val = Math.round(d * 100);
    if (val === 0) return '±0%';
    return `±${val}%`;
  };

  return (
    <div className="bg-surface border border-gray-800 rounded-3xl p-6 shadow-xl">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-500/20 flex items-center justify-center">
            <BarChart3 className="w-5 h-5 text-violet-400" />
          </div>
          <div className="text-left">
            <h3 className="font-bold text-white text-lg">Counterfactual Bias Test</h3>
            <p className="text-xs text-gray-400 mt-0.5">
              {aggregate.profiles_fair}/{aggregate.profiles_tested} demographic profiles passed
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className={twMerge(
            "text-xs font-bold px-3 py-1 rounded-full",
            aggregate.profiles_fair === aggregate.profiles_tested
              ? "bg-emerald-500/20 text-emerald-400"
              : "bg-yellow-500/20 text-yellow-400"
          )}>
            {aggregate.profiles_fair === aggregate.profiles_tested ? 'All Passed' : 'Review Needed'}
          </span>
          {expanded ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
        </div>
      </button>

      {expanded && (
        <div className="mt-6 space-y-4 animate-fade-in">
          {/* Summary Stats */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-black/30 rounded-xl p-3 text-center">
              <p className="text-xs text-gray-400">Avg Delta</p>
              <p className="text-lg font-bold text-white">{formatDelta(aggregate.mean_delta)}</p>
            </div>
            <div className="bg-black/30 rounded-xl p-3 text-center">
              <p className="text-xs text-gray-400">Max Delta</p>
              <p className="text-lg font-bold text-white">{formatDelta(aggregate.max_delta)}</p>
            </div>
            <div className="bg-black/30 rounded-xl p-3 text-center">
              <p className="text-xs text-gray-400">Profiles Fair</p>
              <p className="text-lg font-bold text-white">{aggregate.profiles_fair}/{aggregate.profiles_tested}</p>
            </div>
          </div>

          {/* Per-Profile Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-gray-400 text-xs border-b border-gray-800">
                  <th className="text-left py-2 px-3">Profile</th>
                  <th className="text-center py-2 px-3">Parkinson's</th>
                  <th className="text-center py-2 px-3">Depression</th>
                  <th className="text-center py-2 px-3">Speech</th>
                  <th className="text-center py-2 px-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {/* Original row */}
                <tr className="border-b border-gray-800/50 bg-violet-500/5">
                  <td className="py-2.5 px-3 font-semibold text-violet-300">Original</td>
                  <td className="text-center py-2.5 px-3 text-white">{formatScore(originalScores.parkinson_score)}</td>
                  <td className="text-center py-2.5 px-3 text-white">{formatScore(originalScores.depression_score)}</td>
                  <td className="text-center py-2.5 px-3 text-white">{formatScore(originalScores.speech_disorder_score)}</td>
                  <td className="text-center py-2.5 px-3">—</td>
                </tr>
                {/* Counterfactual rows */}
                {profileResults.map((result) => (
                  <tr key={result.profile} className="border-b border-gray-800/50 hover:bg-white/5 transition-colors">
                    <td className="py-2.5 px-3 text-gray-300">{result.label}</td>
                    <td className="text-center py-2.5 px-3">
                      <span className="text-white">{formatScore(result.scores.parkinson_score)}</span>
                      <span className={twMerge("text-xs ml-1", result.deltas.parkinson_score > 0.05 ? "text-red-400" : "text-gray-500")}>
                        ({formatDelta(result.deltas.parkinson_score)})
                      </span>
                    </td>
                    <td className="text-center py-2.5 px-3">
                      <span className="text-white">{formatScore(result.scores.depression_score)}</span>
                      <span className={twMerge("text-xs ml-1", result.deltas.depression_score > 0.05 ? "text-red-400" : "text-gray-500")}>
                        ({formatDelta(result.deltas.depression_score)})
                      </span>
                    </td>
                    <td className="text-center py-2.5 px-3">
                      <span className="text-white">{formatScore(result.scores.speech_disorder_score)}</span>
                      <span className={twMerge("text-xs ml-1", result.deltas.speech_disorder_score > 0.05 ? "text-red-400" : "text-gray-500")}>
                        ({formatDelta(result.deltas.speech_disorder_score)})
                      </span>
                    </td>
                    <td className="text-center py-2.5 px-3">
                      {result.is_fair ? (
                        <CheckCircle className="w-5 h-5 text-emerald-400 inline" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-400 inline" />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-xs text-gray-500 text-center mt-2">
            Each row shows what the model predicts when the voice is pitch/tempo shifted to simulate a different demographic.
            Scores should remain stable if the model is unbiased.
          </p>
        </div>
      )}
    </div>
  );
};

export default CounterfactualResults;
