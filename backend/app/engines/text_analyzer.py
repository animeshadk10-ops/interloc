import re
import time
from typing import Tuple, Dict, Any, List
from app.schemas.scan import ExtractedEntities, MicroLesson

# Compiled regular expressions for entity extraction
VPA_PATTERN = re.compile(r"[a-zA-Z0-9.\-_]{2,64}@[a-zA-Z]{2,32}")
URL_PATTERN = re.compile(r"https?://(?:www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b(?:[-a-zA-Z0-9()@:%_\+.~#?&//=]*)")
PHONE_PATTERN = re.compile(r"(?:\+91[\s-]?)?[6789]\d{9}")
AMOUNT_PATTERN = re.compile(r"(?:Rs\.?|INR|₹)\s*([\d,]+(?:\.\d{1,2})?)", re.IGNORECASE)

# Scam Typology Keywords
PATTERNS = {
    "UTILITY_DISCONNECTION": [
        "electricity", "power", "disconnection", "disconnected", "bill unpaid",
        "power cut", "bijli", "light cut", "officer", "discom"
    ],
    "KYC_SUSPENSION": [
        "kyc", "pan card", "aadhaar", "block", "blocked", "suspended",
        "deactivated", "update kyc", "sim block", "bank account block"
    ],
    "FAKE_REWARD": [
        "congratulations", "won", "lottery", "cashback", "reward", "prize",
        "lucky draw", "claim", "scratch card", "kbc"
    ],
    "JOB_SCAM": [
        "part time", "work from home", "daily income", "telegram task",
        "youtube like", "earn per day", "daily earn", "hiring"
    ],
    "COLLECT_REQUEST_TRAP": [
        "enter pin to receive", "receive money enter pin", "pin to get",
        "accept payment enter pin", "refund enter pin"
    ]
}

MICRO_LESSONS = {
    "UTILITY_DISCONNECTION": MicroLesson(
        id="lesson_utility_101",
        title="Official Utilities Never Threaten Night-Time Disconnection",
        summary="Government power boards follow a 15-day formal notice procedure before any disconnection.",
        takeaway="Never pay bills via personal UPI IDs or random WhatsApp phone numbers. Always pay through your state electricity portal or banking app.",
        duration_seconds=15
    ),
    "COLLECT_REQUEST_TRAP": MicroLesson(
        id="lesson_upi_pin_101",
        title="UPI PIN is ONLY for Paying Money, Never for Receiving",
        summary="Scammers send 'Collect Requests' or QR codes claiming they are sending you money or a refund.",
        takeaway="You NEVER need to enter your UPI PIN or approve a request to receive funds. Entering your PIN always debits your account.",
        duration_seconds=15
    ),
    "KYC_SUSPENSION": MicroLesson(
        id="lesson_kyc_101",
        title="Banks Never Ask for KYC Updates via WhatsApp or SMS Links",
        summary="Legitimate banks never threaten immediate account suspension via mobile messages with third-party links.",
        takeaway="Visit your official bank branch or log in directly to your official net-banking app. Never click SMS links for KYC.",
        duration_seconds=15
    ),
    "FAKE_REWARD": MicroLesson(
        id="lesson_reward_101",
        title="Unsolicited Rewards and Lottery Fees are Traps",
        summary="Scammers promise large rewards but ask for an initial 'registration fee' or 'processing charge'.",
        takeaway="If you did not enter a contest, you did not win. Never pay money to receive a prize.",
        duration_seconds=15
    ),
    "JOB_SCAM": MicroLesson(
        id="lesson_job_101",
        title="Legitimate Employers Never Charge Advance Fees for Tasks",
        summary="Scammers lure victims with simple tasks like rating hotels or liking videos, then demand prepaid deposits.",
        takeaway="Stop communicating immediately. Any job that asks you to pay money to unlock earnings is fraudulent.",
        duration_seconds=15
    )
}


