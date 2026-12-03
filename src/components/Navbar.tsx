import React from 'react';
import { Shield, ShieldAlert, Cpu, UserCheck, RefreshCw, LogOut, FileText } from 'lucide-react';
import { User, UserRole } from '../types';
import { PRODUCTION_MODEL_VERSION } from '../services/ensembleClassifier';

interface NavbarProps {
  currentUser: User | null;
  onLogout: () => void;
  onResetData: () => void;
  onGoLanding?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  onLogout,
  onResetData,
  onGoLanding
}) => {
  return (
    <header className="h-16 border-b border-slate-800 bg-[#0b0f19]/90 backdrop-blur-md sticky top-0 z-40 px-4 sm:px-6 flex items-center justify-between">
      {/* Brand logo & title */}
      <div
        onClick={onGoLanding}
        className={`flex items-center space-x-3 ${onGoLanding ? 'cursor-pointer group' : ''}`}
        title={onGoLanding ? "Return to Landing Page" : undefined}
      >
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform">
          <Shield className="w-5 h-5 text-white" />
        </div>
        <div>
          <div className="flex items-center space-x-2">
            <span className="font-extrabold text-lg tracking-wider text-white group-hover:text-indigo-300 transition-colors">SENTINEL</span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-indigo-950/80 text-indigo-300 border border-indigo-700/50">
              v2.1
            </span>
          </div>
          <p className="text-[11px] text-slate-400 hidden sm:block">
            AI-Generated Phishing &amp; BEC Detection Engine
          </p>
        </div>
      </div>

      {/* Center status badge: active model */}
      <div className="hidden md:flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-slate-900/80 border border-slate-800">
        <Cpu className="w-4 h-4 text-emerald-400 animate-pulse" />
        <span className="text-xs text-slate-400">Ensemble Model:</span>
        <span className="text-xs font-mono font-medium text-emerald-400">{PRODUCTION_MODEL_VERSION}</span>
        <span className="inline-block w-2 h-2 rounded-full bg-emerald-400"></span>
      </div>

      {/* Right user controls & actions */}
      <div className="flex items-center space-x-3">
        {/* Reset demo data */}
        <button
          onClick={onResetData}
          className="p-1.5 text-slate-400 hover:text-slate-200 rounded-lg hover:bg-slate-800 transition"
          title="Reset sample database to default state"
        >
          <RefreshCw className="w-4 h-4" />
        </button>

        {currentUser ? (
          <div className="flex items-center space-x-3 pl-2 border-l border-slate-800">
            {/* Authentic role indicator */}
            <span
              className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-lg uppercase tracking-wider ${
                currentUser.role === 'admin'
                  ? 'bg-purple-950 text-purple-300 border border-purple-700/70 shadow-sm shadow-purple-950/50'
                  : 'bg-indigo-950 text-indigo-300 border border-indigo-700/70'
              }`}
            >
              {currentUser.role === 'admin' ? 'Authentic Admin' : 'Analyst'}
            </span>

            {/* User display */}
            <div className="flex items-center space-x-2">
              <div
                className={`w-8 h-8 rounded-full border flex items-center justify-center text-xs font-bold ${
                  currentUser.role === 'admin'
                    ? 'bg-purple-950/80 border-purple-700 text-purple-200'
                    : 'bg-slate-800 border-slate-700 text-slate-300'
                }`}
              >
                {currentUser.email.charAt(0).toUpperCase()}
              </div>
              <div className="hidden sm:block text-left text-xs">
                <div className="font-medium text-slate-200 truncate max-w-[140px]">{currentUser.email}</div>
                <div className="text-[10px] text-slate-400">Verified Session</div>
              </div>
            </div>

            {/* Logout button */}
            <button
              onClick={onLogout}
              className="p-1.5 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-slate-800 transition"
              title="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={onLogout}
            className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white transition shadow-sm"
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>Sign In</span>
          </button>
        )}
      </div>
    </header>
  );
};
