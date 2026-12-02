'use client';

import AdventCalendar from './AdventCalendar';
import SnowfallCanvas from './SnowfallCanvas';
import { Icon } from '@/shared/icons/Icon';
import { ADVENT_YEAR } from '../domain/unlock';
import './advent.css';

function FairyLightsGarland() {
  const bulbs = [
    { cx: 56, cy: 23, color: '#FDE68A', cls: 'advent-bulb' },
    { cx: 148, cy: 35, color: '#FDA4AF', cls: 'advent-bulb advent-bulb-b' },
    { cx: 248, cy: 36, color: '#FFF7DF', cls: 'advent-bulb advent-bulb-c' },
    { cx: 348, cy: 24, color: '#F5D07B', cls: 'advent-bulb' },
    { cx: 452, cy: 34, color: '#FDA4AF', cls: 'advent-bulb advent-bulb-b' },
    { cx: 560, cy: 39, color: '#FDE68A', cls: 'advent-bulb advent-bulb-c' },
    { cx: 668, cy: 34, color: '#FFF7DF', cls: 'advent-bulb' },
    { cx: 772, cy: 24, color: '#F5D07B', cls: 'advent-bulb advent-bulb-b' },
    { cx: 872, cy: 36, color: '#FDA4AF', cls: 'advent-bulb advent-bulb-c' },
    { cx: 972, cy: 35, color: '#FDE68A', cls: 'advent-bulb' },
    { cx: 1064, cy: 23, color: '#FFF7DF', cls: 'advent-bulb advent-bulb-b' },
  ];

  return (
    <div className="advent-garland" aria-hidden="true">
      <svg className="advent-garland-svg" viewBox="0 0 1120 54" preserveAspectRatio="none">
        <defs>
          <filter id="adventBulbGlowFilter" x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation="4.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <path
          d="M 0 10 Q 190 48, 370 20 T 750 22 T 1120 10"
          fill="none"
          stroke="rgba(245, 208, 123, 0.36)"
          strokeWidth="1.4"
        />
        {bulbs.map((b) => (
          <g key={b.cx} className={b.cls}>
            <line x1={b.cx} y1={b.cy - 6} x2={b.cx} y2={b.cy - 2} stroke="rgba(245, 208, 123, 0.5)" strokeWidth="1" />
            <circle cx={b.cx} cy={b.cy + 2} r="8" fill={b.color} opacity="0.22" />
            <circle cx={b.cx} cy={b.cy + 2} r="3.4" fill={b.color} filter="url(#adventBulbGlowFilter)" />
          </g>
        ))}
      </svg>
    </div>
  );
}

export default function AdventPage() {
  return (
    <div className="advent-theme advent-page-shell">
      <div className="advent-sky-backdrop" aria-hidden="true">
        <div className="advent-stars-layer" />
      </div>
      <SnowfallCanvas />
      <FairyLightsGarland />

      <main className="advent-main" id="advent-container">
        <nav className="advent-topbar" aria-label="Navegación">
          <a href="/" className="advent-back-link">
            <span aria-hidden="true">←</span>
            <span>Volver a nuestra invitación</span>
          </a>
          <span className="advent-monogram-pill" aria-hidden="true">
            <Icon name="heart" className="ui-icon-rose" />
            <span>A &amp; E · Dic {ADVENT_YEAR}</span>
          </span>
        </nav>

        <header className="advent-hero">
          <p className="advent-eyebrow">Para mi hermosa Adi</p>
          <h1 className="advent-title">Calendario de Adviento</h1>
          <div className="advent-ornament-divider" aria-hidden="true">
            <span className="advent-ornament-line" />
            <Icon name="sparkle" className="ui-icon-gold" />
            <Icon name="heart" className="ui-icon-rose" />
            <Icon name="sparkle" className="ui-icon-gold" />
            <span className="advent-ornament-line" />
          </div>
          <p className="advent-subtitle">
            Veinticuatro sobres de invierno: una foto, una canción y un pedacito de lo que siento por ti, abriendo uno
            cada día hasta llegar juntos a Nochebuena.
          </p>
        </header>

        <AdventCalendar />

        <footer className="advent-footer">
          <p className="advent-footer-quote">
            Cada día de diciembre tiene un poquito de lo mucho que te amo.
          </p>
          <span className="advent-footer-sign">Con todo mi amor, Emi</span>
        </footer>
      </main>
    </div>
  );
}
