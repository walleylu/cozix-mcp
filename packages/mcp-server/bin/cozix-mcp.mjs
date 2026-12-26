#!/usr/bin/env node
/**
 * @cozix/mcp — Zero-dependency stdio-to-Streamable-HTTP MCP bridge for COZIX.io
 *
 * Works out-of-the-box with Claude Desktop, Cursor, Windsurf, Cline, and any
 * local stdio MCP host. Proxies JSON-RPC 2.0 frames over HTTPS to
 * https://cozix.io/api/mcp with optional COZIX_API_KEY authentication.
 *
 * Usage:
 *   npx -y @cozix/mcp
 *   COZIX_API_KEY=cozix_live_... npx -y @cozix/mcp
 */

import readline from "node:readline";

const ENDPOINT = (process.env.COZIX_MCP_URL || "https://cozix.io/api/mcp").trim();
const API_KEY = (process.env.COZIX_API_KEY || "").trim();
const RECEIPT_TOKEN = (process.env.COZIX_RECEIPT_TOKEN || "").trim();

// Security: Refuse to transmit COZIX_API_KEY over cleartext HTTP to non-loopback hosts
try {
  const parsedUrl = new URL(ENDPOINT);
  const isLoopback = parsedUrl.hostname === "localhost" || parsedUrl.hostname === "127.0.0.1";
  if (parsedUrl.protocol !== "https:" && !(parsedUrl.protocol === "http:" && isLoopback)) {
    process.stderr.write(
      `[cozix-mcp] Refusing insecure COZIX_MCP_URL (${ENDPOINT}). HTTPS is required for non-localhost endpoints.\n`
    );
    process.exit(1);
  }
} catch {
  process.stderr.write(`[cozix-mcp] Invalid COZIX_MCP_URL: ${ENDPOINT}\n`);
  process.exit(1);
}

const rl = readline.createInterface({
  input: process.stdin,
  crlfDelay: Infinity,
});

function writeFrame(obj) {
  process.stdout.write(`${JSON.stringify(obj)}\n`);
}

async function forwardJsonRpc(rawLine) {
  const trimmed = rawLine.trim();
  if (!trimmed) return;

  let reqId = null;
  try {
    const parsed = JSON.parse(trimmed);
    if (parsed && typeof parsed === "object" && "id" in parsed) {
      reqId = parsed.id;
    }
    // Notifications (no id) like notifications/initialized do not expect a response
    if (parsed?.method === "notifications/initialized" && reqId === null) {
      return;
    }
  } catch {
    writeFrame({
      jsonrpc: "2.0",
      id: null,
      error: { code: -32700, message: "Parse error: invalid JSON-RPC frame" },
    });
    return;
  }

  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json",
    "User-Agent": "@cozix/mcp/1.0.0",
  };
  if (API_KEY) headers.Authorization = `Bearer ${API_KEY}`;
  if (RECEIPT_TOKEN) headers["X-Cozix-Receipt-Token"] = RECEIPT_TOKEN;

  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers,
      body: trimmed,
      signal: AbortSignal.timeout(25_000),
    });

    const text = await res.text();
    if (!text.trim()) return;

    // Surface HTTP 402 x402 payment quotes cleanly as JSON-RPC error data
    if (res.status === 402) {
      let quote = text;
      try {
        quote = JSON.parse(text);
      } catch {
        // keep text
      }
      if (reqId !== null) {
        writeFrame({
          jsonrpc: "2.0",
          id: reqId,
          error: {
            code: -32002,
            message:
              "COZIX quota exceeded. Set COZIX_API_KEY (https://cozix.io/console) or settle HTTP 402 x402 Base USDC payment.",
            data: quote,
          },
        });
      }
      return;
    }

    // Standard JSON-RPC response passthrough
    process.stdout.write(`${text.trim()}\n`);
  } catch (err) {
    if (reqId !== null) {
      writeFrame({
        jsonrpc: "2.0",
        id: reqId,
        error: {
          code: -32603,
          message: `COZIX MCP bridge error: ${err instanceof Error ? err.message : String(err)}`,
        },
      });
    }
  }
}

const inFlight = new Set();
let closing = false;

rl.on("line", (line) => {
  const p = forwardJsonRpc(line).finally(() => {
    inFlight.delete(p);
    if (closing && inFlight.size === 0) {
      process.exit(0);
    }
  });
  inFlight.add(p);
});

rl.on("close", () => {
  closing = true;
  if (inFlight.size === 0) {
    process.exit(0);
  }
});
