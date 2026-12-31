"""Adversarial payload generators for the Interloc red-team suite."""

from redteam.attacks.text_obfuscation import TEXT_TECHNIQUES, mutate_text
from redteam.attacks.url_attacks import (
    homoglyph_domain,
    redirect_chain,
    subdomain_trap,
    typo_variants,
)
from redteam.attacks.registry_poisoning import (
    identifier_evasion_variants,
    single_device_flood,
    sybil_coordinated_flood,
)

__all__ = [
    "TEXT_TECHNIQUES",
    "mutate_text",
    "homoglyph_domain",
    "redirect_chain",
    "subdomain_trap",
    "typo_variants",
    "identifier_evasion_variants",
    "single_device_flood",
    "sybil_coordinated_flood",
]
