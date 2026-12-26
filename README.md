# COZIX MCP Server & SDK

[![npm @cozix/mcp](https://img.shields.io/npm/v/@cozix/mcp?label=%40cozix%2Fmcp&style=flat-square&color=111827)](https://www.npmjs.com/package/@cozix/mcp)
[![npm @cozix/sdk](https://img.shields.io/npm/v/@cozix/sdk?label=%40cozix%2Fsdk&style=flat-square&color=0f766e)](https://www.npmjs.com/package/@cozix/sdk)
[![x402 Base USDC](https://img.shields.io/badge/x402-Base%20Mainnet%20USDC-0052FF?style=flat-square)](https://cozix.io)
[![License: MIT](https://img.shields.io/badge/License-MIT-10B981?style=flat-square)](./LICENSE)

**The dead-link-free open AI model weights & dataset gateway for AI Agents.**

Give **Claude Code, Claude Desktop, Cursor, Windsurf, Cline**, and autonomous agents instant access to **22,700+ verified open datasets & model weights** across **Hugging Face, Zenodo, Internet Archive, and GitHub** — with real byte sizes, **SHA-256 checksums**, **agentTrust scores**, and **multi-mirror failover URLs**.

---

## Quickstart (30 Seconds)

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

### Option 2: Official npm stdio Bridge (`npx -y @cozix/mcp`)

For **Claude Desktop**, Windsurf, Cline, or any local stdio MCP host:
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

*(Optional: add `COZIX_API_KEY` from [cozix.io/console](https://cozix.io/console) for 1,000–300,000 calls/mo. Omit for 20 free anonymous calls/hr or automatic x402 Base USDC.)*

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

## TypeScript / JavaScript SDK (`@cozix/sdk`)

```bash
npm install @cozix/sdk
```

```js
import { CozixClient } from "@cozix/sdk";

const cozix = new CozixClient({ apiKey: process.env.COZIX_API_KEY });
const { data } = await cozix.search("llama", { provider: "HF", limit: 5 });
console.log(data.items[0]);
```

---

## Links

- **Official MCP Registry**: `io.github.walleylu/cozix-mcp` ([API](https://registry.modelcontextprotocol.io/v0/servers?search=cozix))
- **npm Packages**: [`@cozix/mcp`](https://www.npmjs.com/package/@cozix/mcp) · [`@cozix/sdk`](https://www.npmjs.com/package/@cozix/sdk)
- **Developer Console & Free API Keys**: [https://cozix.io/console](https://cozix.io/console)
- **Integration Guides**: [https://cozix.io/integrations](https://cozix.io/integrations)
- **Human Search Portal**: [https://cozix.net](https://cozix.net)
