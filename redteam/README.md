# Interloc Adversarial Red-Team Suite (`redteam/`)

**Owner:** Animesh — Team Lead & Security / Threat-Intelligence Lead
**Spec:** [`docs/SCENARIOS_AND_REDTEAM.md`](../docs/SCENARIOS_AND_REDTEAM.md) §3 · [`docs/COMMUNITY_THREAT_REGISTRY.md`](../docs/COMMUNITY_THREAT_REGISTRY.md) §3

## What it does

| Module | Purpose |
| :--- | :--- |
| `typologies.py` | Ground-truth scam/safe payload fixtures (Scenarios 1–4 + benign controls) |
| `attacks/text_obfuscation.py` | Zero-width, homoglyph, leet, separator, repetition, case, Hinglish generators |
| `attacks/url_attacks.py` | Typosquat variants, homoglyph domains, redirect chains, subdomain traps |
| `attacks/registry_poisoning.py` | Single-device floods, sybil rings, duplicate spam, identifier evasion |
| `benchmarks/baseline_detector.py` | Rule-based reference detector (contract stand-in until the ML engine lands) |
| `benchmarks/runner.py` | Catch-rate / false-positive measurement over all variants |
| `benchmarks/registry_audit.py` | Runnable replica of the registry governance rules, then attacked |
| `main.py` | CLI runner with failure gates for CI |

## Running

From the repository root (`interloc/`), stdlib only — no install step:

```bash
python -m redteam.main                 # human-readable report
python -m redteam.main --json          # machine-readable
python -m redteam.main --seed 42       # reproducible variant generation
```

Exit code is non-zero when a gate fails:
* text-evasion catch rate < `--min-catch-rate` (default 70%)
* URL-defense catch rate < `--min-url-catch-rate` (default 90%)
* any false positive on a benign control
* any registry audit rule scored `FAIL`

`KNOWN_GAP` registry findings (e.g. sybil rings using distinct reporter refs)
are reported but do not fail the run — they track documented weaknesses.

## Detector contract

The production ML engine must satisfy the same interface as the baseline so
the suite swaps in with one argument:

```python
detect(text)    -> Detection(risk_level="SAFE|SUSPICIOUS|DANGEROUS", score: float, rules: list)
detect_url(url) -> Detection(...)
```

Risk thresholds follow `docs/DECISION_ENGINE_AND_MATHEMATICS.md` §2.2
(< 0.35 SAFE, < 0.70 SUSPICIOUS, ≥ 0.70 DANGEROUS).

## Sync rules

* Typology payloads must mirror `docs/SCENARIOS_AND_REDTEAM.md` §2 scenarios.
* Registry rules must mirror `docs/COMMUNITY_THREAT_REGISTRY.md` §3 thresholds
  (3 reports/client/24h, tiers 1 / 2–4 / 5+). When the backend implements the
  real registry, point `registry_audit.RegistrySim` at it instead of the replica.
