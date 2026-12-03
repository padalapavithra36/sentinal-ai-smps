import React, { useState } from 'react';
import { db } from '../services/database';
import { AnalysisResult, RiskCategory } from '../types';
import { Search, Filter, Trash2, ExternalLink, ShieldAlert, CheckCircle2, AlertTriangle, Download } from 'lucide-react';

interface HistoryViewProps {
  onSelectAnalysis: (analysis: AnalysisResult) => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({ onSelectAnalysis }) => {
  const [analyses, setAnalyses] = useState<AnalysisResult[]>(db.getAnalyses());
  const [search, setSearch] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const handleDelete = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Delete this analysis record from audit history?")) {
      db.deleteAnalysis(id);
      setAnalyses(db.getAnalyses());
    }
  };

  const filtered = analyses.filter(a => {
    const matchesCat = categoryFilter === 'all' || a.category === categoryFilter;
    const matchesSearch =
      a.subject.toLowerCase().includes(search.toLowerCase()) ||
      a.sender.toLowerCase().includes(search.toLowerCase()) ||
      a.warnings.some(w => w.tag.toLowerCase().includes(search.toLowerCase()));
    return matchesCat && matchesSearch;
  });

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

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Analysis History &amp; Audit Trail</h1>
          <p className="text-xs text-slate-400 mt-1">
            Permanent forensic records of scanned emails, assigned risk scores, and reviewer feedback.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <div className="relative w-64">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search history..."
              className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-indigo-500"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
            className="bg-slate-900 border border-slate-800 text-xs text-slate-300 rounded-xl px-3 py-1.5 focus:outline-none"
          >
            <option value="all">All Categories</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          <button
            onClick={() => {
              if (filtered.length === 0) return;
              const headers = ['ID', 'Date', 'Sender', 'Subject', 'Score', 'Category', 'Uncertainty', 'Warnings Count', 'Key Warning'];
              const rows = filtered.map(a => [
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
              const link = document.createElement('a');
              link.setAttribute('href', encodeURI(csvContent));
              link.setAttribute('download', `sentinel_history_export_${Date.now()}.csv`);
              document.body.appendChild(link);
              link.click();
              link.remove();
            }}
            className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 hover:bg-slate-800 text-slate-200 text-xs font-semibold flex items-center space-x-1.5 transition whitespace-nowrap"
            title="Export filtered history to CSV"
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            <span>Export Results</span>
          </button>
        </div>
      </div>

      <div className="p-6 rounded-2xl bg-[#111625] border border-slate-800">
        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/80 text-slate-400 font-medium border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Sender</th>
                <th className="py-3 px-4">Subject</th>
                <th className="py-3 px-4">Risk Score</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Warnings</th>
                <th className="py-3 px-4">Feedback</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filtered.map(item => (
                <tr
                  key={item.id}
                  onClick={() => onSelectAnalysis(item)}
                  className="hover:bg-slate-800/40 cursor-pointer transition"
                >
                  <td className="py-3 px-4 text-slate-500 font-mono text-[11px] whitespace-nowrap">
                    {new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-300 max-w-[180px] truncate">
                    {item.sender}
                  </td>
                  <td className="py-3 px-4 text-slate-200 max-w-[240px] truncate">
                    {item.subject || item.body_preview}
                  </td>
                  <td className="py-3 px-4 font-mono font-bold text-white">
                    {item.score}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${getBadgeStyle(item.category)}`}>
                      {item.category}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-400">
                    {item.warnings.length > 0 ? (
                      <span className="text-rose-400 flex items-center space-x-1 font-medium">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>{item.warnings.length} tags</span>
                      </span>
                    ) : (
                      <span className="text-emerald-400 flex items-center space-x-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Clean</span>
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    {item.has_feedback ? (
                      <span className="px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800/60 text-[10px]">
                        Logged
                      </span>
                    ) : (
                      <span className="text-slate-600 text-[10px]">None</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={(e) => handleDelete(item.id, e)}
                      className="p-1 text-slate-500 hover:text-rose-400 rounded hover:bg-slate-800 transition"
                      title="Delete record"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-500">
                    No matching analysis records in history.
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
