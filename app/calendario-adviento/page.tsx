import type { Metadata } from 'next';
import AdventPage from '@/modules/advent/components/AdventPage';

export const metadata: Metadata = {
  title: 'Calendario de Adviento para Adi 💌🎄',
  description: 'Veinticuatro sobres de invierno: una foto, una canción y algo de lo que siento por ti, hasta Nochebuena.',
};

export default function CalendarioAdviento() {
  return <AdventPage />;
}
