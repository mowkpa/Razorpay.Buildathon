from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
import uuid
import datetime

from ..database import get_db
from ..models import Transaction, Customer, AuditEvent
from ..schemas import TransactionCreate, TransactionUpdate, TransactionResponse
from ..services.audit import create_audit_event

router = APIRouter(prefix="/transactions", tags=["Transactions"])


@router.get("", response_model=List[TransactionResponse])
def get_transactions(
    limit: int = 50,
    offset: int = 0,
    status: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """List transactions with optional filtering and pagination."""
    query = db.query(Transaction)
    if status:
        query = query.filter(Transaction.status == status)
    return query.offset(offset).limit(limit).all()


@router.get("/{transaction_id}", response_model=TransactionResponse)
def get_transaction(transaction_id: str, db: Session = Depends(get_db)):
    """Get single transaction details."""
    tx = db.query(Transaction).filter(Transaction.id == transaction_id).first()
    if not tx:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Transaction '{transaction_id}' not found"
        )
    return tx


@router.post("", response_model=TransactionResponse, status_code=status.HTTP_201_CREATED)
def create_transaction(payload: TransactionCreate, db: Session = Depends(get_db)):
    """Create a new failed payment transaction event."""
    # Verify customer exists or create default
    customer = db.query(Customer).filter(Customer.id == payload.customer_id).first()
    if not customer:
        customer = Customer(
            name="Default Customer",
            phone="+91 98450 11223",
            email="customer@example.in",
        )
        db.add(customer)
        db.commit()
        db.refresh(customer)
        payload.customer_id = customer.id

    tx_id = payload.id or f"TXN_{uuid.uuid4().hex[:6].upper()}"

    new_tx = Transaction(
        id=tx_id,
        amount=payload.amount,
        currency=payload.currency or "INR",
        rail=payload.rail or "UPI_INTENT",
        failure_reason=payload.failure_reason or "INSUFFICIENT_FUNDS",
        failure_category=payload.failure_category or "INSUFFICIENT_FUNDS",
        customer_id=payload.customer_id,
        status="FAILED_INITIAL",
        retry_attempts=0,
    )
    db.add(new_tx)

    # Initial Audit Log (4. Append-Only Audit Trail)
    create_audit_event(
        db=db,
        transaction_id=tx_id,
        event_type="PAYMENT_FAILED",
        message=f"Captured failure: ₹{payload.amount:,.0f} on {payload.rail} ({payload.failure_reason})",
        actor="REVENUE_DETECTOR",
        reasoning=f"Captured failure: ₹{payload.amount:,.0f} on {payload.rail} ({payload.failure_reason})",
    )
    db.commit()
    db.refresh(new_tx)
    return new_tx


@router.patch("/{transaction_id}", response_model=TransactionResponse)
def update_transaction(
    transaction_id: str,
    payload: TransactionUpdate,
    db: Session = Depends(get_db)
):
    """Update transaction status, recovery details, and retry count."""
    tx = db.query(Transaction).filter(Transaction.id == transaction_id).first()
    if not tx:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Transaction '{transaction_id}' not found"
        )

    if payload.status is not None:
        tx.status = payload.status
        if payload.status == "RECOVERED_SUCCESS":
            tx.recovered_amount = tx.amount
            tx.recovered_at = datetime.datetime.utcnow()

    if payload.recovered_amount is not None:
        tx.recovered_amount = payload.recovered_amount

    if payload.retry_attempts is not None:
        tx.retry_attempts = payload.retry_attempts

    if payload.razorpay_payment_id is not None:
        tx.razorpay_payment_id = payload.razorpay_payment_id

    db.commit()
    db.refresh(tx)
    return tx


@router.post("/{transaction_id}/analyze")
def analyze_transaction_by_id(transaction_id: str, db: Session = Depends(get_db)):
    """11.2: Trigger AI analysis on a specific transaction ID."""
    from ..services.ai_service import AIService
    try:
        return AIService.analyze_transaction(db, transaction_id)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


@router.post("/{transaction_id}/recover")
def recover_transaction_by_id(transaction_id: str, db: Session = Depends(get_db)):
    """11.4: Trigger recovery sequence on a specific transaction ID."""
    from ..services.recovery_service import RecoveryService
    try:
        return RecoveryService.start_recovery(db, transaction_id)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


@router.post("/reset-golden")
def reset_golden_transaction(db: Session = Depends(get_db)):
    """11.1: Reset or recreate Golden Transaction TXN-GOLDEN-001 and TXN_0042 to initial FAILED state."""
    cust = db.query(Customer).first()
    if not cust:
        cust = Customer(
            name="Meera Kapoor",
            phone="+91 98450 11223",
            email="meera.kapoor@example.in",
            city="Bengaluru",
            customer_type="D2C_CONSUMER",
            historical_success_rate=0.94,
            successful_payments_count=8,
            preferred_payment_method="UPI",
        )
        db.add(cust)
        db.commit()
        db.refresh(cust)

    for gid in ["TXN-GOLDEN-001", "TXN_0042"]:
        existing = db.query(Transaction).filter(Transaction.id == gid).first()
        if existing:
            existing.status = "FAILED_INITIAL"
            existing.recovered_amount = 0.0
            existing.recovered_at = None
            existing.retry_attempts = 0
            existing.razorpay_payment_id = None
        else:
            new_tx = Transaction(
                id=gid,
                amount=4999.0,
                currency="INR",
                rail="UPI_INTENT",
                failure_reason="INSUFFICIENT_FUNDS",
                failure_category="INSUFFICIENT_FUNDS",
                status="FAILED_INITIAL",
                customer_id=cust.id,
                retry_attempts=0,
            )
            db.add(new_tx)

    db.commit()
    return {"status": "reset", "transaction_ids": ["TXN-GOLDEN-001", "TXN_0042"], "state": "FAILED_INITIAL"}

