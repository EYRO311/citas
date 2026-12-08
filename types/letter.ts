export type LetterMode = 'letter' | 'poem' | 'medal' | 'mesario';

export interface LetterHistoryItem {
  /** Nombre del archivo en Supabase Storage; sirve como id de la versión. */
  name: string;
  createdAt: string;
  letter: LetterContent;
}

export interface LetterContent {
  mode?: LetterMode;
  poemTitle?: string;
  medalCaption?: string;
  peekSalutation: string;
  greeting: string;
  body: string;
  question: string;
  psLabel: string;
  psText: string;
  signIntro: string;
  signName: string;
}
