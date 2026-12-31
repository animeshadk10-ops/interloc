import time
import re
from urllib.parse import urlparse
from typing import Dict, Any, Optional

LEGITIMATE_BRANDS = {
    "sbi": ["onlinesbi.sbi", "sbi.co.in"],
    "hdfc": ["hdfcbank.com"],
    "icici": ["icicibank.com"],
    "axis": ["axisbank.com"],
    "paytm": ["paytm.com"],
    "phonepe": ["phonepe.com"],
    "googlepay": ["pay.google.com"],
    "bhim": ["bhimupi.org.in"],
    "npci": ["npci.org.in"],
    "airtel": ["airtel.in"],
    "jio": ["jio.com"]
}

SUSPICIOUS_TLDS = {
    "top", "xyz", "club", "work", "icu", "buzz", "cam", "vip", "fit",
    "rest", "gq", "cf", "ml", "cc", "tk", "click", "link", "live"
}

IP_PATTERN = re.compile(r"^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$")


def levenshtein_distance(s1: str, s2: str) -> int:
    """Computes Levenshtein edit distance between two strings."""
    if len(s1) < len(s2):
        return levenshtein_distance(s2, s1)
    if len(s2) == 0:
        return len(s1)

    previous_row = range(len(s2) + 1)
    for i, c1 in enumerate(s1):
        current_row = [i + 1]
        for j, c2 in enumerate(s2):
            insertions = previous_row[j + 1] + 1
            deletions = current_row[j] + 1
            substitutions = previous_row[j] + (c1 != c2)
            current_row.append(min(insertions, deletions, substitutions))
        previous_row = current_row

    return previous_row[-1]


def analyze_url(raw_url: str) -> Dict[str, Any]:
    """Inspects a URL for domain lookalikes, suspicious TLDs, and phishing patterns."""
    start_time = time.perf_counter()

    # Prepend scheme if missing for safe parsing
    if not raw_url.startswith(("http://", "https://")):
        raw_url = "https://" + raw_url

    parsed = urlparse(raw_url)
    hostname = (parsed.hostname or "").lower()

    if not hostname:
        return {
            "risk_tier": "DANGEROUS",
            "risk_score": 0.95,
            "domain": "",
            "is_lookalike": False,
            "impersonated_brand": None,
            "is_blacklisted": False,
            "suspicious_tld": False,
            "plain_explanation": "Malformed URL: Unable to parse a valid domain host.",
            "latency_ms": 1
        }

    # Extract TLD
    parts = hostname.split(".")
    tld = parts[-1] if len(parts) > 1 else ""
    is_suspicious_tld = tld in SUSPICIOUS_TLDS
    is_ip = bool(IP_PATTERN.match(hostname))
    is_punycode = hostname.startswith("xn--") or ".xn--" in hostname

    # Brand Impersonation / Lookalike Analysis
    is_lookalike = False
    impersonated_brand: Optional[str] = None

    for brand, legit_domains in LEGITIMATE_BRANDS.items():
        # If hostname matches official legitimate domain, skip
        if any(hostname == ld or hostname.endswith("." + ld) for ld in legit_domains):
            continue

        # Look for brand keyword inside unofficial hostname
        if brand in hostname:
            is_lookalike = True
            impersonated_brand = brand
            break

        # Fuzzy check: sub-domain or primary domain distance
        primary_domain = parts[-2] if len(parts) >= 2 else parts[0]
        if levenshtein_distance(brand, primary_domain) == 1 and len(brand) >= 4:
            is_lookalike = True
            impersonated_brand = brand
            break

    # Risk Scoring Formula
    risk_score = 0.05
    reasons = []

    if is_ip:
        risk_score += 0.80
        reasons.append("The link points directly to a raw numeric IP address instead of a recognized organization domain.")

    if is_punycode:
        risk_score += 0.60
        reasons.append("The link uses Punycode/internationalized characters, a common technique for deceiving victims with lookalike alphabets.")

    if is_lookalike:
        risk_score += 0.70
        reasons.append(f"Domain appears to impersonate '{impersonated_brand.upper()}'. This is not an official domain authorized by the institution.")

    if is_suspicious_tld:
        risk_score += 0.25
        reasons.append(f"The web address ends in a high-risk generic extension (.{tld}) frequently leveraged by disposable phishing campaigns.")

    risk_score = min(risk_score, 0.99)

    # Risk Tier Assignment
    if risk_score >= 0.70:
        risk_tier = "DANGEROUS"
        explanation = "Dangerous phishing site. " + " ".join(reasons)
    elif risk_score >= 0.35:
        risk_tier = "SUSPICIOUS"
        explanation = "Suspicious web address. " + (" ".join(reasons) if reasons else "Proceed with caution. Verify the sender before entering credentials.")
    else:
        risk_tier = "SAFE"
        explanation = f"Domain '{hostname}' does not show overt spoofing or suspicious characteristics."

    latency_ms = int((time.perf_counter() - start_time) * 1000)

    return {
        "risk_tier": risk_tier,
        "risk_score": round(risk_score, 4),
        "domain": hostname,
        "is_lookalike": is_lookalike,
        "impersonated_brand": impersonated_brand,
        "is_blacklisted": False,
        "suspicious_tld": is_suspicious_tld,
        "plain_explanation": explanation,
        "latency_ms": max(latency_ms, 1)
    }
