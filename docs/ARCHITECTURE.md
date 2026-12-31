# Interloc System Architecture

## 1. High-Level Architectural Vision

Interloc operates as an **in-flight transaction interception middleware** integrated directly into a core banking UPI switch (or National Payments Corporation of India - NPCI member gateway). 

In payment ecosystems, once an Authorised Push Payment (APP) transaction settles, irrevocable liquidity transfer occurs across the immediate payment service (IMPS/UPI). Traditional Fraud Risk Management (FRM) systems run batch analytics post-settlement or asynchronous alerts that fire after several minutes. By that time, money has been layered through multiple mule accounts and cashed out at ATMs or converted into crypto-assets.

Interloc solves this by embedding an asynchronous, sub-50 millisecond decision pipeline directly into the payment authorization loop.

```mermaid
graph TB
    subgraph Switch ["Core Banking UPI Switch"]
        SW_IN["Inbound Transaction Payload"] --> INT["Interloc Interceptor Hook"]
        INT -->|"Async Non-blocking Check"| ENGINE["Interloc Core Middleware"]
        ENGINE -->|"Decision in under 45ms"| INT
        INT -->|"APPROVE"| SW_SETTLE["Execute Settlement API"]
        INT -->|"HOLD"| SW_HOLD["Enforce 15-Min Cooling Period"]
        INT -->|"BLOCK"| SW_REJECT["Reject & Lock Beneficiary VPA"]
    end

    subgraph InterlocCore ["Interloc Core Pipeline"]
        ENGINE --> TE["Telemetry Ingestion & DPDP Sanitizer"]
        TE --> DUAL["Dual-Stream Signal Evaluator"]
        DUAL --> COERCE["Sender Coercion Engine"]
        DUAL --> MULE["Payee Mule Network Engine"]
        COERCE --> FUSE["SHAP Attribution Score Fusion"]
        MULE --> FUSE
        MULE --> GRAPH["Time-Decayed Mule Chain Tracer"]
        FUSE --> DECIDE["Expected Financial Cost Decision Engine"]
        GRAPH --> DECIDE
        DECIDE --> LEDGER["Cryptographic Hash-Chained Audit Store"]
        DECIDE --> BEACON["Automated I4C / 1930 Lien Beacon"]
    end
```

---

## 2. Dual-Sided Architecture & Client-Server Security Boundary

Interloc links consumer mobile protection with banking switch defense through a strict security boundary:

```mermaid
flowchart TB
    subgraph ClientTier ["1. Client Tier (Android Kotlin / Web)"]
        C1["UI Shell & Static Assets<br/>(Cached locally via Publish ID)"]
        C2["Android Share-Sheet Ingestion<br/>(Intent.ACTION_SEND for text/plain)"]
        C3["UPI Deep Link Interceptor<br/>(Captures upi://pay before apps launch)"]
        C4["100% Offline Availability<br/>(Layouts, History & Micro-Lessons)"]
    end

    subgraph CoreTier ["2. Core Server Tier (FastAPI Intelligence Gateway)"]
        S1["Volatile NLP Message Classifier<br/>(TF-IDF / LightGBM)"]
        S2["URL Phishing & Typosquatting Engine<br/>(Levenshtein Distance & WHOIS)"]
        S3["Multi-Modal Risk Fusion Matrix<br/>(Computes Safe / Suspicious / Dangerous)"]
        S4["Community Threat Registry<br/>(SQLite / In-Memory Cache)"]
        S5["SHA-256 Tamper-Evident Audit Ledger<br/>(DPDP Act Salted Hashes)"]
    end

    subgraph SwitchTier ["3. Switch Tier (Bank Operations Console)"]
        B1["Sub-50ms In-Flight Interception<br/>(Approve / 15-Min Cooling / Block)"]
        B2["TreeSHAP Waterfall Feature Attribution<br/>(Explainable AI for Risk Officers)"]
        B3["Time-Decayed Mule-Chain Graph Tracer<br/>(Multi-Hop Recoverability Physics)"]
        B4["Automated Inter-Bank Lien Dispatch<br/>(I4C Citizen Portal Beacon)"]
    end

    ClientTier -->|"HTTPS TLS 1.3 / REST (<45ms)"| CoreTier
    CoreTier <-->|"WebSocket / Automated Lien Alerts"| SwitchTier
```

