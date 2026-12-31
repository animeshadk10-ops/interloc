# Interloc API & Team Integration Contract

Project: Interloc
Author: Animesh (animeshadk10-ops)
Repository: https://github.com/animeshadk10-ops/interloc

---

## 1. Overview & Purpose

This document defines the strict API and Data Contract across both pillars of the Interloc platform:
1. **Client-Side ScamShield API**: Serves the native Android Kotlin application and Web client for message scanning, phishing URL checking, community reporting, and offline Publish ID synchronization.
2. **Switch-Side In-Flight Interceptor API**: Serves the core banking payment switch, executing sub-50ms transaction evaluations, SHAP feature attributions, and regulatory audit ledgers.

---

## 2. API Routes Master Specification

All endpoints run on the core FastAPI intelligence gateway (`PORT=8000` by default):

| HTTP Method | Route | Purpose | Latency Target | Consumer |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/scan/message` | Classify SMS/WhatsApp text for fraud patterns | < 25ms | Android Share-Sheet / Web Client |
| `POST` | `/api/v1/scan/url` | Inspect URL for typosquatting, domain age & threats | < 30ms | Android Client / Web Client |
| `POST` | `/api/v1/community/report` | Submit crowdsourced scam number, VPA, or URL | < 20ms | Citizen Client Application |
| `GET` | `/api/v1/community/lookup` | Query community threat registry for identifier | < 5ms | Android Client / Switch Middleware |
| `GET` | `/api/v1/client/manifest` | Publish ID OTA frontend bundle manifest | < 2ms | Android Kotlin PublishIdManager |
| `POST` | `/api/v1/intercept` | In-flight UPI payment transaction evaluation | < 45ms | Payment Switch / Bank Console |
| `GET` | `/api/v1/audit/verify-chain` | Cryptographic SHA-256 audit ledger validation | < 15ms | Compliance / Audit Console |
| `GET` | `/healthz` | System health check and engine liveness | < 2ms | Health Monitors / Switch Gateway |
| `GET` | `/metrics` | Prometheus metrics (latency histograms, fraud rates) | < 5ms | DevOps / Monitoring |

---

## 3. Client-Side ScamShield Endpoints

### 3.1. Message Classifier: `POST /api/v1/scan/message`

Ingests text shared from WhatsApp, Telegram, or SMS via the native Android Share-Sheet or web paste.

#### Request Payload
```json
{
  "content": "Dear customer, your electricity power will be disconnected tonight at 9:30 PM. Pay 1450 INR immediately to avoid cutoff: http://mseb-bill-pay.top or contact 9876543210",
  "source": "ANDROID_SHARE_SHEET",
  "language_hint": "hinglish"
}
```

#### Response Payload (200 OK)
```json
{
  "scan_id": "SCN_MSG_20260926_991823",
  "timestamp": "2026-09-26T12:00:00Z",
  "risk_level": "DANGEROUS",
  "confidence_score": 0.96,
  "detected_tactics": [
    "urgency_disconnection_threat",
    "utility_impersonation",
    "unverified_short_link"
  ],
  "extracted_entities": {
    "urls": ["http://mseb-bill-pay.top"],
    "phone_numbers": ["+919876543210"],
    "vpas": []
  },
  "plain_language_explanation": {
    "en": "Warning! This message claims your electricity will be disconnected tonight. State power utilities never send disconnection notices via personal numbers or demand immediate online payment to private portals.",
    "hi": "चेतावनी! यह संदेश दावा करता है कि आपकी बिजली आज रात काट दी जाएगी। सरकारी बिजली विभाग कभी भी व्यक्तिगत नंबरों से ऐसे संदेश नहीं भेजते हैं।"
  },
  "micro_lesson_id": "LESSON_ELECTRICITY_IMPERSONATION"
}
```

---

### 3.2. Phishing URL Inspector: `POST /api/v1/scan/url`

Inspects pasted links or URLs extracted from messages.

#### Request Payload
```json
{
  "url": "http://sbi-kyc-verify-update.top/login"
}
```

#### Response Payload (200 OK)
```json
{
  "url": "http://sbi-kyc-verify-update.top/login",
  "canonical_domain": "sbi-kyc-verify-update.top",
  "risk_level": "DANGEROUS",
  "risk_score": 0.98,
  "inspection_details": {
    "is_typosquatting": true,
    "matched_target": "sbi.co.in",
    "levenshtein_similarity": 0.88,
    "domain_age_days": 4,
    "is_recent_registration": true,
    "tld_risk_tier": "HIGH_RISK_TLD",
    "uses_https": false,
    "redirect_chain_length": 1,
    "threat_blacklist_hit": true
  },
  "plain_language_explanation": {
    "en": "Dangerous Link! This site is impersonating State Bank of India (sbi.co.in). The website was registered only 4 days ago. Entering your credentials will compromise your bank account.",
    "hi": "खतरनाक लिंक! यह वेबसाइट भारतीय स्टेट बैंक (sbi.co.in) की नकल कर रही है। यह वेबसाइट केवल 4 दिन पहले बनाई गई थी।"
  }
}
```

---

### 3.3. Crowdsourced Scam Report: `POST /api/v1/community/report`

Allows citizens to report fraudulent phone numbers, UPI IDs, or links.

#### Request Payload
```json
{
  "identifier": "electricity.officer@ybl",
  "entity_type": "UPI_VPA",
  "category": "UTILITY_IMPERSONATION",
  "description": "Caller claimed to be power board executive and asked for 2,400 INR payment",
  "evidence_url": null,
  "client_signature": "SIG_SALTED_ANDROID_8841"
}
```

#### Response Payload (201 Created)
```json
{
  "report_id": "REP_COM_20260926_00192",
  "identifier": "electricity.officer@ybl",
  "status": "SUSPECT_THREAT",
  "total_reports": 4,
  "message": "Report recorded. Threat baseline updated across community registry and switch defenses."
}
```

---

### 3.4. Community Registry Query: `GET /api/v1/community/lookup`

Queries the active threat registry before payment authorization or message interaction.

#### Query Parameters
- `identifier`: `electricity.officer@ybl` (Phone, VPA, or Domain)

#### Response Payload (200 OK)
```json
{
  "found": true,
  "identifier": "electricity.officer@ybl",
  "entity_type": "UPI_VPA",
  "report_count": 8,
  "status": "VERIFIED_THREAT",
  "risk_level": "DANGEROUS",
  "category": "UTILITY_IMPERSONATION",
  "first_reported_at": "2026-09-24T09:12:00Z",
  "last_reported_at": "2026-09-26T11:40:00Z"
}
```

---

### 3.5. Publish ID Manifest: `GET /api/v1/client/manifest`

Enables native Android `PublishIdManager` to verify if a new frontend bundle is available.

#### Response Payload (200 OK)
```json
{
  "publish_id": "pub_20260926_01",
  "timestamp": "2026-09-26T11:55:00Z",
  "bundle_url": "https://interloc.eclipseindia.xyz/bundles/v1.0.0.zip",
  "checksum_sha256": "8f4e2b0c149afbf4c8996fb92427ae41e4649b934ca98fc1c149afbf4c8996fb",
  "minimum_supported_app_version": "1.0.0"
}
```

---

## 4. Switch-Side In-Flight Interceptor Endpoint

### 4.1. In-Flight Transaction Evaluation: `POST /api/v1/intercept`

Emitted by the core banking switch or the split-screen test console.

#### Request Payload
```json
{
  "transaction_id": "TXN_UPI_20260926_8941203",
  "timestamp": "2026-09-26T12:02:14.104Z",
  "payer": {
    "account_id": "ACC_HDFC_9182310293",
    "vpa": "user.sharma@okhdfcbank",
    "phone": "+919876543210",
    "device_id": "DEV_SAMSUNG_S24_F1920A"
  },
  "payee": {
    "account_id": "ACC_CANARA_0921829102",
    "vpa": "electricity.officer@ybl",
    "ifsc": "CNRB0001928"
  },
  "amount_inr": 2400.00,
  "currency": "INR",
  "telemetry": {
    "active_call": true,
    "call_duration_seconds": 920,
    "screen_share_active": false,
    "accessibility_service_enabled": false,
    "typing_jitter_ms": 112.0,
    "is_new_payee_for_payer": true,
    "transactions_in_last_10m": 1
  }
}
```

#### Response Payload (200 OK)
```json
{
  "transaction_id": "TXN_UPI_20260926_8941203",
  "decision": "BLOCK",
  "fused_risk_score": 0.94,
  "latency_ms": 34.2,
  "shap_attributions": {
    "community_threat_match": 0.45,
    "active_voice_call": 0.24,
    "unverified_new_payee": 0.18,
    "typing_hesitation_jitter": 0.07
  },
  "mule_chain_metrics": {
    "predicted_hop_depth": 3,
    "liquidity_recoverability_pct": 28.4
  },
  "financial_impact": {
    "prevented_loss_inr": 2400.00,
    "avoided_rbi_liability_inr": 714.00
  },
  "audit_receipt": {
    "ledger_index": 14208,
    "record_hash": "a1b2c3d4e5f60718293a4b5c6d7e8f90123456789abcdef0123456789abcdef0"
  }
}
```
