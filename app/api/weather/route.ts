import { NextResponse } from 'next/server';
import { weatherSnapshot } from '@/lib/weather/snapshot';

export const dynamic = 'force-dynamic';
export async function GET() {
  try {
    const response = await fetch('https://api.open-meteo.com/v1/forecast?latitude=17.2473,17.9784,17.3850&longitude=80.1514,79.5941,78.4867&current=temperature_2m,precipitation,wind_speed_10m,surface_pressure&hourly=precipitation_probability&forecast_days=1', { signal: AbortSignal.timeout(4500), next: { revalidate: 600 } });
    if (!response.ok) throw new Error(`weather status ${response.status}`);
    const data = await response.json();
    const first = Array.isArray(data) ? data[0] : data;
    const current = first?.current ?? {};
    const hourlyTimes: string[] = first?.hourly?.time ?? [];
    const probabilities: number[] = first?.hourly?.precipitation_probability ?? [];
    const nextHour = hourlyTimes.findIndex((time) => time >= String(current.time ?? ''));
    const probability = probabilities[Math.max(0, nextHour)] ?? 0;
    return NextResponse.json({ source: 'Open-Meteo live', observedAt: new Date().toISOString(), district: 'Khammam', windKmh: current.wind_speed_10m ?? 0, precipitationMm: current.precipitation ?? 0, pressureHpa: current.surface_pressure ?? 0, temperatureC: current.temperature_2m ?? 0, rainProbability: probability, hazard: probability > 70 ? 'flood watch' : probability > 45 ? 'heavy rain' : 'monitoring' });
  } catch {
    return NextResponse.json({ ...weatherSnapshot, fallback: true }, { headers: { 'Cache-Control': 'no-store' } });
  }
}
