from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import AuditEvent, Transaction
from ..schemas import AuditEventResponse
from ..services.audit_service import AuditService

router = APIRouter(prefix="/transactions", tags=["Audit Trail"])


@router.get("/{transaction_id}/audit", response_model=List[AuditEventResponse])
def get_transaction_audit_trail(
    transaction_id: str,
    db: Session = Depends(get_db)
):
    """
    10.12: Returns complete chronological timeline of events for any transaction.
    """
    tx = db.query(Transaction).filter(Transaction.id == transaction_id).first()
    if not tx:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Transaction '{transaction_id}' not found"
        )
    return AuditService.get_audit_trail(db, transaction_id)
