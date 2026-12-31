# Scam Classifier and Phishing URL Analyzer Specifications

Project: Interloc
Author: Animesh (animeshadk10-ops)
Repository: https://github.com/animeshadk10-ops/interloc

---

## 1. Scam Message Classifier (Requirement 1)

### Objective
Classify incoming SMS and WhatsApp messages into Safe, Suspicious, or Dangerous before the user interacts with links or payment requests embedded inside.

### Model Architecture
To ensure sub-25ms inference latency on CPU, the NLP classification pipeline utilizes a two-tier ensemble approach:
1. Fast Heuristic & Keyword Pre-Filter:
   - High-urgency keyword matching ("electricity disconnected", "account blocked", "lottery won", "update kyc immediately", "call executive").
   - Regular expression pattern detection for unverified short links, phone numbers, and UPI handles.
2. Vectorized Statistical Model / Transformer:
   - TF-IDF Vectorizer (Character and Word n-grams: 1-to-3 ngrams) + Calibrated Linear Support Vector Classifier / LightGBM.
   - Evaluated against standard and synthetic Indian financial fraud datasets.
   - Outputs calibrated class probabilities: P(scam) vs. P(legitimate).

### Text Preprocessing & Obfuscation Handling
- Homoglyph Normalization: Replaces lookalike Cyrillic/Greek characters with standard Latin equivalents (e.g. replacing Cyrillic 'a' with Latin 'a').
- Zero-Width Space Stripping: Removes non-printing Unicode characters used to defeat simple substring filters.
- Hinglish Tokenization: Maps phonetic Hindi/Indian terminology commonly used in fraud scripts:
  - "turant" -> urgency flag
  - "kat jayega" / "band hoga" -> disconnection threat
  - "inam" / "lottery" -> prize scam trap

---

## 2. Phishing and Suspicious URL Analyzer (Requirement 2)

### Objective
Inspect pasted or extracted URLs to detect phishing portals, lookalike domains, unverified redirects, and known malicious infrastructure.

### Analysis Pipeline

```mermaid
flowchart TD
    URL_IN["Raw URL Input<br/>(Pasted link or extracted from SMS)"] --> P1

    subgraph Step1 ["1. Canonicalization & Unshortening"]
        P1["Resolve Redirects & Unshorten<br/>(bit.ly, tinyurl, t.co)"]
        P2["Parse Protocol, Hostname, Path & Query Parameters"]
        P1 --> P2
    end

    subgraph Step2 ["2. Lookalike & Typosquatting Detection"]
        P3["Compute Levenshtein Distance against 50+ Bank Domains<br/>(sbi.co.in, hdfcbank.com, paytm.com)"]
        P4{"Similarity >= 0.80 and Domain != Target?"}
        P3 --> P4
    end

    subgraph Step3 ["3. Infrastructure & Reputation Checks"]
        P5["Check TLD Risk Tier (.top, .xyz, .click, .icu)"]
        P6["Query Domain Age via WHOIS (Flag < 30 days)"]
        P7["Threat Blacklist Match (URLhaus & PhishTank Cache)"]
        P5 & P6 & P7
    end

    subgraph Step4 ["4. Risk Classification & Guidance"]
        P8{"Risk Threshold Evaluation"}
        R1["SAFE<br/>(Official verified domain, HTTPS, established age)"]
        R2["SUSPICIOUS<br/>(Recent domain registration, redirect chained)"]
        R3["DANGEROUS<br/>(Typosquatting detected, blacklisted, raw IP host)"]
        P8 -->|Score < 0.35| R1
        P8 -->|0.35 <= Score < 0.70| R2
        P8 -->|Score >= 0.70| R3
    end

    P2 --> P3
    P4 -->|"Yes: Flag Typosquatting"| P8
    P4 -->|"No"| P5 & P6 & P7 --> P8
```

---

## 3. Plain-Language Explanation Engine (Requirement 4)

### Design Principle
First-time digital users and non-technical citizens do not understand technical jargon such as "Levenshtein distance", "entropy", or "TreeSHAP attribution". The system maps technical indicators directly to human-comprehensible guidance.

### Output Risk Levels

| Risk Level | Visual Cue | Trigger Conditions | Example User Guidance |
| :--- | :--- | :--- | :--- |
| **SAFE** | Green Indicator | Known official domain, authentic transactional notification, verified merchant VPA. | "This communication appears legitimate. No suspicious links or urgency patterns were detected." |
| **SUSPICIOUS** | Amber Indicator | Domain registered within 30 days, unfamiliar payee, moderate urgency keywords. | "Caution: This website was created recently and is not recognized. Do not enter personal details or OTPs without verifying the source." |
| **DANGEROUS** | Red Indicator | Lookalike domain mimicking a bank, electricity cutoff threat, collect request disguise. | "Warning! This is an impersonation attempt. State electricity boards do not send disconnection threats from personal numbers or demand immediate online payment to private UPI accounts." |

---

## 4. Model Evaluation Protocol (Requirement 6)

The scam message classifier is evaluated on a hold-out test set split (80% train / 20% test) with stratified sampling.

Reported Metrics:
- **Precision (Scam)**: True Positives / (True Positives + False Positives). Ensures genuine bank OTPs are not incorrectly flagged.
- **Recall (Scam)**: True Positives / (True Positives + False Negatives). Ensures real scams are captured.
- **F1-Score**: Harmonic mean of Precision and Recall.
- **Confusion Matrix**: Full breakdown of TP, FP, TN, and FN.
