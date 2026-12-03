import React, { useState } from 'react';
import { db } from '../services/database';
import { Feedback } from '../types';
import { CheckCircle2, XCircle, Clock, ShieldCheck, AlertCircle, Sparkles } from 'lucide-react';

export const FeedbackReviewView: React.FC = () => {
  const [feedbackList, setFeedbackList] = useState<Feedback[]>(db.getFeedback());
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved'>('all');

  const handleToggleApproval = (id: number, approve: boolean) => {
    db.approveFeedback(id, approve);
    setFeedbackList(db.getFeedback());
  };

  const filtered = feedbackList.filter((f) => {
    if (filter === 'pending') return !f.approved;
    if (filter === 'approved') return f.approved;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Feedback Review &amp; Ground Truth Verification
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Review and approve human analyst feedback before incorporating labels into retraining datasets.
          </p>
        </div>

        <div className="flex items-center space-x-2 bg-slate-900 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition ${
              filter === 'all' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            All Feedback ({feedbackList.length})
          </button>
          <button
            onClick={() => setFilter('pending')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition ${
              filter === 'pending' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            Pending Review
          </button>
          <button
            onClick={() => setFilter('approved')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition ${
              filter === 'approved' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            Approved for Retrain
          </button>
        </div>
      </div>

      <div className="p-6 rounded-2xl bg-[#111625] border border-slate-800 space-y-4">
        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/80 text-slate-400 font-medium border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Sender &amp; Subject</th>
                <th className="py-3 px-4">Original Score</th>
                <th className="py-3 px-4">Analyst Verdict</th>
                <th className="py-3 px-4">Corrected Ground Truth</th>
                <th className="py-3 px-4">Reviewer Note</th>
                <th className="py-3 px-4">Retraining Status</th>
                <th className="py-3 px-4 text-right">Admin Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-slate-800/30 transition">
                  <td className="py-3 px-4 max-w-[220px]">
                    <div className="font-mono text-slate-300 truncate">{item.sender}</div>
                    <div className="text-[11px] text-slate-400 truncate">{item.subject}</div>
                  </td>
                  <td className="py-3 px-4 font-mono font-bold text-white">
                    {item.score ?? '-'}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold capitalize ${
                        item.verdict === 'correct'
                          ? 'bg-emerald-950 text-emerald-400 border border-emerald-800/60'
                          : item.verdict === 'incorrect'
                          ? 'bg-rose-950 text-rose-400 border border-rose-800/60'
                          : 'bg-amber-950 text-amber-400 border border-amber-800/60'
                      }`}
                    >
                      {item.verdict}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono">
                    {item.corrected_label === 1 ? (
                      <span className="text-rose-400 font-semibold">1 (Phishing)</span>
                    ) : item.corrected_label === 0 ? (
                      <span className="text-emerald-400 font-semibold">0 (Legitimate)</span>
                    ) : (
                      <span className="text-slate-500">Unchanged</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-slate-300 text-[11px] max-w-[200px] truncate">
                    {item.note || 'None provided'}
                  </td>
                  <td className="py-3 px-4">
                    {item.approved ? (
                      <span className="text-emerald-400 flex items-center space-x-1 font-semibold text-[11px]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Approved</span>
                      </span>
                    ) : (
                      <span className="text-amber-400 flex items-center space-x-1 font-semibold text-[11px]">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Awaiting</span>
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <button
                        onClick={() => handleToggleApproval(item.id, true)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                          item.approved
                            ? 'bg-emerald-950 text-emerald-400 border border-emerald-800 cursor-default'
                            : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow'
                        }`}
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleToggleApproval(item.id, false)}
                        className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-rose-950/80 hover:bg-rose-900 text-rose-300 border border-rose-800/60 transition"
                      >
                        Reject
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    No feedback entries found in this queue.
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
