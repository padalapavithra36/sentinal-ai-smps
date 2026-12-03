import React, { useState, useEffect, useRef } from 'react';
import { analyzeEmail } from '../services/ensembleClassifier';
import { BatchAnalysisItem, RiskCategory } from '../types';
import { parseDatasetFile, ParsedDatasetResult } from '../services/datasetParser';
import {
  PYTHON_DATASET_ENTRIES,
  PYTHON_DATASET_CODE,
  downloadPythonDatasetFile
} from '../services/pythonDataset';
import {
  Upload,
  FileSpreadsheet,
  Download,
  Play,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Search,
  Filter,
  FileCode,
  FileText,
  Database,
  Trash2,
  Check,
  Layers,
  AlertTriangle,
  FileCheck,
  Code,
  Copy,
  Terminal,
  X
} from 'lucide-react';


const SAMPLE_BATCH_EMAILS: Omit<BatchAnalysisItem, 'id' | 'status'>[] = [
  {
    sender: 'ceo-office@gmail.com',
    subject: 'Urgent: Wire Payment Required Immediately',
    text: "Priya, I'm stuck in an executive meeting. Wire $52,000 to our contractor account right away. Bank details are attached."
  },
  {
    sender: 'payroll-portal@internal-secure.net',
    subject: 'Direct Deposit Account Verification',
    text: "Please verify your direct deposit routing and bank details using our portal link to prevent salary delay this Friday."
  },
  {
    sender: 'it-admin@company-sso.online',
    subject: 'Your Mailbox Storage is Full',
    text: "Your email mailbox storage has reached 99%. Enter your login credentials and password to expand quota immediately."
  },
  {
    sender: 'notifications@vendor-invoice-pay.com',
    subject: 'Remittance change notice for upcoming invoice',
    text: "Dear Accounts, we updated our bank migration details. Please transfer future payments to IBAN GB44BARC2020."
  },
  {
    sender: 'sarah.miller@aliet.ac.in',
    subject: 'Project sprint review slide deck',
    text: "Hi team, I've shared the slide deck for tomorrow's engineering presentation in our project folder. Please review slide 4."
  },
  {
    sender: 'library@aliet.ac.in',
    subject: 'Library book return reminder',
    text: "Please return borrowed books on Computer Networks before Saturday 3 PM to avoid late fines."
  },
  {
    sender: 'anand.kumar@aliet.ac.in',
    subject: 'CSE Department Colloquium on Friday',
    text: "Dear Students, there will be a technical talk on Large Language Models in the college auditorium this Friday at 11 AM."
  },
  {
    sender: 'billing@cloud-support-alert.com',
    subject: 'Urgent: Cloud server suspension warning',
    text: "Your account has an overdue balance. Pay immediately with gift card or wire transfer to prevent server termination."
  },
  {
    sender: 'reception@hotel-grand.com',
    subject: 'Your conference booking confirmation',
    text: "Thank you for reserving the conference room for the academic seminar. The booking receipt is confirmed."
  },
  {
    sender: 'alumni-affairs@aliet.ac.in',
    subject: 'ALIET Annual Alumni Meet Invitation',
    text: "We warmly invite you to attend the 2026 Annual Alumni Meet at our Vijayawada campus. RSVP by Wednesday."
  }
];

