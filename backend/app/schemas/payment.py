from typing import Optional, Dict, Any
from pydantic import BaseModel, Field
from app.schemas.scan import MicroLesson


class PaymentSimulationRequest(BaseModel):
    payee_vpa: str = Field(..., min_length=3, max_length=255, description="Target UPI ID (e.g. merchant@okaxis)")
    amount: float = Field(..., gt=0.0, description="Transaction amount in INR")
    is_new_payee: bool = Field(True, description="True if paying this VPA for the first time")
    hour_of_day: Optional[int] = Field(None, ge=0, le=23, description="Hour of transaction (0-23 in local time)")
    frequency_in_10m: int = Field(1, ge=1, le=50, description="Count of transfers to this payee in last 10 minutes")
    payee_name: Optional[str] = Field(None, max_length=150, description="Display name if available")
    user_locale: Optional[str] = Field("en", description="Preferred language for guidance: en, hi, hinglish")


class RiskFactorBreakdown(BaseModel):
    amount_factor: float
    new_payee_factor: float
    time_anomaly_factor: float
    velocity_factor: float
    registry_blacklist_factor: float


class PaymentSimulationResponse(BaseModel):
    risk_tier: str = Field(..., description="SAFE, SUSPICIOUS, or DANGEROUS")
    risk_score: float = Field(..., ge=0.0, le=1.0, description="Unified risk score from 0.0 to 1.0")
    plain_explanation: str = Field(..., description="Non-technical plain language explanation")
    action_recommendation: str = Field(..., description="PROCEED, VERIFY_IDENTITY, or ABORT_TRANSACTION")
    factors: RiskFactorBreakdown
    technical_attribution: Optional[Dict[str, Any]] = Field(None, description="SHAP and graph features for technical audit")
    micro_lesson: Optional[MicroLesson] = None
    latency_ms: int
