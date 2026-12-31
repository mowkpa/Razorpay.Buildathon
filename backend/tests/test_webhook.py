import json
import uuid
from conftest import generate_signature


def test_valid_webhook_accepted(client, webhook_secret):
    """Test 5 — Valid Webhook: Accepted and transaction recovered."""
    txn_id = f"TXN_WH_VALID_{uuid.uuid4().hex[:6].upper()}"

    # Setup transaction
    client.post("/transactions", json={"id": txn_id, "amount": 4999, "customer_id": 1})
    client.post(f"/transactions/{txn_id}/recover")

    payload = json.dumps({
        "event": "payment.captured",
        "payload": {
            "payment": {
                "entity": {
                    "id": f"pay_{uuid.uuid4().hex[:8]}",
                    "amount": 499900,
                    "currency": "INR",
                    "notes": {"transaction_id": txn_id}
                }
            }
        }
    }).encode("utf-8")

    event_id = f"evt_valid_{uuid.uuid4().hex[:8]}"
    sig = generate_signature(payload, webhook_secret)

    response = client.post(
        "/webhooks/razorpay",
        content=payload,
        headers={
            "X-Razorpay-Signature": sig,
            "x-razorpay-event-id": event_id,
            "Content-Type": "application/json"
        }
    )
    assert response.status_code == 200
    assert response.json()["status"] == "processed"

    # Verify transaction state
    tx_res = client.get(f"/transactions/{txn_id}")
    assert tx_res.status_code == 200
    assert tx_res.json()["status"] == "RECOVERED_SUCCESS"
    assert tx_res.json()["recovered_amount"] == 4999.0


def test_invalid_signature_rejected(client):
    """Test 6 — Invalid Signature: Rejected with 401 Unauthorized."""
    payload = json.dumps({"event": "payment.captured"}).encode("utf-8")

    response = client.post(
        "/webhooks/razorpay",
        content=payload,
        headers={
            "X-Razorpay-Signature": "fake_invalid_hex_signature_999",
            "x-razorpay-event-id": f"evt_inv_{uuid.uuid4().hex[:8]}",
            "Content-Type": "application/json"
        }
    )
    assert response.status_code == 401
    assert "Invalid webhook signature" in response.json()["detail"]


def test_missing_signature_rejected(client):
    """Test 7 — Missing Signature: Rejected with 400 Bad Request."""
    payload = json.dumps({"event": "payment.captured"}).encode("utf-8")

    response = client.post(
        "/webhooks/razorpay",
        content=payload,
        headers={
            "x-razorpay-event-id": f"evt_missing_sig_{uuid.uuid4().hex[:8]}",
            "Content-Type": "application/json"
        }
    )
    assert response.status_code == 400
    assert "Missing Razorpay signature" in response.json()["detail"]


def test_tampered_payload_rejected(client, webhook_secret):
    """Test 8 — Tampered Payload: Signature computed on original, body tampered."""
    original_payload = json.dumps({
        "event": "payment.captured",
        "payload": {"payment": {"entity": {"amount": 499900}}}
    }).encode("utf-8")

    # Signature is generated on the original payload
    original_sig = generate_signature(original_payload, webhook_secret)

    # Attacker alters the body to 9999900
    tampered_payload = json.dumps({
        "event": "payment.captured",
        "payload": {"payment": {"entity": {"amount": 9999900}}}
    }).encode("utf-8")

    response = client.post(
        "/webhooks/razorpay",
        content=tampered_payload,
        headers={
            "X-Razorpay-Signature": original_sig,
            "x-razorpay-event-id": f"evt_tamper_{uuid.uuid4().hex[:8]}",
            "Content-Type": "application/json"
        }
    )
    assert response.status_code == 401


def test_duplicate_webhook_idempotency(client, webhook_secret):
    """Test 9 — Duplicate Webhook: First processed, second duplicate."""
    event_id = f"evt_dup_{uuid.uuid4().hex[:8]}"

    payload = json.dumps({
        "event": "payment.captured",
        "payload": {
            "payment": {
                "entity": {
                    "id": "pay_dup_test_101",
                    "amount": 499900,
                    "currency": "INR",
                    "notes": {"transaction_id": "TXN_0042"}
                }
            }
        }
    }).encode("utf-8")

    valid_signature = generate_signature(payload, webhook_secret)
    headers = {
        "X-Razorpay-Signature": valid_signature,
        "x-razorpay-event-id": event_id,
        "Content-Type": "application/json"
    }

    # First call: Processed
    first = client.post("/webhooks/razorpay", content=payload, headers=headers)
    assert first.status_code == 200
    assert first.json()["status"] == "processed"

    # Second call with same event_id: Idempotency Protection
    second = client.post("/webhooks/razorpay", content=payload, headers=headers)
    assert second.status_code == 200
    assert second.json()["status"] == "duplicate"
    assert second.json()["event_id"] == event_id


def test_no_double_credit_on_replay(client, webhook_secret):
    """Test 10 — No Double Credit: Duplicate webhook does NOT increase recovered amount."""
    txn_id = f"TXN_NO_DBL_{uuid.uuid4().hex[:6].upper()}"
    client.post("/transactions", json={"id": txn_id, "amount": 4999, "customer_id": 1})
    client.post(f"/transactions/{txn_id}/recover")

    event_id = f"evt_nodbl_{uuid.uuid4().hex[:8]}"
    payload = json.dumps({
        "event": "payment.captured",
        "payload": {
            "payment": {
                "entity": {
                    "id": f"pay_nodbl_{uuid.uuid4().hex[:6]}",
                    "amount": 499900,
                    "currency": "INR",
                    "notes": {"transaction_id": txn_id}
                }
            }
        }
    }).encode("utf-8")

    sig = generate_signature(payload, webhook_secret)
    headers = {
        "X-Razorpay-Signature": sig,
        "x-razorpay-event-id": event_id,
        "Content-Type": "application/json"
    }

    # Call 1
    client.post("/webhooks/razorpay", content=payload, headers=headers)
    tx_after_1 = client.get(f"/transactions/{txn_id}").json()

    # Call 2 (Duplicate Replay)
    client.post("/webhooks/razorpay", content=payload, headers=headers)
    tx_after_2 = client.get(f"/transactions/{txn_id}").json()

    # Recovered amount must remain 4999.0, not double
    assert tx_after_1["recovered_amount"] == 4999.0
    assert tx_after_2["recovered_amount"] == 4999.0


def test_unconfigured_webhook_fails_closed(client, monkeypatch):
    monkeypatch.delenv("RAZORPAY_WEBHOOK_SECRET", raising=False)
    response = client.post("/webhooks/razorpay", json={"event": "payment.captured"},
                           headers={"X-Razorpay-Signature": "0" * 64,
                                    "x-razorpay-event-id": "evt_missing_configuration"})
    assert response.status_code == 500
    assert response.json()["detail"] == "Webhook secret not configured"
