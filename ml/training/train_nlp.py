"""
train_nlp.py
------------
Mandatory Requirement #1: SMS/WhatsApp-style scam text classifier.

FIXES vs the original plan:
- LogisticRegression(class_weight='balanced') instead of MultinomialNB.
  Same ~2-second training time on a dataset this size, but NB is notoriously
  overconfident (pushes probabilities toward 0/1), and your orchestrator
  uses 0.80/0.40 as PROBABILITY cutoffs -- that only makes sense with a
  model whose probabilities are reasonably well-behaved. class_weight
  matters because spam datasets are usually ~70/30 or more skewed toward ham.
- Real train/test split with metrics reported ONLY on the held-out test set
  (Requirement #6 needs a genuine, defensible number, not a training-set
  score dressed up as one).
- Exports the vectorizer AND model as a matched pair, plus a metrics json
  you can screenshot / cite directly for Requirement #6.

TO USE YOUR REAL KAGGLE DATA: download the "SMS Spam Collection Dataset",
save/rename it so it has columns "label" (ham/spam) and "message" (text),
set USE_REAL_DATA = True and REAL_DATA_PATH below. Nothing else changes.
"""
import os
import pandas as pd
import numpy as np
import joblib
import json
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report, precision_recall_fscore_support, confusion_matrix

REAL_DATA_PATH = "data/spam.csv" 

def load_and_augment_data():
    if not os.path.exists(REAL_DATA_PATH):
        raise FileNotFoundError(f"Missing {REAL_DATA_PATH}. Check your data folder.")
        
    print(f"Loading {REAL_DATA_PATH}...")
    df = pd.read_csv(REAL_DATA_PATH, encoding='latin-1')
    
    # Fix Kaggle's standard column headers (v1, v2)
    df = df[['v1', 'v2']].rename(columns={'v1': 'label', 'v2': 'message'})
    df = df.dropna(subset=["label", "message"]).reset_index(drop=True)

    # Financial context & legitimate bank alert samples for threshold calibration
    indian_context = pd.DataFrame([
        {"label": "spam", "message": "Dear customer, your HDFC account will be blocked today. Update KYC via link http://hdfc-kyc-update.com"},
        {"label": "spam", "message": "Alert! Electricity bill pending. Power cut at 9 PM. Call officer at 9876543210."},
        {"label": "spam", "message": "Aapka 25,00,000 INR KBC lottery laga hai. Claim karne ke liye WhatsApp call kare."},
        {"label": "spam", "message": "Money request from Amit for Rs. 5000. Enter UPI PIN to receive money."},
        {"label": "spam", "message": "Your PAN card is suspended. Click here to verify KYC immediately."},
        {"label": "ham", "message": "HDFC Bank: Rs.5000.00 debited from a/c **1234. Info: UPI. Avail Bal: Rs.15000."},
        {"label": "ham", "message": "SBI: Your OTP for online transaction is 456789. Do not share with anyone."},
        {"label": "ham", "message": "Dear customer, your AC 0921 is credited with Rs 12000.00 on 24-Oct by NEFT. Bal Rs 45000.22."}
    ])
    
    df = pd.concat([df, indian_context], ignore_index=True)
    df["y"] = (df["label"].str.lower() == "spam").astype(int)
    return df

def main():
    os.makedirs("artifacts", exist_ok=True)
    df = load_and_augment_data()
    
    X_train, X_test, y_train, y_test = train_test_split(
        df["message"], df["y"], test_size=0.25, random_state=42, stratify=df["y"]
    )

    vectorizer = TfidfVectorizer(
        lowercase=True, stop_words="english", ngram_range=(1, 2),
        min_df=2, max_features=5000,
    )
    X_train_vec = vectorizer.fit_transform(X_train)
    X_test_vec = vectorizer.transform(X_test)

    # Train Logistic Regression
    model = LogisticRegression(class_weight="balanced", max_iter=1000, C=1.0, random_state=42)
    model.fit(X_train_vec, y_train)

    # 0.75 cutoff avoids False Positives on legitimate bank notifications
    probs = model.predict_proba(X_test_vec)[:, 1]
    optimal_threshold = 0.75 
    y_pred_adjusted = (probs >= optimal_threshold).astype(int)

    report_str = classification_report(y_test, y_pred_adjusted, target_names=["ham", "spam"])
    print("\n--- NLP Evaluation (Optimized Threshold: 0.75) ---")
    print(report_str)
    
    cm = confusion_matrix(y_test, y_pred_adjusted)
    print(f"True Negatives (Safe): {cm[0][0]} | False Positives (Safe wrongly blocked): {cm[0][1]}")
    print(f"False Negatives (Missed Scam): {cm[1][0]} | True Positives (Scam caught): {cm[1][1]}")

    precision, recall, f1, _ = precision_recall_fscore_support(
        y_test, y_pred_adjusted, average="binary", pos_label=1
    )
    
    metrics = {
        "n_train": int(len(X_train)), "n_test": int(len(X_test)),
        "precision_spam": float(precision), "recall_spam": float(recall), "f1_spam": float(f1),
        "classification_report": report_str,
    }
    
    with open("artifacts/nlp_metrics.json", "w") as f:
        json.dump(metrics, f, indent=2)

    joblib.dump(model, "artifacts/nlp_model.pkl")
    joblib.dump(vectorizer, "artifacts/tfidf_vectorizer.pkl")
    print("\nSaved artifacts/nlp_model.pkl, artifacts/tfidf_vectorizer.pkl, artifacts/nlp_metrics.json")

    print("\n--- Inference Sanity Check ---")
    for msg in ["Alert! Electricity bill pending. Power cut at 9 PM.",
                "SBI: Your OTP for online transaction is 456789. Do not share."]:
        vec = vectorizer.transform([msg])
        prob_spam = model.predict_proba(vec)[:, 1][0]
        status = "SPAM" if prob_spam >= optimal_threshold else "SAFE"
        print(f" [{status}] P(spam)={prob_spam:.3f} <- {msg[:60]}")

if __name__ == "__main__":
    main()