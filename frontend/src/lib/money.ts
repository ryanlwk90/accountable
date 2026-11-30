const usd = new Intl.NumberFormat("en-US");

export function money(value: number): string {
  return `$${usd.format(value)}`;
}

/** Shortened with the currency, for chart axes: $40k, $1.2M. */
export function shortMoney(value: number): string {
  if (value >= 1_000_000) return `$${+(value / 1_000_000).toFixed(2)}M`;
  if (value >= 1000) return `$${+(value / 1000).toFixed(1)}k`;
  return `$${value}`;
}
