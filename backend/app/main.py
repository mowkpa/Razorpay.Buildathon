import os
from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from .database import engine, Base, SessionLocal
from .models import Customer, Transaction, Policy
from .middleware.correlation import correlation_middleware
from .routes import (
    transactions,
    policies,
    ai,
    recovery,
    ptp,
    payments,
    webhooks,
    audit,
    dashboard,
    health,
    testing,
)

# Initialize all database tables
Base.metadata.create_all(bind=engine)


def seed_initial_data():
    """Seeds the database with initial customer, policy, and golden transactions if empty."""
    db = SessionLocal()
    try:
        # 1. Seed Active Policy v2.4
        if not db.query(Policy).first():
            policy = Policy(
                version="v2.4",
                max_autonomous_amount=10000.0,
                max_single_attempt_amount=5000.0,
                max_dunning_attempts=3,
                min_recovery_probability=0.65,
                min_decision_confidence=0.80,
                require_human_approval_on_high_risk=True,
                stop_on_dispute=True,
                is_active=True,
            )
            db.add(policy)
            db.commit()

        # 2. Seed Golden Customers
        if not db.query(Customer).first():
            cust1 = Customer(
                name="Meera Kapoor",
                phone="+91 98450 11223",
                email="meera.kapoor@example.in",
                city="Bengaluru",
                customer_type="D2C_CONSUMER",
                historical_success_rate=0.94,
                successful_payments_count=8,
                average_payment_days=1.2,
                preferred_payment_method="UPI",
            )
            cust2 = Customer(
                name="Vikramaditya Roy",
                phone="+91 98110 44556",
                email="vikram.roy@example.in",
                city="Mumbai",
                customer_type="SAAS_SUBSCRIBER",
                historical_success_rate=0.88,
                successful_payments_count=6,
                average_payment_days=2.1,
                preferred_payment_method="UPI",
            )
            cust3 = Customer(
                name="Apex Logistics Pvt Ltd",
                phone="+91 98220 88990",
                email="finance@apexlogistics.in",
                city="Delhi",
                customer_type="B2B_ENTERPRISE",
                historical_success_rate=0.75,
                successful_payments_count=12,
                average_payment_days=4.5,
                preferred_payment_method="B2B_INVOICE",
            )
            db.add_all([cust1, cust2, cust3])
            db.commit()
            db.refresh(cust1)
            db.refresh(cust2)
            db.refresh(cust3)

            # 3. Seed Three Golden Demonstration Transactions
            tx1 = Transaction(
                id="TXN_0042",
                amount=4999.0,
                currency="INR",
                rail="UPI_INTENT",
                failure_reason="INSUFFICIENT_FUNDS",
                failure_category="INSUFFICIENT_FUNDS",
                status="FAILED_INITIAL",
                customer_id=cust1.id,
                retry_attempts=0,
            )
            tx2 = Transaction(
                id="TXN_0088",
                amount=8000.0,
                currency="INR",
                rail="UPI_INTENT",
                failure_reason="INSUFFICIENT_FUNDS",
                failure_category="INSUFFICIENT_FUNDS",
                status="FAILED_INITIAL",
                customer_id=cust2.id,
                retry_attempts=0,
            )
            tx3 = Transaction(
                id="TXN_RISK_001",
                amount=75000.0,
                currency="INR",
                rail="B2B_INVOICE",
                failure_reason="INSUFFICIENT_FUNDS",
                failure_category="INSUFFICIENT_FUNDS",
                status="WAITING_FOR_APPROVAL",
                customer_id=cust3.id,
                retry_attempts=0,
            )
            db.add_all([tx1, tx2, tx3])
            db.commit()

    finally:
        db.close()


seed_initial_data()

app = FastAPI(
    title="RecoverAI Backend API",
    description="AI-powered autonomous revenue recovery backend with state machine, signature verification, and deterministic policy governance",
    version="1.0.0",
)

# 5. Correlation ID Middleware
app.middleware("http")(correlation_middleware)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Centralized Exception Handling
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "error": str(exc),
            "code": "INTERNAL_SERVER_ERROR",
            "path": request.url.path,
        },
    )


# Register all API routes
app.include_router(health.router)
app.include_router(transactions.router)
app.include_router(policies.router)
app.include_router(ai.router)
app.include_router(recovery.router)
app.include_router(ptp.router)
app.include_router(payments.router)
app.include_router(webhooks.router)
app.include_router(audit.router)
app.include_router(dashboard.router)
app.include_router(testing.router)


@app.get("/")
def root():
    return {
        "message": "RecoverAI backend is running with complete reliability, payment verification, and state machine governance",
        "status": "ok",
        "version": "1.0.0",
        "docs": "/docs",
    }
