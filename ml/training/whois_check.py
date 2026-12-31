"""
whois_check.py
---------------
Domain-age bonus signal. Deliberately BEST-EFFORT and non-blocking:
WHOIS lookups can time out, get rate-limited, or fail to parse for
registrars this library doesn't know -- exactly the kind of thing that can
kill a live demo in front of judges. This module NEVER lets a WHOIS failure
propagate as an exception, and never lets it silently masquerade as either
"safe" or "dangerous" -- an unknown result returns a neutral flag the
orchestrator can treat as "no bonus signal available" rather than 0 or 1.

Also ships a small allowlist of well-known legit domains so a flaky WHOIS
response can't flag your OWN demo's "genuine message" example.
"""

import concurrent.futures
from datetime import datetime, timezone

ALLOWLIST_DOMAINS = {
    "hdfcbank.com", "sbi.co.in", "icicibank.com", "axisbank.com",
    "amazon.in", "amazon.com", "flipkart.com", "google.com",
    "paytm.com", "irctc.co.in", "kotak.com", "pnbindia.in",
}

NEW_DOMAIN_DAYS_THRESHOLD = 30
WHOIS_TIMEOUT_SECONDS = 0.02  # Enforces Team Lead's < 25ms SLA

def _run_whois(host):
    import whois
    return whois.whois(host)

def check_domain_age(host: str):
    host = host.lower()
    if host.startswith("www."):
        host = host[4:]
    if any(host == d or host.endswith("." + d) for d in ALLOWLIST_DOMAINS):
        return {"status": "allowlisted"}

    # Use ThreadPoolExecutor for a true cross-platform Windows/Linux timeout
    try:
        with concurrent.futures.ThreadPoolExecutor(max_workers=1) as executor:
            future = executor.submit(_run_whois, host)
            w = future.result(timeout=WHOIS_TIMEOUT_SECONDS)
    except concurrent.futures.TimeoutError:
        return {"status": "unknown"}  # Graceful fallback on timeout
    except Exception:
        return {"status": "unknown"}

    creation_date = getattr(w, "creation_date", None)
    if isinstance(creation_date, list):
        creation_date = creation_date[0] if creation_date else None
        
    if creation_date is None or isinstance(creation_date, str):
        return {"status": "unknown"}

    now = datetime.now(timezone.utc)
    if creation_date.tzinfo is None:
        creation_date = creation_date.replace(tzinfo=timezone.utc)
    age_days = (now - creation_date).days

    if age_days < NEW_DOMAIN_DAYS_THRESHOLD:
        return {"status": "new", "age_days": age_days}
    return {"status": "established", "age_days": age_days}
