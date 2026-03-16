import React, { useState, useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import BottomNavBar from './components/BottomNavBar';
import DesktopLayout from './layouts/DesktopLayout';
import MobileHeader from './components/MobileHeader';
import GeminiChatbot from './components/GeminiChatbot';
import PrivacyNotice from './components/PrivacyNotice';
import { Toaster } from 'react-hot-toast';


const App: React.FC = () => {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Map route to activeTab for the BottomNavBar/SideNavBar
  const getActiveTab = () => {
    const path = location.pathname;
    if (path === '/') return 'home';
    if (path.startsWith('/analyze')) return 'record';
    if (path.startsWith('/results')) return 'results';
    if (path.startsWith('/profile')) return 'profile';
    if (path.startsWith('/history')) return 'history';
    return 'home';
  };

  const activeTab = getActiveTab() as any;

  const handleSetTab = (tab: string) => {
    switch (tab) {
      case 'home': navigate('/'); break;
      case 'record': navigate('/analyze'); break;
      case 'results': navigate('/history'); break; // Route to history by default
      case 'history': navigate('/history'); break;
      case 'profile': navigate('/profile'); break;
    }
  };

  if (isMobile) {
    return (
      <div className="min-h-screen bg-background font-sans text-text flex flex-col items-center relative overflow-hidden pb-20">
        <MobileHeader />
        <main className="flex-grow flex flex-col w-full max-w-md px-4 pt-4 z-10">
          <Outlet />
        </main>
        <PrivacyNotice />
        <BottomNavBar activeTab={activeTab} setActiveTab={handleSetTab} onRecordClick={() => navigate('/analyze')} />
        <GeminiChatbot />
        <Toaster position="top-center" toastOptions={{ duration: 3000 }} />
      </div>

    );
  }

  // Desktop Layout
  return (
    <DesktopLayout activeTab={activeTab} setActiveTab={handleSetTab}>
      <Outlet />
      <GeminiChatbot />
      <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
    </DesktopLayout>

  );
};

export default App;
