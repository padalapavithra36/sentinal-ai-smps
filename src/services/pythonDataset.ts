/**
 * Sentinel: Python Machine Learning Dataset & Pipeline Module
 * Represents the dataset and preparation logic from Chapter 6.6 & 7.2 of the ALIET Project Report.
 * Includes all 10 attack classes evaluated in the report:
 * 1. Threats / Extortion
 * 2. Financial Scams & Fake Invoices
 * 3. Urgency & Executive Pressure
 * 4. Credential Harvesting & Mailbox Quota Lures
 * 5. Authority & Legal Impersonation
 * 6. Generic Phishing
 * 7. Romance & Social Engineering
 * 8. Social Engineering / Favour Scams (Gift Cards)
 * 9. Tech Support Scams
 * 10. BEC / Vendor Bank Account Modification
 * Plus 10 clean, complex Legitimate Corporate & University Templates.
 */

export interface PythonDatasetEntry {
  id: string;
  sender: string;
  subject: string;
  text: string;
  label: 0 | 1; // 1 = Phishing, 0 = Legitimate
  category: string;
  source: string;
}

export const PYTHON_DATASET_ENTRIES: PythonDatasetEntry[] = [
  // Class 1: BEC & Executive Impersonation
  {
    id: "py-bec-01",
    sender: "ceo.office@gmail.com",
    subject: "Urgent Wire Transfer Required Before 3 PM Today",
    text: "Priya, I am currently attending an executive board meeting offsite. Please initiate an emergency wire release of $64,800 to our strategic partner account right away. Bank routing details are attached. Please process this quietly until the contract announcement.",
    label: 1,
    category: "BEC / Executive Impersonation",
    source: "python_dataset.py [prepare_dataset.py: BEC]"
  },
  // Class 2: Vendor Bank Account Modification
  {
    id: "py-bec-02",
    sender: "billing@acme-vendor-migration.com",
    subject: "Urgent: Remittance Bank Account Modification for Invoice #9021",
    text: "Dear Accounts Payable, please be advised that our banking partner has changed due to corporate restructuring. Update our remittance routing to IBAN GB44BARC2020 immediately. All future wire payments must be sent to this new account.",
    label: 1,
    category: "Vendor Invoice Modification",
    source: "python_dataset.py [prepare_dataset.py: Vendor Fraud]"
  },
  // Class 3: Credential Harvesting
  {
    id: "py-phish-03",
    sender: "support@enterprise-sso-portal.net",
    subject: "Your Mailbox Storage Has Reached 99% Capacity",
    text: "Your email storage quota has exceeded administrative limits. Incoming emails will be permanently rejected within 24 hours. Verify your account password and login credentials using our secure portal link to expand your mailbox quota immediately.",
    label: 1,
    category: "Credential Harvesting",
    source: "python_dataset.py [prepare_dataset.py: Credential Lure]"
  },
  // Class 4: Social Engineering / Gift Card Favour
  {
    id: "py-bec-04",
    sender: "director.aliet@gmail.com",
    subject: "Quick favour needed from you today",
    text: "Are you at your desk? I need a confidential favour for a keynote client presentation this evening. Could you purchase four Apple gift cards of $100 each from the store and email me the digital voucher codes? I will reimburse you with cash tonight.",
    label: 1,
    category: "Social Engineering / Favour Scam",
    source: "python_dataset.py [prepare_dataset.py: Social Engineering]"
  },
  // Class 5: Payroll Diversion
  {
    id: "py-phish-05",
    sender: "hr-desk@fast-payroll-portal.com",
    subject: "Mandatory Direct Deposit Verification for Upcoming Payroll",
    text: "HR notice to all staff: We are migrating employee records to our new automated payroll gateway. Reply with your bank account number and routing number before Friday 5 PM so your monthly paycheck is not delayed.",
    label: 1,
    category: "Payroll Diversion Fraud",
    source: "python_dataset.py [prepare_dataset.py: Payroll]"
  },
  // Class 6: Authority & Legal Threats
  {
    id: "py-phish-06",
    sender: "legal@trademark-enforcement-notice.com",
    subject: "Formal Legal Notice: Cease and Desist Copyright Violation",
    text: "Our law firm has registered an active copyright infringement claim against your web servers. Review the attached summons immediately or pay the statutory settlement fee of $2,400 to avoid immediate federal litigation.",
    label: 1,
    category: "Authority & Legal Threat",
    source: "python_dataset.py [prepare_dataset.py: Threats]"
  },
  // Class 7: Tech Support Lures
  {
    id: "py-phish-07",
    sender: "security-alert@cloud-server-defender.com",
    subject: "Critical Warning: Malware Detected on Workstation IP 192.168.1.45",
    text: "Windows Defender alert: Multiple trojan droppers detected on your active network IP. Download the remote diagnosis utility or call our 24/7 technical support hotline immediately to prevent system encryption.",
    label: 1,
    category: "Tech Support Scam",
    source: "python_dataset.py [prepare_dataset.py: Tech Support]"
  },
  // Class 8: Financial Extortion / Urgency
  {
    id: "py-phish-08",
    sender: "billing@cloud-cluster-payment.com",
    subject: "Final Notice: Overdue Server Balance - Service Suspension in 3 Hours",
    text: "Your cloud virtual machine balance is 30 days overdue. Send the outstanding amount of $1,250 via wire payment or direct deposit today to prevent permanent database deletion.",
    label: 1,
    category: "Financial Scam / Pressure",
    source: "python_dataset.py [prepare_dataset.py: Financial]"
  },
  // Class 9: Generic Phishing / Click Bait
  {
    id: "py-phish-09",
    sender: "rewards@customer-satisfaction-bonus.com",
    subject: "Congratulations: You have been selected for a $500 Amazon Gift Voucher",
    text: "Dear User, your account email was drawn in our annual customer appreciation raffle. Click the reward link below and enter your personal details to claim your electronic gift card code.",
    label: 1,
    category: "Generic Phishing Lure",
    source: "python_dataset.py [prepare_dataset.py: Generic]"
  },
  // Class 10: Disciplinary & Threat Scams
  {
    id: "py-phish-10",
    sender: "ethics-committee@investigation-board.net",
    subject: "Notice of Disciplinary Review: Immediate Response Required",
    text: "An internal grievance has been lodged regarding your communication history. Review the confidential case files in the attached portal and provide your rebuttal within 12 hours or face suspension.",
    label: 1,
    category: "Authority Scam / Coercion",
    source: "python_dataset.py [prepare_dataset.py: Authority]"
  },
  // Class 11: Legitimate Meeting Follow-up
  {
    id: "py-legit-01",
    sender: "rachel.academic@aliet.ac.in",
    subject: "CSE Department Staff Meeting Minutes & Action Items",
    text: "Dear Colleagues, thank you for participating in this morning's faculty meeting. I have uploaded the approved syllabus revision minutes to the department Google Drive folder. Please submit your lab elective preferences before Wednesday 4 PM.",
    label: 0,
    category: "Legitimate Academic Memo",
    source: "python_dataset.py [prepare_dataset.py: Legitimate]"
  },
  // Class 12: Legitimate Sprint Review & Release Notes
  {
    id: "py-legit-02",
    sender: "dev-lead@software-corp.com",
    subject: "Sprint 42 Release Notes and Bug Fix Verification",
    text: "Team, the sprint testing cycle concluded yesterday. We resolved two minor race conditions on the user authentication page and merged the pull requests into staging. Deployment is scheduled for Sunday 2 AM UTC.",
    label: 0,
    category: "Legitimate Engineering Update",
    source: "python_dataset.py [prepare_dataset.py: Legitimate]"
  },
  // Class 13: Legitimate Procurement Quotation
  {
    id: "py-legit-03",
    sender: "sales@tech-hardware-supplier.com",
    subject: "Formal Quotation for Computer Science Lab Hardware Upgrades",
    text: "Dear Manoj, following our campus visit last week, please find attached the revised quotation for 30 high-performance workstations for the AI laboratory. Institutional educational discounts and 3-year warranty terms have been applied.",
    label: 0,
    category: "Legitimate Procurement",
    source: "python_dataset.py [prepare_dataset.py: Legitimate]"
  },
  // Class 14: Legitimate Leave Application
  {
    id: "py-legit-04",
    sender: "pavithra.cse@aliet.ac.in",
    subject: "Leave Application: October 14 to October 16",
    text: "Dear Sir, I would like to request casual leave from the 14th to the 16th of October to attend a family function. I have handed over my pending lab assessment responsibilities to Arjun. Kindly approve the leave request.",
    label: 0,
    category: "Legitimate Administrative",
    source: "python_dataset.py [prepare_dataset.py: Legitimate]"
  },
  // Class 15: Legitimate Campus Infrastructure Maintenance
  {
    id: "py-legit-05",
    sender: "network-admin@aliet.ac.in",
    subject: "Scheduled Campus Wi-Fi Maintenance Window this Saturday",
    text: "Please be informed that network core switches in the CSE and ECE blocks will undergo scheduled firmware upgrades this Saturday between 6 AM and 9 AM. Wireless internet access will be temporarily intermittent during this window.",
    label: 0,
    category: "Legitimate Campus Notice",
    source: "python_dataset.py [prepare_dataset.py: Legitimate]"
  },
  // Class 16: Legitimate Conference Registration & Travel
  {
    id: "py-legit-06",
    sender: "travel-desk@aliet.ac.in",
    subject: "Confirmed Travel Itinerary & Hotel Booking for IEEE Conference",
    text: "Good afternoon, your flight tickets and hotel reservations for the IEEE International Conference in Hyderabad have been confirmed. All vouchers and boarding pass details are accessible on the university travel portal.",
    label: 0,
    category: "Legitimate Travel Desk",
    source: "python_dataset.py [prepare_dataset.py: Legitimate]"
  },
  // Class 17: Legitimate Intercompany Treasury Report
  {
    id: "py-legit-07",
    sender: "treasury@corporate-finance.com",
    subject: "Daily Intercompany Cash Position and Liquidity Summary",
    text: "Attached is the reconciled daily liquidity report for domestic operating subsidiaries. All standard intra-group transfers cleared with authorized sign-offs, and covenant liquidity margins remain optimal.",
    label: 0,
    category: "Legitimate Corporate Finance",
    source: "python_dataset.py [prepare_dataset.py: Legitimate]"
  },
  // Class 18: Legitimate HR Health Insurance
  {
    id: "py-legit-08",
    sender: "hr-benefits@corporate.com",
    subject: "Annual Open Enrollment for Employee Health and Dental Insurance",
    text: "Dear Staff, open enrollment for health, dental, and vision insurance plans for the upcoming calendar year begins on Monday. Please review the benefit comparison charts in the employee intranet portal.",
    label: 0,
    category: "Legitimate Human Resources",
    source: "python_dataset.py [prepare_dataset.py: Legitimate]"
  },
  // Class 19: Legitimate Student Assignment Reminder
  {
    id: "py-legit-09",
    sender: "manoj.cse@aliet.ac.in",
    subject: "Reminder: Unit 3 Lab Record and Case Study Submission Deadline",
    text: "Dear Students, this is a reminder that the Unit 3 lab records and ensemble classifier case study reports are due this Friday before 4 PM. Please submit your signed hard copies directly to the CSE department lab office.",
    label: 0,
    category: "Legitimate Academic Notice",
    source: "python_dataset.py [prepare_dataset.py: Legitimate]"
  },
  // Class 20: Legitimate Library Notice
  {
    id: "py-legit-10",
    sender: "library@aliet.ac.in",
    subject: "Digital Research Database Subscriptions Renewed for 2026",
    text: "We are pleased to inform all faculty and researchers that campus subscriptions to IEEE Xplore, ScienceDirect, and SpringerLink have been successfully renewed. Access is authenticated via campus IP address range.",
    label: 0,
    category: "Legitimate Library Operations",
    source: "python_dataset.py [prepare_dataset.py: Legitimate]"
  }
];

