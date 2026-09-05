import json
import datetime
from typing import Optional, Dict, Any
from sqlalchemy.orm import Session
from ..models import AuditEvent


def create_audit_event(
    db: Session,
    transaction_id: str,
    event_type: str,
    message: str,
    metadata: Optional[Dict[str, Any]] = None,
    correlation_id: Optional[str] = None,
    actor: Optional[str] = None,
    reasoning: Optional[str] = None
) -> AuditEvent:
    """
    4. Append-Only Audit Trail Service
    Only backend services create audit events.
    """
    event = AuditEvent(
        transaction_id=str(transaction_id),
        event_type=event_type,
        message=message,
        action=message if not reasoning else event_type,
        actor=actor or "SYSTEM",
        reasoning=reasoning or message,
        metadata_json=metadata or {},
        correlation_id=correlation_id,
        created_at=datetime.datetime.utcnow(),
        timestamp=datetime.datetime.utcnow(),
    )
    db.add(event)
    return event


class AuditService:
    @staticmethod
    def create_audit_event(
        db: Session,
        transaction_id: str,
        actor: str,
        action: str,
        reasoning: Optional[str] = None,
        metadata: Optional[Dict[str, Any]] = None,
        correlation_id: Optional[str] = None
    ) -> AuditEvent:
        event = create_audit_event(
            db=db,
            transaction_id=transaction_id,
            event_type=action,
            message=reasoning or action,
            metadata=metadata,
            correlation_id=correlation_id,
            actor=actor,
            reasoning=reasoning,
        )
        db.commit()
        db.refresh(event)
        return event

    @staticmethod
    def get_audit_trail(db: Session, transaction_id: str):
        return (
            db.query(AuditEvent)
            .filter(AuditEvent.transaction_id == str(transaction_id))
            .order_by(AuditEvent.timestamp.asc())
            .all()
        )
