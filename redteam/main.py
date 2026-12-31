"""Interloc red-team test runner.

Usage (from the repository root, interloc/):

    python -m redteam.main [--seed N] [--min-catch-rate 0.70] [--json]

Exit code is non-zero when the suite exceeds its failure gates, so it can be
wired into CI as a regression guard once the ML classifier lands.
"""

import argparse
import json
import sys

from redteam.benchmarks import baseline_detector
from redteam.benchmarks.registry_audit import run_registry_audit
from redteam.benchmarks.runner import run_text_benchmark, run_url_benchmark


def _pct(x):
    return f"{x * 100:5.1f}%"


def _esc(s):
    """ASCII-escape payloads so zero-width/homoglyph output is visible and
    printable on any console encoding (Windows cp1252 included)."""
    return str(s).encode("unicode_escape").decode("ascii")


def _print_text_report(report):
    print("\n== Text Evasion Benchmark (zero-width / homoglyph / leet / ...) ==")
    print(f"  catch rate      : {_pct(report.catch_rate)}  ({report.caught}/{report.total_variants} variants caught)")
    print(f"  false positives : {report.false_positives}")
    print("  per technique   :")
    for name, b in sorted(report.per_technique.items()):
        rate = b["caught"] / b["total"] if b["total"] else 0.0
        print(f"    {name:16s} {_pct(rate)}  ({b['caught']}/{b['total']})")
    if report.evasions:
        print(f"  evasions ({len(report.evasions)}), first 5:")
        for ev in report.evasions[:5]:
            print(f"    - [{ev['technique']}] {ev['typology']}: {_esc(ev['sample'])[:90]}")


def _print_url_report(report):
    print("\n== URL Defense Benchmark (typosquat / homoglyph / redirect / subdomain) ==")
    print(f"  catch rate      : {_pct(report.catch_rate)}  ({report.caught}/{report.total_variants} variants caught)")
    print(f"  false positives : {report.false_positives}")
    if report.evasions:
        print(f"  evasions ({len(report.evasions)}), first 5:")
        for ev in report.evasions[:5]:
            print(f"    - {_esc(ev['url'])} (score {ev['score']})")


def _print_registry(findings):
    print("\n== Registry Anti-Poisoning Audit ==")
    for f in findings:
        print(f"  [{f['result']:9s}] {f['id']}")
        print(f"             {_esc(f['detail'])}")


def main(argv=None):
    parser = argparse.ArgumentParser(description="Interloc adversarial red-team suite")
    parser.add_argument("--seed", type=int, default=1337, help="RNG seed (reproducibility)")
    parser.add_argument("--min-catch-rate", type=float, default=0.70,
                        help="Fail if text-evasion catch rate falls below this")
    parser.add_argument("--min-url-catch-rate", type=float, default=0.90,
                        help="Fail if URL-defense catch rate falls below this")
    parser.add_argument("--json", action="store_true", help="Emit machine-readable JSON")
    args = parser.parse_args(argv)

    text_report = run_text_benchmark(baseline_detector.detect, seed=args.seed)
    url_report = run_url_benchmark(baseline_detector.detect_url, seed=args.seed)
    registry = run_registry_audit(seed=args.seed)

    failures = []
    if text_report.catch_rate < args.min_catch_rate:
        failures.append(
            f"text catch rate {_pct(text_report.catch_rate).strip()} < gate {args.min_catch_rate:.0%}"
        )
    if url_report.catch_rate < args.min_url_catch_rate:
        failures.append(
            f"url catch rate {_pct(url_report.catch_rate).strip()} < gate {args.min_url_catch_rate:.0%}"
        )
    if text_report.false_positives or url_report.false_positives:
        failures.append(
            f"false positives on benign controls: text={text_report.false_positives}, "
            f"url={url_report.false_positives}"
        )
    failures.extend(f["id"] for f in registry if f["result"] == "FAIL")

    if args.json:
        print(json.dumps({
            "text": {
                "catch_rate": text_report.catch_rate,
                "false_positives": text_report.false_positives,
                "per_technique": text_report.per_technique,
                "evasions": text_report.evasions,
            },
            "url": {
                "catch_rate": url_report.catch_rate,
                "false_positives": url_report.false_positives,
                "evasions": url_report.evasions,
            },
            "registry": registry,
            "failures": failures,
        }, indent=2))
    else:
        print("Interloc Red-Team Suite  |  seed=%d  |  detector=%s"
              % (args.seed, baseline_detector.__name__))
        _print_text_report(text_report)
        _print_url_report(url_report)
        _print_registry(registry)
        print("\n== Gates ==")
        if failures:
            for f in failures:
                print(f"  FAIL  {f}")
        else:
            print("  all gates passed (KNOWN_GAP findings are informational)")

    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
