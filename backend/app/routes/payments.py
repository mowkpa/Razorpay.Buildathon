from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..schemas import PaymentVerifyRequest, PaymentVerifyResponse
from ..services.payment_service import PaymentService

router = APIRouter(prefix="/payments", tags=["Payment Verification"])


@router.post("/verify", response_model=PaymentVerifyResponse)
def verify_payment(
    payload: PaymentVerifyRequest,
    db: Session = Depends(get_db)
):
    """
    10.10: Explicit gateway settlement check.
    Never blindly trusts user claims: returns CONFIRMED (RECOVERED) or NOT_FOUND (WAITING).
    """
    try:
        return PaymentService.verify_payment(
            db=db,
            transaction_id=payload.transaction_id,
            payment_id=payload.payment_id,
            simulate_not_found=payload.simulate_not_found or False,
        )
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))
