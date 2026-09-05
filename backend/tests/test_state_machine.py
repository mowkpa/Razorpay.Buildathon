import pytest
from app.services.state_machine import validate_transition, TransactionStatus


def test_valid_state_transitions():
    """
    Test 3 — Valid State Transitions
    Ensures that proper workflow progression is accepted.
    """
    assert validate_transition(TransactionStatus.FAILED_INITIAL, TransactionStatus.ANALYZING) is True
    assert validate_transition(TransactionStatus.ANALYZING, TransactionStatus.POLICY_REVIEW) is True
    assert validate_transition(TransactionStatus.POLICY_REVIEW, TransactionStatus.RECOVERY_ACTIVE) is True
    assert validate_transition(TransactionStatus.RECOVERY_ACTIVE, TransactionStatus.PAYMENT_PENDING) is True
    assert validate_transition(TransactionStatus.PAYMENT_PENDING, TransactionStatus.RECOVERED_SUCCESS) is True


def test_invalid_state_transition():
    """
    Test 4 — Invalid State Transitions
    Proves that illegal jumps (e.g. FAILED -> RECOVERED directly) are blocked by raising ValueError.
    """
    with pytest.raises(ValueError):
        validate_transition("FAILED", "RECOVERED")

    with pytest.raises(ValueError):
        validate_transition(TransactionStatus.FAILED_INITIAL, TransactionStatus.RECOVERED_SUCCESS)

    with pytest.raises(ValueError):
        validate_transition(TransactionStatus.BLOCKED, TransactionStatus.RECOVERED_SUCCESS)
