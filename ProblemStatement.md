# Interloc: Digital Payment Fraud and Scam Detection

Theme: FinTech Security & Consumer Protection
Repository: https://github.com/animeshadk10-ops/interloc

Author: Animesh (animeshadk10-ops)

---

## 1. Industry Background

As digital payments scale across UPI, IMPS, and real-time payment rails, social engineering scams have become the primary attack surface. Attack vectors include fraudulent collect requests, phishing links, fake prize notifications, and impersonation of utility providers or financial institutions. First-time digital users and elderly citizens are particularly vulnerable.

Traditional fraud management operates post-settlement via batch analytics. By the time a dispute is logged, funds have typically moved across multiple mule accounts and exited the banking system. Effective defense requires proactive intervention across two fronts:
1. Intercepting the scam at the consumer communication layer before payment intent is executed.
2. Intercepting coerced transactions in-flight at the payment switch before settlement occurs.

---

## 2. Core Problem & System Mission

Build an end-to-end FinTech fraud defense platform that:
1. Intercepts scam messages, suspicious links, and risky payment requests before the user acts.
2. Communicates risk clearly to citizens using plain, jargon-free language.
3. Evaluates in-flight payment telemetry at the payment switch within a sub-50ms SLA.
4. Maintains an active crowdsourced threat registry linking consumer reports directly to automated bank-side defense.

---

## 3. Core Functional Requirements

### 1. Scam Message Classifier
- Real-time classification for SMS and WhatsApp text.
- Detection of high-urgency keywords, fake prize claims, lottery traps, and authority impersonation.
- Input ingestion via direct paste and native Android share-sheet.

### 2. Phishing and Suspicious URL Checker
- Deep URL inspection covering domain age, lookalike/typosquatting detection against trusted financial institutions (Levenshtein distance), and reputation blacklists.
- Canonicalization and unshortening for redirect services (e.g. bit.ly, tinyurl).

### 3. Transaction Risk Scoring Engine
- Real-time scoring on simulated and in-flight payment requests.
- Multi-signal evaluation: transaction amount, unverified new payee status, time of day, and frequency/velocity patterns.

### 4. Plain-Language Risk Guidance
- Clear tri-color risk categorization: Safe, Suspicious, or Dangerous.
- Plain-language explanation cards translating technical risk factors into actionable advice for non-technical users.

### 5. Community Threat Registry
- Crowdsourced reporting mechanism for fraudulent phone numbers, UPI IDs (VPAs), and phishing links.
- Verification thresholding and rate limiting to prevent registry poisoning.
- Two-way synchronization: consumer submissions inform bank-side account liens.

### 6. Model Evaluation and Performance Metrics
- Rigorous evaluation reporting Precision, Recall, and F1-Score on held-out test datasets.
- Analysis of false-positive trade-offs to protect genuine transactional notifications.

---

## 4. Advanced Capabilities

### Native Android Client Integration (Kotlin Wrapper)
- Android Share-Sheet receiver (`Intent.ACTION_SEND` for `text/plain`) allowing users to analyze messages directly from WhatsApp or SMS.
- Deep link interception (`upi://pay`) to inspect payee VPAs and amounts before third-party payment apps launch.

### Bank Switch Operations Console
- Real-time monitoring of in-flight transaction authorizations.
- Explainable AI (TreeSHAP waterfall feature attributions) documenting risk contributions.
- Time-decay mule-chain recoverability tracking and automated account liens.

### Multilingual & Educational Micro-Lessons
- Multi-language support (English, Hindi, Hinglish) for plain-language warnings.
- 15-second contextual educational cards triggered upon threat detection.

---

## 5. Technology Stack

- **Client App (Android)**: Kotlin, Android WebView / Jetpack Compose, Intent Filters, Retrofit.
- **Client App (Web) & Bank Console**: Next.js (TypeScript), Tailwind CSS, Lucide, Recharts.
- **Intelligence Engine**: Python, FastAPI, Pydantic, Uvicorn.
- **Machine Learning**: Scikit-learn, LightGBM / Hugging Face Transformers, Joblib / ONNX.
- **Persistence & Caching**: SQLite / PostgreSQL, Redis, SHA-256 Hash-Chained Audit Ledger.