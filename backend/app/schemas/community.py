from typing import Optional
from uuid import UUID
from datetime import datetime
from pydantic import BaseModel, Field


class ThreatReportCreateRequest(BaseModel):
    indicator_type: str = Field(..., description="VPA, PHONE, or URL")
    indicator_value: str = Field(..., min_length=3, max_length=512, description="Target value (UPI ID, phone, or link)")
    category: str = Field(..., description="UTILITY, LOTTERY, JOB, KYC, or OTHER")
    evidence_text: Optional[str] = Field(None, max_length=2000, description="Context or message excerpt")


class ThreatReportResponse(BaseModel):
    id: UUID
    indicator_type: str
    indicator_value: str
    category: str
    evidence_text: Optional[str]
    status: str
    consensus_score: int
    created_at: datetime

    class Config:
        from_attributes = True


class ThreatLookupResponse(BaseModel):
    indicator_type: str
    indicator_value: str
    is_reported: bool
    status: Optional[str] = None
    report_count: int
    consensus_score: int
    category: Optional[str] = None
    latest_report_at: Optional[datetime] = None


class ThreatVoteRequest(BaseModel):
    report_id: UUID
    vote_value: int = Field(..., description="+1 to verify, -1 to dispute")
