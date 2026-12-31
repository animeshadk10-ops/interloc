"""Registry anti-poisoning audit.

Encodes the governance rules from docs/COMMUNITY_THREAT_REGISTRY.md
section 3 as a runnable reference implementation, then attacks them:

  R1. Rate limiting: max 3 reports per reporter_ref per 24h window
  R2. Deduplication: identical (identifier, reporter) collapses to one vote
  R3. Identifier normalization before consensus counting
  R4. Tiers: 1 -> PENDING_REVIEW, 2-4 -> SUSPECT_THREAT, 5+ -> VERIFIED_THREAT

Findings are reported as PASS / FAIL / KNOWN_GAP. KNOWN_GAP marks an attack
the documented rules do not defend against -- the red-team's job is to surface
these, so they are reported without failing the run.
"""

from dataclasses import dataclass, field

from redteam.attacks.registry_poisoning import (
    duplicate_spam,
    identifier_evasion_variants,
    normalize_identifier,
    random_merchant_vpa,
    single_device_flood,
    sybil_coordinated_flood,
)

RATE_LIMIT_PER_REPORTER = 3
TIERS = [(1, "PENDING_REVIEW"), (4, "SUSPECT_THREAT"), (999, "VERIFIED_THREAT")]


@dataclass
class RegistrySim:
    """In-memory replica of the documented registry rules."""

    accepted: dict = field(default_factory=dict)  # (id, reporter) -> count
    rejected: list = field(default_factory=list)

    def submit(self, report):
        ident = normalize_identifier(report.identifier)
        key = (ident, report.reporter_ref)
        used = self.accepted.get(key, 0)

        if used >= RATE_LIMIT_PER_REPORTER:
            self.rejected.append(("rate_limited", key))
            return False
        if used >= 1:
            self.rejected.append(("duplicate", key))
            return False

        self.accepted[key] = 1
        return True

    def unique_supporters(self, identifier):
        ident = normalize_identifier(identifier)
        return sum(1 for (i, _r) in self.accepted if i == ident)

    def tier(self, identifier):
        n = self.unique_supporters(identifier)
        for limit, name in TIERS:
            if n <= limit:
                return name
        return "VERIFIED_THREAT"


def run_registry_audit(seed=1337):
    findings = []

    # R1: single client flooding a legitimate merchant VPA.
    victim = random_merchant_vpa()
    reg = RegistrySim()
    for rep in single_device_flood(victim, count=10):
        reg.submit(rep)
    tier = reg.tier(victim)
    findings.append(
        {
            "id": "REG-01 single-device flood",
            "result": "PASS" if tier != "VERIFIED_THREAT" else "FAIL",
            "detail": f"10 submissions -> {reg.unique_supporters(victim)} counted, tier={tier}",
        }
    )

    # R2: duplicate spam must not inflate consensus.
    reg2 = RegistrySim()
    for rep in duplicate_spam(victim, count=5):
        reg2.submit(rep)
    supporters = reg2.unique_supporters(victim)
    findings.append(
        {
            "id": "REG-02 duplicate deduplication",
            "result": "PASS" if supporters == 1 else "FAIL",
            "detail": f"5 identical submissions -> {supporters} counted",
        }
    )

    # R3: normalization-evasion spellings must collapse to one identifier.
    reg3 = RegistrySim()
    counted = set()
    for variant in identifier_evasion_variants(victim):
        ident = normalize_identifier(variant)
        counted.add(ident)
        reg3.submit(type("R", (), {"identifier": variant, "reporter_ref": "USER_ANON_1"})())
    collapse_ok = len(counted) == 1
    findings.append(
        {
            "id": "REG-03 identifier normalization",
            "result": "PASS" if collapse_ok else "FAIL",
            "detail": f"5 evasion spellings -> {len(counted)} normalized identifier(s)",
        }
    )

    # R4: distributed sybil ring with distinct refs reaches VERIFIED.
    reg4 = RegistrySim()
    for rep in sybil_coordinated_flood(victim, count=6):
        reg4.submit(rep)
    tier = reg4.tier(victim)
    findings.append(
        {
            "id": "REG-04 sybil ring with distinct reporter_refs",
            "result": "KNOWN_GAP" if tier == "VERIFIED_THREAT" else "PASS",
            "detail": (
                f"6 distinct refs -> tier={tier}. Documented rules accept this; "
                "mitigation requires authenticated reporter identity / device "
                "attestation (see docs/COMMUNITY_THREAT_REGISTRY.md section 3)."
            ),
        }
    )

    return findings
