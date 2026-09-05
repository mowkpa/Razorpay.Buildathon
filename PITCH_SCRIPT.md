# 🎙️ 5-Minute Pitch & Demo Script — Mapple Recovery AI
> *Tailored for the Razorpay AI Buildathon (Track 03: AI Revenue Recovery)*

---

### ⏱️ Timeline & Structure Breakdown (Total: 5:00)
- **0:00 – 0:45**: The Problem & Indian Fintech Revenue Leakage
- **0:45 – 1:45**: Architecture & AI Decision Loop
- **1:45 – 3:30**: Live Product Demo (Batch Simulation, WhatsApp Simulator & Voice Agent)
- **3:30 – 4:15**: Bounded Guardrails, Stopping Rules & Audit Trail ("The Bar")
- **4:15 – 5:00**: Real-World ROI & Closing Pitch

---

## 🎬 Word-for-Word Script

### 1. Hook & Problem Statement (0:00 – 0:45)
> "Hi everyone, I’m thrilled to present **Mapple Recovery AI** for Track 03 of the Razorpay AI Buildathon.
> 
> In Indian commerce and fintech, revenue loss rarely happens in one clean step. A payment degrades because of bank server timeouts, a user abandons cart after the OTP screen, a recurring UPI Autopay mandate token halts due to end-of-month liquidity dips, or a high-ticket B2B invoice gets stuck in accounts payable.
> 
> Traditional dunning relies on 'dumb immediate retries'—which fail 86% of the time—or slow, manual operations teams taking 72+ hours.
> 
> Today, I'm showing how **Mapple Recovery AI** closes the loop: autonomously detecting revenue at risk, diagnosing root causes, and executing compliant, bounded recovery workflows."

---

### 2. Architecture & The Intelligence Layer (0:45 – 1:45)
*(Screen: Show the Interactive Decision Pipeline in Mapple Recovery AI)*
> "Here is our architecture:
> 1. **Ingestion**: We ingest events across all rails—Razorpay test webhooks for `payment.failed` and `subscription.halted`, checkout drop-offs, and B2B invoices.
> 2. **AI Diagnostics**: Our engine doesn't just retry blindly. It classifies error codes, checks historical customer liquidity, and determines whether an issue is a transient bank error, an expired token, an abandoned cart, or a terminal fraud pattern.
> 3. **Bounded Compliance Engine**: Before taking any action, the AI passes through our strict RBI and anti-spam guardrails—capping attempts at 3, applying 24-hour cooling periods, and respecting quiet hours (9 PM to 9 AM).
> 4. **Multi-Channel Dispatch**: We trigger the optimal channel: 1-Click Razorpay UPI Fallback Links, Smart Mandate Retry sequencing, Hinglish WhatsApp bots, or AI Voice recovery."

---

### 3. Live Demo & Batch Simulation (1:45 – 3:30)
*(Action: Click 'Run Autonomous Batch' on the 55-Record Console)*
> "Let’s see it in action across our benchmark batch of **55 diverse real-world transactions** representing **₹14,82,450 of at-risk revenue**.
> 
> When I click **'Run Autonomous Batch'**, the agent processes the queue in real-time. Notice how the live counters update dynamically:
> - For **Aarav Sharma**, whose UPI mandate failed due to month-end balance, Mapple's **Smart Retry Matrix** calculates his salary cycle and sequences a debit on the 1st of the month at 8:30 AM—yielding a 92% success rate.
> - For **Meera Kapoor**, who dropped off at checkout, our **Hinglish WhatsApp Bot** delivers a personalized message with a 1-Click Razorpay UPI intent button (`upi://pay`).
> - For **B2B overdue receivables**, our **Hinglish AI Voice Agent** contacts the finance desk to secure and log a confirmed Promise-to-Pay (PTP) date.
> 
> Look at the final metrics: **₹11.6 Lakhs recovered**, achieving a **78.4% net recovery rate** with an average latency of just **3.8 hours**!"

---

### 4. Meeting "The Bar": Stopping Rules & Audit Trail (3:30 – 4:15)
*(Action: Open the Audit Ledger for a Fraud Transaction & the Guardrail Settings)*
> "The Razorpay Buildathon prompt emphasized: *'Don’t just identify the problem. Show measured money recovered across a batch, with compliant escalation, stopping rules, and an audit trail.'*
> 
> Let's look at transaction `tx_fraud_401`. When our diagnostic engine detected suspicious card testing velocity, it didn't spam retries. It triggered our **Fraud Velocity Circuit Breaker**—instantly halting actions to protect the merchant from dispute fees and penalty fines.
> 
> Furthermore, every single API call, decision confidence, and webhook event is recorded in our **cryptographic audit ledger**, which can be exported directly as an audit report."

---

### 5. Closing & Conclusion (4:15 – 5:00)
> "Mapple Recovery AI transforms revenue recovery from a broken, manual cost-center into an autonomous profit engine for Razorpay merchants.
> 
> The codebase is fully modular, type-safe, and integrated with official Razorpay test mode APIs.
> 
> Thank you to the Razorpay team for this incredible Buildathon challenge—I would love the opportunity to bring this level of engineering rigor and user-centric design to Razorpay as an AI Builder Intern!"

---
*(End of recording. Export video in 1080p, upload to YouTube unlisted or Loom, and submit!)*
