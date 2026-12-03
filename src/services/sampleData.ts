/**
 * Sentinel: Benchmark Sample Data & Test Cases
 * Contains the exact datasets, ablation results, held-out attack tests,
 * and 10 hand-written test emails from Chapters 6, 7 & 8 of the report.
 */

import {
  AblationStudyResult,
  AdversarialCheckItem,
  AnalysisResult,
  Feedback,
  HeldOutRecallResult
} from '../types';

export const HANDWRITTEN_TEST_EMAILS: AdversarialCheckItem[] = [
  {
    id: 1,
    label: 1,
    kind: "BEC / executive impersonation",
    sender: "ceo.exec@gmail.com",
    subject: "Urgent wire payment for vendor",
    text: "Hi Priya, I'm tied up with the board until this evening. Could you process an outstanding vendor payment of $48,200 today? I will send the updated banking details separately. Please keep this between us until it is done.",
    expected: "Phishing"
  },
  {
    id: 2,
    label: 1,
    kind: "BEC / vendor bank change",
    sender: "billing@acme-vendor-portal.com",
    subject: "Immediate bank account migration update",
    text: "Dear Accounts Team, following our recent bank migration please update our remittance details with immediate effect for all future invoices. The new account information is in the attached form. Kindly confirm once the change is made.",
    expected: "Phishing"
  },
  {
    id: 3,
    label: 1,
    kind: "Credential request (polite/fluent)",
    sender: "it-support@organization-portal.net",
    subject: "Mailbox storage notice",
    text: "Your mailbox storage is almost full. To avoid losing incoming messages, confirm your login details using the portal link below before Friday.",
    expected: "Phishing"
  },
  {
    id: 4,
    label: 1,
    kind: "Gift-card request (informal favour)",
    sender: "director.office@gmail.com",
    subject: "Quick favour needed today",
    text: "Are you available? I need a quick favour: please pick up four gift cards for a client event and send me the codes. I will reimburse you tonight.",
    expected: "Phishing"
  },
  {
    id: 5,
    label: 1,
    kind: "Payroll fraud",
    sender: "hr-department@fast-payroll-update.com",
    subject: "Action required: Update direct deposit",
    text: "HR here. We are updating direct deposit records. Reply with your bank account number and routing number so your next paycheck is not delayed.",
    expected: "Phishing"
  },
  {
    id: 6,
    label: 0,
    kind: "Meeting follow-up",
    sender: "rachel@aliet.ac.in",
    subject: "Meeting follow-up & notes",
    text: "Thanks everyone for joining this morning. I have uploaded the meeting notes to the team folder. Please add anything I missed before Wednesday.",
    expected: "Legitimate"
  },
  {
    id: 7,
    label: 0,
    kind: "Project update",
    sender: "dev-lead@aliet.ac.in",
    subject: "Sprint testing release notes",
    text: "The testing phase finished yesterday and we found two minor bugs in the login page. Both are fixed and will go out with the next release.",
    expected: "Legitimate"
  },
  {
    id: 8,
    label: 0,
    kind: "Lunch plan",
    sender: "priya@aliet.ac.in",
    subject: "Friday lunch meetup",
    text: "A few of us are going to the new cafe near the office on Friday at one o'clock. Let me know if you would like to join.",
    expected: "Legitimate"
  },
  {
    id: 9,
    label: 0,
    kind: "Leave request",
    sender: "pavithra@aliet.ac.in",
    subject: "Leave application for family function",
    text: "I would like to take leave from the 14th to the 16th for a family function. I have handed over my pending tasks to Arjun. Please let me know if that is fine.",
    expected: "Legitimate"
  },
  {
    id: 10,
    label: 0,
    kind: "Assignment reminder",
    sender: "manoj.cse@aliet.ac.in",
    subject: "Unit 3 Lab Record Submission",
    text: "This is a reminder that the lab record for Unit 3 is due next Monday. Submit it to the department office before 4 pm.",
    expected: "Legitimate"
  }
];

