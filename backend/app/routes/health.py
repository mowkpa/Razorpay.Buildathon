from fastapi import APIRouter
from fastapi.responses import JSONResponse
from sqlalchemy import text

from ..database import SessionLocal

router = APIRouter(tags=["Health & Reliability"])


@router.get("/health")
def health():
    """
    10. Real Health Endpoint
    Runs a real database ping ('SELECT 1') to verify connectivity.
    """
    db = SessionLocal()
    try:
        db.execute(text("SELECT 1"))
        return {
            "status": "healthy",
            "database": "connected",
            "state_machine": "enforced",
            "idempotency": "active",
        }
    except Exception as e:
        return JSONResponse(
            status_code=503,
            content={
                "status": "unhealthy",
                "database": "unavailable",
                "error": str(e),
            }
        )
    finally:
        db.close()
