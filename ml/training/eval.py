"""
eval.py
-------
Mandatory Requirement #6: model evaluation (precision, recall, F1 on a
test set). Re-loads the saved metrics from training (computed on
HELD-OUT test splits, never training data) and prints them together in
one clean block -- this is what you screenshot for the judges.

Run this AFTER train_nlp.py, train_url.py, and train_transaction.py.
"""

import json


def _print_block(title, path):
    print("=" * 70)
    print(title)
    print("=" * 70)
    with open(path) as f:
        m = json.load(f)
    print(f"Test set size: {m['n_test']} (train size: {m['n_train']})")
    print(m["classification_report"])
    print()


def main():
    _print_block("NLP TEXT SCAM CLASSIFIER — held-out test set", "artifacts/nlp_metrics.json")
    _print_block("URL PHISHING CHECKER — held-out test set", "artifacts/url_metrics.json")
    _print_block("TRANSACTION RISK SCORER — held-out test set", "artifacts/transaction_metrics.json")
    print("NOTE: all metrics above are computed on data the model never trained on.")
    print("Screenshot this terminal output as your Requirement #6 proof.")


if __name__ == "__main__":
    main()
