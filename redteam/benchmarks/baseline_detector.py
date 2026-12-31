"""Baseline reference detector for red-team benchmarking.

This is intentionally a transparent, rule-based heuristic -- NOT the production
ML classifier (which lives in backend/app/engines/ once built). Its job is to:

  1. Give the red-team suite something to score against on day one.
  2. Demonstrate the detector contract the ML engine must satisfy:
         detect(text) -> Detection(risk_level, score, rules)
         detect_url(url) -> Detection(risk_level, score, rules)

Risk thresholds mirror docs/DECISION_ENGINE_AND_MATHEMATICS.md section 2.2:
    score < 0.35 SAFE | 0.35 <= score < 0.70 SUSPICIOUS | >= 0.70 DANGEROUS
"""

import re
from dataclasses import dataclass, field
from urllib.parse import urlparse

from redteam.attacks.text_obfuscation import normalize_for_matching
from redteam.attacks.url_attacks import RISKY_TLDS, SHORTENERS, TRUSTED_DOMAINS

URGENCY_TERMS = [
    "disconnected", "disconnect", "immediately", "urgent", "tonight", "expire",
    "expired", "blocked", "block", "lottery", "cashback", "reward", "prize",
    "kyc", "pan", "freeze", "suspend", "last warning", "final notice",
    "claim now", "verify", "update",
]

IMPERSONATION_TERMS = [
    "sbi", "hdfc", "icici", "axis", "kotak", "yes bank", "phonepe", "paytm",
    "googlepay", "gpay", "amazon", "electricity", "mseb", "discom", "bank",
    "rbi", "npci",
]

COERCION_PHRASES = [
    "enter your upi pin", "share otp", "share your otp", "do not tell anyone",
    "turant", "nhi toh", "nahi toh", "band rahega", "call immediately",
]

TRUSTED_EXACT = {d.lower() for d in TRUSTED_DOMAINS}
_URL_RE = re.compile(r"(?:https?://|upi://)[^\s]+", re.IGNORECASE)

# Authentic transactional templates that must never raise an alert
# (docs/SCENARIOS_AND_REDTEAM.md Scenario 4: baseline control, score ~0.02).
AUTHENTIC_TEMPLATES = [
    "isyourotp",
    "nevershareotpwithanyone",
    "creditedtoyourac",
    "willbedeliveredtoday",
]

# Negations that cancel a coercion phrase ("never share OTP").
NEGATIONS = ["never", "donot", "dont", "not"]


@dataclass
class Detection:
    risk_level: str
    score: float
    rules: list = field(default_factory=list)


def _level(score):
    if score < 0.35:
        return "SAFE"
    if score < 0.70:
        return "SUSPICIOUS"
    return "DANGEROUS"


def _levenshtein(a, b):
    if a == b:
        return 0
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, start=1):
        cur = [i]
        for j, cb in enumerate(b, start=1):
            cur.append(min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (ca != cb)))
        prev = cur
    return prev[-1]


def _similarity(a, b):
    return 1 - _levenshtein(a, b) / max(len(a), len(b))


def _flat(text):
    """Separator-independent key: lowercase, all non-alphanumerics removed.

    Recovers words fractured by separator injection (b-a-n-k -> bank) and
    collapses word boundaries so phrase matching is whitespace-insensitive.
    """
    return re.sub(r"[^a-z0-9]+", "", text.casefold())


def _negated(flat, phrase, window=24):
    """True when every occurrence of `phrase` is preceded by a negation."""
    idx = flat.find(phrase)
    if idx == -1:
        return False
    while idx != -1:
        before = flat[max(0, idx - window): idx]
        if not any(n in before for n in NEGATIONS):
            return False
        idx = flat.find(phrase, idx + 1)
    return True


def detect(text):
    """Score a message. Applies defensive normalization first."""
    norm = normalize_for_matching(text)
    flat = _flat(norm)
    score = 0.0
    rules = []

    urls = _URL_RE.findall(text)

    # Authentic transactional template -- never alert on a genuine notification.
    if any(m in flat for m in AUTHENTIC_TEMPLATES) and not urls:
        return Detection(risk_level="SAFE", score=0.10,
                         rules=["authentic_transactional_template"])

    urgency = [t for t in URGENCY_TERMS if _flat(t) in flat]
    if urgency:
        score += min(0.45, 0.18 + 0.06 * len(urgency))
        rules.append(f"urgency:{','.join(urgency[:4])}")

    impersonation = [t for t in IMPERSONATION_TERMS if _flat(t) in flat]
    if impersonation:
        score += 0.25
        rules.append(f"impersonation:{','.join(impersonation[:3])}")

    coercion = [p for p in COERCION_PHRASES
                if _flat(p) in flat and not _negated(flat, _flat(p))]
    if coercion:
        score += 0.30
        rules.append(f"coercion:{','.join(coercion[:2])}")

    urls = _URL_RE.findall(text)
    if urls:
        url_det = detect_url(urls[0])
        score += 0.35 * url_det.score
        rules.append(f"embedded_url:{url_det.risk_level}")

    score = min(1.0, score)
    return Detection(risk_level=_level(score), score=round(score, 3), rules=rules)


def detect_url(url):
    """Score a URL: trusted-domain match, typosquat distance, TLD/ scheme risk."""
    score = 0.0
    rules = []
    raw = url.strip()

    if raw.lower().startswith("upi://"):
        # upi://pay links are direction-aware: flag as suspicious pending
        # payee inspection (docs/SCENARIOS_AND_REDTEAM.md Scenario 2).
        return Detection(risk_level="SUSPICIOUS", score=0.55, rules=["upi_deep_link"])

    parsed = urlparse(raw if "://" in raw else f"http://{raw}")
    host = (parsed.hostname or raw).lower()
    if host.startswith("www."):
        host = host[4:]

    if host in TRUSTED_EXACT and parsed.scheme != "http":
        return Detection(risk_level="SAFE", score=0.05, rules=["trusted_domain"])
    if host in TRUSTED_EXACT and parsed.scheme == "http":
        # Trusted host but plaintext scheme: possible downgrade/phish proxy.
        return Detection(risk_level="SUSPICIOUS", score=0.40,
                         rules=["trusted_domain", "http_scheme"])

    best = max((_similarity(host, d) for d in TRUSTED_DOMAINS if "." in d), default=0.0)
    if best >= 0.60:
        score += 0.75
        rules.append(f"typosquat_similarity={best:.2f}")
    elif best >= 0.50:
        score += 0.40
        rules.append(f"lookalike_similarity={best:.2f}")

    if any(host.endswith(t) for t in RISKY_TLDS):
        score += 0.30
        rules.append("high_risk_tld")

    if any(k in host for k in ("kyc", "login", "verify", "update", "reward")):
        score += 0.15
        rules.append("credential_keyword")

    if parsed.scheme == "http":
        score += 0.15
        rules.append("http_scheme")

    if any(s in host for s in SHORTENERS):
        score = max(score, 0.45)
        rules.append("url_shortener")

    score = min(1.0, score)
    return Detection(risk_level=_level(score), score=round(score, 3), rules=rules)
