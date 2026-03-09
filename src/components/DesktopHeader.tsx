import React from 'react';
import { Bell, Settings, UserCircle } from 'lucide-react'; // Example icons for desktop header

const DesktopHeader: React.FC = () => {
  return (
    <header className="w-full bg-surface p-4 flex justify-between items-center border-b border-border shadow-sm z-20">
      <h1 className="text-2xl font-bold text-text">VocalGuard AI Assessment</h1>
      <div className="flex items-center space-x-4">
        {/* <Bell className="text-textSecondary cursor-pointer hover:text-primary transition-colors" size={24} />
        <Settings className="text-textSecondary cursor-pointer hover:text-primary transition-colors" size={24} /> */}
        <UserCircle className="text-textSecondary cursor-pointer hover:text-primary transition-colors" size={28} />
      </div>
    </header>
  );
};

export default DesktopHeader;
