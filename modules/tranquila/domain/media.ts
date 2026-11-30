import { isSafeUrl } from '@/modules/ideas/domain/links';

export function isAudioFileUrl(url: string | undefined): boolean {
  return isSafeUrl(url) && /\.(mp3|wav|ogg|m4a|aac)([?#]|$)/i.test(url as string);
}

export function isVideoFileUrl(url: string | undefined): boolean {
  return isSafeUrl(url) && /\.(mp4|webm|mov|m4v)([?#]|$)/i.test(url as string);
}

export function isImageFileUrl(url: string | undefined): boolean {
  return isSafeUrl(url) && /\.(jpe?g|png|webp|gif|avif)([?#]|$)/i.test(url as string);
}

function getYouTubeId(url: string): string | null {
  try {
    const { hostname, pathname, searchParams } = new URL(url);
    const host = hostname.replace(/^www\./, '');
    if (host === 'youtu.be') return pathname.slice(1) || null;
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com') {
      if (pathname === '/watch') return searchParams.get('v');
      if (pathname.startsWith('/embed/')) return pathname.split('/')[2] || null;
    }
    return null;
  } catch {
    return null;
  }
}

export function getYouTubeEmbedUrl(url: string | undefined): string | null {
  if (!isSafeUrl(url)) return null;
  const id = getYouTubeId(url as string);
  return id ? `https://www.youtube.com/embed/${id}` : null;
}

function getSpotifyEmbedUrl(url: string): string | null {
  try {
    const { hostname, pathname } = new URL(url);
    if (!/(^|\.)spotify\.com$/.test(hostname)) return null;
    return `https://open.spotify.com/embed${pathname}`;
  } catch {
    return null;
  }
}

export function getSpotifyEmbed(url: string | undefined): string | null {
  if (!isSafeUrl(url)) return null;
  return getSpotifyEmbedUrl(url as string);
}
