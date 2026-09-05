# RecoverAI — Autonomous Revenue Recovery Platform

> **RecoverAI is an autonomous revenue-recovery agent that detects payment failures, analyzes recovery opportunities, selects bounded recovery actions, executes them through controlled workflows, verifies payment outcomes, and maintains an auditable trail of every decision.**

---

## 1. What is RecoverAI?
**RecoverAI** is an enterprise-grade autonomous revenue recovery agent built for Indian merchants, SaaS providers, and D2C brands. It bridges the gap between **probabilistic AI intelligence** and **deterministic merchant governance**, ensuring payment drop-offs and subscription failures are recovered safely without financial risk.

---

## 2. What Problem Does It Solve?
* **₹100,000+ Cr.** annual GMV in India is lost to involuntary payment drop-offs, transient UPI timeouts, and insufficient funds.
* **Dumb Dunning Fatigue**: Generic, spammy SMS/email retries alienate high-LTV customers and ignore the underlying failure reason.
* **Unbounded AI Risk**: Traditional LLM agents cannot be given unrestricted financial agency to move money or trigger collection calls without strict policy guardrails.

---

## 3. How Does It Work?

```text
                     PAYMENT FAILURE
                           │
                           ▼
            TRANSACTION ENTERS FAILED STATE
                           │
                           ▼
                    AI ANALYSIS
         (Calculates Probability & Confidence)
                           │
                           ▼
                 POLICY ENGINE CHECK
              (APPROVE / MODIFY / BLOCK)
                           │
                           ▼
                 RECOVERY ACTION STARTS
              (WhatsApp 1-Click / Voice / Retry)
                           │
                           ▼
                    PAYMENT PENDING
                           │
                           ▼
               RAZORPAY WEBHOOK ARRIVES
                           │
                  ┌────────┴────────┐
                  ▼                 ▼
          HMAC-SHA256 RAW      IDEMPOTENCY CLAIM
          SIGNATURE VERIFIED   (x-razorpay-event-id)
                  │                 │
                  └────────┬────────┘
                           ▼
                STATE MACHINE VALIDATION
             (PAYMENT_PENDING → RECOVERED)
                           │
                           ▼
               REVENUE & DASHBOARD UPDATE
                           │
                           ▼
               APPEND-ONLY AUDIT TRAIL
```

---

## 4. Architecture

```text
                             FRONTEND (Next.js 14 :3000)
                                        │
                                        ▼
                               FASTAPI BACKEND (:8000)
                                        │
          ┌─────────────────────────────┼─────────────────────────────┐
          ▼                             ▼                             ▼
   TRANSACTIONS API                 AI SERVICE                  POLICY ENGINE
(GET, POST, PATCH, Reset)       (POST /ai/analyze)        (POST /policies/evaluate)
          │                             │                             │
          └─────────────────────────────┼─────────────────────────────┘
                                        ▼
                                 RECOVERY SERVICE
                       (WhatsApp 1-Click / Voice / Retry)
                                        │
                                        ▼
                                RAZORPAY WEBHOOKS
                        (POST /webhooks/razorpay)
                                        │
                        ┌───────────────┴───────────────┐
                        ▼                               ▼
               HMAC-SHA256 SIGNATURE              IDEMPOTENCY
              (Constant-Time Compare)        (Unique Event Claim)
                        │                               │
                        └───────────────┬───────────────┘
                                        ▼
                             STATE MACHINE VALIDATOR
                     (FAILED → ANALYZING → POLICY → RECOVERY
                            → PAYMENT_PENDING → RECOVERED)
                                        │
                        ┌───────────────┴───────────────┐
                        ▼                               ▼
                 DASHBOARD API                 APPEND-ONLY AUDIT
          (Real Database Statistics)       (Correlation ID Tracing)
```

---

## 5. AI Decision Flow
* **Probabilistic Diagnosis**: Analyzes customer history, payment method, failure codes, and retry counts to compute a `Recovery Probability` (e.g. **87%**) and `Confidence Score` (e.g. **94%**).
* **Evidence Matrix**: Generates verifiable rationale (*"Customer has 8 prior successful UPI payments; insufficient funds is transient"*).
* **Channel Selection**: Recommends the highest-converting intervention channel without executing until policy clearance.

---

## 6. Policy & Bounded Governance
* **Deterministic Guardrails**: The merchant defines strict boundaries (e.g., ₹10,000 max autonomous limit, max 3 dunning touches, cooling-off windows, and dispute kill-switches).
* **3 Outcomes**:
  * `🟢 APPROVE`: Compliant transactions execute autonomously.
  * `🟡 MODIFY`: Actions are downgraded for safety (e.g., Voice downgraded to WhatsApp on first contact).
  * `🔴 BLOCK`: High-risk or high-value transactions (e.g. ₹75,000) are gated to the **Human Review Queue**.

---

