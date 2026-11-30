import { SupabaseClient } from '@supabase/supabase-js';
import type { TranquilaItem, TranquilaPayload } from '@/types/tranquila';
import { normalizeUrl } from '@/modules/ideas/domain/links';
import { BUCKET, PREFIX } from './memoriesService';

// ==============================================================================
// "Tu tranquila": frases calmantes, música/audio y fotos o videos que la
// relajen. Se guarda como un unico JSON: propuesta/tranquila.json con el
// arreglo completo. Comparte el mismo bucket/prefijo que los recuerdos de la
// galeria.
// ==============================================================================

const TRANQUILA_PATH = `${PREFIX}/tranquila.json`;

const cleanUrl = normalizeUrl;

async function readTranquilaItems(supabase: SupabaseClient): Promise<TranquilaItem[]> {
  const bucket = supabase.storage.from(BUCKET);
  const { data, error } = await bucket.download(TRANQUILA_PATH);
  if (error) return [];
  try {
    return JSON.parse(await data.text()) as TranquilaItem[];
  } catch {
    return [];
  }
}

async function writeTranquilaItems(supabase: SupabaseClient, items: TranquilaItem[]): Promise<void> {
  const bucket = supabase.storage.from(BUCKET);
  const { error } = await bucket.upload(TRANQUILA_PATH, JSON.stringify(items), {
    contentType: 'application/json',
    upsert: true,
  });
  if (error) throw error;
}

export async function listTranquilaItems(supabase: SupabaseClient): Promise<TranquilaItem[]> {
  const items = await readTranquilaItems(supabase);
  return [...items].sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || '') || b.id - a.id);
}

export async function addTranquilaItem(supabase: SupabaseClient, payload: TranquilaPayload): Promise<TranquilaItem> {
  const items = await readTranquilaItems(supabase);
  const newItem: TranquilaItem = {
    id: Date.now(),
    type: payload.type === 'audio' || payload.type === 'photo' ? payload.type : 'phrase',
    text: (payload.text || '').trim(),
    link: cleanUrl(payload.link),
    createdAt: new Date().toISOString(),
  };
  items.unshift(newItem);
  await writeTranquilaItems(supabase, items);
  return newItem;
}

export async function updateTranquilaItem(
  supabase: SupabaseClient,
  id: number,
  payload: TranquilaPayload
): Promise<TranquilaItem | null> {
  const items = await readTranquilaItems(supabase);
  const index = items.findIndex((i) => i.id === id);
  if (index === -1) return null;

  const previous = items[index];
  const next: TranquilaItem = {
    ...previous,
    type: payload.type !== undefined ? payload.type : previous.type,
    text: payload.text !== undefined ? payload.text.trim() : previous.text,
    link: payload.link !== undefined ? cleanUrl(payload.link) : previous.link,
  };
  items[index] = next;
  await writeTranquilaItems(supabase, items);
  return next;
}

export async function deleteTranquilaItem(supabase: SupabaseClient, id: number): Promise<boolean> {
  const items = await readTranquilaItems(supabase);
  if (!items.some((i) => i.id === id)) return false;
  await writeTranquilaItems(supabase, items.filter((i) => i.id !== id));
  return true;
}
