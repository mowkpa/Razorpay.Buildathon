import datetime
from typing import Optional, Tuple
from sqlalchemy.orm import Session

from ..models import Transaction, RecoveryAttempt, Customer
from .ai_service import AIService
from .policy_service import PolicyService
from .payment_service import PaymentService
from .ptp_service import PTPService
from .audit_service import AuditService
from ..schemas import (
    PolicyEvaluationRequest,
    RecoveryStartResponse,
    RecoveryRespondResponse,
)


class RecoveryService:
    @classmethod
    def start_recovery(
        cls,
        db: Session,
        transaction_id: str,
        override_channel: Optional[str] = None
    ) -> RecoveryStartResponse:
        tx = db.query(Transaction).filter(Transaction.id == transaction_id).first()
        if not tx:
            raise ValueError(f"Transaction '{transaction_id}' not found.")

        # 1. Step 10.5: Get AI Analysis & Recommendation
        ai_result = AIService.analyze_transaction(db, transaction_id)
        recommended_action = override_channel or ai_result.recommended_action

        # 2. Step 10.4: Evaluate Policy Gate
        policy_eval = PolicyService.evaluate(
            db,
            PolicyEvaluationRequest(
                transaction_id=transaction_id,
                recommended_action=recommended_action,
                recovery_probability=ai_result.recovery_probability,
                confidence=ai_result.confidence,
            )
        )

        # 3. Branching Based on Policy Decision (APPROVE / MODIFY / BLOCK)
        if policy_eval.decision == "BLOCK":
            tx.status = "WAITING_FOR_APPROVAL"
            AuditService.create_audit_event(
                db=db,
                transaction_id=transaction_id,
                actor="POLICY_ENGINE",
                action="AUTONOMOUS ACTION BLOCKED",
                reasoning=f"{policy_eval.reason} Gated for supervisor approval.",
            )
            db.commit()
            return RecoveryStartResponse(
                transaction_id=transaction_id,
                channel="NONE",
                status="WAITING_FOR_APPROVAL",
                policy_decision="BLOCK",
                recovery_active=False,
                message="Autonomous recovery blocked by policy. Gated to Human Review Queue.",
                payment_link=None,
            )

        # Approved or Modified: Execute Safe Action (10.7)
        effective_channel = policy_eval.effective_action or "WHATSAPP_RECOVERY"
        attempt_num = tx.retry_attempts + 1
        tx.retry_attempts = attempt_num
        tx.status = "RECOVERY_ACTIVE"

        # Record in recovery_attempts table
        attempt_record = RecoveryAttempt(
            transaction_id=tx.id,
            channel=effective_channel,
            attempt_number=attempt_num,
            status="SENT",
        )
        db.add(attempt_record)

        # Log Execution Audit Event
        payment_link = f"https://rzp.io/i/rec_{tx.id.lower()}"
        action_name = "WhatsApp Recovery Link Sent" if "WHATSAPP" in effective_channel else "Voice Agent Outreach Initiated"
        
        AuditService.create_audit_event(
            db=db,
            transaction_id=transaction_id,
            actor="ACTION_EXECUTOR",
            action=action_name,
            reasoning=f"Dispatched 1-Click recovery to customer via {effective_channel} (Attempt {attempt_num}).",
            metadata={"payment_link": payment_link, "channel": effective_channel}
        )

        db.commit()
        db.refresh(tx)

        return RecoveryStartResponse(
            transaction_id=transaction_id,
            channel=effective_channel,
            status="RECOVERY_ACTIVE",
            policy_decision=policy_eval.decision,
            recovery_active=True,
            message=f"Recovery outreach dispatched via {effective_channel}.",
            payment_link=payment_link,
        )

    @staticmethod
    def classify_intent(message: str) -> Tuple[str, float]:
        """10.8: Classifies customer intent using structured pattern matching."""
        lower = message.lower().strip()
        if any(w in lower for w in ["paid", "done", "completed", "gpay", "sent", "phonepe", "transferred"]):
            return "PAID", 0.94
        if any(w in lower for w in ["tomorrow", "later", "friday", "next week", "salary", "2 days", "pay in"]):
            return "PROMISE_TO_PAY", 0.91
        if any(w in lower for w in ["cannot", "can't", "no money", "cancel", "unable", "broke"]):
            return "UNABLE_TO_PAY", 0.89
        if any(w in lower for w in ["dispute", "wrong", "fraud", "scam", "unauthorized"]):
            return "DISPUTE", 0.96
        return "NEED_SUPPORT", 0.85

    @classmethod
    def handle_customer_response(
        cls,
        db: Session,
        transaction_id: str,
        message: str,
        simulate_unverified: bool = False
    ) -> RecoveryRespondResponse:
        tx = db.query(Transaction).filter(Transaction.id == transaction_id).first()
        if not tx:
            raise ValueError(f"Transaction '{transaction_id}' not found.")

        intent, confidence = cls.classify_intent(message)

        # Log Customer Message and Intent Classification
        AuditService.create_audit_event(
            db=db,
            transaction_id=transaction_id,
            actor="INTERVENTION_ORCHESTRATOR",
            action="Customer response received",
            reasoning=f'Customer message: "{message}"',
        )
        AuditService.create_audit_event(
            db=db,
            transaction_id=transaction_id,
            actor="AI_DIAGNOSER",
            action=f"Intent classified: {intent}",
            reasoning=f"Classified intent as {intent} with {int(confidence * 100)}% confidence.",
        )

        # Update last recovery attempt record
        last_attempt = (
            db.query(RecoveryAttempt)
            .filter(RecoveryAttempt.transaction_id == transaction_id)
            .order_by(RecoveryAttempt.created_at.desc())
            .first()
        )
        if last_attempt:
            last_attempt.customer_response = message
            last_attempt.intent_classified = intent

        # Branching (10.8)
        if intent == "PAID":
            # Never blindly trust "Paid" -> Verify via payment service
            verify_res = PaymentService.verify_payment(
                db=db,
                transaction_id=transaction_id,
                simulate_not_found=simulate_unverified,
            )
            return RecoveryRespondResponse(
                transaction_id=transaction_id,
                intent=intent,
                confidence=confidence,
                next_action="PAYMENT_VERIFIED" if verify_res.verified else "HOLD_IN_AWAITING_VERIFICATION",
                status=verify_res.status,
                verification_status=verify_res.status,
            )

        elif intent == "PROMISE_TO_PAY":
            # Create PTP Record (10.9)
            promised_date = "Aug 27, 2026"
            if "tomorrow" in message.lower():
                promised_date = "Tomorrow"
            elif "friday" in message.lower():
                promised_date = "This Friday"

            ptp = PTPService.create_ptp(
                db=db,
                transaction_id=transaction_id,
                promised_date=promised_date,
                notes=f'Customer promised: "{message}"',
            )
            return RecoveryRespondResponse(
                transaction_id=transaction_id,
                intent=intent,
                confidence=confidence,
                next_action="SCHEDULE_PTP_FOLLOWUP",
                status="PTP_ACTIVE",
                verification_status=None,
            )

        elif intent == "UNABLE_TO_PAY":
            tx.status = "HUMAN_ESCALATED"
            AuditService.create_audit_event(
                db=db,
                transaction_id=transaction_id,
                actor="POLICY_ENGINE",
                action="ESCALATED TO HUMAN DESK",
                reasoning="Customer expressed hardship/inability to settle. Requires concessions desk follow-up.",
            )
            db.commit()
            return RecoveryRespondResponse(
                transaction_id=transaction_id,
                intent=intent,
                confidence=confidence,
                next_action="HUMAN_SUPERVISOR_REVIEW",
                status="HUMAN_ESCALATED",
                verification_status=None,
            )

        elif intent == "DISPUTE":
            tx.status = "GRACEFULLY_STOPPED"
            AuditService.create_audit_event(
                db=db,
                transaction_id=transaction_id,
                actor="COMPLIANCE_GUARDRAIL",
                action="DISPUTE SHIELD: RECOVERY STOPPED",
                reasoning="Customer flagged unauthorized payment/dispute. Automated outreach terminated.",
            )
            db.commit()
            return RecoveryRespondResponse(
                transaction_id=transaction_id,
                intent=intent,
                confidence=confidence,
                next_action="TERMINATE_AUTOMATION",
                status="GRACEFULLY_STOPPED",
                verification_status=None,
            )

        else:
            return RecoveryRespondResponse(
                transaction_id=transaction_id,
                intent=intent,
                confidence=confidence,
                next_action="ROUTED_TO_SUPPORT",
                status=tx.status,
                verification_status=None,
            )
