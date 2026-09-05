from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import RecoveryAttempt
from ..schemas import (
    RecoveryStartRequest,
    RecoveryStartResponse,
    RecoveryRespondRequest,
    RecoveryRespondResponse,
    RecoveryAttemptResponse,
)
from ..services.recovery_service import RecoveryService

router = APIRouter(prefix="/recovery", tags=["Recovery Orchestration"])


@router.post("/start", response_model=RecoveryStartResponse)
def start_recovery(
    payload: RecoveryStartRequest,
    db: Session = Depends(get_db)
):
    """
    10.6 & 10.7: Initiates recovery outreach through AI diagnosis and Policy Gate.
    Dispatches WhatsApp/Voice/Retry if approved, or gates if blocked.
    """
    try:
        return RecoveryService.start_recovery(db, payload.transaction_id, payload.override_channel)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


@router.post("/respond", response_model=RecoveryRespondResponse)
def handle_customer_response(
    payload: RecoveryRespondRequest,
    db: Session = Depends(get_db)
):
    """
    10.8: Ingests customer reply (e.g. 'Paid', 'I will pay Friday') and classifies intent.
    Triggers Payment Verification (10.10) or PTP scheduling (10.9).
    """
    try:
        return RecoveryService.handle_customer_response(db, payload.transaction_id, payload.message)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


@router.get("/{transaction_id}", response_model=List[RecoveryAttemptResponse])
def get_recovery_attempts(
    transaction_id: str,
    db: Session = Depends(get_db)
):
    """Retrieve all recovery attempts made for a given transaction."""
    return (
        db.query(RecoveryAttempt)
        .filter(RecoveryAttempt.transaction_id == transaction_id)
        .order_by(RecoveryAttempt.attempt_number.asc())
        .all()
    )
