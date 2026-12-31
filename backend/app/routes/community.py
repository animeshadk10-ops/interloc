import uuid
from typing import List, Optional
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc

from app.db.session import get_db
from app.db.models import ThreatReport, ThreatVote, User
from app.schemas.community import (
    ThreatReportCreateRequest, ThreatReportResponse,
    ThreatLookupResponse, ThreatVoteRequest
)
from app.services.auth import get_optional_user, get_current_user

router = APIRouter(prefix="/community", tags=["Community Threat Registry"])


@router.post("/report", response_model=ThreatReportResponse, status_code=status.HTTP_201_CREATED)
async def submit_threat_report(
    payload: ThreatReportCreateRequest,
    current_user: Optional[User] = Depends(get_optional_user),
    db: AsyncSession = Depends(get_db)
):
    """Submits a crowdsourced threat report for a fraudulent VPA, phone, or phishing URL."""
    # Sanitize inputs
    indicator_type = payload.indicator_type.strip().upper()
    if indicator_type not in ["VPA", "PHONE", "URL"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid indicator_type. Must be VPA, PHONE, or URL."
        )

    clean_value = payload.indicator_value.strip().lower()

    # Create new report entry
    report = ThreatReport(
        indicator_type=indicator_type,
        indicator_value=clean_value,
        category=payload.category.upper(),
        evidence_text=payload.evidence_text,
        source="CITIZEN_REPORT",
        status="PENDING",
        consensus_score=1,
        reported_by=current_user.id if current_user else None
    )

    db.add(report)
    await db.commit()
    await db.refresh(report)

    # If reporter is authenticated, record their initial positive vote
    if current_user:
        initial_vote = ThreatVote(
            report_id=report.id,
            user_id=current_user.id,
            vote_value=1
        )
        db.add(initial_vote)
        await db.commit()

    return report


@router.get("/lookup", response_model=ThreatLookupResponse)
async def lookup_threat(
    value: str = Query(..., min_length=3, description="VPA, phone number, or domain to search"),
    indicator_type: Optional[str] = Query(None, description="Optional filter: VPA, PHONE, URL"),
    db: AsyncSession = Depends(get_db)
):
    """Checks whether an indicator exists in the community threat database."""
    clean_val = value.strip().lower()

    query = select(ThreatReport).where(ThreatReport.indicator_value == clean_val)
    if indicator_type:
        query = query.where(ThreatReport.indicator_type == indicator_type.upper())

    result = await db.execute(query.order_by(desc(ThreatReport.created_at)))
    reports = result.scalars().all()

    if not reports:
        return ThreatLookupResponse(
            indicator_type=indicator_type or "UNKNOWN",
            indicator_value=clean_val,
            is_reported=False,
            report_count=0,
            consensus_score=0
        )

    # Aggregate status
    verified = any(r.status == "VERIFIED" for r in reports)
    total_consensus = sum(r.consensus_score for r in reports)
    latest = reports[0]

    return ThreatLookupResponse(
        indicator_type=latest.indicator_type,
        indicator_value=clean_val,
        is_reported=True,
        status="VERIFIED" if verified else latest.status,
        report_count=len(reports),
        consensus_score=total_consensus,
        category=latest.category,
        latest_report_at=latest.created_at
    )


@router.post("/vote")
async def vote_threat_report(
    payload: ThreatVoteRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Submits a verification vote (+1 or -1) to prevent false positives and build consensus."""
    if payload.vote_value not in [1, -1]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Vote value must be +1 (confirm scam) or -1 (dispute scam)."
        )

    # Check report existence
    report_query = select(ThreatReport).where(ThreatReport.id == payload.report_id)
    result = await db.execute(report_query)
    report = result.scalar_one_or_none()

    if not report:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Threat report not found."
        )

    # Check if user already voted
    existing_vote_query = select(ThreatVote).where(
        ThreatVote.report_id == payload.report_id,
        ThreatVote.user_id == current_user.id
    )
    result = await db.execute(existing_vote_query)
    existing_vote = result.scalar_one_or_none()

    if existing_vote:
        if existing_vote.vote_value == payload.vote_value:
            return {"message": "Vote already recorded with same value.", "consensus_score": report.consensus_score}
        # Update vote
        report.consensus_score += (payload.vote_value - existing_vote.vote_value)
        existing_vote.vote_value = payload.vote_value
    else:
        new_vote = ThreatVote(
            report_id=payload.report_id,
            user_id=current_user.id,
            vote_value=payload.vote_value
        )
        db.add(new_vote)
        report.consensus_score += payload.vote_value

    # Consensus Promotion: if consensus score >= 3, automatically mark VERIFIED
    if report.consensus_score >= 3 and report.status == "PENDING":
        report.status = "VERIFIED"
        report.verified_at = datetime.now(timezone.utc)
    elif report.consensus_score <= -2:
        report.status = "REJECTED"

    await db.commit()
    await db.refresh(report)

    return {
        "message": "Vote recorded successfully.",
        "report_id": report.id,
        "consensus_score": report.consensus_score,
        "status": report.status
    }


@router.get("/recent", response_model=List[ThreatReportResponse])
async def list_recent_reports(
    limit: int = Query(20, ge=1, le=100),
    status_filter: Optional[str] = Query(None, description="PENDING, VERIFIED, REJECTED"),
    db: AsyncSession = Depends(get_db)
):
    """Lists recent crowdsourced threat submissions for the community radar feed."""
    query = select(ThreatReport)
    if status_filter:
        query = query.where(ThreatReport.status == status_filter.upper())

    result = await db.execute(query.order_by(desc(ThreatReport.created_at)).limit(limit))
    reports = result.scalars().all()
    return reports
