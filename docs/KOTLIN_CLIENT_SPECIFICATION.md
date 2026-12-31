# Interloc: Native Android Client Specification (Kotlin Wrapper)

Project: Interloc
Author: Animesh (animeshadk10-ops)
Repository: https://github.com/animeshadk10-ops/interloc

---

## 1. Executive Summary

The Interloc Android Client provides native mobile interception and analysis capabilities that cannot be achieved via standalone web browsers. Built as a native Kotlin application with an integrated WebBridge and WebView runtime, it equips digital citizens with seamless fraud detection directly at the point of communication and payment.

### Core Android Capabilities
1. Native Android Share-Sheet Receiver (`Intent.ACTION_SEND` for `text/plain`): Allows instant scanning of messages shared from WhatsApp, Telegram, or SMS without leaving the chat.
2. Deep Link Payment Interceptor (`upi://pay`): Captures payment intents triggered by links or QR codes, evaluating payee VPA risk and collect traps before third-party UPI apps execute.
3. Fast Native BottomSheet UI: Displays high-priority warning cards (Safe, Suspicious, Dangerous) over current apps.
4. Bidirectional JavaScript Bridge (`InterlocBridge`): Exposes native hardware features (haptics, clipboard, secure storage) to the embedded client interface.

```mermaid
flowchart TB
    subgraph ExternalSources ["External Android Applications"]
        M1["WhatsApp / Telegram / SMS App"]
        M2["Web Browser / QR Scanner"]
    end

    subgraph NativeAndroid ["Interloc Android Client (Kotlin)"]
        F1["Share-Sheet Receiver<br/>(Intent.ACTION_SEND)"]
        F2["UPI Deep Link Filter<br/>(Intent.ACTION_VIEW upi://pay)"]
        ACT1["ShareReceiverActivity<br/>(Transparent Floating Overlay)"]
        ACT2["UpiIntentActivity<br/>(Pre-Payment Security Guard)"]
        BRG["InterlocBridge<br/>(@JavascriptInterface Bridge)"]
        WV["Native WebView Container<br/>(WebViewAssetLoader)"]
        UI["ScamBottomSheetDialog<br/>(Native Tri-Color Alert Card)"]
    end

    subgraph RemoteServer ["FastAPI Core (<45ms)"]
        API1["POST /api/v1/scan/message"]
        API2["POST /api/v1/scan/url"]
        API3["GET /api/v1/community/lookup"]
    end

    M1 -->|"User taps Share"| F1 --> ACT1
    M2 -->|"User taps UPI link"| F2 --> ACT2
    ACT1 -->|"Asynchronous Request"| API1 & API2
    ACT2 -->|"Pre-Authorization Check"| API3
    API1 & API2 --> ACT1 --> UI
    API3 --> ACT2 --> UI
    WV <--> BRG
```

---

## 2. Package and Architecture Structure

Package Name: `com.eclipse.interloc`

```text
android/app/src/main/java/com/eclipse/interloc/
+-- ui/
|   +-- MainActivity.kt                 # Primary app container with WebView & BottomNav
|   +-- ShareReceiverActivity.kt        # Transparent activity launched via Android Share-Sheet
|   +-- UpiIntentActivity.kt            # Deep-link interception handler for upi://pay URIs
|   +-- ScamBottomSheetDialog.kt       # Native modal presenting plain-language risk advice
+-- bridge/
|   +-- InterlocBridge.kt               # @JavascriptInterface bridging Web and Native Android
|   +-- BridgeEvents.kt                 # Event payloads passed between Kotlin and TypeScript
+-- network/
|   +-- ApiService.kt                   # Retrofit interface for Interloc FastAPI backend
|   +-- NetworkClient.kt                # OkHttp client with SSL pinning and retry policies
+-- utils/
|   +-- UpiUriParser.kt                 # Parser for standard UPI parameters (pa, pn, am, tn)
|   +-- ClipboardHelper.kt              # Optional clipboard listener for copied links
+-- AndroidManifest.xml
```

---

