# COZIX.io MCP Server (Zero-Install Remote Streamable HTTP)

**The dead-link-free open AI model weights & dataset gateway for AI Agents.**

Give **Claude Code, Claude Desktop, Cursor, Windsurf, Cline**, and any MCP-compatible AI Agent instant access to **22,700+ verified open datasets and model weights** across **Hugging Face, Zenodo, Internet Archive, and GitHub** — with real byte sizes, **SHA-256 checksums**, **agentTrust scores**, and **multi-mirror failover URLs**.

- **Zero-Auth Free Discovery**: Works out-of-the-box with **20 free anonymous calls/hour** (no API key required).
- **Free Developer Tier**: **1,000 calls/month + 25 bonus credits** at [cozix.io/console](https://cozix.io/console).
- **Give-to-Get Flywheel**: Report link health telemetry (`report_link_telemetry`) to earn **+5 bonus credits** per verified receipt.
- **Machine-Native x402**: Autonomous agents can pay per call automatically via **HTTP 402 (Base Mainnet USDC)** with zero registration.

---

## Option 1: Remote Streamable HTTP (Zero Install — Recommended)

### Claude Code One-Liner

```bash
claude mcp add --transport http cozix https://cozix.io/api/mcp
```

### Cursor / Windsurf / Streamable HTTP Clients

```json
{
  "mcpServers": {
    "cozix": {
      "url": "https://cozix.io/api/mcp"
    }
  }
}
```

With an optional API key (for 1,000–300,000 calls/mo):

```json
{
  "mcpServers": {
    "cozix": {
      "url": "https://cozix.io/api/mcp",
      "headers": {
        "Authorization": "Bearer cozix_live_..."
      }
    }
  }
}
```

---

## Option 2: Local stdio Bridge (`mcp-remote`)

For **Claude Desktop** or stdio-only MCP hosts (works immediately with zero package install):

```json
{
  "mcpServers": {
    "cozix": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "https://cozix.io/api/mcp"]
    }
  }
}
```

---

## Available MCP Tools

| Tool | Description |
|---|---|
| `search_cloud_files` | Search 22,700+ verified open datasets, GGUF/Safetensors model weights, and archives across Hugging Face, Zenodo, Internet Archive & GitHub with `agentTrust` scores and direct failover URLs. |
| `resolve_coordinate` | Resolve a permanent COZIX coordinate (e.g. `HF-DATA-DV6EA5`) into live mirror URLs, verified `fileSize`, `sha256` checksum, license, and failover endpoint. |
| `report_fetch_receipt` | Give-to-Get flywheel (always free): report fetch outcomes (`success`, `dead_link`, `auth_wall`, `checksum_mismatch`) to improve global liveness routing and earn `+5` bonus credits. |
| `list_drives_and_topics` | List all 15 supported public cloud drive sectors and 8 curated open-resource verticals (always free). |
| `create_badge_for_url` | Register or resolve a public open-resource URL into a permanent COZIX coordinate and embeddable live SVG status badge. |

---

## Links

- **Developer Portal & Free API Keys**: [https://cozix.io/console](https://cozix.io/console)
- **Integration Hub**: [https://cozix.io/integrations](https://cozix.io/integrations)
- **Human Search Portal**: [https://cozix.net](https://cozix.net)
- **LLM / Agent Discovery**: [https://cozix.io/llms.txt](https://cozix.io/llms.txt) · [https://cozix.io/.well-known/mcp.json](https://cozix.io/.well-known/mcp.json)
