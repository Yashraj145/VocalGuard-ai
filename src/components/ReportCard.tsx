import React from 'react';
import { twMerge } from 'tailwind-merge';

interface ReportCardProps {
  title: string;
  score: number; // 0.0 - 1.0 probability
}

/** Convert a 0.0-1.0 probability score to a risk level */
const scoreToLevel = (score: number): string => {
  if (score >= 0.6) return 'High';
  if (score >= 0.3) return 'Moderate';
  return 'Low';
};

const ReportCard: React.FC<ReportCardProps> = ({ title, score }) => {
  const level = scoreToLevel(score);
  const percentage = Math.round(score * 100);

  const getColors = () => {
    switch (level) {
      case 'Low':
        return 'bg-green-500/10 text-green-400 border-green-500/20 border';
      case 'Moderate':
        return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20 border';
      case 'High':
        return 'bg-red-500/10 text-red-400 border-red-500/20 border';
      default:
        return 'bg-gray-800 text-gray-400 border-gray-700 border';
    }
  };

  const getProgressColor = () => {
    switch (level) {
      case 'Low': return 'bg-green-400';
      case 'Moderate': return 'bg-yellow-400';
      case 'High': return 'bg-red-400';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className={twMerge("rounded-2xl p-5 flex flex-col justify-between", getColors())}>
      <div className="flex justify-between items-start mb-4">
        <h3 className="font-bold font-sans text-white text-lg">{title}</h3>
        <span className="text-sm font-bold px-3 py-1 bg-black/40 rounded-full backdrop-blur-md">
          {level}
        </span>
      </div>
      
      <div>
        <div className="flex justify-between text-xs mb-1.5 opacity-80">
          <span>Risk Score</span>
          <span>{percentage}%</span>
        </div>
        <div className="w-full bg-black/40 rounded-full h-1.5 overflow-hidden">
          <div 
            className={twMerge("h-1.5 rounded-full transition-all duration-500", getProgressColor())} 
            style={{ width: `${percentage}%` }}
          ></div>
        </div>
      </div>
    </div>
  );
};

export default ReportCard;
