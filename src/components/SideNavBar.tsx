import React from 'react';
import { Home, History, User, Mic, BarChart2 } from 'lucide-react';
import { twMerge } from 'tailwind-merge';

interface SideNavBarProps {
  activeTab: 'home' | 'record' | 'results' | 'history' | 'profile';
  setActiveTab: (tab: 'home' | 'record' | 'results' | 'history' | 'profile') => void;
}

const SideNavBar: React.FC<SideNavBarProps> = ({ activeTab, setActiveTab }) => {
  const navItems = [
    { name: 'Home', icon: Home, tab: 'home' },
    { name: 'Record', icon: Mic, tab: 'record' },
    { name: 'Results', icon: BarChart2, tab: 'results' },
    { name: 'History', icon: History, tab: 'history' },
    { name: 'Profile', icon: User, tab: 'profile' },
  ];

  return (
    <nav className="w-64 bg-surface border-r border-border p-4 flex flex-col shadow-lg z-30">
      <div className="mb-8 mt-4">
        <h2 className="text-3xl font-bold text-primary text-center">VocalGuard</h2>
      </div>
      <ul className="flex-grow space-y-2">
        {navItems.map((item) => (
          <li key={item.name}>
            <button
              onClick={() => setActiveTab(item.tab)}
              className={twMerge(
                "flex items-center w-full p-3 rounded-lg text-textSecondary hover:bg-primary/20 hover:text-primary transition-colors duration-200",
                activeTab === item.tab && "bg-primary/30 text-primary font-semibold"
              )}
            >
              <item.icon size={20} className="mr-3" />
              <span>{item.name}</span>
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-auto pt-4 border-t border-border text-textSecondary text-sm text-center">
        <p>&copy; {new Date().getFullYear()} VocalGuard. All rights reserved.</p>
      </div>
    </nav>
  );
};

export default SideNavBar;
