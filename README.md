# COZIX MCP Server & SDK

[![MCP Compatible](https://img.shields.io/badge/MCP-Streamable%20HTTP%20%26%20stdio-111827?style=flat-square)](https://cozix.io/integrations)
[![x402 Base USDC](https://img.shields.io/badge/x402-Base%20Mainnet%20USDC-0052FF?style=flat-square)](https://cozix.io)
[![License: MIT](https://img.shields.io/badge/License-MIT-10B981?style=flat-square)](./LICENSE)

**The dead-link-free open AI model weights & dataset gateway for AI Agents.**

Give **Claude Code, Claude Desktop, Cursor, Windsurf, Cline**, and autonomous agents instant access to **22,700+ verified open datasets & model weights** across **Hugging Face, Zenodo, Internet Archive, and GitHub** — with real byte sizes, **SHA-256 checksums**, **agentTrust scores**, and **multi-mirror failover URLs**.

---

## Why COZIX?

AI coding and ML agents frequently fail when fetching open datasets or GGUF/Safetensors weights: dead URLs, HTML download traps, unknown file sizes, and zero integrity verification.

COZIX solves this in one MCP call:
- **Direct Fetchable URLs** — pre-verified liveness across Hugging Face, Zenodo, Internet Archive & GitHub
- **Integrity & Sizing** — real byte sizes, cryptographic SHA-256 checksums (where available), and commercial-safety license signals
- **Multi-Mirror Failover** — permanent coordinates (`COZIX-...`) that automatically resolve to live mirrors
- **Zero-Auth Free Trial** — **20 free anonymous calls/hour** with zero signup, or **1,000 free calls/month** with a free key from [cozix.io/console](https://cozix.io/console)
- **Give-to-Get Flywheel** — report link health telemetry (`report_link_telemetry`) to earn **+5 bonus credits** per verified receipt
- **Machine-Native x402** — autonomous agents with a Base wallet can settle per-call micropayments automatically via **HTTP 402 (Base Mainnet USDC)**

---

## Quickstart (60 Seconds)

### Option 1: Remote Streamable HTTP (Zero Install — Recommended)

**Claude Code CLI:**
```bash
claude mcp add --transport http cozix https://cozix.io/api/mcp
```

**Cursor / Windsurf / Streamable HTTP Clients:**
```json
{
  "mcpServers": {
    "cozix": {
      "url": "https://cozix.io/api/mcp"
    }
  }
}
```

*(Optional: add `"headers": { "Authorization": "Bearer cozix_live_..." }` for 1,000–300,000 monthly calls.)*

### Option 2: Local stdio Bridge (`npx`)

For **Claude Desktop** or stdio-only MCP hosts:
```json
{
  "mcpServers": {
    "cozix": {
      "command": "npx",
      "args": ["-y", "@cozix/mcp"]
    }
  }
}
```

---

## MCP Tools

| Tool | Purpose |
|---|---|
| `search_open_files` | Search 22,700+ verified open datasets, GGUF/Safetensors weights, and archives with `agentTrust` scores and direct failover URLs. |
| `resolve_coordinate` | Resolve a permanent COZIX coordinate into live mirror URLs, verified `fileSize`, `sha256`, license, and failover endpoint. |
| `report_link_telemetry` | Report fetch outcomes (`ok`, `dead`, `timeout`, `mismatch`) to earn `+5` bonus credits and keep global routing fresh. |

---

## TypeScript / JavaScript SDK (`@cozix/sdk`)

```bash
npm install @cozix/sdk
```

```js
import { CozixClient } from "@cozix/sdk";

const cozix = new CozixClient({ apiKey: process.env.COZIX_API_KEY });
const { data } = await cozix.search("qwen gguf", { provider: "HF", limit: 5 });
console.log(data.items[0]);
```

See [packages/sdk/README.md](./packages/sdk/README.md) for OpenAI / LangChain tool adapters (`asOpenAITool()`) and automatic **x402 Base USDC** retry hooks (`onPaymentRequired`).

---

## Packages in This Repository

- [`packages/mcp-server`](./packages/mcp-server) — `@cozix/mcp` zero-dependency stdio-to-Streamable-HTTP bridge + `server.json` + `smithery.yaml`
- [`packages/sdk`](./packages/sdk) — `@cozix/sdk` zero-dependency TypeScript/JavaScript client

## Links

- **Developer Console & Free API Keys**: [https://cozix.io/console](https://cozix.io/console)
- **Integration Guides**: [https://cozix.io/integrations](https://cozix.io/integrations)
- **Human Search Portal**: [https://cozix.net](https://cozix.net)
- **Agent Discovery**: [`/llms.txt`](https://cozix.io/llms.txt) · [`/.well-known/mcp.json`](https://cozix.io/.well-known/mcp.json) · [`/.well-known/agent.json`](https://cozix.io/.well-known/agent.json)
