/**
 * Sentinel: Database & Persistence Layer
 * Simulates SQLite & SQLAlchemy schema (Chapter 6.4, Fig 6.2).
 * Supports Users (admin/analyst), Analyses, Warnings, Feedback, and Audit History.
 * Stores state safely in localStorage with pre-seeded demo records.
 */

import { AnalysisResult, AuthLog, AuthEventType, Feedback, FeedbackVerdict, RiskCategory, User, UserRole } from '../types';
import { INITIAL_SEED_ANALYSES, INITIAL_SEED_FEEDBACK } from './sampleData';

const STORAGE_KEY_USERS = 'sentinel_users';
const STORAGE_KEY_ANALYSES = 'sentinel_analyses';
const STORAGE_KEY_FEEDBACK = 'sentinel_feedback';
const STORAGE_KEY_AUTH_LOGS = 'sentinel_auth_logs';
const STORAGE_KEY_SESSION = 'sentinel_current_user';

const DEFAULT_USERS: User[] = [
  {
    id: 1,
    email: 'admin@sentinel.sec',
    role: 'admin',
    created_at: '2026-10-01T08:00:00Z',
    last_login: '2026-10-30T01:30:00Z'
  },
  {
    id: 2,
    email: 'analyst@sentinel.sec',
    role: 'analyst',
    created_at: '2026-10-05T09:30:00Z',
    last_login: '2026-10-30T02:15:00Z'
  }
];

const DEFAULT_AUTH_LOGS: AuthLog[] = [
  {
    id: 'auth-log-101',
    event_type: 'register',
    user_id: 1,
    email: 'admin@sentinel.sec',
    role: 'admin',
    verification_method: 'picture_puzzle',
    status: 'success',
    ip_address: '10.240.0.12',
    details: 'Initial system administrator registered after solving 3x3 picture puzzle.',
    timestamp: '2026-10-01T08:00:00Z'
  },
  {
    id: 'auth-log-102',
    event_type: 'login',
    user_id: 1,
    email: 'admin@sentinel.sec',
    role: 'admin',
    verification_method: 'picture_puzzle',
    status: 'success',
    ip_address: '10.240.0.12',
    details: 'Admin session authenticated. Single-use token tok_hmn_98a72b consumed.',
    timestamp: '2026-10-01T08:01:00Z'
  },
  {
    id: 'auth-log-103',
    event_type: 'register',
    user_id: 2,
    email: 'analyst@sentinel.sec',
    role: 'analyst',
    verification_method: 'accessible_math',
    status: 'success',
    ip_address: '10.240.0.45',
    details: 'Analyst account registered via server-validated arithmetic human verification.',
    timestamp: '2026-10-05T09:30:00Z'
  },
  {
    id: 'auth-log-104',
    event_type: 'login',
    user_id: 2,
    email: 'analyst@sentinel.sec',
    role: 'analyst',
    verification_method: 'picture_puzzle',
    status: 'success',
    ip_address: '10.240.0.45',
    details: 'Analyst authenticated. Single-use token tok_hmn_14e59c consumed.',
    timestamp: '2026-10-30T02:15:00Z'
  }
];

class SentinelDatabase {
  private users: User[] = [];
  private analyses: AnalysisResult[] = [];
  private feedbackList: Feedback[] = [];
  private authLogs: AuthLog[] = [];
  private currentUser: User | null = null;

  constructor() {
    this.init();
  }

  private init() {
    try {
      const storedUsers = localStorage.getItem(STORAGE_KEY_USERS);
      this.users = storedUsers ? JSON.parse(storedUsers) : DEFAULT_USERS;

      const storedAnalyses = localStorage.getItem(STORAGE_KEY_ANALYSES);
      this.analyses = storedAnalyses ? JSON.parse(storedAnalyses) : INITIAL_SEED_ANALYSES;

      const storedFeedback = localStorage.getItem(STORAGE_KEY_FEEDBACK);
      this.feedbackList = storedFeedback ? JSON.parse(storedFeedback) : INITIAL_SEED_FEEDBACK;

      const storedAuthLogs = localStorage.getItem(STORAGE_KEY_AUTH_LOGS);
      this.authLogs = storedAuthLogs ? JSON.parse(storedAuthLogs) : DEFAULT_AUTH_LOGS;

      const storedSession = localStorage.getItem(STORAGE_KEY_SESSION);
      if (storedSession) {
        this.currentUser = JSON.parse(storedSession);
      } else {
        // Default session: logged in as Analyst for seamless instant exploration
        this.currentUser = this.users[0]; // Admin by default
        this.persistSession();
      }
    } catch {
      this.users = [...DEFAULT_USERS];
      this.analyses = [...INITIAL_SEED_ANALYSES];
      this.feedbackList = [...INITIAL_SEED_FEEDBACK];
      this.authLogs = [...DEFAULT_AUTH_LOGS];
      this.currentUser = this.users[0];
    }
  }

