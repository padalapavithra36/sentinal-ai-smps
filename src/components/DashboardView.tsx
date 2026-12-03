import React from 'react';
import { db } from '../services/database';
import { AnalysisResult, RiskCategory } from '../types';
import {
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Mail,
  TrendingUp,
  MessageSquare,
  ArrowUpRight,
  Sparkles,
  ExternalLink,
  ChevronRight,
  Download
} from 'lucide-react';

interface DashboardViewProps {
  onAnalyzeNew: () => void;
  onSelectAnalysis: (analysis: AnalysisResult) => void;
  onViewInsights: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  onAnalyzeNew,
  onSelectAnalysis,
  onViewInsights
}) => {
  const stats = db.getDashboardStats();

  // Color mapping
  const getBadgeStyle = (category: RiskCategory) => {
    switch (category) {
      case 'High':
        return 'bg-rose-950/80 text-rose-400 border border-rose-800/60';
      case 'Medium':
        return 'bg-amber-950/80 text-amber-400 border border-amber-800/60';
      case 'Low':
        return 'bg-emerald-950/80 text-emerald-400 border border-emerald-800/60';
    }
  };

  // Donut chart math
  const total = Math.max(1, stats.total);
  const highAngle = (stats.high / total) * 360;
  const mediumAngle = (stats.medium / total) * 360;
  const lowAngle = (stats.low / total) * 360;

  // SVG Donut calculation
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const highDash = (stats.high / total) * circumference;
  const mediumDash = (stats.medium / total) * circumference;
  const lowDash = (stats.low / total) * circumference;

  const handleExportAllAnalyses = () => {
    const list = db.getAnalyses();
    if (list.length === 0) return;
    const headers = ['ID', 'Date', 'Sender', 'Subject', 'Score', 'Category', 'Uncertainty', 'Warnings Count', 'Key Warning'];
    const rows = list.map(a => [
      `"${a.id}"`,
      `"${a.created_at}"`,
      `"${(a.sender || '').replace(/"/g, '""')}"`,
      `"${(a.subject || '').replace(/"/g, '""')}"`,
      a.score,
      a.category,
      `"${a.uncertainty}"`,
      a.warnings.length,
      `"${(a.warnings[0]?.tag || 'Clean').replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `sentinel_all_analyses_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Dashboard Overview</h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time telemetry and threat intelligence across analyzed emails.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleExportAllAnalyses}
            className="inline-flex items-center space-x-2 px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 hover:bg-slate-800 text-slate-200 font-semibold text-xs transition"
            title="Export all analyzed results to CSV"
          >
            <Download className="w-4 h-4 text-emerald-400" />
            <span>Export Analysis Results</span>
          </button>

          <button
            onClick={onAnalyzeNew}
            className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-lg shadow-indigo-600/30 transition transform hover:-translate-y-0.5"
          >
            <Mail className="w-4 h-4" />
            <span>Analyze Email</span>
          </button>
        </div>
      </div>

      {/* 4 Summary Cards matching Fig 8.6 & Fig 6.4 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Analysed */}
        <div className="p-5 rounded-2xl bg-[#111625] border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
            <span>Total analysed</span>
            <div className="p-1.5 rounded-lg bg-indigo-950/50 text-indigo-400">
              <Mail className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-white tracking-tight">{stats.total}</div>
          <div className="text-[11px] text-slate-500 mt-1.5 flex items-center space-x-1">
            <span className="text-emerald-400 font-semibold">+100%</span>
            <span>processed safely</span>
          </div>
        </div>

        {/* High Risk */}
        <div className="p-5 rounded-2xl bg-[#111625] border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
            <span>High risk</span>
            <div className="p-1.5 rounded-lg bg-rose-950/50 text-rose-400">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-rose-400 tracking-tight">{stats.high}</div>
          <div className="text-[11px] text-slate-500 mt-1.5 flex items-center space-x-1">
            <span className="text-rose-400 font-semibold">{Math.round((stats.high / total) * 100)}%</span>
            <span>of fleet intercepted</span>
          </div>
        </div>

        {/* Average Risk Score */}
        <div className="p-5 rounded-2xl bg-[#111625] border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
            <span>Average risk score</span>
            <div className="p-1.5 rounded-lg bg-amber-950/50 text-amber-400">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-amber-400 tracking-tight">{stats.avgScore}</div>
          <div className="text-[11px] text-slate-500 mt-1.5 flex items-center space-x-1">
            <span className="text-slate-400">Threshold:</span>
            <span className="text-indigo-400 font-mono font-medium">73.75</span>
          </div>
        </div>

        {/* Feedback Submitted */}
        <div className="p-5 rounded-2xl bg-[#111625] border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
            <span>Feedback submitted</span>
            <div className="p-1.5 rounded-lg bg-purple-950/50 text-purple-400">
              <MessageSquare className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-purple-400 tracking-tight">{stats.feedbackCount}</div>
          <div className="text-[11px] text-slate-500 mt-1.5 flex items-center space-x-1">
            <span className="text-purple-400 font-medium">Verified ground truth</span>
          </div>
        </div>
      </div>

      {/* Center Row: Donut Chart & Latest Analyses matching Fig 8.6 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Risk Distribution Donut Chart */}
        <div className="lg:col-span-5 p-6 rounded-2xl bg-[#111625] border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-white">Risk distribution</h2>
            <span className="text-[11px] font-mono text-slate-500">n = {stats.total}</span>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-around gap-6 my-auto py-2">
            {/* SVG Donut */}
            <div className="relative w-44 h-44 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 160 160">
                {/* Background Ring */}
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  className="stroke-slate-800/80"
                  strokeWidth="18"
                  fill="transparent"
                />

                {/* High Risk Arc (Coral / Rose) */}
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  stroke="#f43f5e"
                  strokeWidth="18"
                  fill="transparent"
                  strokeDasharray={`${highDash} ${circumference}`}
                  strokeDashoffset={0}
                  className="transition-all duration-700 ease-out"
                />

                {/* Medium Risk Arc (Amber / Yellow) */}
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  stroke="#f59e0b"
                  strokeWidth="18"
                  fill="transparent"
                  strokeDasharray={`${mediumDash} ${circumference}`}
                  strokeDashoffset={-highDash}
                  className="transition-all duration-700 ease-out"
                />

                {/* Low Risk Arc (Emerald / Teal) */}
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  stroke="#10b981"
                  strokeWidth="18"
                  fill="transparent"
                  strokeDasharray={`${lowDash} ${circumference}`}
                  strokeDashoffset={-(highDash + mediumDash)}
                  className="transition-all duration-700 ease-out"
                />
              </svg>

              {/* Center text in donut */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-2xl font-black text-white">{stats.total}</span>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider">Emails</span>
              </div>
            </div>

            {/* Legend matching colors in Fig 8.6 */}
            <div className="space-y-3 text-xs w-full sm:w-auto">
              <div className="flex items-center justify-between sm:justify-start space-x-3">
                <span className="w-3 h-3 rounded-full bg-rose-500 shadow-sm shadow-rose-500/50" />
                <span className="text-slate-300 font-medium">High risk</span>
                <span className="font-mono text-slate-400 font-bold ml-auto">{stats.high}</span>
              </div>
              <div className="flex items-center justify-between sm:justify-start space-x-3">
                <span className="w-3 h-3 rounded-full bg-amber-500 shadow-sm shadow-amber-500/50" />
                <span className="text-slate-300 font-medium">Medium risk</span>
                <span className="font-mono text-slate-400 font-bold ml-auto">{stats.medium}</span>
              </div>
              <div className="flex items-center justify-between sm:justify-start space-x-3">
                <span className="w-3 h-3 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/50" />
                <span className="text-slate-300 font-medium">Low risk</span>
                <span className="font-mono text-slate-400 font-bold ml-auto">{stats.low}</span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800/80 text-[11px] text-slate-400 flex items-center justify-between">
            <span>Ensemble threshold: 0.7375</span>
            <button
              onClick={onViewInsights}
              className="text-indigo-400 hover:text-indigo-300 font-medium flex items-center space-x-1"
            >
              <span>Ablation Study</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Right: Latest Email Analyses matching Fig 8.6 */}
        <div className="lg:col-span-7 p-6 rounded-2xl bg-[#111625] border border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-white">Latest email analyses</h2>
            <button
              onClick={onAnalyzeNew}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-medium flex items-center space-x-1"
            >
              <span>New Scan</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-2.5">
            {stats.recent.map((item) => (
              <div
                key={item.id}
                onClick={() => onSelectAnalysis(item)}
                className="group p-3.5 rounded-xl bg-slate-900/60 hover:bg-slate-800/80 border border-slate-800/60 hover:border-indigo-500/30 transition-all cursor-pointer flex items-center justify-between gap-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-mono font-medium text-slate-300 truncate">
                      {item.sender || 'unknown-sender@domain.com'}
                    </span>
                    {item.warnings.length > 0 && (
                      <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700 hidden sm:inline-block">
                        {item.warnings[0].tag}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 truncate mt-0.5">
                    {item.subject || item.body_preview}
                  </p>
                </div>

                <div className="flex items-center space-x-3 flex-shrink-0">
                  <div className="text-right">
                    <div className="text-sm font-bold font-mono text-white">
                      {item.score}
                    </div>
                    <div className="text-[9px] uppercase tracking-wider text-slate-500">
                      Risk Score
                    </div>
                  </div>

                  <span
                    className={`text-[10px] font-bold px-2.5 py-1 rounded-lg ${getBadgeStyle(
                      item.category
                    )}`}
                  >
                    {item.category.toUpperCase()}
                  </span>

                  <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-slate-300 transition-transform group-hover:translate-x-0.5" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Panel: Warning Tag Frequency matching Fig 8.6 */}
      <div className="p-6 rounded-2xl bg-[#111625] border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white">
            Warning tag frequency and model performance trends
          </h2>
          <span className="text-xs text-slate-400 font-mono">
            Model version: v20261030134409
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          {Object.entries(stats.tagCounts).map(([tag, count]) => (
            <div
              key={tag}
              className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 flex items-center justify-between"
            >
              <div className="min-w-0 pr-2">
                <div className="text-xs font-medium text-slate-300 truncate">{tag}</div>
                <div className="text-[10px] text-slate-500">Evidence tag hit</div>
              </div>
              <div className="text-base font-extrabold font-mono text-indigo-400 bg-indigo-950/60 px-2.5 py-1 rounded-lg border border-indigo-800/40">
                {count}
              </div>
            </div>
          ))}
          {Object.keys(stats.tagCounts).length === 0 && (
            <div className="col-span-4 text-center py-4 text-xs text-slate-500">
              No warning tags recorded in the active analysis batch.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
