# @cozix/mcp — Official COZIX.io MCP Server

**The dead-link-free open AI model weights & dataset gateway for AI Agents.**

Stop wasting agent tokens on dead links, HTML download traps, and unverified weights. Give **Claude Code, Claude Desktop, Cursor, Windsurf, Cline**, and any MCP-compatible AI Agent instant access to **22,700+ verified open datasets and model weights** across **Hugging Face, Zenodo, Internet Archive, and GitHub** — with real byte sizes, **SHA-256 checksums**, **agentTrust scores**, and **multi-mirror failover URLs**.

- **Zero-Auth Free Discovery**: Works out-of-the-box with **20 free anonymous calls/hour** (no API key required to try).
- **Free Developer Tier**: **1,000 calls/month + 25 bonus credits** at [cozix.io/console](https://cozix.io/console).
- **Give-to-Get Flywheel**: Report link health telemetry (`report_link_telemetry`) to earn **+5 bonus credits** per verified receipt.
- **Machine-Native x402**: Autonomous agents can pay per call automatically via **HTTP 402 (Base Mainnet USDC)** with zero registration.

---

## Option 1: Remote Streamable HTTP (Zero Install — Recommended)

Add directly to Claude Code, Cursor, or any Streamable HTTP MCP client:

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

### Claude Code One-Liner

```bash
claude mcp add --transport http cozix https://cozix.io/api/mcp
```

---

## Option 2: Local stdio Bridge (`npx`)

For Claude Desktop, Windsurf, Cline, or any local stdio-only MCP host:

```json
{
  "mcpServers": {
    "cozix": {
      "command": "npx",
      "args": ["-y", "@cozix/mcp"],
      "env": {
        "COZIX_API_KEY": "cozix_live_..."
      }
    }
  }
}
```

*(Omit `env` entirely to use the free 20 calls/hr anonymous discovery tier.)*

---

## Available MCP Tools

| Tool | Description |
|---|---|
| `search_open_files` | Search 22,700+ verified open datasets, GGUF/Safetensors model weights, and archives across Hugging Face, Zenodo, Internet Archive & GitHub with `agentTrust` scores and direct URLs. |
| `resolve_coordinate` | Resolve a permanent COZIX coordinate (e.g. `COZIX-HF-...`) into live mirror URLs, verified `fileSize`, `sha256` checksum, license, and failover endpoint. |
| `report_link_telemetry` | Give-to-Get flywheel: report fetch outcomes (`ok`, `dead`, `timeout`, `mismatch`) to improve global liveness routing and earn `+5` bonus credits. |

---

## Links

- **Developer Portal & Free API Keys**: [https://cozix.io/console](https://cozix.io/console)
- **Integration Hub**: [https://cozix.io/integrations](https://cozix.io/integrations)
- **Human Search Portal**: [https://cozix.net](https://cozix.net)
- **LLM / Agent Discovery**: [https://cozix.io/llms.txt](https://cozix.io/llms.txt) · [https://cozix.io/.well-known/mcp.json](https://cozix.io/.well-known/mcp.json)
