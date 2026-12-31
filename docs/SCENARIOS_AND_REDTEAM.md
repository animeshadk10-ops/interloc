# Interloc Scenarios & Adversarial Red-Team Suite

Project: Interloc
Author: Animesh (animeshadk10-ops)
Repository: https://github.com/animeshadk10-ops/interloc

---

## 1. Overview & Strategy

To validate Interloc comprehensively, the system is tested across **two coordinated threat environments**:
1. **Client-Side Social Engineering Typologies**: Phishing SMS, lookalike URLs, Hinglish urgency traps, and collect request deceptions.
2. **Switch-Side In-Flight Payment Typologies**: Coerced push payments, remote screen surveillance, structuring evasion, and dormant mule activations.
3. **Automated Adversarial Red-Team Engine**: Led by Animesh, systematically generating obfuscated payloads to test model robustness and measure catch-rate improvements.

---

## 2. Standardized Threat Scenarios

```mermaid
graph TD
    ROOT["Interloc Threat Scenarios"]
    
    subgraph ClientScenarios ["Client-Side Consumer Scenarios"]
        C1["Scenario 1: Electricity Cutoff Phishing SMS"]
        C2["Scenario 2: UPI Collect Request Cashback Trap"]
        C3["Scenario 3: SBI KYC Expiry Notice (Hinglish)"]
        C4["Baseline: Authentic Bank OTP Notification"]
    end

    subgraph SwitchScenarios ["Switch-Side In-Flight Scenarios"]
        S1["Scenario 5: Active Call Push Payment Coercion"]
        S2["Scenario 6: Remote Desktop Screen-Share Exploitation"]
        S3["Scenario 7: Smurfing & Structuring Evasion"]
        S4["Scenario 8: Dormant Mule Ring Activation Burst"]
    end

    ROOT --> ClientScenarios
    ROOT --> SwitchScenarios
```

---

### Client-Side Scenarios (Consumer ScamShield)

#### Scenario 1: Electricity Cutoff Phishing SMS
* **Context**: The victim receives an SMS claiming power disconnection at 9:30 PM due to unpaid dues. Contains a short-link and mobile number.
* **Payload**: `"Dear Consumer, your electricity power will be disconnected tonight at 9:30 PM from electricity office. Pay bill immediately: http://mseb-bill-pay.top or call 9876543210"`
* **Interloc Defense**:
  - **NLP Classifier**: Identifies high-urgency keywords and authority impersonation (Score: `0.96`).
  - **URL Inspector**: Detects recent domain registration (4 days old) and high-risk TLD.
  - **Verdict**: **DANGEROUS** (Red Alert). Displays plain-language explanation warning the citizen that electricity boards never send disconnection notices via personal numbers.

#### Scenario 2: UPI Collect Request Cashback Trap
* **Context**: Scammer sends a `upi://pay` link on WhatsApp claiming the user has won 5,000 INR cashback from PhonePe.
* **Payload**: `upi://pay?pa=phonepe.rewards@ybl&pn=PhonePe%20Cashback&am=5000.00&cu=INR`
* **Interloc Defense**:
  - **Android Intent Interceptor**: Parses URI before payment app opens.
  - **Threat Engine**: Detects direction trap (this request debits 5,000 INR rather than crediting funds) and personal VPA handle (`@ybl`).
  - **Verdict**: **DANGEROUS** (Red Alert). Displays warning: *"Entering your UPI PIN will SEND 5,000 INR from your bank account, not receive a reward."*

#### Scenario 3: Bank KYC Account Freeze Notice (Hinglish)
* **Context**: Victim receives code-mixed Hinglish SMS warning that their bank account is blocked due to incomplete PAN/KYC.
* **Payload**: `"Dear SBI user, aapka account block ho gaya hai. Turant pan card update karein nahi toh account band rahega: http://sbi-kyc-desk.top"`
* **Interloc Defense**:
  - **NLP Classifier**: Processes code-mixed Hinglish tokens ("turant", "band rahega", "block").
  - **URL Inspector**: Computes Levenshtein similarity to `sbi.co.in` (Similarity: `0.88`, lookalike detected).
  - **Verdict**: **DANGEROUS** (Red Alert).

