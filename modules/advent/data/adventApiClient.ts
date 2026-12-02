import type { AdventDay, AdventDayPayload, AdventListResponse } from '@/types/advent';

export async function fetchAdventDays(): Promise<AdventListResponse> {
  try {
    const res = await fetch('/api/advent');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as AdventListResponse;
  } catch {
    return { connected: false, days: [] };
  }
}

export async function saveAdventDay(day: number, payload: AdventDayPayload): Promise<AdventDay | null> {
  try {
    const res = await fetch('/api/advent', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ day, ...payload }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { day?: AdventDay };
    return data.day ?? null;
  } catch {
    return null;
  }
}

export async function clearAdventDay(day: number): Promise<boolean> {
  try {
    const res = await fetch(`/api/advent?day=${day}`, { method: 'DELETE' });
    return res.ok;
  } catch {
    return false;
  }
}
