export function formatUsdFromCents(cents: number): string {
  const n = Math.round(Number(cents));
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(n / 100);
}
