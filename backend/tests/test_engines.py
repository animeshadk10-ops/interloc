from app.engines.text_analyzer import analyze_message_text, extract_entities
from app.engines.url_analyzer import analyze_url, levenshtein_distance
from app.engines.risk_engine import evaluate_simulated_payment


def test_electricity_scam_detection():
    sample_text = (
        "Dear consumer, your electricity power will be disconnected tonight at 10:30 PM "
        "because your previous month bill was unpaid. Immediately pay Rs 12,450 to avoid power cut. "
        "Contact electricity officer at 9876543210 or pay via upi: discom.bill@okaxis"
    )
    result = analyze_message_text(sample_text)
    assert result["risk_tier"] == "DANGEROUS"
    assert result["detected_category"] == "UTILITY_DISCONNECTION"
    assert result["risk_score"] >= 0.70
    assert "discom.bill@okaxis" in result["extracted_entities"].vpas
    assert 12450.0 in result["extracted_entities"].amounts
    assert result["suggested_payment_check"] is not None
    assert result["micro_lesson"] is not None


def test_legitimate_message_handling():
    sample_text = "Hey Animesh, are we still meeting for lunch at 1 PM today?"
    result = analyze_message_text(sample_text)
    assert result["risk_tier"] == "SAFE"
    assert result["detected_category"] == "LEGITIMATE"
    assert result["risk_score"] < 0.35


def test_url_analyzer_lookalike_detection():
    # Fake SBI on .top TLD
    fake_sbi = "https://sbi-online-kyc.top/update"
    res1 = analyze_url(fake_sbi)
    assert res1["risk_tier"] == "DANGEROUS"
    assert res1["is_lookalike"] is True
    assert res1["impersonated_brand"] == "sbi"
    assert res1["suspicious_tld"] is True

    # Real HDFC
    real_hdfc = "https://www.hdfcbank.com/personal/pay"
    res2 = analyze_url(real_hdfc)
    assert res2["risk_tier"] == "SAFE"
    assert res2["is_lookalike"] is False


def test_levenshtein_distance():
    assert levenshtein_distance("sbi", "sbi") == 0
    assert levenshtein_distance("sbi", "sb1") == 1
    assert levenshtein_distance("paytm", "paytn") == 1


def test_payment_risk_engine_scenarios():
    # Dangerous Scenario: Late night + High Amount + Brand New Payee
    danger_eval = evaluate_simulated_payment(
        payee_vpa="unknown.scammer@okaxis",
        amount=35000.0,
        is_new_payee=True,
        hour_of_day=2,  # 2 AM
        frequency_in_10m=3,
        is_blacklisted=False
    )
    assert danger_eval["risk_tier"] == "DANGEROUS"
    assert danger_eval["action_recommendation"] == "ABORT_TRANSACTION"
    assert danger_eval["risk_score"] >= 0.70
    assert danger_eval["technical_attribution"] is not None

    # Safe Scenario: Daytime + Low Amount + Existing Payee
    safe_eval = evaluate_simulated_payment(
        payee_vpa="friend@okhdfcbank",
        amount=250.0,
        is_new_payee=False,
        hour_of_day=14,  # 2 PM
        frequency_in_10m=1,
        is_blacklisted=False
    )
    assert safe_eval["risk_tier"] == "SAFE"
    assert safe_eval["action_recommendation"] == "PROCEED"
    assert safe_eval["risk_score"] < 0.35

    # Blacklist Hit Scenario: Any amount to confirmed scammer VPA
    blacklist_eval = evaluate_simulated_payment(
        payee_vpa="confirmed.mule@paytm",
        amount=100.0,
        is_new_payee=False,
        hour_of_day=12,
        frequency_in_10m=1,
        is_blacklisted=True
    )
    assert blacklist_eval["risk_tier"] == "DANGEROUS"
    assert blacklist_eval["risk_score"] >= 0.92
