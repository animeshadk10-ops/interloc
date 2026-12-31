# Interloc Regulatory Compliance & Privacy Framework

Project: Interloc
Author: Animesh (animeshadk10-ops)
Repository: https://github.com/animeshadk10-ops/interloc

---

## 1. Statutory Alignment Overview

Interloc enforces strict **Privacy by Design** and regulatory compliance across Indian financial standards and data protection legislation:

```mermaid
graph TD
    ROOT["Interloc Regulatory & Privacy Compliance"]
    
    subgraph DPDP ["DPDP Act 2023"]
        D1["Section 6 Data Minimization"]
        D2["Salted SHA-256 PII Hashing"]
        D3["Volatile Text Processing"]
        D4["Explicit User Consent for Reporting"]
    end

    subgraph RBI ["RBI Master Directions"]
        R1["Fraud Risk Management Guidelines"]
        R2["Real-Time Scoring & Cooling Holds"]
        R3["Digital Fraud Compensation Framework"]
    end

    subgraph I4C ["I4C / Cybercrime Coordination"]
        I1["Automated Bank Lien Dispatch"]
        I2["Inter-Bank Mule Freezes"]
        I3["CFMC Threat Coordination"]
    end

    subgraph AUDIT ["Cryptographic Audit"]
        A1["SHA-256 Hash Chain Ledger"]
        A2["Non-Repudiation Ledger"]
        A3["Regulatory Export API"]
    end

    ROOT --> DPDP
    ROOT --> RBI
    ROOT --> I4C
    ROOT --> AUDIT
```

---

## 2. Privacy Architecture by Pillar

Interloc strictly bifurcates its privacy model between the **Consumer Client Tier** and the **Bank Switch Tier**.

### 2.1. Client-Side ScamShield Privacy Architecture

1. **Explicit User-Initiated Analysis**:
   - The Android client never runs persistent background screen scraping or background message snooping.
   - Text is analyzed exclusively when the user takes explicit affirmative action: pasting text into the app or sharing a snippet via the Android Share-Sheet (`Intent.ACTION_SEND`).
2. **Volatile In-Memory Processing**:
   - Message text submitted to `POST /api/v1/scan/message` is evaluated entirely in volatile server memory (RAM).
   - Once classification is complete and the risk explanation is generated, the raw text is immediately discarded and garbage-collected. Zero plaintext messages are written to persistent databases or server log files.
3. **User-Consented Crowdsourced Threat Reporting**:
   - Threat intelligence is only stored when the user explicitly clicks `[Report to Community Registry]`.
   - Before submission, phone numbers and personal identifiers are salted with a system key and hashed.

### 2.2. Switch-Side Payment Switch Privacy Architecture

1. **PII Sanitization & Salted Hashes**:
   - Account numbers, phone numbers, and VPAs passing through the payment switch are salted and hashed before persistence in audit logs:
     $$\text{SaltedHash} = \text{SHA-256}(\text{Identifier} \parallel \text{BankSecretSalt})$$
   - Operators on the fraud operations console view masked identifiers:
     - Phone: `+91 98****3210`
     - VPA: `fa****ces@okaxis`
2. **Zero Content Surveillance**:
   - At the payment switch level, Interloc never inspects private communications, keystrokes, or voice recordings.
   - Telemetry consists exclusively of binary hardware state flags provided by the OS:
     - `active_call`: Boolean (`true` / `false`)
     - `screen_share_active`: Boolean (`true` / `false`)

---

## 3. Cryptographic Audit Ledger (Non-Repudiation)

Every soft hold or block executed across the platform is appended to an immutable SHA-256 cryptographic hash-chained ledger:

$$\text{Hash}_k = \text{SHA-256}(\text{Hash}_{k-1} \parallel \text{Timestamp} \parallel \text{Decision} \parallel \text{FusedScore} \parallel \text{SaltedVPA})$$

### Audit Ledger Guarantees:
- **Tamper-Evident**: Any modification to historical records invalidates all subsequent hashes in the chain.
- **Regulatory Verification**: Compliance officers can audit decisions via `GET /api/v1/audit/verify-chain`.