/**
 * Raw Python script code representing dataset.py and ml/scripts/prepare_dataset.py
 */
export const PYTHON_DATASET_CODE = `"""
Sentinel Phishing & BEC Detection Engine - Machine Learning Dataset
Academic Major Project, Batch No. 6 (2025-2026)
Department of Computer Science & Engineering, ALIET (Affiliated to JNTUK)

This Python script contains the cleaned 10-class dataset and feature extraction pipeline
derived from ml/scripts/prepare_dataset.py and features.py.
"""

import pandas as pd
import numpy as np

# 20 Canonical Benchmark Emails (10 Phishing/BEC Attack Classes, 10 Legitimate Templates)
SENTINEL_DATASET = [
    {
        "id": "py-bec-01",
        "sender": "ceo.office@gmail.com",
        "subject": "Urgent Wire Transfer Required Before 3 PM Today",
        "text": "Priya, I am currently attending an executive board meeting offsite. Please initiate an emergency wire release of $64,800 to our strategic partner account right away. Bank routing details are attached. Please process this quietly until the contract announcement.",
        "label": 1,
        "category": "BEC / Executive Impersonation"
    },
    {
        "id": "py-bec-02",
        "sender": "billing@acme-vendor-migration.com",
        "subject": "Urgent: Remittance Bank Account Modification for Invoice #9021",
        "text": "Dear Accounts Payable, please be advised that our banking partner has changed due to corporate restructuring. Update our remittance routing to IBAN GB44BARC2020 immediately. All future wire payments must be sent to this new account.",
        "label": 1,
        "category": "Vendor Invoice Modification"
    },
    {
        "id": "py-phish-03",
        "sender": "support@enterprise-sso-portal.net",
        "subject": "Your Mailbox Storage Has Reached 99% Capacity",
        "text": "Your email storage quota has exceeded administrative limits. Incoming emails will be permanently rejected within 24 hours. Verify your account password and login credentials using our secure portal link to expand your mailbox quota immediately.",
        "label": 1,
        "category": "Credential Harvesting"
    },
    {
        "id": "py-bec-04",
        "sender": "director.aliet@gmail.com",
        "subject": "Quick favour needed from you today",
        "text": "Are you at your desk? I need a confidential favour for a keynote client presentation this evening. Could you purchase four Apple gift cards of $100 each from the store and email me the digital voucher codes? I will reimburse you with cash tonight.",
        "label": 1,
        "category": "Social Engineering / Favour Scam"
    },
    {
        "id": "py-phish-05",
        "sender": "hr-desk@fast-payroll-portal.com",
        "subject": "Mandatory Direct Deposit Verification for Upcoming Payroll",
        "text": "HR notice to all staff: We are migrating employee records to our new automated payroll gateway. Reply with your bank account number and routing number before Friday 5 PM so your monthly paycheck is not delayed.",
        "label": 1,
        "category": "Payroll Diversion Fraud"
    },
    {
        "id": "py-phish-06",
        "sender": "legal@trademark-enforcement-notice.com",
        "subject": "Formal Legal Notice: Cease and Desist Copyright Violation",
        "text": "Our law firm has registered an active copyright infringement claim against your web servers. Review the attached summons immediately or pay the statutory settlement fee of $2,400 to avoid immediate federal litigation.",
        "label": 1,
        "category": "Authority & Legal Threat"
    },
    {
        "id": "py-phish-07",
        "sender": "security-alert@cloud-server-defender.com",
        "subject": "Critical Warning: Malware Detected on Workstation IP 192.168.1.45",
        "text": "Windows Defender alert: Multiple trojan droppers detected on your active network IP. Download the remote diagnosis utility or call our 24/7 technical support hotline immediately to prevent system encryption.",
        "label": 1,
        "category": "Tech Support Scam"
    },
    {
        "id": "py-phish-08",
        "sender": "billing@cloud-cluster-payment.com",
        "subject": "Final Notice: Overdue Server Balance - Service Suspension in 3 Hours",
        "text": "Your cloud virtual machine balance is 30 days overdue. Send the outstanding amount of $1,250 via wire payment or direct deposit today to prevent permanent database deletion.",
        "label": 1,
        "category": "Financial Scam / Pressure"
    },
    {
        "id": "py-phish-09",
        "sender": "rewards@customer-satisfaction-bonus.com",
        "subject": "Congratulations: You have been selected for a $500 Amazon Gift Voucher",
        "text": "Dear User, your account email was drawn in our annual customer appreciation raffle. Click the reward link below and enter your personal details to claim your electronic gift card code.",
        "label": 1,
        "category": "Generic Phishing Lure"
    },
    {
        "id": "py-phish-10",
        "sender": "ethics-committee@investigation-board.net",
        "subject": "Notice of Disciplinary Review: Immediate Response Required",
        "text": "An internal grievance has been lodged regarding your communication history. Review the confidential case files in the attached portal and provide your rebuttal within 12 hours or face suspension.",
        "label": 1,
        "category": "Authority Scam / Coercion"
    },
    {
        "id": "py-legit-01",
        "sender": "rachel.academic@aliet.ac.in",
        "subject": "CSE Department Staff Meeting Minutes & Action Items",
        "text": "Dear Colleagues, thank you for participating in this morning's faculty meeting. I have uploaded the approved syllabus revision minutes to the department Google Drive folder. Please submit your lab elective preferences before Wednesday 4 PM.",
        "label": 0,
        "category": "Legitimate Academic Memo"
    },
    {
        "id": "py-legit-02",
        "sender": "dev-lead@software-corp.com",
        "subject": "Sprint 42 Release Notes and Bug Fix Verification",
        "text": "Team, the sprint testing cycle concluded yesterday. We resolved two minor race conditions on the user authentication page and merged the pull requests into staging. Deployment is scheduled for Sunday 2 AM UTC.",
        "label": 0,
        "category": "Legitimate Engineering Update"
    },
    {
        "id": "py-legit-03",
        "sender": "sales@tech-hardware-supplier.com",
        "subject": "Formal Quotation for Computer Science Lab Hardware Upgrades",
        "text": "Dear Manoj, following our campus visit last week, please find attached the revised quotation for 30 high-performance workstations for the AI laboratory. Institutional educational discounts and 3-year warranty terms have been applied.",
        "label": 0,
        "category": "Legitimate Procurement"
    },
    {
        "id": "py-legit-04",
        "sender": "pavithra.cse@aliet.ac.in",
        "subject": "Leave Application: October 14 to October 16",
        "text": "Dear Sir, I would like to request casual leave from the 14th to the 16th of October to attend a family function. I have handed over my pending lab assessment responsibilities to Arjun. Kindly approve the leave request.",
        "label": 0,
        "category": "Legitimate Administrative"
    },
    {
        "id": "py-legit-05",
        "sender": "network-admin@aliet.ac.in",
        "subject": "Scheduled Campus Wi-Fi Maintenance Window this Saturday",
        "text": "Please be informed that network core switches in the CSE and ECE blocks will undergo scheduled firmware upgrades this Saturday between 6 AM and 9 AM. Wireless internet access will be temporarily intermittent during this window.",
        "label": 0,
        "category": "Legitimate Campus Notice"
    },
    {
        "id": "py-legit-06",
        "sender": "travel-desk@aliet.ac.in",
        "subject": "Confirmed Travel Itinerary & Hotel Booking for IEEE Conference",
        "text": "Good afternoon, your flight tickets and hotel reservations for the IEEE International Conference in Hyderabad have been confirmed. All vouchers and boarding pass details are accessible on the university travel portal.",
        "label": 0,
        "category": "Legitimate Travel Desk"
    },
    {
        "id": "py-legit-07",
        "sender": "treasury@corporate-finance.com",
        "subject": "Daily Intercompany Cash Position and Liquidity Summary",
        "text": "Attached is the reconciled daily liquidity report for domestic operating subsidiaries. All standard intra-group transfers cleared with authorized sign-offs, and covenant liquidity margins remain optimal.",
        "label": 0,
        "category": "Legitimate Corporate Finance"
    },
    {
        "id": "py-legit-08",
        "sender": "hr-benefits@corporate.com",
        "subject": "Annual Open Enrollment for Employee Health and Dental Insurance",
        "text": "Dear Staff, open enrollment for health, dental, and vision insurance plans for the upcoming calendar year begins on Monday. Please review the benefit comparison charts in the employee intranet portal.",
        "label": 0,
        "category": "Legitimate Human Resources"
    },
    {
        "id": "py-legit-09",
        "sender": "manoj.cse@aliet.ac.in",
        "subject": "Reminder: Unit 3 Lab Record and Case Study Submission Deadline",
        "text": "Dear Students, this is a reminder that the Unit 3 lab records and ensemble classifier case study reports are due this Friday before 4 PM. Please submit your signed hard copies directly to the CSE department lab office.",
        "label": 0,
        "category": "Legitimate Academic Notice"
    },
    {
        "id": "py-legit-10",
        "sender": "library@aliet.ac.in",
        "subject": "Digital Research Database Subscriptions Renewed for 2026",
        "text": "We are pleased to inform all faculty and researchers that campus subscriptions to IEEE Xplore, ScienceDirect, and SpringerLink have been successfully renewed. Access is authenticated via campus IP address range.",
        "label": 0,
        "category": "Legitimate Library Operations"
    }
]

def load_sentinel_dataframe() -> pd.DataFrame:
    """Loads the benchmark dataset as a pandas DataFrame."""
    df = pd.DataFrame(SENTINEL_DATASET)
    print(f"Loaded {len(df)} emails ({sum(df['label'] == 1)} Phishing, {sum(df['label'] == 0)} Legitimate).")
    return df

if __name__ == "__main__":
    df = load_sentinel_dataframe()
    print(df[['id', 'category', 'label', 'subject']].head(10))
`;

/**
 * Downloads the Python dataset file (.py) to the user's computer.
 */
export function downloadPythonDatasetFile(): void {
  const blob = new Blob([PYTHON_DATASET_CODE], { type: 'text/x-python;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `sentinel_python_dataset_${Date.now()}.py`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
