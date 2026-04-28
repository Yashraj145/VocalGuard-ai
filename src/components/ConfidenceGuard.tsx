import React from 'react';
import { AlertCircle, ShieldCheck, Info, UserCheck } from 'lucide-react';
import { twMerge } from 'tailwind-merge';

interface ConfidenceGuardProps {
  fairnessScore: number;
  maxDelta: number;
}

const ConfidenceGuard: React.FC<ConfidenceGuardProps> = ({ fairnessScore, maxDelta }) => {
  const isUnreliable = fairnessScore < 0.75 || maxDelta > 0.15;
  const isPerfect = fairnessScore >= 0.95;

  return (
    <div className={twMerge(
      "w-full rounded-2xl p-5 border-2 animate-fade-in mb-6",
      isUnreliable 
        ? "bg-red-500/10 border-red-500/50 text-red-200" 
        : isPerfect 
          ? "bg-emerald-500/10 border-emerald-500/50 text-emerald-200"
          : "bg-blue-500/10 border-blue-500/50 text-blue-200"
    )}>
      <div className="flex items-start gap-4">
        <div className="mt-1">
          {isUnreliable ? (
            <AlertCircle className="w-6 h-6 text-red-400" />
          ) : isPerfect ? (
            <ShieldCheck className="w-6 h-6 text-emerald-400" />
          ) : (
            <Info className="w-6 h-6 text-blue-400" />
          )}
        </div>
        
        <div className="flex-grow">
          <div className="flex justify-between items-center mb-1">
            <h3 className="font-bold text-lg">
              {isUnreliable ? "Clinician Override Required" : "High Confidence Prediction"}
            </h3>
            <span className={twMerge(
                "text-xs font-black uppercase tracking-widest px-2 py-0.5 rounded",
                isUnreliable ? "bg-red-500 text-white" : "bg-emerald-500 text-white"
            )}>
              {isUnreliable ? "Unreliable" : "Stable"}
            </span>
          </div>
          
          <p className="text-sm opacity-90 leading-relaxed">
            {isUnreliable ? (
              <>
                <strong>Reason:</strong> Our Bias Engine detected high <strong>Demographic Sensitivity</strong>. 
                The model's output changed by {Math.round(maxDelta * 100)}% when simulating different demographic profiles. 
                This prediction may be influenced by your pitch, accent, or age rather than actual vocal pathology.
              </>
            ) : (
              <>
                This prediction is demographically stable. The model's output remained consistent 
                across all counterfactual tests, indicating that the risk score is likely based on 
                true vocal bio-markers.
              </>
            )}
          </p>

          <div className="mt-4 flex items-center gap-4 text-xs font-medium">
            <div className="flex items-center gap-1.5">
              <div className={twMerge("w-2 h-2 rounded-full", isUnreliable ? "bg-red-400" : "bg-emerald-400")} />
              Fairness: {Math.round(fairnessScore * 100)}%
            </div>
            <div className="flex items-center gap-1.5">
              <div className={twMerge("w-2 h-2 rounded-full", maxDelta > 0.15 ? "bg-red-400" : "bg-emerald-400")} />
              Max Variance: ±{Math.round(maxDelta * 100)}%
            </div>
            {isUnreliable && (
              <div className="ml-auto flex items-center gap-1 text-red-400 underline cursor-help">
                <UserCheck className="w-3 h-3" />
                Manual Audit Needed
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfidenceGuard;
