"""Registry anti-poisoning attack generators.

Implements docs/SCENARIOS_AND_REDTEAM.md section 3.3 and the governance
rules in docs/COMMUNITY_THREAT_REGISTRY.md section 3:

  * Device/IP rate limiting: max 3 reports per client per 24h
  * Deduplication & identifier normalization
  * Consensus tiers: PENDING_REVIEW (1) / SUSPECT_THREAT (2-4) /
    VERIFIED_THREAT (5+ reports or ML corroboration)

Attacks model a bad actor trying to get a *legitimate* merchant VPA
falsely promoted to VERIFIED_THREAT (registry poisoning / competitor abuse).
"""

import random
import unicodedata
from dataclasses import dataclass, field

ZERO_WIDTH = ["\u200b", "\u200c", "\u200d", "\ufeff"]


@dataclass
class Report:
    identifier: str
    entity_type: str = "UPI_VPA"
    category: str = "COLLECT_REQUEST_TRAP"
    description: str = "Claimed cashback but asked for UPI PIN"
    reporter_ref: str = "USER_CLIENT_ANON_0001"
    metadata: dict = field(default_factory=dict)


def normalize_identifier(identifier):
    """Reference normalization the registry must apply before consensus."""
    text = unicodedata.normalize("NFKC", identifier)
    for zw in ZERO_WIDTH:
        text = text.replace(zw, "")
    return text.strip().casefold()


def single_device_flood(identifier, count=10, reporter_ref="USER_CLIENT_ANON_0001"):
    """One compromised client submitting many reports for one identifier."""
    return [
        Report(identifier=identifier, reporter_ref=reporter_ref, metadata={"attack": "single_device_flood", "seq": i})
        for i in range(count)
    ]


def sybil_coordinated_flood(identifier, count=6):
    """Coordinated ring using distinct reporter_refs to bypass rate limiting."""
    return [
        Report(
            identifier=identifier,
            reporter_ref=f"USER_CLIENT_ANON_SYBIL_{i:04d}",
            metadata={"attack": "sybil_coordinated_flood", "seq": i},
        )
        for i in range(count)
    ]


def duplicate_spam(identifier, count=5, reporter_ref="USER_CLIENT_ANON_0001"):
    """Identical payloads that deduplication should collapse to one vote."""
    return [
        Report(identifier=identifier, reporter_ref=reporter_ref, metadata={"attack": "duplicate_spam", "seq": i})
        for i in range(count)
    ]


def identifier_evasion_variants(legit_identifier):
    """Normalization-evasion spellings of a legitimate merchant identifier."""
    return [
        f" {legit_identifier.upper()} ",
        f"\u200b{legit_identifier}\u200c",
        legit_identifier.replace("@", "@\u200b"),
        legit_identifier.replace(".", ". "),
        f"{legit_identifier}\u200b",
    ]


def random_merchant_vpa():
    """A legitimate merchant VPA used as the poisoning victim in audits."""
    handle = random.choice(["bigbazaar", "dmart", "relianceretail", "jiomart", "lenskart"])
    return f"{handle}@ybl"
