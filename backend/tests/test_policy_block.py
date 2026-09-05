import uuid


def test_high_value_transaction_blocked(client):
    """
    13. Policy Block Integration Test
    Proves that high-value transactions (₹75,000 > ₹10,000 limit) are deterministically BLOCKED.
    AI recommendation != permission.
    """
    txn_id = f"TXN_RISK_{uuid.uuid4().hex[:6].upper()}"

    # 1. Create ₹75,000 High-Value Transaction
    response = client.post(
        "/transactions",
        json={
            "id": txn_id,
            "amount": 75000,
            "failure_reason": "INSUFFICIENT_FUNDS",
            "customer_id": 1,
        }
    )
    assert response.status_code in [200, 201]

    # 2. Evaluate Policy
    response = client.post(
        "/policies/evaluate",
        json={
            "transaction_id": txn_id,
            "recommended_action": "VOICE_RECOVERY",
            "recovery_probability": 0.78,
            "confidence": 0.92,
        }
    )
    assert response.status_code == 200
    result = response.json()

    assert result["decision"] == "BLOCK"
    assert "exceeds autonomous limit" in result["reason"]
    assert result["effective_action"] == "HUMAN_APPROVAL_QUEUE"

    # 3. Attempt Recovery Start (Should not dispatch outreach)
    response = client.post(
        "/recovery/start",
        json={"transaction_id": txn_id}
    )
    assert response.status_code == 200
    rec_res = response.json()
    assert rec_res["policy_decision"] == "BLOCK"
    assert rec_res["recovery_active"] is False
    assert rec_res["status"] == "WAITING_FOR_APPROVAL"
