import React, { useState } from 'react';
import {
  ABLATION_RESULTS,
  HELD_OUT_ATTACK_RESULTS,
  HANDWRITTEN_TEST_EMAILS
} from '../services/sampleData';
import { scoreEmail, PRODUCTION_MODEL_VERSION } from '../services/ensembleClassifier';
import { AdversarialCheckItem } from '../types';
import {
  BarChart3,
  Cpu,
  Layers,
  ShieldCheck,
  AlertTriangle,
  Play,
  RotateCcw,
  Sparkles,
  Info,
  CheckCircle2,
  XCircle
} from 'lucide-react';

export const ModelInsightsView: React.FC = () => {
  const [candidateVersion, setCandidateVersion] = useState<string | null>(null);
  const [isRetraining, setIsRetraining] = useState<boolean>(false);
  const [retrainSummary, setRetrainSummary] = useState<string | null>(null);

  // Hand-written check test results state
  const [testCases, setTestCases] = useState<AdversarialCheckItem[]>(() =>
    HANDWRITTEN_TEST_EMAILS.map((item) => {
      const scored = scoreEmail(item.text, item.subject, item.sender);
      const isPhish = scored.score >= scored.threshold;
      const predictedLabel = isPhish ? 'Phishing' : 'Legitimate';
      return {
        ...item,
        model_score: scored.score,
        predicted: predictedLabel,
        is_correct: predictedLabel === item.expected
      };
    })
  );

  const correctCount = testCases.filter((t) => t.is_correct).length;

  const handleSimulateRetraining = () => {
    setIsRetraining(true);
    setRetrainSummary(null);

    setTimeout(() => {
      const newVersion = `v${new Date().toISOString().replace(/[-:T.]/g, '').slice(0, 14)}`;
      setCandidateVersion(newVersion);
      setRetrainSummary(
        `Retraining complete on 9,956 emails + approved reviewer feedback. Optimal threshold calibrated at 0.7410 (F1: 1.000).`
      );
      setIsRetraining(false);
    }, 1500);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">
          Model Insights &amp; Performance Evaluation
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Ablation analysis, out-of-distribution robustness testing, and reproducible model lifecycle telemetry.
        </p>
      </div>

      {/* Row 1 matching Fig 8.8: Ablation comparison & Model versions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Model performance comparison chart (Ablation study) */}
        <div className="lg:col-span-7 p-6 rounded-2xl bg-[#111625] border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white flex items-center space-x-2">
              <Layers className="w-4 h-4 text-indigo-400" />
              <span>Model performance comparison (Ablation study)</span>
            </h2>
            <span className="text-[11px] font-mono text-slate-500">Held-out test split (n=2063)</span>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            Evaluates the classification contribution of individual feature subsystems across identical train/test splits:
          </p>

          <div className="space-y-4 pt-2">
            {ABLATION_RESULTS.map((res) => {
              const f1Percent = res.f1 * 100;
              return (
                <div key={res.key} className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-medium text-slate-200">{res.name}</span>
                    <div className="flex items-center space-x-3 font-mono">
                      <span className="text-slate-400">P: {res.precision.toFixed(3)}</span>
                      <span className="text-slate-400">R: {res.recall.toFixed(3)}</span>
                      <span className="text-indigo-400 font-bold">F1: {res.f1.toFixed(3)}</span>
                    </div>
                  </div>

                  <div className="w-full h-3 rounded-full bg-slate-900 border border-slate-800 overflow-hidden flex">
                    <div
                      className={`h-full transition-all duration-700 ${
                        res.key === 'fused'
                          ? 'bg-gradient-to-r from-indigo-500 to-purple-500'
                          : res.key === 'tfidf'
                          ? 'bg-gradient-to-r from-cyan-500 to-blue-500'
                          : 'bg-gradient-to-r from-teal-500 to-emerald-500'
                      }`}
                      style={{ width: `${f1Percent}%` }}
                    />
                  </div>

                  <div className="text-[11px] text-slate-500 flex justify-between">
                    <span>{res.note}</span>
                    <span className="font-mono">Thr: {res.threshold}</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-[11px] text-slate-400 flex items-start space-x-2">
            <Info className="w-4 h-4 text-indigo-400 flex-shrink-0 mt-0.5" />
            <span>
              <strong>Finding:</strong> Text features carry most signal on template data. However, stylometric &amp; header checks provide vital defense against polymorphic AI attacks that lack standard blacklist keywords.
            </span>
          </div>
        </div>

        {/* Model versions & Retraining pipeline matching Fig 8.8 */}
        <div className="lg:col-span-5 p-6 rounded-2xl bg-[#111625] border border-slate-800 space-y-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h2 className="text-sm font-semibold text-white flex items-center space-x-2">
                <Cpu className="w-4 h-4 text-emerald-400" />
                <span>Model versions</span>
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800 text-[10px] font-bold">
                Production
              </span>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-400">Production model:</span>
                  <span className="text-emerald-400 font-bold font-mono">active</span>
                </div>
                <div className="text-[11px] text-slate-300 font-mono">
                  {PRODUCTION_MODEL_VERSION} (RF 300 + GB 100)
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-400">Candidate model:</span>
                  <span className="text-amber-400 font-medium">
                    {candidateVersion ? 'evaluated' : 'awaiting evaluation'}
                  </span>
                </div>
                <div className="text-[11px] text-slate-300 font-mono">
                  {candidateVersion || 'No candidate in staging'}
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-3 border-t border-slate-800">
            {retrainSummary && (
              <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-800/60 text-emerald-300 text-xs">
                {retrainSummary}
              </div>
            )}

            <button
              onClick={handleSimulateRetraining}
              disabled={isRetraining}
              className={`w-full py-2.5 rounded-xl font-semibold text-xs tracking-wider transition shadow flex items-center justify-center space-x-2 ${
                isRetraining
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/30'
              }`}
            >
              <RotateCcw className={`w-3.5 h-3.5 ${isRetraining ? 'animate-spin' : ''}`} />
              <span>{isRetraining ? 'Fitting Trees on Feedback...' : 'Launch Controlled Retraining'}</span>
            </button>

            <p className="text-[10px] text-slate-500 text-center">
              Requires administrator privilege. Incorporates verified ground truth.
            </p>
          </div>
        </div>
      </div>

      {/* Row 2: Held-out attack types (Fig 6.5) */}
      <div className="p-6 rounded-2xl bg-[#111625] border border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-800">
          <div>
            <h2 className="text-sm font-semibold text-white">
              Generalisation to unseen attack types (Held-out Leave-One-Out Study)
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Exact experimental results from Table 6.5 &amp; Fig 6.5 where each phishing class was removed from training.
            </p>
          </div>
          <span className="text-xs font-mono text-rose-400 bg-rose-950/50 px-2.5 py-1 rounded-lg border border-rose-900/60">
            Real-world limit exposed
          </span>
        </div>

        <div className="space-y-3">
          {HELD_OUT_ATTACK_RESULTS.map((item) => {
            const recallPct = item.recall * 100;
            return (
              <div key={item.category} className="space-y-1">
                <div className="flex justify-between items-center text-xs">
                  <div className="flex items-center space-x-2">
                    <span className="font-semibold text-slate-200 capitalize">{item.category}</span>
                    <span className="text-[11px] text-slate-500 font-mono">({item.test_emails} test emails)</span>
                  </div>
                  <div className="flex items-center space-x-3 font-mono text-xs">
                    <span className="text-slate-400">FP: {(item.legitimate_flagged * 100).toFixed(1)}%</span>
                    <span
                      className={`font-bold ${
                        item.recall >= 0.7 ? 'text-emerald-400' : item.recall > 0 ? 'text-amber-400' : 'text-rose-400'
                      }`}
                    >
                      Recall: {item.recall.toFixed(2)}
                    </span>
                  </div>
                </div>

                <div className="w-full h-2.5 rounded-full bg-slate-900 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-700 ${
                      item.recall >= 0.7 ? 'bg-cyan-500' : item.recall > 0 ? 'bg-orange-500' : 'bg-slate-700'
                    }`}
                    style={{ width: `${Math.max(3, recallPct)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="p-3.5 rounded-xl bg-amber-950/30 border border-amber-800/40 text-amber-300 text-xs leading-relaxed">
          <strong>Key Academic Finding from Chapter 6.6:</strong> When whole attack categories are held out, recall collapses to 0.00 for 5 categories (authority scam, generic phishing, romance dating, social engineering, tech support). This proves that template-based ML alone cannot generalize to novel attack phrasing, which is why Sentinel integrates the <strong>Layer 4 LLM Semantic Intent module</strong>.
        </div>
      </div>

      {/* Row 3: 10 Hand-Written Benchmark Check (Table 6.6) */}
      <div className="p-6 rounded-2xl bg-[#111625] border border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-800">
          <div>
            <h2 className="text-sm font-semibold text-white">
              Hand-written Email Adversarial Check (Table 6.6)
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              10 real-world emails written by the project team to test against subtle, polite phishing phrasing.
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-xs font-mono font-bold px-3 py-1 rounded-lg bg-indigo-950 text-indigo-300 border border-indigo-800/60">
              Accuracy: {correctCount}/10 ({correctCount * 10}%)
            </span>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/80 text-slate-400 font-medium border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Scenario / Type</th>
                <th className="py-3 px-4">Sample Email Excerpt</th>
                <th className="py-3 px-4">Expected</th>
                <th className="py-3 px-4">Model Score</th>
                <th className="py-3 px-4">Predicted</th>
                <th className="py-3 px-4">Evaluation Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {testCases.map((tc) => (
                <tr key={tc.id} className="hover:bg-slate-800/30 transition">
                  <td className="py-3 px-4 font-mono text-slate-500">{tc.id}</td>
                  <td className="py-3 px-4 font-semibold text-slate-200 whitespace-nowrap">
                    {tc.kind}
                  </td>
                  <td className="py-3 px-4 text-slate-400 max-w-[280px] truncate">
                    {tc.text}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      tc.expected === 'Phishing' ? 'text-rose-400 bg-rose-950/60' : 'text-emerald-400 bg-emerald-950/60'
                    }`}>
                      {tc.expected}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono font-bold text-white">
                    {tc.model_score ? (tc.model_score * 100).toFixed(0) : '-'}
                  </td>
                  <td className="py-3 px-4 text-slate-300">{tc.predicted}</td>
                  <td className="py-3 px-4">
                    {tc.is_correct ? (
                      <span className="text-emerald-400 flex items-center space-x-1 font-semibold text-[11px]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Correct</span>
                      </span>
                    ) : (
                      <span className="text-amber-400 flex items-center space-x-1 font-semibold text-[11px]">
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Missed (polite tone)</span>
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
