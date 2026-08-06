import { fetchUniverse, fetchQuotes } from "@/lib/fmp";
import { getSupabaseClient } from "@/lib/supabase/client";

const UPSERT_BATCH_SIZE = 500;

export interface IngestionResult {
  universeCount: number;
  quotesFetched: number;
  upserted: number;
}

export async function runIngestion(secret: string): Promise<IngestionResult> {
  const universe = await fetchUniverse();
  const quotes = await fetchQuotes(universe.map((row) => row.symbol));
  const quoteBySymbol = new Map(quotes.map((quote) => [quote.symbol, quote]));

  const rows = universe.map((profile) => {
    const quote = quoteBySymbol.get(profile.symbol);
    return {
      symbol: profile.symbol,
      name: profile.companyName,
      exchange: profile.exchangeShortName ?? profile.exchange,
      sector: profile.sector,
      industry: profile.industry,
      country: profile.country,
      is_etf: profile.isEtf || profile.isFund,
      is_actively_trading: profile.isActivelyTrading,
      market_cap: quote?.marketCap ?? profile.marketCap,
      price: quote?.price ?? profile.price,
      change: quote?.change ?? null,
      change_percent: quote?.changesPercentage ?? null,
      day_low: quote?.dayLow ?? null,
      day_high: quote?.dayHigh ?? null,
      year_low: quote?.yearLow ?? null,
      year_high: quote?.yearHigh ?? null,
      volume: quote?.volume ?? profile.volume,
      avg_volume: quote?.avgVolume ?? null,
      pe: quote?.pe ?? null,
      eps: quote?.eps ?? null,
      beta: profile.beta,
    };
  });

  const supabase = getSupabaseClient();
  let upserted = 0;

  for (let i = 0; i < rows.length; i += UPSERT_BATCH_SIZE) {
    const batch = rows.slice(i, i + UPSERT_BATCH_SIZE);
    const { data, error } = await supabase.rpc("upsert_stocks", {
      payload: batch,
      secret,
    });
    if (error) throw new Error(`upsert_stocks failed: ${error.message}`);
    upserted += (data as number | null) ?? batch.length;
  }

  return {
    universeCount: universe.length,
    quotesFetched: quoteBySymbol.size,
    upserted,
  };
}
