"""TrustHire Flask REST API + Production Static SPA Serving."""

from datetime import datetime
import os
import random
from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS

from seed_data import DEMO_PROFILES
from security import (
    filter_allowed_scopes,
    has_permission,
    sanitize_domain,
    sanitize_text,
)
from storage import load_db, reset_db, save_db

DIST_DIR = os.path.abspath(
    os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "dist")
)

app = Flask(__name__, static_folder=DIST_DIR, static_url_path="")
allowed_origins = os.environ.get("CORS_ORIGINS", "*").split(",")
CORS(app, resources={r"/api/*": {"origins": allowed_origins}})


@app.after_request
def apply_security_headers(response):
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Cache-Control"] = "no-store"
    return response


def now_str() -> str:
    return datetime.now().strftime("%Y-%m-%d %H:%M:%S")


def get_actor():
    role = request.headers.get("X-Demo-Role", "").strip().lower()
    return DEMO_PROFILES.get(role)


def append_audit(state: dict, actor: dict, action: str, target: str):
    entry = {
        "id": f"AUD-{random.randint(1005, 9999)}",
        "actor": actor["name"],
        "actorRole": actor["role"],
        "action": action,
        "target": target,
        "timestamp": now_str(),
    }
    state["auditLogs"] = [entry, *state.get("auditLogs", [])]


@app.get("/api/health")
def health():
    return jsonify({"ok": True, "service": "trusthire-flask-api"})


@app.get("/api/state")
def get_state():
    return jsonify({"ok": True, "state": load_db()})


@app.post("/api/reset")
def reset_state():
    actor = get_actor()
    if not actor:
        return jsonify({"ok": False, "error": "Missing or invalid X-Demo-Role header."}), 401
    fresh = reset_db()
    return jsonify({"ok": True, "state": fresh})


@app.post("/api/offers")
def create_offer():
    actor = get_actor()
    if not actor:
        return jsonify({"ok": False, "error": "Missing or invalid X-Demo-Role."}), 401
    if not has_permission(actor["role"], "canCreateOffer"):
        return jsonify({"ok": False, "error": f"{actor['roleLabel']} cannot create offers."}), 403

    payload = request.get_json(silent=True) or {}
    company_name = sanitize_text(payload.get("company"), 120)
    role_title = sanitize_text(payload.get("roleTitle"), 120)
    if not company_name or not role_title:
        return jsonify({"ok": False, "error": "Company name and job title are required."}), 400

    state = load_db()
    new_id = f"TH-2026-{random.randint(1050, 9950)}"
    initial_status = "Verified" if actor["role"] == "company" and payload.get("autoVerify") else "Pending"
    safe_domain = sanitize_domain(payload.get("domain", "")) or "novatech-demo.example"
    display_company = company_name if "(Demo)" in company_name else f"{company_name} (Demo)"

    new_offer = {
        "id": new_id,
        "companyId": actor.get("companyId", "comp-novatech"),
        "company": display_company,
        "candidateId": "user-cand-1",
        "candidateName": sanitize_text(payload.get("candidateName"), 80) or "Alex Morgan",
        "role": role_title,
        "domain": safe_domain,
        "compensation": sanitize_text(payload.get("compensation"), 40) or "$135,000 / yr",
        "date": now_str()[:10],
        "status": initial_status,
        "trustScore": 96 if initial_status == "Verified" else 74,
        "offerDnaHash": f"dna-{random.randint(10000000, 99999999):x}",
        "notes": (
            f"Issued & signed directly by {actor['name']} in Flask API."
            if initial_status == "Verified"
            else f"Submitted by {actor['name']} ({actor['roleLabel']}); awaiting company confirmation."
        ),
    }

    state["offers"] = [new_offer, *state.get("offers", [])]
    if initial_status == "Pending":
        req_entry = {
            "id": f"VR-{random.randint(910, 999)}",
            "offerId": new_id,
            "companyId": new_offer["companyId"],
            "company": display_company,
            "candidateName": new_offer["candidateName"],
            "roleTitle": role_title,
            "requestedBy": f"{actor['name']} ({actor['roleLabel']})",
            "status": "Pending",
            "createdAt": now_str()[:16],
            "updatedAt": now_str()[:16],
            "respondedBy": None,
            "explanation": "",
            "notes": f"Pending employer confirmation for {role_title}.",
        }
        state["verificationRequests"] = [req_entry, *state.get("verificationRequests", [])]

    append_audit(state, actor, "Created Offer Record", f"{new_id} ({display_company})")
    save_db(state)
    return jsonify({"ok": True, "state": state, "offer": new_offer}), 201


