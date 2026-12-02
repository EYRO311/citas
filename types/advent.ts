export interface AdventDay {
  /** Día del calendario, 1 a 24. */
  day: number;
  /** Lo que Emi siente por Adi ese día. */
  message: string;
  /** URL de la imagen del día (subida a Supabase o pegada como link). */
  image?: string;
  /** Link de una canción de Spotify para ese día. */
  spotifyLink?: string;
  updatedAt?: string;
}

export interface AdventImageUpload {
  base64: string;
  mimeType?: string;
}

export interface AdventDayPayload {
  /** '' borra el mensaje. */
  message?: string;
  /** URL de imagen; '' la quita. Se ignora si llega `imageUpload`. */
  image?: string;
  /** Imagen nueva elegida desde el dispositivo. */
  imageUpload?: AdventImageUpload;
  /** Link de Spotify; '' lo quita. */
  spotifyLink?: string;
}

export interface AdventListResponse {
  connected: boolean;
  days: AdventDay[];
  message?: string;
  error?: string;
}
