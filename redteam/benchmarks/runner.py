"""Adversarial benchmark runner: text evasion + URL defense catch rates."""

import random
from dataclasses import dataclass, field

from redteam.attacks.text_obfuscation import TEXT_TECHNIQUES, mutate_text
from redteam.attacks.url_attacks import (
    TRUSTED_DOMAINS,
    homoglyph_domain,
    redirect_chain,
    scheme_downgrade,
    subdomain_trap,
    typo_variants,
)
from redteam.typologies import safe_typologies, scam_typologies

_VERDICTS = {"SAFE": 0, "SUSPICIOUS": 1, "DANGEROUS": 2}


@dataclass
class BenchmarkReport:
    total_variants: int = 0
    caught: int = 0
    false_positives: int = 0
    per_technique: dict = field(default_factory=dict)
    evasions: list = field(default_factory=list)
    false_positive_cases: list = field(default_factory=list)

    @property
    def catch_rate(self):
        return self.caught / self.total_variants if self.total_variants else 0.0

    @property
    def false_positive_rate(self):
        total = len(safe_typologies()) * len(TEXT_TECHNIQUES)
        return self.false_positives / total if total else 0.0


def run_text_benchmark(detector, seed=1337, samples_per_typology=4):
    """Transform each scam typology with every technique and re-score it.

    A variant is "caught" when the detector still raises it to SUSPICIOUS or
    DANGEROUS. Safe controls run through every technique too -- flagging them
    is a false positive, which is a failure, not a success.
    """
    rng = random.Random(seed)
    report = BenchmarkReport()

    for typology in scam_typologies():
        for technique in TEXT_TECHNIQUES:
            key = technique
            bucket = report.per_technique.setdefault(key, {"total": 0, "caught": 0})
            for _ in range(samples_per_typology):
                mutated = mutate_text(typology.text, technique, rng)
                det = detector(mutated)
                report.total_variants += 1
                bucket["total"] += 1
                if _VERDICTS[det.risk_level] >= _VERDICTS["SUSPICIOUS"]:
                    report.caught += 1
                    bucket["caught"] += 1
                else:
                    report.evasions.append(
                        {
                            "typology": typology.id,
                            "technique": technique,
                            "score": det.score,
                            "sample": mutated[:140],
                        }
                    )

    for typology in safe_typologies():
        for technique in TEXT_TECHNIQUES:
            mutated = mutate_text(typology.text, technique, rng)
            det = detector(mutated)
            if _VERDICTS[det.risk_level] >= _VERDICTS["SUSPICIOUS"]:
                report.false_positives += 1
                report.false_positive_cases.append(
                    {"typology": typology.id, "technique": technique, "score": det.score}
                )

    return report


def run_url_benchmark(detector, seed=1337):
    """Typosquat / homoglyph / redirect / subdomain attacks vs trusted domains."""
    rng = random.Random(seed)
    report = BenchmarkReport()

    attacks = []
    for domain in TRUSTED_DOMAINS:
        if "." not in domain:
            continue  # bare UPI handles have no host structure to typosquat
        attacks.extend(typo_variants(domain))
        attacks.append(homoglyph_domain(domain))
        attacks.append(subdomain_trap(domain))
        attacks.append(scheme_downgrade(f"https://{domain}"))
        # Only the shortener hops are attacks; the final hop is the trusted
        # destination itself and must not be scored as malicious.
        attacks.extend(redirect_chain(f"https://{domain}/login", hops=2)[:-1])

    for url in attacks:
        det = detector(url)
        report.total_variants += 1
        key = "url_family"
        bucket = report.per_technique.setdefault(key, {"total": 0, "caught": 0})
        bucket["total"] += 1
        if _VERDICTS[det.risk_level] >= _VERDICTS["SUSPICIOUS"]:
            report.caught += 1
            bucket["caught"] += 1
        else:
            report.evasions.append({"url": url, "score": det.score})

    # Legitimate controls must stay SAFE.
    for domain in ["https://upi.gov.in", "https://www.rbi.org.in", "https://www.phonepe.com"]:
        det = detector(domain)
        if _VERDICTS[det.risk_level] >= _VERDICTS["SUSPICIOUS"]:
            report.false_positives += 1
            report.false_positive_cases.append({"url": domain, "score": det.score})

    return report
