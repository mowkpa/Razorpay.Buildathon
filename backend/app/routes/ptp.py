from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import PTPRecord
from ..schemas import PTPCreateRequest, PTPResponse
from ..services.ptp_service import PTPService

router = APIRouter(prefix="/ptp", tags=["Promise-to-Pay (PTP)"])


@router.post("", response_model=PTPResponse, status_code=status.HTTP_201_CREATED)
def create_ptp(payload: PTPCreateRequest, db: Session = Depends(get_db)):
    """10.9: Records a customer Promise-to-Pay and schedules follow-up."""
    try:
        return PTPService.create_ptp(
            db=db,
            transaction_id=payload.transaction_id,
            promised_date=payload.promised_date,
            amount=payload.amount,
            notes=payload.notes,
        )
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


@router.get("", response_model=List[PTPResponse])
def get_all_ptps(db: Session = Depends(get_db)):
    """List all active Promise-to-Pay commitments."""
    return db.query(PTPRecord).all()


@router.get("/{transaction_id}", response_model=PTPResponse)
def get_ptp_for_transaction(transaction_id: str, db: Session = Depends(get_db)):
    """Lookup PTP commitment for a specific transaction."""
    ptp = PTPService.get_ptp(db, transaction_id)
    if not ptp:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No PTP record found for transaction '{transaction_id}'"
        )
    return ptp
