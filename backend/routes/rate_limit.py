import time
from functools import wraps
from collections import defaultdict, deque
from flask import request, jsonify, current_app

_REQUEST_BUCKETS = defaultdict(deque)


def rate_limit(max_calls: int, window_seconds: int):
    """Simple per-IP sliding-window limiter; bypassed when app.config['TESTING'] is True."""
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            if current_app.config.get("TESTING"):
                return fn(*args, **kwargs)
            ip = request.remote_addr or "unknown"
            key = f"{fn.__name__}:{ip}"
            now = time.monotonic()
            bucket = _REQUEST_BUCKETS[key]
            while bucket and now - bucket[0] > window_seconds:
                bucket.popleft()
            if len(bucket) >= max_calls:
                return jsonify({"error": "Too many requests. Please try again shortly."}), 429
            bucket.append(now)
            return fn(*args, **kwargs)
        return wrapper
    return decorator
