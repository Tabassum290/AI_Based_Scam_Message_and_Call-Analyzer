
"""MongoDB Atlas storage for privacy-conscious scans and reports."""

import os
import certifi

from datetime import datetime, timedelta, timezone

from dotenv import load_dotenv
from pymongo import MongoClient, DESCENDING

load_dotenv()

MONGODB_URL = os.getenv("MONGODB_URL")
DATABASE_NAME = os.getenv("DATABASE_NAME")

if not MONGODB_URL or not DATABASE_NAME:
    raise ValueError(
        "MongoDB environment variables are missing! "
        "Set MONGODB_URL and DATABASE_NAME in backend/.env"
    )

client = MongoClient(
    MONGODB_URL,
    tlsCAFile=certifi.where(),
    serverSelectionTimeoutMS=10000
)

db = client[DATABASE_NAME]

# Existing collections
scan_collection = db["scan"]
reports_collection = db["reports"]

# New collection for Email Scanner history
email_scan_collection = db["email_scans"]


def _now():
    return datetime.now(timezone.utc)


def _iso(dt):
    """Convert MongoDB UTC datetime into ISO format."""
    return dt.isoformat() + "Z" if dt.tzinfo is None else dt.isoformat()


def _report_out(doc: dict) -> dict:
    out = dict(doc)

    out["id"] = str(out.pop("_id"))

    if isinstance(out.get("created_at"), datetime):
        out["created_at"] = _iso(out["created_at"])

    return out


def _email_scan_out(doc: dict) -> dict:
    """Prepare an email scan history record for API response."""

    out = dict(doc)

    out["id"] = str(out.pop("_id"))

    if isinstance(out.get("created_at"), datetime):
        out["created_at"] = _iso(out["created_at"])

    return out


def ping():
    client.admin.command("ping")


def init():
    """Initialize MongoDB indexes."""

    try:
        scan_collection.create_index("created_at")
        reports_collection.create_index("created_at")

        email_scan_collection.create_index(
            [("created_at", DESCENDING)]
        )

    except Exception as e:
        print(f"WARNING: could not reach MongoDB at startup: {e}")


def log_scan(summary: str, result: dict):
    """
    Existing privacy-conscious message scan logging.

    Never store message content or personal information.
    """

    scan_collection.insert_one({
        "created_at": _now(),
        "summary": "Email/message scan (content not stored)",
        "score": result["score"],
        "verdict": result["verdict"],
        "type": result["type"],
        "type_label": result["type_label"],
        "type_probability": result["type_probability"],
    })


def log_email_scan(result: dict):
    """
    Store Email Scanner prediction metadata only.

    Never store email subject, sender, body,
    URLs, passwords, or OTP codes.
    """

    doc = {
        "created_at": _now(),
        "verdict": result["verdict"],
        "scam_probability": result["scam_probability"],
        "scam_category": result["scam_category"],
        "scam_category_label": result["scam_category_label"],
        "category_probability": result["category_probability"],
        "model": result.get("model", "email-scam-model"),
    }

    email_scan_collection.insert_one(doc)


def list_email_scans(limit: int = 100) -> list:
    """Return recent email scan history."""

    return [
        _email_scan_out(doc)
        for doc in email_scan_collection.find()
        .sort("created_at", DESCENDING)
        .limit(limit)
    ]


def add_report(r: dict) -> dict:
    """
    Store user-submitted reports.
    """

    doc = {
        **r,
        "status": "Under review",
        "created_at": _now()
    }

    result = reports_collection.insert_one(doc)
    doc["_id"] = result.inserted_id

    return _report_out(doc)


def list_reports(limit: int = 200) -> list:
    return [
        _report_out(d)
        for d in reports_collection.find()
        .sort("_id", -1)
        .limit(limit)
    ]


def stats(tz_offset_minutes: int = 0):
    """
    Return dashboard statistics.

    tz_offset_minutes follows JavaScript getTimezoneOffset().
    Example: -360 for UTC+6.
    """

    checks = scan_collection.count_documents({})
    scams = scan_collection.count_documents({"verdict": "SCAM"})
    reports = reports_collection.count_documents({})

    # Last 7 days
    per_day = {}

    cutoff = _now() - timedelta(days=8)

    for d in scan_collection.find(
        {
            "verdict": "SCAM",
            "created_at": {"$gte": cutoff}
        },
        {
            "created_at": 1,
            "_id": 0
        }
    ):
        local = (
            d["created_at"].replace(tzinfo=timezone.utc)
            - timedelta(minutes=tz_offset_minutes)
        ).date()

        per_day[local.isoformat()] = (
            per_day.get(local.isoformat(), 0) + 1
        )

    today = (
        _now() - timedelta(minutes=tz_offset_minutes)
    ).date()

    week = []

    for i in range(6, -1, -1):
        day = today - timedelta(days=i)

        week.append({
            "day": day.strftime("%a"),
            "count": per_day.get(day.isoformat(), 0)
        })

    by_type = [
        {
            "label": r["_id"],
            "count": r["n"]
        }
        for r in scan_collection.aggregate([
            {"$match": {"verdict": "SCAM"}},
            {
                "$group": {
                    "_id": "$type_label",
                    "n": {"$sum": 1}
                }
            },
            {"$sort": {"n": -1}}
        ])
    ]

    recent = [
        {
            "id": str(d["_id"]),
            "summary": "Email/message scan (content not stored)",
            "score": d["score"],
            "type": d["type"],
            "type_label": d["type_label"]
        }
        for d in scan_collection.find()
        .sort("_id", -1)
        .limit(6)
    ]

    return {
        "checks": checks,
        "scams": scams,
        "reports": reports,
        "scams_week": sum(w["count"] for w in week),
        "week": week,
        "by_type": by_type,
        "recent": recent
    }
