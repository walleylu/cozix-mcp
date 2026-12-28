# cozix — Python SDK for COZIX.io

Zero-dependency Python 3.9+ client for the **COZIX.io Open-Data Safety Sentinel**.

## Quickstart

```python
from cozix import CozixClient

client = CozixClient(api_key="cozix_live_...")

# Pre-flight safety-gated search (commercial-safe license + 64-char SHA-256 only)
res = client.safe_search("qwen", limit=5)
for item in res["items"]:
    print(item["coordinate"], item["license"], item["fileSize"], item["sha256"])

# Resolve a permanent coordinate with failover mirrors
coord = client.resolve("HF-DATA-8YNHYY")
print(coord["directFailoverUrl"])
```
