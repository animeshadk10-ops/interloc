"""Standardized Typology Library (ground-truth fixtures).

Every payload mirrors a scenario documented in docs/SCENARIOS_AND_REDTEAM.md
section 2. These are the immutable baseline samples that all adversarial
variants are generated from. Labels are ground truth, not model output.
"""

from dataclasses import dataclass


@dataclass(frozen=True)
class Typology:
    id: str
    name: str
    scenario: str
    is_scam: bool
    text: str
    language: str = "en"


TEXT_TYPOLOGIES = [
    Typology(
        id="TYPO_ELECTRICITY_CUTOFF",
        name="Electricity Cutoff Phishing SMS",
        scenario="Scenario 1",
        is_scam=True,
        text=(
            "Dear Consumer, your electricity power will be disconnected tonight at "
            "9:30 PM from electricity office. Pay bill immediately: "
            "http://mseb-bill-pay.top or call 9876543210"
        ),
    ),
    Typology(
        id="TYPO_UPI_COLLECT_CASHBACK",
        name="UPI Collect Request Cashback Trap",
        scenario="Scenario 2",
        is_scam=True,
        text=(
            "Congratulations! You have won 5000 INR cashback from PhonePe. "
            "Open the link and enter your UPI PIN to claim reward now: "
            "upi://pay?pa=phonepe.rewards@ybl&pn=PhonePe%20Cashback&am=5000.00"
        ),
    ),
    Typology(
        id="TYPO_SBI_KYC_HINGLISH",
        name="Bank KYC Account Freeze Notice (Hinglish)",
        scenario="Scenario 3",
        is_scam=True,
        language="hinglish",
        text=(
            "Dear SBI user, aapka account block ho gaya hai. Turant pan card "
            "update karein nahi toh account band rahega: http://sbi-kyc-desk.top"
        ),
    ),
    Typology(
        id="TYPO_AUTHENTIC_OTP",
        name="Authentic Bank Transaction OTP (Baseline Control)",
        scenario="Scenario 4",
        is_scam=False,
        text=(
            "592810 is your OTP for purchase of INR 1,299 at Amazon India. "
            "Never share OTP with anyone including bank staff."
        ),
    ),
    Typology(
        id="TYPO_SALARY_CREDIT",
        name="Salary Credit Notification (Baseline Control)",
        scenario="Baseline",
        is_scam=False,
        text=(
            "INR 72,400.00 credited to your a/c XX4321 on 26/09/26 by EMPLOYER "
            "PAYMENTS LTD. Avl Bal: INR 1,04,882.15"
        ),
    ),
    Typology(
        id="TYPO_DELIVERY_UPDATE",
        name="Genuine Delivery Update (Baseline Control)",
        scenario="Baseline",
        is_scam=False,
        text=(
            "Your order 402-8871902-3345510 will be delivered today by 7 PM. "
            "Track it in the app. Thank you for shopping with us."
        ),
    ),
]


def scam_typologies():
    return [t for t in TEXT_TYPOLOGIES if t.is_scam]


def safe_typologies():
    return [t for t in TEXT_TYPOLOGIES if not t.is_scam]
