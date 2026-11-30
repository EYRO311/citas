import type { TranquilaItem, TranquilaPayload } from '@/types/tranquila';
import { addCloudTranquilaItem, deleteCloudTranquilaItem, fetchCloudTranquilaItems, updateCloudTranquilaItem } from './tranquilaApiClient';
import {
  addTranquilaItem as addLocalTranquilaItem,
  cacheTranquilaItems,
  deleteTranquilaItem as deleteLocalTranquilaItem,
  getTranquilaItems as getLocalTranquilaItems,
  updateTranquilaItem as updateLocalTranquilaItem,
} from './tranquilaRepository';

export interface LoadTranquilaResult {
  items: TranquilaItem[];
  connected: boolean;
}

// Supabase es la fuente de verdad cuando esta conectado; si no, usamos el
// respaldo local (mismo comportamiento que el resto del sitio sin nube).
export async function loadTranquilaItems(): Promise<LoadTranquilaResult> {
  const cloud = await fetchCloudTranquilaItems();
  if (cloud.connected) {
    cacheTranquilaItems(cloud.items);
    return { items: cloud.items, connected: true };
  }
  return { items: getLocalTranquilaItems(), connected: false };
}

export async function createTranquilaItem(payload: TranquilaPayload): Promise<TranquilaItem> {
  const created = await addCloudTranquilaItem(payload);
  if (created) return created;
  return addLocalTranquilaItem(payload);
}

export async function editTranquilaItem(id: number, payload: TranquilaPayload): Promise<TranquilaItem | null> {
  const updated = await updateCloudTranquilaItem(id, payload);
  if (updated) return updated;
  return updateLocalTranquilaItem(id, payload);
}

export async function removeTranquilaItem(id: number): Promise<void> {
  const ok = await deleteCloudTranquilaItem(id);
  if (!ok) deleteLocalTranquilaItem(id);
}