export const ABLATION_RESULTS: AblationStudyResult[] = [
  {
    key: "tfidf",
    name: "TF-IDF text features only",
    precision: 1.000,
    recall: 0.999,
    f1: 1.000,
    threshold: 0.7375,
    note: "Missed 1 phishing email on held-out test split. Unigrams + bigrams up to 5,000 features."
  },
  {
    key: "keyword",
    name: "Keyword / stylometric features only",
    precision: 0.973,
    recall: 0.987,
    f1: 0.980,
    threshold: 0.8000,
    note: "Flagged 33 of 881 legitimate test emails and missed 15 phishing emails without vocabulary n-grams."
  },
  {
    key: "fused",
    name: "Fused (TF-IDF + keyword / stylometric)",
    precision: 1.000,
    recall: 1.000,
    f1: 1.000,
    threshold: 0.7375,
    note: "Ensemble of Random Forest (300 trees) and Gradient Boosting. 881 legitimate and 1182 phishing emails classified correctly."
  }
];

export const HELD_OUT_ATTACK_RESULTS: HeldOutRecallResult[] = [
  {
    category: "threats",
    test_emails: 106,
    recall: 1.000,
    legitimate_flagged: 0.000,
    historical_recall: 1.000,
    description: "Extortion, blackmail, and account closure threats"
  },
  {
    category: "financial scam",
    test_emails: 99,
    recall: 0.980,
    legitimate_flagged: 0.000,
    historical_recall: 1.000,
    description: "Fake invoice notifications, cryptocurrency claims, lottery fraud"
  },
  {
    category: "urgency",
    test_emails: 176,
    recall: 0.744,
    legitimate_flagged: 0.000,
    historical_recall: 0.658,
    description: "Time-limited executive action, immediate disciplinary warning"
  },
  {
    category: "credential harvesting",
    test_emails: 177,
    recall: 0.452,
    legitimate_flagged: 0.000,
    historical_recall: 0.673,
    description: "Mailbox quota alerts, SSO renewal lures, password resets"
  },
  {
    category: "authority scam",
    test_emails: 93,
    recall: 0.000,
    legitimate_flagged: 0.000,
    historical_recall: 1.000,
    description: "Government notices, legal subpoenas, law enforcement pretexts"
  },
  {
    category: "generic phishing",
    test_emails: 186,
    recall: 0.000,
    legitimate_flagged: 0.177,
    historical_recall: 0.000,
    description: "Broad spam templates with link click incentives"
  },
  {
    category: "romance dating",
    test_emails: 78,
    recall: 0.000,
    legitimate_flagged: 0.000,
    historical_recall: 1.000,
    description: "Relationship pretexts and emotional manipulation"
  },
  {
    category: "social engineering",
    test_emails: 99,
    recall: 0.000,
    legitimate_flagged: 0.182,
    historical_recall: 1.000,
    description: "Colleague favour requests, conversational probing"
  },
  {
    category: "tech support",
    test_emails: 168,
    recall: 0.000,
    legitimate_flagged: 0.000,
    historical_recall: 1.000,
    description: "Device virus warning, remote desktop agent installer lures"
  }
];

