from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..schemas import AIAnalyzeRequest, AIAnalyzeResponse
from ..services.ai_service import AIService

router = APIRouter(prefix="/ai", tags=["AI Intelligence Engine"])


@router.post("/analyze", response_model=AIAnalyzeResponse)
def analyze_transaction(
    payload: AIAnalyzeRequest,
    db: Session = Depends(get_db)
):
    """
    10.5: Gathers transaction + customer signals + failure data.
    Returns structured AI recommendation and stores decision in ai_decisions.
    """
    try:
        return AIService.analyze_transaction(db, payload.transaction_id)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))