@app.post("/api/offers/<offer_id>/confirm")
def confirm_offer(offer_id):
    actor = get_actor()
    if not actor:
        return jsonify({"ok": False, "error": "Missing or invalid X-Demo-Role."}), 401
    if not has_permission(actor["role"], "canConfirmOffer"):
        return jsonify({"ok": False, "error": f"{actor['roleLabel']} cannot confirm offers."}), 403

    state = load_db()
    target = next((o for o in state["offers"] if o["id"] == offer_id), None)
    if not target:
        return jsonify({"ok": False, "error": f"Offer {offer_id} not found."}), 404
    if actor["role"] == "company" and target.get("companyId") != actor.get("companyId"):
        return jsonify({"ok": False, "error": f"Ownership guard: {actor['name']} cannot confirm {offer_id}."}), 403

    target["status"] = "Verified"
    target["trustScore"] = 97
    target["notes"] = f"Confirmed by {actor['name']} ({actor['roleLabel']}) at {now_str()}."

    for req in state["verificationRequests"]:
        if req["offerId"] == offer_id:
            req["status"] = "Confirmed by Issuer"
            req["updatedAt"] = now_str()[:16]
            req["respondedBy"] = actor["name"]

    append_audit(state, actor, "Confirmed Offer", f"{offer_id} ({target['company']})")
    save_db(state)
    return jsonify({"ok": True, "state": state})


@app.post("/api/verifications")
def request_verification():
    actor = get_actor()
    if not actor:
        return jsonify({"ok": False, "error": "Missing or invalid X-Demo-Role."}), 401
    if not has_permission(actor["role"], "canRequestVerification"):
        return jsonify({"ok": False, "error": f"{actor['roleLabel']} cannot request verification."}), 403

    payload = request.get_json(silent=True) or {}
    offer_id = sanitize_text(payload.get("offerId"), 40)
    notes = sanitize_text(payload.get("notes"), 300)
    selected_company_id = sanitize_text(payload.get("selectedCompanyId"), 40)

    state = load_db()
    target = next((o for o in state["offers"] if o["id"] == offer_id), None)
    if not target:
        return jsonify({"ok": False, "error": f"Offer {offer_id} not found."}), 404

    company = next(
        (c for c in state["companies"] if c["id"] == (selected_company_id or target["companyId"])),
        None,
    )
    comp_id = company["id"] if company else target["companyId"]
    comp_name = company["name"] if company else target["company"]

    new_req = {
        "id": f"VR-{random.randint(910, 999)}",
        "offerId": offer_id,
        "companyId": comp_id,
        "company": comp_name,
        "candidateName": target["candidateName"],
        "roleTitle": target["role"],
        "requestedBy": f"{actor['name']} ({actor['roleLabel']})",
        "status": "Pending",
        "createdAt": now_str()[:16],
        "updatedAt": now_str()[:16],
        "respondedBy": None,
        "explanation": "",
        "notes": notes or f"Verification requested for {target['role']}.",
    }
    state["verificationRequests"] = [new_req, *state["verificationRequests"]]
    append_audit(state, actor, "Requested Company Verification", f"{offer_id} -> {comp_name}")
    save_db(state)
    return jsonify({"ok": True, "state": state, "request": new_req}), 201


