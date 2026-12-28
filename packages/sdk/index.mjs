/**
 * @cozix/sdk — Zero-dependency client for COZIX.io
 * Supports Lane 1 (API Key), Lane 2 (Give-to-Get Receipt Tokens), and Lane 3 (HTTP 402 x402 Base USDC).
 */

export class CozixPaymentRequiredError extends Error {
  constructor(quote, status = 402) {
    super("HTTP 402 Payment Required (x402 Base USDC quote returned)");
    this.name = "CozixPaymentRequiredError";
    this.status = status;
    this.quote = quote;
  }
}

export class CozixClient {
  /**
   * @param {{
   *   apiKey?: string;
   *   receiptToken?: string;
   *   baseUrl?: string;
   *   onPaymentRequired?: (quote: unknown, url: string) => Promise<string | null>;
   * }} [options]
   */
  constructor(options = {}) {
    this.apiKey = options.apiKey?.trim() || process.env.COZIX_API_KEY?.trim() || "";
    this.receiptToken = options.receiptToken?.trim() || "";
    this.baseUrl = (options.baseUrl || "https://cozix.io").replace(/\/+$/, "");
    this.onPaymentRequired = options.onPaymentRequired || null;
  }

  async _request(path, init = {}) {
    const url = `${this.baseUrl}${path}`;
    const headers = {
      Accept: "application/json",
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...(this.apiKey ? { Authorization: `Bearer ${this.apiKey}` } : {}),
      ...(this.receiptToken ? { "X-Cozix-Receipt-Token": this.receiptToken } : {}),
      ...(init.headers || {}),
    };

    let res = await fetch(url, { ...init, headers });

    // Automatic Lane 3 (x402 Base USDC) retry if caller provides a wallet signer hook
    if (res.status === 402) {
      const quote = await res.json().catch(() => ({}));
      if (this.onPaymentRequired) {
        const paymentHeader = await this.onPaymentRequired(quote, url);
        if (paymentHeader) {
          res = await fetch(url, {
            ...init,
            headers: { ...headers, "X-PAYMENT": paymentHeader },
          });
        } else {
          throw new CozixPaymentRequiredError(quote, 402);
        }
      } else {
        throw new CozixPaymentRequiredError(quote, 402);
      }
    }

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data?.error || `COZIX API error (${res.status})`);
      err.status = res.status;
      err.body = data;
      throw err;
    }

    return {
      data,
      lane: res.headers.get("x-cozix-auth-lane") || res.headers.get("x-cozix-lane"),
      quotaRemaining: res.headers.get("x-cozix-quota-remaining"),
      paymentResponse: res.headers.get("x-payment-response"),
    };
  }

  /**
   * Search verified open datasets, model weights, and cloud files.
   * Pass `{ commercialSafe: true, requireSha256: true }` to enforce Pre-Flight Safety Gating.
   */
  async search(query, opts = {}) {
    const sp = new URLSearchParams({ q: query });
    if (opts.provider) sp.set("provider", opts.provider);
    if (opts.category) sp.set("category", opts.category);
    if (opts.language) sp.set("language", opts.language);
    if (opts.commercialSafe) sp.set("commercial_safe", "true");
    if (opts.requireSha256) sp.set("require_sha256", "true");
    if (opts.limit) sp.set("limit", String(opts.limit));
    return this._request(`/v1/search?${sp.toString()}`);
  }

  /**
   * Safety-gated search: strictly requires permissive commercial licenses AND 64-char SHA-256 checksums.
   */
  async safeSearch(query, opts = {}) {
    return this.search(query, { ...opts, commercialSafe: true, requireSha256: true });
  }

  /**
   * Resolve a permanent COZIX coordinate into live mirrors, SHA-256 checksum, and direct failover URL.
   */
  async resolve(coordinate) {
    const sp = new URLSearchParams({ coord: coordinate });
    return this._request(`/v1/resolve?${sp.toString()}`);
  }

  /**
   * Lane 2 Give-to-Get: report fetch outcome to earn +5 verified bonus credits.
   */
  async reportReceipt(input) {
    return this._request("/v1/telemetry", {
      method: "POST",
      body: JSON.stringify(input),
    });
  }

  /**
   * OpenAI / Anthropic / Vercel AI SDK compatible tool schema + executor.
   */
  asOpenAITool() {
    return {
      type: "function",
      function: {
        name: "cozix_search_open_files",
        description:
          "Search COZIX.io verified open datasets, model weights, and cloud files with SHA-256 checksums, agentTrust scores, and multi-mirror failover URLs.",
        parameters: {
          type: "object",
          properties: {
            query: { type: "string", description: "Keywords, dataset name, model ID, or format" },
            provider: { type: "string", enum: ["HF", "GH", "IA"], description: "Optional provider filter" },
            commercialSafe: { type: "boolean", description: "Require commercial-safe license (MIT/Apache-2.0/BSD/CC0/CC-BY)" },
            requireSha256: { type: "boolean", description: "Require verified 64-char cryptographic SHA-256 checksum" },
            limit: { type: "number", description: "Max results (1-25, default 5)" },
          },
          required: ["query"],
        },
      },
      execute: async ({ query, provider, commercialSafe = true, requireSha256 = false, limit = 5 }) => {
        const res = await this.search(query, { provider, commercialSafe, requireSha256, limit });
        return res.data;
      },
    };
  }
}

export default CozixClient;
