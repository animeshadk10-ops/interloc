"""
train_transaction.py
---------------------
Mandatory Requirement #3: transaction risk scoring on a simulated payment
request (amount, new payee, time, frequency pattern).

This track's requirement is narrower than a full production fraud model --
just 4 signals on a SIMULATED request, no live feature store needed. So
rather than dragging in a heavier pipeline that expects backend-maintained
rolling state, this trains a small, self-contained model on exactly those
4 inputs:
    amount              (float, INR)
    is_new_payee        (0/1)
    hour_of_day         (0-23)
    recent_txn_count_24h (int -- how many transactions this sender made
                           in the last 24h, a simple frequency/structuring
                           proxy the frontend or a mock backend can track)

Synthetic data generation mirrors realistic UPI patterns: legit
transactions cluster at regular amounts/times with mostly-known payees;
fraud-labeled transactions skew toward new payees, odd hours, unusually
large amounts, and bursts of frequency (structuring-like behavior).
"""

import numpy as np
import pandas as pd
import joblib
import json
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, precision_recall_fscore_support

RNG = np.random.default_rng(3)

FEATURE_COLUMNS = ["amount", "is_new_payee", "hour_of_day", "recent_txn_count_24h"]


def generate_data(n_legit=1500, n_fraud=300):
    rows = []
    for _ in range(n_legit):
        rows.append({
            "amount": max(10, RNG.normal(1200, 900)),
            "is_new_payee": int(RNG.random() < 0.12),
            "hour_of_day": int(RNG.choice(range(7, 23))),  # normal waking hours
            "recent_txn_count_24h": int(RNG.poisson(1.2)),
            "label": 0,
        })
    for _ in range(n_fraud):
        rows.append({
            "amount": max(500, RNG.normal(18000, 12000)),
            "is_new_payee": int(RNG.random() < 0.85),
            "hour_of_day": int(RNG.choice(list(range(0, 6)) + list(range(22, 24)))) if RNG.random() < 0.5
                            else int(RNG.integers(0, 24)),
            "recent_txn_count_24h": int(RNG.poisson(4.5)),
            "label": 1,
        })
    df = pd.DataFrame(rows).sample(frac=1, random_state=3).reset_index(drop=True)
    return df


def main():
    df = generate_data()
    X, y = df[FEATURE_COLUMNS], df["label"]
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.25, random_state=42, stratify=y
    )

    model = RandomForestClassifier(
        n_estimators=200, max_depth=8, class_weight="balanced",
        random_state=42, n_jobs=-1,
    )
    model.fit(X_train, y_train)

    y_pred = model.predict(X_test)
    report_str = classification_report(y_test, y_pred, target_names=["legit", "fraud"])
    print(report_str)

    precision, recall, f1, _ = precision_recall_fscore_support(
        y_test, y_pred, average="binary", pos_label=1
    )
    metrics = {
        "n_train": int(len(X_train)), "n_test": int(len(X_test)),
        "precision_fraud": float(precision), "recall_fraud": float(recall), "f1_fraud": float(f1),
        "classification_report": report_str,
        "feature_columns": FEATURE_COLUMNS,
        "note": "Synthetic placeholder data -- swap generate_data() for your "
                "own simulated payment request generator if you want richer "
                "typologies before the demo.",
    }
    with open("artifacts/transaction_metrics.json", "w") as f:
        json.dump(metrics, f, indent=2)

    joblib.dump({"model": model, "feature_columns": FEATURE_COLUMNS}, "artifacts/transaction_model.pkl")
    print("\nSaved artifacts/transaction_model.pkl, artifacts/transaction_metrics.json")

    for label, txn in [
        ("likely fraud", {"amount": 25000, "is_new_payee": 1, "hour_of_day": 2, "recent_txn_count_24h": 5}),
        ("likely legit", {"amount": 800, "is_new_payee": 0, "hour_of_day": 14, "recent_txn_count_24h": 1}),
    ]:
        row = pd.DataFrame([[txn[c] for c in FEATURE_COLUMNS]], columns=FEATURE_COLUMNS)
        prob = model.predict_proba(row)[:, 1][0]
        print(f"  P(fraud)={prob:.3f}  <-  {label}: {txn}")


if __name__ == "__main__":
    main()