@app.post("/api/verifications/<request_id>/respond")
def respond_verification(request_id):
    actor = get_actor()
    if not actor:
        return jsonify({"ok": False, "error": "Missing or invalid X-Demo-Role."}), 401
    if not has_permission(actor["role"], "canConfirmOffer"):
        return jsonify({"ok": False, "error": "Only Company or Admin can respond."}), 403

    payload = request.get_json(silent=True) or {}
    decision = sanitize_text(payload.get("decisionStatus"), 60)
    explanation = sanitize_text(payload.get("explanation"), 400)

    state = load_db()
    req = next((r for r in state["verificationRequests"] if r["id"] == request_id), None)
    if not req:
        return jsonify({"ok": False, "error": f"Request {request_id} not found."}), 404
    if actor["role"] == "company" and req.get("companyId") != actor.get("companyId"):
        return jsonify({"ok": False, "error": f"Ownership guard: belongs to {req['company']}."}), 403

    req["status"] = decision
    req["updatedAt"] = now_str()[:16]
    req["respondedBy"] = actor["name"]
    req["explanation"] = explanation or f"Confirmed by {actor['name']}."

    status_map = {
        "Confirmed by Issuer": ("Verified", 98),
        "Rejected by Issuer": ("Flagged", 15),
        "Clarification Requested": ("Pending", 65),
    }
    mapped = status_map.get(decision)
    if mapped:
        for o in state["offers"]:
            if o["id"] == req["offerId"]:
                o["status"], o["trustScore"] = mapped
                o["notes"] = f"{decision} by {actor['name']}: {req['explanation']}"

    append_audit(state, actor, decision, f"{req['offerId']} ({req['company']})")
    save_db(state)
    return jsonify({"ok": True, "state": state})


@app.post("/api/consents")
def grant_consent():
    actor = get_actor()
    if not actor:
        return jsonify({"ok": False, "error": "Missing or invalid X-Demo-Role."}), 401
    if not has_permission(actor["role"], "canManageConsent"):
        return jsonify({"ok": False, "error": "Only Candidates can grant consent."}), 403

    payload = request.get_json(silent=True) or {}
    scopes = filter_allowed_scopes(payload.get("allowedScopes"))
    recipient = sanitize_text(payload.get("recipientName"), 120)
    offer_id = sanitize_text(payload.get("offerId"), 40)
    if not recipient or not offer_id or not scopes:
        return jsonify({"ok": False, "error": "Recipient, offer ID, and valid scopes are required."}), 400

    state = load_db()
    new_consent = {
        "id": f"CON-{random.randint(310, 990)}",
        "candidateId": actor["id"],
        "recipientName": recipient,
        "recipientRole": "hr",
        "offerId": offer_id,
        "allowedScopes": scopes,
        "status": "Active",
        "grantedAt": now_str()[:16],
        "expiresAt": sanitize_text(payload.get("expiresAt"), 20) or "2026-12-15",
    }
    state["consentRecords"] = [new_consent, *state["consentRecords"]]
    append_audit(state, actor, "Granted Granular Consent", f"{offer_id} -> {recipient}")
    save_db(state)
    return jsonify({"ok": True, "state": state, "consent": new_consent}), 201


@app.post("/api/consents/<consent_id>/toggle")
def toggle_consent(consent_id):
    actor = get_actor()
    if not actor:
        return jsonify({"ok": False, "error": "Missing or invalid X-Demo-Role."}), 401
    if not has_permission(actor["role"], "canManageConsent"):
        return jsonify({"ok": False, "error": "Only Candidates can manage consent."}), 403

    state = load_db()
    target = next((c for c in state["consentRecords"] if c["id"] == consent_id), None)
    if not target:
        return jsonify({"ok": False, "error": "Consent record not found."}), 404

    next_status = "Revoked" if target["status"] == "Active" else "Active"
    target["status"] = next_status
    append_audit(
        state,
        actor,
        "Granted Consent" if next_status == "Active" else "Revoked Consent",
        target["recipientName"],
    )
    save_db(state)
    return jsonify({"ok": True, "state": state, "nextStatus": next_status})


@app.post("/api/access-history")
def log_access():
    actor = get_actor()
    if not actor:
        return jsonify({"ok": False, "error": "Missing or invalid X-Demo-Role."}), 401

    payload = request.get_json(silent=True) or {}
    offer_id = sanitize_text(payload.get("offerId"), 40)
    field_req = sanitize_text(payload.get("fieldRequested"), 120)
    outcome = sanitize_text(payload.get("outcome"), 30)

    state = load_db()
    entry = {
        "id": f"ACC-{random.randint(110, 990)}",
        "actor": f"{actor['name']} ({actor['roleLabel']})",
        "offerId": offer_id,
        "fieldRequested": field_req,
        "outcome": outcome,
        "timestamp": now_str()[:16],
    }
    state["accessHistory"] = [entry, *state.get("accessHistory", [])]
    append_audit(state, actor, f"Access {outcome}", f"{offer_id} ({field_req})")
    save_db(state)
    return jsonify({"ok": True, "state": state, "entry": entry}), 201


