"""Zero-dependency Python client for COZIX.io Open-Data Safety Sentinel."""

from __future__ import annotations

import json
import os
import urllib.error
import urllib.parse
import urllib.request
from typing import Any, Dict, Optional


class CozixError(Exception):
    def __init__(self, message: str, status: int = 0, body: Optional[Dict[str, Any]] = None) -> None:
        super().__init__(message)
        self.status = status
        self.body = body or {}


class CozixPaymentRequiredError(CozixError):
    """Raised when HTTP 402 (x402 Base USDC) payment is required."""

    def __init__(self, quote: Dict[str, Any]) -> None:
        super().__init__("HTTP 402 Payment Required (x402 Base USDC quote returned)", status=402, body=quote)
        self.quote = quote


class CozixClient:
    def __init__(
        self,
        api_key: Optional[str] = None,
        receipt_token: Optional[str] = None,
        base_url: str = "https://cozix.io",
        timeout: float = 15.0,
    ) -> None:
        self.api_key = (api_key or os.environ.get("COZIX_API_KEY") or "").strip()
        self.receipt_token = (receipt_token or "").strip()
        self.base_url = base_url.rstrip("/")
        self.timeout = timeout

    def _request(
        self,
        path: str,
        method: str = "GET",
        payload: Optional[Dict[str, Any]] = None,
    ) -> Dict[str, Any]:
        url = f"{self.base_url}{path}"
        headers = {
            "Accept": "application/json",
            "User-Agent": "cozix-python/1.0.0 (+https://cozix.io)",
        }
        if self.api_key:
            headers["Authorization"] = f"Bearer {self.api_key}"
        if self.receipt_token:
            headers["X-Cozix-Receipt-Token"] = self.receipt_token

        data_bytes = None
        if payload is not None:
            headers["Content-Type"] = "application/json"
            data_bytes = json.dumps(payload).encode("utf-8")

        req = urllib.request.Request(url, data=data_bytes, headers=headers, method=method)
        try:
            with urllib.request.urlopen(req, timeout=self.timeout) as resp:
                raw = resp.read().decode("utf-8")
                return json.loads(raw) if raw else {}
        except urllib.error.HTTPError as exc:
            raw = exc.read().decode("utf-8", errors="replace")
            try:
                body = json.loads(raw) if raw else {}
            except json.JSONDecodeError:
                body = {"error": raw}
            if exc.code == 402:
                raise CozixPaymentRequiredError(body) from exc
            raise CozixError(body.get("error", f"COZIX API error ({exc.code})"), status=exc.code, body=body) from exc

    def search(
        self,
        query: str,
        *,
        provider: Optional[str] = None,
        category: Optional[str] = None,
        language: Optional[str] = None,
        commercial_safe: bool = False,
        require_sha256: bool = False,
        limit: int = 10,
    ) -> Dict[str, Any]:
        """Search verified open AI datasets, model weights, and cloud coordinates."""
        params: Dict[str, str] = {"q": query, "limit": str(limit)}
        if provider:
            params["provider"] = provider
        if category:
            params["category"] = category
        if language:
            params["language"] = language
        if commercial_safe:
            params["commercial_safe"] = "true"
        if require_sha256:
            params["require_sha256"] = "true"
        return self._request(f"/v1/search?{urllib.parse.urlencode(params)}")

    def safe_search(
        self,
        query: str,
        *,
        provider: Optional[str] = None,
        category: Optional[str] = None,
        limit: int = 10,
    ) -> Dict[str, Any]:
        """Pre-flight safety-gated search: requires commercial-safe license AND 64-char SHA-256."""
        return self.search(
            query,
            provider=provider,
            category=category,
            commercial_safe=True,
            require_sha256=True,
            limit=limit,
        )

    def resolve(self, coordinate: str) -> Dict[str, Any]:
        """Resolve a permanent COZIX coordinate into live mirrors, SHA-256, and failover URL."""
        params = urllib.parse.urlencode({"coord": coordinate})
        return self._request(f"/v1/resolve?{params}")

    def report_receipt(
        self,
        coordinate: str,
        outcome: str,
        *,
        http_status: Optional[int] = None,
        latency_ms: Optional[int] = None,
        observed_sha256: Optional[str] = None,
    ) -> Dict[str, Any]:
        """Submit Give-to-Get fetch telemetry to earn +5 bonus API credits."""
        body: Dict[str, Any] = {"coordinate": coordinate, "outcome": outcome}
        if http_status is not None:
            body["http_status"] = http_status
        if latency_ms is not None:
            body["latency_ms"] = latency_ms
        if observed_sha256:
            body["observed_sha256"] = observed_sha256
        return self._request("/v1/telemetry", method="POST", payload=body)
