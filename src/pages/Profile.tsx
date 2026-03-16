import React from 'react';
import { User, Shield, Activity, LogOut } from 'lucide-react';
import { useAuthStore } from '../services/authStore';
import { useNavigate } from 'react-router-dom';

const Profile: React.FC = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <div className="w-full max-w-lg mx-auto flex flex-col items-center">
      <div className="relative mb-6 mt-4">
        <div className="w-24 h-24 bg-primary/20 rounded-full flex flex-col flex-wrap justify-center content-center border border-primary/30">
          <User className="w-12 h-12 text-primary" />
        </div>
      </div>

      <h1 className="text-2xl font-bold mb-1">{user.name}</h1>
      <p className="text-gray-400 mb-8">{user.email}</p>

      <div className="w-full space-y-4">
        <div className="bg-surface border border-gray-800 rounded-2xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gray-800 flex items-center justify-center">
              <Activity className="w-5 h-5 text-gray-300" />
            </div>
            <div>
              <p className="font-medium text-white">Analysis History</p>
              <p className="text-sm text-gray-400">View past recordings</p>
            </div>
          </div>
          <button onClick={() => navigate('/history')} className="text-primary text-sm font-medium hover:underline">
            View All
          </button>
        </div>

        <div className="bg-surface border border-gray-800 rounded-2xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gray-800 flex items-center justify-center">
              <Shield className="w-5 h-5 text-gray-300" />
            </div>
            <div>
              <p className="font-medium text-white">Data Privacy</p>
              <p className="text-sm text-gray-400">Manage your data</p>
            </div>
          </div>
        </div>

        <button 
          onClick={handleLogout}
          className="w-full mt-6 flex items-center justify-center gap-2 py-4 rounded-xl text-red-500 bg-red-500/10 hover:bg-red-500/20 font-medium transition-colors border border-red-500/20"
        >
          <LogOut className="w-5 h-5" />
          Log Out
        </button>
      </div>
      
      <p className="text-center text-gray-500 text-xs mt-12 mb-4">
        VocalGuard Prototype v1.0.0
      </p>
    </div>
  );
};

export default Profile;
