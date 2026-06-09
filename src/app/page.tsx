"use client"

import { useEffect, useMemo, useState } from "react"
import { ArrowUpRight, Loader2, RefreshCw, ShieldAlert, Sparkles } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { formatCompactNumber, formatCurrency, formatPercent, formatRelativeAge, formatTimestamp } from "@/lib/format"

type Token = {
  address: string
  name: string
  symbol: string
  price: number | null
  marketCap: number | null
  liquidity: number | null
  priceChange24h: number | null
  recentListingTime: number | null
  lastTradeUnixTime: number | null
  source: "live" | "mock"
}

type ScanResponse = {
  tokens: Token[]
  usingMockData: boolean
  fetchedAt: string
  error?: string
}

const DEFAULT_FILTERS = {
  minMarketCap: 500,
  maxMarketCap: 1_000_000,
  targetAgeDays: 120,
  ageToleranceDays: 30,
}

export default function HomePage() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [data, setData] = useState<ScanResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshIndex, setRefreshIndex] = useState(0)

  const query = useMemo(() => {
    const params = new URLSearchParams({
      minMarketCap: String(filters.minMarketCap),
      maxMarketCap: String(filters.maxMarketCap),
      targetAgeDays: String(filters.targetAgeDays),
      ageToleranceDays: String(filters.ageToleranceDays),
    })

    return `/api/scan?${params.toString()}`
  }, [filters])

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)

      try {
        const response = await fetch(query, { cache: "no-store" })
        const json = (await response.json()) as ScanResponse | { error?: string }

        if (!response.ok) {
          throw new Error("error" in json ? json.error || "Failed to fetch tokens" : "Failed to fetch tokens")
        }

        if (!cancelled) {
          setData(json as ScanResponse)
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to fetch tokens")
          setData(null)
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [query, refreshIndex])

  return (
    <main className="min-h-screen bg-[#050816] text-white">
      <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-6 sm:px-6 lg:px-8">
        <section className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.14),transparent_32%),radial-gradient(circle_at_top_right,rgba(59,130,246,0.12),transparent_28%),linear-gradient(180deg,rgba(15,23,42,0.98),rgba(3,7,18,0.98))] p-6 shadow-2xl shadow-cyan-950/20 sm:p-8">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:40px_40px] opacity-20" />
          <div className="relative flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl space-y-4">
              <Badge className="border-cyan-400/20 bg-cyan-400/10 text-cyan-200">Solana scanner</Badge>
              <div className="space-y-3">
                <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">MemeDemon</h1>
                <p className="max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
                  A clean Birdeye-powered scanner for mid-cap Solana memes hovering around the four month mark. Filter fast, skim signal, and avoid sludge.
                </p>
              </div>
            </div>

            <Card className="w-full max-w-xl bg-black/20">
              <CardHeader>
                <CardTitle>Scanner controls</CardTitle>
                <CardDescription>Tune market cap and age windows, then refresh the feed.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Input
                    type="number"
                    value={filters.minMarketCap}
                    onChange={(event) => setFilters((current) => ({ ...current, minMarketCap: Number(event.target.value) || 0 }))}
                    placeholder="Min market cap"
                  />
                  <Input
                    type="number"
                    value={filters.maxMarketCap}
                    onChange={(event) => setFilters((current) => ({ ...current, maxMarketCap: Number(event.target.value) || 0 }))}
                    placeholder="Max market cap"
                  />
                  <Input
                    type="number"
                    value={filters.targetAgeDays}
                    onChange={(event) => setFilters((current) => ({ ...current, targetAgeDays: Number(event.target.value) || 0 }))}
                    placeholder="Target age in days"
                  />
                  <Input
                    type="number"
                    value={filters.ageToleranceDays}
                    onChange={(event) => setFilters((current) => ({ ...current, ageToleranceDays: Number(event.target.value) || 0 }))}
                    placeholder="Age tolerance"
                  />
                </div>
                <div className="mt-4 flex flex-wrap gap-3">
                  <Button onClick={() => setRefreshIndex((value) => value + 1)}>
                    <RefreshCw className="mr-2 h-4 w-4" /> Refresh scan
                  </Button>
                  <Button variant="secondary" onClick={() => setFilters(DEFAULT_FILTERS)}>
                    Reset filters
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        <section className="mt-6 grid gap-4 md:grid-cols-4">
          <MetricCard label="Target age" value={`${filters.targetAgeDays}d`} helper={`±${filters.ageToleranceDays}d window`} />
          <MetricCard label="Min market cap" value={formatCurrency(filters.minMarketCap)} helper="Lower bound" />
          <MetricCard label="Max market cap" value={formatCurrency(filters.maxMarketCap)} helper="Upper bound" />
          <MetricCard label="Tokens surfaced" value={loading ? "…" : String(data?.tokens.length ?? 0)} helper={data ? `Updated ${formatTimestamp(data.fetchedAt)}` : "Awaiting scan"} />
        </section>

        {data?.usingMockData ? (
          <Card className="mt-6 border-amber-500/20 bg-amber-500/10">
            <CardContent className="flex items-start gap-3 p-4">
              <ShieldAlert className="mt-0.5 h-5 w-5 text-amber-300" />
              <div>
                <p className="text-sm font-medium text-amber-100">Mock mode enabled</p>
                <p className="text-sm text-amber-200/80">Add a Birdeye API key to switch from the safe demo dataset to live token scans.</p>
              </div>
            </CardContent>
          </Card>
        ) : null}

        {loading ? (
          <Card className="mt-6">
            <CardContent className="flex min-h-72 flex-col items-center justify-center gap-3">
              <Loader2 className="h-8 w-8 animate-spin text-cyan-300" />
              <p className="text-sm text-slate-400">Scanning Birdeye for fresh mid-cap Solana memes…</p>
            </CardContent>
          </Card>
        ) : error ? (
          <Card className="mt-6 border-red-500/20 bg-red-500/10">
            <CardContent className="flex min-h-72 flex-col items-center justify-center gap-3 text-center">
              <p className="text-base font-medium text-red-100">Scanner failed</p>
              <p className="max-w-lg text-sm text-red-200/80">{error}</p>
              <Button variant="secondary" onClick={() => setRefreshIndex((value) => value + 1)}>Try again</Button>
            </CardContent>
          </Card>
        ) : data && data.tokens.length === 0 ? (
          <Card className="mt-6">
            <CardContent className="flex min-h-72 flex-col items-center justify-center gap-3 text-center">
              <Sparkles className="h-8 w-8 text-slate-400" />
              <p className="text-base font-medium text-white">No tokens matched</p>
              <p className="max-w-lg text-sm text-slate-400">Try loosening the market cap range or widening the age tolerance around the 4 month target.</p>
            </CardContent>
          </Card>
        ) : (
          <section className="mt-6 grid gap-4 lg:grid-cols-2">
            {data?.tokens.map((token) => {
              const positive = (token.priceChange24h ?? 0) >= 0

              return (
                <Card key={token.address} className="overflow-hidden">
                  <CardHeader className="flex flex-row items-start justify-between gap-4">
                    <div>
                      <CardTitle className="text-lg">{token.name}</CardTitle>
                      <CardDescription className="mt-1">${token.symbol} • {formatRelativeAge(token.recentListingTime)}</CardDescription>
                    </div>
                    <Badge className={positive ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-200" : "border-rose-400/20 bg-rose-400/10 text-rose-200"}>
                      {formatPercent(token.priceChange24h)}
                    </Badge>
                  </CardHeader>
                  <CardContent className="space-y-5">
                    <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                      <DataPoint label="Price" value={formatCurrency(token.price)} />
                      <DataPoint label="MCap" value={formatCurrency(token.marketCap)} />
                      <DataPoint label="Liquidity" value={formatCurrency(token.liquidity)} />
                      <DataPoint label="Updated" value={formatTimestamp(token.lastTradeUnixTime)} />
                    </div>
                    <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/8 bg-black/20 p-3 text-sm text-slate-300">
                      <div className="min-w-0">
                        <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Contract</p>
                        <p className="truncate font-mono text-xs text-slate-300">{token.address}</p>
                      </div>
                      <a
                        className="inline-flex shrink-0 items-center gap-1 text-cyan-300 transition-colors hover:text-cyan-200"
                        href={`https://birdeye.so/token/${token.address}?chain=solana`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        View <ArrowUpRight className="h-4 w-4" />
                      </a>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </section>
        )}
      </div>
    </main>
  )
}

function MetricCard({ label, value, helper }: { label: string; value: string; helper: string }) {
  return (
    <Card>
      <CardContent className="p-5">
        <p className="text-xs uppercase tracking-[0.18em] text-slate-500">{label}</p>
        <p className="mt-3 text-2xl font-semibold text-white">{value}</p>
        <p className="mt-1 text-sm text-slate-400">{helper}</p>
      </CardContent>
    </Card>
  )
}

function DataPoint({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-3">
      <p className="text-xs uppercase tracking-[0.18em] text-slate-500">{label}</p>
      <p className="mt-2 font-medium text-white">{value}</p>
    </div>
  )
}
