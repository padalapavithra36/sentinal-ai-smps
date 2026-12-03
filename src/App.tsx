/**
 * Sentinel: An LLM-Based Detection System for AI-Generated Phishing
 * and Business Email Compromise (BEC) Attacks.
 * Academic Major Project, ALIET CSE Dept (2025-2026).
 */

import React, { useState, useEffect } from 'react';
import { db } from './services/database';
import { AnalysisResult, User } from './types';
import { Navbar } from './components/Navbar';
import { Sidebar, ActiveTab } from './components/Sidebar';
import { LandingPage } from './components/LandingPage';
import { HumanVerificationModal } from './components/HumanVerificationModal';
import { AuthModal } from './components/AuthModal';
import { DashboardView } from './components/DashboardView';
import { EmailAnalysisView } from './components/EmailAnalysisView';
import { BatchAnalysisView } from './components/BatchAnalysisView';
import { HistoryView } from './components/HistoryView';
import { ModelInsightsView } from './components/ModelInsightsView';
import { FeedbackReviewView } from './components/FeedbackReviewView';
import { DatasetTestingView } from './components/DatasetTestingView';
import { AuthDatabaseView } from './components/AuthDatabaseView';
import { SettingsView } from './components/SettingsView';
import { DesignDocumentationView } from './components/DesignDocumentationView';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(db.getCurrentUser());
  const [viewMode, setViewMode] = useState<'landing' | 'app'>('app');
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [selectedAnalysis, setSelectedAnalysis] = useState<AnalysisResult | null>(null);

  // Human verification & Authentication modal states
  const [isVerificationOpen, setIsVerificationOpen] = useState<boolean>(false);
  const [isAuthOpen, setIsAuthOpen] = useState<boolean>(false);
  const [verificationToken, setVerificationToken] = useState<string | null>(null);

  // Count unapproved feedback
  const [pendingFeedbackCount, setPendingFeedbackCount] = useState<number>(
    db.getFeedback().filter((f) => !f.approved).length
  );

  const refreshUserData = () => {
    setCurrentUser(db.getCurrentUser());
    setPendingFeedbackCount(db.getFeedback().filter((f) => !f.approved).length);
  };

  const handleLogout = () => {
    db.logout();
    refreshUserData();
    setViewMode('landing');
  };

  const handleResetData = () => {
    db.resetToDefaults();
    refreshUserData();
    setSelectedAnalysis(null);
  };

  // Human verification success callback
  const handleVerificationSuccess = (token: string) => {
    setVerificationToken(token);
    setIsVerificationOpen(false);
    setIsAuthOpen(true);
  };

  // Auth success callback
  const handleAuthSuccess = () => {
    setIsAuthOpen(false);
    setVerificationToken(null);
    refreshUserData();
    setViewMode('app');
  };

  // Select analysis from history or dashboard
  const handleSelectAnalysis = (analysis: AnalysisResult) => {
    setSelectedAnalysis(analysis);
    setActiveTab('analyze');
  };

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 font-sans flex flex-col selection:bg-indigo-500 selection:text-white">
      {viewMode === 'landing' ? (
        <LandingPage
          onGetStarted={() => setIsVerificationOpen(true)}
          onExploreDocs={() => {
            setViewMode('app');
            setActiveTab('docs');
          }}
        />
      ) : (
        <div className="flex-1 flex flex-col h-screen overflow-hidden">
          {/* Top System Navigation Bar */}
          <Navbar
            currentUser={currentUser}
            onLogout={handleLogout}
            onResetData={handleResetData}
            onGoLanding={() => setViewMode('landing')}
          />

          {/* Main Layout Area */}
          <div className="flex-1 flex overflow-hidden">
            {/* Sidebar Navigation */}
            <Sidebar
              activeTab={activeTab}
              onSelectTab={(tab) => {
                setActiveTab(tab);
                if (tab !== 'analyze') setSelectedAnalysis(null);
              }}
              userRole={currentUser?.role}
              pendingFeedbackCount={pendingFeedbackCount}
            />

            {/* Dynamic Content Panel */}
            <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
              <div className="max-w-7xl mx-auto pb-12">
                {activeTab === 'dashboard' && (
                  <DashboardView
                    onAnalyzeNew={() => {
                      setSelectedAnalysis(null);
                      setActiveTab('analyze');
                    }}
                    onSelectAnalysis={handleSelectAnalysis}
                    onViewInsights={() => setActiveTab('insights')}
                  />
                )}

                {activeTab === 'analyze' && (
                  <EmailAnalysisView
                    initialAnalysis={selectedAnalysis}
                    onSaved={() => refreshUserData()}
                  />
                )}

                {activeTab === 'batch' && <BatchAnalysisView />}

                {activeTab === 'testing' && <DatasetTestingView />}

                {activeTab === 'history' && (
                  <HistoryView onSelectAnalysis={handleSelectAnalysis} />
                )}

                {activeTab === 'insights' && <ModelInsightsView />}

                {activeTab === 'feedback' && <FeedbackReviewView />}

                {activeTab === 'users' && (
                  <AuthDatabaseView
                    userRole={currentUser?.role}
                    onOpenAuth={() => setIsVerificationOpen(true)}
                  />
                )}

                {activeTab === 'settings' && (
                  <SettingsView
                    currentUser={currentUser}
                    onResetData={handleResetData}
                  />
                )}

                {activeTab === 'docs' && <DesignDocumentationView />}
              </div>
            </main>
          </div>
        </div>
      )}

      {/* Picture-Puzzle Human Verification Modal (Fig 8.3) */}
      <HumanVerificationModal
        isOpen={isVerificationOpen}
        onSuccess={handleVerificationSuccess}
        onCancel={() => setIsVerificationOpen(false)}
      />

      {/* Registration & Login Modal (Fig 8.4 & 8.5) */}
      <AuthModal
        isOpen={isAuthOpen}
        verificationToken={verificationToken}
        onSuccess={handleAuthSuccess}
        onBackToVerification={() => {
          setIsAuthOpen(false);
          setIsVerificationOpen(true);
        }}
        onCancel={() => setIsAuthOpen(false)}
      />
    </div>
  );
}
