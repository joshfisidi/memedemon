import { NextRequest, NextResponse } from "next/server"
import { getScannerTokens } from "@/lib/birdeye"

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const minMarketCap = Number(searchParams.get("minMarketCap") ?? 500)
  const maxMarketCap = Number(searchParams.get("maxMarketCap") ?? 1000000)
  const targetAgeDays = Number(searchParams.get("targetAgeDays") ?? 120)
  const ageToleranceDays = Number(searchParams.get("ageToleranceDays") ?? 30)

  try {
    const data = await getScannerTokens({
      minMarketCap,
      maxMarketCap,
      targetAgeDays,
      ageToleranceDays,
    })

    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Failed to load scanner data",
      },
      { status: 500 },
    )
  }
}
