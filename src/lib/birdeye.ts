const BIRDEYE_BASE_URL = "https://public-api.birdeye.so"

export type MemeDemonToken = {
  address: string
  name: string
  symbol: string
  price: number | null
  marketCap: number | null
  liquidity: number | null
  priceChange24h: number | null
  recentListingTime: number | null
  lastTradeUnixTime: number | null
  logoURI?: string | null
  source: "live" | "mock"
}

export type ScannerFilters = {
  minMarketCap: number
  maxMarketCap: number
  targetAgeDays: number
  ageToleranceDays: number
}

const MOCK_TOKENS: MemeDemonToken[] = [
  {
    address: "mock-bonk-revival",
    name: "Bonk Revival",
    symbol: "BRVL",
    price: 0.000421,
    marketCap: 812340,
    liquidity: 154220,
    priceChange24h: 7.82,
    recentListingTime: Math.floor(Date.now() / 1000) - 118 * 24 * 60 * 60,
    lastTradeUnixTime: Math.floor(Date.now() / 1000) - 90,
    source: "mock",
  },
  {
    address: "mock-neon-kid",
    name: "Neon Kid",
    symbol: "NKID",
    price: 0.00312,
    marketCap: 523100,
    liquidity: 201440,
    priceChange24h: -3.14,
    recentListingTime: Math.floor(Date.now() / 1000) - 126 * 24 * 60 * 60,
    lastTradeUnixTime: Math.floor(Date.now() / 1000) - 240,
    source: "mock",
  },
  {
    address: "mock-demon-dust",
    name: "Demon Dust",
    symbol: "DUST",
    price: 0.0189,
    marketCap: 990120,
    liquidity: 324890,
    priceChange24h: 14.3,
    recentListingTime: Math.floor(Date.now() / 1000) - 111 * 24 * 60 * 60,
    lastTradeUnixTime: Math.floor(Date.now() / 1000) - 30,
    source: "mock",
  },
]

function ageWindow(filters: ScannerFilters) {
  const now = Math.floor(Date.now() / 1000)
  const target = filters.targetAgeDays * 24 * 60 * 60
  const tolerance = filters.ageToleranceDays * 24 * 60 * 60

  return {
    minListingTime: now - (target + tolerance),
    maxListingTime: now - Math.max(target - tolerance, 0),
  }
}

function normalizeToken(token: Record<string, unknown>): MemeDemonToken | null {
  const address = typeof token.address === "string" ? token.address : typeof token.mintAddress === "string" ? token.mintAddress : null
  if (!address) return null

  return {
    address,
    name: typeof token.name === "string" ? token.name : "Unknown token",
    symbol: typeof token.symbol === "string" ? token.symbol : "UNKNOWN",
    price: typeof token.price === "number" ? token.price : null,
    marketCap: typeof token.marketCap === "number" ? token.marketCap : typeof token.mc === "number" ? token.mc : null,
    liquidity: typeof token.liquidity === "number" ? token.liquidity : null,
    priceChange24h:
      typeof token.priceChange24hPercent === "number"
        ? token.priceChange24hPercent
        : typeof token.priceChange24h === "number"
          ? token.priceChange24h
          : null,
    recentListingTime: typeof token.recentListingTime === "number" ? token.recentListingTime : null,
    lastTradeUnixTime: typeof token.lastTradeUnixTime === "number" ? token.lastTradeUnixTime : null,
    logoURI: typeof token.logoURI === "string" ? token.logoURI : null,
    source: "live",
  }
}

async function fetchBirdeyeTokenList(filters: ScannerFilters): Promise<MemeDemonToken[]> {
  const apiKey = process.env.BIRDEYE_API_KEY
  if (!apiKey) {
    return MOCK_TOKENS.filter((token) => matchesFilters(token, filters))
  }

  const { minListingTime, maxListingTime } = ageWindow(filters)
  const url = new URL(`${BIRDEYE_BASE_URL}/defi/v3/token/list`)
  url.searchParams.set("sort_by", "market_cap")
  url.searchParams.set("sort_type", "desc")
  url.searchParams.set("min_market_cap", String(filters.minMarketCap))
  url.searchParams.set("max_market_cap", String(filters.maxMarketCap))
  url.searchParams.set("min_recent_listing_time", String(minListingTime))
  url.searchParams.set("max_recent_listing_time", String(maxListingTime))
  url.searchParams.set("min_liquidity", "10000")

  const response = await fetch(url.toString(), {
    headers: {
      accept: "application/json",
      "x-chain": "solana",
      "X-API-KEY": apiKey,
    },
    next: { revalidate: 120 },
  })

  if (!response.ok) {
    throw new Error(`Birdeye request failed with ${response.status}`)
  }

  const json = (await response.json()) as {
    success?: boolean
    data?: { items?: Record<string, unknown>[] } | Record<string, unknown>[]
  }

  const rawItems = Array.isArray(json.data)
    ? json.data
    : Array.isArray(json.data?.items)
      ? json.data.items
      : []

  return rawItems.map(normalizeToken).filter((token): token is MemeDemonToken => Boolean(token)).filter((token) => matchesFilters(token, filters))
}

export function matchesFilters(token: MemeDemonToken, filters: ScannerFilters) {
  const marketCap = token.marketCap ?? 0
  if (marketCap < filters.minMarketCap || marketCap > filters.maxMarketCap) return false

  if (!token.recentListingTime) return false
  const ageDays = Math.round((Date.now() / 1000 - token.recentListingTime) / 86400)
  return Math.abs(ageDays - filters.targetAgeDays) <= filters.ageToleranceDays
}

export async function getScannerTokens(filters: ScannerFilters) {
  const tokens = await fetchBirdeyeTokenList(filters)

  return {
    tokens: tokens.slice(0, 50),
    usingMockData: !process.env.BIRDEYE_API_KEY,
    fetchedAt: new Date().toISOString(),
  }
}
