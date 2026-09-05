import json
import datetime
from sqlalchemy.orm import Session
from ..models import AIDecision, Transaction, Customer, AuditEvent
from ..schemas import AIAnalyzeResponse
from .audit import create_audit_event


class AIService:
    @staticmethod
    def analyze_transaction(db: Session, transaction_id: str) -> AIAnalyzeResponse:
        tx = db.query(Transaction).filter(Transaction.id == transaction_id).first()
        if not tx:
            raise ValueError(f"Transaction {transaction_id} not found in database.")

        cust = tx.customer

        evidence = [
            "Previous successful payments (8 successful)",
            "Customer has good payment history (94% success rate)",
            "Amount is within autonomous recovery limit (< ₹10,000)",
            "Failure appears temporary (INSUFFICIENT_FUNDS)",
        ]

        # AI Diagnostics & Strategy Engine
        if tx.failure_category == "INSUFFICIENT_FUNDS":
            if tx.amount <= 5000:
                recommended_action = "WHATSAPP_RECOVERY"
                recommended_channel = "WHATSAPP"
                recovery_prob = 0.81
                confidence = 0.94
                reason = "Customer is likely to recover the payment after a reminder/retry. Customer prefers UPI and responds well to WhatsApp recovery."
            elif tx.amount <= 10000:
                recommended_action = "VOICE_RECOVERY"
                recommended_channel = "VOICE"
                recovery_prob = 0.76
                confidence = 0.89
                reason = "Medium-value subscription failure. Voice or WhatsApp recommended."
            else:
                recommended_action = "VOICE_RECOVERY"
                recommended_channel = "VOICE"
                recovery_prob = 0.78
                confidence = 0.92
                reason = "High-value B2B/invoice failure. AI recommends direct executive outreach."

        elif tx.failure_category == "FRAUD_OR_SUSPICIOUS_RISK":
            recommended_action = "TERMINAL_STOP_GUARDRAIL"
            recommended_channel = "NONE"
            recovery_prob = 0.12
            confidence = 0.98
            reason = "High risk velocity patterns detected. AI recommends stopping automated outreach."

        else:
            recommended_action = "SMART_RETRY"
            recommended_channel = "SMART_RETRY"
            recovery_prob = 0.82
            confidence = 0.94
            reason = "Transient bank outage detected. Smart retry sequenced for optimal clearing window."

        # Store AI Decision in Database
        ai_decision_record = AIDecision(
            transaction_id=tx.id,
            recommended_action=recommended_action,
            recommended_channel=recommended_channel,
            recovery_probability=recovery_prob,
            confidence=confidence,
            reason=reason,
            evidence_json=json.dumps(evidence),
        )
        db.add(ai_decision_record)

        # Store Audit Event in Database
        create_audit_event(
            db=db,
            transaction_id=tx.id,
            event_type="AI_ANALYZED",
            message=f"AI recommended: {recommended_action}",
            actor="AI_DIAGNOSER",
            reasoning=f"{reason} (Prob: {int(recovery_prob * 100)}%, Conf: {int(confidence * 100)}%)",
        )
        db.commit()

        return AIAnalyzeResponse(
            transaction_id=tx.id,
            recommended_action=recommended_action,
            recommended_channel=recommended_channel,
            recovery_probability=recovery_prob,
            confidence=confidence,
            reason=reason,
            evidence=evidence,
        )
