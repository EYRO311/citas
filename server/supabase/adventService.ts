import { SupabaseClient } from '@supabase/supabase-js';
import type { AdventDay, AdventDayPayload } from '@/types/advent';
import { normalizeUrl } from '@/modules/ideas/domain/links';
import { BUCKET, PREFIX } from './memoriesService';

// ==============================================================================
// Calendario de adviento (1 al 24 de diciembre): una imagen + un mensaje por día
// sobre lo que Emi siente por Adi. Se guarda como un unico JSON:
// propuesta/advent.json con el arreglo de días que ya tienen contenido. Las
// imagenes subidas van en propuesta/advent/<day>_<timestamp>.<ext>. Comparte el
// mismo bucket/prefijo que los recuerdos de la galeria.
// ==============================================================================

const ADVENT_PATH = `${PREFIX}/advent.json`;
const IMAGES_DIR = `${PREFIX}/advent`;

const EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

const cleanUrl = normalizeUrl;

export const isValidDay = (day: number): boolean => Number.isInteger(day) && day >= 1 && day <= 24;

async function readAdventDays(supabase: SupabaseClient): Promise<AdventDay[]> {
  const bucket = supabase.storage.from(BUCKET);
  const { data, error } = await bucket.download(ADVENT_PATH);
  if (error) return [];
  try {
    return JSON.parse(await data.text()) as AdventDay[];
  } catch {
    return [];
  }
}

async function writeAdventDays(supabase: SupabaseClient, days: AdventDay[]): Promise<void> {
  const bucket = supabase.storage.from(BUCKET);
  const { error } = await bucket.upload(ADVENT_PATH, JSON.stringify(days), {
    contentType: 'application/json',
    upsert: true,
  });
  if (error) throw error;
}

// Ruta dentro del bucket si la imagen la subimos nosotros; null si es un link externo
function ownedImagePath(supabase: SupabaseClient, url: string | undefined): string | null {
  if (!url) return null;
  const base = supabase.storage.from(BUCKET).getPublicUrl('').data.publicUrl;
  const path = url.startsWith(base) ? url.slice(base.length) : '';
  return path.startsWith(`${IMAGES_DIR}/`) ? path : null;
}

async function removeOwnedImage(supabase: SupabaseClient, url: string | undefined): Promise<void> {
  const path = ownedImagePath(supabase, url);
  if (!path) return;
  const { error } = await supabase.storage.from(BUCKET).remove([path]);
  if (error) console.warn('No se pudo borrar la imagen del día:', error);
}

async function resolveImage(
  supabase: SupabaseClient,
  day: number,
  payload: AdventDayPayload,
  previous: string | undefined
): Promise<string | undefined> {
  if (payload.imageUpload?.base64) {
    const mimeType = payload.imageUpload.mimeType || 'image/jpeg';
    const path = `${IMAGES_DIR}/${day}_${Date.now()}.${EXTENSIONS[mimeType] || 'jpg'}`;
    const buffer = Buffer.from(payload.imageUpload.base64.replace(/^data:image\/\w+;base64,/, ''), 'base64');
    const bucket = supabase.storage.from(BUCKET);
    const { error } = await bucket.upload(path, buffer, { contentType: mimeType, cacheControl: '31536000', upsert: false });
    if (error) throw error;
    return bucket.getPublicUrl(path).data.publicUrl;
  }
  if (payload.image !== undefined) return cleanUrl(payload.image) || undefined;
  return previous;
}

export async function listAdventDays(supabase: SupabaseClient): Promise<AdventDay[]> {
  const days = await readAdventDays(supabase);
  return [...days].sort((a, b) => a.day - b.day);
}

export async function upsertAdventDay(supabase: SupabaseClient, day: number, payload: AdventDayPayload): Promise<AdventDay> {
  const days = await readAdventDays(supabase);
  const index = days.findIndex((d) => d.day === day);
  const previous = index !== -1 ? days[index] : undefined;

  const image = await resolveImage(supabase, day, payload, previous?.image);
  const spotifyLink =
    payload.spotifyLink !== undefined ? cleanUrl(payload.spotifyLink) || undefined : previous?.spotifyLink;
  const next: AdventDay = {
    day,
    message: payload.message !== undefined ? payload.message.trim() : previous?.message || '',
    ...(image ? { image } : {}),
    ...(spotifyLink ? { spotifyLink } : {}),
    updatedAt: new Date().toISOString(),
  };

  if (index !== -1) days[index] = next;
  else days.push(next);

  try {
    await writeAdventDays(supabase, days);
  } catch (error) {
    if (image !== previous?.image) await removeOwnedImage(supabase, image);
    throw error;
  }
  if (image !== previous?.image) await removeOwnedImage(supabase, previous?.image);
  return next;
}

export async function deleteAdventDay(supabase: SupabaseClient, day: number): Promise<boolean> {
  const days = await readAdventDays(supabase);
  const removed = days.find((d) => d.day === day);
  if (!removed) return false;
  await writeAdventDays(supabase, days.filter((d) => d.day !== day));
  await removeOwnedImage(supabase, removed.image);
  return true;
}
