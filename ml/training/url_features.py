"""
url_features.py
----------------
SINGLE SOURCE OF TRUTH for URL feature extraction. Both the training data
generator and the orchestrator's live inference call THIS SAME function, so
the feature vector at inference time is guaranteed to match what the model
was trained on (this was the "train/inference feature skew" bug in the
original plan -- inventing a fresh 4-feature extractor at inference time
that didn't match whatever columns the training CSV actually had).

FEATURE_COLUMNS defines the exact column order the model expects; always
build the inference-time row as a DataFrame with these columns in this
order.
"""

import re
import Levenshtein
from urllib.parse import urlparse

# Team Lead Requirement: Top Trusted Financial Institutions
TRUSTED_DOMAINS = [
    "hdfcbank.com", "onlinesbi.sbi", "icicibank.com", 
    "axisbank.com", "pnbindia.in", "kotak.com", 
    "bankofbaroda.in", "indusind.com", "yesbank.in", 
    "paytm.com", "phonepe.com", "gpay.com", "npci.org.in", "sbi.co.in"
]

# Defines the exact column order the model expects at inference time
FEATURE_COLUMNS = [
    "is_lookalike", "is_trusted", "url_length", "num_dots", 
    "num_hyphens", "num_subdomains", "has_ip_address", "has_at_symbol", 
    "https_present", "num_digits", "domain_length", "suspicious_tld"
]

def extract_url_features(url):
    features = {}
    if not url.startswith("http"):
        url = "http://" + url
    parsed = urlparse(url)
    domain = parsed.netloc.lower()
    
    domain_parts = domain.split('.')
    
    # Fix for Indian Domains: Don't strip the brand from .co.in / .org.in
    if len(domain_parts) >= 3 and domain_parts[-2] in ["co", "org", "gov", "ac", "net"] and domain_parts[-1] == "in":
        base_domain = ".".join(domain_parts[-3:])
    else:
        base_domain = ".".join(domain_parts[-2:]) if len(domain_parts) >= 2 else domain
    
    # Levenshtein Distance Matching
    min_dist = 999
    is_exact_match = 0
    for trusted in TRUSTED_DOMAINS:
        dist = Levenshtein.distance(base_domain, trusted)
        if dist < min_dist:
            min_dist = dist
        if dist == 0:
            is_exact_match = 1
            
    features["is_lookalike"] = 1 if 0 < min_dist <= 2 else 0
    features["is_trusted"] = is_exact_match
    
    # Lexical Features
    features["url_length"] = len(url)
    features["num_dots"] = url.count(".")
    features["num_hyphens"] = url.count("-")
    features["num_subdomains"] = max(0, len(domain_parts) - 2)
    features["has_ip_address"] = 1 if re.search(r'\d+\.\d+\.\d+\.\d+', domain) else 0
    features["has_at_symbol"] = 1 if "@" in url else 0
    features["https_present"] = 1 if parsed.scheme == "https" else 0
    features["num_digits"] = sum(c.isdigit() for c in url)
    features["domain_length"] = len(domain)
    
    suspicious_tlds = ['.tk', '.xyz', '.info', '.top', '.pw', '.cc']
    features["suspicious_tld"] = 1 if any(domain.endswith(tld) for tld in suspicious_tlds) else 0
    
    return features