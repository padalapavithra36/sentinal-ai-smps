import React, { useState } from 'react';
import { db } from '../services/database';
import { User, UserRole, AuthLog, AuthEventType } from '../types';
import {
  Users,
  Lock,
  Download,
  Search,
  CheckCircle2,
  XCircle,
  Clock,
  ShieldCheck,
  UserCheck,
  Filter,
  RefreshCw,
  Key,
  ShieldAlert
} from 'lucide-react';

interface AuthDatabaseViewProps {
  userRole?: UserRole;
  onOpenAuth?: () => void;
}

export const AuthDatabaseView: React.FC<AuthDatabaseViewProps> = ({
  userRole = 'analyst',
  onOpenAuth
}) => {
  const [filterMode, setFilterMode] = useState<'all' | 'login' | 'register' | 'logout'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Access Guard: only Admin can see the login database
  if (userRole !== 'admin') {
    return (
      <div className="p-8 sm:p-12 rounded-2xl bg-[#111625] border border-slate-800 text-center max-w-lg mx-auto my-12 space-y-5">
        <div className="w-16 h-16 rounded-2xl bg-rose-950/60 border border-rose-800/60 flex items-center justify-center mx-auto text-rose-400">
          <Lock className="w-8 h-8" />
        </div>
        <div>
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-rose-400 px-2.5 py-1 rounded bg-rose-950 border border-rose-800">
            HTTP 403 Forbidden &bull; RBAC Policy
          </span>
          <h2 className="text-xl font-bold text-white mt-3">Authentic Administrator Required</h2>
          <p className="text-xs text-slate-400 leading-relaxed mt-2">
            The database of user registrations, logins, and authentication audit logs is restricted strictly to verified Administrators (<span className="text-purple-300 font-mono">admin@sentinel.sec</span>). Role switching is prohibited; authentic credentials must be verified.
          </p>
        </div>

        {onOpenAuth && (
          <div className="pt-2">
            <button
              onClick={onOpenAuth}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-lg shadow-purple-600/30 transition flex items-center space-x-2 mx-auto"
            >
              <Key className="w-3.5 h-3.5" />
              <span>Log in with Administrator Credentials</span>
            </button>
          </div>
        )}
      </div>
    );
  }

  const registeredUsers = db.getUsers();
  const authLogs = db.getAuthLogs();

  const totalLogins = authLogs.filter((l) => l.event_type === 'login').length;
  const totalRegisters = registeredUsers.length;
  const failedLogins = authLogs.filter((l) => l.status === 'failed').length;

  const filteredLogs = authLogs.filter((log) => {
    const matchesFilter = filterMode === 'all' || log.event_type === filterMode;
    const matchesSearch =
      log.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.details.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.ip_address.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.role.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const handleExportCSV = () => {
    if (authLogs.length === 0) return;
    const headers = ['Log ID', 'Timestamp', 'Event Type', 'User Email', 'Role', 'Status', 'Human Verification', 'IP Address', 'Forensic Details'];
    const rows = authLogs.map((l) => [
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

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', `sentinel_database_logins_and_registers_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center space-x-2">
            <Lock className="w-6 h-6 text-emerald-400" />
            <span>Database: User Logins &amp; Registrations</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Permanent forensic storage of all registered user accounts, human verification challenges, and login session histories.
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-lg shadow-emerald-600/20 transition"
        >
          <Download className="w-4 h-4" />
          <span>Export Database Logs (CSV)</span>
        </button>
      </div>

      {/* 4 Summary Metric KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-[#111625] border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1.5">
            <span>Registered Accounts</span>
            <div className="p-1.5 rounded-lg bg-indigo-950/60 text-indigo-400">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-white tracking-tight">{totalRegisters}</div>
          <div className="text-[11px] text-slate-500 mt-1">Stored in SQLite `users` table</div>
        </div>

        <div className="p-5 rounded-2xl bg-[#111625] border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1.5">
            <span>Total Login Sessions</span>
            <div className="p-1.5 rounded-lg bg-emerald-950/60 text-emerald-400">
              <Key className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-emerald-400 tracking-tight">{totalLogins}</div>
          <div className="text-[11px] text-slate-500 mt-1">Authenticated via single-use token</div>
        </div>

        <div className="p-5 rounded-2xl bg-[#111625] border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1.5">
            <span>Human Verifications</span>
            <div className="p-1.5 rounded-lg bg-purple-950/60 text-purple-400">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-purple-400 tracking-tight">{authLogs.length}</div>
          <div className="text-[11px] text-slate-500 mt-1">Picture puzzle &amp; math challenges</div>
        </div>

        <div className="p-5 rounded-2xl bg-[#111625] border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1.5">
            <span>Failed Access Attempts</span>
            <div className="p-1.5 rounded-lg bg-rose-950/60 text-rose-400">
              <XCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-rose-400 tracking-tight">{failedLogins}</div>
          <div className="text-[11px] text-slate-500 mt-1">Expired tokens / bad credentials</div>
        </div>
      </div>

      {/* Database Table 1: users */}
      <div className="p-6 rounded-2xl bg-[#111625] border border-slate-800 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center space-x-2">
            <Users className="w-4 h-4 text-indigo-400" />
            <h2 className="text-sm font-semibold text-white">Database Table: `users` (Stored User Accounts)</h2>
          </div>
          <span className="text-xs font-mono text-indigo-400">
            {registeredUsers.length} Users Stored
          </span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left text-xs font-sans">
            <thead className="bg-slate-900/80 text-slate-400 font-medium border-b border-slate-800">
              <tr>
                <th className="py-2.5 px-4 font-mono">id (PK)</th>
                <th className="py-2.5 px-4">email</th>
                <th className="py-2.5 px-4">role</th>
                <th className="py-2.5 px-4">created_at</th>
                <th className="py-2.5 px-4">last_login</th>
                <th className="py-2.5 px-4">status</th>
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

      {/* Database Table 2: auth_logs */}
      <div className="p-6 rounded-2xl bg-[#111625] border border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-800">
          <div className="flex items-center space-x-2">
            <Key className="w-4 h-4 text-emerald-400" />
            <div>
              <h2 className="text-sm font-semibold text-white">Database Table: `auth_logs` (Audit Log of Logins &amp; Registers)</h2>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Each row corresponds to an authenticated login, account creation, or session event.
              </p>
            </div>
          </div>
          <span className="text-xs font-mono text-emerald-400">
            {authLogs.length} Total Log Entries
          </span>
        </div>

        {/* Filters & Search */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center space-x-1 bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs">
            {(['all', 'login', 'register', 'logout'] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setFilterMode(mode)}
                className={`px-3 py-1 rounded-lg capitalize transition ${
                  filterMode === mode ? 'bg-indigo-600 text-white font-semibold' : 'text-slate-400 hover:text-white'
                }`}
              >
                {mode === 'all' ? `All Events (${authLogs.length})` : mode === 'login' ? `Logins (${totalLogins})` : mode === 'register' ? `Registers (${totalRegisters})` : 'Logouts'}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by email, IP address, or details..."
              className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Audit Table */}
        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left text-xs font-sans">
            <thead className="bg-slate-900/80 text-slate-400 font-medium border-b border-slate-800">
              <tr>
                <th className="py-2.5 px-4 font-mono">Timestamp</th>
                <th className="py-2.5 px-4">Event Type</th>
                <th className="py-2.5 px-4">User Email</th>
                <th className="py-2.5 px-4">Role</th>
                <th className="py-2.5 px-4">Verification Challenge</th>
                <th className="py-2.5 px-4">IP Address</th>
                <th className="py-2.5 px-4">Security Details &amp; Token Info</th>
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
                  <td className="py-2.5 px-4 font-mono font-medium text-slate-200">{log.email}</td>
                  <td className="py-2.5 px-4 capitalize text-slate-400">{log.role}</td>
                  <td className="py-2.5 px-4 text-slate-300 font-mono text-[11px]">
                    {log.verification_method === 'picture_puzzle'
                      ? '3x3 Picture Puzzle'
                      : log.verification_method === 'accessible_math'
                      ? 'Accessible Math'
                      : 'Session Token'}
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
    </div>
  );
};