## 7. Multi-Channel Recovery
* **1-Click WhatsApp Deep-Links**: Contextual messages with pre-filled UPI payment links.
* **Hinglish Voice Agent**: Conversational AI for high-value subscription accounts.
* **Smart Retry Sequencer**: Synchronized retry clearing within the customer's salary window.

---

## 8. Webhook Security (HMAC-SHA256)
* Webhook requests are verified using constant-time comparison of `HMAC-SHA256(raw_bytes, secret)` against `X-Razorpay-Signature`.
* Spoofed or tampered payloads are rejected with `401 Unauthorized`.

---

## 9. Idempotency Protection
* Every webhook contains an `x-razorpay-event-id`.
* The `processed_webhooks` table enforces a database-level `UNIQUE` constraint. Duplicate deliveries safely return `{"status": "duplicate"}` without double-crediting revenue.

---

## 10. Append-Only Audit Trail
* Every transition, AI inference, policy check, and payment capture is recorded with a distributed `X-Correlation-ID` (e.g. `rec_8f92a71`) and timestamp.

---

## 11. Safe Failure Handling
> *"A production-grade autonomous system isn't defined only by how it succeeds. It also needs to fail safely."*
* When a `PAYMENT_TIMEOUT` or network drop occurs, transactions are held safely in `PAYMENT_PENDING` without false positive crediting.

---

## 12. Setup & How to Run

### Prerequisites
* Python 3.11+
* Node.js 18+

### 1. Backend Setup
```bash
cd backend
python -m venv venv

# Windows PowerShell:
.\venv\Scripts\Activate.ps1

pip install -r requirements.txt
uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```
* Backend API: `http://127.0.0.1:8000`
* Swagger Docs: `http://127.0.0.1:8000/docs`

### 2. Frontend Setup
```bash
# In the root project directory:
npm install
npm run dev -- -p 3000
```
* Dashboard UI: `http://localhost:3000`

---

## 13. Automated Tests (16 of 16 Passed)

```bash
cd backend
$env:PYTHONPATH = "."
pytest -v tests/
```

```powershell
============================= test session starts =============================
platform win32 -- Python 3.11.9, pytest-9.1.1, pluggy-1.6.0
rootdir: backend
collected 16 items

tests/test_audit.py::test_audit_trail_records_lifecycle_milestones PASSED [  6%]
tests/test_golden_transaction.py::test_golden_transaction PASSED         [ 12%]
tests/test_policy.py::test_high_value_transaction_blocked PASSED         [ 18%]
tests/test_policy_block.py::test_high_value_transaction_blocked PASSED   [ 25%]
tests/test_reliability.py::test_payment_timeout_does_not_mark_recovered PASSED [ 31%]
tests/test_reliability.py::test_recovery_retry_follows_valid_state_rules PASSED [ 37%]
tests/test_reliability.py::test_correlation_id_propagation PASSED        [ 43%]
tests/test_reliability.py::test_real_database_health_check PASSED        [ 50%]
tests/test_state_machine.py::test_valid_state_transitions PASSED         [ 56%]
tests/test_state_machine.py::test_invalid_state_transition PASSED        [ 62%]
tests/test_webhook.py::test_valid_webhook_accepted PASSED                [ 68%]
tests/test_webhook.py::test_invalid_signature_rejected PASSED            [ 75%]
tests/test_webhook.py::test_missing_signature_rejected PASSED            [ 81%]
tests/test_webhook.py::test_tampered_payload_rejected PASSED             [ 87%]
tests/test_webhook.py::test_duplicate_webhook_idempotency PASSED         [ 93%]
tests/test_webhook.py::test_no_double_credit_on_replay PASSED            [100%]

======================= 16 passed in 0.84s ========================
```

---

## 14. 5-Minute Presentation Pitch Script

1. **The Problem (0:00–0:45)**: Explain involuntary payment churn and the failure of dumb dunning SMS.
2. **The Dashboard (0:45–1:30)**: Point out **Revenue at Risk (₹1.57 Cr)** $\rightarrow$ **Recovered (₹1.38 Cr)** $\rightarrow$ **88.3% Recovery Rate** on `http://localhost:3000`.
3. **Hero Case 1: Golden Recovery (1:30–2:30)**: Show `TXN_0042` (₹4,999) $\rightarrow$ AI Diagnosis (87% prob) $\rightarrow$ Policy Approved $\rightarrow$ WhatsApp Link $\rightarrow$ Razorpay Webhook $\rightarrow$ `RECOVERED`.
4. **Hero Case 2: Bounded Policy Block (2:30–3:15)**: Show `TXN_RISK_001` (₹75,000) $\rightarrow$ Policy Blocks $\rightarrow$ Gated to Human Review Queue. AI recommendation $\ne$ permission.
5. **Security & Reliability (3:15–4:00)**: Show raw HMAC-SHA256 signature rejection (401) and webhook idempotency protection (`x-razorpay-event-id`).
6. **Safe Failure & Verification (4:00–5:00)**: Demonstrate `PAYMENT_TIMEOUT` handling and run `pytest -v tests/` to show all 16 integration tests passing live.
