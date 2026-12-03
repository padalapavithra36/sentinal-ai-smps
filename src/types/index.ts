/**
 * Sentinel: Phishing & BEC Detection System
 * Data models and contract definitions matching SQLite schema and ML pipeline.
 */

export type UserRole = 'admin' | 'analyst';

export interface User {
  id: number;
  email: string;
  role: UserRole;
  created_at: string;
  last_login?: string;
}

export type AuthEventType = 'register' | 'login' | 'failed_login' | 'logout';

export interface AuthLog {
  id: string;
  event_type: AuthEventType;
  user_id?: number;
  email: string;
  role: string;
  verification_method: 'picture_puzzle' | 'accessible_math' | 'session_restore' | 'system';
  status: 'success' | 'failed';
  ip_address: string;
  details: string;
  timestamp: string;
}

export type RiskCategory = 'Low' | 'Medium' | 'High';
export type UncertaintyLevel = 'Lower uncertainty' | 'Moderate' | 'High uncertainty (models disagree)';

export interface AnalysisWarning {
  id?: number;
  tag: string;
  evidence: string;
  severity?: 'critical' | 'high' | 'medium' | 'info';
}

export interface ShapContribution {
  feature: string;
  label: string;
  value: number | string;
  impact: number; // positive = pushes towards phishing, negative = pushes towards legit
  direction: 'phishing' | 'legitimate';
}

export interface SemanticIntentResult {
  available: boolean;
  reason?: string;
  intent_summary?: string;
  social_engineering_score?: number; // 0 - 100
  urgency_detected?: boolean;
  financial_request?: boolean;
  credential_harvesting?: boolean;
  authority_impersonation?: boolean;
  approval_bypass?: boolean;
  model_used?: string;
}

export interface AnalysisResult {
  id: number;
  user_id?: number;
  user_email?: string;
  subject: string;
  sender: string;
  reply_to?: string;
  score: number; // 0 - 100
  category: RiskCategory;
  uncertainty: UncertaintyLevel;
  warnings: AnalysisWarning[];
  recommendation: string;
  model_version: string;
  per_model: {
    random_forest: number;
    gradient_boosting: number;
  };
  shap_features: ShapContribution[];
  semantic: SemanticIntentResult;
  feature_vector: Record<string, number>;
  disclaimer: string;
  created_at: string;
  body_preview: string;
  has_feedback?: boolean;
}

export type FeedbackVerdict = 'correct' | 'incorrect' | 'unsure';

export interface Feedback {
  id: number;
  analysis_id: number;
  user_id: number;
  user_email: string;
  verdict: FeedbackVerdict;
  corrected_label: number | null; // 0 = Legitimate, 1 = Phishing
  note?: string;
  approved: boolean;
  created_at: string;
  subject?: string;
  sender?: string;
  score?: number;
  category?: RiskCategory;
}

export interface VerificationChallenge {
  challenge_id: string;
  size: number;
  tiles: number[]; // shuffled indices
  created_at: number;
}

export interface VerificationSolveResult {
  verification_token: string;
  expires_in: number;
}

export interface AccessibleChallenge {
  challenge_id: string;
  question: string;
}

export interface BatchAnalysisItem {
  id: string;
  sender: string;
  subject: string;
  text: string;
  score?: number;
  category?: RiskCategory;
  uncertainty?: UncertaintyLevel;
  warning_count?: number;
  top_warning?: string;
  status: 'pending' | 'processing' | 'completed' | 'error';
  error?: string;
}

export interface ModelMetric {
  precision: number;
  recall: number;
  f1: number;
  roc_auc?: number;
  threshold: number;
}

export interface AblationStudyResult {
  key: string;
  name: string;
  precision: number;
  recall: number;
  f1: number;
  threshold: number;
  note: string;
}

export interface HeldOutRecallResult {
  category: string;
  test_emails: number;
  recall: number;
  legitimate_flagged: number;
  historical_recall: number;
  description: string;
}

export interface AdversarialCheckItem {
  id: number;
  label: 0 | 1; // 0 = legit, 1 = phishing
  kind: string;
  sender: string;
  subject: string;
  text: string;
  expected: 'Phishing' | 'Legitimate';
  model_score?: number;
  predicted?: 'Phishing' | 'Legitimate';
  is_correct?: boolean;
}

export interface DatasetEvaluationRow {
  id: string;
  sender: string;
  subject: string;
  text: string;
  ground_truth_label: 0 | 1; // 0 = legit, 1 = phishing
  category: string;
  predicted_score?: number;
  predicted_label?: 0 | 1;
  is_correct?: boolean;
  error_type?: 'TP' | 'TN' | 'FP' | 'FN';
  uncertainty?: UncertaintyLevel;
  warnings?: string[];
}

export interface DatasetEvaluationReport {
  dataset_name: string;
  total_samples: number;
  phishing_samples: number;
  legitimate_samples: number;
  threshold_used: number;
  tp: number;
  tn: number;
  fp: number;
  fn: number;
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
  roc_auc: number;
  per_category: Record<string, { total: number; correct: number; recall: number }>;
  rows: DatasetEvaluationRow[];
}
