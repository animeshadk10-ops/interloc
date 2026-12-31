# Interloc Engineering Architecture, Domain Ownership & Roadmap

Project: Interloc
Author: Animesh (animeshadk10-ops)
Repository: https://github.com/animeshadk10-ops/interloc

---

## 1. Engineering Architecture & Domain Ownership Model

Interloc is structured into four modular engineering domains, each with clear boundaries and responsibilities:

| Domain | Scope | Primary Modules | Core Responsibilities |
| :--- | :--- | :--- | :--- |
| **Security & Threat Intelligence** | Threat Modeling, Adversarial Red-Teaming, Registry Governance | `redteam/`, `docs/THREAT_MODEL.md` | Threat models, fraud typologies, adversarial benchmark criteria, and registry trust policies. |
| **Backend & Android Integration** | System Architecture, FastAPI Engine, Native Android Wrapper, DevOps | `backend/`, `android/` | Backend service conventions, API schemas, native Android wrapper design, and deployment pipelines. |
| **Frontend & Interactive Console** | Consumer ScamShield UI, Bank Operations Console, Simulator | `frontend/` | UI/UX architecture, component design systems, state management, charting libraries, and responsive mobile interactions. |
| **Machine Learning & Analytics** | NLP Text Classification, Phishing URL Analytics, Dataset Pipelines | `ml/` | ML model selection, feature engineering, loss functions, tokenization strategies, and precision/recall validation. |

---

## 2. Domain Specifications

### Security & Threat Intelligence

#### Domain Ownership
* Security architecture, fraud taxonomy, adversarial evaluation suite, and community registry integrity.

#### Technical Scope
* Define the threat model and curate authentic scam typologies representing Indian digital payment fraud (utility disconnections, collect request traps, KYC panics, impersonation scripts).
* Establish acceptance criteria for security defenses and evaluate countermeasure efficacy.
* Maintain the Adversarial Red-Team suite (`redteam/`), covering attack vectors (Unicode zero-width evasion, homoglyph substitutions, Hinglish phonetic obfuscation, smurfing structures).
* Define trust thresholds, anti-poisoning rate limits, and consensus rules for the crowdsourced threat database.

#### Key Deliverables
1. **Adversarial Red-Team Engine (`redteam/`)**: Automated fuzzing and evasion suite stress-testing both text classifiers and transaction velocity engines.
2. **Standardized Typology Library**: Authentic test vectors covering consumer communication and payment switch fraud patterns.
3. **Community Threat Governance**: Consensus logic and rate-limiting policies protecting the registry from malicious false reporting.

#### Inter-Domain Contracts
* Supplies **ML** with real-world fraud attack vectors and evasion edge cases to train and validate robust models.
* Supplies **Backend** with rate-limiting parameters, abuse signatures, and threat consensus rules for registry API endpoints.
* Supplies **Frontend** with threat classification definitions and educational explanations for user awareness cards.

---

### Backend & Android Integration

#### Domain Ownership
* Platform architecture, core FastAPI backend services, native Android Kotlin integration, system API contracts, and infrastructure orchestration.

#### Technical Scope
* System-level architectural decisions, backend frameworks, concurrency patterns, and data persistence models.
* Native Android Kotlin wrapper (`android/`), intent filters (`Intent.ACTION_SEND` and `upi://pay`), and the bidirectional JavaScript bridge (`InterlocBridge`).
* Publish ID offline caching lifecycle (`WebViewAssetLoader`) ensuring zero client-side secret exposure.
* DevOps, containerization (Docker, docker-compose), deployment topology, and sub-50ms latency guarantees.

#### Key Deliverables
1. **Core FastAPI Intelligence Gateway (`backend/app/`)**: High-throughput, asynchronous service layers hosting scan endpoints, interception routes, and registry queries.
2. **Native Android Client Wrapper (`android/`)**: Intent interception for WhatsApp/SMS text shares, UPI deep-link routing, and local asset management.
3. **Risk Fusion & Decision Engine**: Mathematical fusion unifying NLP confidence, URL reputation, and behavioral transaction signals.
4. **DevOps & Infrastructure**: Multi-stage Docker configuration, health probes (`/healthz`), latency metrics (`/metrics`), and production hosting.

#### Inter-Domain Contracts
* Serves **Frontend** with typed, standardized REST contracts and Server-Sent Events (SSE) live transaction streams.
* Houses and executes **ML** exported inference bundles directly in-memory within the FastAPI runtime.
* Implements **Security** consensus algorithms, anti-poisoning policies, and audit ledger chaining.

---

### Frontend & Presentation Tier

#### Domain Ownership
* Entire presentation tier: citizen-facing ScamShield client application, bank switch operations command console, and mobile phone simulator.

#### Technical Scope
* UI/UX architecture, component hierarchy, design systems, and styling methodology (Tailwind CSS, CSS Modules).
* Client-side state management, responsive layouts, theme styling (Dark/Light mode), and viewport coordinators.
* Data visualization and animation tooling (Recharts, Lucide, Framer Motion) for rendering SHAP attributions, live transaction streams, and threat radars.
* Awareness micro-lesson interactive flows and multilingual interface components (English, Hindi, Hinglish).

