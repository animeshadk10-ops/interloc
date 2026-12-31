-- Interloc Database Initial Schema
-- Target: PostgreSQL 16 (Neon Serverless)
-- Generated: 2026-09-26

-- 1. Users & Authentication
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(150),
    role VARCHAR(50) NOT NULL DEFAULT 'CITIZEN',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- 2. Crowdsourced Community Threat Registry
CREATE TABLE IF NOT EXISTS threat_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    indicator_type VARCHAR(20) NOT NULL, -- 'VPA', 'PHONE', 'URL'
    indicator_value VARCHAR(512) NOT NULL,
    category VARCHAR(50) NOT NULL, -- 'UTILITY', 'LOTTERY', 'JOB', 'KYC', 'OTHER'
    evidence_text TEXT,
    source VARCHAR(50) DEFAULT 'CITIZEN_REPORT', -- 'CITIZEN_REPORT', 'AUTOMATED_SCAN', 'BANK_FLAG'
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING', -- 'PENDING', 'VERIFIED', 'REJECTED'
    consensus_score INTEGER NOT NULL DEFAULT 1,
    reported_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    verified_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_threat_indicator ON threat_reports(indicator_type, indicator_value);
CREATE INDEX IF NOT EXISTS idx_threat_status ON threat_reports(status);

-- 3. Community Threat Consensus Votes
CREATE TABLE IF NOT EXISTS threat_votes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    report_id UUID NOT NULL REFERENCES threat_reports(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    vote_value SMALLINT NOT NULL CHECK (vote_value IN (1, -1)),
    voted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_user_report_vote UNIQUE (user_id, report_id)
);

CREATE INDEX IF NOT EXISTS idx_threat_votes_report ON threat_votes(report_id);

-- 4. In-Flight Bank Switch Transaction Intercept Audit Ledger
CREATE TABLE IF NOT EXISTS transaction_intercepts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tx_hash VARCHAR(128) UNIQUE NOT NULL,
    remitter_hash VARCHAR(128) NOT NULL,
    beneficiary_vpa VARCHAR(255) NOT NULL,
    amount NUMERIC(12, 2) NOT NULL,
    decision VARCHAR(20) NOT NULL, -- 'ALLOW', 'HOLD', 'BLOCK'
    risk_score NUMERIC(5, 4) NOT NULL, -- 0.0000 to 1.0000
    risk_tier VARCHAR(20) NOT NULL, -- 'SAFE', 'SUSPICIOUS', 'DANGEROUS'
    shap_attribution JSONB,
    latency_ms INTEGER NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tx_intercept_vpa ON transaction_intercepts(beneficiary_vpa);
CREATE INDEX IF NOT EXISTS idx_tx_intercept_decision ON transaction_intercepts(decision);
CREATE INDEX IF NOT EXISTS idx_tx_intercept_created ON transaction_intercepts(created_at DESC);

-- 5. Android Client OTA Publish ID Manifest
CREATE TABLE IF NOT EXISTS client_manifests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    publish_id VARCHAR(64) UNIQUE NOT NULL,
    version VARCHAR(32) NOT NULL,
    bundle_url VARCHAR(512) NOT NULL,
    sha256_checksum VARCHAR(64) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT FALSE,
    published_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_manifest_active ON client_manifests(is_active);
