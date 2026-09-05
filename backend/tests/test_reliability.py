import uuid
from app.services.state_machine import validate_transition, TransactionStatus


def test_payment_timeout_does_not_mark_recovered(client):
    """
    Test 11 — Payment Timeout
    Injected timeout holds transaction in PAYMENT_PENDING without marking false success.
    """
    txn_id = f"TXN_TIMEOUT_{uuid.uuid4().hex[:6].upper()}"
    client.post("/transactions", json={"id": txn_id, "amount": 4999, "customer_id": 1})
    client.post(f"/transactions/{txn_id}/recover")

    # Inject Payment Timeout failure
    inject_res = client.post(
        "/testing/failure-injection",
        json={"failure_type": "PAYMENT_TIMEOUT"}
    )
    assert inject_res.status_code == 200
    assert inject_res.json()["injected"] is True

    # Verify transaction remains safe in pending state and has NOT prematurely recovered
    tx = client.get(f"/transactions/{txn_id}").json()
    assert tx["status"] in ["RECOVERY_ACTIVE", "PAYMENT_PENDING"]
    assert tx["recovered_amount"] == 0.0


def test_recovery_retry_follows_valid_state_rules(client):
    """
    Test 12 — Recovery Retry
    Sequences retry attempts within allowed state transitions.
    """
    assert validate_transition(TransactionStatus.RECOVERY_ACTIVE, TransactionStatus.PAYMENT_PENDING) is True
    assert validate_transition(TransactionStatus.PAYMENT_PENDING, TransactionStatus.RECOVERED_SUCCESS) is True
    assert validate_transition(TransactionStatus.RETRYING_IN_WINDOW, TransactionStatus.RECOVERY_ACTIVE) is True


def test_correlation_id_propagation(client):
    """
    Test 14 — Correlation ID
    Ensures X-Correlation-ID is preserved and propagated across headers.
    """
    custom_cid = f"rec_{uuid.uuid4().hex[:10]}"

    response = client.get(
        "/health",
        headers={"X-Correlation-ID": custom_cid}
    )
    assert response.status_code == 200
    assert response.headers.get("X-Correlation-ID") == custom_cid


def test_real_database_health_check(client):
    """
    Test 15 — Real Database Health Check
    Executes SELECT 1 ping against database and returns 200 healthy.
    """
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["database"] == "connected"
