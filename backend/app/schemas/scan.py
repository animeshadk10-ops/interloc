from typing import List, Optional
from pydantic import BaseModel, Field


class ExtractedEntities(BaseModel):
    vpas: List[str] = Field(default_factory=list, description="Extracted UPI IDs")
    urls: List[str] = Field(default_factory=list, description="Extracted website links")
    phone_numbers: List[str] = Field(default_factory=list, description="Extracted phone numbers")
    amounts: List[float] = Field(default_factory=list, description="Extracted monetary amounts")


class MicroLesson(BaseModel):
    id: str
    title: str
    summary: str
    takeaway: str
    duration_seconds: int = 15


class MessageScanRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=5000, description="Raw message text (SMS or WhatsApp)")
    source_sender: Optional[str] = Field(None, max_length=50, description="Sender ID header if available")
    user_locale: Optional[str] = Field("en", description="Preferred language: en, hi, hinglish")


class MessageScanResponse(BaseModel):
    risk_tier: str = Field(..., description="SAFE, SUSPICIOUS, or DANGEROUS")
    risk_score: float = Field(..., ge=0.0, le=1.0, description="Confidence score from 0.0 to 1.0")
    detected_category: str = Field(..., description="Scam typology classification")
    plain_explanation: str = Field(..., description="Non-technical plain language explanation")
    extracted_entities: ExtractedEntities
    suggested_payment_check: Optional[dict] = Field(None, description="Pre-filled payment vector if VPA and amount found")
    micro_lesson: Optional[MicroLesson] = None
    latency_ms: int


class UrlScanRequest(BaseModel):
    url: str = Field(..., min_length=3, max_length=2048, description="Web address to analyze")


class UrlScanResponse(BaseModel):
    risk_tier: str = Field(..., description="SAFE, SUSPICIOUS, or DANGEROUS")
    risk_score: float = Field(..., ge=0.0, le=1.0)
    domain: str
    is_lookalike: bool
    impersonated_brand: Optional[str] = None
    is_blacklisted: bool
    suspicious_tld: bool
    plain_explanation: str
    latency_ms: int
