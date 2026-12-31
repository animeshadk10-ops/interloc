"""
report_db.py
------------
Mandatory Requirement #5: "Report-a-scam feature that builds a community
database of scam numbers/IDs." This was MISSING from the original plan --
it's mandatory, not bonus. This module is deliberately small: a local
SQLite table of reported identifiers (phone numbers, VPAs, URLs, whatever
string ID the frontend collects), a report() call to add one, and a
check() call the orchestrator consults BEFORE running any model -- if
something has already been reported enough times, short-circuit straight
to "Dangerous" regardless of what the ML models say.

For a hackathon demo this in-process SQLite file is enough; swapping to a
real shared backend later just means pointing DB_PATH at a networked DB or
wrapping these two functions around an API call -- the orchestrator's
calling code doesn't need to change.
"""

import sqlite3
import time
from contextlib import contextmanager

DB_PATH = "artifacts/scam_reports.db"
REPORT_THRESHOLD = 2  # >=N independent reports auto-escalates to "Dangerous"


@contextmanager
def _conn():
    conn = sqlite3.connect(DB_PATH)
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def init_db():
    with _conn() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS reports (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                identifier TEXT NOT NULL,
                identifier_type TEXT NOT NULL,  -- 'phone', 'vpa', 'url'
                reported_at REAL NOT NULL
            )
        """)
        conn.execute("CREATE INDEX IF NOT EXISTS idx_identifier ON reports(identifier)")


def report(identifier: str, identifier_type: str = "unknown"):
    """Add a community report for an identifier (phone/VPA/URL/etc)."""
    identifier = identifier.strip().lower()
    init_db()
    with _conn() as conn:
        conn.execute(
            "INSERT INTO reports (identifier, identifier_type, reported_at) VALUES (?, ?, ?)",
            (identifier, identifier_type, time.time()),
        )
    return check(identifier)


def check(identifier: str):
    """Returns {'report_count': int, 'is_flagged': bool} for an identifier."""
    identifier = identifier.strip().lower()
    init_db()
    with _conn() as conn:
        cur = conn.execute(
            "SELECT COUNT(*) FROM reports WHERE identifier = ?", (identifier,)
        )
        count = cur.fetchone()[0]
    return {"report_count": count, "is_flagged": count >= REPORT_THRESHOLD}


if __name__ == "__main__":
    print(report("scammer@fakebank", "vpa"))
    print(report("scammer@fakebank", "vpa"))
    print(check("scammer@fakebank"))
    print(check("someone-never-reported@upi"))
