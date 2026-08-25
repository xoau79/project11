import type { Metadata } from "next";
import { getIngestionStats } from "@/lib/stocks";
import { formatCompactNumber, formatDateTime, isStale } from "@/lib/format";

export const metadata: Metadata = {
  title: "Progress · Stock Screener",
};

export const dynamic = "force-dynamic";

type Status = "done" | "in-progress" | "planned";

interface RoadmapItem {
  label: string;
  status: Status;
}

interface RoadmapGroup {
  title: string;
  items: RoadmapItem[];
}

const ROADMAP: RoadmapGroup[] = [
  {
    title: "Data Pipeline",
    items: [
      { label: "FMP → Supabase ingestion (lib/ingest.ts)", status: "done" },
      { label: "Secret-gated ingest API (POST /api/ingest)", status: "done" },
      { label: "Scheduled/automated ingestion (cron)", status: "planned" },
      { label: "Ingestion run history / audit log", status: "planned" },
    ],
  },
  {
    title: "Screener UI",
    items: [
      { label: "Server-rendered stock table", status: "done" },
      {
        label: "Filters (search, exchange, sector, price, market cap, volume)",
        status: "done",
      },
      { label: "Pagination", status: "done" },
      { label: "Sortable columns", status: "planned" },
      { label: "Saved filter presets", status: "planned" },
    ],
  },
  {
    title: "Ops & Reliability",
    items: [
      { label: "Ingestion status page (this page)", status: "in-progress" },
      { label: "Automated tests", status: "planned" },
      { label: "CI pipeline", status: "planned" },
      { label: "Error monitoring / alerting on stale data", status: "planned" },
    ],
  },
  {
    title: "Future",
    items: [
      { label: "User accounts / auth", status: "planned" },
      { label: "Watchlists", status: "planned" },
      { label: "Price/volume alerts", status: "planned" },
    ],
  },
];

const STATUS_DOT: Record<Status, string> = {
  done: "bg-green-500",
  "in-progress": "bg-amber-500",
  planned: "bg-zinc-300 dark:bg-zinc-700",
};

const STATUS_LABEL: Record<Status, string> = {
  done: "Done",
  "in-progress": "In progress",
  planned: "Planned",
};

export default async function ProgressPage() {
  const stats = await getIngestionStats();
  const stale = isStale(stats.lastUpdated);

  return (
    <div className="min-h-full bg-zinc-50 px-4 py-8 dark:bg-black sm:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-6">
          <h1 className="text-2xl font-semibold text-black dark:text-zinc-50">
            Progress
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Ingestion status and build roadmap
          </p>
        </header>

        <section className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
            <div className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              Total Stocks
            </div>
            <div className="mt-1 text-2xl font-semibold text-black dark:text-zinc-50">
              {formatCompactNumber(stats.totalStocks)}
            </div>
          </div>

          {stats.byExchange.map(({ exchange, count }) => (
            <div
              key={exchange}
              className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950"
            >
              <div className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                {exchange}
              </div>
              <div className="mt-1 text-2xl font-semibold text-black dark:text-zinc-50">
                {formatCompactNumber(count)}
              </div>
            </div>
          ))}

          <div className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
            <div className="flex items-center justify-between">
              <div className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                Last Updated
              </div>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                  stale
                    ? "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400"
                    : "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400"
                }`}
              >
                {stale ? "Stale" : "Fresh"}
              </span>
            </div>
            <div className="mt-1 text-sm font-semibold text-black dark:text-zinc-50">
              {formatDateTime(stats.lastUpdated)}
            </div>
          </div>

          <div className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
            <div className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              Oldest Quote
            </div>
            <div className="mt-1 text-sm font-semibold text-black dark:text-zinc-50">
              {formatDateTime(stats.oldestUpdated)}
            </div>
          </div>
        </section>

        <section className="rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
          {ROADMAP.map((group) => (
            <div key={group.title}>
              <h2 className="px-4 pt-4 text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                {group.title}
              </h2>
              <ul className="mt-2">
                {group.items.map((item) => (
                  <li
                    key={item.label}
                    className="flex items-center justify-between gap-4 border-b border-zinc-100 px-4 py-2 text-sm last:border-0 dark:border-zinc-900"
                  >
                    <span className="flex items-center gap-2 text-zinc-700 dark:text-zinc-300">
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full ${STATUS_DOT[item.status]}`}
                      />
                      {item.label}
                    </span>
                    <span className="shrink-0 text-xs text-zinc-500 dark:text-zinc-400">
                      {STATUS_LABEL[item.status]}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
