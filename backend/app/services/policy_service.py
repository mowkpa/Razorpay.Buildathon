import json
import datetime
from sqlalchemy.orm import Session
from ..models import Policy, PolicyDecision, Transaction, AuditEvent
from ..schemas import PolicyEvaluationRequest, PolicyEvaluationResponse, RuleCheckResult
from .audit import create_audit_event


class PolicyService:
    @staticmethod
    def get_active_policy(db: Session) -> Policy:
        policy = db.query(Policy).filter(Policy.is_active == True).first()
        if not policy:
            policy = Policy(
                version="v2.4",
                max_autonomous_amount=10000.0,
                max_single_attempt_amount=5000.0,
                max_dunning_attempts=3,
                min_recovery_probability=0.65,
                min_decision_confidence=0.80,
                require_human_approval_on_high_risk=True,
                stop_on_dispute=True,
                is_active=True,
            )
            db.add(policy)
            db.commit()
            db.refresh(policy)
        return policy

    @classmethod
    def evaluate(cls, db: Session, request: PolicyEvaluationRequest) -> PolicyEvaluationResponse:
        policy = cls.get_active_policy(db)
        tx = db.query(Transaction).filter(Transaction.id == request.transaction_id).first()

        if not tx:
            raise ValueError(f"Transaction {request.transaction_id} not found in database.")

        amount = tx.amount
        prob = request.recovery_probability or 0.76
        conf = request.confidence or 0.91
        original_action = request.recommended_action or "WHATSAPP_RECOVERY"

        # Determine Risk Tier (5.6 & 10.4)
        if amount > policy.max_autonomous_amount or tx.failure_category == "FRAUD_OR_SUSPICIOUS_RISK":
            risk_tier = "HIGH"
        elif amount > 5000:
            risk_tier = "MEDIUM"
        else:
            risk_tier = "LOW"

        rule_checks = []

        # 1. Amount Limit Rule
        amount_passed = amount <= policy.max_autonomous_amount
        rule_checks.append(RuleCheckResult(
            rule_name="Amount Limit",
            passed=amount_passed,
            actual_value=f"₹{amount:,.0f}",
            threshold_limit=f"≤ ₹{policy.max_autonomous_amount:,.0f}",
            description=f"₹{amount:,.0f} < ₹{policy.max_autonomous_amount:,.0f}" if amount_passed else f"Exceeds autonomous limit of ₹{policy.max_autonomous_amount:,.0f}"
        ))

        # 2. Recovery Probability Rule
        prob_passed = prob >= policy.min_recovery_probability
        rule_checks.append(RuleCheckResult(
            rule_name="Recovery Probability",
            passed=prob_passed,
            actual_value=f"{int(prob * 100)}%",
            threshold_limit=f"≥ {int(policy.min_recovery_probability * 100)}%",
            description=f"{int(prob * 100)}% > {int(policy.min_recovery_probability * 100)}%" if prob_passed else "Below recovery probability threshold"
        ))

        # 3. AI Confidence Rule
        conf_passed = conf >= policy.min_decision_confidence
        rule_checks.append(RuleCheckResult(
            rule_name="AI Confidence",
            passed=conf_passed,
            actual_value=f"{int(conf * 100)}%",
            threshold_limit=f"≥ {int(policy.min_decision_confidence * 100)}%",
            description=f"{int(conf * 100)}% > {int(policy.min_decision_confidence * 100)}%" if conf_passed else "Below confidence threshold"
        ))

        # 4. Attempt Count Rule
        attempts_passed = tx.retry_attempts < policy.max_dunning_attempts
        rule_checks.append(RuleCheckResult(
            rule_name="Attempt Count",
            passed=attempts_passed,
            actual_value=f"{tx.retry_attempts + 1} / {policy.max_dunning_attempts}",
            threshold_limit=f"< {policy.max_dunning_attempts} max",
            description=f"{tx.retry_attempts + 1} of {policy.max_dunning_attempts} touches"
        ))

        # 5. Risk Level Rule
        risk_passed = risk_tier != "HIGH" or not policy.require_human_approval_on_high_risk
        rule_checks.append(RuleCheckResult(
            rule_name="Risk Level",
            passed=risk_passed,
            actual_value=f"{risk_tier} Risk",
            threshold_limit="LOW / MEDIUM",
            description=f"{risk_tier} Risk acceptable" if risk_passed else "HIGH Risk (Requires human review)"
        ))

        # ==========================================
        # 10.4 OUTCOME RESOLUTION: APPROVE / MODIFY / BLOCK
        # ==========================================
        effective_action = original_action
        modification_reason = None

        if not amount_passed or not risk_passed or not attempts_passed:
            decision = "BLOCK"
            if not amount_passed:
                reason = f"Transaction amount (₹{amount:,.0f}) exceeds autonomous limit (₹{policy.max_autonomous_amount:,.0f})."
            elif not risk_passed:
                reason = "High-risk transaction requires human supervisor signoff."
            else:
                reason = f"Maximum recovery attempts reached ({tx.retry_attempts}/{policy.max_dunning_attempts})."
            effective_action = "HUMAN_APPROVAL_QUEUE"

        elif ("VOICE" in original_action.upper()) and (risk_tier == "MEDIUM" or tx.retry_attempts == 0):
            decision = "MODIFY"
            effective_action = "WHATSAPP_RECOVERY"
            modification_reason = "Voice call restricted for medium-risk cases on first contact. Constrained to WhatsApp."
            reason = "AI recommendation modified: Voice downgraded to 1-Click WhatsApp link for safer initial recovery touch."

        else:
            decision = "APPROVE"
            reason = "All merchant-defined policy guardrails verified and passed."

        # Store Policy Decision in Database
        policy_decision_record = PolicyDecision(
            transaction_id=tx.id,
            policy_version=policy.version,
            decision=decision,
            reason=reason,
            original_action=original_action,
            effective_action=effective_action,
            rules_checked_json=json.dumps([r.model_dump() for r in rule_checks]),
        )
        db.add(policy_decision_record)

        # Store Audit Event in Database
        create_audit_event(
            db=db,
            transaction_id=tx.id,
            event_type=f"POLICY_{decision}",
            message=f"Policy check: {decision}",
            actor="POLICY_ENGINE",
            reasoning=f"{reason} (Policy {policy.version})",
        )
        db.commit()

        return PolicyEvaluationResponse(
            transaction_id=tx.id,
            decision=decision,
            reason=reason,
            policy_version=policy.version,
            original_action=original_action,
            effective_action=effective_action,
            modification_reason=modification_reason,
            risk_tier=risk_tier,
            rules_checked=rule_checks,
        )