## 3. AndroidManifest Configuration & Intent Filters

The application declares intent filters in `android/app/src/main/AndroidManifest.xml` to intercept text shares and payment links:

```xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.eclipse.interloc">

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <uses-permission android:name="android.permission.VIBRATE" />

    <application
        android:name=".InterlocApp"
        android:allowBackup="false"
        android:icon="@mipmap/ic_launcher"
        android:label="Interloc ScamShield"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:supportsRtl="true"
        android:theme="@style/Theme.Interloc">

        <!-- Main Launcher Activity -->
        <activity
            android:name=".ui.MainActivity"
            android:exported="true"
            android:theme="@style/Theme.Interloc.NoActionBar">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <!-- Share-Sheet Receiver Activity -->
        <activity
            android:name=".ui.ShareReceiverActivity"
            android:exported="true"
            android:theme="@style/Theme.Transparent.NoActionBar"
            android:excludeFromRecents="true"
            android:noHistory="true">
            <intent-filter>
                <action android:name="android.intent.action.SEND" />
                <category android:name="android.intent.category.DEFAULT" />
                <data android:mimeType="text/plain" />
            </intent-filter>
        </activity>

        <!-- UPI Deep Link Interceptor Activity -->
        <activity
            android:name=".ui.UpiIntentActivity"
            android:exported="true"
            android:theme="@style/Theme.Transparent.NoActionBar"
            android:excludeFromRecents="true">
            <intent-filter>
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.BROWSABLE" />
                <data android:scheme="upi" android:host="pay" />
            </intent-filter>
        </activity>

    </application>
</manifest>
```

---

## 4. Component Implementation Specifications

### A. ShareReceiverActivity (Share-Sheet Hook)
1. Ingestion:
   - When text is shared, `onCreate()` captures `intent.getStringExtra(Intent.EXTRA_TEXT)`.
2. Execution Flow:
   - Activates a semi-transparent background.
   - Shows a native loading indicator.
   - Sends payload asynchronously to backend:
     `POST https://interloc.eclipseindia.xyz/api/v1/scan/message`
   - Simultaneously extracts any embedded URLs and queries:
     `POST https://interloc.eclipseindia.xyz/api/v1/scan/url`
3. Resolution:
   - Launches `ScamBottomSheetDialog` displaying risk level (**Safe**, **Suspicious**, or **Dangerous**) and plain-language explanation.
   - User options:
     - `[Dismiss & Return to Chat]`
     - `[Report to Community Registry]`
     - `[Open Full Interloc App]`

### B. UpiIntentActivity (Deep-Link Interceptor)
1. URI Extraction:
   - Intercepts incoming `android.net.Uri` containing standard UPI scheme:
     `upi://pay?pa=merchant@bank&pn=MerchantName&am=500.00&cu=INR`
2. Parameter Parsing:
   - Validates `pa` (Payee VPA), `pn` (Payee Name), `am` (Amount), and `tr` / `tn` (Transaction Reference / Note).
3. Threat Analysis:
   - Cross-checks payee VPA against the Community Threat Registry (`/api/v1/community/lookup`).
   - Evaluates whether display name implies an official organization (e.g. "Electricity Department") while VPA domain is personal (`@ybl`, `@okhdfcbank`).
   - If risk is detected, blocks direct redirection to Google Pay/PhonePe and presents an alert warning the user of potential fund loss.

### C. InterlocBridge (JavaScript Interface)
Exposes native Android methods to the embedded web application:
- `postMessageToNative(jsonPayload: String)`: Allows Web UI to request native actions (trigger haptic feedback on dangerous scam detection, copy clean links to clipboard).
- `getDeviceTelemetry()`: Returns battery level, active call status, and accessibility indicators to augment fraud risk scoring.

---

## 5. Security, Privacy & Client Boundary Guarantees

1. Zero Client-Side Secret or Model Exposure:
   - No sensitive API credentials, administrative keys, or proprietary Machine Learning model weights reside on the client device.
   - All text scanning, lookalike domain calculations, and transaction risk scoring occur strictly on the hardened FastAPI backend to prevent reverse-engineering via APK decompilation.
