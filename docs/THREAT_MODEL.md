# Interloc Threat Model (STRIDE)

Project: Interloc
Owner: Animesh (Team Lead & Security / Threat-Intelligence Lead)
Related: [`ARCHITECTURE.md`](ARCHITECTURE.md) · [`COMPLIANCE_AND_PRIVACY.md`](COMPLIANCE_AND_PRIVACY.md) · [`SCENARIOS_AND_REDTEAM.md`](SCENARIOS_AND_REDTEAM.md) · [`COMMUNITY_THREAT_REGISTRY.md`](COMMUNITY_THREAT_REGISTRY.md)

---

## 1. Scope & Assets

Interloc spans four tiers (Client → Core → Switch → Storage). The assets worth defending:

| Asset | Tier | Impact if compromised |
| :--- | :--- | :--- |
| Payment authorization path (`/intercept`) | Core → Switch | Wrong APPROVE/BLOCK decisions on live money movement; direct financial loss |
| Community threat registry | Core | Poisoning flips citizen warnings on/off for any VPA; false liens on legitimate merchants |
| Model integrity (NLP classifier, URL inspector) | Core | Adversarial evasion makes every downstream defense blind |
| Audit ledger (SHA-256 chain) | Storage | Loss of non-repudiation for RBI supervisory inspection |
| PII / telemetry (phone, VPA, call state) | Client → Core | DPDP Act 2023 violation; user safety risk if coercion telemetry leaks |
| `DPDP_SALT_SECRET_KEY`, `JWT_SECRET`, `DATABASE_URL` | Config | Hash inversion re-identifies all masked records; full DB takeover |
| Client WebView bridge (`InterlocBridge`) | Client | Malicious page invoking native capabilities in the APK |

---

## 2. Trust Boundaries

```
TB1  Messaging app / UPI deep link  →  Android Share-Sheet & WebView (untrusted input)
TB2  Android/Web client             →  FastAPI gateway (HTTPS TLS 1.3, REST)
TB3  FastAPI gateway                →  Payment switch (in-flight decisions, <45ms)
TB4  Core services                 →  PostgreSQL / Redis / audit ledger
TB5  Core services                 →  External beacons (I4C / 1930, Chakshu mock)
```

Every crossing of TB1 and TB2 carries attacker-controlled content. TB3 carries
money-consequence decisions and must stay sub-50ms, so controls here cannot be
compute-heavy. TB5 is egress and must never receive raw PII.

---

## 3. STRIDE Analysis by Boundary

