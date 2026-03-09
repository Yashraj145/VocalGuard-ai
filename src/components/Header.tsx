import React from 'react';
import { Mic, Shield } from 'lucide-react'; // Using Lucide for icons
import { twMerge } from 'tailwind-merge';

interface HeaderProps {
  title?: string;
  className?: string;
}

const Header: React.FC<HeaderProps> = ({ title, className }) => {
  return (
    <header className={twMerge("w-full flex items-center justify-center py-4 px-4", className)}>
      {title ? (
        <h1 className="text-2xl font-bold text-text">{title}</h1>
      ) : (
        <div className="flex items-center gap-2">
          {/* VocalGuard Logo - Shield with Mic */}
          <div className="relative w-8 h-8 flex items-center justify-center">
            <Shield size={32} className="text-primary absolute" />
            <Mic size={16} className="text-white absolute z-10" style={{ transform: 'translateY(1px)' }} />
          </div>
          <h1 className="text-xl font-bold text-text">VocalGuard</h1>
        </div>
      )}
    </header>
  );
};

export default Header;
