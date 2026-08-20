import asyncio
import json
import time
from collections import defaultdict, deque
from dataclasses import dataclass

from starlette.types import ASGIApp, Message, Receive, Scope, Send


@dataclass(frozen=True)
class RateLimitRule:
    name: str
    path_prefix: str
    maximum: int
    window_seconds: int
    methods: frozenset[str] | None = None
    message: str = "Too many requests, please try again later."


class RateLimitMiddleware:
    """Small process-local limiter matching the former Express limits."""

    def __init__(self, app: ASGIApp, rules: list[RateLimitRule]) -> None:
        self.app = app
        self.rules = rules
        self.events: dict[tuple[str, str], deque[float]] = defaultdict(deque)
        self.lock = asyncio.Lock()

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        path = scope.get("path", "")
        method = scope.get("method", "GET")
        client = scope.get("client")
        client_ip = client[0] if client else "unknown"

        for rule in self.rules:
            if not path.startswith(rule.path_prefix):
                continue
            if rule.methods is not None and method not in rule.methods:
                continue
            if not await self._allow(rule, client_ip):
                await self._reject(send, rule.message)
                return

        await self.app(scope, receive, send)

    async def _allow(self, rule: RateLimitRule, client_ip: str) -> bool:
        now = time.monotonic()
        cutoff = now - rule.window_seconds
        key = (rule.name, client_ip)
        async with self.lock:
            events = self.events[key]
            while events and events[0] <= cutoff:
                events.popleft()
            if len(events) >= rule.maximum:
                return False
            events.append(now)
            return True

    @staticmethod
    async def _reject(send: Send, message: str) -> None:
        body = json.dumps({"error": message}).encode()
        await send(
            {
                "type": "http.response.start",
                "status": 429,
                "headers": [
                    (b"content-type", b"application/json"),
                    (b"content-length", str(len(body)).encode()),
                ],
            }
        )
        await send({"type": "http.response.body", "body": body})


class BodySizeLimitMiddleware:
    def __init__(self, app: ASGIApp, maximum_bytes: int) -> None:
        self.app = app
        self.maximum_bytes = maximum_bytes

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        headers = dict(scope.get("headers", []))
        content_length = headers.get(b"content-length")
        if content_length:
            try:
                declared_length = int(content_length)
            except ValueError:
                declared_length = 0
            if declared_length > self.maximum_bytes:
                await self._reject(send)
                return

        received = 0

        async def limited_receive() -> Message:
            nonlocal received
            message = await receive()
            if message["type"] == "http.request":
                received += len(message.get("body", b""))
                if received > self.maximum_bytes:
                    raise RequestBodyTooLarge
            return message

        try:
            await self.app(scope, limited_receive, send)
        except RequestBodyTooLarge:
            await self._reject(send)

    @staticmethod
    async def _reject(send: Send) -> None:
        body = b'{"error":"Request body is too large"}'
        await send(
            {
                "type": "http.response.start",
                "status": 413,
                "headers": [
                    (b"content-type", b"application/json"),
                    (b"content-length", str(len(body)).encode()),
                ],
            }
        )
        await send({"type": "http.response.body", "body": body})


class RequestBodyTooLarge(Exception):
    pass


class SecurityHeadersMiddleware:
    def __init__(self, app: ASGIApp) -> None:
        self.app = app

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        async def add_headers(message: Message) -> None:
            if message["type"] == "http.response.start":
                headers = list(message.get("headers", []))
                headers.extend(
                    [
                        (b"content-security-policy", b"default-src 'self'; object-src 'none'"),
                        (b"cross-origin-resource-policy", b"same-origin"),
                        (b"referrer-policy", b"no-referrer"),
                        (b"x-content-type-options", b"nosniff"),
                        (b"x-frame-options", b"SAMEORIGIN"),
                    ]
                )
                message["headers"] = headers
            await send(message)

        await self.app(scope, receive, add_headers)


def default_rate_limit_rules() -> list[RateLimitRule]:
    return [
        RateLimitRule(
            name="global-writes",
            path_prefix="/api",
            maximum=200,
            window_seconds=15 * 60,
            methods=frozenset({"POST", "PUT", "PATCH", "DELETE"}),
        ),
        RateLimitRule(
            name="bookmarks-and-reviews",
            path_prefix="/api/bookmarks",
            maximum=30,
            window_seconds=15 * 60,
            message="Too many write requests, please slow down.",
        ),
        RateLimitRule(
            name="bookmarks-and-reviews",
            path_prefix="/api/reviews",
            maximum=30,
            window_seconds=15 * 60,
            message="Too many write requests, please slow down.",
        ),
        RateLimitRule(
            name="notifications",
            path_prefix="/api/notifications",
            maximum=5,
            window_seconds=60 * 60,
            message="Too many notification requests. Please wait before subscribing again.",
        ),
    ]
