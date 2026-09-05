import uuid
from starlette.middleware.base import BaseHTTPMiddleware
from fastapi import Request


async def correlation_middleware(request: Request, call_next):
    """
    5. Correlation ID Middleware
    Ensures every request has an end-to-end tracing Correlation ID.
    """
    correlation_id = request.headers.get("X-Correlation-ID")
    if not correlation_id:
        correlation_id = f"rec_{uuid.uuid4().hex[:12]}"

    request.state.correlation_id = correlation_id

    response = await call_next(request)
    response.headers["X-Correlation-ID"] = correlation_id
    return response
