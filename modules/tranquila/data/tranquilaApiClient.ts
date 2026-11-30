import type { TranquilaItem, TranquilaPayload } from '@/types/tranquila';

export interface TranquilaListResponse {
  connected: boolean;
  items: TranquilaItem[];
  message?: string;
  error?: string;
}

export async function fetchCloudTranquilaItems(): Promise<TranquilaListResponse> {
  try {
    const res = await fetch('/api/tranquila');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as TranquilaListResponse;
  } catch {
    return { connected: false, items: [] };
  }
}

export async function addCloudTranquilaItem(payload: TranquilaPayload): Promise<TranquilaItem | null> {
  try {
    const res = await fetch('/api/tranquila', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { item?: TranquilaItem };
    return data.item ?? null;
  } catch {
    return null;
  }
}

export async function updateCloudTranquilaItem(id: number, payload: TranquilaPayload): Promise<TranquilaItem | null> {
  try {
    const res = await fetch('/api/tranquila', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, ...payload }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { item?: TranquilaItem };
    return data.item ?? null;
  } catch {
    return null;
  }
}

export async function deleteCloudTranquilaItem(id: number): Promise<boolean> {
  try {
    const res = await fetch(`/api/tranquila?id=${id}`, { method: 'DELETE' });
    return res.ok;
  } catch {
    return false;
  }
}
