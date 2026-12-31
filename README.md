# INTERLOC
### Real-Time Consumer ScamShield & In-Flight Digital Payment Fraud Defense
**Dual-Sided FinTech Protection: Native Android Scam Interceptor & Payment Switch Defense Middleware**

**Author: Animesh ([animeshadk10-ops](https://github.com/animeshadk10-ops))**  
**Repository**: [https://github.com/animeshadk10-ops/interloc](https://github.com/animeshadk10-ops/interloc)

[![Decision Latency](https://img.shields.io/badge/Decision_Latency-%3C45ms-blueviolet.svg)](#latency-and-performance)
[![Audit Ledger](https://img.shields.io/badge/Audit_Ledger-SHA--256_Hash_Chained-orange.svg)](#audit-trail)
[![License](https://img.shields.io/badge/License-Source_Available_All_Rights_Reserved-red.svg)](LICENSE)

---

## Architecture & Domain Ownership

| Component | Focus Area | Technical Scope |
| :--- | :--- | :--- |
| **Security & Red-Team** | Threat Modeling & Governance | Threat Modeling, Security Architecture, Adversarial Red-Teaming, Community Registry Governance |
| **Backend & Android** | Core API & Native Client | System Architecture, FastAPI Backend, Android Native Integration (Kotlin), DevOps & Infrastructure |
| **Frontend** | Consumer & Bank UI | Client-Side ScamShield UI, Bank Operations Console, Mobile Phone Simulator, Micro-Lessons |
| **Machine Learning** | Detection & Evaluation | NLP Scam Text Classifier, Precision/Recall/F1 Evaluation, Phishing URL Analytics |

Detailed domain architecture and milestones are documented in [`docs/TEAM_ROLES_AND_ROADMAP.md`](docs/TEAM_ROLES_AND_ROADMAP.md).

---

## Overview

Interloc is a real-time, dual-sided digital payment defense ecosystem designed to prevent social engineering scams, phishing attacks, and coerced push payment fraud before monetary loss occurs.

While traditional banking systems rely on post-settlement batch analytics, modern payment scams (such as electricity bill cutoff alerts, fake KYC expiration notices, lottery prize traps, and fraudulent UPI collect requests) manipulate the user into authorizing the payment directly.

Interloc solves this by providing protection across three coordinated pillars:
1. **Client-Side Android App (Kotlin Wrapper)**: Intercepts suspect SMS and WhatsApp messages via the native Android Share-Sheet, inspects `upi://pay` deep links, evaluates simulated payment requests, translates technical risks into plain language, and enables crowdsourced community scam reporting.
2. **Central Intelligence Engine (FastAPI & ML Core)**: Evaluates message content, validates URL structures, checks domain age and lookalikes, scores transaction behavioral telemetry within a sub-50ms SLA, and synchronizes crowdsourced threat intelligence.
3. **Switch-Side Operations Command Console (Bank Middleware)**: Provides bank risk officers with real-time in-flight transaction monitoring, TreeSHAP feature attributions, time-decay mule-chain tracking, and automated account liens.

---

## System Architecture

```mermaid
flowchart TB
    subgraph ClientPillar ["1. Client Pillar: Native Android App (Kotlin Wrapper)"]
        A["WhatsApp / SMS Text Shared via Android Share-Sheet"] --> C{"Native Android Gateway\n(ShareReceiverActivity)"}
        B["Tapped UPI Payment Link\n(upi://pay)"] --> C
        C -->|"Payload & Telemetry"| D["Client Hybrid Interface\n(ScamShield App)"]
    end

    subgraph CorePillar ["2. Core Pillar: Central Intelligence Engine (FastAPI < 45ms)"]
        D -->|"REST / JSON"| E["Ingestion & Risk Dispatcher"]
        E --> F["NLP Text Classifier\n(TF-IDF / LightGBM)"]
        E --> G["URL Phishing Inspector\n(Levenshtein / WHOIS)"]
        E --> H["Transaction Anomaly Scorer\n(Amount / Velocity / Payee)"]
        R[("Community Threat Registry\n(Crowdsourced DB)")] <-->|"Real-Time Lookups"| E
        F & G & H --> M["Composite Risk Fusion Engine"]
    end

    subgraph PresentationPillar ["3. Presentation & User Action"]
        M -->|"Safe / Suspicious / Dangerous"| N["Plain-Language Advisory Card\n& Educational Micro-Lesson"]
        M -->|"High-Risk Payment Attempt"| O["15-Minute Cooling Soft Hold / Block"]
    end

    subgraph BankPillar ["4. Bank Pillar: Switch Operations Console & Audit Ledger"]
        O --> P["SHA-256 Tamper-Evident Ledger"]
        O --> Q["Mule-Chain Graph Tracer"]
        O --> S["Automated I4C / Bank Lien Beacon"]
    end
```

---

## Core Capabilities & Features

### 1. Scam Message Classifier
- Real-time classification for SMS and WhatsApp messages.
- Detection of high-urgency keywords, fake lottery traps, electricity cutoff threats, and bank impersonation.
- Sub-25ms inference latency on CPU using calibrated models.

### 2. Phishing URL & Domain Inspector
- Levenshtein distance matching against top 50 trusted financial institutions and payment gateways to detect typosquatting (e.g. `sbi-kyc-desk.top` vs `sbi.co.in`).
- Real-time domain registration age verification (flagging domains < 30 days old).
- Redirect unmasking and shortener expansion (`bit.ly`, `tinyurl`).

### 3. Native Android Share-Sheet & Intent Integration
- `ShareReceiverActivity` registers for `Intent.ACTION_SEND` (`text/plain`), allowing one-tap analysis directly from messaging apps.
- `UpiIntentActivity` catches `upi://pay` deep links, unmasking disguised payee VPAs and amounts before third-party UPI apps execute.

### 4. Transaction Behavioral Risk Scoring
- Real-time anomaly scoring evaluating transaction amounts, new payee status, late-night timing, and frequency/velocity spikes.
- TreeSHAP additive feature attribution exposing exact numerical contributions for every signal.

### 5. Plain-Language Guidance & Awareness Micro-Lessons
- Translates technical risk metrics into plain language with tri-color badges: **Safe**, **Suspicious**, or **Dangerous**.
- 15-second interactive educational micro-lessons triggered on scam detection (e.g., explaining why UPI PIN is never required to receive funds).
- Multilingual support for English, Hindi, and Hinglish.

### 6. Crowdsourced Community Threat Registry
- Searchable database of fraudulent phone numbers, UPI IDs, and phishing URLs.
- Verification thresholding and rate-limiting to prevent false reporting.
- Two-way synchronization: citizen submissions trigger preventive holds at the bank switch.

---

## Repository Structure

```text
interloc/
+-- android/                            # Native Android Application (Kotlin)
|   +-- app/
|   |   +-- src/main/java/com/eclipse/interloc/
|   |   |   +-- ui/                     # ShareReceiverActivity, MainActivity
|   |   |   +-- bridge/                 # Android-to-Web JavaScript Interface
|   |   |   +-- network/                # Retrofit API Client
|   |   |   +-- utils/                  # UPI URI Parser
|   |   +-- AndroidManifest.xml         # Intent filters for Share-Sheet and upi://
|   +-- build.gradle.kts
+-- backend/                            # FastAPI Intelligence Engine
|   +-- app/
|   |   +-- engines/                    # NLP classifier, URL checker, decision engine
|   |   +-- routes/                     # /scan, /community, /intercept
|   |   +-- schemas/                    # Pydantic data schemas
|   |   +-- db/                         # Community registry SQLite/PostgreSQL
|   |   +-- main.py                     # FastAPI application entry point
|   +-- tests/                          # Backend test suite
|   +-- requirements.txt
+-- frontend/                           # Next.js Web Platform
|   +-- app/
|   |   +-- page.tsx                    # Landing Page: Ecosystem overview, architecture, launchpad
|   |   +-- app/                        # Interloc Consumer App (Embedded into Android APK)
|   |   +-- simulator/                  # UPI Payment Request Sandbox (Amount, Payee, Time, Velocity)
|   |   +-- demo/                       # Master Dual-Phone Showcase (Synchronized twin-phone view)
|   |   +-- console/                    # Bank Switch Operations Console (Mule graph, SHAP, ledger)
|   |   +-- metrics/                    # Model Evaluation Dashboard (Precision, Recall, F1 curves)
|   +-- components/
|   |   +-- Consumer/                   # Message scanner, URL viewer, micro-lessons, threat registry
|   |   +-- Simulator/                  # Mock UPI checkout, risk parameter sliders, scenario presets
|   |   +-- Showcase/                   # Twin-phone layout coordinator and BroadcastChannel bridge
|   |   +-- Console/                    # Live intercept stream, SHAP waterfall, mule network graph
|   |   +-- Metrics/                    # Confusion matrix, ROC curves, latency distribution
|   +-- lib/                            # API clients, state stores, and bridge utilities
+-- ml/                                 # Machine Learning & Data Science
|   +-- data/                           # Public SMS spam, phishing, and UPI scam datasets
|   +-- notebooks/                      # Exploratory data analysis and training pipelines
|   +-- saved_models/                   # Serialized inference bundles (Joblib / ONNX)
|   +-- evaluation/                     # Precision, Recall, F1 evaluation scripts
+-- redteam/                            # Security Evaluation & Benchmarking
|   +-- attacks/                        # Adversarial generators (obfuscation, Hinglish)
|   +-- benchmarks/                     # Automated detection rate benchmarks
|   +-- main.py                         # Test runner
+-- docs/                               # System Architecture and Technical Contracts
+-- personal_space/                     # Personal Sandbox & Scratch Space
+-- LICENSE                             # Source-Available Proprietary License
+-- ProblemStatement.md                 # System Requirements and Mission
+-- README.md                           # Master Project Documentation
```

---

## Technical Documentation Index

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md): End-to-end multi-tier system architecture and data flows.
- [`docs/API_AND_INTEGRATION_CONTRACT.md`](docs/API_AND_INTEGRATION_CONTRACT.md): REST contracts for scan, community, and intercept endpoints.
- [`docs/KOTLIN_CLIENT_SPECIFICATION.md`](docs/KOTLIN_CLIENT_SPECIFICATION.md): Android wrapper architecture, intent filters, and JS bridge.
- [`docs/SCAM_CLASSIFIER_AND_URL_ANALYZER.md`](docs/SCAM_CLASSIFIER_AND_URL_ANALYZER.md): NLP classifier and domain heuristics specifications.
- [`docs/COMMUNITY_THREAT_REGISTRY.md`](docs/COMMUNITY_THREAT_REGISTRY.md): Crowdsourced threat database schema and consensus rules.
- [`docs/TEAM_ROLES_AND_ROADMAP.md`](docs/TEAM_ROLES_AND_ROADMAP.md): Detailed team role matrix and engineering roadmap.
- [`docs/THREAT_MODEL.md`](docs/THREAT_MODEL.md): STRIDE threat model, trust boundaries, adversary profiles, and open security findings.

---

## License

This software is proprietary and source-available.  
Copyright (c) 2026 Animesh (animeshadk10-ops).  
All rights reserved. See [`LICENSE`](LICENSE) for complete terms.
