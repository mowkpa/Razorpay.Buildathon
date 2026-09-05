from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
import datetime

from ..database import get_db
from ..models import Policy
from ..schemas import (
    PolicyResponse,
    PolicyUpdate,
    PolicyEvaluationRequest,
    PolicyEvaluationResponse,
)
from ..services.policy_service import PolicyService

router = APIRouter(prefix="/policies", tags=["Policies"])


@router.get("", response_model=List[PolicyResponse])
def get_policies(db: Session = Depends(get_db)):
    """List all merchant-defined governance policies."""
    policies = db.query(Policy).all()
    if not policies:
        default_policy = PolicyService.get_active_policy(db)
        return [default_policy]
    return policies


@router.put("/{policy_id}", response_model=PolicyResponse)
def update_policy(
    policy_id: int,
    payload: PolicyUpdate,
    db: Session = Depends(get_db)
):
    """Update policy limits and auto-bump policy version."""
    policy = db.query(Policy).filter(Policy.id == policy_id).first()
    if not policy:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Policy with id '{policy_id}' not found"
        )

    # 5.4 / 10.4: Version increment on policy edit
    try:
        current_num = float(policy.version.replace("v", ""))
        policy.version = f"v{(current_num + 0.1):.1f}"
    except Exception:
        policy.version = f"{policy.version}.1"

    if payload.max_autonomous_amount is not None:
        policy.max_autonomous_amount = payload.max_autonomous_amount
    if payload.max_single_attempt_amount is not None:
        policy.max_single_attempt_amount = payload.max_single_attempt_amount
    if payload.max_dunning_attempts is not None:
        policy.max_dunning_attempts = payload.max_dunning_attempts
    if payload.min_recovery_probability is not None:
        policy.min_recovery_probability = payload.min_recovery_probability
    if payload.min_decision_confidence is not None:
        policy.min_decision_confidence = payload.min_decision_confidence
    if payload.require_human_approval_on_high_risk is not None:
        policy.require_human_approval_on_high_risk = payload.require_human_approval_on_high_risk
    if payload.stop_on_dispute is not None:
        policy.stop_on_dispute = payload.stop_on_dispute

    policy.updated_at = datetime.datetime.utcnow()
    db.commit()
    db.refresh(policy)
    return policy


@router.post("/evaluate", response_model=PolicyEvaluationResponse)
def evaluate_policy(
    payload: PolicyEvaluationRequest,
    db: Session = Depends(get_db)
):
    """
    10.4: Evaluates proposed AI action against deterministic merchant policy.
    Returns: APPROVE, MODIFY, or BLOCK.
    """
    try:
        return PolicyService.evaluate(db, payload)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))
