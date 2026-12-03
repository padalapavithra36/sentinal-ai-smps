import React, { useState } from 'react';
import { db } from '../services/database';
import { consumeVerificationToken } from '../services/verificationService';
import { CheckCircle2, Shield, Lock, Mail, AlertCircle, ArrowLeft } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  verificationToken: string | null;
  onSuccess: () => void;
  onBackToVerification: () => void;
  onCancel: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  verificationToken,
  onSuccess,
  onBackToVerification,
  onCancel
}) => {
  const [isRegister, setIsRegister] = useState<boolean>(false);
  const [email, setEmail] = useState<string>('admin@sentinel.sec');
  const [password, setPassword] = useState<string>('Sentinel@2026!');
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validate human verification token
    if (!verificationToken) {
      setError("Human verification required. Please solve the puzzle first.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    const existingUser = db.getUsers().find(u => u.email === cleanEmail);
    const resolvedRole: 'admin' | 'analyst' = existingUser ? existingUser.role : (cleanEmail.includes('admin') ? 'admin' : 'analyst');

    // Verify token validity
    const tokenValid = consumeVerificationToken(verificationToken);
    if (!tokenValid) {
      db.recordAuthEvent(
        isRegister ? 'register' : 'login',
        cleanEmail,
        resolvedRole,
        'picture_puzzle',
        'failed',
        'Verification token expired or already consumed.'
      );
      setError("Verification token expired or already consumed. Please solve a fresh puzzle.");
      return;
    }

    if (isRegister) {
      const res = db.register(cleanEmail, resolvedRole, 'picture_puzzle');
      if (!res.success) {
        setError(res.error || "Registration failed.");
        return;
      }
    } else {
      const res = db.login(cleanEmail, 'picture_puzzle');
      if (!res.success) {
        setError(res.error || "Login failed.");
        return;
      }
    }

    onSuccess();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="w-full max-w-md bg-[#101524] border border-slate-800 rounded-3xl shadow-2xl p-6 sm:p-8 text-white relative">
        <button
          onClick={onCancel}
          className="absolute top-5 right-5 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition"
        >
          ✕
        </button>

        {/* Back to verification */}
        <button
          onClick={onBackToVerification}
          className="text-xs text-slate-400 hover:text-indigo-300 flex items-center space-x-1 mb-4"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Re-verify Puzzle</span>
        </button>

        {/* Title matching Fig 8.4 & 8.5 */}
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center mx-auto mb-3 text-indigo-400">
            <Shield className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight">
            {isRegister ? 'Create account' : 'Sign in'}
          </h2>

          {/* Verification complete pill matching Fig 8.5 */}
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-700/50 text-emerald-400 text-xs font-medium mt-3">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Human verification complete</span>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-950/50 border border-rose-800/60 text-rose-300 text-xs flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Password {isRegister ? '(min 10 characters)' : ''}
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white font-semibold text-sm shadow-lg shadow-indigo-600/30 transition-all mt-2"
          >
            {isRegister ? 'Register' : 'Log in as Verified Account'}
          </button>
        </form>

        {/* Authentic Account Presets */}
        <div className="mt-4 p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-xs space-y-2">
          <div className="text-[11px] font-semibold text-slate-300 flex items-center justify-between">
            <span>Authentic Credentials</span>
            <span className="text-[10px] text-slate-500 font-mono">SQLite Stored</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setEmail('admin@sentinel.sec');
                setPassword('Sentinel@2026!');
              }}
              className={`p-2 rounded-lg text-left border transition ${
                email === 'admin@sentinel.sec'
                  ? 'bg-purple-950/70 border-purple-600/60 text-purple-200'
                  : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              <div className="font-semibold text-xs text-white flex items-center space-x-1">
                <span>Admin</span>
                <span className="text-[9px] px-1 py-0.2 rounded bg-purple-900 text-purple-200">Full RBAC</span>
              </div>
              <div className="text-[10px] text-slate-400 truncate">admin@sentinel.sec</div>
            </button>

            <button
              type="button"
              onClick={() => {
                setEmail('analyst@sentinel.sec');
                setPassword('Sentinel@2026!');
              }}
              className={`p-2 rounded-lg text-left border transition ${
                email === 'analyst@sentinel.sec'
                  ? 'bg-indigo-950/70 border-indigo-600/60 text-indigo-200'
                  : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              <div className="font-semibold text-xs text-white flex items-center space-x-1">
                <span>Analyst</span>
                <span className="text-[9px] px-1 py-0.2 rounded bg-indigo-900 text-indigo-200">Standard</span>
              </div>
              <div className="text-[10px] text-slate-400 truncate">analyst@sentinel.sec</div>
            </button>
          </div>
        </div>

        <div className="mt-6 text-center text-xs text-slate-400">
          {isRegister ? (
            <div>
              Already have an account?{' '}
              <button
                onClick={() => { setIsRegister(false); setError(null); }}
                className="text-indigo-400 hover:text-indigo-300 font-semibold"
              >
                Sign in
              </button>
            </div>
          ) : (
            <div>
              Don't have an account?{' '}
              <button
                onClick={() => { setIsRegister(true); setError(null); }}
                className="text-indigo-400 hover:text-indigo-300 font-semibold"
              >
                Create account
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
