import React, { useState } from 'react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { UserCircle, Mail, Calendar, Globe, Lock, LogOut, ChevronDown } from 'lucide-react';
import { twMerge } from 'tailwind-merge';

const ProfileScreen: React.FC = () => {
  const [language, setLanguage] = useState('en');
  const [privacyConsent, setPrivacyConsent] = useState(true);

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setLanguage(e.target.value);
    // In a real app, this would update user preferences in backend
    alert(`Language changed to: ${e.target.value}`);
  };

  const handlePrivacyToggle = () => {
    setPrivacyConsent(prev => !prev);
    // In a real app, this would update user preferences in backend
    alert(`Privacy consent: ${!privacyConsent ? 'Enabled' : 'Disabled'}`);
  };

  const handleLogout = () => {
    alert('Logging out...');
    // In a real app, this would clear session and redirect
  };

  return (
    <div className="flex flex-col items-center w-full h-full animate-fade-in">
      <h2 className="text-3xl font-bold text-text mb-8">Your Profile</h2>

      <Card className="w-full max-w-2xl p-8">
        <div className="flex flex-col items-center mb-8">
          <UserCircle size={96} className="text-primary mb-4" />
          <h3 className="text-2xl font-bold text-text">John Doe</h3>
          <p className="text-textSecondary flex items-center mt-2">
            <Mail size={16} className="mr-2" /> john.doe@example.com
          </p>
          <p className="text-textSecondary flex items-center mt-1">
            <Calendar size={16} className="mr-2" /> 30 years old
          </p>
        </div>

        <div className="space-y-6">
          {/* Language Selection */}
          <div>
            <h4 className="text-xl font-semibold text-text mb-3 flex items-center">
              <Globe size={20} className="mr-2 text-primary" /> Language
            </h4>
            <div className="relative">
              <select
                value={language}
                onChange={handleLanguageChange}
                className="block w-full bg-background border border-border text-text rounded-lg py-3 px-4 pr-8 leading-tight focus:outline-none focus:border-primary appearance-none"
              >
                <option value="en">English</option>
                <option value="es">Español</option>
                <option value="fr">Français</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-textSecondary">
                <ChevronDown size={20} />
              </div>
            </div>
          </div>

          {/* Privacy Settings */}
          <div>
            <h4 className="text-xl font-semibold text-text mb-3 flex items-center">
              <Lock size={20} className="mr-2 text-primary" /> Privacy Settings
            </h4>
            <div className="flex items-center justify-between bg-background p-4 rounded-lg border border-border">
              <p className="text-text">Allow voice data processing</p>
              <label htmlFor="privacy-toggle" className="flex items-center cursor-pointer">
                <div className="relative">
                  <input
                    type="checkbox"
                    id="privacy-toggle"
                    className="sr-only"
                    checked={privacyConsent}
                    onChange={handlePrivacyToggle}
                  />
                  <div className={twMerge(
                    "block w-14 h-8 rounded-full transition-colors duration-300",
                    privacyConsent ? "bg-primary" : "bg-textSecondary"
                  )}></div>
                  <div className={twMerge(
                    "dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform duration-300",
                    privacyConsent ? "translate-x-6" : "translate-x-0"
                  )}></div>
                </div>
              </label>
            </div>
            <p className="text-textSecondary text-sm mt-2">
              This controls whether your voice data is processed for analysis. Disabling this will prevent assessments.
            </p>
          </div>

          {/* Logout Button */}
          <div className="pt-6 border-t border-border mt-8">
            <Button onClick={handleLogout} variant="danger" className="w-full py-3">
              <LogOut className="mr-2" /> Log Out
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default ProfileScreen;
