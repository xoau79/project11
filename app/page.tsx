import Link from "next/link";
import { EXCHANGES, PAGE_SIZE, SECTORS, queryStocks } from "@/lib/stocks";
import {
  formatCompactNumber,
  formatCompactUsd,
  formatDateTime,
  formatPercent,
  formatPrice,
} from "@/lib/format";

function parseNumber(value: string | string[] | undefined): number | undefined {
  if (typeof value !== "string" || value.trim() === "") return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function Home(props: PageProps<"/">) {
  const params = await props.searchParams;

  const q = first(params.q)?.trim() || undefined;
  const exchange = first(params.exchange) || undefined;
  const sector = first(params.sector) || undefined;
  const minPrice = parseNumber(params.minPrice);
  const maxPrice = parseNumber(params.maxPrice);
  const minMarketCapM = parseNumber(params.minMarketCap);
  const maxMarketCapM = parseNumber(params.maxMarketCap);
  const minVolume = parseNumber(params.minVolume);
  const page = parseNumber(params.page) ?? 1;

  const { rows, count, lastUpdated } = await queryStocks({
    q,
    exchange,
    sector,
    minPrice,
    maxPrice,
    minMarketCap: minMarketCapM !== undefined ? minMarketCapM * 1e6 : undefined,
    maxMarketCap: maxMarketCapM !== undefined ? maxMarketCapM * 1e6 : undefined,
    minVolume,
    page,
  });

  const totalPages = Math.max(1, Math.ceil(count / PAGE_SIZE));
  const pageLinkParams = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    const v = first(value);
    if (v && key !== "page") pageLinkParams.set(key, v);
  }

  function pageHref(targetPage: number): string {
    const search = new URLSearchParams(pageLinkParams);
    search.set("page", String(targetPage));
    return `/?${search.toString()}`;
  }

  return (
    <div className="min-h-full bg-zinc-50 px-4 py-8 dark:bg-black sm:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-6">
          <h1 className="text-2xl font-semibold text-black dark:text-zinc-50">
            Stock Screener
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Data as of {formatDateTime(lastUpdated)}
          </p>
        </header>

        <form
          method="get"
          className="mb-6 grid grid-cols-2 gap-3 rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950 sm:grid-cols-4 lg:grid-cols-8"
        >
          <label className="col-span-2 flex flex-col gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-400 sm:col-span-2">
            Search
            <input
              type="text"
              name="q"
              defaultValue={q ?? ""}
              placeholder="Symbol or name"
              className="rounded border border-zinc-300 bg-white px-2 py-1.5 text-sm text-black dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
            />
          </label>

          <label className="flex flex-col gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Exchange
            <select
              name="exchange"
              defaultValue={exchange ?? ""}
              className="rounded border border-zinc-300 bg-white px-2 py-1.5 text-sm text-black dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
            >
              <option value="">All</option>
              {EXCHANGES.map((ex) => (
                <option key={ex} value={ex}>
                  {ex}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Sector
            <select
              name="sector"
              defaultValue={sector ?? ""}
              className="rounded border border-zinc-300 bg-white px-2 py-1.5 text-sm text-black dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
            >
              <option value="">All</option>
              {SECTORS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Min Price
            <input
              type="number"
              name="minPrice"
              defaultValue={params.minPrice ? first(params.minPrice) : ""}
              step="0.01"
              className="rounded border border-zinc-300 bg-white px-2 py-1.5 text-sm text-black dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
            />
          </label>

          <label className="flex flex-col gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Max Price
            <input
              type="number"
              name="maxPrice"
              defaultValue={params.maxPrice ? first(params.maxPrice) : ""}
              step="0.01"
              className="rounded border border-zinc-300 bg-white px-2 py-1.5 text-sm text-black dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
            />
          </label>

          <label className="flex flex-col gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Min Mkt Cap ($M)
            <input
              type="number"
              name="minMarketCap"
              defaultValue={params.minMarketCap ? first(params.minMarketCap) : ""}
              className="rounded border border-zinc-300 bg-white px-2 py-1.5 text-sm text-black dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
            />
          </label>

          <label className="flex flex-col gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Max Mkt Cap ($M)
            <input
              type="number"
              name="maxMarketCap"
              defaultValue={params.maxMarketCap ? first(params.maxMarketCap) : ""}
              className="rounded border border-zinc-300 bg-white px-2 py-1.5 text-sm text-black dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
            />
          </label>

          <div className="col-span-2 flex items-end gap-2 sm:col-span-4 lg:col-span-8">
            <button
              type="submit"
              className="rounded-full bg-foreground px-4 py-1.5 text-sm font-medium text-background transition-colors hover:bg-[#383838] dark:hover:bg-[#ccc]"
            >
              Apply Filters
            </button>
            <Link
              href="/"
              className="rounded-full border border-zinc-300 px-4 py-1.5 text-sm font-medium text-black transition-colors hover:bg-black/5 dark:border-zinc-700 dark:text-zinc-50 dark:hover:bg-white/10"
            >
              Reset
            </Link>
          </div>
        </form>

        <div className="overflow-x-auto rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-200 text-left text-xs uppercase tracking-wide text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                <th className="px-3 py-2">Symbol</th>
                <th className="px-3 py-2">Name</th>
                <th className="px-3 py-2">Sector</th>
                <th className="px-3 py-2 text-right">Price</th>
                <th className="px-3 py-2 text-right">Change</th>
                <th className="px-3 py-2 text-right">Mkt Cap</th>
                <th className="px-3 py-2 text-right">Volume</th>
                <th className="px-3 py-2 text-right">P/E</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((stock) => (
                <tr
                  key={stock.symbol}
                  className="border-b border-zinc-100 last:border-0 dark:border-zinc-900"
                >
                  <td className="px-3 py-2 font-medium text-black dark:text-zinc-50">
                    {stock.symbol}
                  </td>
                  <td className="max-w-[220px] truncate px-3 py-2 text-zinc-700 dark:text-zinc-300">
                    {stock.name}
                  </td>
                  <td className="px-3 py-2 text-zinc-500 dark:text-zinc-400">
                    {stock.sector ?? "—"}
                  </td>
                  <td className="px-3 py-2 text-right text-zinc-700 dark:text-zinc-300">
                    {formatPrice(stock.price)}
                  </td>
                  <td
                    className={`px-3 py-2 text-right ${
                      (stock.change_percent ?? 0) >= 0
                        ? "text-green-600 dark:text-green-400"
                        : "text-red-600 dark:text-red-400"
                    }`}
                  >
                    {formatPercent(stock.change_percent)}
                  </td>
                  <td className="px-3 py-2 text-right text-zinc-700 dark:text-zinc-300">
                    {formatCompactUsd(stock.market_cap)}
                  </td>
                  <td className="px-3 py-2 text-right text-zinc-700 dark:text-zinc-300">
                    {formatCompactNumber(stock.volume)}
                  </td>
                  <td className="px-3 py-2 text-right text-zinc-700 dark:text-zinc-300">
                    {stock.pe !== null ? stock.pe.toFixed(1) : "—"}
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="px-3 py-8 text-center text-zinc-500 dark:text-zinc-400"
                  >
                    No stocks match your filters yet. Try widening them, or run
                    ingestion if the database is still empty.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex items-center justify-between text-sm text-zinc-600 dark:text-zinc-400">
          <span>
            Showing {rows.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1}–
            {(page - 1) * PAGE_SIZE + rows.length} of {count}
          </span>
          <div className="flex gap-2">
            {page > 1 && (
              <Link
                href={pageHref(page - 1)}
                className="rounded border border-zinc-300 px-3 py-1 dark:border-zinc-700"
              >
                Previous
              </Link>
            )}
            {page < totalPages && (
              <Link
                href={pageHref(page + 1)}
                className="rounded border border-zinc-300 px-3 py-1 dark:border-zinc-700"
              >
                Next
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
