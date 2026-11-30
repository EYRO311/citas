import type { Metadata } from 'next';
import TranquilaPage from '@/modules/tranquila/components/TranquilaPage';

export const metadata: Metadata = {
  title: 'Tu Tranquila 💌',
  description: 'Frases, música y fotos para cuando necesites un momento de calma.',
};

export default function TuTranquila() {
  return <TranquilaPage />;
}
