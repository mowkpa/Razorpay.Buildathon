import hashlib
import hmac


def verify_razorpay_signature(
    body: bytes,
    received_signature: str,
    secret: str
) -> bool:
    """
    6. Razorpay Signature Verification
    Computes HMAC-SHA256 over raw request body and verifies in constant time.
    """
    if not received_signature or not secret:
        return False

    expected_signature = hmac.new(
        secret.encode("utf-8"),
        body,
        hashlib.sha256
    ).hexdigest()

    return hmac.compare_digest(
        expected_signature,
        received_signature
    )
