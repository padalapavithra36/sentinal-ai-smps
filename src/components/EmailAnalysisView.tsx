import React, { useState, useEffect } from 'react';
import { analyzeEmail } from '../services/ensembleClassifier';
import { parseEmlSafe } from '../services/featureExtractor';
import { evaluateSemanticIntent } from '../services/semanticIntent';
import { db } from '../services/database';
import { HANDWRITTEN_TEST_EMAILS } from '../services/sampleData';
import { PYTHON_DATASET_ENTRIES } from '../services/pythonDataset';
import { AnalysisResult, FeedbackVerdict, RiskCategory } from '../types';
import {
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Upload,
  Sparkles,
  Send,
  CheckCircle2,
  HelpCircle,
  FileText,
  BrainCircuit,
  Binary,
  Layers,
  ChevronDown,
  Download,
  FileJson,
  Copy,
  Check,
  Printer
} from 'lucide-react';

interface EmailAnalysisViewProps {
  initialAnalysis?: AnalysisResult | null;
  onSaved?: (analysis: AnalysisResult) => void;
}

export const EmailAnalysisView: React.FC<EmailAnalysisViewProps> = ({
  initialAnalysis,
  onSaved
}) => {
  const [sender, setSender] = useState<string>(initialAnalysis?.sender || 'ceo@gmail.com');
  const [replyTo, setReplyTo] = useState<string>(initialAnalysis?.reply_to || 'funds-transfer@offshore-desk.com');
  const [subject, setSubject] = useState<string>(initialAnalysis?.subject || 'Urgent payment update: Wire release needed');
  const [text, setText] = useState<string>(
    initialAnalysis?.body_preview ||
    "Hi Priya, I'm tied up with the board until this evening. Could you process an outstanding vendor payment of $48,200 today? I will send the updated banking details separately. Please keep this between us until it is done."
  );

  const [inputMode, setInputMode] = useState<'text' | 'eml'>('text');
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [result, setResult] = useState<AnalysisResult | null>(initialAnalysis || null);

  // Feedback form state
  const [feedbackVerdict, setFeedbackVerdict] = useState<FeedbackVerdict>('correct');
  const [correctedLabel, setCorrectedLabel] = useState<number>(1);
  const [feedbackNote, setFeedbackNote] = useState<string>('');
  const [feedbackSubmitted, setFeedbackSubmitted] = useState<boolean>(false);

  // Active technical tab
  const [activeTab, setActiveTab] = useState<'warnings' | 'ensemble' | 'semantic' | 'shap'>('warnings');

  // Synchronize state when initialAnalysis prop updates
  useEffect(() => {
    if (initialAnalysis) {
      setResult(initialAnalysis);
      setSender(initialAnalysis.sender || 'ceo@gmail.com');
      setReplyTo(initialAnalysis.reply_to || '');
      setSubject(initialAnalysis.subject || '');
      setText(initialAnalysis.body_preview || '');
    }
  }, [initialAnalysis]);

  // Handle direct analysis execution
  const handleRunAnalysis = async () => {
    let currentText = text.trim();
    let currentSubject = subject.trim();
    let currentSender = sender.trim() || 'ceo@gmail.com';
    let currentReplyTo = replyTo.trim();

    // Default sample email if fields are empty so Analyze button NEVER does nothing
    if (!currentText && !currentSubject) {
      currentSubject = "Urgent payment update: Wire release needed";
      currentText = "Hi Priya, I'm tied up with the board until this evening. Could you process an outstanding vendor payment of $48,200 today? I will send the updated banking details separately. Please keep this between us until it is done.";
      setSubject(currentSubject);
      setText(currentText);
      setSender(currentSender);
    }

    setIsAnalyzing(true);
    setFeedbackSubmitted(false);

    try {
      // 1. Run local feature extraction + Random Forest / Gradient Boosting ensemble
      const preliminary = analyzeEmail(currentText, currentSubject, currentSender, currentReplyTo);

      // 2. Evaluate semantic intent via Gemini LLM with fast heuristic fallback
      const semanticResult = await evaluateSemanticIntent(currentText, currentSubject, currentSender);
      preliminary.semantic = semanticResult;

      // 3. Save to database
      const saved = db.saveAnalysis(preliminary);
      setResult(saved);
      if (onSaved) onSaved(saved);
    } catch (err) {
      console.error("Analysis execution error:", err);
      // Fallback safe analysis so user is NEVER blocked
      const fallback = analyzeEmail(currentText, currentSubject, currentSender, currentReplyTo);
      const saved = db.saveAnalysis(fallback);
      setResult(saved);
      if (onSaved) onSaved(saved);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Pre-load benchmark test case or Python dataset sample
  const handleSelectTestCase = (testKey: string) => {
    // Check handwritten test cases
    const numId = parseInt(testKey, 10);
    const item = HANDWRITTEN_TEST_EMAILS.find(e => e.id === numId);
    if (item) {
      setSender(item.sender);
      setSubject(item.subject);
      setText(item.text);
      setReplyTo('');
      setInputMode('text');
      return;
    }

    // Check Python dataset entries
    const pyEntry = PYTHON_DATASET_ENTRIES.find(p => p.id === testKey);
    if (pyEntry) {
      setSender(pyEntry.sender);
      setSubject(pyEntry.subject);
      setText(pyEntry.text);
      setReplyTo('');
      setInputMode('text');
    }
  };

  // EML file drop / upload
  const handleEmlUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        const parsed = parseEmlSafe(content);
        setSender(parsed.sender || sender);
        setSubject(parsed.subject || subject);
        setReplyTo(parsed.replyTo || '');
        setText(parsed.text || text);
        setInputMode('text');
      }
    };
    reader.readAsText(file);
  };

  // Submit feedback
  const handleSubmitFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!result) return;
    db.submitFeedback(
      result.id,
      feedbackVerdict,
      feedbackVerdict === 'incorrect' ? correctedLabel : null,
      feedbackNote
    );
    setFeedbackSubmitted(true);
  };

  const [copiedToast, setCopiedToast] = useState<boolean>(false);

  const handleExportJSON = () => {
    if (!result) return;
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(result, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `sentinel_analysis_${result.id || Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleExportTXT = () => {
    if (!result) return;
    const txtContent = `=====================================================
SENTINEL FORENSIC THREAT ASSESSMENT REPORT
=====================================================
Analysis ID      : ${result.id}
Date & Time      : ${new Date().toISOString()}
Model Version    : ${result.model_version}
Target Sender    : ${result.sender || 'Unknown'}
Reply-To         : ${result.reply_to || 'None'}
Subject          : ${result.subject || 'None'}

-----------------------------------------------------
VERDICT & RISK SCORING
-----------------------------------------------------
Risk Score       : ${result.score} / 100
Category         : ${result.category.toUpperCase()} RISK
Uncertainty      : ${result.uncertainty}
Decision Thr.    : 73.75

Model Probabilities:
- Random Forest (300 trees)   : ${(result.per_model.random_forest * 100).toFixed(1)}%
- Gradient Boosting (100 trees): ${(result.per_model.gradient_boosting * 100).toFixed(1)}%

-----------------------------------------------------
RECOMMENDED MITIGATION
-----------------------------------------------------
${result.recommendation}

-----------------------------------------------------
EVIDENCE-LINKED WARNING TAGS (${result.warnings.length})
-----------------------------------------------------
${result.warnings.map((w, idx) => `[${idx + 1}] ${w.tag}\n    Evidence: ${w.evidence}`).join('\n\n') || 'None'}

-----------------------------------------------------
LLM SEMANTIC INTENT ANALYSIS
-----------------------------------------------------
Intent Summary   : ${result.semantic?.intent_summary || 'N/A'}
Intent Score     : ${result.semantic?.social_engineering_score ?? 'N/A'}/100
Urgency Detected : ${result.semantic?.urgency_detected ? 'YES' : 'NO'}
Financial/Wire   : ${result.semantic?.financial_request ? 'YES' : 'NO'}
Cred Harvesting  : ${result.semantic?.credential_harvesting ? 'YES' : 'NO'}
Authority Spoof  : ${result.semantic?.authority_impersonation ? 'YES' : 'NO'}
Approval Bypass  : ${result.semantic?.approval_bypass ? 'YES' : 'NO'}

-----------------------------------------------------
TOP SHAP FEATURE IMPACT
-----------------------------------------------------
${result.shap_features.map(s => `- ${s.feature} (${s.label}): ${s.impact > 0 ? '+' : ''}${s.impact} [${s.direction}]`).join('\n')}

=====================================================
Sentinel Cybersecurity Detection Suite (ALIET CSE)
=====================================================`;

    const blob = new Blob([txtContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sentinel_incident_report_${result.id || Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleCopySummary = async () => {
    if (!result) return;
    const summary = `[SENTINEL THREAT ALERT]
Sender: ${result.sender}
Subject: ${result.subject}
Score: ${result.score}/100 (${result.category.toUpperCase()} RISK)
Uncertainty: ${result.uncertainty}
Action: ${result.recommendation}
Warnings: ${result.warnings.map(w => w.tag).join(', ') || 'Clean'}`;
    await navigator.clipboard.writeText(summary);
    setCopiedToast(true);
    setTimeout(() => setCopiedToast(false), 2500);
  };

  const handlePrintReport = () => {
    window.print();
  };

  const getBadgeColor = (category: RiskCategory) => {
    switch (category) {
      case 'High':
        return 'bg-rose-500/20 text-rose-400 border border-rose-500/40';
      case 'Medium':
        return 'bg-amber-500/20 text-amber-400 border border-amber-500/40';
      case 'Low':
        return 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40';
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Email Analysis</h1>
        <p className="text-xs text-slate-400 mt-1">
          5-layer hybrid inspection combining header verification, stylometry, ensemble trees, and LLM semantic intent.
        </p>
      </div>

      {/* Main Two-Column Layout matching Fig 8.7 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Email input panel */}
        <div className="lg:col-span-5 p-6 rounded-2xl bg-[#111625] border border-slate-800 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <h2 className="text-sm font-semibold text-white">Email input</h2>

            {/* Quick load test cases dropdown */}
            <div className="relative group">
              <select
                onChange={(e) => {
                  if (e.target.value) handleSelectTestCase(e.target.value);
                }}
                className="bg-slate-900 border border-slate-700 text-xs text-indigo-300 rounded-lg px-2.5 py-1 focus:outline-none cursor-pointer max-w-[210px] truncate"
                defaultValue=""
              >
                <option value="" disabled>Load benchmark sample...</option>
                <optgroup label="🐍 Python ML Dataset (10 Classes)">
                  {PYTHON_DATASET_ENTRIES.map((entry) => (
                    <option key={entry.id} value={entry.id}>
                      [{entry.label === 1 ? 'Phishing' : 'Legitimate'}] {entry.category}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="📝 Hand-written Check (Table 6.6)">
                  {HANDWRITTEN_TEST_EMAILS.map((item) => (
                    <option key={item.id} value={String(item.id)}>
                      #{item.id} [{item.expected}] {item.kind}
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>
          </div>

          {/* Sender */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Sender (From)
            </label>
            <input
              type="text"
              value={sender}
              onChange={(e) => setSender(e.target.value)}
              placeholder="e.g. executive@domain.com or &quot;CEO&quot; <ceo@gmail.com>"
              className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700/80 text-white text-xs font-mono focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Reply-To (optional for spoof checks) */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Reply-To (optional)
            </label>
            <input
              type="text"
              value={replyTo}
              onChange={(e) => setReplyTo(e.target.value)}
              placeholder="e.g. different-domain@offshore.com"
              className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700/80 text-white text-xs font-mono focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Subject */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Subject
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Email subject line..."
              className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700/80 text-white text-xs focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Input format toggle (Text vs .EML) */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-medium text-slate-300">
                Message text / .eml upload
              </label>
              <div className="flex space-x-1 bg-slate-900 p-0.5 rounded-lg border border-slate-800">
                <button
                  type="button"
                  onClick={() => setInputMode('text')}
                  className={`px-2 py-0.5 text-[11px] rounded font-medium ${
                    inputMode === 'text'
                      ? 'bg-indigo-600 text-white shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Raw Text
                </button>
                <button
                  type="button"
                  onClick={() => setInputMode('eml')}
                  className={`px-2 py-0.5 text-[11px] rounded font-medium ${
                    inputMode === 'eml'
                      ? 'bg-indigo-600 text-white shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Upload .eml
                </button>
              </div>
            </div>

            {inputMode === 'text' ? (
              <textarea
                rows={6}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Paste the full email body text here..."
                className="w-full p-3 rounded-xl bg-slate-900 border border-slate-700/80 text-white text-xs focus:outline-none focus:border-indigo-500 leading-relaxed font-sans"
              />
            ) : (
              <div className="border-2 border-dashed border-slate-700 rounded-xl p-6 text-center bg-slate-900/50 hover:bg-slate-900 transition">
                <Upload className="w-8 h-8 text-indigo-400 mx-auto mb-2" />
                <p className="text-xs text-slate-300 font-medium">
                  Drop .eml file here or browse
                </p>
                <p className="text-[10px] text-slate-500 mt-1">
                  RFC 822 format parsed safely. Attachments are never executed.
                </p>
                <input
                  type="file"
                  accept=".eml"
                  onChange={handleEmlUpload}
                  className="mt-3 text-xs text-slate-400 file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-600 file:text-white hover:file:bg-indigo-500 cursor-pointer"
                />
              </div>
            )}
          </div>

          {/* Analyze CTA button matching Fig 8.7 */}
          <button
            onClick={handleRunAnalysis}
            disabled={isAnalyzing}
            className={`w-full py-3 rounded-xl font-semibold text-xs tracking-wider uppercase transition shadow-lg flex items-center justify-center space-x-2 ${
              isAnalyzing
                ? 'bg-indigo-900/60 text-indigo-300 cursor-wait'
                : 'bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white shadow-indigo-600/30 active:scale-98'
            }`}
          >
            {isAnalyzing ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Extracting Features &amp; Fusing Signals...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Run Analysis &bull; 5-Layer Hybrid Scan</span>
              </>
            )}
          </button>
        </div>

        {/* Right Column: Email analysis result matching Fig 8.7 */}
        <div className="lg:col-span-7 space-y-4">
          {result ? (
            <div className="p-6 rounded-2xl bg-[#111625] border border-slate-800 space-y-6">
              {/* Top Score & Category Header matching Fig 8.7 */}
              <div className="flex flex-col sm:flex-row items-center justify-between p-5 rounded-2xl bg-[#0c101c] border border-slate-800/80 gap-6">
                {/* Arc / Semicircle Gauge matching Fig 8.7 */}
                <div className="flex items-center space-x-6">
                  <div className="relative w-32 h-24 flex items-end justify-center overflow-hidden">
                    {/* SVG Gauge */}
                    <svg className="w-32 h-32 transform -rotate-180" viewBox="0 0 100 100">
                      <circle
                        cx="50"
                        cy="50"
                        r="38"
                        stroke="#1e293b"
                        strokeWidth="10"
                        fill="transparent"
                        strokeDasharray="119.38 238.76"
                        strokeDashoffset="0"
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r="38"
                        stroke={
                          result.category === 'High'
                            ? '#f43f5e'
                            : result.category === 'Medium'
                            ? '#f59e0b'
                            : '#10b981'
                        }
                        strokeWidth="10"
                        fill="transparent"
                        strokeDasharray="119.38 238.76"
                        strokeDashoffset={119.38 - (result.score / 100) * 119.38}
                        strokeLinecap="round"
                        className="transition-all duration-700"
                      />
                    </svg>

                    <div className="absolute bottom-1 flex flex-col items-center">
                      <span className="text-3xl font-black text-white font-mono">
                        {result.score}
                      </span>
                      <span className="text-[9px] uppercase tracking-wider text-slate-400">
                        Risk score (0-100)
                      </span>
                    </div>
                  </div>

                  {/* Uncertainty & Model version */}
                  <div className="space-y-1">
                    <span
                      className={`inline-block px-3 py-1 rounded-xl font-black text-xs uppercase tracking-wider ${getBadgeColor(
                        result.category
                      )}`}
                    >
                      {result.category} RISK
                    </span>
                    <div className="text-xs text-slate-300 font-medium">
                      Uncertainty: <span className="text-indigo-400">{result.uncertainty}</span>
                    </div>
                    <div className="text-[10px] text-slate-500 font-mono">
                      Threshold: 73.75 &bull; {result.model_version}
                    </div>
                  </div>
                </div>

                {/* Quick Recommendation pill */}
                <div className="text-right text-xs text-slate-400 max-w-xs">
                  <div className="font-semibold text-slate-200 mb-0.5">Recommended action:</div>
                  <p className="text-[11px] leading-relaxed text-slate-300">
                    {result.recommendation}
                  </p>
                </div>
              </div>

              {/* Export Result of Analysis Action Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-xl bg-slate-900/90 border border-indigo-900/40 text-xs gap-3">
                <div className="flex items-center space-x-2 text-slate-300">
                  <Download className="w-4 h-4 text-indigo-400" />
                  <span className="font-semibold text-white">Export Result of Analysis</span>
                  <span className="text-[11px] text-slate-400 hidden sm:inline">&bull; Forensic inspection export</span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={handleExportJSON}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-medium transition flex items-center space-x-1.5 text-xs"
                    title="Download raw forensic JSON structure"
                  >
                    <FileJson className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Forensic JSON</span>
                  </button>

                  <button
                    onClick={handleExportTXT}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-medium transition flex items-center space-x-1.5 text-xs"
                    title="Download formatted text report for ticketing/SOC"
                  >
                    <FileText className="w-3.5 h-3.5 text-amber-400" />
                    <span>Incident Report (.txt)</span>
                  </button>

                  <button
                    onClick={handleCopySummary}
                    className="px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium shadow-sm transition flex items-center space-x-1.5 text-xs"
                    title="Copy threat summary for immediate Slack/Jira sharing"
                  >
                    {copiedToast ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedToast ? 'Copied!' : 'Copy Summary'}</span>
                  </button>

                  <button
                    onClick={handlePrintReport}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
                    title="Print or Save PDF report"
                  >
                    <Printer className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Navigation Tabs for Analysis Depth */}
              <div className="flex border-b border-slate-800 text-xs font-medium space-x-4">
                <button
                  onClick={() => setActiveTab('warnings')}
                  className={`pb-2.5 transition border-b-2 flex items-center space-x-1.5 ${
                    activeTab === 'warnings'
                      ? 'border-indigo-500 text-white font-semibold'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>Warning Tags ({result.warnings.length})</span>
                </button>

                <button
                  onClick={() => setActiveTab('ensemble')}
                  className={`pb-2.5 transition border-b-2 flex items-center space-x-1.5 ${
                    activeTab === 'ensemble'
                      ? 'border-indigo-500 text-white font-semibold'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Binary className="w-3.5 h-3.5" />
                  <span>RF + GB Ensemble</span>
                </button>

                <button
                  onClick={() => setActiveTab('semantic')}
                  className={`pb-2.5 transition border-b-2 flex items-center space-x-1.5 ${
                    activeTab === 'semantic'
                      ? 'border-indigo-500 text-white font-semibold'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <BrainCircuit className="w-3.5 h-3.5 text-indigo-400" />
                  <span>LLM Intent Scoring</span>
                </button>

                <button
                  onClick={() => setActiveTab('shap')}
                  className={`pb-2.5 transition border-b-2 flex items-center space-x-1.5 ${
                    activeTab === 'shap'
                      ? 'border-indigo-500 text-white font-semibold'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>SHAP Impact</span>
                </button>
              </div>

              {/* Tab 1: Warning Tags matching Fig 8.7 */}
              {activeTab === 'warnings' && (
                <div className="space-y-2.5">
                  {result.warnings.map((w, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 flex items-start space-x-3"
                    >
                      <div className="p-1 rounded-lg bg-rose-950/60 text-rose-400 mt-0.5">
                        <AlertTriangle className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-white">{w.tag}</div>
                        <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                          {w.evidence}
                        </div>
                      </div>
                    </div>
                  ))}

                  {result.warnings.length === 0 && (
                    <div className="p-4 rounded-xl bg-emerald-950/30 border border-emerald-900/40 text-emerald-400 text-xs flex items-center space-x-2">
                      <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                      <span>No explicit high-risk header, URL, or keyword anomalies detected.</span>
                    </div>
                  )}
                </div>
              )}

              {/* Tab 2: RF + GB Ensemble details */}
              {activeTab === 'ensemble' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    {/* Random Forest */}
                    <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-2">
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>Random Forest (300 trees)</span>
                        <span className="font-mono text-indigo-400">
                          {(result.per_model.random_forest * 100).toFixed(1)}%
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-indigo-500"
                          style={{ width: `${result.per_model.random_forest * 100}%` }}
                        />
                      </div>
                      <p className="text-[10px] text-slate-500 leading-relaxed">
                        Balanced class weights, bootstrapped feature trees.
                      </p>
                    </div>

                    {/* Gradient Boosting */}
                    <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-2">
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>Gradient Boosting (100 trees)</span>
                        <span className="font-mono text-purple-400">
                          {(result.per_model.gradient_boosting * 100).toFixed(1)}%
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-purple-500"
                          style={{ width: `${result.per_model.gradient_boosting * 100}%` }}
                        />
                      </div>
                      <p className="text-[10px] text-slate-500 leading-relaxed">
                        Sequential residual correction, highly sensitive to subtle cues.
                      </p>
                    </div>
                  </div>

                  {/* Disagreement explanation */}
                  <div className="p-3 rounded-xl bg-slate-900/50 border border-slate-800 text-[11px] text-slate-400">
                    <span className="text-slate-200 font-semibold">Model Agreement: </span>
                    Difference is {Math.abs(result.per_model.random_forest - result.per_model.gradient_boosting).toFixed(3)}.
                    Reported uncertainty: <span className="text-indigo-300 font-medium">{result.uncertainty}</span>.
                  </div>
                </div>
              )}

              {/* Tab 3: LLM Semantic Intent */}
              {activeTab === 'semantic' && (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-indigo-950/30 border border-indigo-800/40 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <BrainCircuit className="w-4 h-4 text-indigo-400" />
                        <span className="text-xs font-bold text-white">Semantic Intent Assessment</span>
                      </div>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-900 text-indigo-200">
                        {result.semantic.model_used || 'Gemini 2.5'}
                      </span>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/60 p-3 rounded-lg border border-slate-800">
                      {result.semantic.intent_summary || 'Evaluating semantic intents...'}
                    </p>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1 text-[11px]">
                      <div className={`p-2 rounded-lg border ${result.semantic.financial_request ? 'bg-rose-950/40 border-rose-800 text-rose-300' : 'bg-slate-900 border-slate-800 text-slate-400'}`}>
                        Financial/Wire: {result.semantic.financial_request ? 'YES' : 'No'}
                      </div>
                      <div className={`p-2 rounded-lg border ${result.semantic.credential_harvesting ? 'bg-rose-950/40 border-rose-800 text-rose-300' : 'bg-slate-900 border-slate-800 text-slate-400'}`}>
                        Credential Lure: {result.semantic.credential_harvesting ? 'YES' : 'No'}
                      </div>
                      <div className={`p-2 rounded-lg border ${result.semantic.authority_impersonation ? 'bg-rose-950/40 border-rose-800 text-rose-300' : 'bg-slate-900 border-slate-800 text-slate-400'}`}>
                        Executive Spoof: {result.semantic.authority_impersonation ? 'YES' : 'No'}
                      </div>
                      <div className={`p-2 rounded-lg border ${result.semantic.approval_bypass ? 'bg-amber-950/40 border-amber-800 text-amber-300' : 'bg-slate-900 border-slate-800 text-slate-400'}`}>
                        Approval Bypass: {result.semantic.approval_bypass ? 'YES' : 'No'}
                      </div>
                      <div className={`p-2 rounded-lg border ${result.semantic.urgency_detected ? 'bg-amber-950/40 border-amber-800 text-amber-300' : 'bg-slate-900 border-slate-800 text-slate-400'}`}>
                        Urgent Pretext: {result.semantic.urgency_detected ? 'YES' : 'No'}
                      </div>
                      <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-indigo-300 font-mono">
                        Intent Score: {result.semantic.social_engineering_score ?? 50}/100
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab 4: SHAP Feature Impact Waterfall */}
              {activeTab === 'shap' && (
                <div className="space-y-3">
                  <p className="text-xs text-slate-400">
                    Local SHAP attribution values show how extracted signals push the fused decision score:
                  </p>
                  <div className="space-y-2">
                    {result.shap_features.map((item, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between text-xs"
                      >
                        <div className="min-w-0 pr-3">
                          <div className="font-semibold text-slate-200">{item.feature}</div>
                          <div className="text-[10px] text-slate-400 font-mono truncate">{item.label}</div>
                        </div>

                        <div className="flex items-center space-x-2 flex-shrink-0">
                          <span
                            className={`font-mono font-bold text-xs ${
                              item.direction === 'phishing' ? 'text-rose-400' : 'text-emerald-400'
                            }`}
                          >
                            {item.impact > 0 ? `+${item.impact}` : item.impact}
                          </span>
                          <span
                            className={`text-[9px] uppercase px-1.5 py-0.5 rounded font-bold ${
                              item.direction === 'phishing'
                                ? 'bg-rose-950 text-rose-300'
                                : 'bg-emerald-950 text-emerald-300'
                            }`}
                          >
                            {item.direction}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Disclaimer */}
              <div className="text-[10px] text-slate-500 italic border-t border-slate-800/80 pt-3">
                {result.disclaimer}
              </div>

              {/* Analyst Feedback Form matching Chapter 6.4 & 7.10 */}
              <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-white">Analyst Feedback Loop</h3>
                  {feedbackSubmitted && (
                    <span className="text-[11px] text-emerald-400 flex items-center space-x-1 font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Feedback logged for audit</span>
                    </span>
                  )}
                </div>

                {!feedbackSubmitted ? (
                  <form onSubmit={handleSubmitFeedback} className="space-y-3">
                    <div className="grid grid-cols-3 gap-2">
                      {(['correct', 'incorrect', 'unsure'] as FeedbackVerdict[]).map((v) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => setFeedbackVerdict(v)}
                          className={`py-1.5 px-2 rounded-lg text-xs font-semibold capitalize transition border ${
                            feedbackVerdict === v
                              ? 'bg-indigo-600 border-indigo-500 text-white shadow'
                              : 'bg-slate-800/60 border-slate-700 text-slate-400 hover:text-white'
                          }`}
                        >
                          {v}
                        </button>
                      ))}
                    </div>

                    {feedbackVerdict === 'incorrect' && (
                      <div className="flex items-center space-x-3 text-xs text-slate-300">
                        <span>True Label:</span>
                        <label className="flex items-center space-x-1 cursor-pointer">
                          <input
                            type="radio"
                            name="correctedLabel"
                            checked={correctedLabel === 1}
                            onChange={() => setCorrectedLabel(1)}
                            className="text-indigo-600"
                          />
                          <span>Phishing (1)</span>
                        </label>
                        <label className="flex items-center space-x-1 cursor-pointer">
                          <input
                            type="radio"
                            name="correctedLabel"
                            checked={correctedLabel === 0}
                            onChange={() => setCorrectedLabel(0)}
                            className="text-indigo-600"
                          />
                          <span>Legitimate (0)</span>
                        </label>
                      </div>
                    )}

                    <input
                      type="text"
                      value={feedbackNote}
                      onChange={(e) => setFeedbackNote(e.target.value)}
                      placeholder="Reviewer note (e.g. false negative due to polite pretexting)..."
                      className="w-full px-3 py-1.5 text-xs rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-indigo-500"
                    />

                    <button
                      type="submit"
                      className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow transition"
                    >
                      Submit Feedback
                    </button>
                  </form>
                ) : (
                  <p className="text-xs text-slate-400">
                    Your feedback is saved separately in the feedback queue. Only approved feedback will be utilized during model retraining.
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="h-full min-h-[400px] p-8 rounded-2xl bg-[#111625] border border-slate-800 border-dashed flex flex-col items-center justify-center text-center">
              <div className="w-14 h-14 rounded-2xl bg-indigo-950/60 border border-indigo-800/40 flex items-center justify-center text-indigo-400 mb-4">
                <ShieldAlert className="w-7 h-7" />
              </div>
              <h3 className="text-base font-bold text-white mb-1">Awaiting Email Submission</h3>
              <p className="text-xs text-slate-400 max-w-sm leading-relaxed mb-6">
                Paste message content or select one of the 10 benchmark test emails on the left to execute the 5-layer detection pipeline.
              </p>
              <button
                onClick={handleRunAnalysis}
                disabled={isAnalyzing}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white text-xs font-semibold shadow-lg shadow-indigo-600/30 transition flex items-center space-x-2 active:scale-98"
              >
                <Sparkles className="w-4 h-4" />
                <span>Run Analysis on Sample Email</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
