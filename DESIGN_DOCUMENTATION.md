# Sentinel: An LLM-Based Detection System for AI-Generated Phishing and Business Email Compromise (BEC) Attacks

## Project Overview
- **Academic Batch**: Project Batch No. 6, Academic Year 2025-2026
- **Department**: Department of Computer Science and Engineering
- **Institution**: Andhra Loyola Institute of Engineering and Technology (ALIET), Vijayawada (Affiliated to JNTU Kakinada)
- **Project Associates**:
  - N. MEGHANA (24HP1A0517)
  - P. PAVITHRA (24HP1A0518)
  - R. SAILUBAI (24HP1A0525)
  - P. SRUTHI (24HP1A0529)
- **Project Guide**: Mr. VVR Manoj, Assistant Professor, CSE Department
- **Head of Department**: Dr. L. Kanya Kumari, HOD, CSE Department

---

## 1. Executive Summary & Problem Statement

Business Email Compromise (BEC) represents one of the most financially damaging categories of cybercrime. Attackers frequently impersonate corporate executives, trusted vendors, or internal team members to request fraudulent wire transfers, invoice modifications, or credential verification.

With the proliferation of modern Large Language Models (LLMs), malicious actors can now generate tailored, linguistically flawless phishing emails devoid of the spelling errors, grammatical defects, or generic greetings historically used by detection filters. Furthermore, many targeted BEC emails contain no malware attachments or malicious links, completely bypassing conventional antivirus and URL blacklists.

**Sentinel** is a hybrid detection system architected across five distinct analysis layers:
1. **Header & Structural Analysis**: Routing paths, Reply-To mismatches, and display-name spoofing.
2. **URL & Domain Reputation Checks**: Raw IPv4 destinations, typosquatted hyphenated hosts, and free-mail impersonation.
3. **Stylometric Analysis**: Token distributions, lexical diversity, exclamation frequencies, and urgency/financial vocabularies.
4. **LLM Semantic Intent Scoring**: High-level evaluation of social-engineering pretexts, payment redirection, credential lures, and approval bypasses.
5. **Dual Tree Ensemble Classification**: Fused Random Forest (300 estimators, balanced) and Gradient Boosting models with predictive uncertainty quantification.

---

## 2. System Architecture & Methodology

```
┌─────────────────────────────────────────────────────────────┐
│                 Presentation Layer (React)                  │
│   Landing • Human Verification Puzzle • Dashboard • Analysis│
└──────────────────────────────┬──────────────────────────────┘
                               │ HTTP / JSON
┌──────────────────────────────▼──────────────────────────────┐
│                    API Layer (REST Gateway)                 │
│      Auth & JWT • Rate Limiting • Challenge/Solve • .EML    │
└──────────────────────────────┬──────────────────────────────┘
                               │
┌──────────────────────────────▼──────────────────────────────┐
│                     Detection Engine                        │
│  ┌───────────────┐ ┌────────────────┐ ┌──────────────────┐  │
│  │ Layer 1:      │ │ Layer 2:       │ │ Layer 3:         │  │
│  │ Header Mismatch│ │ URL & Domain   │ │ Stylometry       │  │
│  └───────┬───────┘ └────────┬───────┘ └────────┬─────────┘  │
│          │                  │                  │            │
│  ┌───────▼──────────────────▼──────────────────▼─────────┐  │
│  │ Layer 4: LLM Semantic Intent (Gemini / Groq)          │  │
│  └──────────────────────────┬────────────────────────────┘  │
│                             │                               │
│  ┌──────────────────────────▼────────────────────────────┐  │
│  │ Layer 5: Random Forest (300) + Gradient Boosting (100)│  │
│  │ Fused Risk Score (0-100) • Uncertainty • SHAP Impact  │  │
│  └───────────────────────────────────────────────────────┘  │
└──────────────────────────────┬──────────────────────────────┘
                               │
┌──────────────────────────────▼──────────────────────────────┐
│                  Data & Persistence Layer                   │
│   SQLite Database (Users, Analyses, Warnings, Feedback)     │
└─────────────────────────────────────────────────────────────┘
```

---

## 3. Complete UML Diagrams (Chapter 5)

### 3.1 Use Case Diagram (Fig 5.1)
- **Actors**:
  - **Analyst (User)**: Completes human verification challenge &rarr; Logs in &rarr; Analyzes single emails (text or .eml) &rarr; Executes batch CSV scanning &rarr; Views audit history & dashboard metrics &rarr; Submits feedback.
  - **Administrator (Reviewer)**: Reviews analyst feedback queue &rarr; Approves/rejects ground truth labels &rarr; Triggers controlled retraining &rarr; Evaluates candidate model versions.

### 3.2 Class Diagram (Fig 5.2)
- **User**: `id, email, password_hash, role ('admin' | 'analyst'), created_at`
- **Analysis**: `id, user_id, subject, sender, score (0-100), category ('High' | 'Medium' | 'Low'), uncertainty, model_version, created_at`
- **Warning**: `id, analysis_id, tag, evidence`
- **Feedback**: `id, analysis_id, user_id, verdict ('correct' | 'incorrect' | 'unsure'), corrected_label (0 | 1), note, approved (Boolean), created_at`
- **Services**: `VerificationService`, `FeatureExtractor`, `ModelScorer`

