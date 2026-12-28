export interface CozixClientOptions {
  apiKey?: string;
  receiptToken?: string;
  baseUrl?: string;
  onPaymentRequired?: (quote: unknown, url: string) => Promise<string | null>;
}

export interface CozixSearchOptions {
  provider?: string;
  category?: string;
  language?: string;
  commercialSafe?: boolean;
  requireSha256?: boolean;
  limit?: number;
}

export interface CozixSearchResponse {
  query: string;
  lane: string;
  searchMode: string;
  total: number;
  legalNotice: string;
  items: Array<{
    coordinate: string;
    title: string;
    description: string;
    provider: string;
    providerCode: string;
    category: string;
    license: string;
    signalStatus: string;
    qualityScore: number;
    agentTrust: {
      directFetchable: boolean;
      fetchMethod: string;
      detectedFormats: string[];
      commercialSafe: boolean;
      agentTrustScore: number;
    };
    goUrl: string;
    directFailoverUrl: string;
    badgeUrl: string;
  }>;
}

export interface CozixApiResult<T> {
  data: T;
  lane: string | null;
  quotaRemaining: string | null;
  paymentResponse: string | null;
}

export class CozixPaymentRequiredError extends Error {
  status: number;
  quote: unknown;
  constructor(quote: unknown, status?: number);
}

export class CozixClient {
  constructor(options?: CozixClientOptions);
  search(query: string, opts?: CozixSearchOptions): Promise<CozixApiResult<CozixSearchResponse>>;
  safeSearch(query: string, opts?: Omit<CozixSearchOptions, "commercialSafe" | "requireSha256">): Promise<CozixApiResult<CozixSearchResponse>>;
  resolve(coordinate: string): Promise<CozixApiResult<Record<string, unknown>>>;
  reportReceipt(input: {
    coordinate: string;
    outcome: "ok" | "dead" | "timeout" | "mismatch";
    httpStatus?: number;
    latencyMs?: number;
    observedSha256?: string;
  }): Promise<CozixApiResult<Record<string, unknown>>>;
  asOpenAITool(): {
    type: "function";
    function: {
      name: string;
      description: string;
      parameters: Record<string, unknown>;
    };
    execute: (args: { query: string; provider?: string; limit?: number }) => Promise<CozixSearchResponse>;
  };
}

export default CozixClient;
