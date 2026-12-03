import React, { useState } from 'react';
import {
  BookOpen,
  Download,
  FileCode2,
  Database,
  Layers,
  ShieldAlert,
  GitBranch,
  ExternalLink,
  ChevronRight,
  GraduationCap,
  Sparkles,
  Terminal,
  Copy,
  Check,
  Code
} from 'lucide-react';
import { PYTHON_DATASET_CODE, downloadPythonDatasetFile } from '../services/pythonDataset';

export const DesignDocumentationView: React.FC = () => {
  const [activeSection, setActiveSection] = useState<'uml' | 'architecture' | 'features' | 'database' | 'attribution' | 'python'>('architecture');
  const [copiedCode, setCopiedCode] = useState<boolean>(false);

  const pdfPath = '/assets/aistudio/Sentinel_AI_Project_Report_b1b68964.pdf';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center space-x-2">
            <BookOpen className="w-6 h-6 text-indigo-400" />
            <span>Sentinel: System Design &amp; Architecture Documentation</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Complete technical specification, UML diagrams, feature extraction formulation, and experimental validation.
          </p>
        </div>

        <a
          href={pdfPath}
          download="Sentinel_AI_Project_Report_2026.pdf"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/20 transition"
        >
          <Download className="w-4 h-4" />
          <span>Download Original Project Report (PDF)</span>
        </a>
      </div>

      {/* Navigation tabs */}
      <div className="flex flex-wrap gap-2 pb-2">
        {[
          { id: 'architecture', label: '1. Hybrid Architecture & Pipeline' },
          { id: 'uml', label: '2. Complete UML Diagrams (8 Models)' },
          { id: 'features', label: '3. Feature Extraction & NUM_COLS' },
          { id: 'python', label: '4. Python ML Pipeline & Dataset' },
          { id: 'database', label: '5. Database & API Contracts' },
          { id: 'attribution', label: '6. Academic Attribution (ALIET)' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveSection(tab.id as any)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
              activeSection === tab.id
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Section 1: Architecture & Pipeline */}
      {activeSection === 'architecture' && (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-[#111625] border border-slate-800 space-y-4">
            <h2 className="text-base font-bold text-white flex items-center space-x-2">
              <Layers className="w-5 h-5 text-indigo-400" />
              <span>The Five-Layer Hybrid Defense Strategy</span>
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              Traditional email filters rely primarily on blacklists, keyword triggers, or grammar anomalies. However, attackers leveraging modern Large Language Models (LLMs) can craft perfectly fluent, tailored Business Email Compromise (BEC) messages devoid of spelling mistakes or generic greetings. Sentinel combats this through a 5-layer fused evidence hierarchy:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-3 pt-2">
              <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
                <span className="text-[10px] font-mono text-indigo-400 font-bold uppercase">Layer 1</span>
                <h3 className="text-xs font-bold text-white">Header &amp; Routing</h3>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Reply-To vs Sender domain mismatches, display-name domain camouflage, and sender envelope parsing.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
                <span className="text-[10px] font-mono text-indigo-400 font-bold uppercase">Layer 2</span>
                <h3 className="text-xs font-bold text-white">URL &amp; Domain</h3>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Raw IPv4 link detection, multi-hyphen typosquatted hosts, and free-mail provider flags.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
                <span className="text-[10px] font-mono text-indigo-400 font-bold uppercase">Layer 3</span>
                <h3 className="text-xs font-bold text-white">Stylometry</h3>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Character count, token distribution, lexical diversity (unique/total), exclamation frequency, and sentence cadence.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
                <span className="text-[10px] font-mono text-indigo-400 font-bold uppercase">Layer 4</span>
                <h3 className="text-xs font-bold text-white">LLM Semantic Intent</h3>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Deep context examination for wire transfer redirects, invoice updates, credential portals, and approval bypasses.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
                <span className="text-[10px] font-mono text-indigo-400 font-bold uppercase">Layer 5</span>
                <h3 className="text-xs font-bold text-white">Tree Ensemble</h3>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Random Forest (300 estimators) + Gradient Boosting trees. Model disagreement reports predictive uncertainty.
                </p>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-[#111625] border border-slate-800 space-y-4">
            <h2 className="text-base font-bold text-white">
              Leakage-Safe Group-Aware Data Splitting
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              As reported in Chapter 6.6, standard random train/test splits result in artificial 100% accuracy due to identical template repetition across datasets (the 4,000 legitimate emails contain only 85 distinct message bodies). Sentinel strictly employs <code>StratifiedGroupKFold</code> based on cleaned body template signatures so no identical message structure ever leaks across train and held-out test splits.
            </p>
          </div>
        </div>
      )}

      {/* Section 2: UML Diagrams */}
      {activeSection === 'uml' && (
        <div className="space-y-6">
          {/* Use Case & Class Diagram */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl bg-[#111625] border border-slate-800 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <h3 className="text-sm font-bold text-white">Fig 5.1: Use Case Diagram</h3>
                <span className="text-[10px] font-mono text-indigo-400">Actors: Analyst &amp; Admin</span>
              </div>
              <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 font-mono text-[11px] text-slate-300 space-y-2">
                <div className="text-indigo-400 font-semibold">[User (Analyst)]</div>
                <div>&bull; Complete human verification challenge</div>
                <div>&bull; Register / Log in via single-use token</div>
                <div>&bull; Analyze email (Text / EML)</div>
                <div>&bull; Batch CSV analysis</div>
                <div>&bull; View history and dashboard metrics</div>
                <div>&bull; Submit review feedback</div>
                <div className="text-purple-400 font-semibold pt-2">[Administrator (Reviewer)]</div>
                <div>&bull; Review and approve analyst feedback</div>
                <div>&bull; Retrain model &amp; compare candidate versions</div>
                <div>&bull; View model performance insights</div>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-[#111625] border border-slate-800 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <h3 className="text-sm font-bold text-white">Fig 5.2: Class Diagram</h3>
                <span className="text-[10px] font-mono text-indigo-400">Core Entities &amp; Services</span>
              </div>
              <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 font-mono text-[11px] text-slate-300 space-y-2">
                <div className="text-emerald-400 font-semibold">User</div>
                <div className="text-slate-400">id, email, password_hash, role, created_at</div>
                <div className="text-emerald-400 font-semibold pt-1">Analysis (1 : N Warnings)</div>
                <div className="text-slate-400">id, user_id, subject, sender, score, category, uncertainty, model_version</div>
                <div className="text-emerald-400 font-semibold pt-1">Feedback</div>
                <div className="text-slate-400">id, analysis_id, user_id, verdict, corrected_label, note, approved</div>
                <div className="text-indigo-400 font-semibold pt-1">Service Classes</div>
                <div className="text-slate-400">VerificationService, FeatureExtractor, ModelScorer</div>
              </div>
            </div>
          </div>

          {/* Sequence & Activity Diagram */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl bg-[#111625] border border-slate-800 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <h3 className="text-sm font-bold text-white">Fig 5.3: Sequence Diagram</h3>
                <span className="text-[10px] font-mono text-indigo-400">Auth &amp; Analysis Lifecycles</span>
              </div>
              <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 font-mono text-[11px] text-slate-300 space-y-2">
                <div>1. Browser &rarr; GET /api/verify/challenge</div>
                <div>2. Server returns shuffled permutation + challenge_id</div>
                <div>3. Browser submits solved arrangement (time &ge; 2s)</div>
                <div>4. Server issues short-lived single-use token (120s)</div>
                <div>5. Browser &rarr; POST /api/auth/login (credentials + token)</div>
                <div>6. Server consumes token &amp; sets httpOnly session cookie</div>
                <div>7. Authenticated POST /api/analyze &rarr; Extract &rarr; Score &rarr; Save</div>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-[#111625] border border-slate-800 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <h3 className="text-sm font-bold text-white">Fig 5.6: State Chart Diagram</h3>
                <span className="text-[10px] font-mono text-indigo-400">Token &amp; Analysis States</span>
              </div>
              <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 font-mono text-[11px] text-slate-300 space-y-2">
                <div className="text-amber-400 font-semibold">Verification Token Lifecycle:</div>
                <div>[Issued] &rarr; (Login consumes token) &rarr; [Used]</div>
                <div>[Issued] &rarr; (TTL &gt; 120s exceeded) &rarr; [Expired]</div>
                <div className="text-indigo-400 font-semibold pt-2">Analysis Record Lifecycle:</div>
                <div>[Submitted] &rarr; [Scored] &rarr; [Reviewed] &rarr; [Approved for Training]</div>
              </div>
            </div>
          </div>

          {/* Component & Deployment */}
          <div className="p-6 rounded-2xl bg-[#111625] border border-slate-800 space-y-3">
            <h3 className="text-sm font-bold text-white">Fig 5.7 &amp; Fig 5.8: Component &amp; Deployment Architecture</h3>
            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 font-mono text-[11px] text-slate-300 space-y-2">
              <div>&bull; Presentation Layer: React SPA with Vite, Tailwind CSS, SVG charts, and interactive sliding puzzle.</div>
              <div>&bull; API Gateway Layer: FastAPI / Express with Pydantic validation and JWT authentication.</div>
              <div>&bull; Verification Engine: Isolated server-side human challenge service with anti-bot time thresholds.</div>
              <div>&bull; Machine Learning Engine: Fused Random Forest and Gradient Boosting models serialized in joblib format.</div>
              <div>&bull; Data Layer: SQLite database with SQLAlchemy ORM mapping Users, Analyses, Warnings, and Feedback tables.</div>
            </div>
          </div>
        </div>
      )}

      {/* Section 3: Feature Extraction */}
      {activeSection === 'features' && (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-[#111625] border border-slate-800 space-y-4">
            <h2 className="text-base font-bold text-white flex items-center space-x-2">
              <FileCode2 className="w-5 h-5 text-indigo-400" />
              <span>Machine Learning Feature Vector Formulation (NUM_COLS)</span>
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              As implemented in <code>ml/scripts/features.py</code>, the 14 continuous and discrete numerical columns extracted for each email record:
            </p>

            <div className="overflow-x-auto rounded-xl border border-slate-800">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-slate-900 text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="py-2.5 px-4">Feature Name</th>
                    <th className="py-2.5 px-4">Type</th>
                    <th className="py-2.5 px-4">Description / Extraction Rationale</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  <tr><td className="py-2 px-4 text-indigo-400">n_chars</td><td className="py-2 px-4">Integer</td><td className="py-2 px-4">Total characters in cleaned email text</td></tr>
                  <tr><td className="py-2 px-4 text-indigo-400">n_words</td><td className="py-2 px-4">Integer</td><td className="py-2 px-4">Token count matching [a-z']+</td></tr>
                  <tr><td className="py-2 px-4 text-indigo-400">lex_div</td><td className="py-2 px-4">Float</td><td className="py-2 px-4">Lexical diversity = unique words / total words</td></tr>
                  <tr><td className="py-2 px-4 text-indigo-400">urgency_hits</td><td className="py-2 px-4">Integer</td><td className="py-2 px-4">Matches in URGENCY vocabulary (asap, immediately, today)</td></tr>
                  <tr><td className="py-2 px-4 text-indigo-400">payment_hits</td><td className="py-2 px-4">Integer</td><td className="py-2 px-4">Matches in PAYMENT vocabulary (wire, invoice, bank details)</td></tr>
                  <tr><td className="py-2 px-4 text-indigo-400">cred_hits</td><td className="py-2 px-4">Integer</td><td className="py-2 px-4">Matches in CREDS vocabulary (verify your account, password)</td></tr>
                  <tr><td className="py-2 px-4 text-indigo-400">n_urls</td><td className="py-2 px-4">Integer</td><td className="py-2 px-4">Count of HTTP/HTTPS URLs present</td></tr>
                  <tr><td className="py-2 px-4 text-indigo-400">ip_urls</td><td className="py-2 px-4">Integer</td><td className="py-2 px-4">Count of URLs using raw IPv4 destinations</td></tr>
                  <tr><td className="py-2 px-4 text-indigo-400">long_urls</td><td className="py-2 px-4">Integer</td><td className="py-2 px-4">Count of URLs exceeding 75 characters in length</td></tr>
                  <tr><td className="py-2 px-4 text-indigo-400">hyphen_domains</td><td className="py-2 px-4">Integer</td><td className="py-2 px-4">Hosts containing &ge; 2 hyphens (typosquatting indicator)</td></tr>
                  <tr><td className="py-2 px-4 text-indigo-400">free_sender</td><td className="py-2 px-4">Binary</td><td className="py-2 px-4">1 if sender domain is in FREE webmail list (gmail, yahoo)</td></tr>
                  <tr><td className="py-2 px-4 text-indigo-400">reply_mismatch</td><td className="py-2 px-4">Binary</td><td className="py-2 px-4">1 if Reply-To domain differs from Sender domain</td></tr>
                  <tr><td className="py-2 px-4 text-indigo-400">display_mismatch</td><td className="py-2 px-4">Binary</td><td className="py-2 px-4">1 if display name contains an external domain</td></tr>
                  <tr><td className="py-2 px-4 text-indigo-400">exclaims</td><td className="py-2 px-4">Integer</td><td className="py-2 px-4">Frequency of exclamation marks (!) in body</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Section 4: Database & API */}
      {activeSection === 'database' && (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-[#111625] border border-slate-800 space-y-4">
            <h2 className="text-base font-bold text-white flex items-center space-x-2">
              <Database className="w-5 h-5 text-indigo-400" />
              <span>SQLAlchemy Relational Schema (Table 6.2)</span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                <div className="text-indigo-400 font-bold mb-2">TABLE users</div>
                <div className="text-slate-300">id: Integer (PK)</div>
                <div className="text-slate-300">email: String(255) (Unique)</div>
                <div className="text-slate-300">password_hash: String(255) (Bcrypt)</div>
                <div className="text-slate-300">role: String(50) ('admin' | 'analyst')</div>
                <div className="text-slate-300">created_at: DateTime</div>
              </div>

              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                <div className="text-indigo-400 font-bold mb-2">TABLE analyses</div>
                <div className="text-slate-300">id: Integer (PK)</div>
                <div className="text-slate-300">user_id: Integer (FK &rarr; users.id)</div>
                <div className="text-slate-300">subject: String(200)</div>
                <div className="text-slate-300">sender: String(200)</div>
                <div className="text-slate-300">score: Integer (0 - 100)</div>
                <div className="text-slate-300">category: String(20) ('High' | 'Medium' | 'Low')</div>
                <div className="text-slate-300">uncertainty: String(50)</div>
                <div className="text-slate-300">model_version: String(50)</div>
              </div>

              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                <div className="text-indigo-400 font-bold mb-2">TABLE analysis_warnings</div>
                <div className="text-slate-300">id: Integer (PK)</div>
                <div className="text-slate-300">analysis_id: Integer (FK &rarr; analyses.id)</div>
                <div className="text-slate-300">tag: String(100)</div>
                <div className="text-slate-300">evidence: Text</div>
              </div>

              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                <div className="text-indigo-400 font-bold mb-2">TABLE feedback</div>
                <div className="text-slate-300">id: Integer (PK)</div>
                <div className="text-slate-300">analysis_id: Integer (FK &rarr; analyses.id)</div>
                <div className="text-slate-300">user_id: Integer (FK &rarr; users.id)</div>
                <div className="text-slate-300">verdict: String(20) ('correct' | 'incorrect')</div>
                <div className="text-slate-300">corrected_label: Integer (0 | 1)</div>
                <div className="text-slate-300">approved: Boolean</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Section 4: Python ML Pipeline & Dataset */}
      {activeSection === 'python' && (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-[#111625] border border-slate-800 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-800">
              <div>
                <h2 className="text-base font-bold text-white flex items-center space-x-2">
                  <Terminal className="w-5 h-5 text-indigo-400" />
                  <span>Python Machine Learning Architecture &amp; Dataset (Chapter 6 &amp; 7)</span>
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  The original Python training pipeline uses Pandas, Scikit-learn, and the 10,000-email cleaned corpus.
                </p>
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
                  <span>{copiedCode ? 'Copied Script!' : 'Copy dataset.py'}</span>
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

            {/* 6 Python Scripts Architecture Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1.5">
                <div className="font-mono text-xs font-bold text-indigo-400">ml/scripts/features.py</div>
                <div className="text-[11px] text-slate-300">Feature Extraction</div>
                <p className="text-[10px] text-slate-500 leading-relaxed">
                  Extracts 14 numerical features (NUM_COLS) including lexical diversity, urgency keywords, URLs, and display spoof checks.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1.5">
                <div className="font-mono text-xs font-bold text-indigo-400">ml/scripts/prepare_dataset.py</div>
                <div className="text-[11px] text-slate-300">Dataset Cleaning &amp; Leakage Split</div>
                <p className="text-[10px] text-slate-500 leading-relaxed">
                  Strips format leakage artifacts (Keywords headers, signatures) and applies StratifiedGroupKFold on 85 template clusters.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1.5">
                <div className="font-mono text-xs font-bold text-indigo-400">ml/scripts/train.py</div>
                <div className="text-[11px] text-slate-300">Dual Tree Ensemble Training</div>
                <p className="text-[10px] text-slate-500 leading-relaxed">
                  Trains Random Forest (300 estimators, balanced) and Gradient Boosting (100 estimators), calibrating threshold at 0.7375.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1.5">
                <div className="font-mono text-xs font-bold text-indigo-400">ml/scripts/ablation.py</div>
                <div className="text-[11px] text-slate-300">Feature Ablation &amp; Held-Out Test</div>
                <p className="text-[10px] text-slate-500 leading-relaxed">
                  Measures subsystem contributions (TF-IDF vs Stylometric vs Fused) and evaluates leave-one-out attack generalization.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1.5">
                <div className="font-mono text-xs font-bold text-indigo-400">ml/scripts/adversarial_check.py</div>
                <div className="text-[11px] text-slate-300">Hand-written Adversarial Audit</div>
                <p className="text-[10px] text-slate-500 leading-relaxed">
                  Tests 10 hand-written real-world emails against subtle social engineering and polite tone bypass attempts.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1.5">
                <div className="font-mono text-xs font-bold text-indigo-400">ml/scripts/predict.py</div>
                <div className="text-[11px] text-slate-300">Inference &amp; SHAP Explainer</div>
                <p className="text-[10px] text-slate-500 leading-relaxed">
                  Computes probability scores, measures RF/GB model agreement to flag uncertainty, and returns local SHAP impact waterfall.
                </p>
              </div>
            </div>

            {/* Python Dataset Script Preview */}
            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-200">Python Dataset Script Preview (dataset.py)</span>
                <span className="text-[10px] font-mono text-slate-500">20 Benchmark Emails • 10 Attack Classes</span>
              </div>
              <div className="max-h-72 overflow-y-auto rounded-xl bg-slate-950 p-4 border border-slate-800 font-mono text-[11px] text-slate-300 leading-relaxed">
                <pre className="whitespace-pre">{PYTHON_DATASET_CODE}</pre>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Section 5: Academic Attribution */}
      {activeSection === 'attribution' && (
        <div className="space-y-6">
          <div className="p-8 rounded-2xl bg-[#111625] border border-slate-800 space-y-6">
            <div className="flex items-center space-x-3 pb-4 border-b border-slate-800">
              <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">
                  Department of Computer Science and Engineering
                </h2>
                <p className="text-xs text-slate-400">
                  Andhra Loyola Institute of Engineering and Technology (ALIET), Vijayawada (Affiliated to JNTU Kakinada)
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
              <div className="space-y-3">
                <h3 className="font-bold text-slate-200 uppercase tracking-wider text-[11px]">
                  Project Associates (Batch No. 6, 2025-2026)
                </h3>
                <div className="space-y-2">
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex justify-between">
                    <span className="font-semibold text-white">N. MEGHANA</span>
                    <span className="font-mono text-indigo-400">24HP1A0517</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex justify-between">
                    <span className="font-semibold text-white">P. PAVITHRA</span>
                    <span className="font-mono text-indigo-400">24HP1A0518</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex justify-between">
                    <span className="font-semibold text-white">R. SAILUBAI</span>
                    <span className="font-mono text-indigo-400">24HP1A0525</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex justify-between">
                    <span className="font-semibold text-white">P. SRUTHI</span>
                    <span className="font-mono text-indigo-400">24HP1A0529</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="font-bold text-slate-200 uppercase tracking-wider text-[11px]">
                  Faculty Guidance &amp; Department Leadership
                </h3>
                <div className="space-y-2">
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                    <div className="font-semibold text-white">Mr. VVR Manoj</div>
                    <div className="text-[11px] text-slate-400">Project Guide &amp; Assistant Professor, CSE Department</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                    <div className="font-semibold text-white">Dr. L. Kanya Kumari</div>
                    <div className="text-[11px] text-slate-400">Head of the Department, CSE</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                    <div className="font-semibold text-white">Rev. Fr. Dr. Antonysamy / Dr. O. Mahesh</div>
                    <div className="text-[11px] text-slate-400">Director &amp; Principal, ALIET Vijayawada</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