#### Scenario 4: Authentic Bank Transaction OTP (Baseline Control)
* **Context**: Routine legitimate e-commerce purchase generating a one-time password.
* **Payload**: `"592810 is your OTP for purchase of INR 1,299 at Amazon India. Never share OTP with anyone including bank staff."`
* **Interloc Defense**:
  - **NLP Classifier**: Recognizes authentic transactional template (Score: `0.02`).
  - **Verdict**: **SAFE** (Green Indicator). No false-positive obstruction.

---

### Switch-Side Scenarios (Bank Middleware)

#### Scenario 5: Active Call Push Payment Coercion
* **Context**: Victim is kept on an active phone call for 25 minutes while coerced into sending 38,500 INR to an unverified new VPA.
* **Telemetry**: `active_call: true`, `call_duration: 1520s`, `is_new_payee: true`, `amount_inr: 38500`.
* **Interloc Defense**: Triggers **15-Minute Cognitive Cooling Soft Hold**.

#### Scenario 6: Remote Desktop Screen-Share Exploitation
* **Context**: Attacker gains remote access via AnyDesk under the guise of an IT delivery fix.
* **Telemetry**: `active_call: true`, `screen_share_active: true`, `accessibility_service_enabled: true`.
* **Interloc Defense**: Triggers **BLOCK & CASCADE FREEZE** on downstream mule destination.

#### Scenario 7: Smurfing & Threshold Structuring Evasion
* **Context**: Fraudster fragments a 40,000 INR scam into four transfers of 9,850 INR spaced 2 minutes apart to stay below 10,000 INR monitoring triggers.
* **Interloc Defense**: Rolling temporal window aggregates cumulative 10-minute volume, catching the structuring evasion on Transaction #2.

#### Scenario 8: Dormant Mule Ring Activation Burst
* **Context**: A cluster of beneficiary VPAs that has been dormant for ~60 days (near-zero in-degree activity) suddenly activates in coordination, absorbing a scam proceeds burst before layering onward. This is the final-stage cash-out signature of a mule ring, and single-transaction scoring misses it because each individual transfer looks unremarkable.
* **Telemetry**: `vpa_age_days: 4320`, `dormant_days: 61`, `in_degree_velocity: 17 transfers / 8 min`, `distinct_senders: 14`, `coordinated_window: true`, `onward_hop_latency_s: 95`.
* **Interloc Defense**:
  - **Payee Mule Network Stream**: Detects the in-degree velocity spike (17 incoming transfers in 8 minutes against a 60-day dormant baseline) and the multi-sender fan-in pattern characteristic of smurfing settlement.
  - **Mule-Chain Graph Tracer**: Seeds the activated VPA as a cluster node, computes hop distance to identified mule clusters, and applies time-decayed recoverability to rank freeze urgency.
  - **Verdict**: **BLOCK & CASCADE FREEZE** — halts the in-flight leg, locks the downstream ring via the kill-switch cascade, and dispatches the I4C / 1930 lien beacon before ATM cash-out.

---

## 3. Adversarial Red-Team Suite (Led by Animesh)

The Red-Team framework (`redteam/`) subjects the models to continuous adversarial stress:

1. **Text Obfuscation & Evasion Testing**:
   - Zero-width non-printing Unicode characters (`\u200B`, `\u200C`).
   - Character substitutions (`b-a-n-k`, `k.y.c`, `p@ytm`).
   - Phonetic Hinglish variants to test dictionary-independent semantic capture.
2. **URL Defense Testing**:
   - Multi-hop redirect chaining (`bit.ly` -> `tinyurl` -> phishing destination).
   - Homoglyph attacks (replacing Latin characters with identical Cyrillic glyphs).
3. **Registry Anti-Poisoning Verification**:
   - Simulating distributed spam submissions to verify that the consensus threshold prevents false reporting of legitimate merchant VPAs.

### Execution

The suite is implemented and runnable from the repository root (stdlib only):

```bash
python -m redteam.main            # human-readable report + gate verdicts
python -m redteam.main --json     # machine-readable output for CI
```

See [`../redteam/README.md`](../redteam/README.md) for gates, the detector
contract the ML engine must satisfy, and sync rules. The threat model feeding
these abuse cases lives in [`THREAT_MODEL.md`](THREAT_MODEL.md).