def extract_entities(text: str) -> ExtractedEntities:
    """Extracts VPAs, URLs, phone numbers, and amounts from text."""
    vpas = list(set(VPA_PATTERN.findall(text)))
    urls = list(set(URL_PATTERN.findall(text)))
    phones = list(set(PHONE_PATTERN.findall(text)))

    amounts = []
    for match in AMOUNT_PATTERN.finditer(text):
        cleaned = match.group(1).replace(",", "")
        try:
            amounts.append(float(cleaned))
        except ValueError:
            pass

    return ExtractedEntities(
        vpas=vpas,
        urls=urls,
        phone_numbers=phones,
        amounts=amounts
    )


def analyze_message_text(text: str, user_locale: str = "en") -> Dict[str, Any]:
    """Evaluates raw message text for scam indicators and entity extraction."""
    start_time = time.perf_counter()
    clean_text = text.lower()
    entities = extract_entities(text)

    # Calculate match frequencies across categories
    category_scores = {}
    for cat, kws in PATTERNS.items():
        matches = [kw for kw in kws if kw in clean_text]
        if matches:
            category_scores[cat] = len(matches)

    # Determine highest matching category
    if category_scores:
        top_category = max(category_scores, key=category_scores.get)
        match_count = category_scores[top_category]
        # Base confidence calculation
        risk_score = min(0.65 + (match_count * 0.10), 0.98)
    else:
        top_category = "LEGITIMATE"
        risk_score = 0.08

    # Escalations based on dangerous compound signals
    if entities.vpas and top_category in ["UTILITY_DISCONNECTION", "KYC_SUSPENSION"]:
        risk_score = min(risk_score + 0.15, 0.99)
    if "enter pin" in clean_text or "upi pin" in clean_text:
        top_category = "COLLECT_REQUEST_TRAP"
        risk_score = 0.95

    # Determine risk tier
    if risk_score >= 0.70:
        risk_tier = "DANGEROUS"
    elif risk_score >= 0.35:
        risk_tier = "SUSPICIOUS"
    else:
        risk_tier = "SAFE"

    # Plain language explanation generation
    if risk_tier == "DANGEROUS":
        if top_category == "UTILITY_DISCONNECTION":
            explanation = "High risk of utility fraud. Scammers use urgent power disconnection threats to coerce quick UPI payments to personal accounts."
        elif top_category == "COLLECT_REQUEST_TRAP":
            explanation = "Critical alert: This message asks for your UPI PIN. Entering your PIN will instantly deduct money from your account."
        elif top_category == "KYC_SUSPENSION":
            explanation = "Dangerous bank impersonation. Official financial institutions do not deactivate accounts via informal text messages."
        else:
            explanation = "High probability of scam. This message exhibits aggressive urgency and unverified payment requests."
    elif risk_tier == "SUSPICIOUS":
        explanation = "Suspicious message. Contains promotional or unverified claims. Do not share personal information or click unknown links."
    else:
        explanation = "No overt scam indicators detected. The text appears standard, but remain cautious with unsolicited links."

    # Multilingual translation for Hinglish if requested
    if user_locale == "hinglish" and risk_tier == "DANGEROUS":
        if top_category == "UTILITY_DISCONNECTION":
            explanation = "Khatarnaak: Yeh fake bijli bill scam hai. Koi bhi government discom personal UPI ID par payment nahi mangti."
        elif top_category == "COLLECT_REQUEST_TRAP":
            explanation = "Rukiye: Paise receive karne ke liye kabhi UPI PIN nahi dalna padta. PIN dalenge toh paise kat jayenge."

    # Suggested payment simulation pre-fill if VPA and amount are available
    suggested_payment = None
    if entities.vpas:
        suggested_payment = {
            "payee_vpa": entities.vpas[0],
            "amount": entities.amounts[0] if entities.amounts else 5000.0,
            "is_new_payee": True,
            "category": top_category
        }

    lesson = MICRO_LESSONS.get(top_category)
    latency_ms = int((time.perf_counter() - start_time) * 1000)

    return {
        "risk_tier": risk_tier,
        "risk_score": round(risk_score, 4),
        "detected_category": top_category,
        "plain_explanation": explanation,
        "extracted_entities": entities,
        "suggested_payment_check": suggested_payment,
        "micro_lesson": lesson,
        "latency_ms": max(latency_ms, 1)
    }
