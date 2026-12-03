'use client';

import { useState } from 'react';
import AdventCalendar from './AdventCalendar';
import SnowfallCanvas from './SnowfallCanvas';
import { Icon } from '@/shared/icons/Icon';
import { ADVENT_YEAR } from '../domain/unlock';
import './advent.css';

type LightsMode = 'twinkle' | 'wave' | 'steady';

const LIGHTS_MODES: { id: LightsMode; label: string }[] = [
  { id: 'twinkle', label: 'Destello' },
  { id: 'wave', label: 'Onda' },
  { id: 'steady', label: 'Suave' },
];

const BULB_PALETTE = [
  { fill: '#FFE082', glow: 'rgba(255, 224, 130, 0.95)', core: '#FFFBEB' },
  { fill: '#FF5C8A', glow: 'rgba(255, 92, 138, 0.92)', core: '#FFF0F5' },
  { fill: '#7DD3FC', glow: 'rgba(125, 211, 252, 0.95)', core: '#F0F9FF' },
  { fill: '#6EE7B7', glow: 'rgba(110, 231, 183, 0.9)', core: '#ECFDF5' },
  { fill: '#FDE68A', glow: 'rgba(253, 230, 138, 0.95)', core: '#FFFDF5' },
  { fill: '#F472B6', glow: 'rgba(244, 114, 182, 0.92)', core: '#FDF2F8' },
] as const;

interface BulbSpec {
  x: number;
  y: number;
  tilt: number;
  paletteIndex: number;
  phase: number;
}

// 18 focos navideños colgados sobre una guirnalda de doble arco superior
const TOP_STRAND_BULBS: BulbSpec[] = [
  { x: 42, y: 20, tilt: 10, paletteIndex: 0, phase: 0 },
  { x: 108, y: 36, tilt: 6, paletteIndex: 1, phase: 1 },
  { x: 178, y: 44, tilt: 2, paletteIndex: 2, phase: 2 },
  { x: 248, y: 40, tilt: -4, paletteIndex: 3, phase: 3 },
  { x: 316, y: 28, tilt: -8, paletteIndex: 4, phase: 4 },
  { x: 386, y: 18, tilt: 4, paletteIndex: 5, phase: 5 },
  { x: 454, y: 31, tilt: 8, paletteIndex: 0, phase: 6 },
  { x: 524, y: 44, tilt: 3, paletteIndex: 1, phase: 7 },
  { x: 596, y: 47, tilt: 0, paletteIndex: 2, phase: 8 },
  { x: 668, y: 42, tilt: -4, paletteIndex: 4, phase: 9 },
  { x: 738, y: 28, tilt: -8, paletteIndex: 3, phase: 10 },
  { x: 808, y: 18, tilt: 5, paletteIndex: 5, phase: 11 },
  { x: 878, y: 30, tilt: 8, paletteIndex: 0, phase: 12 },
  { x: 948, y: 42, tilt: 3, paletteIndex: 1, phase: 13 },
  { x: 1018, y: 44, tilt: -2, paletteIndex: 2, phase: 14 },
  { x: 1088, y: 34, tilt: -6, paletteIndex: 3, phase: 15 },
  { x: 1158, y: 20, tilt: -10, paletteIndex: 4, phase: 16 },
];

const CALENDAR_MINI_BULBS = Array.from({ length: 14 }, (_, i) => ({
  id: i,
  palette: BULB_PALETTE[i % BULB_PALETTE.length],
}));

