import asyncio
import logging
from sqlalchemy import text
from app.db.session import engine

logger = logging.getLogger("interloc.seed")

SEED_SQL = """
-- 1. Seed Active Client Manifest for Android OTA
INSERT INTO client_manifests (publish_id, version, bundle_url, sha256_checksum, is_active, published_at)
VALUES (
    'pub_20260926_01',
    '1.0.0',
    'https://interloc.eclipseindia.xyz/static/bundles/app_v1.zip',
    'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    TRUE,
    NOW()
)
ON CONFLICT (publish_id) DO NOTHING;

-- 2. Seed Verified Community Threat Reports
INSERT INTO threat_reports (indicator_type, indicator_value, category, evidence_text, source, status, consensus_score, created_at, verified_at)
VALUES
('VPA', 'discom.bill@okaxis', 'UTILITY', 'Fake electricity cutoff SMS demanding immediate payment.', 'BANK_FLAG', 'VERIFIED', 12, NOW(), NOW()),
('VPA', 'electricity.wbse.due@paytm', 'UTILITY', 'Electricity disconnection fraud reported across Kolkata circle.', 'CITIZEN_REPORT', 'VERIFIED', 8, NOW(), NOW()),
('VPA', 'lottery.prize.claim99@ybl', 'LOTTERY', 'Kaun Banega Crorepati WhatsApp lottery scam asking processing fee.', 'CITIZEN_REPORT', 'VERIFIED', 15, NOW(), NOW()),
('VPA', 'kyc.support.urgent.verification@airtel', 'KYC', 'Fake Airtel SIM block alert demanding Rs 10 KYC fee.', 'AUTOMATED_SCAN', 'VERIFIED', 19, NOW(), NOW()),
('VPA', 'parttime.job.dailybonus@okhdfcbank', 'JOB', 'Telegram YouTube video liking task scam requiring security deposit.', 'CITIZEN_REPORT', 'VERIFIED', 7, NOW(), NOW()),
('VPA', 'refund.helpline.fastag@icici', 'OTHER', 'NHAI Fastag recharge helpline scam collect request trap.', 'BANK_FLAG', 'VERIFIED', 11, NOW(), NOW()),
('VPA', 'customercare.trai.telecom@paytm', 'OTHER', 'TRAI impersonation threatening mobile disconnection within 2 hours.', 'CITIZEN_REPORT', 'VERIFIED', 6, NOW(), NOW()),
('VPA', 'axis.bank.kyc.compliance@okaxis', 'KYC', 'Axis Bank netbanking panic SMS with APK download link.', 'AUTOMATED_SCAN', 'VERIFIED', 14, NOW(), NOW()),
('URL', 'sbi-online-kyc.top', 'KYC', 'Phishing portal impersonating State Bank of India login page.', 'AUTOMATED_SCAN', 'VERIFIED', 22, NOW(), NOW()),
('URL', 'sbi-online-kyc-verify.top', 'KYC', 'Lookalike domain harvesting netbanking credentials.', 'CITIZEN_REPORT', 'VERIFIED', 18, NOW(), NOW()),
('URL', 'hdfc-security-netbanking.xyz', 'KYC', 'Fake HDFC netbanking clone on untrusted TLD.', 'AUTOMATED_SCAN', 'VERIFIED', 9, NOW(), NOW()),
('URL', 'wbse-electricity-bill-pay.click', 'UTILITY', 'Utility payment phishing trap.', 'CITIZEN_REPORT', 'VERIFIED', 10, NOW(), NOW()),
('PHONE', '+919876543210', 'UTILITY', 'Caller impersonating DISCOM billing executive.', 'CITIZEN_REPORT', 'VERIFIED', 8, NOW(), NOW()),
('PHONE', '+918765432109', 'KYC', 'Automated IVR call asking for Aadhaar OTP.', 'CITIZEN_REPORT', 'VERIFIED', 5, NOW(), NOW())
ON CONFLICT DO NOTHING;

-- 3. Seed Initial Transaction Intercept Audit Ledger
INSERT INTO transaction_intercepts (tx_hash, remitter_hash, beneficiary_vpa, amount, decision, risk_score, risk_tier, shap_attribution, latency_ms, created_at)
VALUES
('tx_hash_001_block_lottery', 'rem_9876***@paytm', 'lottery.prize.claim99@ybl', 25000.00, 'BLOCK', 0.9400, 'DANGEROUS', '{"vpa_blacklist": 0.50, "velocity_spike": 0.24, "new_payee": 0.20}', 18, NOW() - INTERVAL '15 minutes'),
('tx_hash_002_hold_discom', 'rem_8765***@okhdfcbank', 'electricity.wbse.due@paytm', 12450.00, 'HOLD', 0.7200, 'SUSPICIOUS', '{"vpa_blacklist": 0.35, "amount_risk": 0.22, "time_anomaly": 0.15}', 24, NOW() - INTERVAL '12 minutes'),
('tx_hash_003_allow_tea', 'rem_7654***@icici', 'sharma.tea.stall@okaxis', 40.00, 'ALLOW', 0.0500, 'SAFE', '{"baseline": 0.05}', 14, NOW() - INTERVAL '8 minutes'),
('tx_hash_004_block_kyc', 'rem_6543***@okaxis', 'kyc.support.urgent.verification@airtel', 10000.00, 'BLOCK', 0.9600, 'DANGEROUS', '{"vpa_blacklist": 0.50, "velocity_spike": 0.28, "amount_risk": 0.18}', 19, NOW() - INTERVAL '5 minutes'),
('tx_hash_005_allow_grocery', 'rem_9123***@ybl', 'patel.kirana.store@paytm', 850.00, 'ALLOW', 0.0800, 'SAFE', '{"baseline": 0.08}', 16, NOW() - INTERVAL '2 minutes')
ON CONFLICT (tx_hash) DO NOTHING;
"""


async def seed_database():
    """Seeds Neon PostgreSQL with production baseline threat indicators and manifests."""
    logger.info("Executing database seeding on Neon PostgreSQL...")
    async with engine.begin() as conn:
        for statement in SEED_SQL.strip().split(";"):
            cleaned = statement.strip()
            if cleaned:
                await conn.execute(text(cleaned))
    logger.info("Database seeding completed successfully.")


if __name__ == "__main__":
    asyncio.run(seed_database())
