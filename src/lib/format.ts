export function formatCompactNumber(value: number | null) {
  if (value === null || Number.isNaN(value)) return "—"

  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: value < 1 ? 4 : 2,
  }).format(value)
}

export function formatCurrency(value: number | null) {
  if (value === null || Number.isNaN(value)) return "—"

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: value < 1 ? 4 : 2,
    maximumFractionDigits: value < 1 ? 6 : 2,
  }).format(value)
}

export function formatPercent(value: number | null) {
  if (value === null || Number.isNaN(value)) return "—"
  const prefix = value > 0 ? "+" : ""
  return `${prefix}${value.toFixed(2)}%`
}

export function formatRelativeAge(unixTime: number | null) {
  if (!unixTime) return "Unknown"
  const ageDays = Math.round((Date.now() / 1000 - unixTime) / 86400)
  return `${ageDays}d old`
}

export function formatTimestamp(isoOrDate: string | number | null) {
  if (!isoOrDate) return "—"
  const date = typeof isoOrDate === "number" ? new Date(isoOrDate * 1000) : new Date(isoOrDate)
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date)
}
