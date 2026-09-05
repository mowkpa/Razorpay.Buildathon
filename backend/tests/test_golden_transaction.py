import json
import uuid
from conftest import generate_signature


def test_golden_transaction(client, webhook_secret):
    """
    Test 1 — Golden Transaction (TXN-GOLDEN-001 / ₹4,999)
    Lifecycle: FAILED -> AI -> POLICY -> RECOVERY -> PAYMENT_PENDING -> WEBHOOK -> RECOVERED_SUCCESS
    """
    txn_id = f"TXN_GOLDEN_{uuid.uuid4().hex[:6].upper()}"

    # 1. Create Transaction in FAILED_INITIAL status
    response = client.post(
        "/transactions",
        json={
            "id": txn_id,
            "amount": 4999,
            "failure_reason": "INSUFFICIENT_FUNDS",
            "customer_id": 1,
        }
    )
    assert response.status_code in [200, 201]
    transaction = response.json()
    assert transaction["id"] == txn_id
    assert transaction["status"] == "FAILED_INITIAL"

    # 2. AI Analysis (Step 11.2)
    response = client.post(
        f"/transactions/{txn_id}/analyze"
    )
    assert response.status_code == 200
    ai_data = response.json()
    assert ai_data["recommended_action"] == "WHATSAPP_RECOVERY"
    assert ai_data["recovery_probability"] >= 0.65
    assert ai_data["confidence"] >= 0.80
    assert len(ai_data["evidence"]) >= 2

    # 3. Policy Evaluation (Step 11.3)
    response = client.post(
        "/policies/evaluate",
        json={
            "transaction_id": txn_id,
            "recommended_action": ai_data["recommended_action"],
            "recovery_probability": ai_data["recovery_probability"],
            "confidence": ai_data["confidence"],
        }
    )
    assert response.status_code == 200
    policy = response.json()
    assert policy["decision"] == "APPROVE"
    assert "guardrails verified" in policy["reason"] or "within" in policy["reason"]

    # 4. Recovery Outreach (Step 11.4 & 11.5)
    response = client.post(
        f"/transactions/{txn_id}/recover"
    )
    assert response.status_code == 200
    rec = response.json()
    assert rec["recovery_active"] is True

    # 5. Razorpay Webhook Simulation with HMAC-SHA256 Signature (Step 11.6 & 11.7)
    payment_id = f"pay_gold_{uuid.uuid4().hex[:8]}"
    webhook_body = json.dumps({
        "event": "payment.captured",
        "payload": {
            "payment": {
                "entity": {
                    "id": payment_id,
                    "amount": 499900,
                    "currency": "INR",
                    "notes": {
                        "transaction_id": txn_id
                    }
                }
            }
        }
    }).encode("utf-8")

    event_id = f"evt_gold_{uuid.uuid4().hex[:8]}"
    sig = generate_signature(webhook_body, webhook_secret)

    response = client.post(
        "/webhooks/razorpay",
        content=webhook_body,
        headers={
            "X-Razorpay-Signature": sig,
            "x-razorpay-event-id": event_id,
            "Content-Type": "application/json"
        }
    )
    assert response.status_code == 200
    assert response.json()["status"] == "processed"

    # 6. Fetch Final Transaction State (Step 11.9 & 11.10)
    response = client.get(f"/transactions/{txn_id}")
    assert response.status_code == 200
    final_tx = response.json()
    assert final_tx["status"] == "RECOVERED_SUCCESS"
    assert final_tx["recovered_amount"] == 4999.0
    assert final_tx["razorpay_payment_id"] == payment_id

    # 7. Verify Audit Trail (Step 11.11)
    response = client.get(f"/transactions/{txn_id}/audit")
    assert response.status_code == 200
    audit_events = response.json()
    assert len(audit_events) >= 4