@app.post("/api/fraud-reports")
def submit_fraud():
    actor = get_actor()
    if not actor:
        return jsonify({"ok": False, "error": "Missing or invalid X-Demo-Role."}), 401
    if not has_permission(actor["role"], "canSubmitFraudReport"):
        return jsonify({"ok": False, "error": "Permission denied."}), 403

    payload = request.get_json(silent=True) or {}
    target_entity = sanitize_text(payload.get("targetEntity"), 120)
    reason = sanitize_text(payload.get("reason"), 500)
    if not target_entity or not reason:
        return jsonify({"ok": False, "error": "Target entity and reason are required."}), 400

    state = load_db()
    report_id = f"FR-{random.randint(510, 990)}"
    new_report = {
        "id": report_id,
        "offerId": sanitize_text(payload.get("offerId"), 40) or "N/A",
        "targetEntity": target_entity,
        "domain": sanitize_domain(payload.get("domain", "")) or "suspicious-domain.example",
        "category": sanitize_text(payload.get("category"), 80) or "Other",
        "reportedBy": actor["name"],
        "severity": "High",
        "reason": reason,
        "evidenceRef": sanitize_text(payload.get("evidenceRef"), 200) or "None provided",
        "status": "Report Received",
        "workflowStage": "Submitted",
        "investigationNotes": [],
        "partyResponse": "",
        "findingSummary": "",
        "createdAt": now_str()[:16],
        "updatedAt": now_str()[:16],
    }
    state["fraudReports"] = [new_report, *state.get("fraudReports", [])]

    ev_file = payload.get("evidenceFile")
    if isinstance(ev_file, dict) and ev_file.get("fileName"):
        ev_entry = {
            "id": f"EV-{random.randint(810, 990)}",
            "fileName": sanitize_text(ev_file.get("fileName"), 120),
            "fileType": sanitize_text(ev_file.get("fileType"), 60) or "application/octet-stream",
            "fileSize": sanitize_text(ev_file.get("fileSize"), 30) or "N/A",
            "uploadTimestamp": now_str()[:16],
            "relatedReportId": report_id,
            "uploadedBy": actor["name"],
            "reviewStatus": "Pending Review",
        }
        state["evidenceLocker"] = [ev_entry, *state.get("evidenceLocker", [])]

    append_audit(state, actor, "Submitted Fraud Report", f"{report_id} ({target_entity})")
    save_db(state)
    return jsonify({"ok": True, "state": state, "report": new_report}), 201


@app.post("/api/fraud-reports/<report_id>/workflow")
def update_fraud_workflow(report_id):
    actor = get_actor()
    if not actor:
        return jsonify({"ok": False, "error": "Missing or invalid X-Demo-Role."}), 401
    if not has_permission(actor["role"], "canReviewFraudReport"):
        return jsonify({"ok": False, "error": "Only TrustHire Admin can update investigations."}), 403

    payload = request.get_json(silent=True) or {}
    state = load_db()
    rep = next((r for r in state["fraudReports"] if r["id"] == report_id), None)
    if not rep:
        return jsonify({"ok": False, "error": f"Report {report_id} not found."}), 404

    note_text = sanitize_text(payload.get("noteText"), 500)
    if note_text:
        rep.setdefault("investigationNotes", []).append(
            {
                "id": f"NOTE-{random.randint(100, 990)}",
                "author": actor["name"],
                "text": note_text,
                "timestamp": now_str()[:16],
            }
        )

    if payload.get("nextStatus"):
        rep["status"] = sanitize_text(payload["nextStatus"], 60)
    if payload.get("workflowStage"):
        rep["workflowStage"] = sanitize_text(payload["workflowStage"], 60)
    if payload.get("findingSummary"):
        rep["findingSummary"] = sanitize_text(payload["findingSummary"], 300)
    rep["updatedAt"] = now_str()[:16]

    ev_id = payload.get("evidenceId")
    if ev_id:
        for ev in state.get("evidenceLocker", []):
            if ev["id"] == ev_id:
                ev["reviewStatus"] = sanitize_text(payload.get("evidenceReviewStatus"), 60) or "Reviewed"

    append_audit(state, actor, f"Updated Report -> {rep['status']}", f"{report_id} ({rep['targetEntity']})")
    save_db(state)
    return jsonify({"ok": True, "state": state})


