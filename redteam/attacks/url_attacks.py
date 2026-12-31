"""URL / domain adversarial generators.

Implements docs/SCENARIOS_AND_REDTEAM.md section 3.2:
  * Typosquatting variants of trusted financial domains
  * Homoglyph (Cyrillic) domain attacks
  * Multi-hop redirect chaining (bit.ly -> tinyurl -> ... -> payload)
  * Subdomain traps and scheme downgrades
"""

import random

# Trusted Indian financial + payment-gateway domains (spec targets top-50;
# this is the working subset the URL inspector is validated against today).
TRUSTED_DOMAINS = [
    "sbi.co.in",
    "onlinesbi.sbi",
    "hdfcbank.com",
    "icicibank.com",
    "axisbank.co.in",
    "bankofbaroda.co.in",
    "kotakbank.in",
    "yesbank.in",
    "indusind.com",
    "pnbindia.in",
    "idfcfirstbank.com",
    "federalbank.co.in",
    "phonepe.com",
    "paytm.com",
    "bajajfinserv.in",
    "ybl",
    "okaxis",
    "payubiz.com",
    "rbi.org.in",
    "npci.org.in",
    "upi.gov.in",
]

RISKY_TLDS = [".top", ".xyz", ".click", ".loan", ".work", ".info", ".cfd"]
BRAND_TOKENS = ["sbi", "hdfc", "icici", "axis", "phonepe", "paytm", "bob", "kotak"]
KYC_KEYWORDS = ["kyc", "login", "verify", "update", "secure", "reward", "refund"]
SHORTENERS = ["bit.ly", "tinyurl.com", "goo.gl", "t.co", "is.gd"]

_HOMOGLYPH_MAP = {
    "a": "\u0430",
    "c": "\u0441",
    "e": "\u0435",
    "i": "\u0456",
    "o": "\u043e",
    "p": "\u0440",
    "x": "\u0445",
    "y": "\u0443",
}


def _brand_of(domain):
    for brand in sorted(BRAND_TOKENS, key=len, reverse=True):
        if brand in domain.lower():
            return brand
    return domain.split(".")[0].lower()


def typo_variants(domain):
    """Typosquatting candidates: keyword stuffing, hyphenation, TLD swap."""
    brand = _brand_of(domain)
    label = domain.split(".")[0]
    kw = random.choice(KYC_KEYWORDS)
    tld = random.choice(RISKY_TLDS)
    return [
        f"{brand}-{kw}.{tld.lstrip('.')}",
        f"{brand}{kw}.{tld.lstrip('.')}",
        f"{label}-{kw}.top",
        f"{label.replace('sbi', 'sbi5')}.com",
        f"{label}{random.choice('23456789')}.in",
        f"{label}.com.{random.choice(['tk', 'ml', 'cf', 'ga'])}",
        f"{label}-secure-login.xyz",
    ]


def homoglyph_domain(domain):
    """Replace Latin characters with visually identical Cyrillic glyphs.

    Guarantees at least one substitution so every generated sample is a real
    attack (an unmutated domain would be a trusted match, not an attack).
    """
    eligible = [i for i, ch in enumerate(domain) if ch.lower() in _HOMOGLYPH_MAP]
    forced = random.choice(eligible) if eligible else -1
    out = []
    for i, ch in enumerate(domain):
        repl = _HOMOGLYPH_MAP.get(ch.lower())
        out.append(repl if repl and (i == forced or random.random() < 0.5) else ch)
    return "".join(out)


def redirect_chain(final_url, hops=2):
    """Build a multi-hop shortener chain ending at the payload URL."""
    chain = []
    for i in range(hops):
        short = SHORTENERS[i % len(SHORTENERS)]
        chain.append(f"https://{short}/{random.choice('abcdefghij')}{random.randint(100, 999)}")
    chain.append(final_url)
    return chain


def subdomain_trap(domain):
    """Deceptive subdomain: trusted-brand.prepended.attacker-domain."""
    host = domain.split("/")[0]
    return f"{host}.secure-login.{random.choice(['xyz', 'top', 'online'])}"


def scheme_downgrade(url):
    """https -> http downgrade plus credential-harvest path."""
    url = url.replace("https://", "http://")
    return f"{url.rstrip('/')}/login/verify?ref=update"
