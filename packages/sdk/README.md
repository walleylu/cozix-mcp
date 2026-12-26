# @cozix/sdk — Official COZIX.io TypeScript/JavaScript SDK

Zero-dependency client for **[COZIX.io](https://cozix.io)** — the dead-link-free open AI model weights & dataset gateway for AI Agents.

- Search **22,700+ verified open datasets & model weights** across Hugging Face, Zenodo, Internet Archive & GitHub
- Resolve permanent coordinates to live mirrors, real byte sizes, and **SHA-256 checksums**
- Built-in **OpenAI / Anthropic / Vercel AI SDK** function-calling adapter (`asOpenAITool()`)
- Built-in **HTTP 402 (x402 Base Mainnet USDC)** auto-retry hook (`onPaymentRequired`)

## Install

```bash
npm install @cozix/sdk
```

## Quickstart

```js
import { CozixClient } from "@cozix/sdk";

// Omit apiKey for 20 free anonymous calls/hr, or get 1,000 free calls/mo at https://cozix.io/console
const cozix = new CozixClient({
  apiKey: process.env.COZIX_API_KEY,
});

// 1. Search verified model weights & datasets
const { data } = await cozix.search("qwen gguf", { provider: "HF", limit: 5 });
console.log(data.items[0]);

// 2. Resolve a permanent coordinate into live mirrors & SHA-256
const resolved = await cozix.resolve(data.items[0].coordinate);
console.log(resolved.data);

// 3. Give-to-Get: report link liveness to earn +5 bonus credits
await cozix.reportReceipt({
  coordinate: data.items[0].coordinate,
  outcome: "ok",
  httpStatus: 200,
  latencyMs: 140,
});
```

## Autonomous x402 Base USDC Auto-Retry

```js
const cozix = new CozixClient({
  onPaymentRequired: async (quote, url) => {
    // Sign the Base Mainnet USDC EIP-3009 transfer authorization with your agent wallet
    return await myWallet.signX402Quote(quote, url);
  },
});
```

## OpenAI / Agent Tool Adapter

```js
const tool = cozix.asOpenAITool();
// Pass `tool` to OpenAI function calling, LangChain, CrewAI, or Vercel AI SDK
```

## License

MIT — [https://cozix.io](https://cozix.io)
