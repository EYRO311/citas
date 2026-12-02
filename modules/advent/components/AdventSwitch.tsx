import { Icon } from '@/shared/icons/Icon';

// Botón redondo (solo ícono) para ir al calendario de adviento, al lado del botón de modo libro.
export default function AdventSwitch() {
  return (
    <a href="/calendario-adviento" className="advent-switch" aria-label="Calendario de Adviento" title="Calendario de Adviento">
      <Icon name="calendar" />
    </a>
  );
}
