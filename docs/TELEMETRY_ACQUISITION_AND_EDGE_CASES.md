# Interloc Telemetry Acquisition & Edge-Case Engineering

Project: Interloc
Author: Animesh (animeshadk10-ops)
Repository: https://github.com/animeshadk10-ops/interloc

---

## 1. Overview & Telemetry Philosophy

Interloc treats telemetry collection as a strict, privacy-bounded operation:
1. **Consumer Client Telemetry**: Bounded strictly to explicit user sharing events or payment intent execution. No background surveillance.
2. **Switch Checkout Telemetry**: Bounded strictly to the 10-15 second payment window while the user enters their PIN.

---

## 2. Client-Side Edge-Case Engineering

### Edge Case 1: Malformed or Truncated Text Shared via Android Share-Sheet
* **Vulnerability**: Users often share incomplete messages, raw emoji strings, or text fragments from messaging apps.
* **Mitigation**:
  - `ShareReceiverActivity` runs defensive validation before dispatching to the API.
  - Text is stripped of non-printable Unicode control characters.
  - If length is $< 10$ characters and contains no URL or phone number, the app prompts for the full message rather than emitting a false classification.

### Edge Case 2: URL Shortener Redirect Loops & Chained Cloaking
* **Vulnerability**: Attackers chain multiple redirect services (`bit.ly` -> `tinyurl` -> `is.gd` -> target) or use open redirects on legitimate sites to bypass domain filters.
* **Mitigation**:
  - The URL engine recursively follows HTTP 301/302 redirects up to a maximum depth of 5 hops with a 1.5-second timeout.
  - It detects circular redirect loops and flags them as **SUSPICIOUS**.
  - Final canonical landing domain is evaluated against the lookalike database.

### Edge Case 3: Internationalized Domain Name (IDN) Homograph Attacks
* **Vulnerability**: Scammers register domains using Cyrillic or Greek characters that look visually identical to Latin banking domains (e.g. Cyrillic 'а' in `pаytm.com`).
* **Mitigation**:
  - The URL preprocessor converts all incoming hostnames to Punycode (`xn--...`).
  - If a domain mixes Latin and non-Latin character sets within a financial keyword, it is automatically assigned a high risk score.

### Edge Case 4: Offline State & Publish ID Synchronization
* **Vulnerability**: Mobile users in areas with intermittent connectivity open the app in airplane mode.
* **Mitigation**:
  - Android `WebViewAssetLoader` resolves bundled HTML/CSS/JS locally from disk.
  - The UI launches in $< 100\text{ms}$ with full offline accessibility for educational micro-lessons and emergency helplines.
  - Live scanning requests display a non-blocking connectivity notice.

---

## 3. Switch-Side In-Flight Telemetry Acquisition

At the banking switch, telemetry is acquired strictly during the **Checkout Window**:

```mermaid
sequenceDiagram
    autonumber
    actor User as Payer
    participant App as UPI Mobile App
    participant OS as Mobile Operating System
    participant Switch as Core Banking Switch
    participant Interloc as Interloc Middleware

    User->>App: Initiates Payment
    Note over App, OS: Checkout Window Begins (Transient Hook Active)
    App->>OS: Query Call State (getCallState / getMode)
    App->>OS: Query Screen Share Flags (DisplayManager)
    App->>OS: Measure PIN Pad Touch Interval Jitter
    User->>App: Submits PIN
    App->>Switch: Dispatch Payment Request + Transient Telemetry
    Note over App, OS: Checkout Window Ends (Telemetry Ceases)
    Switch->>Interloc: Sub-45ms In-Flight Interception
```

### 3.1. Hardware State Verification (Zero Audio Recording)
1. **Cellular and VoIP Call Detection**:
   - Android queries `TelephonyManager.CALL_STATE_OFFHOOK` for cellular calls and `AudioManager.MODE_IN_COMMUNICATION` for WhatsApp/VoIP calls.
   - iOS queries `CXCallObserver`.
   - Serialized strictly as a boolean flag: `active_call: true`.
2. **Screen Sharing & Surveillance Detection**:
   - Android inspects `DisplayManager.FLAG_PRESENTATION` and virtual display bindings to detect active projection (AnyDesk, TeamViewer).
3. **Typing Jitter & Hesitation Dynamics**:
   - Measures timing standard deviation between touch events on the payment confirmation screen. High jitter correlates with caller-dictated coercive pressure.
