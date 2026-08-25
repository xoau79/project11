import { getSupabaseClient } from "@/lib/supabase/client";

export const SECTORS = [
  "Basic Materials",
  "Communication Services",
  "Consumer Cyclical",
  "Consumer Defensive",
  "Energy",
  "Financial Services",
  "Healthcare",
  "Industrials",
  "Real Estate",
  "Technology",
  "Utilities",
] as const;

export const EXCHANGES = ["NASDAQ", "NYSE"] as const;

export const PAGE_SIZE = 50;

export interface Stock {
  symbol: string;
  name: string;
  exchange: string | null;
  sector: string | null;
  industry: string | null;
  market_cap: number | null;
  price: number | null;
  change: number | null;
  change_percent: number | null;
  volume: number | null;
  pe: number | null;
  beta: number | null;
  quote_updated_at: string | null;
}

export interface StockFilters {
  q?: string;
  exchange?: string;
  sector?: string;
  minPrice?: number;
  maxPrice?: number;
  minMarketCap?: number;
  maxMarketCap?: number;
  minVolume?: number;
  page?: number;
}

export interface StockQueryResult {
  rows: Stock[];
  count: number;
  lastUpdated: string | null;
}

export interface ExchangeCount {
  exchange: string;
  count: number;
}

export interface IngestionStats {
  totalStocks: number;
  byExchange: ExchangeCount[];
  lastUpdated: string | null;
  oldestUpdated: string | null;
}

const STOCK_COLUMNS =
  "symbol, name, exchange, sector, industry, market_cap, price, change, change_percent, volume, pe, beta, quote_updated_at";

export async function queryStocks(filters: StockFilters): Promise<StockQueryResult> {
  const supabase = getSupabaseClient();
  const page = filters.page && filters.page > 0 ? filters.page : 1;
  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  let query = supabase
    .from("stocks")
    .select(STOCK_COLUMNS, { count: "exact" })
    .eq("is_actively_trading", true)
    .eq("is_etf", false);

  if (filters.q) {
    const term = filters.q.replace(/[%_]/g, "").trim();
    if (term) query = query.or(`symbol.ilike.%${term}%,name.ilike.%${term}%`);
  }
  if (filters.exchange) query = query.eq("exchange", filters.exchange);
  if (filters.sector) query = query.eq("sector", filters.sector);
  if (filters.minPrice !== undefined) query = query.gte("price", filters.minPrice);
  if (filters.maxPrice !== undefined) query = query.lte("price", filters.maxPrice);
  if (filters.minMarketCap !== undefined)
    query = query.gte("market_cap", filters.minMarketCap);
  if (filters.maxMarketCap !== undefined)
    query = query.lte("market_cap", filters.maxMarketCap);
  if (filters.minVolume !== undefined) query = query.gte("volume", filters.minVolume);

  const { data, error, count } = await query
    .order("market_cap", { ascending: false, nullsFirst: false })
    .range(from, to);

  if (error) throw new Error(`Failed to query stocks: ${error.message}`);

  const { data: latest } = await supabase
    .from("stocks")
    .select("quote_updated_at")
    .order("quote_updated_at", { ascending: false, nullsFirst: false })
    .limit(1)
    .maybeSingle();

  return {
    rows: (data ?? []) as Stock[],
    count: count ?? 0,
    lastUpdated: latest?.quote_updated_at ?? null,
  };
}

export async function getIngestionStats(): Promise<IngestionStats> {
  const supabase = getSupabaseClient();

  const baseQuery = () =>
    supabase
      .from("stocks")
      .select("*", { count: "exact", head: true })
      .eq("is_actively_trading", true)
      .eq("is_etf", false);

  const [{ count: totalStocks }, ...exchangeResults] = await Promise.all([
    baseQuery(),
    ...EXCHANGES.map((exchange) =>
      baseQuery()
        .eq("exchange", exchange)
        .then((res) => ({ exchange, count: res.count ?? 0 }))
    ),
  ]);

  const { data: latest } = await supabase
    .from("stocks")
    .select("quote_updated_at")
    .eq("is_actively_trading", true)
    .eq("is_etf", false)
    .order("quote_updated_at", { ascending: false, nullsFirst: false })
    .limit(1)
    .maybeSingle();

  const { data: oldest } = await supabase
    .from("stocks")
    .select("quote_updated_at")
    .eq("is_actively_trading", true)
    .eq("is_etf", false)
    .order("quote_updated_at", { ascending: true, nullsFirst: false })
    .limit(1)
    .maybeSingle();

  return {
    totalStocks: totalStocks ?? 0,
    byExchange: exchangeResults,
    lastUpdated: latest?.quote_updated_at ?? null,
    oldestUpdated: oldest?.quote_updated_at ?? null,
  };
}
