# Interloc: Architecture, Roles, and Engineering Specifications

## 1. System Overview

Project: Interloc
Author: Animesh (animeshadk10-ops)
Repository: https://github.com/animeshadk10-ops/interloc
Theme: FinTech Security & Fraud Prevention

Interloc is an end-to-end FinTech fraud defense ecosystem that bridges two critical layers:
1. Client-Side Consumer Shield: Intercepts scam messages (SMS/WhatsApp), phishing links, and deceptive payment collect requests before the user acts, explaining threats in plain language.
2. Switch-Side Interceptor: Evaluates in-flight digital payment transactions within a sub-50ms SLA, computing multi-signal risk scores, tracing mule chains, and executing automated soft holds and account liens.

```mermaid
flowchart TB
    subgraph ClientPillar ["1. Client Pillar (Android & Web)"]
        C1["ScamShield Consumer App<br/>(SMS/WhatsApp Scan & URL Check)"]
        C2["Android Native Wrapper<br/>(Share-Sheet & upi:// Deep Link)"]
        C3["Publish ID Asset Sync<br/>(Offline Cold Launch <100ms)"]
    end

    subgraph CorePillar ["2. Core Intelligence Pillar (FastAPI <45ms)"]
        E1["NLP Scam Classifier & URL Engine"]
        E2["Multi-Modal Risk Fusion Matrix"]
        E3["Community Threat Registry"]
        E4["SHA-256 Tamper-Evident Ledger"]
    end

    subgraph BankPillar ["3. Bank Switch Pillar (Operations Console)"]
        B1["In-Flight Transaction Interception"]
        B2["TreeSHAP Waterfall Feature Attribution"]
        B3["Time-Decayed Mule Graph Tracer"]
        B4["Automated Bank Lien Dispatch"]
    end

    ClientPillar -->|"REST / JSON"| CorePillar
    CorePillar <-->|"Live Feeds & Alerts"| BankPillar
```

---

## 2. Architecture Domain Breakdown

### Security & Threat Intelligence
* **Domain Scope**: Threat modeling, security posture, fraud taxonomy, adversarial evaluation suite, and threat registry governance.
* **Key Responsibilities**:
  - Establish the project's security acceptance criteria and risk taxonomy.
  - Author authentic fraud scenarios (utility disconnections, KYC panics, lottery collect traps).
  - Maintain the Adversarial Red-Team suite (`redteam/`), selecting attack evasion vectors (obfuscation, homoglyphs, smurfing).
  - Define anti-poisoning policies and consensus rules for threat submissions.

### Backend, Risk Engine & Android Integration
* **Domain Scope**: Platform architecture, core FastAPI gateway, native Android Kotlin wrapper, API contracts, risk fusion engine, and infrastructure orchestration.
* **Key Responsibilities**:
  - Design backend architecture, concurrency models (async Uvicorn), and service conventions.
  - Maintain the native Android Kotlin wrapper (`android/`), intent filters (`Intent.ACTION_SEND` and `upi://pay`), and the JavaScript bridge (`InterlocBridge`).
  - Manage the Publish ID offline caching lifecycle (`WebViewAssetLoader`) guaranteeing zero client-side secret exposure.
  - Handle DevOps, containerization (Docker, docker-compose), deployment topology, and sub-50ms latency SLAs.

### Frontend & Interactive Console
* **Domain Scope**: Client-Side ScamShield application, Bank Operations Command Console, and Mobile Phone Simulator.
* **Key Responsibilities**:
  - Design UI/UX, component hierarchy, design systems, and styling methodology (Tailwind CSS, CSS Modules).
  - Manage frontend state, responsive viewport handling, and theme styling (Dark/Light mode).
  - Render transaction flows, SHAP watermarks, and threat radars using Recharts, Lucide, and Framer Motion.
  - Maintain interactive awareness micro-lessons and multilingual interface components.

### Machine Learning & NLP Analytics
* **Domain Scope**: Data science pipelines, NLP scam message classification, phishing URL analytics, model training, and performance evaluation.
* **Key Responsibilities**:
  - Select and tune model architectures balancing inference latency (< 25ms) against predictive accuracy.
  - Maintain text tokenization, preprocessing pipelines, homoglyph normalization, and Hinglish semantic mapping.
  - Tune hyperparameters, loss functions, calibration strategies, and train/test data splitting protocols.
  - Execute quantitative evaluation methodologies, establishing benchmarks for Precision, Recall, and F1-Score.

---

## 3. Engineering Milestones

1. **Phase 1: Architecture, Interfaces & Domain Contracts**
   - Establish clean repository structure with .gitkeep placeholders.
   - Define exact API contracts and Android specifications.
   - Lock in client-server boundary: zero client-side secrets, offline UI caching via Publish ID.

2. **Phase 2: Core Engines & Modeling**
   - Train and calibrate NLP classification pipeline and Levenshtein URL inspector.
   - Implement asynchronous FastAPI route handlers and risk fusion matrix.
   - Build Community Threat Registry database and consensus logic.

3. **Phase 3: Client Experience & Bank Switch Console**
   - Develop consumer ScamShield interface and Bank Operations Console.
   - Implement native Android Kotlin wrapper with Share-Sheet and deep-link hooks.
   - Integrate awareness micro-lessons and multilingual guidance cards.

4. **Phase 4: Adversarial Hardening & Quantitative Evaluation**
   - Execute red-team evasion test suite and benchmark detection rates.
   - Validate sub-50ms end-to-end latency SLAs.
   - Generate model evaluation metrics report covering Precision, Recall, and F1.