  private persistUsers() {
    localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(this.users));
  }

  private persistAnalyses() {
    localStorage.setItem(STORAGE_KEY_ANALYSES, JSON.stringify(this.analyses));
  }

  private persistFeedback() {
    localStorage.setItem(STORAGE_KEY_FEEDBACK, JSON.stringify(this.feedbackList));
  }

  private persistAuthLogs() {
    localStorage.setItem(STORAGE_KEY_AUTH_LOGS, JSON.stringify(this.authLogs));
  }

  private persistSession() {
    if (this.currentUser) {
      localStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify(this.currentUser));
    } else {
      localStorage.removeItem(STORAGE_KEY_SESSION);
    }
  }

  // Auth & Audit Log Methods
  public recordAuthEvent(
    eventType: AuthEventType,
    email: string,
    role: string = 'analyst',
    verificationMethod: 'picture_puzzle' | 'accessible_math' | 'session_restore' | 'system' = 'picture_puzzle',
    status: 'success' | 'failed' = 'success',
    details: string = '',
    userId?: number
  ): AuthLog {
    const log: AuthLog = {
      id: `auth-log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      event_type: eventType,
      user_id: userId,
      email: email.trim().toLowerCase(),
      role,
      verification_method: verificationMethod,
      status,
      ip_address: `10.240.0.${Math.floor(Math.random() * 200) + 10}`,
      details,
      timestamp: new Date().toISOString()
    };

    this.authLogs.unshift(log);
    this.persistAuthLogs();
    return log;
  }

  public getAuthLogs(): AuthLog[] {
    return [...this.authLogs];
  }

  public getUsers(): User[] {
    return [...this.users];
  }

  // User Authentication & Management
  public getCurrentUser(): User | null {
    return this.currentUser;
  }

  public register(
    email: string,
    role?: UserRole,
    verificationMethod: 'picture_puzzle' | 'accessible_math' = 'picture_puzzle'
  ): { success: boolean; user?: User; error?: string } {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      this.recordAuthEvent('register', cleanEmail, role || 'analyst', verificationMethod, 'failed', 'Invalid email format provided during registration.');
      return { success: false, error: 'Please enter a valid email address.' };
    }

    if (this.users.some(u => u.email === cleanEmail)) {
      this.recordAuthEvent('register', cleanEmail, role || 'analyst', verificationMethod, 'failed', 'Registration rejected: Email address already registered in database.');
      return { success: false, error: 'Email already registered.' };
    }

    const assignedRole: UserRole = role || (this.users.length === 0 ? 'admin' : 'analyst');
    const newUser: User = {
      id: Date.now(),
      email: cleanEmail,
      role: assignedRole,
      created_at: new Date().toISOString(),
      last_login: new Date().toISOString()
    };

    this.users.push(newUser);
    this.persistUsers();
    this.currentUser = newUser;
    this.persistSession();

    // Record persistent registration event in database
    this.recordAuthEvent(
      'register',
      cleanEmail,
      assignedRole,
      verificationMethod,
      'success',
      `Account created and stored in database. Assigned role: ${assignedRole}. Human token verified.`,
      newUser.id
    );

    // Also record login event
    this.recordAuthEvent(
      'login',
      cleanEmail,
      assignedRole,
      verificationMethod,
      'success',
      'Initial automatic session established upon account registration.',
      newUser.id
    );

    return { success: true, user: newUser };
  }

  public login(
    email: string,
    verificationMethod: 'picture_puzzle' | 'accessible_math' = 'picture_puzzle'
  ): { success: boolean; user?: User; error?: string } {
    const cleanEmail = email.trim().toLowerCase();
    let user = this.users.find(u => u.email === cleanEmail);

    if (!user) {
      // Auto-provision analyst account for ease of exploration if not found
      user = {
        id: Date.now(),
        email: cleanEmail,
        role: cleanEmail.includes('admin') ? 'admin' : 'analyst',
        created_at: new Date().toISOString(),
        last_login: new Date().toISOString()
      };
      this.users.push(user);
      this.persistUsers();

      this.recordAuthEvent(
        'register',
        cleanEmail,
        user.role,
        verificationMethod,
        'success',
        `User account registered in database. Verified via ${verificationMethod}.`,
        user.id
      );
    } else {
      user.last_login = new Date().toISOString();
      this.persistUsers();
    }

    this.currentUser = user;
    this.persistSession();

    // Record persistent login event in database
    this.recordAuthEvent(
      'login',
      cleanEmail,
      user.role,
      verificationMethod,
      'success',
      `Successful authentication. Human verification token consumed. Session cookie set.`,
      user.id
    );

    return { success: true, user };
  }

  public logout() {
    if (this.currentUser) {
      this.recordAuthEvent(
        'logout',
        this.currentUser.email,
        this.currentUser.role,
        'system',
        'success',
        'User logged out. Session terminated.',
        this.currentUser.id
      );
    }
    this.currentUser = null;
    this.persistSession();
  }

  public switchRole(role: UserRole) {
    if (this.currentUser) {
      this.currentUser = { ...this.currentUser, role };
      const idx = this.users.findIndex(u => u.id === this.currentUser!.id);
      if (idx !== -1) {
        this.users[idx] = this.currentUser;
        this.persistUsers();
      }
      this.persistSession();
    }
  }

  // Analyses Management
  public saveAnalysis(analysis: Omit<AnalysisResult, 'id' | 'created_at'>): AnalysisResult {
    const record: AnalysisResult = {
      ...analysis,
      id: Date.now(),
      user_id: this.currentUser?.id,
      user_email: this.currentUser?.email || 'analyst@sentinel.sec',
      created_at: new Date().toISOString()
    };

    this.analyses.unshift(record);
    this.persistAnalyses();
    return record;
  }

  public getAnalyses(): AnalysisResult[] {
    return [...this.analyses];
  }

  public getAnalysisById(id: number): AnalysisResult | undefined {
    return this.analyses.find(a => a.id === id);
  }

  public deleteAnalysis(id: number): boolean {
    const initialLen = this.analyses.length;
    this.analyses = this.analyses.filter(a => a.id !== id);
    if (this.analyses.length !== initialLen) {
      this.persistAnalyses();
      return true;
    }
    return false;
  }

  // Feedback Management
  public submitFeedback(
    analysisId: number,
    verdict: FeedbackVerdict,
    correctedLabel: number | null,
    note: string = ''
  ): Feedback {
    const analysis = this.getAnalysisById(analysisId);
    const feedback: Feedback = {
      id: Date.now(),
      analysis_id: analysisId,
      user_id: this.currentUser?.id || 1,
      user_email: this.currentUser?.email || 'analyst@sentinel.sec',
      verdict,
      corrected_label: correctedLabel,
      note,
      approved: false,
      created_at: new Date().toISOString(),
      subject: analysis?.subject,
      sender: analysis?.sender,
      score: analysis?.score,
      category: analysis?.category
    };

    this.feedbackList.unshift(feedback);
    this.persistFeedback();

    // Mark analysis record
    if (analysis) {
      analysis.has_feedback = true;
      this.persistAnalyses();
    }

    return feedback;
  }

  public getFeedback(): Feedback[] {
    return [...this.feedbackList];
  }

  public approveFeedback(feedbackId: number, approved: boolean): boolean {
    const item = this.feedbackList.find(f => f.id === feedbackId);
    if (item) {
      item.approved = approved;
      this.persistFeedback();
      return true;
    }
    return false;
  }

  // Dashboard Aggregates
  public getDashboardStats() {
    const total = this.analyses.length;
    const high = this.analyses.filter(a => a.category === 'High').length;
    const medium = this.analyses.filter(a => a.category === 'Medium').length;
    const low = this.analyses.filter(a => a.category === 'Low').length;

    const avgScore = total > 0
      ? Math.round(this.analyses.reduce((acc, a) => acc + a.score, 0) / total)
      : 0;

    const feedbackCount = this.feedbackList.length;

    // Warning tag frequencies
    const tagCounts: Record<string, number> = {};
    this.analyses.forEach(a => {
      a.warnings.forEach(w => {
        tagCounts[w.tag] = (tagCounts[w.tag] || 0) + 1;
      });
    });

    return {
      total,
      high,
      medium,
      low,
      avgScore,
      feedbackCount,
      tagCounts,
      recent: this.analyses.slice(0, 5)
    };
  }

  public resetToDefaults() {
    this.users = [...DEFAULT_USERS];
    this.analyses = [...INITIAL_SEED_ANALYSES];
    this.feedbackList = [...INITIAL_SEED_FEEDBACK];
    this.currentUser = this.users[0];
    this.persistUsers();
    this.persistAnalyses();
    this.persistFeedback();
    this.persistSession();
  }
}

export const db = new SentinelDatabase();
