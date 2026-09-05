from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field
import datetime


# ==========================================
# CUSTOMER SCHEMAS
# ==========================================
class CustomerBase(BaseModel):
    name: str
    phone: Optional[str] = None
    email: Optional[str] = None
    city: Optional[str] = "Bengaluru"
    customer_type: Optional[str] = "D2C_CONSUMER"
    historical_success_rate: Optional[float] = 0.92
    successful_payments_count: Optional[int] = 8
    preferred_payment_method: Optional[str] = "UPI"
    has_active_dispute: Optional[bool] = False


class CustomerCreate(CustomerBase):
    pass


class CustomerResponse(CustomerBase):
    id: int
    created_at: datetime.datetime

    class Config:
        from_attributes = True


# ==========================================
# TRANSACTION SCHEMAS (10.3)
# ==========================================
class TransactionCreate(BaseModel):
    amount: float
    currency: Optional[str] = "INR"
    rail: Optional[str] = "UPI_INTENT"
    failure_reason: Optional[str] = "INSUFFICIENT_FUNDS"
    failure_category: Optional[str] = "INSUFFICIENT_FUNDS"
    customer_id: int
    id: Optional[str] = None


class TransactionUpdate(BaseModel):
    status: Optional[str] = None
    recovered_amount: Optional[float] = None
    retry_attempts: Optional[int] = None
    razorpay_payment_id: Optional[str] = None


class TransactionResponse(BaseModel):
    id: str
    amount: float
    currency: str
    rail: str
    failure_reason: str
    failure_category: str
    status: str
    retry_attempts: int
    recovered_amount: float
    recovered_at: Optional[datetime.datetime] = None
    razorpay_payment_id: Optional[str] = None
    customer_id: int
    created_at: datetime.datetime
    customer: Optional[CustomerResponse] = None

    class Config:
        from_attributes = True


# ==========================================
# POLICY SCHEMAS (10.4)
# ==========================================
class RuleCheckResult(BaseModel):
    rule_name: str
    passed: bool
    actual_value: str
    threshold_limit: str
    description: str


class PolicyEvaluationRequest(BaseModel):
    transaction_id: str
    recommended_action: Optional[str] = "WHATSAPP_RECOVERY"
    recovery_probability: Optional[float] = 0.76
    confidence: Optional[float] = 0.91


class PolicyEvaluationResponse(BaseModel):
    transaction_id: str
    decision: str  # APPROVE, MODIFY, BLOCK
    reason: str
    policy_version: str
    original_action: str
    effective_action: str
    modification_reason: Optional[str] = None
    risk_tier: str
    rules_checked: List[RuleCheckResult]


class PolicyUpdate(BaseModel):
    max_autonomous_amount: Optional[float] = None
    max_single_attempt_amount: Optional[float] = None
    max_dunning_attempts: Optional[int] = None
    min_recovery_probability: Optional[float] = None
    min_decision_confidence: Optional[float] = None
    require_human_approval_on_high_risk: Optional[bool] = None
    stop_on_dispute: Optional[bool] = None


class PolicyResponse(BaseModel):
    id: int
    version: str
    max_autonomous_amount: float
    max_single_attempt_amount: float
    max_dunning_attempts: int
    min_recovery_probability: float
    min_decision_confidence: float
    require_human_approval_on_high_risk: bool
    stop_on_dispute: bool
    is_active: bool
    updated_at: datetime.datetime

    class Config:
        from_attributes = True


# ==========================================
# AI SERVICE SCHEMAS (10.5)
# ==========================================
class AIAnalyzeRequest(BaseModel):
    transaction_id: str


class AIAnalyzeResponse(BaseModel):
    transaction_id: str
    recommended_action: str
    recommended_channel: str
    recovery_probability: float
    confidence: float
    reason: str
    evidence: List[str]


# ==========================================
# RECOVERY SERVICE SCHEMAS (10.6, 10.7, 10.8)
# ==========================================
class RecoveryStartRequest(BaseModel):
    transaction_id: str
    override_channel: Optional[str] = None


class RecoveryStartResponse(BaseModel):
    transaction_id: str
    channel: str
    status: str
    policy_decision: str
    recovery_active: bool
    message: str
    payment_link: Optional[str] = None


class RecoveryAttemptResponse(BaseModel):
    id: int
    transaction_id: str
    channel: str
    attempt_number: int
    status: str
    customer_response: Optional[str] = None
    intent_classified: Optional[str] = None
    created_at: datetime.datetime

    class Config:
        from_attributes = True


class RecoveryRespondRequest(BaseModel):
    transaction_id: str
    message: str


class RecoveryRespondResponse(BaseModel):
    transaction_id: str
    intent: str  # PAID, PROMISE_TO_PAY, UNABLE_TO_PAY, DISPUTE, NEED_SUPPORT
    confidence: float
    next_action: str
    status: str
    verification_status: Optional[str] = None


# ==========================================
# PTP SCHEMAS (10.9)
# ==========================================
class PTPCreateRequest(BaseModel):
    transaction_id: str
    promised_date: str
    amount: Optional[float] = None
    notes: Optional[str] = None


class PTPResponse(BaseModel):
    id: int
    transaction_id: str
    amount: float
    promised_date: str
    status: str
    next_follow_up_date: Optional[str] = None
    notes: Optional[str] = None
    created_at: datetime.datetime

    class Config:
        from_attributes = True


# ==========================================
# PAYMENT VERIFICATION SCHEMAS (10.10)
# ==========================================
class PaymentVerifyRequest(BaseModel):
    transaction_id: str
    payment_id: Optional[str] = None
    simulate_not_found: Optional[bool] = False


class PaymentVerifyResponse(BaseModel):
    transaction_id: str
    payment_id: Optional[str] = None
    verified: bool
    status: str  # RECOVERED_SUCCESS or AWAITING_VERIFICATION
    recovered_amount: float
    message: str


# ==========================================
# RAZORPAY WEBHOOK SCHEMAS (10.11 & 10.17)
# ==========================================
class RazorpayWebhookPayload(BaseModel):
    event: str
    event_id: Optional[str] = None
    payload: Dict[str, Any]


# ==========================================
# AUDIT SCHEMAS (10.12)
# ==========================================
class AuditEventResponse(BaseModel):
    id: int
    transaction_id: str
    actor: str
    action: str
    reasoning: Optional[str] = None
    timestamp: datetime.datetime

    class Config:
        from_attributes = True


# ==========================================
# DASHBOARD SCHEMAS (10.13)
# ==========================================
class DashboardSummaryResponse(BaseModel):
    total_records: int
    total_failed_amount: float
    total_recovered_amount: float
    total_ptp_amount: float
    recovery_rate_percent: float
    recovered_count: int
    retrying_count: int
    ptp_count: int
    escalated_count: int
    blocked_count: int
    waiting_approval_count: int
