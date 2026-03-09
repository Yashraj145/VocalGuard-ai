import React from 'react';
import { twMerge } from 'tailwind-merge';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
}

const Card: React.FC<CardProps> = ({ children, className, ...props }) => {
  return (
    <div
      className={twMerge(
        'bg-surface border border-border rounded-lg p-6 shadow-card', // Updated rounded-lg and shadow-card
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;
