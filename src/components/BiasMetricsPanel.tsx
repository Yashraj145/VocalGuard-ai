import React from 'react';
import { Scan, TrendingUp, TrendingDown, AlertTriangle } from 'lucide-react';
import { twMerge } from 'tailwind-merge';

interface Attribution {
  feature: string;
  value: number;
  attribution: number;
  category: 'pathology' | 'demographic';
}

interface BiasMetricsPanelProps {
  attributions: Attribution[];
}

const FEATURE_LABELS: Record<string, string> = {
  jitter: 'Jitter (Voice Instability)',
  shimmer: 'Shimmer (Amplitude Variation)',
  hnr: 'HNR (Harmonics-to-Noise)',
  energy: 'Energy (Signal Strength)',
  zcr: 'Zero Crossing Rate',
  spectral_centroid: 'Spectral Centroid',
  pitch_mean: 'Pitch Mean (Baseline)',
  pitch_min: 'Pitch Min',
  pitch_max: 'Pitch Max',
};

const BiasMetricsPanel: React.FC<BiasMetricsPanelProps> = ({ attributions }) => {
  // Fix 2: Normalize against SUM not MAX for credible percentage display
  const totalAttribution = attributions.reduce((sum, a) => sum + Math.abs(a.attribution), 0);
  const normalizedAttrs = totalAttribution > 0
    ? attributions.map(a => ({
        ...a,
        displayPct: Math.round((Math.abs(a.attribution) / totalAttribution) * 100),
      }))
    : attributions.map(a => ({ ...a, displayPct: 0 }));

  const pathologyAttrs = normalizedAttrs.filter(a => a.category === 'pathology');
  const demographicAttrs = normalizedAttrs.filter(a => a.category === 'demographic');

  const avgPathology = pathologyAttrs.length > 0
    ? pathologyAttrs.reduce((sum, a) => sum + a.displayPct, 0) / pathologyAttrs.length
    : 0;
  const avgDemographic = demographicAttrs.length > 0
    ? demographicAttrs.reduce((sum, a) => sum + a.displayPct, 0) / demographicAttrs.length
    : 0;

  const isIndependent = avgDemographic < avgPathology;

  // Fix 1: Check if any demographic feature is in top 3 by attribution
  const sorted = [...normalizedAttrs].sort((a, b) => b.displayPct - a.displayPct);
  const demographicInTop3 = sorted.slice(0, 3).some(f => f.category === 'demographic');

  return (
    <div className="bg-surface border border-gray-800 rounded-3xl p-6 shadow-xl">
      <div className="flex items-center gap-3 mb-5">
        <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center">
          <Scan className="w-5 h-5 text-indigo-400" />
        </div>
        <div>
          <h3 className="font-bold text-white text-lg">Feature Attribution (XAI)</h3>
          <p className="text-xs text-gray-400 mt-0.5">
            Shows which features drove the prediction — pathology markers should dominate.
          </p>
        </div>
      </div>

      {/* Fix 1: Only ONE banner — never both at the same time */}
      {demographicInTop3 ? (
        <div className="rounded-xl p-3 mb-5 flex items-center gap-3 border bg-amber-500/10 border-amber-500/30">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
          <p className="text-sm font-medium text-amber-300">
            Bias Alert: A demographic feature appears in the top 3 attribution drivers. This prediction may be influenced by non-pathological characteristics.
          </p>
        </div>
      ) : (
        <div className={twMerge(
          "rounded-xl p-3 mb-5 flex items-center gap-3 border",
          isIndependent
            ? "bg-emerald-500/10 border-emerald-500/20"
            : "bg-red-500/10 border-red-500/20"
        )}>
          {isIndependent ? (
            <TrendingUp className="w-5 h-5 text-emerald-400 shrink-0" />
          ) : (
            <TrendingDown className="w-5 h-5 text-red-400 shrink-0" />
          )}
          <p className={twMerge("text-sm font-medium", isIndependent ? "text-emerald-300" : "text-red-300")}>
            {isIndependent
              ? "Prediction is driven by pathology markers, not demographics."
              : "Warning: Demographic features have high influence on the prediction."
            }
          </p>
        </div>
      )}

      {/* Attribution Bars — Green for PATHOLOGY, Red for DEMOGRAPHIC */}
      <div className="space-y-3">
        {sorted.slice(0, 8).map((attr) => (
          <div key={attr.feature} className="group">
            <div className="flex justify-between items-center mb-1">
              <div className="flex items-center gap-2">
                <span className={twMerge(
                  "w-2 h-2 rounded-full shrink-0",
                  attr.category === 'pathology' ? 'bg-emerald-400' : 'bg-red-400'
                )} />
                <span className="text-xs text-gray-300">
                  {FEATURE_LABELS[attr.feature] || attr.feature}
                </span>
                {/* Category Badge */}
                <span className={twMerge(
                  "text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded",
                  attr.category === 'pathology'
                    ? 'bg-emerald-500/20 text-emerald-400'
                    : 'bg-red-500/20 text-red-400'
                )}>
                  {attr.category === 'pathology' ? 'PATHOLOGY' : 'DEMOGRAPHIC'}
                </span>
              </div>
              <span className="text-xs text-gray-500 tabular-nums">
                {attr.displayPct}%
              </span>
            </div>
            <div className="w-full bg-black/40 rounded-full h-1.5 overflow-hidden">
              <div
                className={twMerge(
                  "h-1.5 rounded-full transition-all duration-500",
                  attr.category === 'pathology' ? 'bg-emerald-400' : 'bg-red-400'
                )}
                style={{ width: `${attr.displayPct}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-6 mt-5 pt-4 border-t border-gray-800">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
          <span className="text-xs text-gray-400">Pathology Marker</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-red-400" />
          <span className="text-xs text-gray-400">Demographic Feature</span>
        </div>
      </div>
    </div>
  );
};

export default BiasMetricsPanel;
