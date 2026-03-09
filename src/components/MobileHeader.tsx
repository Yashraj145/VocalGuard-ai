import React from 'react';
import { Menu, Bell } from 'lucide-react'; // Assuming Menu and Bell icons might be used for future expansion or notifications

const MobileHeader: React.FC = () => {
  return (
    <header className="w-full bg-background p-4 flex justify-between items-center shadow-nav z-20">
      <div className="flex items-center">
        {/* Placeholder for a menu icon if needed, currently not in Figma for mobile header */}
        {/* <Menu className="text-textSecondary mr-4" size={24} /> */}
        <h1 className="text-2xl font-bold text-primary">VocalGuard</h1>
      </div>
      {/* Placeholder for notifications or profile icon if needed */}
      {/* <Bell className="text-textSecondary" size={24} /> */}
    </header>
  );
};

export default MobileHeader;