---

## 3. Latency Budget & Asynchronous Pipeline

UPI payment authorization has strict Service Level Agreements (SLAs), generally requiring the entire transaction lifecycle to complete within **1000ms** end-to-end, with the fraud inspection window capped at **< 100ms** to avoid timeout drops.

### Latency Budget Breakdown (Target: < 45ms)
* **Ingestion & DPDP Masking**: $3\text{ ms}$ (Payload parsing, VPA/phone hashing)
* **Coercion Signal Extraction**: $8\text{ ms}$ (In-memory rule & behavioral feature computation)
* **Payee Network & Graph Traversal**: $15\text{ ms}$ (Graph index lookup, hop distance calculation)
* **SHAP Score Fusion**: $7\text{ ms}$ (Fast tree-based inference & linear attribution)
* **Expected Cost Decision Matrix**: $4\text{ ms}$ (Closed-form RBI liability evaluation)
* **Audit Chaining & Dispatch**: $3\text{ ms}$ (SHA-256 state update)
* **Total Execution Time**: $\mathbf{\approx 40\text{ ms}}$ ($\le 50\text{ms}$ hard SLA budget)

```mermaid
gantt
    title Interloc Sub-50ms Processing Budget
    dateFormat X
    axisFormat %s ms
    section Ingestion
    DPDP Sanitization & Parsing :0, 3
    section Signal Evaluation
    Coercion Vector Evaluation :3, 11
    Payee Graph Hop Lookup     :3, 18
    section Decision Logic
    SHAP Fusion Inference      :18, 25
    Expected Cost Calculation  :25, 29
    section Persistence
    SHA-256 Hash Chain Append  :29, 32
    Response Serialization     :32, 35
```

---

## 3. Core Subsystems

### 3.1. Telemetry Ingestion & DPDP Sanitizer
* Ingests incoming UPI authorization payloads containing transaction details, device context, and user state.
* Implements a **Data Minimization Gateway** complying with Section 6 of India's **Digital Personal Data Protection (DPDP) Act 2023**:
  - Raw phone numbers and account numbers are immediately salted and hashed with SHA-256.
  - Telemetry features (e.g., active call status) are converted to normalized categorical flags without logging call metadata or content.

### 3.2. Dual-Stream Behavioral Evaluation Engine
Traditional systems lump all signals into one vector, losing the distinction between **victim vulnerability** and **attacker infrastructure**. Interloc separates them into two parallel streams:
1. **Stream 1: Victim Coercion Stream**
   - Active call state duration (e.g. user on call for >15 mins while authorizing).
   - Foreground accessibility / remote desktop utilities (e.g., screen share tools).
   - Abnormal typing velocity, hesitation jitter, and out-of-character transaction timing.
   - Micro-structuring below standard alerts (e.g., multiple transfers just under ₹10,000).
2. **Stream 2: Payee Mule Network Stream**
   - Beneficiary VPA age (e.g., created < 72 hours ago).
   - In-degree velocity spikes (e.g., 20 distinct incoming transfers in 2 hours).
   - High-risk registry flags (simulated DoT Chakshu / I4C national cybercrime registry tiers).

### 3.3. Defendable SHAP Score Fusion Engine
* Fuses the disparate signals into a unified fraud probability score $P(\text{Fraud}) \in [0, 1]$.
* Utilizes an additive attribution model where the output score equals a baseline expectation plus individual signal contributions:
  $$P(\text{Fraud}) = \sigma \left( \phi_0 + \sum_{i=1}^{M} \phi_i \right)$$