#### Key Deliverables (Route Architecture)
1. **Landing Page (`frontend/app/page.tsx`)**:
   - Official product introduction, architectural overview, and direct launch buttons for all applications.
2. **Interloc Consumer App (`frontend/app/app/page.tsx`)**:
   - Mobile-first interface targeted for native Android embedding and mobile browsers.
   - Text & URL scanner with quick-paste and sample scam scenarios.
   - Tri-color risk cards (Safe / Suspicious / Dangerous) with plain-language advice.
   - 15-second awareness micro-lessons and community threat reporting/search.
3. **UPI Payment Request Simulator (`frontend/app/simulator/page.tsx`)**:
   - Interactive checkout screen with scenario presets and custom parameter sliders (Amount, New Payee, Time, Velocity).
4. **Master Dual-Phone Showcase (`frontend/app/demo/page.tsx`)**:
   - Twin-phone presentation view rendering `/app` and `/simulator` side-by-side with real-time `BroadcastChannel` synchronization.
5. **Bank Switch Operations Console (`frontend/app/console/page.tsx`)**:
   - Real-time in-flight transaction monitoring stream with latency telemetry gauges.
   - TreeSHAP waterfall feature attribution visualizer for bank risk officers.
   - Mule-chain graph visualizer showing multi-hop fund movement and recoverability estimates.
6. **Model Benchmarks Dashboard (`frontend/app/metrics/page.tsx`)**:
   - Precision, Recall, F1 scores, Confusion Matrix, and latency distribution charts for evaluation audits.

#### Inter-Domain Contracts
* Consumes **Backend** REST schemas and SSE streams cleanly via typed API contracts.
* Renders **ML** confidence scores, detected tactics, and extracted entities into digestible, human-readable explanations.
* Implements **Security** user guidance rules and community reporting forms.

---

### Machine Learning & Analytics

#### Domain Ownership
* Data science pipelines, NLP scam message classification, phishing URL feature extraction, model training, and performance evaluation.

#### Technical Scope
* ML model architectures (TF-IDF + Calibrated Linear Classifiers, LightGBM, DistilRoBERTa, IndicBERT) balancing inference latency (< 25ms) against predictive accuracy.
* Text tokenization, preprocessing pipelines, homoglyph normalization, and Hinglish semantic mapping.
* Hyperparameter tuning, loss functions, calibration strategies, and train/test data splitting protocols.
* Evaluation methodologies establishing benchmarks for Precision, Recall, F1-Score, and False Positive constraints on legitimate bank notifications.

#### Key Deliverables
1. **NLP Scam Message Classifier (`ml/` & `backend/app/engines/`)**:
   - Robust classifier trained on financial fraud datasets (KYC expiration, electricity cutoffs, lottery traps, collect traps).
   - Exported lightweight inference bundle (Joblib / ONNX) optimized for CPU runtime execution.
2. **Phishing & Lookalike URL Inspector**:
   - Levenshtein distance matching against top 50 trusted financial institutions and payment gateways.
   - Heuristic extraction for domain registration age, TLD risk tiers, and redirect unmasking.
3. **Model Evaluation & Metric Reports (`ml/notebooks/`)**:
   - Quantitative evaluation report documenting Precision, Recall, F1-Score, and Confusion Matrix across held-out test splits.

#### Inter-Domain Contracts
* Delivers serialized, optimized model bundles to **Backend** with unambiguous input/output tensor specifications.
* Ingests **Security** adversarial edge cases to iteratively harden model weights against evasion tactics.
* Provides **Frontend** with raw confidence scores, tactical tags, and entity breakdowns for explanation cards.

---

## 3. Engineering Roadmap & Milestones

```mermaid
gantt
    title Interloc Engineering Roadmap
    dateFormat YYYY-MM-DD
    section Phase 1: Architecture & Contracts
    Lock API & Data Contracts               :done, p1_1, 2026-09-20, 2026-09-22
    Define Domain Ownership & Boundaries    :done, p1_2, 2026-09-22, 2026-09-24
    Publish ID & Offline Caching Spec      :done, p1_3, 2026-09-24, 2026-09-26

    section Phase 2: Engine & Core Modeling
    Train & Calibrate NLP Classifier (ML)   :active, p2_1, 2026-09-26, 2026-09-30
    Build URL Inspector & Levenshtein (ML)  :active, p2_2, 2026-09-27, 2026-10-01
    Build FastAPI Gateway & Risk Fusion     :active, p2_3, 2026-09-26, 2026-10-02
    Community Threat Registry Endpoints     :p2_4, 2026-09-29, 2026-10-03

    section Phase 3: Client & Presentation
    ScamShield Consumer Client UI           :active, p3_1, 2026-09-26, 2026-10-03
    Bank Switch Operations Console          :p3_2, 2026-09-30, 2026-10-05
    Android Kotlin Wrapper & Share-Sheet    :p3_3, 2026-09-28, 2026-10-04

    section Phase 4: Adversarial Hardening
    Red-Team Obfuscation Suite              :p4_1, 2026-10-02, 2026-10-07
    Latency Benchmarking & SLA Audit        :p4_2, 2026-10-05, 2026-10-08
    Model Evaluation Metrics Report         :p4_3, 2026-10-04, 2026-10-08
```