export const BatchAnalysisView: React.FC = () => {
  const [items, setItems] = useState<BatchAnalysisItem[]>([]);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showPythonCodeModal, setShowPythonCodeModal] = useState<boolean>(false);
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [datasetMeta, setDatasetMeta] = useState<{
    fileName: string;
    format: string;
    count: number;
    warning?: string;
  } | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadPythonBatch = () => {
    const loaded: BatchAnalysisItem[] = PYTHON_DATASET_ENTRIES.map((entry) => ({
      id: entry.id,
      sender: entry.sender,
      subject: entry.subject,
      text: entry.text,
      status: 'pending'
    }));
    setItems(loaded);
    setProgress(0);
    setDatasetMeta({
      fileName: 'dataset.py (Python ML 10-Class Corpus)',
      format: 'Python Dataset (.py)',
      count: loaded.length
    });
    setUploadError(null);
    return loaded;
  };

  const loadSampleBatch = () => {
    const loaded: BatchAnalysisItem[] = SAMPLE_BATCH_EMAILS.map((em, idx) => ({
      ...em,
      id: `sample-${Date.now()}-${idx + 1}`,
      status: 'pending'
    }));
    setItems(loaded);
    setProgress(0);
    setDatasetMeta({
      fileName: 'sentinel_enterprise_sample.json',
      format: 'Built-in Enterprise Feed',
      count: loaded.length
    });
    setUploadError(null);
  };

  // Auto-load Python dataset on initial mount so user immediately has data ready to scan
  useEffect(() => {
    loadPythonBatch();
  }, []);

  const handleClearBatch = () => {
    setItems([]);
    setProgress(0);
    setDatasetMeta(null);
    setUploadError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (!content || content.trim().length === 0) {
        setUploadError(`The selected file "${file.name}" is empty.`);
        return;
      }

      try {
        const parsedResult: ParsedDatasetResult = parseDatasetFile(content, file.name);

        if (!parsedResult.success || parsedResult.records.length === 0) {
          setUploadError(`Could not extract valid records from "${file.name}". Ensure it is a valid .py, CSV, TSV, JSON, JSONL, TXT, DAT, or EML dataset.`);
          return;
        }

        const batchItems: BatchAnalysisItem[] = parsedResult.records.map((rec, idx) => ({
          id: rec.id || `batch-${idx + 1}`,
          sender: rec.sender || 'dataset-upload@enterprise.corp',
          subject: rec.subject || `Dataset Entry #${idx + 1}`,
          text: rec.text,
          status: 'pending'
        }));

        setItems(batchItems);
        setProgress(0);
        setDatasetMeta({
          fileName: file.name,
          format: parsedResult.format,
          count: batchItems.length,
          warning: parsedResult.warning
        });
      } catch (err: any) {
        setUploadError(`Failed to parse dataset file: ${err?.message || 'Unknown parsing error'}`);
      }
    };

    reader.onerror = () => {
      setUploadError(`Failed to read file "${file.name}".`);
    };

    reader.readAsText(file);
  };

  const runBatchProcessing = async () => {
    if (isProcessing) return;
    let list = items;
    // If empty, auto-load Python batch so the button ALWAYS works immediately!
    if (list.length === 0) {
      list = loadPythonBatch();
    }
    setIsProcessing(true);

    const updated = [...list];
    for (let i = 0; i < updated.length; i++) {
      updated[i].status = 'processing';
      setItems([...updated]);

      // Small async delay for realistic batch progression
      await new Promise(r => setTimeout(r, 60));

      const res = analyzeEmail(updated[i].text, updated[i].subject, updated[i].sender);
      updated[i].score = res.score;
      updated[i].category = res.category;
      updated[i].uncertainty = res.uncertainty;
      updated[i].warning_count = res.warnings.length;
      updated[i].top_warning = res.warnings[0]?.tag || 'None';
      updated[i].status = 'completed';

      setProgress(Math.round(((i + 1) / updated.length) * 100));
      setItems([...updated]);
    }

    setIsProcessing(false);
  };

  const downloadResultsCSV = () => {
    if (items.length === 0) return;
    const headers = ['ID', 'Sender', 'Subject', 'Risk Score', 'Category', 'Uncertainty', 'Warning Count', 'Top Warning'];
    const rows = items.map(item => [
      `"${item.id}"`,
      `"${item.sender.replace(/"/g, '""')}"`,
      `"${item.subject.replace(/"/g, '""')}"`,
      item.score ?? '',
      item.category ?? '',
      `"${item.uncertainty ?? ''}"`,
      item.warning_count ?? 0,
      `"${item.top_warning ?? ''}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `sentinel_batch_results_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadResultsJSON = () => {
    if (items.length === 0) return;
    const jsonStr = JSON.stringify(items, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `sentinel_batch_results_${Date.now()}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const completedItems = items.filter(i => i.status === 'completed');
  const highCount = completedItems.filter(i => i.category === 'High').length;
  const mediumCount = completedItems.filter(i => i.category === 'Medium').length;
  const lowCount = completedItems.filter(i => i.category === 'Low').length;
  const avgScore = completedItems.length > 0
    ? Math.round(completedItems.reduce((acc, curr) => acc + (curr.score || 0), 0) / completedItems.length)
    : 0;

  const filteredItems = items.filter(item => {
    const matchesFilter = filterCategory === 'all' || item.category === filterCategory;
    const matchesSearch =
      item.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.sender.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.text.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-white">Batch Dataset Analysis</h1>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              Universal Format Ingest
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Bulk threat inspection across any dataset format: CSV, TSV, JSON, JSONL, TXT, DAT, or raw EML email archives.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={loadPythonBatch}
            className="px-3.5 py-2 rounded-xl bg-indigo-950/90 border border-indigo-600/60 text-indigo-200 text-xs font-semibold hover:bg-indigo-900 transition flex items-center space-x-1.5 shadow-sm shadow-indigo-900/30"
            title="Load 20-sample Python ML dataset covering all 10 attack classes from project report"
          >
            <Terminal className="w-3.5 h-3.5 text-indigo-400" />
            <span>Load Python Dataset (.py)</span>
          </button>

          <button
            onClick={() => setShowPythonCodeModal(true)}
            className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 text-xs font-semibold hover:bg-slate-800 transition flex items-center space-x-1.5"
            title="View dataset.py source code and DataFrame structure"
          >
            <Code className="w-3.5 h-3.5 text-amber-400" />
            <span>View dataset.py</span>
          </button>

          <button
            onClick={downloadPythonDatasetFile}
            className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 text-xs font-semibold hover:bg-slate-800 transition flex items-center space-x-1.5"
            title="Download dataset.py file"
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            <span>Download .py</span>
          </button>

          <button
            onClick={loadSampleBatch}
            className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 text-xs font-semibold hover:bg-slate-800 transition flex items-center space-x-1.5"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>Enterprise Feed</span>
          </button>

          {items.length > 0 && (
            <button
              onClick={handleClearBatch}
              className="px-3 py-2 rounded-xl bg-slate-900/80 border border-rose-900/40 text-rose-300 hover:bg-rose-950/40 text-xs font-medium transition flex items-center space-x-1"
              title="Clear current batch"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          )}

          {completedItems.length > 0 && (
            <>
              <button
                onClick={downloadResultsCSV}
                className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-600/20 transition flex items-center space-x-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV</span>
              </button>
              <button
                onClick={downloadResultsJSON}
                className="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/20 transition flex items-center space-x-1.5"
              >
                <FileCode className="w-3.5 h-3.5" />
                <span>Export JSON</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Batch Controls & Upload Box */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Upload box */}
        <div className="md:col-span-2 p-6 rounded-2xl bg-[#111625] border border-slate-800 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-sm font-semibold text-white">Upload Target Dataset</h2>
                <span className="px-1.5 py-0.5 text-[10px] rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  Any File Accepted
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Select any Python (.py), CSV, TSV, JSON, or EML dataset. Formats are mapped automatically.
              </p>
            </div>
            <Database className="w-5 h-5 text-indigo-400" />
          </div>

          {/* Supported Format Tags */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-slate-400 mr-1">Supported formats:</span>
            {['Python Dataset (.py)', 'CSV', 'TSV', 'JSON Array', 'JSONL / NDJSON', 'Plaintext Lines', 'DAT', 'EML / RFC-822'].map((fmt) => (
              <span
                key={fmt}
                className={`px-2 py-0.5 text-[10px] font-mono rounded border ${
                  fmt.includes('.py')
                    ? 'bg-indigo-950/80 text-indigo-300 border-indigo-700/80 font-bold'
                    : 'bg-slate-900 border-slate-700/80 text-slate-300'
                }`}
              >
                {fmt}
              </span>
            ))}
          </div>

          {/* Error Banner if any */}
          {uploadError && (
            <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-800/50 flex items-start space-x-2 text-rose-300 text-xs">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{uploadError}</span>
            </div>
          )}

          {/* Loaded Dataset Info Pill */}
          {datasetMeta && (
            <div className="p-3 rounded-xl bg-indigo-950/40 border border-indigo-800/50 flex items-center justify-between text-xs">
              <div className="flex items-center space-x-2.5">
                <FileCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <div>
                  <span className="font-semibold text-white">{datasetMeta.fileName}</span>
                  <span className="text-slate-400 mx-1.5">•</span>
                  <span className="text-indigo-300 font-medium">Format: {datasetMeta.format}</span>
                  <span className="text-slate-400 mx-1.5">•</span>
                  <span className="text-slate-300 font-bold">{datasetMeta.count} records loaded</span>
                </div>
              </div>
              <button
                onClick={handleClearBatch}
                className="text-slate-400 hover:text-white p-1 rounded-md transition"
                title="Remove dataset"
              >
                <Trash2 className="w-3.5 h-3.5 text-slate-400 hover:text-rose-400" />
              </button>
            </div>
          )}

          <div className="py-2 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="w-full sm:w-auto">
              <label className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer shadow-lg shadow-indigo-600/20 transition">
                <Upload className="w-4 h-4" />
                <span>Choose Any Dataset File (.py, .csv, etc.)</span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".py,.csv,.tsv,.tab,.txt,.json,.jsonl,.ndjson,.dat,.eml,.msg,text/*,application/json,*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
              <span className="ml-2.5 text-[11px] text-slate-400">
                {items.length === 0 ? 'No file selected' : `${items.length} records ready`}
              </span>
            </div>

            <button
              onClick={runBatchProcessing}
              disabled={isProcessing}
              className={`w-full sm:w-auto px-6 py-2.5 rounded-xl font-semibold text-xs tracking-wider uppercase transition shadow-lg flex items-center justify-center space-x-2 ${
                isProcessing
                  ? 'bg-indigo-900/60 text-indigo-300 cursor-wait'
                  : 'bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white shadow-indigo-600/30 active:scale-98'
              }`}
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>
                {isProcessing
                  ? `Analyzing Fleet (${progress}%)...`
                  : `Run Analysis (${items.length > 0 ? items.length : 'Auto-Load & Run'})`}
              </span>
            </button>
          </div>

          {/* Progress bar */}
          <div className="space-y-1.5 pt-2 border-t border-slate-800/80">
            <div className="flex justify-between text-xs text-slate-400">
              <span>Processing Fleet Progress</span>
              <span className="font-mono text-indigo-400 font-bold">{progress}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Batch Stats KPI */}
        <div className="p-6 rounded-2xl bg-[#111625] border border-slate-800 space-y-4 flex flex-col justify-between">
          <h2 className="text-sm font-semibold text-white">Batch Telemetry</h2>

          <div className="space-y-3">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">Total queued:</span>
              <span className="font-mono font-bold text-white">{items.length}</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">Completed:</span>
              <span className="font-mono font-bold text-emerald-400">{completedItems.length}</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">High Risk Attacks:</span>
              <span className="font-mono font-bold text-rose-400">{highCount}</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">Average Risk Score:</span>
              <span className="font-mono font-bold text-amber-400">{avgScore}/100</span>
            </div>
          </div>

          <div className="text-[11px] text-slate-500 pt-2 border-t border-slate-800">
            Processed via Random Forest &amp; Gradient Boosting models.
          </div>
        </div>
      </div>

      {/* Batch Results Table */}
      <div className="p-6 rounded-2xl bg-[#111625] border border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
            <h2 className="text-sm font-semibold text-white">Batch Inspection Queue</h2>
            <span className="text-xs text-slate-500 font-mono">({filteredItems.length} rows)</span>
          </div>

          {/* Search & Category Filter */}
          <div className="flex items-center space-x-3 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search subject or sender..."
                className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-indigo-500"
              />
            </div>

            <select
              value={filterCategory}
              onChange={e => setFilterCategory(e.target.value)}
              className="bg-slate-900 border border-slate-800 text-xs text-slate-300 rounded-xl px-3 py-1.5 focus:outline-none cursor-pointer"
            >
              <option value="all">All Categories</option>
              <option value="High">High Risk</option>
              <option value="Medium">Medium Risk</option>
              <option value="Low">Low Risk</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/80 text-slate-400 font-medium border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Sender</th>
                <th className="py-3 px-4">Subject</th>
                <th className="py-3 px-4">Risk Score</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Uncertainty</th>
                <th className="py-3 px-4">Key Warning</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {filteredItems.map(item => (
                <tr key={item.id} className="hover:bg-slate-800/40 transition">
                  <td className="py-3 px-4 font-mono text-slate-300 max-w-[180px] truncate">
                    {item.sender}
                  </td>
                  <td className="py-3 px-4 text-slate-200 max-w-[240px] truncate">
                    {item.subject}
                  </td>
                  <td className="py-3 px-4 font-mono font-bold">
                    {item.score !== undefined ? (
                      <span className={item.score >= 70 ? 'text-rose-400' : item.score >= 40 ? 'text-amber-400' : 'text-emerald-400'}>
                        {item.score}
                      </span>
                    ) : (
                      <span className="text-slate-600">-</span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    {item.category ? (
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          item.category === 'High'
                            ? 'bg-rose-950 text-rose-400 border border-rose-800/60'
                            : item.category === 'Medium'
                            ? 'bg-amber-950 text-amber-400 border border-amber-800/60'
                            : 'bg-emerald-950 text-emerald-400 border border-emerald-800/60'
                        }`}
                      >
                        {item.category}
                      </span>
                    ) : (
                      <span className="text-slate-600">-</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-slate-400 text-[11px]">
                    {item.uncertainty || '-'}
                  </td>
                  <td className="py-3 px-4 text-slate-300 text-[11px] truncate max-w-[180px]">
                    {item.top_warning || '-'}
                  </td>
                  <td className="py-3 px-4">
                    {item.status === 'completed' ? (
                      <span className="text-emerald-400 flex items-center space-x-1 font-semibold text-[11px]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Ready</span>
                      </span>
                    ) : item.status === 'processing' ? (
                      <span className="text-indigo-400 animate-pulse text-[11px]">
                        Scanning...
                      </span>
                    ) : (
                      <span className="text-slate-500 text-[11px]">Queued</span>
                    )}
                  </td>
                </tr>
              ))}
              {filteredItems.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    No batch emails loaded. Click "Load Sample Enterprise Feed" above to begin.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      {/* Python Dataset Source Code Modal */}
      {showPythonCodeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-3xl bg-[#101524] border border-slate-800 rounded-3xl shadow-2xl p-6 text-white flex flex-col max-h-[85vh]">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <Terminal className="w-5 h-5 text-indigo-400" />
                <h3 className="text-base font-bold text-white">dataset.py - Python Machine Learning Corpus</h3>
              </div>
              <button
                onClick={() => setShowPythonCodeModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-400 mt-2 mb-3 leading-relaxed">
              Cleaned Python dataset definition directly compatible with Pandas, Scikit-learn, and the Sentinel ML pipeline (<code className="text-indigo-300">ml/scripts/prepare_dataset.py</code>). Contains all 10 attack classes and 10 legitimate templates.
            </p>

            <div className="flex-1 overflow-y-auto rounded-xl bg-slate-950 p-4 border border-slate-800 font-mono text-[11px] text-slate-300 leading-relaxed">
              <pre className="whitespace-pre">{PYTHON_DATASET_CODE}</pre>
            </div>

            <div className="flex items-center justify-between pt-4 mt-2 border-t border-slate-800">
              <div className="text-[11px] text-slate-500 font-mono">
                Format: Python 3.10+ / Pandas DataFrame / Dictionary List
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={async () => {
                    await navigator.clipboard.writeText(PYTHON_DATASET_CODE);
                    setCopiedCode(true);
                    setTimeout(() => setCopiedCode(false), 2000);
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-900 border border-slate-700 hover:bg-slate-800 text-slate-200 text-xs font-semibold flex items-center space-x-1.5 transition"
                >
                  {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedCode ? 'Copied Python Script!' : 'Copy Python Code'}</span>
                </button>
                <button
                  onClick={downloadPythonDatasetFile}
                  className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center space-x-1.5 shadow transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download dataset.py</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