### 3.3 Sequence Diagram (Fig 5.3)
1. Browser requests challenge: `GET /api/verify/challenge?size=3`
2. Server generates non-trivial shuffle permutation and returns `challenge_id` + `tiles`.
3. User solves puzzle. Browser submits tile arrangement: `POST /api/verify/solve`
4. Server verifies arrangement matches `[0..N-1]` and `solve_time >= 2.0s`. Issues single-use token (TTL 120s).
5. User enters credentials: `POST /api/auth/login` (with verification token).
6. Server consumes token (preventing replay) and establishes session.
7. User submits email: `POST /api/analyze`.
8. Server extracts features, queries ensemble trees + semantic intent, computes risk score & uncertainty, persists analysis, and returns forensic report.

### 3.4 State Chart Diagram (Fig 5.6)
- **Verification Token**: `[Issued]` &rarr; (Login consumes token) &rarr; `[Used]`; `[Issued]` &rarr; (TTL > 120s) &rarr; `[Expired]`.
- **Analysis Record**: `[Submitted]` &rarr; `[Scored]` &rarr; `[Reviewed]` &rarr; `[Approved for Retraining]`.

---

## 4. Machine Learning Formulation & Results

### 4.1 Feature Extraction Vector (NUM_COLS)
Training and inference share identical feature extraction (`features.py`):
1. `n_chars`: Character length of email body.
2. `n_words`: Token count matching `[a-z']+`.
3. `lex_div`: Lexical diversity = unique words / total words.
4. `urgency_hits`: Matches in urgency lexicon (`urgent`, `immediately`, `asap`, `today`, `confidential`, `deadline`, etc.).
5. `payment_hits`: Matches in payment lexicon (`wire`, `transfer`, `invoice`, `bank details`, `account number`, `gift card`, `routing`, etc.).
6. `cred_hits`: Matches in credential lexicon (`password`, `verify your account`, `login`, `credentials`, `sign in`, `otp`, etc.).
7. `n_urls`: Total URL count.
8. `ip_urls`: Count of raw IPv4 destinations.
9. `long_urls`: URLs exceeding 75 characters.
10. `hyphen_domains`: Domains with &ge; 2 hyphens (typosquatting).
11. `free_sender`: Binary flag indicating free webmail domains (`gmail.com`, `yahoo.com`, etc.).
12. `reply_mismatch`: Binary flag if Reply-To domain differs from Sender domain.
13. `display_mismatch`: Binary flag if Display Name contains external email domain.
14. `exclaims`: Frequency of exclamation marks (`!`).

### 4.2 Dataset & Data Cleaning
- **Raw Dataset**: 10,000 emails (6,000 phishing, 4,000 legitimate) across 10 attack categories.
- **Cleaning**: Removed format leakage artifacts (raw file contained "Subject:" only in legitimate emails, "Keywords:" only in phishing, and differing sign-offs).
- **Group-Aware Splitting**: The 3,956 cleaned legitimate emails contain only 85 distinct templates. To prevent test leakage, `StratifiedGroupKFold` groups identical text bodies together so no template appears in both train and test splits.

### 4.3 Ablation Study Findings (Table 6.4 & Fig 6.3)
| Configuration | Precision | Recall | F1-Score | Threshold |
| :--- | :--- | :--- | :--- | :--- |
| TF-IDF text features only | 1.000 | 0.999 | 1.000 | 0.7375 |
| Keyword / stylometric only | 0.973 | 0.987 | 0.980 | 0.8000 |
| **Fused Ensemble (RF + GB)** | **1.000** | **1.000** | **1.000** | **0.7375** |

### 4.4 Out-of-Distribution Robustness: Held-Out Attack Testing (Table 6.5 & Fig 6.5)
When entire phishing categories are left out of training:
- Threats: 1.000 recall
- Financial scam: 0.980 recall
- Urgency: 0.744 recall
- Credential harvesting: 0.452 recall
- Authority scam, generic phishing, romance, social engineering, tech support: 0.000 recall.
*Conclusion*: Template-trained models fail to generalize to novel phrasing without Layer 4 LLM Semantic Intent analysis.

### 4.5 Hand-Written Adversarial Check (Table 6.6)
The team evaluated 10 realistic emails (5 phishing/BEC, 5 legitimate):
- **Accuracy**: 8 of 10 correct (80%).
- **Misses**:
  - Credential request ("Your mailbox storage is almost full..."): Score 0.278 (missed due to polite, fluent phrasing).
  - Gift card request ("Are you available? I need a quick favour..."): Score 0.145 (missed due to polite phrasing).
- **Mitigation**: Layer 4 Gemini Semantic Intent evaluator specifically detects these social engineering pretexts.

---

## 5. Security & Verification Controls
- **Picture Puzzle**: Shuffled 3x3 or 4x4 grid. Server validates arrangement and checks minimum solve duration (&ge; 2s).
- **Cryptographic Tokens**: Single-use short-lived tokens (120s TTL) consumed upon login. Replay attacks are rejected.
- **Accessible Alternative**: Arithmetic challenge option for accessibility compliance.
- **Safe Parser**: .EML files are parsed strictly in read-only text mode. Attachments are never executed or mounted.
