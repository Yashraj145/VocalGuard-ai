import React from 'react';
import { twMerge } from 'tailwind-merge';

interface RiskBadgeProps {
  level: 'Low' | 'Moderate' | 'High';
  className?: string;
}

const RiskBadge: React.FC<RiskBadgeProps> = ({ level, className }) => {
  let colorClass = '';
  switch (level) {
    case 'Low':
      colorClass = 'bg-success text-white';
      break;
    case 'Moderate':
      colorClass = 'bg-warning text-white';
      break;
    case 'High':
      colorClass = 'bg-error text-white';
      break;
    default:
      colorClass = 'bg-textSecondary text-white';
  }

  return (
    <span
      className={twMerge(
        'px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider',
        colorClass,
        className
      )}
    >
      {level}
    </span>
  );
};

export default RiskBadge;