function ChristmasLightsGarland({ mode }: { mode: LightsMode }) {
  return (
    <div className={`advent-garland lights-mode-${mode}`} aria-hidden="true">
      <svg className="advent-garland-svg" viewBox="0 0 1200 78" preserveAspectRatio="none">
        <defs>
          <filter id="adventBulbBloom" x="-140%" y="-140%" width="380%" height="380%">
            <feGaussianBlur stdDeviation="6.5" result="blurBig" />
            <feGaussianBlur stdDeviation="2.5" result="blurSmall" />
            <feMerge>
              <feMergeNode in="blurBig" />
              <feMergeNode in="blurSmall" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Cable principal con doble caída festiva */}
        <path
          d="M -10 8 Q 190 62, 386 16 Q 596 68, 808 16 Q 1005 62, 1210 8"
          fill="none"
          stroke="rgba(226, 232, 240, 0.42)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* Segundo hilo dorado entrelazado */}
        <path
          d="M -10 14 Q 190 54, 386 21 Q 596 60, 808 21 Q 1005 54, 1210 14"
          fill="none"
          stroke="rgba(253, 230, 138, 0.32)"
          strokeWidth="1.2"
          strokeDasharray="6 6"
        />

        {TOP_STRAND_BULBS.map((b, idx) => {
          const palette = BULB_PALETTE[b.paletteIndex];
          return (
            <g
              key={b.x}
              className={`advent-xmas-bulb bulb-group-${idx % 4}`}
              style={{ ['--bulb-index' as string]: idx }}
              transform={`translate(${b.x}, ${b.y}) rotate(${b.tilt})`}
            >
              {/* Casquillo metálico del foco */}
              <rect x="-2.8" y="-3" width="5.6" height="5" rx="1.2" fill="#23415a" stroke="rgba(253, 230, 138, 0.55)" strokeWidth="0.7" />
              {/* Halo luminoso amplio */}
              <circle className="advent-bulb-halo" cx="0" cy="9" r="17" fill={palette.glow} opacity="0.32" />
              {/* Cuerpo de lágrima del foco navideño */}
              <path
                className="advent-bulb-glass"
                d="M 0 2 C 4.4 2, 5.2 7.5, 4.2 11.8 C 3.3 15.2, 1.8 17, 0 17 C -1.8 17, -3.3 15.2, -4.2 11.8 C -5.2 7.5, -4.4 2, 0 2 Z"
                fill={palette.fill}
                filter="url(#adventBulbBloom)"
              />
              {/* Filamento central brillante */}
              <ellipse cx="0" cy="8.5" rx="1.7" ry="3.2" fill={palette.core} opacity="0.92" />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function CalendarStringLights({ mode }: { mode: LightsMode }) {
  return (
    <div className={`advent-inline-lights lights-mode-${mode}`} aria-hidden="true">
      <span className="advent-inline-wire" />
      <div className="advent-inline-bulbs">
        {CALENDAR_MINI_BULBS.map((b, idx) => (
          <span
            key={b.id}
            className={`advent-mini-bulb bulb-group-${idx % 4}`}
            style={{
              ['--bulb-color' as string]: b.palette.fill,
              ['--bulb-glow' as string]: b.palette.glow,
              ['--bulb-index' as string]: idx,
            }}
          />
        ))}
      </div>
    </div>
  );
}

function ChristmasBokehLayer({ mode }: { mode: LightsMode }) {
  return (
    <div className={`advent-bokeh-layer lights-mode-${mode}`} aria-hidden="true">
      <span className="advent-bokeh bokeh-1" />
      <span className="advent-bokeh bokeh-2" />
      <span className="advent-bokeh bokeh-3" />
      <span className="advent-bokeh bokeh-4" />
      <span className="advent-bokeh bokeh-5" />
      <span className="advent-bokeh bokeh-6" />
      <span className="advent-bokeh bokeh-7" />
      <span className="advent-bokeh bokeh-8" />
    </div>
  );
}

export default function AdventPage() {
  const [lightsMode, setLightsMode] = useState<LightsMode>('twinkle');

  const currentModeIndex = LIGHTS_MODES.findIndex((m) => m.id === lightsMode);
  const currentModeLabel = LIGHTS_MODES[currentModeIndex]?.label ?? 'Destello';

  function cycleLightsMode() {
    const next = LIGHTS_MODES[(currentModeIndex + 1) % LIGHTS_MODES.length];
    setLightsMode(next.id);
  }

  return (
    <div className="advent-theme advent-page-shell">
      <div className="advent-sky-backdrop" aria-hidden="true">
        <div className="advent-stars-layer" />
        <ChristmasBokehLayer mode={lightsMode} />
      </div>
      <SnowfallCanvas />
      <ChristmasLightsGarland mode={lightsMode} />

      <main className="advent-main" id="advent-container">
        <nav className="advent-topbar" aria-label="Navegación">
          <a href="/" className="advent-back-link">
            <span aria-hidden="true">←</span>
            <span>Volver a nuestra invitación</span>
          </a>

          <div className="advent-topbar-right">
            <button
              type="button"
              className="advent-lights-toggle"
              onClick={cycleLightsMode}
              aria-label={`Cambiar efecto de luces de Navidad, modo actual: ${currentModeLabel}`}
              title="Cambiar efecto de luces de Navidad"
            >
              <span className="advent-lights-dots" aria-hidden="true">
                <i style={{ background: '#FFE082' }} />
                <i style={{ background: '#FF5C8A' }} />
                <i style={{ background: '#7DD3FC' }} />
              </span>
              <span>Luces: {currentModeLabel}</span>
            </button>

            <span className="advent-monogram-pill" aria-hidden="true">
              <Icon name="heart" className="ui-icon-rose" />
              <span>A &amp; E · Dic {ADVENT_YEAR}</span>
            </span>
          </div>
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

        <CalendarStringLights mode={lightsMode} />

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