* Each signal $\phi_i$ has an auditable, quantifiable impact, satisfying regulatory demands for non-arbitrary scoring.

### 3.4. Dynamic Mule-Chain Graph Tracer
* Maintains a real-time directed transaction graph $G = (V, E)$, tracking money flows between senders, receivers, and onward intermediaries.
* Calculates **hop distance** to identified mule clusters and models **time-decay recoverability** based on real empirical benchmarks.
* Implements community detection (Louvain modularity) to flag coordinated smurfing syndicates.

### 3.5. Expected Cost Decision Engine (RBI Mandate)
* Instead of comparing $P(\text{Fraud})$ to an arbitrary static threshold (e.g., $0.7$), the engine computes the expected financial cost in Indian Rupees ($\text{INR}$).
* Incorporates the **RBI Digital Fraud Liability Compensation Framework** (payouts capped at 85% up to ₹25,000 for transactions $\le ₹50,000$, with a 65/35 RBI/Bank split).
* Compares Expected Regulatory Liability against Customer Friction Churn Cost to choose the mathematically optimal action:
  - **APPROVE**: Low expected fraud loss.
  - **SOFT HOLD (15-Min Cooling)**: Coercion suspected; triggers step-up verification and cooling-off period.
  - **BLOCK & CASCADE FREEZE**: High fraud certainty; halts transaction and locks downstream mule accounts.

### 3.6. Cryptographic Hash-Chained Audit Ledger
* Every decision generates an immutable audit record:
  $$\text{Record}_n = \{\text{ID}, \text{Timestamp}, \text{PayloadHash}, \text{Signals}, P(\text{Fraud}), \text{Action}, \text{PrevHash}\}$$
  $$\text{CurrentHash}_n = \text{SHA-256}(\text{Record}_n)$$
* Ensures complete non-repudiation and tamper detection for internal audit and RBI supervisory inspection.

### 3.7. Automated I4C / 1930 Citizen Portal Lien Dispatcher
* Generates an automated inter-bank lien beacon to notify the receiving bank and the Ministry of Home Affairs I4C portal to freeze downstream beneficiary accounts before physical ATM cash withdrawals can occur.

---

## 4. State Machine: Step-Up Friction & Active Hold Protocol

```mermaid
stateDiagram-v2
    [*] --> InflightEvaluation
    InflightEvaluation --> Approved: Expected Cost below Hold Threshold
    InflightEvaluation --> SoftHold: Expected Cost between Hold and Block Thresholds
    InflightEvaluation --> HardBlocked: Expected Cost exceeds Block Threshold

    state SoftHold {
        [*] --> CoolingTimerActive: Start 15-Minute Hold
        CoolingTimerActive --> StepUpRequested: Prompt Out-of-Band Auth
        
        StepUpRequested --> ReauthPassed: User Confirms Without Call
        StepUpRequested --> ReauthFailed: User Cancels or Invalid Auth
        StepUpRequested --> EscalatedToReview: Repeat Retries / Urgent Spam Detected
        StepUpRequested --> TimeoutAutoBlock: 15-Min Timeout with No Response
    }

    Approved --> Settled: Funds Dispatched
    ReauthPassed --> Settled: Funds Released
    ReauthFailed --> Cancelled: Reversal Executed
    EscalatedToReview --> ManualAnalystQueue: Bank Ops Review
    TimeoutAutoBlock --> HardBlocked: Funds Safely Retained
    HardBlocked --> LienBeaconDispatched: Notify I4C & Downstream Mules
```

---

## 5. Production Runtime & Infrastructure Architecture

Interloc is structured as a decoupled, high-performance containerized system:

