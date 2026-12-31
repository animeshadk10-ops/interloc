# Interloc Data Flow & End-to-End Pipelines

Project: Interloc
Author: Animesh (animeshadk10-ops)
Repository: https://github.com/animeshadk10-ops/interloc

---

## 1. System Overview

Interloc orchestrates data flows across two distinct operational pipelines:
1. **Client-Side Consumer Defense Pipeline**: Ingests unstructured communication (SMS, WhatsApp, URLs) via the Android Share-Sheet and deep links, processes text and domain heuristics, and returns plain-language risk advice.
2. **Switch-Side In-Flight Interception Pipeline**: Evaluates structured payment payloads and transient device telemetry directly within the banking switch before transaction settlement.
3. **Synchronized Feedback Loop**: Crowdsourced threat reports submitted by mobile users immediately update the central threat registry, informing automated transaction blocks at the bank switch.

---

## 2. Client-Side Consumer Defense Pipeline

The following sequence details how a citizen is protected when sharing an incoming message or tapping a suspicious payment link.

```mermaid
sequenceDiagram
    autonumber
    actor User as Citizen / Mobile User
    participant MsgApp as Messaging App (WhatsApp / SMS)
    participant AndroidApp as Interloc Android App (Kotlin)
    participant Gateway as FastAPI Intelligence Gateway
    participant NLPEngine as NLP & URL Analyzer
    participant Registry as Community Threat DB

    User->>MsgApp: Receives suspicious message with payment link
    User->>MsgApp: Highlights text & taps "Share"
    MsgApp->>AndroidApp: Dispatches Intent.ACTION_SEND (text/plain)
    
    Note over AndroidApp: ShareReceiverActivity launches floating overlay
    
    AndroidApp->>Gateway: POST /api/v1/scan/message (Content & Extracted URL)
    
    par In-Memory Analysis
        Gateway->>NLPEngine: Classify text urgency & impersonation
        Gateway->>NLPEngine: Compute Levenshtein distance on URL domain
        Gateway->>Registry: Check sender phone / VPA in threat DB
    end
    
    NLPEngine-->>Gateway: Risk Level: DANGEROUS (Score: 0.96)
    Registry-->>Gateway: Threat hit: 4 prior community reports
    
    Gateway-->>AndroidApp: Returns JSON (Risk: DANGEROUS, Plain Guidance, Micro-Lesson)
    
    AndroidApp-->>User: Displays native ScamBottomSheetDialog over WhatsApp
    Note over User, AndroidApp: Plain Hindi / English Warning + [Report Scam] action
```

---

## 3. Switch-Side In-Flight Interception Pipeline

The following sequence details how payment requests passing through the payment switch are evaluated before settlement.

```mermaid
sequenceDiagram
    autonumber
    actor Payer as Payer / Victim
    participant Switch as Core Banking UPI Switch
    participant Interloc as Interloc Gateway (< 45ms)
    participant CoercionEngine as Behavioral Telemetry Engine
    participant GraphEngine as Mule Graph & Recoverability Engine
    participant CostEngine as RBI Liability & Cost Optimizer
    participant Ledger as SHA-256 Hash-Chained Ledger
    participant Registry as Community Threat DB

    Payer->>Switch: Initiates UPI Payment (e.g. 38,000 INR to new VPA)
    Switch->>Interloc: Inbound In-Flight Payload & Transient Telemetry (< 3ms)
    
    par Concurrent Multi-Signal Extraction
        Interloc->>CoercionEngine: Evaluate call status, screen share, typing jitter
        Interloc->>Registry: Check payee VPA against community reports
        Interloc->>GraphEngine: Query mule hop distance & recoverability R(t)
    end
    
    CoercionEngine-->>Interloc: P(Coercion) = 0.88, SHAP contributions
    Registry-->>Interloc: Payee flag count = 6
    GraphEngine-->>Interloc: Predicted hop depth = 3, Recoverability = 28%
    
    Interloc->>CostEngine: Evaluate Bank Liability vs Customer Friction
    CostEngine-->>Interloc: Optimal Decision: SOFT_HOLD (15-Min Cooling)
    
    Interloc->>Ledger: Append Record with SHA-256 PrevHash Link
    
    alt Decision is APPROVE
        Interloc-->>Switch: Verdict: APPROVE (Immediate Settlement)
        Switch-->>Payer: Transaction Successful
    else Decision is SOFT_HOLD
        Interloc-->>Switch: Verdict: SOFT_HOLD
        Switch-->>Payer: Display 15-Minute Cognitive Cooling Screen
    else Decision is BLOCK
        Interloc-->>Switch: Verdict: BLOCK & FREEZE
        Switch-->>Payer: Transaction Halted (Fraud Prevention)
    end
```

---

## 4. Offline UI Synchronization Pipeline (Publish ID)

```mermaid
sequenceDiagram
    autonumber
    participant Android as Android PublishIdManager
    participant Disk as Local Internal Storage
    participant CDN as Production CDN / FastAPI

    Android->>Disk: Cold Boot: Load active UI bundle via WebViewAssetLoader
    Note over Android, Disk: App launches 100% offline in < 100ms
    
    Android->>CDN: Background Check: GET /api/v1/client/manifest
    
    alt Remote publish_id == Local publish_id
        Note over Android: Bundle is up to date; no download needed
    else Remote publish_id is Newer
        Android->>CDN: Download update bundle archive (.zip)
        Android->>Android: Verify SHA-256 checksum
        Android->>Disk: Extract to context.filesDir/www/active_bundle/
        Android->>Disk: Update SharedPreferences with new publish_id
        Note over Android: New UI activates on next app launch
    end
```

---

## 5. Community-to-Switch Feedback Data Flow

1. **User Action**: Citizen flags a fraudulent collect request VPA (`fraudster@ybl`) via the Android app.
2. **Registry Ingestion**: `POST /api/v1/community/report` validates client signature, checks IP rate limits, and increments report count.
3. **Consensus Trigger**: When report count reaches consensus threshold ($N \ge 3$), the status shifts from `PENDING_REVIEW` to `VERIFIED_THREAT`.
4. **Switch Interception Elevation**:
   - The VPA is cached in Redis with high risk tier.
   - Any in-flight payment directed to `fraudster@ybl` instantly receives a `+0.45` risk attribution boost, converting what would have been an approval into an immediate **Block** or **Soft Hold**.
