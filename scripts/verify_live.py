#!/usr/bin/env python3
"""Check that a hosted SwarmOS API is reachable and CORS-ready.

Usage:
    python scripts/verify_live.py https://swarmos-api.onrender.com https://swarmos.vercel.app
"""

from __future__ import annotations

import json
import sys
import urllib.error
import urllib.request


def main() -> int:
    if len(sys.argv) < 3:
        print(__doc__.strip())
        return 2
    api = sys.argv[1].rstrip("/")
    origin = sys.argv[2].rstrip("/")

    print(f"GET {api}/health")
    try:
        with urllib.request.urlopen(f"{api}/health", timeout=90) as response:
            body = json.loads(response.read().decode())
            print("  ok:", body)
    except Exception as exc:
        print(f"  failed: {exc}")
        print("  Tip: free Render services sleep when idle. Wait and retry once.")
        return 1

    print(f"OPTIONS {api}/auth/me  Origin={origin}")
    request = urllib.request.Request(
        f"{api}/auth/me",
        method="OPTIONS",
        headers={
            "Origin": origin,
            "Access-Control-Request-Method": "GET",
            "Access-Control-Request-Headers": "authorization,content-type",
        },
    )
    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            allow = response.headers.get("Access-Control-Allow-Origin")
            print(f"  Access-Control-Allow-Origin: {allow}")
            if allow not in {origin, "*"}:
                print("  CORS does not allow this origin. Set SWARMOS_DASHBOARD_ORIGIN on Render.")
                return 1
    except urllib.error.HTTPError as exc:
        allow = exc.headers.get("Access-Control-Allow-Origin") if exc.headers else None
        print(f"  status {exc.code}, Access-Control-Allow-Origin: {allow}")
        if allow not in {origin, "*"}:
            print("  CORS does not allow this origin. Set SWARMOS_DASHBOARD_ORIGIN on Render.")
            return 1
    except Exception as exc:
        print(f"  failed: {exc}")
        return 1

    print("Live API looks ready. Open the site, create an account, then run swarmos langsmith.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
