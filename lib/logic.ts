export type Need = { place: string; demand: number; urgency: number; vulnerability: number; waitedHours: number };
export function equityScore(n: Need): number { return Math.min(100, n.urgency * n.vulnerability * n.demand * (1 + n.waitedHours / 24) / 120); }
export function roadTrust(weather: number, floodProximity: number, incidents: number, confirmations: number): number {
  return Math.max(0, Math.min(100, Math.round(100 - weather * 0.35 - floodProximity * 0.4 - incidents * 12 + confirmations * 4)));
}
export function chooseSafeRoute(routes: { name: string; minutes: number; trust: number }[]) {
  return [...routes].sort((a, b) => (b.trust * 0.72 - b.minutes * 0.28) - (a.trust * 0.72 - a.minutes * 0.28))[0];
}
export function allocate(stock: number, needs: Need[]) {
  let remaining = stock;
  return [...needs].sort((a, b) => equityScore(b) - equityScore(a)).map((n) => {
    const amount = Math.min(remaining, n.demand); remaining -= amount; return { place: n.place, amount };
  });
}
