import React, { useState } from 'react';
import { db } from '../services/database';
import { User, UserRole, AuthLog, AuthEventType } from '../types';
import { PRODUCTION_MODEL_VERSION, ENSEMBLE_THRESHOLD } from '../services/ensembleClassifier';
import {
  Settings,
  Shield,
  Sliders,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Users,
  Lock,
  Download,
  Filter,
  Search,
  Clock,
  UserCheck
} from 'lucide-react';

interface SettingsViewProps {
  currentUser: User | null;
  onResetData: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  currentUser,
  onResetData
}) => {
  const [resetDone, setResetDone] = useState<boolean>(false);
  const [authLogFilter, setAuthLogFilter] = useState<'all' | 'register' | 'login' | 'logout'>('all');
  const [authSearch, setAuthSearch] = useState<string>('');

  const registeredUsers = db.getUsers();
  const authLogs = db.getAuthLogs();

  const handleReset = () => {
    if (confirm("Reset the application database to default seed data?")) {
      onResetData();
      setResetDone(true);
      setTimeout(() => setResetDone(false), 3000);
    }
  };

  const filteredLogs = authLogs.filter((log) => {
    const matchesType = authLogFilter === 'all' || log.event_type === authLogFilter;
    const matchesSearch =
      log.email.toLowerCase().includes(authSearch.toLowerCase()) ||
      log.details.toLowerCase().includes(authSearch.toLowerCase()) ||
      log.ip_address.toLowerCase().includes(authSearch.toLowerCase());
    return matchesType && matchesSearch;
  });

  const handleExportAuthLogs = () => {
    if (authLogs.length === 0) return;
    const headers = ['Log ID', 'Timestamp', 'Event Type', 'User Email', 'Role', 'Status', 'Human Verification', 'IP Address', 'Details'];
    const rows = authLogs.map(l => [
      `"${l.id}"`,
      `"${l.timestamp}"`,
      l.event_type.toUpperCase(),
      `"${l.email}"`,
      l.role,
      l.status.toUpperCase(),
      l.verification_method,
      `"${l.ip_address}"`,
      `"${l.details.replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', `sentinel_database_auth_logs_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const getEventBadge = (type: AuthEventType, status: 'success' | 'failed') => {
    if (status === 'failed') {
      return 'bg-rose-950 text-rose-300 border border-rose-800';
    }
    switch (type) {
      case 'register':
        return 'bg-indigo-950 text-indigo-300 border border-indigo-800';
      case 'login':
        return 'bg-emerald-950 text-emerald-300 border border-emerald-800';
      case 'logout':
        return 'bg-slate-800 text-slate-300 border border-slate-700';
      default:
        return 'bg-slate-800 text-slate-300';
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white flex items-center space-x-2">
          <Settings className="w-6 h-6 text-indigo-400" />
          <span>System Settings &amp; Database Access Control</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Operational thresholds, user registration records, and persistent authentication audit logs.
        </p>
      </div>

      {/* Top 2 Cards: ML & Security */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* ML Engine Calibration Card */}
        <div className="p-6 rounded-2xl bg-[#111625] border border-slate-800 space-y-4">
          <div className="flex items-center space-x-2 pb-3 border-b border-slate-800">
            <Sliders className="w-4 h-4 text-indigo-400" />
            <h2 className="text-sm font-semibold text-white">Detection Thresholds &amp; Hyperparameters</h2>
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between items-center p-3 rounded-xl bg-slate-900 border border-slate-800">
              <div>
                <div className="font-semibold text-slate-200">Ensemble Decision Threshold</div>
                <div className="text-[10px] text-slate-400">Calibrated strictly on validation split plateau</div>
              </div>
              <span className="font-mono font-bold text-indigo-400 text-sm">
                {ENSEMBLE_THRESHOLD}
              </span>
            </div>

            <div className="flex justify-between items-center p-3 rounded-xl bg-slate-900 border border-slate-800">
              <div>
                <div className="font-semibold text-slate-200">High Risk Classification Cutoff</div>
                <div className="text-[10px] text-slate-400">Triggers immediate isolation and warning banners</div>
              </div>
              <span className="font-mono font-bold text-rose-400 text-sm">&ge; 70</span>
            </div>

            <div className="flex justify-between items-center p-3 rounded-xl bg-slate-900 border border-slate-800">
              <div>
                <div className="font-semibold text-slate-200">Medium Risk Suspicious Cutoff</div>
                <div className="text-[10px] text-slate-400">Recommends secondary out-of-band verification</div>
              </div>
              <span className="font-mono font-bold text-amber-400 text-sm">&ge; 40</span>
            </div>

            <div className="flex justify-between items-center p-3 rounded-xl bg-slate-900 border border-slate-800">
              <div>
                <div className="font-semibold text-slate-200">Production Model Signature</div>
                <div className="text-[10px] text-slate-400">Dual Random Forest (300) + Gradient Boosting (100)</div>
              </div>
              <span className="font-mono text-emerald-400 text-xs">{PRODUCTION_MODEL_VERSION}</span>
            </div>
          </div>
        </div>

        {/* Security & Verification Configuration */}
        <div className="p-6 rounded-2xl bg-[#111625] border border-slate-800 space-y-4">
          <div className="flex items-center space-x-2 pb-3 border-b border-slate-800">
            <Shield className="w-4 h-4 text-emerald-400" />
            <h2 className="text-sm font-semibold text-white">Human Verification &amp; Security Controls</h2>
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between items-center p-3 rounded-xl bg-slate-900 border border-slate-800">
              <div>
                <div className="font-semibold text-slate-200">Single-Use Token Expiration (TTL)</div>
                <div className="text-[10px] text-slate-400">Tokens are consumed immediately upon authentication</div>
              </div>
              <span className="font-mono font-bold text-indigo-400 text-sm">120 sec</span>
            </div>

            <div className="flex justify-between items-center p-3 rounded-xl bg-slate-900 border border-slate-800">
              <div>
                <div className="font-semibold text-slate-200">Minimum Human Solve Time</div>
                <div className="text-[10px] text-slate-400">Enforces human latency protection against bot solves</div>
              </div>
              <span className="font-mono font-bold text-emerald-400 text-sm">&ge; 2.0 sec</span>
            </div>

            <div className="flex justify-between items-center p-3 rounded-xl bg-slate-900 border border-slate-800">
              <div>
                <div className="font-semibold text-slate-200">Authentic Role Profile</div>
                <div className="text-[10px] text-slate-400">Authentic credentials verified &bull; Role switching disabled</div>
              </div>
              <div className="flex items-center space-x-1.5">
                <span
                  className={`px-3 py-1 rounded-lg text-xs font-mono font-bold uppercase tracking-wider ${
                    currentUser?.role === 'admin'
                      ? 'bg-purple-950 text-purple-300 border border-purple-700/70 shadow-sm'
                      : 'bg-indigo-950 text-indigo-300 border border-indigo-700/70'
                  }`}
                >
                  {currentUser?.role === 'admin' ? 'Authentic Admin' : 'Security Analyst'}
                </span>
              </div>
            </div>

            <div className="flex justify-between items-center p-3 rounded-xl bg-slate-900 border border-slate-800">
              <div>
                <div className="font-semibold text-slate-200">Reset Local Database</div>
                <div className="text-[10px] text-slate-400">Restores initial analyses, benchmarks, and users</div>
              </div>
              <button
                onClick={handleReset}
                className="px-3 py-1.5 rounded-lg bg-rose-950/80 hover:bg-rose-900 text-rose-300 border border-rose-800/60 font-semibold text-xs flex items-center space-x-1 transition"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Reset Data</span>
              </button>
            </div>
            {resetDone && (
              <div className="text-emerald-400 text-xs flex items-center space-x-1 justify-end font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Database restored successfully!</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Database Tables (Admin Only) */}
      {currentUser?.role === 'admin' ? (
        <>
          {/* Database Table 1: Registered Users */}
          <div className="p-6 rounded-2xl bg-[#111625] border border-slate-800 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
          <div className="flex items-center space-x-2">
            <Users className="w-4 h-4 text-indigo-400" />
            <h2 className="text-sm font-semibold text-white">Database Table: users (Registered Accounts)</h2>
          </div>
          <span className="text-xs font-mono text-indigo-400">
            {registeredUsers.length} Users Stored
          </span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/80 text-slate-400 font-medium border-b border-slate-800">
              <tr>
                <th className="py-2.5 px-4">User ID</th>
                <th className="py-2.5 px-4">Email</th>
                <th className="py-2.5 px-4">Role</th>
                <th className="py-2.5 px-4">Registration Date</th>
                <th className="py-2.5 px-4">Last Login</th>
                <th className="py-2.5 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {registeredUsers.map((u) => (
                <tr key={u.id} className="hover:bg-slate-800/30 transition">
                  <td className="py-2.5 px-4 font-mono text-slate-500">#{u.id}</td>
                  <td className="py-2.5 px-4 font-mono font-medium text-slate-200">{u.email}</td>
                  <td className="py-2.5 px-4">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        u.role === 'admin'
                          ? 'bg-purple-950 text-purple-300 border border-purple-800'
                          : 'bg-indigo-950 text-indigo-300 border border-indigo-800'
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 text-slate-400 text-[11px] font-mono">
                    {new Date(u.created_at).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                  </td>
                  <td className="py-2.5 px-4 text-slate-400 text-[11px] font-mono">
                    {u.last_login
                      ? new Date(u.last_login).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })
                      : 'Never'}
                  </td>
                  <td className="py-2.5 px-4">
                    <span className="text-emerald-400 flex items-center space-x-1 font-semibold text-[11px]">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Active</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Database Table 2: Authentication Logs (Logins & Registers) */}
      <div className="p-6 rounded-2xl bg-[#111625] border border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
          <div className="flex items-center space-x-2">
            <Lock className="w-4 h-4 text-emerald-400" />
            <div>
              <h2 className="text-sm font-semibold text-white">Database Table: auth_logs (Logins &amp; Registrations)</h2>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Full forensic audit trail of all registered users, puzzle validations, and login sessions.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleExportAuthLogs}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 hover:bg-slate-800 text-slate-200 text-xs font-semibold transition"
            >
              <Download className="w-3.5 h-3.5 text-emerald-400" />
              <span>Export Auth Logs (CSV)</span>
            </button>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center space-x-1 bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs">
            {(['all', 'register', 'login', 'logout'] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setAuthLogFilter(mode)}
                className={`px-3 py-1 rounded-lg capitalize transition ${
                  authLogFilter === mode ? 'bg-indigo-600 text-white font-semibold' : 'text-slate-400 hover:text-white'
                }`}
              >
                {mode === 'all' ? `All Events (${authLogs.length})` : mode === 'register' ? 'Registers' : mode === 'login' ? 'Logins' : 'Logouts'}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={authSearch}
              onChange={(e) => setAuthSearch(e.target.value)}
              placeholder="Search user, IP, or details..."
              className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Logs Table */}
        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left text-xs font-sans">
            <thead className="bg-slate-900/80 text-slate-400 font-medium border-b border-slate-800">
              <tr>
                <th className="py-2.5 px-4">Timestamp</th>
                <th className="py-2.5 px-4">Event Type</th>
                <th className="py-2.5 px-4">Email</th>
                <th className="py-2.5 px-4">Role</th>
                <th className="py-2.5 px-4">Human Verification</th>
                <th className="py-2.5 px-4">IP Address</th>
                <th className="py-2.5 px-4">Audit Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-800/30 transition">
                  <td className="py-2.5 px-4 text-slate-400 font-mono text-[11px] whitespace-nowrap">
                    {new Date(log.timestamp).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                  </td>
                  <td className="py-2.5 px-4">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase font-mono ${getEventBadge(log.event_type, log.status)}`}>
                      {log.event_type}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 font-mono text-slate-200">{log.email}</td>
                  <td className="py-2.5 px-4 capitalize text-slate-400">{log.role}</td>
                  <td className="py-2.5 px-4 text-slate-300 font-mono text-[11px]">
                    {log.verification_method === 'picture_puzzle' ? '3x3 Picture Puzzle' : log.verification_method === 'accessible_math' ? 'Accessible Math' : 'Session Token'}
                  </td>
                  <td className="py-2.5 px-4 font-mono text-slate-400 text-[11px]">{log.ip_address}</td>
                  <td className="py-2.5 px-4 text-slate-300 text-[11px] max-w-[280px] truncate" title={log.details}>
                    {log.details}
                  </td>
                </tr>
              ))}
              {filteredLogs.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-slate-500">
                    No matching authentication log records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
        </>
      ) : (
        <div className="p-8 rounded-2xl bg-[#111625] border border-slate-800 text-center space-y-3">
          <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto text-slate-400">
            <Lock className="w-5 h-5 text-amber-400" />
          </div>
          <h3 className="text-sm font-semibold text-white">Database Access Restricted to Administrators</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
            Inspection of the user accounts and authentication audit logs database is restricted strictly to Administrator privileges. Analysts do not have permission to view login records.
          </p>
        </div>
      )}
    </div>
  );
};
