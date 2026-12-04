"""Tiny in-memory token-bucket rate limiter for public GET endpoints.

Scoped to read-only, non-sensitive endpoints (docs context/public, geo,
health feeds). 60 requests/minute per client IP. Single-instance App Service,
so in-memory is sufficient; not a distributed limiter.
No em dash or en dash is used in this file.
"""

from __future__ import annotations

import time
from collections import defaultdict
from typing import Dict, Tuple

from fastapi import Request, HTTPException

_BUCKETS: Dict[Tuple[str, str], list] = defaultdict(list)
_LIMIT = 60
_WINDOW = 60.0


def rate_limit_public(request: Request) -> None:
    """Dependency: allow 60 req/min per (IP, path). Raises 429 when exceeded."""
    ip = request.client.host if request.client else "unknown"
    key = (ip, request.url.path)
    now = time.time()
    bucket = _BUCKETS[key]
    while bucket and now - bucket[0] > _WINDOW:
        bucket.pop(0)
    if len(bucket) >= _LIMIT:
        raise HTTPException(status_code=429, detail="Rate limit exceeded. Retry shortly.")
    bucket.append(now)
    if len(_BUCKETS) > 5000:  # bound memory
        _BUCKETS.clear()
