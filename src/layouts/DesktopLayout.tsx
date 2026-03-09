import React from 'react';
import SideNavBar from '../components/SideNavBar';
import DesktopHeader from '../components/DesktopHeader';
import PrivacyNotice from '../components/PrivacyNotice';

interface DesktopLayoutProps {
  children: React.ReactNode;
  activeTab: 'home' | 'record' | 'results' | 'history' | 'profile';
  setActiveTab: (tab: 'home' | 'record' | 'results' | 'history' | 'profile') => void;
}

const DesktopLayout: React.FC<DesktopLayoutProps> = ({ children, activeTab, setActiveTab }) => {
  return (
    <div className="flex min-h-screen bg-background font-sans text-text overflow-hidden">
      <SideNavBar activeTab={activeTab} setActiveTab={setActiveTab} />
      <div className="flex flex-col flex-grow">
        <DesktopHeader />
        <main className="flex-grow p-8 overflow-y-auto relative z-10">
          {children}
        </main>
        <PrivacyNotice />
      </div>
    </div>
  );
};

export default DesktopLayout;
