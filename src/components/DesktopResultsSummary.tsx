import React from 'react';
import Card from './Card';
import { TrendingUp, TrendingDown, AlertTriangle, CheckCircle } from 'lucide-react';
import { twMerge } from 'tailwind-merge';

interface DesktopResultsSummaryProps {
  // This component will eventually display real-time AI prediction summaries.
  // For now, it's a placeholder.
  className?: string;
}

const mockSummaries = [
  { id: 1, condition: 'COPD', status: 'Low Risk', icon: CheckCircle, color: 'text-success' },
  { id: 2, condition: 'Anxiety', status: 'Moderate Risk', icon: AlertTriangle, color: 'text-warning' },
  { id: 3, condition: 'Parkinson’s', status: 'No Indication', icon: CheckCircle, color: 'text-success' },
  { id: 4, condition: 'Depression', status: 'High Risk', icon: TrendingUp, color: 'text-error' },
];

const DesktopResultsSummary: React.FC<DesktopResultsSummaryProps> = ({ className }) => {
  return (
    <Card className={twMerge("w-full p-4 flex flex-col gap-4", className)}>
      <h3 className="text-lg font-semibold text-text mb-2">Real-time AI Insights</h3>
      <div className="space-y-3">
        {mockSummaries.map(summary => (
          <div key={summary.id} className="flex items-center justify-between text-textSecondary text-sm">
            <div className="flex items-center gap-2">
              <summary.icon size={18} className={summary.color} />
              <span>{summary.condition}</span>
            </div>
            <span className={twMerge("font-medium", summary.color)}>{summary.status}</span>
          </div>
        ))}
      </div>
      <p className="text-xs text-textSecondary mt-4">
        *Summaries update during active analysis.
      </p>
    </Card>
  );
};

export default DesktopResultsSummary;
