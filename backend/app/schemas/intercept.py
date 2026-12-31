from typing import Optional, Dict, Any
from datetime import datetime
from pydantic import BaseModel, Field


class PayerDetail(BaseModel):
    account_id: Optional[str] = None
    vpa: Optional[str] = None
    phone: Optional[str] = None
    device_id: Optional[str] = None


class PayeeDetail(BaseModel):
    account_id: Optional[str] = None
    vpa: Optional[str] = None
    ifsc: Optional[str] = None


class TelemetryDetail(BaseModel):
    active_call: Optional[bool] = False
    call_duration_seconds: Optional[int] = 0
    call_ended_seconds_ago: Optional[int] = None
    screen_share_active: Optional[bool] = False
    accessibility_service_enabled: Optional[bool] = False
    typing_speed_wpm: Optional[int] = 45
    typing_jitter_ms: Optional[float] = 60.0
    is_new_payee_for_payer: Optional[bool] = False
    transactions_in_last_10m: Optional[int] = 1


class SwitchInterceptRequest(BaseModel):
    # Standard switch format
    tx_hash: Optional[str] = Field(None, max_length=128, description="Unique NPCI / Switch transaction reference")
    remitter_vpa: Optional[str] = Field(None, max_length=255, description="Sender UPI ID")
    beneficiary_vpa: Optional[str] = Field(None, max_length=255, description="Receiver UPI ID")
    amount: Optional[float] = Field(None, gt=0.0, description="Rupee amount")
    
    # Frontend simulator nested format
    transaction_id: Optional[str] = None
    payer: Optional[PayerDetail] = None
    payee: Optional[PayeeDetail] = None
    amount_inr: Optional[float] = None
    telemetry: Optional[TelemetryDetail] = None
    
    timestamp: Optional[datetime] = None
    channel: str = Field("UPI", description="UPI, IMPS, or NETBANKING")
    device_fingerprint: Optional[str] = Field(None, max_length=128)


class SwitchInterceptResponse(BaseModel):
    decision: str = Field(..., description="ALLOW, HOLD, or BLOCK (or APPROVE, SOFT_HOLD, BLOCK)")
    risk_score: float = Field(..., ge=0.0, le=1.0)
    risk_tier: str = Field(..., description="SAFE, SUSPICIOUS, or DANGEROUS")
    reason_code: str = Field(..., description="Machine-readable rule/SHAP trigger code")
    shap_attribution: Dict[str, float] = Field(default_factory=dict, description="SHAP feature attribution weights")
    mule_cluster_risk: float = Field(0.0, ge=0.0, le=1.0)
    latency_ms: int
    sla_compliant: bool = True
    transaction_id: Optional[str] = None
    risk_assessment: Optional[Dict[str, Any]] = None

