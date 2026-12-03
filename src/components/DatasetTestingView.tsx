import React, { useState, useEffect } from 'react';
import { PREDEFINED_DATASETS, PredefinedDataset } from '../services/testDatasets';
import { evaluateDataset, rescoreReport } from '../services/datasetTester';
import { ENSEMBLE_THRESHOLD } from '../services/ensembleClassifier';
import { DatasetEvaluationReport, DatasetEvaluationRow } from '../types';
import { parseDatasetFile, ParsedDatasetResult } from '../services/datasetParser';
import { downloadPythonDatasetFile } from '../services/pythonDataset';

import {
  Layers,
  Upload,
  Play,
  Download,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Sliders,
  Filter,
  Search,
  Sparkles,
  ShieldAlert,
  ShieldCheck,
  FileSpreadsheet,
  Info,
  ChevronRight
} from 'lucide-react';

export const DatasetTestingView: React.FC = () => {
  const [selectedDatasetId, setSelectedDatasetId] = useState<string>('python_ml_dataset');
  const [threshold, setThreshold] = useState<number>(ENSEMBLE_THRESHOLD);
  const [report, setReport] = useState<DatasetEvaluationReport | null>(null);
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);
  const [customDataset, setCustomDataset] = useState<PredefinedDataset | null>(null);

  // Table filters
  const [filterMode, setFilterMode] = useState<'all' | 'FN' | 'FP' | 'TP' | 'TN'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedRow, setSelectedRow] = useState<DatasetEvaluationRow | null>(null);

  // Run evaluation on dataset
  const runEvaluation = (datasetId: string, currentThreshold: number = threshold) => {
    setIsEvaluating(true);
    let targetDataset: PredefinedDataset | undefined;

    if (datasetId === 'custom' && customDataset) {
      targetDataset = customDataset;
    } else {
      targetDataset = PREDEFINED_DATASETS.find(d => d.id === datasetId);
    }

    if (!targetDataset) {
      setIsEvaluating(false);
      return;
    }

    // Small async delay for realistic execution feeling
    setTimeout(() => {
      const rep = evaluateDataset(targetDataset!.name, targetDataset!.rows, currentThreshold);
      setReport(rep);
      setIsEvaluating(false);
      setSelectedRow(null);
    }, 250);
  };

  // Evaluate initially on mount
  useEffect(() => {
    runEvaluation('python_ml_dataset', ENSEMBLE_THRESHOLD);
  }, []);

  // Handle threshold slider change
  const handleThresholdChange = (newThr: number) => {
    setThreshold(newThr);
    if (report) {
      const updated = rescoreReport(report, newThr);
      setReport(updated);
    }
  };

  // Universal dataset file uploader (CSV, TSV, JSON, JSONL, TXT, DAT, EML)
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (!content || content.trim().length === 0) return;

      const parsedResult: ParsedDatasetResult = parseDatasetFile(content, file.name);
      if (!parsedResult.success || parsedResult.records.length === 0) return;

      const parsedRows: any[] = parsedResult.records.map((r, i) => {
        const labelVal: 0 | 1 = r.label !== undefined ? r.label : 1;
        return {
          id: r.id || `custom-${i + 1}`,
          sender: r.sender || 'uploaded-email@corp.com',
          subject: r.subject || `Custom Email #${i + 1}`,
          text: r.text,
          ground_truth_label: labelVal,
          category: r.category || (labelVal === 1 ? 'External Phishing' : 'External Legitimate')
        };
      });

      const newCustom: PredefinedDataset = {
        id: 'custom',
        name: `Custom Upload (${file.name})`,
        description: `Imported ${parsedRows.length} samples from ${file.name} [${parsedResult.format}].`,
        source: `User Upload (${parsedResult.format})`,
        sample_count: parsedRows.length,
        rows: parsedRows
      };

      setCustomDataset(newCustom);
      setSelectedDatasetId('custom');
      const rep = evaluateDataset(newCustom.name, newCustom.rows, threshold);
      setReport(rep);
    };
    reader.readAsText(file);
  };

  // Export results CSV
  const handleExportCSV = () => {
    if (!report) return;
    const headers = ['ID', 'Category', 'Ground Truth', 'Predicted Label', 'Model Score (0-100)', 'Result', 'Error Type', 'Sender', 'Subject'];
    const rows = report.rows.map(r => [
      `"${r.id}"`,
      `"${r.category}"`,
      r.ground_truth_label === 1 ? 'Phishing' : 'Legitimate',
      r.predicted_label === 1 ? 'Phishing' : 'Legitimate',
      (r.predicted_score ? (r.predicted_score * 100).toFixed(1) : '0'),
      r.is_correct ? 'CORRECT' : 'MISCLASSIFIED',
      r.error_type,
      `"${(r.sender || '').replace(/"/g, '""')}"`,
      `"${(r.subject || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', `sentinel_dataset_evaluation_${report.dataset_name.replace(/\s+/g, '_')}_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const filteredRows = report ? report.rows.filter(r => {
    const matchesMode = filterMode === 'all' || r.error_type === filterMode;
    const matchesSearch =
      r.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.sender.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.text.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesMode && matchesSearch;
  }) : [];

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center space-x-2">
            <Layers className="w-6 h-6 text-indigo-400" />
            <span>Dataset Testing &amp; Out-of-Distribution Lab</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Test the trained Random Forest + Gradient Boosting ensemble model on different benchmark datasets or your custom CSV.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={downloadPythonDatasetFile}
            className="inline-flex items-center space-x-2 px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 hover:bg-slate-800 text-slate-200 text-xs font-semibold shadow transition"
            title="Download dataset.py (Python ML corpus covering all 10 attack classes)"
          >
            <Download className="w-4 h-4 text-indigo-400" />
            <span>Download dataset.py</span>
          </button>
          {report && (
            <button
              onClick={handleExportCSV}
              className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-lg shadow-emerald-600/20 transition"
            >
              <Download className="w-4 h-4" />
              <span>Export Evaluation Report (CSV)</span>
            </button>
          )}
        </div>
      </div>

      {/* Dataset Selection Bar */}
      <div className="p-6 rounded-2xl bg-[#111625] border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white">Select Test Dataset</h2>
          <span className="text-xs text-slate-400 font-mono">Trained on: v20261030134409</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {PREDEFINED_DATASETS.map((ds) => (
            <button
              key={ds.id}
              onClick={() => {
                setSelectedDatasetId(ds.id);
                runEvaluation(ds.id, threshold);
              }}
              className={`p-4 rounded-xl text-left border transition flex flex-col justify-between ${
                selectedDatasetId === ds.id
                  ? 'bg-indigo-950/60 border-indigo-500 text-white shadow-lg shadow-indigo-600/20'
                  : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
              }`}
            >
              <div>
                <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-indigo-400 mb-1">
                  {ds.sample_count} Samples
                </div>
                <h3 className="text-xs font-bold text-white mb-1.5 leading-snug">{ds.name}</h3>
                <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">{ds.description}</p>
              </div>
              <div className="mt-3 pt-2 border-t border-slate-800/80 text-[10px] text-slate-500 font-mono">
                {ds.source}
              </div>
            </button>
          ))}

          {/* Custom Upload Card */}
          <div
            className={`p-4 rounded-xl border transition flex flex-col justify-between ${
              selectedDatasetId === 'custom'
                ? 'bg-indigo-950/60 border-indigo-500 text-white shadow-lg shadow-indigo-600/20'
                : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700'
            }`}
          >
            <div>
              <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-400 mb-1">
                Custom Dataset
              </div>
              <h3 className="text-xs font-bold text-white mb-1">Upload Any Dataset</h3>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Test any CSV, TSV, JSON, JSONL, TXT or EML dataset file.
              </p>
            </div>

            <div className="mt-3">
              <label className="w-full inline-flex items-center justify-center space-x-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs cursor-pointer shadow transition">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Dataset File</span>
                <input
                  type="file"
                  accept=".py,.csv,.tsv,.tab,.txt,.json,.jsonl,.ndjson,.dat,.eml,.msg,text/*,application/json,*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Threshold Sensitivity Tuning Bar */}
      <div className="p-5 rounded-2xl bg-[#111625] border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-xl bg-indigo-950 text-indigo-400">
            <Sliders className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-semibold text-white">Decision Threshold Tuning</div>
            <div className="text-[11px] text-slate-400">
              Drag to observe precision-recall trade-offs on the test dataset in real-time.
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-4 w-full sm:w-80">
          <span className="text-xs font-mono text-slate-400">0.20</span>
          <input
            type="range"
            min="0.20"
            max="0.95"
            step="0.01"
            value={threshold}
            onChange={(e) => handleThresholdChange(parseFloat(e.target.value))}
            className="flex-1 accent-indigo-500 cursor-pointer"
          />
          <span className="text-xs font-mono text-slate-400">0.95</span>
          <div className="px-2.5 py-1 rounded-lg bg-indigo-950 text-indigo-300 border border-indigo-800 font-mono font-bold text-xs">
            {threshold.toFixed(4)}
          </div>
        </div>
      </div>

      {/* Main Results View */}
      {report && (
        <div className="space-y-6">
          {/* Key Metric KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="p-4 rounded-xl bg-[#111625] border border-slate-800">
              <div className="text-[11px] text-slate-400 mb-1">F1-Score</div>
              <div className="text-2xl font-extrabold text-indigo-400 font-mono">
                {(report.f1 * 100).toFixed(1)}%
              </div>
              <div className="text-[10px] text-slate-500 mt-1 font-mono">F1: {report.f1.toFixed(3)}</div>
            </div>

            <div className="p-4 rounded-xl bg-[#111625] border border-slate-800">
              <div className="text-[11px] text-slate-400 mb-1">Accuracy</div>
              <div className="text-2xl font-extrabold text-emerald-400 font-mono">
                {(report.accuracy * 100).toFixed(1)}%
              </div>
              <div className="text-[10px] text-slate-500 mt-1 font-mono">{report.tp + report.tn}/{report.total_samples} Correct</div>
            </div>

            <div className="p-4 rounded-xl bg-[#111625] border border-slate-800">
              <div className="text-[11px] text-slate-400 mb-1">Precision</div>
              <div className="text-2xl font-extrabold text-cyan-400 font-mono">
                {(report.precision * 100).toFixed(1)}%
              </div>
              <div className="text-[10px] text-slate-500 mt-1 font-mono">FP: {report.fp}</div>
            </div>

            <div className="p-4 rounded-xl bg-[#111625] border border-slate-800">
              <div className="text-[11px] text-slate-400 mb-1">Recall (TPR)</div>
              <div className="text-2xl font-extrabold text-purple-400 font-mono">
                {(report.recall * 100).toFixed(1)}%
              </div>
              <div className="text-[10px] text-slate-500 mt-1 font-mono">FN: {report.fn}</div>
            </div>

            <div className="p-4 rounded-xl bg-[#111625] border border-slate-800">
              <div className="text-[11px] text-slate-400 mb-1">ROC-AUC</div>
              <div className="text-2xl font-extrabold text-amber-400 font-mono">
                {report.roc_auc.toFixed(3)}
              </div>
              <div className="text-[10px] text-slate-500 mt-1 font-mono">Discrimination</div>
            </div>

            <div className="p-4 rounded-xl bg-[#111625] border border-slate-800">
              <div className="text-[11px] text-slate-400 mb-1">Total Test Rows</div>
              <div className="text-2xl font-extrabold text-white font-mono">
                {report.total_samples}
              </div>
              <div className="text-[10px] text-slate-500 mt-1">
                {report.phishing_samples}P / {report.legitimate_samples}L
              </div>
            </div>
          </div>

          {/* Confusion Matrix and Per-Category Performance Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* 2x2 Confusion Matrix Card */}
            <div className="lg:col-span-5 p-6 rounded-2xl bg-[#111625] border border-slate-800 space-y-4 flex flex-col justify-between">
              <div>
                <h2 className="text-sm font-semibold text-white mb-1">Confusion Matrix (Test Evaluation)</h2>
                <p className="text-[11px] text-slate-400">
                  Performance on {report.dataset_name} at threshold {threshold.toFixed(4)}.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 my-auto py-2">
                {/* True Positives */}
                <div
                  onClick={() => setFilterMode('TP')}
                  className={`p-4 rounded-xl border transition cursor-pointer ${
                    filterMode === 'TP'
                      ? 'bg-emerald-950/80 border-emerald-500 ring-2 ring-emerald-500/30'
                      : 'bg-slate-900/70 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex justify-between items-center text-xs text-slate-400 mb-1">
                    <span>True Positive (TP)</span>
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  </div>
                  <div className="text-2xl font-black text-emerald-400 font-mono">{report.tp}</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Phishing caught</div>
                </div>

                {/* False Positives */}
                <div
                  onClick={() => setFilterMode('FP')}
                  className={`p-4 rounded-xl border transition cursor-pointer ${
                    filterMode === 'FP'
                      ? 'bg-amber-950/80 border-amber-500 ring-2 ring-amber-500/30'
                      : 'bg-slate-900/70 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex justify-between items-center text-xs text-slate-400 mb-1">
                    <span>False Positive (FP)</span>
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                  </div>
                  <div className="text-2xl font-black text-amber-400 font-mono">{report.fp}</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Legitimate flagged</div>
                </div>

                {/* False Negatives */}
                <div
                  onClick={() => setFilterMode('FN')}
                  className={`p-4 rounded-xl border transition cursor-pointer ${
                    filterMode === 'FN'
                      ? 'bg-rose-950/80 border-rose-500 ring-2 ring-rose-500/30'
                      : 'bg-slate-900/70 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex justify-between items-center text-xs text-slate-400 mb-1">
                    <span>False Negative (FN)</span>
                    <XCircle className="w-3.5 h-3.5 text-rose-400" />
                  </div>
                  <div className="text-2xl font-black text-rose-400 font-mono">{report.fn}</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Phishing missed</div>
                </div>

                {/* True Negatives */}
                <div
                  onClick={() => setFilterMode('TN')}
                  className={`p-4 rounded-xl border transition cursor-pointer ${
                    filterMode === 'TN'
                      ? 'bg-cyan-950/80 border-cyan-500 ring-2 ring-cyan-500/30'
                      : 'bg-slate-900/70 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex justify-between items-center text-xs text-slate-400 mb-1">
                    <span>True Negative (TN)</span>
                    <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
                  </div>
                  <div className="text-2xl font-black text-cyan-400 font-mono">{report.tn}</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Legitimate cleared</div>
                </div>
              </div>

              <div className="text-[11px] text-slate-500 flex items-center justify-between pt-2 border-t border-slate-800">
                <span>Click any tile to filter drill-down rows below</span>
                {filterMode !== 'all' && (
                  <button
                    onClick={() => setFilterMode('all')}
                    className="text-indigo-400 hover:text-indigo-300 font-medium"
                  >
                    Reset Filter
                  </button>
                )}
              </div>
            </div>

            {/* Per-Category Performance Breakdown */}
            <div className="lg:col-span-7 p-6 rounded-2xl bg-[#111625] border border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-white">Out-of-Distribution Category Accuracy</h2>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Accuracy rates across attack scenarios in the evaluated dataset.
                  </p>
                </div>
                <span className="text-xs font-mono text-indigo-400">
                  {Object.keys(report.per_category).length} Categories
                </span>
              </div>

              <div className="space-y-3 pt-1">
                {Object.entries(report.per_category).map(([cat, info]) => {
                  const pct = Math.round(info.recall * 100);
                  return (
                    <div key={cat} className="space-y-1">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-medium text-slate-200">{cat}</span>
                        <div className="flex items-center space-x-2 font-mono">
                          <span className="text-slate-400">
                            {info.correct}/{info.total}
                          </span>
                          <span
                            className={`font-bold ${
                              pct >= 80 ? 'text-emerald-400' : pct >= 50 ? 'text-amber-400' : 'text-rose-400'
                            }`}
                          >
                            {pct}%
                          </span>
                        </div>
                      </div>

                      <div className="w-full h-2 rounded-full bg-slate-900 border border-slate-800 overflow-hidden">
                        <div
                          className={`h-full transition-all duration-500 ${
                            pct >= 80 ? 'bg-emerald-500' : pct >= 50 ? 'bg-amber-500' : 'bg-rose-500'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-[11px] text-slate-400 flex items-start space-x-2 mt-2">
                <Info className="w-4 h-4 text-indigo-400 flex-shrink-0 mt-0.5" />
                <span>
                  <strong>Academic Insight:</strong> Notice how the trained model performs differently on conversational BEC favours versus aggressive invoice threats. This proves why real-world resilience requires testing on out-of-distribution datasets!
                </span>
              </div>
            </div>
          </div>

          {/* Drill-down Results Table */}
          <div className="p-6 rounded-2xl bg-[#111625] border border-slate-800 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center space-x-2">
                <h2 className="text-sm font-semibold text-white">Evaluation Row Forensics</h2>
                <span className="text-xs text-slate-500 font-mono">
                  ({filteredRows.length} of {report.rows.length} shown)
                </span>
              </div>

              {/* Filters */}
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search subject or sender..."
                    className="pl-8 pr-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-indigo-500 w-48"
                  />
                </div>

                <div className="flex items-center space-x-1 bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs">
                  <button
                    onClick={() => setFilterMode('all')}
                    className={`px-2.5 py-1 rounded-lg transition ${
                      filterMode === 'all' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    All
                  </button>
                  <button
                    onClick={() => setFilterMode('FN')}
                    className={`px-2.5 py-1 rounded-lg transition ${
                      filterMode === 'FN' ? 'bg-rose-950 text-rose-300 border border-rose-800' : 'text-slate-400 hover:text-white'
                    }`}
                    title="False Negatives: Phishing emails missed by model"
                  >
                    Missed (FN: {report.fn})
                  </button>
                  <button
                    onClick={() => setFilterMode('FP')}
                    className={`px-2.5 py-1 rounded-lg transition ${
                      filterMode === 'FP' ? 'bg-amber-950 text-amber-300 border border-amber-800' : 'text-slate-400 hover:text-white'
                    }`}
                    title="False Positives: Legitimate emails wrongly flagged"
                  >
                    Wrongly Flagged (FP: {report.fp})
                  </button>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900/80 text-slate-400 font-medium border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Subject &amp; Sender</th>
                    <th className="py-3 px-4">True Label</th>
                    <th className="py-3 px-4">Model Score</th>
                    <th className="py-3 px-4">Prediction</th>
                    <th className="py-3 px-4">Error Type</th>
                    <th className="py-3 px-4">Inspection</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-sans">
                  {filteredRows.map((r) => (
                    <tr
                      key={r.id}
                      onClick={() => setSelectedRow(r)}
                      className={`hover:bg-slate-800/40 cursor-pointer transition ${
                        selectedRow?.id === r.id ? 'bg-slate-800/60' : ''
                      }`}
                    >
                      <td className="py-3 px-4 font-semibold text-slate-200 whitespace-nowrap">
                        {r.category}
                      </td>
                      <td className="py-3 px-4 max-w-[240px]">
                        <div className="text-slate-200 font-medium truncate">{r.subject}</div>
                        <div className="text-[11px] text-slate-400 font-mono truncate">{r.sender}</div>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            r.ground_truth_label === 1
                              ? 'bg-rose-950 text-rose-400 border border-rose-800/60'
                              : 'bg-emerald-950 text-emerald-400 border border-emerald-800/60'
                          }`}
                        >
                          {r.ground_truth_label === 1 ? 'Phishing' : 'Legitimate'}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono font-bold text-white">
                        {r.predicted_score !== undefined ? `${(r.predicted_score * 100).toFixed(0)}%` : '-'}
                      </td>
                      <td className="py-3 px-4 text-slate-300 font-medium">
                        {r.predicted_label === 1 ? 'Phishing' : 'Legitimate'}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                            r.error_type === 'TP'
                              ? 'bg-emerald-950 text-emerald-300'
                              : r.error_type === 'TN'
                              ? 'bg-cyan-950 text-cyan-300'
                              : r.error_type === 'FP'
                              ? 'bg-amber-950 text-amber-300'
                              : 'bg-rose-950 text-rose-300'
                          }`}
                        >
                          {r.error_type} ({r.is_correct ? 'Correct' : 'Error'})
                        </span>
                      </td>
                      <td className="py-3 px-4 text-indigo-400 font-semibold text-[11px] flex items-center space-x-1">
                        <span>Details</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </td>
                    </tr>
                  ))}
                  {filteredRows.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-500">
                        No rows matching the active filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Selected Row Forensic Drawer */}
            {selectedRow && (
              <div className="p-5 rounded-xl bg-slate-900 border border-indigo-900/50 space-y-3 mt-4">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-white text-xs">{selectedRow.subject}</span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold ${
                        selectedRow.is_correct ? 'bg-emerald-950 text-emerald-400' : 'bg-rose-950 text-rose-400'
                      }`}
                    >
                      {selectedRow.error_type}: {selectedRow.is_correct ? 'CORRECT CLASSIFICATION' : 'MISCLASSIFICATION'}
                    </span>
                  </div>
                  <button
                    onClick={() => setSelectedRow(null)}
                    className="text-xs text-slate-400 hover:text-white"
                  >
                    ✕ Close
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400">Sender: </span>
                    <span className="font-mono text-slate-200">{selectedRow.sender}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Ground Truth: </span>
                    <span className="font-bold text-white">{selectedRow.ground_truth_label === 1 ? 'Phishing' : 'Legitimate'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Model Fused Score: </span>
                    <span className="font-bold font-mono text-indigo-400">
                      {(selectedRow.predicted_score! * 100).toFixed(1)}% (Threshold: {(threshold * 100).toFixed(1)}%)
                    </span>
                  </div>
                </div>

                <div>
                  <div className="text-[11px] font-semibold text-slate-400 mb-1">Email Text Content:</div>
                  <p className="text-xs text-slate-200 bg-slate-950 p-3 rounded-lg border border-slate-800 leading-relaxed font-sans">
                    {selectedRow.text}
                  </p>
                </div>

                {selectedRow.warnings && selectedRow.warnings.length > 0 && (
                  <div className="flex items-center space-x-2 pt-1">
                    <span className="text-[11px] text-slate-400">Detected Signals:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedRow.warnings.map((w, idx) => (
                        <span key={idx} className="px-2 py-0.5 rounded bg-slate-800 text-indigo-300 text-[10px] font-mono">
                          {w}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
