from enum import Enum
from typing import Dict, List


class TransactionStatus(str, Enum):
    FAILED = "FAILED"
    FAILED_INITIAL = "FAILED_INITIAL"
    ANALYZING = "ANALYZING"
    POLICY_REVIEW = "POLICY_REVIEW"
    RECOVERY_PENDING = "RECOVERY_PENDING"
    RECOVERY_ACTIVE = "RECOVERY_ACTIVE"
    RECOVERY_SENT = "RECOVERY_SENT"
    PAYMENT_PENDING = "PAYMENT_PENDING"
    PTP_ACTIVE = "PTP_ACTIVE"
    AWAITING_VERIFICATION = "AWAITING_VERIFICATION"
    RETRYING_IN_WINDOW = "RETRYING_IN_WINDOW"
    RECOVERED = "RECOVERED"
    RECOVERED_SUCCESS = "RECOVERED_SUCCESS"
    BLOCKED = "BLOCKED"
    GRACEFULLY_STOPPED = "GRACEFULLY_STOPPED"
    HUMAN_REVIEW = "HUMAN_REVIEW"
    WAITING_FOR_APPROVAL = "WAITING_FOR_APPROVAL"
    HUMAN_ESCALATED = "HUMAN_ESCALATED"
    MANUALLY_REJECTED = "MANUALLY_REJECTED"


ALLOWED_TRANSITIONS: Dict[TransactionStatus, List[TransactionStatus]] = {
    TransactionStatus.FAILED: [
        TransactionStatus.ANALYZING,
        TransactionStatus.FAILED_INITIAL,
    ],
    TransactionStatus.FAILED_INITIAL: [
        TransactionStatus.ANALYZING,
        TransactionStatus.POLICY_REVIEW,
        TransactionStatus.RECOVERY_ACTIVE,
        TransactionStatus.WAITING_FOR_APPROVAL,
        TransactionStatus.BLOCKED,
        TransactionStatus.GRACEFULLY_STOPPED,
    ],
    TransactionStatus.ANALYZING: [
        TransactionStatus.POLICY_REVIEW,
        TransactionStatus.RECOVERY_PENDING,
        TransactionStatus.RECOVERY_ACTIVE,
        TransactionStatus.BLOCKED,
        TransactionStatus.HUMAN_REVIEW,
        TransactionStatus.WAITING_FOR_APPROVAL,
    ],
    TransactionStatus.POLICY_REVIEW: [
        TransactionStatus.RECOVERY_PENDING,
        TransactionStatus.RECOVERY_ACTIVE,
        TransactionStatus.RECOVERY_SENT,
        TransactionStatus.BLOCKED,
        TransactionStatus.GRACEFULLY_STOPPED,
        TransactionStatus.HUMAN_REVIEW,
        TransactionStatus.WAITING_FOR_APPROVAL,
    ],
    TransactionStatus.RECOVERY_PENDING: [
        TransactionStatus.RECOVERY_SENT,
        TransactionStatus.RECOVERY_ACTIVE,
    ],
    TransactionStatus.RECOVERY_ACTIVE: [
        TransactionStatus.PAYMENT_PENDING,
        TransactionStatus.AWAITING_VERIFICATION,
        TransactionStatus.PTP_ACTIVE,
        TransactionStatus.RECOVERED,
        TransactionStatus.RECOVERED_SUCCESS,
        TransactionStatus.HUMAN_ESCALATED,
        TransactionStatus.GRACEFULLY_STOPPED,
        TransactionStatus.RETRYING_IN_WINDOW,
    ],
    TransactionStatus.RECOVERY_SENT: [
        TransactionStatus.PAYMENT_PENDING,
        TransactionStatus.AWAITING_VERIFICATION,
        TransactionStatus.PTP_ACTIVE,
        TransactionStatus.RECOVERED,
        TransactionStatus.RECOVERED_SUCCESS,
        TransactionStatus.HUMAN_ESCALATED,
    ],
    TransactionStatus.PAYMENT_PENDING: [
        TransactionStatus.RECOVERED,
        TransactionStatus.RECOVERED_SUCCESS,
        TransactionStatus.AWAITING_VERIFICATION,
    ],
    TransactionStatus.AWAITING_VERIFICATION: [
        TransactionStatus.RECOVERED,
        TransactionStatus.RECOVERED_SUCCESS,
        TransactionStatus.HUMAN_ESCALATED,
    ],
    TransactionStatus.PTP_ACTIVE: [
        TransactionStatus.RECOVERED,
        TransactionStatus.RECOVERED_SUCCESS,
        TransactionStatus.RECOVERY_ACTIVE,
        TransactionStatus.HUMAN_ESCALATED,
    ],
    TransactionStatus.RETRYING_IN_WINDOW: [
        TransactionStatus.RECOVERY_ACTIVE,
        TransactionStatus.RECOVERED,
        TransactionStatus.RECOVERED_SUCCESS,
    ],
    TransactionStatus.HUMAN_REVIEW: [
        TransactionStatus.RECOVERY_PENDING,
        TransactionStatus.RECOVERY_ACTIVE,
        TransactionStatus.RECOVERED,
        TransactionStatus.RECOVERED_SUCCESS,
        TransactionStatus.BLOCKED,
        TransactionStatus.MANUALLY_REJECTED,
    ],
    TransactionStatus.WAITING_FOR_APPROVAL: [
        TransactionStatus.RECOVERY_ACTIVE,
        TransactionStatus.RECOVERED,
        TransactionStatus.RECOVERED_SUCCESS,
        TransactionStatus.BLOCKED,
        TransactionStatus.MANUALLY_REJECTED,
    ],
    TransactionStatus.HUMAN_ESCALATED: [
        TransactionStatus.RECOVERED,
        TransactionStatus.RECOVERED_SUCCESS,
        TransactionStatus.BLOCKED,
        TransactionStatus.MANUALLY_REJECTED,
    ],
    TransactionStatus.BLOCKED: [],
    TransactionStatus.GRACEFULLY_STOPPED: [],
    TransactionStatus.MANUALLY_REJECTED: [],
    TransactionStatus.RECOVERED: [],
    TransactionStatus.RECOVERED_SUCCESS: [],
}


def normalize_status(status_str: str) -> TransactionStatus:
    """Normalizes string or enum to canonical TransactionStatus."""
    if isinstance(status_str, TransactionStatus):
        return status_str
    clean = str(status_str).strip().upper()
    try:
        return TransactionStatus(clean)
    except ValueError:
        # Map common aliases
        if clean == "FAILED":
            return TransactionStatus.FAILED_INITIAL
        if clean == "RECOVERED":
            return TransactionStatus.RECOVERED_SUCCESS
        if clean == "HUMAN_REVIEW":
            return TransactionStatus.WAITING_FOR_APPROVAL
        raise ValueError(f"Unknown transaction status: '{status_str}'")


def validate_transition(current, new) -> bool:
    """
    1. Transaction State Machine Validator
    Validates if transitioning from 'current' to 'new' is permitted.
    Raises ValueError if transition is illegal.
    """
    curr_norm = normalize_status(current)
    new_norm = normalize_status(new)

    allowed = ALLOWED_TRANSITIONS.get(curr_norm, [])

    # Direct match or alias match
    if new_norm not in allowed and TransactionStatus(new) not in allowed:
        raise ValueError(
            f"Invalid transaction transition: {curr_norm.value} -> {new_norm.value}"
        )

    return True
