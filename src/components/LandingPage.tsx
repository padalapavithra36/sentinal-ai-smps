import React from 'react';
import {
  ShieldAlert,
  Link2,
  FileCode2,
  BrainCircuit,
  Binary,
  ArrowRight,
  Sparkles,
  Lock,
  GraduationCap,
  BookOpen
} from 'lucide-react';

interface LandingPageProps {
  onGetStarted: () => void;
  onExploreDocs?: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onGetStarted, onExploreDocs }) => {
  const layers = [
    {
      id: 'header',
      title: 'Header analysis',
      desc: 'Routing paths, Reply-To mismatches, and display name impersonation spoof checks.',
      icon: ShieldAlert,
      tag: 'Layer 1'
    },
    {
      id: 'url',
      title: 'URL and domain checks',
      desc: 'Raw IP address destinations, typosquatted hyphens, and suspicious webmail senders.',
      icon: Link2,
      tag: 'Layer 2'
    },
    {
      id: 'stylometric',
      title: 'Stylometric analysis',
      desc: 'Lexical diversity, token distribution, urgency keywords, and burstiness patterns.',
      icon: FileCode2,
      tag: 'Layer 3'
    },
    {
      id: 'llm',
      title: 'LLM semantic intent',
      desc: 'Deep intent scoring: invoice alterations, credential requests, and approval bypasses.',
      icon: BrainCircuit,
      tag: 'Layer 4'
    },
    {
      id: 'ensemble',
      title: 'Ensemble classification',
      desc: 'Dual Random Forest & Gradient Boosting trees with model disagreement uncertainty.',
      icon: Binary,
      tag: 'Layer 5'
    }
  ];

  return (
    <div className="min-h-screen bg-[#0b0f19] text-white flex flex-col justify-between relative overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-indigo-600/10 blur-[130px] rounded-full pointer-events-none" />
      <div className="absolute top-1/3 left-1/3 w-[350px] h-[350px] bg-purple-600/10 blur-[120px] rounded-full pointer-events-none" />

      {/* Top micro navbar */}
      <div className="relative z-10 max-w-6xl mx-auto w-full px-6 py-6 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center font-bold text-sm shadow-md shadow-indigo-500/30">
            S
          </div>
          <span className="font-extrabold tracking-wider text-white">SENTINEL</span>
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-xs font-mono text-emerald-400 bg-emerald-950/60 px-2.5 py-1 rounded-lg border border-emerald-800/40">
            Model v20261030134409 Online
          </span>
        </div>
      </div>

      {/* Main hero section as in Fig 8.2 */}
      <main className="relative z-10 max-w-5xl mx-auto w-full px-6 py-12 flex flex-col items-center text-center">
        {/* Academic Project pill */}
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-indigo-950/70 border border-indigo-700/50 text-indigo-300 text-xs font-medium mb-8 backdrop-blur-sm">
          <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
          <span>Major Project: Academic Year 2025-2026</span>
        </div>

        {/* Big Sentinel Title matching Fig 8.2 */}
        <h1 className="text-5xl sm:text-7xl font-extrabold tracking-tight text-white mb-4">
          Sentinel
        </h1>

        {/* Subtitle matching Fig 8.2 */}
        <p className="text-lg sm:text-xl text-slate-300 max-w-2xl font-light leading-relaxed mb-10">
          LLM-based detection of AI-generated phishing and BEC emails
        </p>

        {/* Get started & documentation buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4 mb-16">
          <button
            onClick={onGetStarted}
            className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white font-semibold text-sm shadow-xl shadow-indigo-500/25 transition-all transform hover:-translate-y-0.5 active:translate-y-0 flex items-center space-x-2"
          >
            <Lock className="w-4 h-4 text-indigo-200" />
            <span>Get started</span>
          </button>
          {onExploreDocs && (
            <button
              onClick={onExploreDocs}
              className="px-6 py-3.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-700 text-slate-200 font-semibold text-sm transition-all flex items-center space-x-2 shadow-sm"
            >
              <BookOpen className="w-4 h-4 text-indigo-400" />
              <span>Project Report &amp; UML</span>
            </button>
          )}
        </div>

        {/* 5 Feature Cards row matching Fig 8.2 */}
        <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {layers.map((layer) => {
            const Icon = layer.icon;
            return (
              <div
                key={layer.id}
                className="group p-5 rounded-2xl bg-[#111625]/90 border border-slate-800 hover:border-indigo-500/40 hover:bg-[#141b2e] transition-all text-left flex flex-col justify-between"
              >
                <div>
                  <div className="w-9 h-9 rounded-xl bg-indigo-950/60 border border-indigo-800/40 flex items-center justify-center text-indigo-400 mb-3 group-hover:scale-110 transition-transform">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="text-[10px] font-mono text-indigo-400 font-semibold mb-1 uppercase tracking-wider">
                    {layer.tag}
                  </div>
                  <h3 className="text-sm font-semibold text-white mb-2 leading-tight">
                    {layer.title}
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed font-normal">
                    {layer.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* Footer attribution matching the Project Report title page */}
      <footer className="relative z-10 border-t border-slate-900 bg-[#090d15] py-6 px-6 text-center text-xs text-slate-500">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2 text-slate-400">
            <GraduationCap className="w-4 h-4 text-indigo-400" />
            <span>Department of Computer Science &amp; Engineering, ALIET (Affiliated to JNTU Kakinada)</span>
          </div>
          <div className="text-slate-500">
            Project Batch No. 6 &bull; N. Meghana, P. Pavithra, R. Sailubai, P. Sruthi &bull; Guidance: Mr. VVR Manoj
          </div>
        </div>
      </footer>
    </div>
  );
};