2. Zero Message Recording:
   - Message text shared via the Android Share-Sheet is evaluated in volatile memory and never persisted to storage without explicit user consent via the Report-a-Scam feature.
3. Hash-Salted Identifiers:
   - Any phone numbers or VPAs stored in local caches are hashed using SHA-256 with an application-level salt.
4. Network Security:
   - Enforces HTTPS TLS 1.3 encryption across all communication with `https://interloc.eclipseindia.xyz/`.

---

## 6. Offline UI Caching & Publish ID Synchronization

### A. Publish ID Lifecycle
To guarantee instant, native-speed cold launches (< 100ms) without loading spinners or white screens, the Android client uses a deterministic Publish ID asset synchronization protocol:

```mermaid
flowchart TD
    subgraph BuildRelease ["1. Frontend CI/CD Build & Publish Manifest"]
        B1["Frontend Build (Static Export of /app Route)"]
        B2["Generate Publish ID: pub_YYYYMMDD_XX"]
        B3["Upload Bundle Archive (.zip) & Compute SHA-256"]
        B4["Publish Manifest: GET /api/v1/client/manifest"]
        B1 --> B2 --> B3 --> B4
    end

    subgraph ColdBoot ["2. Android Instant Cold Launch (<100ms)"]
        A1["User Launches Interloc App"]
        A2{"Local Bundle in context.filesDir?"}
        A3["Load Active Bundle via WebViewAssetLoader"]
        A4["Fallback to APK Assets (src/main/assets/www/)"]
        A5["Render UI Shell 100% Offline (Zero White Screen)"]
        A1 --> A2
        A2 -->|"Yes"| A3 --> A5
        A2 -->|"No"| A4 --> A5
    end

    subgraph SilentSync ["3. Background OTA Asset Synchronization"]
        S1["Background Coroutine: Poll GET /api/v1/client/manifest"]
        S2{"remote.publish_id != local.publish_id?"}
        S3["No Action (Bundle is up to date)"]
        S4["Download Update Archive (.zip)"]
        S5["Verify SHA-256 Checksum"]
        S6["Extract to context.filesDir/www/active_bundle/"]
        S7["Update SharedPreferences with New Publish ID"]
        S8["Activate New UI on Next Session"]

        A5 -.->|"Trigger Background Check"| S1
        S1 --> S2
        S2 -->|"No"| S3
        S2 -->|"Yes"| S4 --> S5 --> S6 --> S7 --> S8
    end
```

### B. Offline Experience & Graceful Degradation
1. Offline Interface Availability:
   - All navigation screens, layout shells, historical report views, and awareness micro-lessons remain completely interactive while offline.
   - Emergency contact directories (e.g. national cybercrime reporting helpline 1930) are pre-rendered and accessible without internet.
2. Offline Scan Execution:
   - When an offline user attempts to analyze a message or link:
     - The UI remains completely responsive and non-blocking.
     - The scanner displays a clean status card: "Offline: Connect to network to run live ML threat analysis."
     - As soon as connectivity is restored, the scan executes automatically against the FastAPI service.

### C. Route Scope & APK Isolation
The native Android client is designed strictly as a consumer defense tool:
1. Target Route:
   - `MainActivity.kt` configures the native `WebView` to load the `/app` route exclusively.
   - In offline/cached mode, `WebViewAssetLoader` serves `https://appassets.androidplatform.net/assets/www/index.html` mapped directly to the exported `/app` build.
   - In connected web fallback, the webview defaults to `https://interloc.eclipseindia.xyz/app`.
2. Bundle Exclusion & Clean Footprint:
   - Web-only routes (`/simulator`, `/demo`, `/console`, `/metrics`) and their heavier charting dependencies are explicitly excluded from the Android asset pipeline during the static export.
   - Result: The compiled Android APK maintains an ultra-lean footprint (< 4.5 MB), instant cold boot under 85ms, and zero security exposure to bank switch management endpoints.
