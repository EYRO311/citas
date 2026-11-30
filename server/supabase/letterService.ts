import { SupabaseClient } from '@supabase/supabase-js';
import type { LetterContent, LetterHistoryItem } from '@/types/letter';
import { BUCKET, PREFIX } from './memoriesService';

// ==============================================================================
// Carta para Adi (texto del sobre) en Supabase Storage.
// Se guarda como un unico JSON: propuesta/letter.json.
// Comparte el mismo bucket/prefijo que los recuerdos de la galeria.
// ==============================================================================

const LETTER_PATH = `${PREFIX}/letter.json`;
const LETTER_HISTORY_PREFIX = `${PREFIX}/letters-history`;

export async function readLetter(supabase: SupabaseClient): Promise<LetterContent | null> {
  const bucket = supabase.storage.from(BUCKET);
  const { data, error } = await bucket.download(LETTER_PATH);
  if (error) return null;
  try {
    return JSON.parse(await data.text()) as LetterContent;
  } catch {
    return null;
  }
}

export async function writeLetter(supabase: SupabaseClient, letter: LetterContent): Promise<void> {
  const bucket = supabase.storage.from(BUCKET);
  const { error } = await bucket.upload(LETTER_PATH, JSON.stringify(letter), {
    contentType: 'application/json',
    upsert: true,
  });
  if (error) throw error;

  await archiveLetter(supabase, letter);
}

// Respaldo silencioso: una copia con fecha de cada carta guardada, por si luego se
// quiere recuperar una versión anterior. No afecta el guardado si falla.
async function archiveLetter(supabase: SupabaseClient, letter: LetterContent): Promise<void> {
  try {
    const bucket = supabase.storage.from(BUCKET);
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    await bucket.upload(`${LETTER_HISTORY_PREFIX}/${stamp}.json`, JSON.stringify(letter), {
      contentType: 'application/json',
      upsert: false,
    });
  } catch (error) {
    console.error('No se pudo archivar la copia de la carta:', error);
  }
}

export async function deleteLetter(supabase: SupabaseClient): Promise<void> {
  const bucket = supabase.storage.from(BUCKET);
  await bucket.remove([LETTER_PATH]);
}

// Últimas versiones guardadas de la carta, más reciente primero.
export async function listLetterHistory(supabase: SupabaseClient, limit = 30): Promise<LetterHistoryItem[]> {
  const bucket = supabase.storage.from(BUCKET);
  const { data: files, error } = await bucket.list(LETTER_HISTORY_PREFIX, {
    limit,
    sortBy: { column: 'created_at', order: 'desc' },
  });
  if (error || !files) return [];

  const items = await Promise.all(
    files.map(async (file): Promise<LetterHistoryItem | null> => {
      const { data, error: downloadError } = await bucket.download(`${LETTER_HISTORY_PREFIX}/${file.name}`);
      if (downloadError) return null;
      try {
        const letter = JSON.parse(await data.text()) as LetterContent;
        return { name: file.name, createdAt: file.created_at || file.name, letter };
      } catch {
        return null;
      }
    })
  );

  return items.filter((item): item is LetterHistoryItem => item !== null);
}
