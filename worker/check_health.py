"""Fails (so GitHub emails you) when a collector crashed in its last run or has had no success for too long.
Reads the source_runs table written by common.py. Env: CF_ACCOUNT_ID, CF_API_TOKEN, D1_DATABASE_ID. Optional: HEALTH_MAX_HOURS (30)
"""
import os
import sys
from datetime import datetime, timedelta, timezone

from common import d1, log


def main():
    max_hours = int(os.getenv("HEALTH_MAX_HOURS") or "30")
    limit = (datetime.now(timezone.utc) - timedelta(hours=max_hours)).strftime("%Y-%m-%dT%H:%M:%SZ")
    try:
        rows = d1("SELECT source, ran_at, last_ok_at, status, note FROM source_runs ORDER BY source")
    except Exception as e:
        log(f"cannot read source_runs yet: {e}")
        return
    bad = []
    for r in rows:
        if r["status"] == "blocked":  # the source forbids robots: a decision, not a failure
            log(f"blocked {r['source']}: {r['note'] or ''}")
            continue
        problem = r["status"] != "ok" or not r["last_ok_at"] or r["last_ok_at"] < limit
        log(f"{'PROBLEM' if problem else 'ok     '} {r['source']}: last run {r['ran_at']}, last ok {r['last_ok_at']}, status {r['status']} {r['note'] or ''}")
        if problem:
            bad.append(r["source"])
    if bad:
        log("Collectors needing attention: " + ", ".join(bad))
        sys.exit(1)


if __name__ == "__main__":
    main()