```mermaid
flowchart TB
    subgraph IngressLayer ["Ingress & Distribution"]
        ING["Reverse Proxy & Gateway (TLS 1.3 Termination, CORS, Rate Limiting)"]
        CDN["Static Asset CDN (Publish ID Frontend Bundle Manifests)"]
    end

    subgraph ServiceLayer ["Application Services"]
        API["FastAPI Core Intelligence Service (Uvicorn ASGI Workers)"]
        WEB["Next.js Web Service (Consumer Interface & Bank Console)"]
        APK["Native Android Application (Kotlin Runtime & WebView Shell)"]
    end

    subgraph StorageLayer ["Persistence & Caching"]
        DB[("Relational Database (PostgreSQL / SQLite WAL Engine)")]
        CACHE[("In-Memory Cache (Redis Key-Value & Velocity Counters)")]
        LEDGER[("Append-Only Cryptographic Audit Ledger")]
    end

    ING --> API
    ING --> WEB
    CDN --> APK
    APK -->|"REST / JSON"| ING
    API --> DB
    API --> CACHE
    API --> LEDGER
```

### 5.1. Service Architecture & Runtime Guarantees
1. **FastAPI Intelligence Gateway (`backend/app/`)**:
   - Stateless, asynchronous application running under Uvicorn with multi-worker process management.
   - Machine Learning models (NLP classifier, TreeSHAP explainer, Levenshtein engine) loaded directly into process memory for sub-45ms execution.
2. **Next.js Web Platform (`frontend/`)**:
   - Serves both the citizen-facing ScamShield web experience and the bank switch command console.
   - Communicates with the backend via typed REST contracts and Server-Sent Events (SSE).
3. **Native Android Application (`android/`)**:
   - Native Kotlin wrapper intercepting system-level intents (`Intent.ACTION_SEND` and `upi://pay`).
   - Loads cached UI assets locally via `WebViewAssetLoader` for instant offline startup.
4. **Data & Cache Layer**:
   - Relational persistence for community scam submissions, transaction audit records, and user reports.
   - Redis in-memory store for instant VPA blacklist lookups and sub-millisecond velocity rate checks.
5. **Observability & Health Probes**:
   - `/healthz`: Liveness and readiness probes for automated container orchestrators.
   - `/metrics`: Prometheus-compatible latency histograms, error rates, and classification throughput.

### 5.2. Frontend Route Architecture & Presentation Topology

The Next.js web application (`frontend/`) is partitioned into six modular routes serving three operational tiers: public onboarding, consumer defense, and enterprise switch operations.

| Route | View Name | Architectural Role | Packaging & Deployment Target |
|:---|:---|:---|:---|
| `/` | Landing Page | Official ecosystem landing page, system overview, architecture highlights, and module launchpad. | Web Browser (Edge Hosting) |
| `/app` | Interloc Consumer App | Mobile-first consumer defense shell: SMS/WhatsApp text scanner, lookalike URL inspector, community threat DB lookup, and awareness micro-lessons. | Embedded into Native Android APK via `com.eclipse.interloc` & Mobile Web |
| `/simulator` | Payment Request Simulator | Interactive UPI checkout sandbox: evaluates transaction vectors (amount, new payee, late-night timing, and frequency pattern). | Web Browser / Evaluation Sandbox |
| `/demo` | Master Dual-Phone Showcase | Presentation showcase rendering two synchronized smartphone frames side-by-side (`/app` on Left + `/simulator` on Right) linked via `BroadcastChannel`. | Desktop Presentation Screen |
| `/console` | Bank Switch Console | Enterprise back-office console: sub-45ms live transaction intercept stream, TreeSHAP waterfall attribution, and interactive Mule Chain Graph. | Bank Operations & Compliance Officers |
| `/metrics` | Model Benchmarks | Evaluation report: Precision, Recall, F1 scores, Confusion Matrix, and ROC curves across test datasets. | Auditing & Technical Evaluation |

#### Dual-Phone Synchronization Protocol (`/demo`)
In the `/demo` showcase view, the left mobile shell (`/app`) and the right mobile shell (`/simulator`) communicate client-side through the browser's `BroadcastChannel` API without requiring server round-trips:

