import React from 'react';
import { Home, Mic, BarChart2, User } from 'lucide-react';
import { twMerge } from 'tailwind-merge';

interface BottomNavBarProps {
  activeTab: 'home' | 'record' | 'results' | 'profile';
  setActiveTab: (tab: 'home' | 'record' | 'results' | 'profile') => void;
  onRecordClick: () => void; // For the central record button
}

const BottomNavBar: React.FC<BottomNavBarProps> = ({ activeTab, setActiveTab, onRecordClick }) => {
  const navItems = [
    { name: 'Home', icon: Home, tab: 'home' },
    { name: 'Record', icon: Mic, tab: 'record', isCentral: true }, // Mark as central for special styling
    { name: 'Results', icon: BarChart2, tab: 'results' },
    { name: 'Profile', icon: User, tab: 'profile' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-surface border-t border-border shadow-nav z-50">
      <div className="flex justify-around items-center h-16 max-w-md mx-auto">
        {navItems.map((item) => (
          <button
            key={item.name}
            onClick={() => (item.isCentral ? onRecordClick() : setActiveTab(item.tab as any))}
            className={twMerge(
              "flex flex-col items-center justify-center text-sm font-medium transition-colors duration-200",
              item.isCentral
                ? "relative -top-6 w-16 h-16 rounded-full bg-primary text-white shadow-lg flex items-center justify-center transform hover:scale-110 transition-transform duration-300 ease-out"
                : "flex-1 py-2 text-textSecondary hover:text-primary",
              activeTab === item.tab && !item.isCentral && "text-primary"
            )}
          >
            <item.icon
              size={item.isCentral ? 28 : 24}
              className={twMerge(item.isCentral ? "text-white" : "text-current")}
            />
            {!item.isCentral && <span className="mt-1">{item.name}</span>}
          </button>
        ))}
      </div>
    </nav>
  );
};

export default BottomNavBar;
