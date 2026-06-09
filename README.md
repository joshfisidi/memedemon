# MemeDemon

MemeDemon is a clean, minimal Solana meme coin scanner built with Next.js, Tailwind CSS, and lightweight shadcn-style local components.

## What it does

- pulls token data from Birdeye
- focuses on coins around 4 months old
- filters for market cap between 500 and 1,000,000 by default
- shows price, liquidity, 24h move, listing age, and last update timing
- falls back to clearly labeled mock data when no API key is present

## Stack

- Next.js 16
- TypeScript
- Tailwind CSS
- Vercel-ready app router project

## Birdeye assumptions

Birdeye appears to expose the best fit through `GET /defi/v3/token/list`, which supports:
- min/max market cap
- min/max recent listing time
- liquidity bounds
- sorting

This app uses that endpoint server-side and then applies a final local filter pass for the target age window.

## Local setup

```bash
pnpm install
cp .env.example .env.local
# add BIRDEYE_API_KEY
pnpm dev
```

Open `http://localhost:3000`.

## Deploy

```bash
pnpm build
npx vercel --prod
```

## Env

- `BIRDEYE_API_KEY`: required for live Birdeye data

## Notes

- without a Birdeye key, the UI stays usable in mock mode for design and flow validation
- if Birdeye response fields shift, update `src/lib/birdeye.ts`
