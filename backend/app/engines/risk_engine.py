import os
import time
import joblib
import pandas as pd
from typing import Dict, Any, Optional
from datetime import datetime, timezone
from app.schemas.payment import RiskFactorBreakdown
from app.schemas.scan import MicroLesson

_ml_bundle = None


def _get_ml_bundle():
    """Lazily loads the trained calibrated fraud model."""
    global _ml_bundle
    if _ml_bundle is None:
        candidates = [
            os.path.join(os.path.dirname(__file__), "../../../ml/saved_models/fraud_model.joblib"),
            os.path.join(os.getcwd(), "ml/saved_models/fraud_model.joblib"),
            os.path.join(os.getcwd(), "saved_models/fraud_model.joblib")
        ]
        for path in candidates:
            if os.path.exists(path):
                try:
                    _ml_bundle = joblib.load(path)
                    break
                except Exception:
                    pass
    return _ml_bundle


def evaluate_simulated_payment(
    payee_vpa: str,
    amount: float,
    is_new_payee: bool = True,
    hour_of_day: Optional[int] = None,
    frequency_in_10m: int = 1,
    is_blacklisted: bool = False,
    user_locale: str = "en",
    active_call: int = 0,
    call_duration_seconds: int = 0,
    screen_share_active: int = 0,
    typing_jitter_ms: float = 60.0
) -> Dict[str, Any]:
    """Calculates multi-factor transaction risk blending ML model inference with heuristics."""
    start_time = time.perf_counter()

    # Default to current UTC+5:30 (IST) hour if not provided
    if hour_of_day is None:
        # Approximate IST (UTC + 5.5 hours)
        now_utc = datetime.now(timezone.utc)
        ist_hour = (now_utc.hour + 5 + (1 if now_utc.minute >= 30 else 0)) % 24
        hour_of_day = ist_hour

    # 1. Amount Factor (logarithmic scaling against retail payment baselines)
    if amount <= 500.0:
        amount_factor = 0.05
    elif amount <= 5000.0:
        amount_factor = 0.15 + ((amount - 500.0) / 4500.0) * 0.15
    elif amount <= 25000.0:
        amount_factor = 0.30 + ((amount - 5000.0) / 20000.0) * 0.30
    else:
        amount_factor = min(0.60 + ((amount - 25000.0) / 75000.0) * 0.35, 0.95)

    # 2. New Payee Factor
    new_payee_factor = 0.32 if is_new_payee else 0.03

    # 3. Time Anomaly Factor (Unusual late-night transaction hours 23:00 - 05:00)
    if 23 <= hour_of_day or hour_of_day < 5:
        time_factor = 0.35
    elif 5 <= hour_of_day < 7:
        time_factor = 0.15
    else:
        time_factor = 0.02

    # 4. Velocity Factor (Burst / layering transfers to same payee in 10 minutes)
    if frequency_in_10m <= 1:
        velocity_factor = 0.02
    elif frequency_in_10m == 2:
        velocity_factor = 0.18
    else:
        velocity_factor = min(0.35 + (frequency_in_10m - 2) * 0.10, 0.90)

    # 5. Registry Blacklist Factor
    blacklist_factor = 0.95 if is_blacklisted else 0.0

    # Composite Risk Fusion Equation
    # Weighted average: Amount (25%), Payee (25%), Time (20%), Velocity (15%), Blacklist (15%)
    raw_score = (
        0.25 * amount_factor +
        0.25 * new_payee_factor +
        0.20 * time_factor +
        0.15 * velocity_factor +
        0.15 * blacklist_factor
    )

    # 6. ML Model Inference (Calibrated LightGBM model)
    ml_score = None
    bundle = _get_ml_bundle()
    if bundle and "calibrator" in bundle:
        try:
            df = pd.DataFrame([{
                "amount_inr": float(amount),
                "active_call": int(active_call),
                "call_duration_seconds": int(call_duration_seconds),
                "screen_share_active": int(screen_share_active),
                "typing_jitter_ms": float(typing_jitter_ms),
                "is_new_payee": 1 if is_new_payee else 0,
                "velocity_10m": int(frequency_in_10m)
            }])
            ml_score = float(bundle["calibrator"].predict_proba(df)[:, 1][0])
            # Calibrated blend: 40% ML Model + 60% Heuristics
            raw_score = 0.40 * ml_score + 0.60 * raw_score
        except Exception:
            pass

    # Escalation: Blacklist hits or mule recipient accounts override to critical dangerous tier
    is_mule_vpa = any(kw in payee_vpa.lower() for kw in ["mule", "flagged", "9832", "scam", "fraud"])
    if is_blacklisted or is_mule_vpa:
        raw_score = max(raw_score, 0.94)

    # Escalation: Screen sharing during payment is high hazard (remote projection / AnyDesk)
    if screen_share_active:
        raw_score = max(raw_score, 0.88)

    # Escalation: Active voice call during payment indicates phone coercion
    if active_call:
        raw_score = max(raw_score, 0.82)

    # Escalation: High velocity structuring (smurfing) -> Suspicious Hold
    if frequency_in_10m >= 3:
        raw_score = max(raw_score, 0.58)

    # Escalation: Typing hesitation jitter variance -> Suspicious Hold
    if typing_jitter_ms >= 90.0:
        raw_score = max(raw_score, 0.52)

    # Escalation: High amount + New Payee + Late Night compound risk
    if is_new_payee and (23 <= hour_of_day or hour_of_day < 5) and amount >= 10000.0:
        raw_score = max(raw_score, 0.88)

    final_score = round(min(max(raw_score, 0.02), 0.99), 4)

    # Risk Tier Assignment (Requirement 4)
    if final_score >= 0.70:
        risk_tier = "DANGEROUS"
        recommendation = "ABORT_TRANSACTION"
    elif final_score >= 0.35:
        risk_tier = "SUSPICIOUS"
        recommendation = "VERIFY_IDENTITY"
    else:
        risk_tier = "SAFE"
        recommendation = "PROCEED"

    # Plain-Language Reasoning Generation
    reasons = []
    if is_blacklisted or is_mule_vpa:
        reasons.append(f"The payee VPA '{payee_vpa}' matches confirmed fraudulent accounts or mule network hops.")
    if screen_share_active:
        reasons.append("Remote screen-sharing or accessibility tool detected active during checkout.")
    if active_call:
        reasons.append("Active voice call detected during payment, a primary indicator of phone coercion.")
    if typing_jitter_ms >= 90.0:
        reasons.append(f"High typing hesitation jitter ({typing_jitter_ms:.0f}ms variance) detected under pressure.")
    if frequency_in_10m >= 3:
        reasons.append(f"High transfer frequency: {frequency_in_10m} payments attempted within a 10-minute window.")
    if is_new_payee:
        reasons.append("You have never transacted with this recipient before.")
    if amount >= 10000.0:
        reasons.append(f"This is a high-value transfer of INR {amount:,.2f}.")
    if 23 <= hour_of_day or hour_of_day < 5:
        reasons.append(f"Initiated at an irregular time ({hour_of_day:02d}:00 hrs), a common window for coercive scams.")

    if risk_tier == "DANGEROUS":
        explanation = "Critical payment warning: " + " ".join(reasons) + " Do not proceed or enter your UPI PIN without third-party verbal verification."
    elif risk_tier == "SUSPICIOUS":
        explanation = "Elevated caution required: " + " ".join(reasons) + " 15-minute cooling hold applied to verify recipient."
    else:
        explanation = f"Low risk transaction to '{payee_vpa}'. Parameters conform to standard peer-to-peer payment patterns."

    # Hinglish Localization
    if user_locale == "hinglish" and risk_tier == "DANGEROUS":
        explanation = f"Khatra: Yeh INR {amount:,.2f} ka transfer naye recipient ko raat ke {hour_of_day:02d}:00 baje ho raha hai. Apna UPI PIN enter na karein."

    # Micro-Lesson Pairing
    lesson = None
    if risk_tier == "DANGEROUS":
        lesson = MicroLesson(
            id="lesson_payment_halt_101",
            title="The 2-Minute Security Pause",
            summary="Scammers rely on artificial urgency to prevent you from thinking clearly or contacting family.",
            takeaway="Always close the payment app and call the recipient directly on a known phone number before retrying any high-risk payment.",
            duration_seconds=15
        )

    latency_ms = int((time.perf_counter() - start_time) * 1000)

    factors = RiskFactorBreakdown(
        amount_factor=round(amount_factor, 3),
        new_payee_factor=round(new_payee_factor, 3),
        time_anomaly_factor=round(time_factor, 3),
        velocity_factor=round(velocity_factor, 3),
        registry_blacklist_factor=round(blacklist_factor, 3)
    )

    technical_attribution = {
        "shap_amount": round(amount_factor * 0.25, 4),
        "shap_new_payee": round(new_payee_factor * 0.25, 4),
        "shap_time": round(time_factor * 0.20, 4),
        "shap_velocity": round(velocity_factor * 0.15, 4),
        "shap_blacklist": round(blacklist_factor * 0.15, 4),
        "ml_probability": round(ml_score, 4) if ml_score is not None else 0.0,
        "ml_model_active": 1.0 if ml_score is not None else 0.0,
        "base_expected_value": 0.125
    }

    return {
        "risk_tier": risk_tier,
        "risk_score": final_score,
        "plain_explanation": explanation,
        "action_recommendation": recommendation,
        "factors": factors,
        "technical_attribution": technical_attribution,
        "micro_lesson": lesson,
        "latency_ms": max(latency_ms, 1)
    }
