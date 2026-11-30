import type { TranquilaItem, TranquilaPayload } from '@/types/tranquila';
import { normalizeUrl } from '@/modules/ideas/domain/links';

const STORAGE_KEY = 'propuesta_tranquila';

export function getTranquilaItems(): TranquilaItem[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved) as TranquilaItem[];
  } catch {
    // ignore parse/storage errors, fall back to empty list
  }
  return [];
}

// Escribe en localStorage sin avisar a la UI; se usa para mantener el cache
// de respaldo al dia cuando los datos reales vienen de Supabase.
export function cacheTranquilaItems(items: TranquilaItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // storage unavailable (private mode, quota, etc.) — silently ignore
  }
}

export function saveTranquilaItems(items: TranquilaItem[]): void {
  cacheTranquilaItems(items);
  try {
    window.dispatchEvent(new CustomEvent('tranquila_updated', { detail: items }));
  } catch {
    // ignore
  }
}

export function addTranquilaItem(payload: TranquilaPayload): TranquilaItem {
  const items = getTranquilaItems();
  const newItem: TranquilaItem = {
    id: Date.now(),
    type: payload.type === 'audio' || payload.type === 'photo' ? payload.type : 'phrase',
    text: (payload.text || '').trim(),
    link: normalizeUrl(payload.link),
    createdAt: new Date().toISOString(),
  };
  items.unshift(newItem);
  saveTranquilaItems(items);
  return newItem;
}

export function updateTranquilaItem(id: number, payload: TranquilaPayload): TranquilaItem | null {
  const items = getTranquilaItems();
  const index = items.findIndex((i) => i.id === id);
  if (index === -1) return null;
  items[index] = {
    ...items[index],
    type: payload.type !== undefined ? payload.type : items[index].type,
    text: payload.text !== undefined ? payload.text.trim() : items[index].text,
    link: payload.link !== undefined ? normalizeUrl(payload.link) : items[index].link,
  };
  saveTranquilaItems(items);
  return items[index];
}

export function deleteTranquilaItem(id: number): void {
  saveTranquilaItems(getTranquilaItems().filter((i) => i.id !== id));
}
