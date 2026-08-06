const FMP_BASE_URL = "https://financialmodelingprep.com/api/v3";
const UNIVERSE_EXCHANGES = "NASDAQ,NYSE";
const UNIVERSE_LIMIT = 1000;
const QUOTE_BATCH_SIZE = 100;

export interface ScreenerRow {
  symbol: string;
  companyName: string;
  marketCap: number | null;
  sector: string | null;
  industry: string | null;
  beta: number | null;
  price: number | null;
  volume: number | null;
  exchange: string | null;
  exchangeShortName: string | null;
  country: string | null;
  isEtf: boolean;
  isFund: boolean;
  isActivelyTrading: boolean;
}

export interface QuoteRow {
  symbol: string;
  price: number | null;
  change: number | null;
  changesPercentage: number | null;
  dayLow: number | null;
  dayHigh: number | null;
  yearLow: number | null;
  yearHigh: number | null;
  volume: number | null;
  avgVolume: number | null;
  marketCap: number | null;
  pe: number | null;
  eps: number | null;
}

function requireApiKey(): string {
  const apiKey = process.env.FMP_API_KEY;
  if (!apiKey) throw new Error("Missing FMP_API_KEY");
  return apiKey;
}

async function fmpGet<T>(path: string, params: Record<string, string>): Promise<T> {
  const url = new URL(`${FMP_BASE_URL}${path}`);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }
  url.searchParams.set("apikey", requireApiKey());

  const res = await fetch(url, { cache: "no-store" });
  const body = await res.json().catch(() => null);

  if (!res.ok || (body && typeof body === "object" && "Error Message" in body)) {
    const message =
      body && typeof body === "object" && "Error Message" in body
        ? String((body as { "Error Message": string })["Error Message"])
        : `FMP request failed with status ${res.status}`;
    throw new Error(message);
  }

  return body as T;
}

export async function fetchUniverse(): Promise<ScreenerRow[]> {
  return fmpGet<ScreenerRow[]>("/stock-screener", {
    exchange: UNIVERSE_EXCHANGES,
    isActivelyTrading: "true",
    limit: String(UNIVERSE_LIMIT),
  });
}

export async function fetchQuotes(symbols: string[]): Promise<QuoteRow[]> {
  const quotes: QuoteRow[] = [];

  for (let i = 0; i < symbols.length; i += QUOTE_BATCH_SIZE) {
    const batch = symbols.slice(i, i + QUOTE_BATCH_SIZE);
    const batchQuotes = await fmpGet<QuoteRow[]>(`/quote/${batch.join(",")}`, {});
    quotes.push(...batchQuotes);
  }

  return quotes;
}