```mermaid
sequenceDiagram
    autonumber
    participant Left as Left Frame: /app (Interloc Shell)
    participant Bus as Browser BroadcastChannel ('interloc_demo_bus')
    participant Right as Right Frame: /simulator (UPI Sandbox)

    Left->>Bus: postMessage({ type: 'POPULATE_PAYMENT', vpa: 'discom-pay@okaxis', amount: 14500 })
    Bus->>Right: onmessage -> Updates Payee VPA, Amount, and New Payee toggle in real time
    Right->>Right: User adjusts sliders (Amount, Time: 02:45 AM, Frequency: 3rd attempt)
    Right->>Bus: postMessage({ type: 'TRANSACTION_EVALUATED', riskScore: 92, status: 'DANGEROUS' })
    Bus->>Left: onmessage -> Triggers real-time security warning drawer and awareness micro-lesson
```

#### Native Android Packaging Boundary
The native Android wrapper (`android/app`) targets the `/app` route exclusively:
- The Android `WebView` initializes with the `/app` endpoint (or its offline static bundle via `PublishIdManager`).
- All simulator (`/simulator`), presentation (`/demo`), and bank switch (`/console`) components are cleanly omitted from the Android APK bundle, maintaining a lightweight native footprint.
- Native intents (`Intent.ACTION_SEND` and `upi://pay`) interface with `/app` through the `InterlocBridge` JavaScript interface.

---

## 6. Implementation Module Reference Matrix

The architecture defined across this specification is implemented in the `backend/` directory:

| Subsystem / Architectural Component | Implementation File | Corresponding Design Document |
|---|---|---|
| Ingestion Gateway & App Server | `backend/app/main.py` | [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) (Section 1) |
| Configuration & Redis Fallback | `backend/app/config.py` | [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) (Section 2) |
| DPDP Act 2023 Salted PII Sanitizer | `backend/app/services/sanitizer.py` | [docs/COMPLIANCE_AND_PRIVACY.md](docs/COMPLIANCE_AND_PRIVACY.md) (Section 3) |
| Behavioral Coercion Evaluator | `backend/app/engines/coercion.py` | [docs/TELEMETRY_ACQUISITION_AND_EDGE_CASES.md](docs/TELEMETRY_ACQUISITION_AND_EDGE_CASES.md) |
| ML Model Bridge & SHAP Attribution | `backend/app/engines/ml_adapter.py` | [docs/API_AND_INTEGRATION_CONTRACT.md](docs/API_AND_INTEGRATION_CONTRACT.md) (Section 5) |
| RBI Liability & Pareto Cost Engine | `backend/app/engines/decision.py` | [docs/DECISION_ENGINE_AND_MATHEMATICS.md](docs/DECISION_ENGINE_AND_MATHEMATICS.md) |
| Dynamic Mule Multigraph & Kill-Switch | `backend/app/engines/graph.py` | [docs/MULE_CHAIN_GRAPH_MODEL.md](docs/MULE_CHAIN_GRAPH_MODEL.md) |
| Cryptographic Hash-Chained Audit Store | `backend/app/engines/audit.py` | [docs/COMPLIANCE_AND_PRIVACY.md](docs/COMPLIANCE_AND_PRIVACY.md) (Section 4) |
| Server-Sent Events (SSE) Live Feed | `backend/app/services/stream.py` | [docs/API_AND_INTEGRATION_CONTRACT.md](docs/API_AND_INTEGRATION_CONTRACT.md) (Section 2) |
| I4C Form 1930 & Chakshu Mock Adapters | `backend/app/services/external_mocks.py` | [docs/DATA_FLOW.md](docs/DATA_FLOW.md) (Section 2.3) |
| Core Interceptor Route (`/intercept`) | `backend/app/routes/intercept.py` | [docs/API_AND_INTEGRATION_CONTRACT.md](docs/API_AND_INTEGRATION_CONTRACT.md) (Section 3) |
| Test Suite & SLA Benchmarks | `backend/tests/test_backend.py` | [docs/SCENARIOS_AND_REDTEAM.md](docs/SCENARIOS_AND_REDTEAM.md) |

