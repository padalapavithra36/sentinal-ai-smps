import React from 'react';
import {
  LayoutDashboard,
  MailSearch,
  FileSpreadsheet,
  History,
  LineChart,
  CheckSquare,
  FlaskConical,
  Users,
  Settings,
  ShieldCheck,
  ExternalLink,
  BookOpen
} from 'lucide-react';
import { UserRole } from '../types';

export type ActiveTab =
  | 'dashboard'
  | 'analyze'
  | 'batch'
  | 'testing'
  | 'history'
  | 'insights'
  | 'feedback'
  | 'users'
  | 'settings'
  | 'docs';

interface SidebarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  userRole?: UserRole;
  pendingFeedbackCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  userRole = 'analyst',
  pendingFeedbackCount
}) => {
  const navItems = [
    {
      id: 'dashboard' as ActiveTab,
      label: 'Dashboard',
      icon: LayoutDashboard,
      badge: null
    },
    {
      id: 'analyze' as ActiveTab,
      label: 'Email Analysis',
      icon: MailSearch,
      badge: null
    },
    {
      id: 'batch' as ActiveTab,
      label: 'Batch Analysis',
      icon: FileSpreadsheet,
      badge: 'Dataset'
    },
    {
      id: 'testing' as ActiveTab,
      label: 'Dataset Testing',
      icon: FlaskConical,
      badge: 'Lab'
    },
    {
      id: 'history' as ActiveTab,
      label: 'History',
      icon: History,
      badge: null
    },
    {
      id: 'insights' as ActiveTab,
      label: 'Model Insights',
      icon: LineChart,
      badge: null
    },
    {
      id: 'feedback' as ActiveTab,
      label: 'Feedback Review',
      icon: CheckSquare,
      badge: pendingFeedbackCount > 0 ? `${pendingFeedbackCount}` : null
    },
    {
      id: 'users' as ActiveTab,
      label: 'Logins & Users DB',
      icon: Users,
      badge: 'Admin',
      adminOnly: true
    },
    {
      id: 'settings' as ActiveTab,
      label: 'Settings',
      icon: Settings,
      badge: null
    },
    {
      id: 'docs' as ActiveTab,
      label: 'Project Docs & UML',
      icon: BookOpen,
      badge: 'Report'
    }
  ];

  // Restrict admin-only items (e.g. login & user database)
  const visibleNavItems = navItems.filter((item) => !item.adminOnly || userRole === 'admin');

  return (
    <aside className="w-64 border-r border-slate-800 bg-[#0e1322] flex flex-col justify-between p-4 flex-shrink-0">
      <div className="space-y-6">
        {/* Brand identity on sidebar as seen in Fig 8.6 */}
        <div className="px-3 pt-1">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Navigation Menu
          </div>
        </div>

        {/* Navigation list */}
        <nav className="space-y-1.5">
          {visibleNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-lg shadow-indigo-600/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      isActive
                        ? 'bg-indigo-900 text-indigo-100'
                        : item.id === 'feedback' && pendingFeedbackCount > 0
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom system status card */}
      <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800/80 space-y-2">
        <div className="flex items-center space-x-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-semibold text-slate-200">Sentinel Online</span>
        </div>
        <p className="text-[11px] text-slate-400 leading-relaxed">
          5-layer hybrid defense active: Header, URL, Stylometry, LLM &amp; Ensemble.
        </p>
        <div className="pt-1 flex items-center justify-between text-[10px] text-slate-500 font-mono">
          <span>ALIET CSE 2026</span>
          <span className="text-emerald-400">99.9% uptime</span>
        </div>
      </div>
    </aside>
  );
};
