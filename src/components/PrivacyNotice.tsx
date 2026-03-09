import React, { useState, useEffect } from 'react';
import { XCircle } from 'lucide-react';
import { twMerge } from 'tailwind-merge';

const PrivacyNotice: React.FC = () => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const hasDismissed = localStorage.getItem('vocalguard_privacy_dismissed');
    if (hasDismissed) {
      setIsVisible(false);
    }
  }, []);

  const handleDismiss = () => {
    setIsVisible(false);
    localStorage.setItem('vocalguard_privacy_dismissed', 'true');
  };

  if (!isVisible) return null;

  return (
    <div
      className={twMerge(
        "fixed bottom-0 left-0 right-0 bg-surface text-textSecondary p-4 text-center text-sm border-t border-border shadow-lg z-40",
        "flex items-center justify-center md:justify-between flex-wrap gap-2" // Responsive adjustments
      )}
    >
      <p className="flex-grow">
        <strong className="text-primary">Privacy Notice:</strong> We do not store your voice. All analysis is done locally or temporarily for processing only.
      </p>
      <button
        onClick={handleDismiss}
        className="text-textSecondary hover:text-primary transition-colors duration-200 flex items-center gap-1 px-2 py-1 rounded-md"
        aria-label="Dismiss privacy notice"
      >
        <XCircle size={18} />
        <span className="hidden sm:inline">Dismiss</span>
      </button>
    </div>
  );
};

export default PrivacyNotice;
