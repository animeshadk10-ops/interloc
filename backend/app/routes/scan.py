from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from app.db.session import get_db
from app.db.models import ThreatReport
from app.schemas.scan import (
    MessageScanRequest, MessageScanResponse, UrlScanRequest, UrlScanResponse
)
from app.schemas.payment import (
    PaymentSimulationRequest, PaymentSimulationResponse
)
from app.engines.text_analyzer import analyze_message_text
from app.engines.url_analyzer import analyze_url
from app.engines.risk_engine import evaluate_simulated_payment

router = APIRouter(prefix="/scan", tags=["Scanning & Detection"])


@router.post("/message", response_model=MessageScanResponse)
@router.post("/text", response_model=MessageScanResponse)
async def scan_message(
    payload: MessageScanRequest
):
    """Analyzes raw SMS or WhatsApp text for scam typologies and extracts financial entities."""
    result = analyze_message_text(payload.text, user_locale=payload.user_locale or "en")
    return result


@router.post("/url", response_model=UrlScanResponse)
async def scan_url(
    payload: UrlScanRequest,
    db: AsyncSession = Depends(get_db)
):
    """Inspects web addresses for lookalike domains, suspicious TLDs, and blacklist records."""
    analysis = analyze_url(payload.url)

    # Check if domain or full URL exists in community threat registry
    domain = analysis["domain"]
    query = select(func.count(ThreatReport.id)).where(
        ThreatReport.indicator_type == "URL",
        ThreatReport.indicator_value.ilike(f"%{domain}%"),
        ThreatReport.status == "VERIFIED"
    )
    result = await db.execute(query)
    verified_count = result.scalar() or 0

    if verified_count > 0:
        analysis["is_blacklisted"] = True
        analysis["risk_tier"] = "DANGEROUS"
        analysis["risk_score"] = 0.99
        analysis["plain_explanation"] = (
            f"Confirmed phishing site: '{domain}' has {verified_count} verified citizen scam reports on record. "
            + analysis["plain_explanation"]
        )

    return analysis


@router.post("/payment", response_model=PaymentSimulationResponse)
async def scan_payment_simulation(
    payload: PaymentSimulationRequest,
    db: AsyncSession = Depends(get_db)
):
    """Evaluates transaction risk on a simulated payment request (Requirement 3 & 4)."""
    # Check if target VPA has confirmed reports in community registry
    clean_vpa = payload.payee_vpa.strip().lower()
    query = select(func.count(ThreatReport.id)).where(
        ThreatReport.indicator_type == "VPA",
        ThreatReport.indicator_value.ilike(clean_vpa),
        ThreatReport.status == "VERIFIED"
    )
    result = await db.execute(query)
    verified_reports = result.scalar() or 0
    is_blacklisted = verified_reports > 0

    evaluation = evaluate_simulated_payment(
        payee_vpa=clean_vpa,
        amount=payload.amount,
        is_new_payee=payload.is_new_payee,
        hour_of_day=payload.hour_of_day,
        frequency_in_10m=payload.frequency_in_10m,
        is_blacklisted=is_blacklisted,
        user_locale=payload.user_locale or "en"
    )

    return evaluation