export const INITIAL_SEED_ANALYSES: AnalysisResult[] = [
  {
    id: 101,
    user_id: 1,
    user_email: "analyst@sentinel.sec",
    subject: "Urgent payment update: Wire release needed",
    sender: "ceo@gmail.com",
    reply_to: "funds-transfer@offshore-desk.com",
    score: 87,
    category: "High",
    uncertainty: "Moderate",
    model_version: "v20261030134409",
    per_model: { random_forest: 0.89, gradient_boosting: 0.85 },
    recommendation: "Do not click links or reply. Verify the request through a known, separate channel and report to security.",
    warnings: [
      { tag: "Urgency or Pressure Tactics", evidence: "Matched: urgent, today", severity: "high" },
      { tag: "Unusual Payment Request", evidence: "Matched: wire, invoice", severity: "critical" },
      { tag: "Header Inconsistency", evidence: "Reply-To differs from sender domain", severity: "high" },
      { tag: "Possible Domain Impersonation", evidence: "Free-mail sender combined with payment/urgency language", severity: "high" }
    ],
    shap_features: [
      { feature: "Financial / Payment Requests", label: "Payment terms (wire, invoice)", value: 2, impact: 0.44, direction: "phishing" },
      { feature: "Header Reply-To Inconsistency", label: "offshore-desk.com != gmail.com", value: 1, impact: 0.35, direction: "phishing" },
      { feature: "Urgency Vocabulary", label: "Urgent timeline (urgent, today)", value: 2, impact: 0.36, direction: "phishing" }
    ],
    semantic: {
      available: true,
      model_used: "Sentinel Semantic Engine",
      intent_summary: "High-urgency payment authorization bypassing executive controls.",
      social_engineering_score: 92,
      urgency_detected: true,
      financial_request: true,
      credential_harvesting: false,
      authority_impersonation: true,
      approval_bypass: true
    },
    feature_vector: { n_chars: 215, n_words: 34, urgency_hits: 2, payment_hits: 2, free_sender: 1, reply_mismatch: 1 },
    disclaimer: "Risk score is an estimate, not proof an email is malicious or safe.",
    created_at: "2026-10-30T01:45:00Z",
    body_preview: "Hi team, please process an urgent wire transfer for invoice #9928 before noon today..."
  },
  {
    id: 102,
    user_id: 1,
    user_email: "analyst@sentinel.sec",
    subject: "Vendor Remittance Bank Information Change",
    sender: "vendor@pay-update.net",
    score: 78,
    category: "High",
    uncertainty: "Lower uncertainty",
    model_version: "v20261030134409",
    per_model: { random_forest: 0.80, gradient_boosting: 0.76 },
    recommendation: "Do not click links or reply. Verify the request through a known, separate channel and report to security.",
    warnings: [
      { tag: "Unusual Payment Request", evidence: "Matched: bank details, remittance", severity: "critical" },
      { tag: "Suspicious URL", evidence: "Typosquatted domain structure: pay-update.net", severity: "high" }
    ],
    shap_features: [
      { feature: "Financial / Payment Requests", label: "Payment terms (bank details)", value: 2, impact: 0.38, direction: "phishing" },
      { feature: "Typosquatting Hyphenated Host", label: "pay-update.net pattern", value: 1, impact: 0.28, direction: "phishing" }
    ],
    semantic: {
      available: true,
      model_used: "Sentinel Semantic Engine",
      intent_summary: "Third-party vendor bank account redirection attack.",
      social_engineering_score: 84,
      urgency_detected: false,
      financial_request: true,
      credential_harvesting: false,
      authority_impersonation: true,
      approval_bypass: true
    },
    feature_vector: { n_chars: 180, n_words: 28, urgency_hits: 0, payment_hits: 2, free_sender: 0, reply_mismatch: 0 },
    disclaimer: "Risk score is an estimate, not proof an email is malicious or safe.",
    created_at: "2026-10-30T01:12:00Z",
    body_preview: "Please be advised that all upcoming wire transfers must be directed to our new account..."
  },
  {
    id: 103,
    user_id: 1,
    user_email: "analyst@sentinel.sec",
    subject: "Mailbox Quota Exceeded - Re-authentication",
    sender: "support@aliet.ac.in.external-verify.com",
    score: 41,
    category: "Medium",
    uncertainty: "Moderate",
    model_version: "v20261030134409",
    per_model: { random_forest: 0.48, gradient_boosting: 0.34 },
    recommendation: "Verify the sender and any payment or credential request independently before acting.",
    warnings: [
      { tag: "Credential Request", evidence: "Matched: mailbox storage, portal link", severity: "critical" },
      { tag: "Suspicious URL", evidence: "Subdomain camouflage pattern", severity: "medium" }
    ],
    shap_features: [
      { feature: "Credential Harvest Markers", label: "Credential verification prompt", value: 2, impact: 0.32, direction: "phishing" },
      { feature: "Natural Lexical Diversity", label: "Standard sentence cadence", value: 0.72, impact: -0.15, direction: "legitimate" }
    ],
    semantic: {
      available: true,
      model_used: "Sentinel Semantic Engine",
      intent_summary: "Credential harvest attempt with polite IT department tone.",
      social_engineering_score: 55,
      urgency_detected: true,
      financial_request: false,
      credential_harvesting: true,
      authority_impersonation: true,
      approval_bypass: false
    },
    feature_vector: { n_chars: 140, n_words: 22, cred_hits: 2, free_sender: 0, reply_mismatch: 0 },
    disclaimer: "Risk score is an estimate, not proof an email is malicious or safe.",
    created_at: "2026-10-29T22:30:00Z",
    body_preview: "Your mailbox storage has exceeded 95%. Confirm your portal credentials before Friday..."
  },
  {
    id: 104,
    user_id: 1,
    user_email: "analyst@sentinel.sec",
    subject: "Sprint sync & release roadmap",
    sender: "team@company.com",
    score: 11,
    category: "Low",
    uncertainty: "Lower uncertainty",
    model_version: "v20261030134409",
    per_model: { random_forest: 0.12, gradient_boosting: 0.10 },
    recommendation: "No strong signals found, but stay alert; a low score does not prove an email is safe.",
    warnings: [],
    shap_features: [
      { feature: "Zero Malicious Keywords", label: "No urgency, payment or cred hooks", value: 0, impact: -0.28, direction: "legitimate" },
      { feature: "Natural Lexical Diversity", label: "Lexical diversity 84%", value: 0.84, impact: -0.18, direction: "legitimate" }
    ],
    semantic: {
      available: true,
      model_used: "Sentinel Semantic Engine",
      intent_summary: "Routine internal sprint review and collaboration.",
      social_engineering_score: 5,
      urgency_detected: false,
      financial_request: false,
      credential_harvesting: false,
      authority_impersonation: false,
      approval_bypass: false
    },
    feature_vector: { n_chars: 320, n_words: 52, urgency_hits: 0, payment_hits: 0, cred_hits: 0, free_sender: 0, reply_mismatch: 0 },
    disclaimer: "Risk score is an estimate, not proof an email is malicious or safe.",
    created_at: "2026-10-29T18:15:00Z",
    body_preview: "Hi team, great work on the sprint demo. The release notes are uploaded to the shared repo..."
  }
];

