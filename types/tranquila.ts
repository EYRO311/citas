export type TranquilaItemType = 'phrase' | 'audio' | 'photo';

export interface TranquilaItem {
  id: number;
  type: TranquilaItemType;
  /** Texto de la frase (type 'phrase') o título/descripción (type 'audio' | 'photo'). */
  text: string;
  /** Link a la canción/audio o a la foto/video (type 'audio' | 'photo'). */
  link?: string;
  createdAt?: string;
}

export interface TranquilaPayload {
  type?: TranquilaItemType;
  text?: string;
  link?: string;
}
