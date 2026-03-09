import React from 'react';
import { twMerge } from 'tailwind-merge';

interface ProgressBarProps {
  progress: number; // 0-100
  label?: string;
  className?: string;
}

const ProgressBar: React.FC<ProgressBarProps> = ({ progress, label, className }) => {
  const clampedProgress = Math.max(0, Math.min(100, progress));

  const progressColor = clampedProgress > 75 ? 'bg-error' :
                        clampedProgress > 50 ? 'bg-warning' :
                        clampedProgress > 25 ? 'bg-primary' : 'bg-primary/70'; // Use primary for mid-range, primary/70 for low

  return (
    <div className={twMerge("w-full", className)}>
      {label && (
        <div className="flex justify-between text-sm text-textSecondary mb-1">
          <span>{label}</span>
          <span>{clampedProgress.toFixed(0)}%</span>
        </div>
      )}
      <div className="w-full bg-border rounded-full h-2.5 overflow-hidden">
        <div
          className={twMerge("h-full rounded-full transition-all duration-500 ease-out", progressColor)}
          style={{ width: `${clampedProgress}%` }}
        ></div>
      </div>
    </div>
  );
};

export default ProgressBar;
