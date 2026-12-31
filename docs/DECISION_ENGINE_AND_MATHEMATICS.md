# Interloc Decision Engines & Mathematical Formulations

Project: Interloc
Author: Animesh (animeshadk10-ops)
Repository: https://github.com/animeshadk10-ops/interloc

---

## 1. Overview

Interloc operates two distinct mathematical decision engines:
1. **Consumer Risk Fusion Engine**: Evaluates unstructured messages, links, and crowdsourced intelligence to compute a tri-color risk tier (**Safe**, **Suspicious**, or **Dangerous**) for mobile citizens.
2. **Switch In-Flight Financial Cost Optimizer**: Minimizes institutional balance-sheet loss for banks under the Reserve Bank of India (RBI) digital fraud liability framework.

---

## 2. Consumer Risk Fusion Engine (Client Side)

The consumer risk engine translates technical signals into an explainable, composite risk score:

$$S_{\text{composite}} \in [0, 1]$$

### 2.1. Feature Component Formulation

1. **NLP Text Threat Score ($S_{\text{nlp}}$)**:
   Calibrated probability output from the statistical classifier:
   $$S_{\text{nlp}} = P(\text{Scam} \mid \text{Tokens}) \in [0, 1]$$

2. **URL & Domain Typosquatting Score ($S_{\text{url}}$)**:
   Evaluates normalized Levenshtein similarity against trusted financial domain list $\mathcal{D}$:
   $$\text{Sim}(D_{\text{in}}, D_{\text{target}}) = 1 - \frac{\text{Levenshtein}(D_{\text{in}}, D_{\text{target}})}{\max(|D_{\text{in}}|, |D_{\text{target}}|)}$$
   Combined with domain age penalty:
   $$S_{\text{url}} = \max_{D \in \mathcal{D}} \left[ \text{Sim}(D_{\text{in}}, D) \cdot \mathbb{I}(D_{\text{in}} \ne D) \right] + \text{Penalty}_{\text{age}}(\text{Age}_{\text{days}})$$
   Where:
   $$\text{Penalty}_{\text{age}}(\text{Age}) = \begin{cases} 0.35 & \text{if } \text{Age} < 14 \text{ days} \\ 0.20 & \text{if } 14 \le \text{Age} < 30 \text{ days} \\ 0 & \text{if } \text{Age} \ge 30 \text{ days} \end{cases}$$

3. **Community Threat Multiplier ($C_{\text{threat}}$)**:
   Logarithmic consensus scaling based on report volume $N$:
   $$C_{\text{threat}} = \min\left(1.0, \frac{\ln(N + 1)}{\ln(6)}\right)$$
   *(Reaches maximum 1.0 when 5 or more independent reports are recorded).*

### 2.2. Composite Consumer Risk Score & Thresholds

$$S_{\text{composite}} = \min\left(1.0, \max(S_{\text{nlp}}, S_{\text{url}}) \cdot 0.70 + C_{\text{threat}} \cdot 0.30\right)$$

#### Plain-Language Risk Mapping

| Score Range | Classification | UI Visual Cue | User Action & Guidance |
| :--- | :--- | :--- | :--- |
| $S_{\text{composite}} < 0.35$ | **SAFE** | Green Indicator | Message or link appears authentic. No social engineering triggers detected. |
| $0.35 \le S_{\text{composite}} < 0.70$ | **SUSPICIOUS** | Amber Indicator | Caution advised. Domain is new or message exhibits moderate urgency. Do not share OTPs. |
| $S_{\text{composite}} \ge 0.70$ | **DANGEROUS** | Red Indicator | High risk fraud! Impersonation, collect request trap, or blacklisted domain. Do not proceed. |

---

## 3. Switch In-Flight Financial Cost Optimizer (Bank Side)

When transactions hit the payment switch, banks face an asymmetric trade-off between customer friction and regulatory liability.

### 3.1. RBI Digital Fraud Liability Model

Under the finalized RBI liability framework:
* **Eligibility Cap**: Valid for transaction amounts $L \le 50,000 \text{ INR}$. Transactions exceeding 50,000 INR fall outside automatic compensation rules.
* **Maximum Reimbursement**: $85\%$ of loss or $25,000 \text{ INR}$, whichever is lower.
* **Sending Bank Share**: Sending banks bear a direct $35\%$ share of the payout ($65\%$ absorbed by central mitigation funds).

$$\text{GrossComp}(L) = \begin{cases} \min(0.85 \times L, 25000) & \text{if } L \le 50000 \\ 0 & \text{if } L > 50000 \end{cases}$$

$$\text{Liability}_{\text{bank}}(L) = 0.35 \times \text{GrossComp}(L)$$

### 3.2. Time-Decayed Mule Chain Recoverability Model

Illicit fund propagation through money mule accounts exhibits time-decay physics:

$$R(t, h) = R_0 \cdot \exp(-\lambda \cdot t) \cdot (1 - \delta)^h$$

Where:
* $R_0 = 0.8865$ (Baseline recovery efficiency at initiation time $t=0$).
* $t \ge 0$: Elapsed time in seconds.
* $h \in \{1, 2, 3, 4, 5\}$: Predicted hop depth in the mule network.
* $\lambda = 0.0231 \text{ s}^{-1}$: Continuous time-decay constant (half-life of $\approx 30$ seconds).
* $\delta = 0.22$: Inter-hop leakage commission factor.

### 3.3. Expected Financial Cost Decision Rule

For any in-flight transaction with loss $L$ and estimated fraud probability $P(\text{Fraud})$:

1. **Expected Liability Cost if Approved**:
   $$E[\text{Cost}_{\text{approve}}] = P(\text{Fraud}) \cdot (1 - R(t, h)) \cdot \text{Liability}_{\text{bank}}(L)$$

2. **Expected Cost if Soft-Held (15-Minute Cooling)**:
   $$E[\text{Cost}_{\text{hold}}] = (1 - P(\text{Fraud})) \cdot C_{\text{friction}} + P(\text{Fraud}) \cdot (1 - R(t + 900, h)) \cdot \text{Liability}_{\text{bank}}(L) \cdot (1 - \text{HoldCatchRate})$$

3. **Expected Cost if Blocked**:
   $$E[\text{Cost}_{\text{block}}] = (1 - P(\text{Fraud})) \cdot C_{\text{churn}}$$

#### Action Selection:
$$\text{Action}^* = \arg\min \left( E[\text{Cost}_{\text{approve}}], E[\text{Cost}_{\text{hold}}], E[\text{Cost}_{\text{block}}] \right)$$

This mathematical closed-form ensures that every interception decision is economically justifiable to banking auditors and compliance regulators.
