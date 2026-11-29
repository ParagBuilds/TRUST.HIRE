"""Security helpers, role permissions, and input sanitization for TrustHire Flask API."""

import re

ALLOWED_CONSENT_SCOPES = {
    "offerAuthenticity",
    "companyConfirmation",
    "jobRole",
    "compensationDetails",
    "joiningDate",
}

ROLE_PERMISSIONS = {
    "candidate": {
        "canCreateOffer": True,
        "canConfirmOffer": False,
        "canRequestVerification": True,
        "canManageConsent": True,
        "canSubmitFraudReport": True,
        "canReviewFraudReport": False,
        "canViewAuditLogs": False,
    },
    "hr": {
        "canCreateOffer": False,
        "canConfirmOffer": False,
        "canRequestVerification": True,
        "canManageConsent": False,
        "canSubmitFraudReport": True,
        "canReviewFraudReport": False,
        "canViewAuditLogs": False,
    },
    "company": {
        "canCreateOffer": True,
        "canConfirmOffer": True,
        "canRequestVerification": False,
        "canManageConsent": False,
        "canSubmitFraudReport": True,
        "canReviewFraudReport": False,
        "canViewAuditLogs": True,
    },
    "admin": {
        "canCreateOffer": False,
        "canConfirmOffer": True,
        "canRequestVerification": True,
        "canManageConsent": False,
        "canSubmitFraudReport": True,
        "canReviewFraudReport": True,
        "canViewAuditLogs": True,
    },
}


def has_permission(role: str, permission_key: str) -> bool:
    return bool(ROLE_PERMISSIONS.get(role, {}).get(permission_key, False))


def sanitize_text(value, max_length: int = 300) -> str:
    if value is None:
        return ""
    cleaned = re.sub(r"[\x00-\x1f\x7f<>]", "", str(value)).strip()
    return cleaned[:max_length]


def sanitize_domain(value: str) -> str:
    cleaned = sanitize_text(value, 120).lower()
    cleaned = re.sub(r"^https?://", "", cleaned).split("/")[0]
    if not cleaned or not re.match(r"^[a-z0-9.-]+\.[a-z]{2,}$", cleaned):
        return ""
    return cleaned


def filter_allowed_scopes(scopes) -> list:
    if not isinstance(scopes, list):
        return []
    return [s for s in scopes if s in ALLOWED_CONSENT_SCOPES]
