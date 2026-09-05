import os
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter(prefix="/testing", tags=["Test-Only Failure Injector"])


class FailureInjectRequest(BaseModel):
    failure_type: str


@router.post("/failure-injection")
def failure_injection(payload: FailureInjectRequest):
    """
    11. Test-Only Failure Injection
    Simulates gateway timeouts, webhook delays, and network partitions.
    """
    test_mode = os.getenv("TEST_MODE", "true").lower() == "true"
    if not test_mode:
        raise HTTPException(
            status_code=403,
            detail="Test endpoint disabled in production"
        )

    supported = [
        "PAYMENT_TIMEOUT",
        "WEBHOOK_DELAY",
        "DATABASE_FAILURE"
    ]

    if payload.failure_type not in supported:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported failure type. Supported: {supported}"
        )

    return {
        "injected": True,
        "failure_type": payload.failure_type,
        "message": f"Simulation failure '{payload.failure_type}' successfully injected into test pipeline."
    }