| # | Boundary | Threat | Example attack | Mitigation (spec reference) | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| T1 | TB1 | **Spoofing** | Homoglyph/zero-width text disguising a scam as a bank notice | Normalization before scoring (NFKC, zero-width strip, homoglyph reversal) | ✅ red-team verified (100% catch) |
| T2 | TB1 | **Spoofing** | `sbi-co.in.top` typosquat or Cyrillic-domain lookalike | Normalized Levenshtein vs trusted list + domain age (`SCAM_CLASSIFIER_AND_URL_ANALYZER.md`) | ⚠️ subdomain-trap variant `bank.com.secure-login.online` scores 0.30 — **open finding** |
| T3 | TB2 | **Tampering** | Forged scan/intercept responses injected via MITM or CORS abuse | TLS 1.3, strict CORS allowlist in `config.py`, signed responses not yet specified | ⚠️ signing unspecified |
| T4 | TB2 | **Repudiation** | Vendor denies a BLOCK decision was made on weak evidence | SHA-256 hash-chained audit record per decision (`ARCHITECTURE.md` §3.6) | ⛔ ledger table missing from `001_initial_schema.sql` |
| T5 | TB3 | **Information disclosure** | Raw phone/VPA written to logs or audit rows | Salted SHA-256 masking at ingestion (DPDP sanitizer) | ⚠️ sanitizer not yet implemented |
| T6 | TB3 | **Denial of service** | Flooding `/intercept` to blow the 45ms SLA or force false APPROVE | Rate limiting, async non-blocking pipeline, latency histograms on `/metrics` | ⛔ no rate limiter yet |
| T7 | TB3 | **Elevation of privilege** | Attacker-influenced score forcing auto-lien on a chosen victim VPA | Expected-cost decision engine + consensus threshold before lien dispatch | ⚠️ sybil can reach VERIFIED (see T9) |
| T8 | TB4 | **Elevation of privilege** | SQLi via community `identifier` parameter | SQLAlchemy ORM parameterization (`db/models.py`) | ✅ parameterized; no raw SQL in app code |
| T9 | TB4 | **Spoofing** | Sybil ring submitting 5+ distinct `reporter_ref` values to falsely verify a competitor's VPA | Registry consensus tiers (`COMMUNITY_THREAT_REGISTRY.md` §3) | ⛔ **KNOWN_GAP**: `reporter_ref` is client-supplied; needs authenticated identity/device attestation |
| T10 | TB1 | **Denial of service** | Oversized share payload hanging the classifier | Payload length caps and timeout on scan endpoints | ⛔ unspecified |
| T11 | TB5 | **Information disclosure** | I4C beacon leaking customer PII externally | Data-minimization: only salted identifiers + entity type cross TB5 | ⚠️ beacon schema unspecified |
| T12 | Config | **Elevation of privilege** | Leaked `JWT_SECRET` / DB credentials from source control | Env-only secrets (`.env.example` placeholders) | ⛔ **INCIDENT**: real Neon password + JWT secret committed in `backend/app/config.py` — rotate and purge from history |

---

## 4. Adversary Profiles

| Profile | Capability | Primary targets | Covered by |
| :--- | :--- | :--- | :--- |
| Mass-phishing operator | Sends bulk SMS/WhatsApp | Text & URL classifier | Scenarios 1–3, text/URL benchmark |
| Skilled evader | Knows the classifier exists | Obfuscation: leet, zero-width, homoglyph, Hinglish | `redteam/attacks/text_obfuscation.py` |
| Registry attacker | App installs, many identities | False VERIFIED_THREAT on victim VPA | `redteam/benchmarks/registry_audit.py` (REG-01…04) |
| Coercion handler | Live-call social engineering | Defeat switch-side coercion signals | Scenarios 5–6 |
| Mule accountant | Controls dormant VPA ring | Layer funds below velocity thresholds | Scenarios 7–8 |
| Insider / auditor | DB access | Tamper with audit trail | Hash-chained ledger (T4) |

---

## 5. Open Findings Register

Findings produced by the red-team suite (run `python -m redteam.main`):

| ID | Finding | Severity | Owner |
| :--- | :--- | :--- | :--- |
| RT-01 | Leet-speak evades keyword matching in 75% of cases (3/12 caught) | High | ML — needs character-level/normalization features |
| RT-02 | Subdomain-trap domains (`brand.com.secure-login.online`) score 0.30 → SAFE | Medium | Backend — parse registrable domain, not full host |
| RT-03 | Registry sybil ring with distinct `reporter_ref` reaches VERIFIED_THREAT | High | Security (Animesh) — authenticated reporter identity |
| SEC-01 | Live DB credentials + JWT secret committed in `backend/app/config.py` | Critical | Security (Animesh) — rotate, move to env, purge history |
| SEC-02 | No audit-ledger table in migration `001` despite compliance spec | High | Backend |
| SEC-03 | `/intercept` has no rate limiting or payload size cap | Medium | Backend |

---

## 6. Review Cadence

* Re-run `python -m redteam.main` after every classifier change; gates fail the
  build if catch rate drops below thresholds.
* Re-review this threat model at each phase gate in
  [`TEAM_ROLES_AND_ROADMAP.md`](TEAM_ROLES_AND_ROADMAP.md) and whenever a new
  trust boundary is added (next expected: Android APK ↔ bridge, switch ↔ I4C).
