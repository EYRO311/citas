import type { DriveVideosResponse } from '@/types/driveVideoGallery';

export async function fetchDriveVideos(): Promise<DriveVideosResponse> {
  try {
    // Ruta sin la palabra "video": varios ad-blockers bloquean por patrón cualquier
    // URL que la contenga (falso positivo de reglas para anuncios en video).
    const res = await fetch('/api/drive-media');
    const data = await res.json();
    return { videos: data.videos || [], error: data.error };
  } catch (error) {
    return { videos: [], error: (error as Error).message };
  }
}