@app.post("/api/fraud-reports/<report_id>/response")
def submit_party_response(report_id):
    actor = get_actor()
    if not actor:
        return jsonify({"ok": False, "error": "Missing or invalid X-Demo-Role."}), 401

    payload = request.get_json(silent=True) or {}
    resp_text = sanitize_text(payload.get("responseText"), 400)
    is_appeal = bool(payload.get("isAppeal"))
    if not resp_text:
        return jsonify({"ok": False, "error": "Response text is required."}), 400

    state = load_db()
    rep = next((r for r in state["fraudReports"] if r["id"] == report_id), None)
    if not rep:
        return jsonify({"ok": False, "error": f"Report {report_id} not found."}), 404

    rep["partyResponse"] = f"{actor['name']}: {resp_text}"
    if is_appeal:
        rep["status"] = "Appeal Pending"
        rep["workflowStage"] = "Appeal"
    else:
        rep["workflowStage"] = "Response Opportunity"
    rep["updatedAt"] = now_str()[:16]

    append_audit(
        state,
        actor,
        "Submitted Appeal" if is_appeal else "Submitted Party Response",
        f"{report_id} ({rep['targetEntity']})",
    )
    save_db(state)
    return jsonify({"ok": True, "state": state})


@app.post("/api/offer-dna")
def save_offer_dna():
    actor = get_actor()
    if not actor:
        return jsonify({"ok": False, "error": "Missing or invalid X-Demo-Role."}), 401

    payload = request.get_json(silent=True) or {}
    state = load_db()
    new_rec = {
        "id": f"DNA-REC-{random.randint(210, 990)}",
        "fileName": sanitize_text(payload.get("fileName"), 120),
        "fileSizeFormatted": sanitize_text(payload.get("fileSizeFormatted"), 30),
        "uploadedAt": sanitize_text(payload.get("uploadedAt"), 40) or now_str(),
        "sha256": sanitize_text(payload.get("sha256"), 80),
        "verificationStatus": sanitize_text(payload.get("verificationStatus"), 40) or "Pending",
        "normalizedText": sanitize_text(payload.get("normalizedText"), 2000),
        "extractedFields": payload.get("extractedFields") or {},
    }
    state["offerDnaRecords"] = [new_rec, *state.get("offerDnaRecords", [])]
    append_audit(state, actor, "Saved Offer DNA Fingerprint", f"{new_rec['id']} ({new_rec['fileName']})")
    save_db(state)
    return jsonify({"ok": True, "state": state, "record": new_rec}), 201


@app.get("/")
def serve_root():
    index_path = os.path.join(DIST_DIR, "index.html")
    if os.path.exists(index_path):
        return send_from_directory(DIST_DIR, "index.html")
    return jsonify(
        {
            "ok": True,
            "service": "trusthire-flask-api",
            "message": "TrustHire API is running. Build the frontend (`npm run build`) to serve the UI here, or connect your frontend via VITE_API_BASE_URL.",
        }
    )


@app.get("/<path:path>")
def serve_spa_fallback(path):
    if path.startswith("api/"):
        return jsonify({"ok": False, "error": "API endpoint not found."}), 404
    asset_path = os.path.join(DIST_DIR, path)
    if os.path.exists(asset_path) and os.path.isfile(asset_path):
        return send_from_directory(DIST_DIR, path)
    index_path = os.path.join(DIST_DIR, "index.html")
    if os.path.exists(index_path):
        return send_from_directory(DIST_DIR, "index.html")
    return jsonify({"ok": False, "error": "Not found."}), 404


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=False)
