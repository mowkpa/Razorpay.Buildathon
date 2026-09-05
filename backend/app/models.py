import datetime
from sqlalchemy import (
    Column,
    Integer,
    String,
    Float,
    Boolean,
    DateTime,
    ForeignKey,
    Text,
    JSON,
    UniqueConstraint,
)
from sqlalchemy.orm import relationship
from .database import Base


class ProcessedWebhook(Base):
    __tablename__ = "processed_webhooks"

    id = Column(Integer, primary_key=True, autoincrement=True)
    event_id = Column(String(255), nullable=False, unique=True, index=True)
    event_type = Column(String(100), nullable=False)
    processed_at = Column(
        DateTime,
        default=datetime.datetime.utcnow,
        nullable=False
    )
    payload = Column(JSON, nullable=True)


# Keep ProcessedWebhookEvent alias for backwards compatibility
ProcessedWebhookEvent = ProcessedWebhook


class AuditEvent(Base):
    __tablename__ = "audit_events"

    id = Column(Integer, primary_key=True, autoincrement=True)
    transaction_id = Column(String(255), ForeignKey("transactions.id"), nullable=False, index=True)
    event_type = Column(String(100), nullable=False)
    message = Column(String(1000), nullable=False, default="")
    action = Column(String(255), nullable=True)
    actor = Column(String(100), nullable=True, default="SYSTEM")
    reasoning = Column(Text, nullable=True)
    metadata_json = Column(JSON, nullable=True)
    correlation_id = Column(String(255), nullable=True, index=True)
    created_at = Column(
        DateTime,
        default=datetime.datetime.utcnow,
        nullable=False
    )
    timestamp = Column(
        DateTime,
        default=datetime.datetime.utcnow,
        nullable=False
    )

    transaction = relationship("Transaction", back_populates="audit_events")


class Customer(Base):
    __tablename__ = "customers"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(255), nullable=False)
    phone = Column(String(50), nullable=True)
    email = Column(String(255), nullable=True)
    city = Column(String(100), default="Bengaluru")
    customer_type = Column(String(50), default="D2C_CONSUMER")
    historical_success_rate = Column(Float, default=0.92)
    successful_payments_count = Column(Integer, default=8)
    average_payment_days = Column(Float, default=1.2)
    preferred_payment_method = Column(String(50), default="UPI")
    has_active_dispute = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    transactions = relationship("Transaction", back_populates="customer")


class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(String(100), primary_key=True, index=True)
    amount = Column(Float, nullable=False)
    currency = Column(String(10), default="INR")
    rail = Column(String(50), default="UPI_INTENT")
    original_failure_code = Column(String(100), default="INSUFFICIENT_FUNDS")
    failure_reason = Column(String(255), default="INSUFFICIENT_FUNDS")
    failure_category = Column(String(100), default="INSUFFICIENT_FUNDS")
    status = Column(String(50), default="FAILED_INITIAL")
    retry_attempts = Column(Integer, default=0)
    recovered_amount = Column(Float, default=0.0)
    recovered_at = Column(DateTime, nullable=True)
    razorpay_payment_id = Column(String(100), nullable=True)
    customer_id = Column(Integer, ForeignKey("customers.id"), nullable=False)
    correlation_id = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    # Relationships
    customer = relationship("Customer", back_populates="transactions")
    ai_decisions = relationship("AIDecision", back_populates="transaction", cascade="all, delete-orphan")
    policy_decisions = relationship("PolicyDecision", back_populates="transaction", cascade="all, delete-orphan")
    recovery_attempts = relationship("RecoveryAttempt", back_populates="transaction", cascade="all, delete-orphan")
    ptp_records = relationship("PTPRecord", back_populates="transaction", cascade="all, delete-orphan")
    audit_events = relationship("AuditEvent", back_populates="transaction", cascade="all, delete-orphan")


class AIDecision(Base):
    __tablename__ = "ai_decisions"

    id = Column(Integer, primary_key=True, autoincrement=True)
    transaction_id = Column(String(100), ForeignKey("transactions.id"), nullable=False)
    recommended_action = Column(String(100), nullable=False)
    recommended_channel = Column(String(50), default="WHATSAPP")
    recovery_probability = Column(Float, default=0.76)
    confidence = Column(Float, default=0.91)
    reason = Column(Text, nullable=True)
    evidence_json = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    transaction = relationship("Transaction", back_populates="ai_decisions")


class Policy(Base):
    __tablename__ = "policies"

    id = Column(Integer, primary_key=True, autoincrement=True)
    version = Column(String(50), default="v2.4", unique=True)
    max_autonomous_amount = Column(Float, default=10000.0)
    max_single_attempt_amount = Column(Float, default=5000.0)
    max_dunning_attempts = Column(Integer, default=3)
    min_recovery_probability = Column(Float, default=0.65)
    min_decision_confidence = Column(Float, default=0.80)
    require_human_approval_on_high_risk = Column(Boolean, default=True)
    stop_on_dispute = Column(Boolean, default=True)
    is_active = Column(Boolean, default=True)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow)


class PolicyDecision(Base):
    __tablename__ = "policy_decisions"

    id = Column(Integer, primary_key=True, autoincrement=True)
    transaction_id = Column(String(100), ForeignKey("transactions.id"), nullable=False)
    policy_version = Column(String(50), default="v2.4")
    decision = Column(String(50), nullable=False)  # APPROVE, MODIFY, BLOCK
    reason = Column(Text, nullable=False)
    original_action = Column(String(100), nullable=True)
    effective_action = Column(String(100), nullable=True)
    rules_checked_json = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    transaction = relationship("Transaction", back_populates="policy_decisions")


class RecoveryAttempt(Base):
    __tablename__ = "recovery_attempts"

    id = Column(Integer, primary_key=True, autoincrement=True)
    transaction_id = Column(String(100), ForeignKey("transactions.id"), nullable=False)
    channel = Column(String(50), default="WHATSAPP")
    attempt_number = Column(Integer, default=1)
    status = Column(String(50), default="SENT")
    customer_response = Column(Text, nullable=True)
    intent_classified = Column(String(50), nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    transaction = relationship("Transaction", back_populates="recovery_attempts")


class PTPRecord(Base):
    __tablename__ = "ptp_records"

    id = Column(Integer, primary_key=True, autoincrement=True)
    transaction_id = Column(String(100), ForeignKey("transactions.id"), nullable=False)
    amount = Column(Float, nullable=False)
    promised_date = Column(String(50), nullable=False)
    status = Column(String(50), default="ACTIVE")
    next_follow_up_date = Column(String(50), nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    transaction = relationship("Transaction", back_populates="ptp_records")