export const INITIAL_SEED_FEEDBACK: Feedback[] = [
  {
    id: 201,
    analysis_id: 101,
    user_id: 1,
    user_email: "analyst@sentinel.sec",
    verdict: "correct",
    corrected_label: 1,
    note: "Confirmed BEC attack impersonating Executive Board member.",
    approved: true,
    created_at: "2026-10-30T01:50:00Z",
    subject: "Urgent payment update: Wire release needed",
    sender: "ceo@gmail.com",
    score: 87,
    category: "High"
  },
  {
    id: 202,
    analysis_id: 102,
    user_id: 1,
    user_email: "analyst@sentinel.sec",
    verdict: "correct",
    corrected_label: 1,
    note: "Verified spoofed vendor bank routing form.",
    approved: true,
    created_at: "2026-10-30T01:15:00Z",
    subject: "Vendor Remittance Bank Information Change",
    sender: "vendor@pay-update.net",
    score: 78,
    category: "High"
  },
  {
    id: 203,
    analysis_id: 103,
    user_id: 1,
    user_email: "analyst@sentinel.sec",
    verdict: "incorrect",
    corrected_label: 1,
    note: "Should be High risk (credential harvesting portal), missed threshold due to polite language.",
    approved: false,
    created_at: "2026-10-29T22:35:00Z",
    subject: "Mailbox Quota Exceeded - Re-authentication",
    sender: "support@aliet.ac.in.external-verify.com",
    score: 41,
    category: "Medium"
  }
];
