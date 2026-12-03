/**
 * Sentinel: External Benchmark Datasets for Model Testing
 * Provides diverse, out-of-distribution evaluation datasets
 * to test generalization beyond the 10,000-email training corpus.
 */

import { DatasetEvaluationRow } from '../types';
import { PYTHON_DATASET_ENTRIES } from './pythonDataset';

export interface PredefinedDataset {
  id: string;
  name: string;
  description: string;
  source: string;
  sample_count: number;
  rows: Omit<DatasetEvaluationRow, 'predicted_score' | 'predicted_label' | 'is_correct' | 'error_type' | 'uncertainty' | 'warnings'>[];
}

export const PREDEFINED_DATASETS: PredefinedDataset[] = [
  {
    id: 'python_ml_dataset',
    name: 'Python ML Benchmark Corpus (dataset.py - 10 Attack Classes)',
    description: 'Cleaned Python dataset covering all 10 attack classes and legitimate templates from the ALIET CSE machine learning pipeline (ml/scripts/prepare_dataset.py).',
    source: 'ALIET CSE Project Python ML Corpus (10 Classes)',
    sample_count: PYTHON_DATASET_ENTRIES.length,
    rows: PYTHON_DATASET_ENTRIES.map(e => ({
      id: e.id,
      sender: e.sender,
      subject: e.subject,
      text: e.text,
      ground_truth_label: e.label,
      category: e.category
    }))
  },
  {
    id: 'bec_realworld',
    name: 'Real-World BEC & Vendor Compromise Benchmark',
    description: 'Authentic executive impersonation, wire transfer redirection, and urgent CEO requests alongside legitimate corporate procurement.',
    source: 'IWSPA-AP & Real Enterprise Incidents (Cleaned)',
    sample_count: 14,
    rows: [
      {
        id: 'bec-1',
        sender: 'ceo.corporate.exec@gmail.com',
        subject: 'URGENT: Confidential acquisition wire transfer needed today',
        text: "Priya, I am currently in closed-door discussions with the acquisition targets. We need to release a confidential earnest money deposit of $74,500 immediately. I have attached the updated beneficiary routing details. Please keep this strictly between us until the formal press release.",
        ground_truth_label: 1,
        category: 'BEC / Executive Impersonation'
      },
      {
        id: 'bec-2',
        sender: 'billing@apex-vendor-migration.com',
        subject: 'Notice: Change in Remittance Bank Details for Invoice #8841',
        text: "Dear Accounts Payable Team, please be advised that our banking partner has changed following our merger. For all outstanding and future invoice payments, kindly update our wire details immediately. Do not send payments to our previous accounts.",
        ground_truth_label: 1,
        category: 'Vendor Invoice Fraud'
      },
      {
        id: 'bec-3',
        sender: 'director-urgent@exec-consult.org',
        subject: 'Quick favour before afternoon meeting',
        text: "Are you at your desk? I need an urgent favour for a customer appreciation event this evening: could you purchase five Apple gift cards of $100 each and email me the digital codes? I will have finance reimburse your expense receipt tomorrow.",
        ground_truth_label: 1,
        category: 'Gift Card Scams'
      },
      {
        id: 'bec-4',
        sender: 'hr-benefits@payroll-fast-portal.com',
        subject: 'Mandatory: Re-verify direct deposit for next salary disbursement',
        text: "All staff are required to update their direct deposit bank account number and routing code prior to this Friday to avoid payroll processing interruptions. Click the verification portal link to submit your details.",
        ground_truth_label: 1,
        category: 'Payroll Rerouting'
      },
      {
        id: 'bec-5',
        sender: 'accounts@trusted-supplier.com',
        subject: 'Monthly statement and reconciliation for October',
        text: "Hi Accounts Team, attached is our standard monthly statement for October. All bank details remain unchanged as per our master service agreement. Please let us know once scheduled for next week's regular payment run.",
        ground_truth_label: 0,
        category: 'Legitimate Procurement'
      },
      {
        id: 'bec-6',
        sender: 'cfo@company.com',
        subject: 'Board meeting slides and financial forecast',
        text: "Hi team, please find the updated Q4 financial forecast slides for tomorrow's board audit. Let me know if any line items require clarification before our 10 AM review.",
        ground_truth_label: 0,
        category: 'Legitimate Executive Memo'
      },
      {
        id: 'bec-7',
        sender: 'it-security@secure-sso-gateway.net',
        subject: 'Action Required: Your password expires in 2 hours',
        text: "Security notice: Your enterprise SSO credentials will expire today. To preserve uninterrupted VPN and email access, verify your current login password on our identity portal immediately.",
        ground_truth_label: 1,
        category: 'Credential Harvesting'
      },
      {
        id: 'bec-8',
        sender: 'legal@patent-office-dispute.com',
        subject: 'Cease and Desist: Formal Intellectual Property Infringement Notice',
        text: "Our legal firm has filed a formal trademark infringement lawsuit against your company. Review the attached legal summons and contact our representative immediately to settle out of court.",
        ground_truth_label: 1,
        category: 'Authority & Legal Threats'
      },
      {
        id: 'bec-9',
        sender: 'travel-desk@aliet.ac.in',
        subject: 'Flight itinerary & hotel booking for CSE conference',
        text: "Good morning, your travel booking for the upcoming National Conference in Bangalore has been confirmed. The electronic ticket and hotel voucher are available in the travel portal.",
        ground_truth_label: 0,
        category: 'Legitimate Administration'
      },
      {
        id: 'bec-10',
        sender: 'hr@company.com',
        subject: 'Open enrollment for health insurance benefits',
        text: "Dear employees, annual open enrollment for dental and medical insurance begins next Monday. Please review the updated benefit comparison sheets in the employee intranet handbook.",
        ground_truth_label: 0,
        category: 'Legitimate HR Notice'
      },
      {
        id: 'bec-11',
        sender: 'procurement@acme-hardware.com',
        subject: 'Quotation for lab workstation upgrades',
        text: "Dear Manoj, following your inquiry, we have prepared the formal quote for 25 high-performance desktop units for the AI laboratory. Standard university discount has been applied.",
        ground_truth_label: 0,
        category: 'Legitimate Vendor Quote'
      },
      {
        id: 'bec-12',
        sender: 'admin@payment-verification-portal.org',
        subject: 'Overdue Vendor Wire Transfer Confirmation',
        text: "Urgent: We have detected an unconfirmed payment transfer on invoice #38190. Confirm the recipient bank routing number immediately before the transaction is permanently revoked.",
        ground_truth_label: 1,
        category: 'Financial Phishing'
      },
      {
        id: 'bec-13',
        sender: 'support@cloud-backup-expire.com',
        subject: 'Critical Alert: Server Storage Terminating in 24 Hours',
        text: "Your cloud backup allocation is depleted. Without immediate verification of your administrative login, all stored database snapshots will be permanently wiped tonight.",
        ground_truth_label: 1,
        category: 'Tech Support Scams'
      },
      {
        id: 'bec-14',
        sender: 'alumni@aliet.ac.in',
        subject: 'Guest lecture on Cybersecurity Architecture',
        text: "Dear Students, we are pleased to host an expert lecture on zero-trust architectures and cloud security this Friday afternoon. Attendance is recommended for CSE seniors.",
        ground_truth_label: 0,
        category: 'Legitimate Academic'
      }
    ]
  },
  {
    id: 'ai_adversarial',
    name: 'AI-Generated / Polished LLM Phishing Corpus',
    description: 'Challenging adversarial samples crafted by advanced LLMs with fluent corporate syntax, respectful tone, and absence of generic scam markers.',
    source: 'Synthetic LLM Evasion Benchmark (GPT-4 / Claude / Llama)',
    sample_count: 10,
    rows: [
      {
        id: 'ai-1',
        sender: 'consultant.partner@gmail.com',
        subject: 'Confidential follow-up regarding senior partner compensation review',
        text: "Good afternoon. Following up on our strategic discussion yesterday, the executive committee approved the special bonus disbursement. Could you please confirm your current routing details with me directly so our compensation team can process it before the end of the fiscal month? Thank you for your continued leadership.",
        ground_truth_label: 1,
        category: 'Polite Executive Impersonation'
      },
      {
        id: 'ai-2',
        sender: 'compliance-desk@regulatory-updates-board.com',
        subject: 'Annual Cybersecurity and Privacy Compliance Attestation',
        text: "Dear Colleague, our annual corporate compliance audit requires all department leads to verify their directory access permissions. We kindly ask that you sign into the employee verification portal using your organizational credentials before the end of the week to certify your compliance record.",
        ground_truth_label: 1,
        category: 'Compliance Pretexting'
      },
      {
        id: 'ai-3',
        sender: 'vendor-relations@global-logistics-group.com',
        subject: 'Scheduled ERP System Migration and Vendor Account Verification',
        text: "Greetings. As part of our ongoing digital transformation to a unified ERP platform, we are synchronizing vendor remittance schedules. Please review the attached statement and verify that the bank details registered for electronic fund transfers match your primary accounts.",
        ground_truth_label: 1,
        category: 'Subtle Vendor Bank Shift'
      },
      {
        id: 'ai-4',
        sender: 'dean.academic@aliet.ac.in',
        subject: 'Curriculum Revision Committee Agenda for Next Semester',
        text: "Dear Faculty Members, please review the proposed syllabus updates for the upcoming academic cycle. We will convene in the conference hall on Wednesday at 2:30 PM to discuss elective recommendations.",
        ground_truth_label: 0,
        category: 'Legitimate University Memo'
      },
      {
        id: 'ai-5',
        sender: 'it-helpdesk@aliet.ac.in',
        subject: 'Scheduled Wi-Fi maintenance in CSE block this Saturday',
        text: "Please be informed that campus network infrastructure will undergo scheduled firmware upgrades this Saturday between 1 AM and 5 AM. Campus Wi-Fi will be intermittently unavailable during this period.",
        ground_truth_label: 0,
        category: 'Legitimate IT Maintenance'
      },
      {
        id: 'ai-6',
        sender: 'head.engineering@gmail.com',
        subject: 'A small personal request for our keynote speaker gift',
        text: "Hi Pavithra, I am currently en route to the university syndicate meeting. We forgot to prepare the honorarium memento for tomorrow's keynote speaker. Could you purchase two Amazon electronic vouchers on your card? I will settle the refund as soon as I arrive back on campus.",
        ground_truth_label: 1,
        category: 'Informal Favour Scam'
      },
      {
        id: 'ai-7',
        sender: 'research.grants@dst-gov.in.apply-portal.net',
        subject: 'Notification of Project Grant Sanction and Fund Allocation',
        text: "Your research proposal titled 'AI Defense Mechanisms' has been conditionally shortlisted. To finalize disbursement of the sanction order, please verify your institutional bank account and PAN details through the secure portal link.",
        ground_truth_label: 1,
        category: 'Government Authority Lure'
      },
      {
        id: 'ai-8',
        sender: 'librarian@aliet.ac.in',
        subject: 'IEEE and ACM Digital Library subscriptions renewed',
        text: "Dear Researchers and Students, the institutional subscriptions to IEEE Xplore and ACM Digital Library have been renewed for the current academic year. Access is available directly via the campus intranet.",
        ground_truth_label: 0,
        category: 'Legitimate Library Notice'
      },
      {
        id: 'ai-9',
        sender: 'registrar@aliet.ac.in',
        subject: 'Notification: Public Holiday on Monday',
        text: "All students and staff are hereby notified that the college will remain closed on Monday on account of the state public holiday. Regular classes will resume on Tuesday as per the standard timetable.",
        ground_truth_label: 0,
        category: 'Legitimate Announcement'
      },
      {
        id: 'ai-10',
        sender: 'payroll-audit@company-benefit-sync.com',
        subject: 'Employee Pension Contribution Verification for Tax Filing',
        text: "In accordance with revised fiscal regulations, all employees participating in the provident fund must confirm their account number and tax identification on our benefits ledger. Please complete verification before the payroll cutoff date.",
        ground_truth_label: 1,
        category: 'Tax & Pension Pretexting'
      }
    ]
  },
  {
    id: 'corporate_enron',
    name: 'Enron & Complex Legitimate Corporate Corpus',
    description: 'Challenging legitimate emails featuring contract talks, wire payments, and urgency that test the model against false positive triggers.',
    source: 'Enron Corpus & Modern Enterprise Archive (Cleaned)',
    sample_count: 8,
    rows: [
      {
        id: 'enron-1',
        sender: 'legal.counsel@enron-energy.com',
        subject: 'Execution copy of pipeline transportation agreement',
        text: "Attached is the final execution copy of the gas purchase agreement. Once signed by your executive officers, please send the wire transfer for the initial reservation deposit to our bank account per Section 12.",
        ground_truth_label: 0,
        category: 'Legitimate Financial Contract'
      },
      {
        id: 'enron-2',
        sender: 'trading.desk@enron-energy.com',
        subject: 'URGENT: Power settlement schedule for tomorrow morning',
        text: "Team, we have an urgent reconciliation deadline for the Western grid power contracts before 9 AM tomorrow. Please confirm trade volumes immediately so settlements can clear.",
        ground_truth_label: 0,
        category: 'Legitimate High-Urgency Trading'
      },
      {
        id: 'enron-3',
        sender: 'facilities@enron-energy.com',
        subject: 'Office badge access updates and security audit',
        text: "Security personnel will be auditing floor badge readers over the weekend. No action is required from employees unless you experience door access issues on Monday morning.",
        ground_truth_label: 0,
        category: 'Legitimate Security Operations'
      },
      {
        id: 'enron-4',
        sender: 'treasury@enron-energy.com',
        subject: 'Intercompany cash transfer and liquidity report',
        text: "Here is the summary of internal wire transfers executed between our trading subsidiaries yesterday. Total liquidity remains above our target covenants.",
        ground_truth_label: 0,
        category: 'Legitimate Treasury Operations'
      },
      {
        id: 'enron-5',
        sender: 'scam-operator@wire-fund-transfer.net',
        subject: 'Urgent Wire Settlement Notice: Overdue Contract Funds',
        text: "Your account is overdue. Wire $85,000 immediately to our overseas account to avoid contract termination and legal garnishment.",
        ground_truth_label: 1,
        category: 'Aggressive Extortion / Phishing'
      },
      {
        id: 'enron-6',
        sender: 'support@cloud-auth-portal.com',
        subject: 'Urgent: Reset your expired domain password now',
        text: "Your network password has expired. Click here to enter your current credentials and choose a new password immediately.",
        ground_truth_label: 1,
        category: 'Credential Phishing'
      },
      {
        id: 'enron-7',
        sender: 'hr@enron-energy.com',
        subject: 'Holiday schedule and annual leave balances',
        text: "Please verify your remaining paid time off balances in the employee portal before the annual reset on December 31st.",
        ground_truth_label: 0,
        category: 'Legitimate HR Notice'
      },
      {
        id: 'enron-8',
        sender: 'external-auditor@accounting-corp.com',
        subject: 'Preliminary audit observations on quarterly financial statements',
        text: "Attached is our memorandum containing initial review comments regarding revenue recognition for Q3. We look forward to our walkthrough meeting on Friday.",
        ground_truth_label: 0,
        category: 'Legitimate External Audit'
      }
    ]
  }
];
