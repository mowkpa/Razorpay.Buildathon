import datetime
from sqlalchemy.orm import Session
from ..models import PTPRecord, Transaction
from .audit_service import AuditService
from ..schemas import PTPCreateRequest, PTPResponse


class PTPService:
    @staticmethod
    def create_ptp(
        db: Session,
        transaction_id: str,
        promised_date: str,
        amount: float = None,
        notes: str = None
    ) -> PTPRecord:
        tx = db.query(Transaction).filter(Transaction.id == transaction_id).first()
        if not tx:
            raise ValueError(f"Transaction '{transaction_id}' not found.")

        ptp_amount = amount if amount is not None else tx.amount

        # Create or update PTP Record
        ptp = db.query(PTPRecord).filter(PTPRecord.transaction_id == transaction_id).first()
        if not ptp:
            ptp = PTPRecord(
                transaction_id=transaction_id,
                amount=ptp_amount,
                promised_date=promised_date,
                status="ACTIVE",
                next_follow_up_date=promised_date,
                notes=notes or f"Customer committed to pay on {promised_date}",
            )
            db.add(ptp)
        else:
            ptp.amount = ptp_amount
            ptp.promised_date = promised_date
            ptp.status = "ACTIVE"
            ptp.next_follow_up_date = promised_date
            ptp.notes = notes

        # Transition Transaction to PTP_ACTIVE (Never falsely mark recovered)
        tx.status = "PTP_ACTIVE"

        # Log Audit Event
        AuditService.create_audit_event(
            db=db,
            transaction_id=transaction_id,
            actor="ACTION_EXECUTOR",
            action="PTP RECORD CREATED",
            reasoning=f"Promise-to-Pay scheduled for {promised_date} (Amount: ₹{ptp_amount:,.0f}). Follow-up sequenced.",
        )

        db.commit()
        db.refresh(ptp)
        return ptp

    @staticmethod
    def get_ptp(db: Session, transaction_id: str):
        return db.query(PTPRecord).filter(PTPRecord.transaction_id == transaction_id).first()
