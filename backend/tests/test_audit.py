import uuid


def test_audit_trail_records_lifecycle_milestones(client):
    """
    Test 13 — Audit Trail Completeness
    Every state change, AI decision, and policy check records an immutable audit entry.
    """
    txn_id = f"TXN_AUDIT_{uuid.uuid4().hex[:6].upper()}"

    # 1. Create Transaction (PAYMENT_FAILED recorded)
    client.post("/transactions", json={"id": txn_id, "amount": 4999, "customer_id": 1})

    # 2. AI Analysis (AI_ANALYZED recorded)
    client.post(f"/transactions/{txn_id}/analyze")

    # 3. Policy Evaluation (POLICY_APPROVE recorded)
    client.post(
        "/policies/evaluate",
        json={
            "transaction_id": txn_id,
            "recommended_action": "WHATSAPP_RECOVERY",
            "recovery_probability": 0.81,
            "confidence": 0.94,
        }
    )

    # 4. Recovery (Outreach recorded)
    client.post(f"/transactions/{txn_id}/recover")

    # Fetch Audit Trail
    audit_res = client.get(f"/transactions/{txn_id}/audit")
    assert audit_res.status_code == 200
    events = audit_res.json()

    assert len(events) >= 4
    event_types = [e.get("event_type") or e.get("action") for e in events]
    assert any("PAYMENT_FAILED" in str(et) for et in event_types)
    assert any("AI_ANALYZED" in str(et) or "AI" in str(et) for et in event_types)
    assert any("POLICY" in str(et) for et in event_types)
