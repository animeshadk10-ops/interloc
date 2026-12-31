# Community Threat Registry and Reporting Specifications

Project: Interloc
Author: Animesh (animeshadk10-ops)
Repository: https://github.com/animeshadk10-ops/interloc

---

## 1. Overview and Purpose

Requirement 5 mandates a crowdsourced "Report-a-Scam" mechanism that establishes a community-driven database of fraudulent phone numbers, UPI IDs (VPAs), and phishing URLs.

The Interloc Community Threat Registry serves two vital functions:
1. Citizen Protection: Allows users to look up and report suspect phone numbers, VPAs, and links directly inside the ScamShield client app.
2. Switch-Side Automated Defense: When a VPA or phone number reaches community consensus threshold, Interloc notifies the bank switch to place preventive holds on incoming transactions.

---

## 2. Registry Data Schema

```json
{
  "entity_id": "VPA_9847120394_YBL",
  "entity_type": "UPI_VPA",
  "identifier": "electricity.billdesk@ybl",
  "category": "UTILITY_IMPERSONATION",
  "first_reported_at": "2026-09-24T08:12:00Z",
  "last_reported_at": "2026-09-26T10:45:12Z",
  "report_count": 7,
  "confidence_score": 0.94,
  "status": "VERIFIED_THREAT",
  "sample_descriptions": [
    "Sent SMS threatening electricity cut, asked to pay to this VPA",
    "Fake power board executive called asking for payment"
  ],
  "associated_phone_numbers": ["+919876543210"],
  "associated_urls": ["http://mseb-bill-pay.top"]
}
```

---

## 3. Anti-Poisoning and Verification Lifecycle

To prevent malicious bad actors from submitting false reports against legitimate businesses or competitors, the registry applies a tiered verification pipeline:

```mermaid
flowchart TD
    SUB["Citizen Scam Submission<br/>(Phone, VPA, or URL + Description)"] --> L1

    subgraph Tier1 ["1. Ingestion & Anti-Poisoning Gate"]
        L1["Device & IP Rate Limiting<br/>(Max 3 reports per client / 24 hours)"]
        L2["Deduplication & Identifier Normalization"]
        L1 --> L2
    end

    subgraph Tier2 ["2. Consensus & Confidence Thresholding"]
        L3{"Report Volume & Corroboration"}
        S1["Status: PENDING_REVIEW<br/>(1 Report: Internal telemetry tracking only)"]
        S2["Status: SUSPECT_THREAT<br/>(2-4 Reports: Client warning advisory active)"]
        S3["Status: VERIFIED_THREAT<br/>(5+ Reports OR Corroborated by ML Engine)"]
        L3 -->|N = 1| S1
        L3 -->|2 <= N <= 4| S2
        L3 -->|N >= 5 or ML Hit| S3
    end

    subgraph Tier3 ["3. Real-Time Multi-Pillar Defense Dispatch"]
        D1["Client ScamShield App<br/>(Displays community alert badge to citizens)"]
        D2["Bank Switch Interceptor<br/>(Boosts risk score & locks incoming transfers)"]
        D3["Mule Network Graph<br/>(Seeds VPA as initial cluster node for trace)"]
    end

    L2 --> L3
    S2 --> D1
    S3 --> D1 & D2 & D3
```

---

## 4. REST API Contract

### Submit a Scam Report
- **Endpoint**: `POST /api/v1/community/report`
- **Payload**:
  ```json
  {
    "identifier": "scammer.collect@paytm",
    "entity_type": "UPI_VPA",
    "category": "COLLECT_REQUEST_TRAP",
    "description": "User requested 2000 INR claiming it was cashback",
    "reporter_ref": "USER_CLIENT_ANON_8812"
  }
  ```
- **Response**: `201 Created` with updated report count and assigned threat level.

### Query Threat Database
- **Endpoint**: `GET /api/v1/community/lookup?identifier={identifier}`
- **Response**:
  ```json
  {
    "found": true,
    "identifier": "scammer.collect@paytm",
    "report_count": 8,
    "status": "VERIFIED_THREAT",
    "risk_level": "DANGEROUS",
    "warning_message": "Flagged by 8 community members for fraudulent collect requests."
  }
  ```

### List Recent Community Threats
- **Endpoint**: `GET /api/v1/community/feed?limit=20`
- **Response**: Returns latest flagged phone numbers, VPAs, and links for display in the ScamShield client threat radar.
