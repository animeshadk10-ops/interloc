import uuid
from datetime import datetime, timezone
from sqlalchemy import (
    Column, String, Boolean, Integer, Numeric, Text,
    DateTime, ForeignKey, SmallInteger, UniqueConstraint, Index
)
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import declarative_base, relationship

Base = declarative_base()


class User(Base):
    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    full_name = Column(String(150), nullable=True)
    role = Column(String(50), nullable=False, default="CITIZEN")
    is_active = Column(Boolean, nullable=False, default=True)
    created_at = Column(DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    threat_reports = relationship("ThreatReport", back_populates="reporter")
    threat_votes = relationship("ThreatVote", back_populates="user")


class ThreatReport(Base):
    __tablename__ = "threat_reports"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    indicator_type = Column(String(20), nullable=False)  # 'VPA', 'PHONE', 'URL'
    indicator_value = Column(String(512), nullable=False)
    category = Column(String(50), nullable=False)        # 'UTILITY', 'LOTTERY', 'JOB', 'KYC', 'OTHER'
    evidence_text = Column(Text, nullable=True)
    source = Column(String(50), nullable=False, default="CITIZEN_REPORT")
    status = Column(String(30), nullable=False, default="PENDING")  # 'PENDING', 'VERIFIED', 'REJECTED'
    consensus_score = Column(Integer, nullable=False, default=1)
    reported_by = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc))
    verified_at = Column(DateTime(timezone=True), nullable=True)

    reporter = relationship("User", back_populates="threat_reports")
    votes = relationship("ThreatVote", back_populates="report", cascade="all, delete-orphan")

    __table_args__ = (
        Index("idx_threat_indicator", "indicator_type", "indicator_value"),
        Index("idx_threat_status", "status"),
    )


class ThreatVote(Base):
    __tablename__ = "threat_votes"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    report_id = Column(UUID(as_uuid=True), ForeignKey("threat_reports.id", ondelete="CASCADE"), nullable=False)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    vote_value = Column(SmallInteger, nullable=False)  # +1 or -1
    voted_at = Column(DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc))

    report = relationship("ThreatReport", back_populates="votes")
    user = relationship("User", back_populates="threat_votes")

    __table_args__ = (
        UniqueConstraint("user_id", "report_id", name="uq_user_report_vote"),
        Index("idx_threat_votes_report", "report_id"),
    )


class TransactionIntercept(Base):
    __tablename__ = "transaction_intercepts"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    tx_hash = Column(String(128), unique=True, nullable=False, index=True)
    remitter_hash = Column(String(128), nullable=False)
    beneficiary_vpa = Column(String(255), nullable=False, index=True)
    amount = Column(Numeric(12, 2), nullable=False)
    decision = Column(String(20), nullable=False, index=True)  # 'ALLOW', 'HOLD', 'BLOCK'
    risk_score = Column(Numeric(5, 4), nullable=False)
    risk_tier = Column(String(20), nullable=False)             # 'SAFE', 'SUSPICIOUS', 'DANGEROUS'
    shap_attribution = Column(JSONB, nullable=True)
    latency_ms = Column(Integer, nullable=False)
    created_at = Column(DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc), index=True)


class ClientManifest(Base):
    __tablename__ = "client_manifests"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    publish_id = Column(String(64), unique=True, nullable=False, index=True)
    version = Column(String(32), nullable=False)
    bundle_url = Column(String(512), nullable=False)
    sha256_checksum = Column(String(64), nullable=False)
    is_active = Column(Boolean, nullable=False, default=False, index=True)
    published_at = Column(DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc))
