'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { AdventDay } from '@/types/advent';
import { useAdvent } from '../hooks/useAdvent';
import {
  ADVENT_YEAR,
  daysUntilDay,
  formatCountdown,
  getNextUnlockInfo,
  isDayUnlocked,
  todayAdventDay,
} from '../domain/unlock';
import { triggerAdventBurst } from '../engine';
import { getSpotifyEmbed } from '@/modules/tranquila/domain/media';
import { Icon } from '@/shared/icons/Icon';

const DAYS = Array.from({ length: 24 }, (_, i) => i + 1);
const OPENED_STORAGE_KEY = `advent_opened_days_${ADVENT_YEAR}`;

const DOOR_VARIANTS = ['variant-crimson', 'variant-pine', 'variant-scarlet', 'variant-holly'] as const;

type MotifKind = 'star' | 'heart' | 'snowflake' | 'holly';
const DOOR_MOTIFS: MotifKind[] = ['star', 'holly', 'heart', 'snowflake'];

function DoorMotif({ kind }: { kind: MotifKind }) {
  if (kind === 'heart') {
    return (
      <svg className="advent-door-motif" viewBox="0 0 24 24" aria-hidden="true">
        <path
          fill="currentColor"
          d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
        />
      </svg>
    );
  }
  if (kind === 'snowflake') {
    return (
      <svg className="advent-door-motif" viewBox="0 0 24 24" aria-hidden="true">
        <path
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          d="M12 2v20M4.93 7l14.14 10M19.07 7L4.93 17M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5"
        />
      </svg>
    );
  }
  if (kind === 'holly') {
    return (
      <svg className="advent-door-motif" viewBox="0 0 24 24" aria-hidden="true">
        <path
          fill="#4ade80"
          d="M12 13C9 9.5 4.5 9.5 2.5 12c2.2 1.2 3.2 3.5 3 5.5 2.5-.5 4.8-1.5 6.5-4.5zm0 0c3-3.5 7.5-3.5 9.5-1-2.2 1.2-3.2 3.5-3 5.5-2.5-.5-4.8-1.5-6.5-4.5z"
        />
        <circle cx="12" cy="12" r="2.1" fill="#f43f5e" />
        <circle cx="9.8" cy="14" r="1.7" fill="#e11d48" />
        <circle cx="14.2" cy="14" r="1.7" fill="#e11d48" />
      </svg>
    );
  }
  return (
    <svg className="advent-door-motif" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2L12 2z" />
    </svg>
  );
}

/** Árbol navideño asomándose en un costado + esferas colgantes en cada tarjetita del calendario */
function DoorChristmasDecor({ day, isGreenCard }: { day: number; isGreenCard: boolean }) {
  const ornamentMain = isGreenCard ? '#ef4444' : '#22c55e';
  const ornamentDeep = isGreenCard ? '#991b1b' : '#14532d';
  const uid = `d${day}`;

  return (
    <div className="advent-door-xmas-decor" aria-hidden="true">
      {/* Árbol de Navidad asomándose desde el costado izquierdo */}
      <svg className="advent-door-side-tree" viewBox="0 0 64 110" preserveAspectRatio="xMinYMax meet">
        <polygon points="8,14 34,44 0,44" fill="#15803d" opacity="0.72" />
        <polygon points="8,30 42,66 0,66" fill="#166534" opacity="0.82" />
        <polygon points="8,50 50,92 0,92" fill="#14532d" opacity="0.9" />
        <polygon points="8,72 56,110 0,110" fill="#0f3f24" opacity="0.95" />
        {/* Estrellita en la punta */}
        <path d="M8 6l1.7 4.2 4.3.4-3.3 2.8 1 4.2L8 15.3 4.3 17.6l1-4.2L2 10.6l4.3-.4z" fill="#fde68a" />
        {/* Lucecitas y mini esferas sobre el pino */}
        <circle cx="17" cy="40" r="2.3" fill="#f43f5e" />
        <circle cx="24" cy="60" r="2.5" fill="#fde68a" />
        <circle cx="12" cy="74" r="2.4" fill="#ef4444" />
        <circle cx="31" cy="84" r="2.6" fill="#fbbf24" />
        <circle cx="18" cy="96" r="2.5" fill="#f87171" />
        <circle cx="38" cy="100" r="2" fill="#fef08a" />
      </svg>

      {/* Dos esferas navideñas colgando en la esquina superior derecha */}
      <svg className="advent-door-ornaments" viewBox="0 0 46 56">
        <defs>
          <radialGradient id={`${uid}-b1`} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#fff1f2" />
            <stop offset="35%" stopColor={ornamentMain} />
            <stop offset="100%" stopColor={ornamentDeep} />
          </radialGradient>
          <radialGradient id={`${uid}-b2`} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#fffbeb" />
            <stop offset="40%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#92400e" />
          </radialGradient>
        </defs>
        {/* Hilos dorados */}
        <line x1="16" y1="0" x2="16" y2="20" stroke="#fde68a" strokeWidth="1" opacity="0.7" />
        <line x1="34" y1="0" x2="34" y2="33" stroke="#fde68a" strokeWidth="1" opacity="0.7" />
        {/* Esfera 1 */}
        <rect x="13.5" y="18" width="5" height="3" rx="0.8" fill="#f5d07b" />
        <circle cx="16" cy="28" r="7.5" fill={`url(#${uid}-b1)`} />
        <ellipse cx="13.5" cy="25.5" rx="2.1" ry="1.3" transform="rotate(-28 13.5 25.5)" fill="#ffffff" opacity="0.55" />
        {/* Esfera 2 */}
        <rect x="31.5" y="31" width="5" height="3" rx="0.8" fill="#f5d07b" />
        <circle cx="34" cy="40.5" r="6.8" fill={`url(#${uid}-b2)`} />
        <ellipse cx="31.8" cy="38.2" rx="1.8" ry="1.1" transform="rotate(-28 31.8 38.2)" fill="#ffffff" opacity="0.6" />
      </svg>
    </div>
  );
}

/** Parejita de muñecos de jengibre que aparece en las tarjetas de los días que ya fueron abiertos y vistos */
function DoorGingerbreadDecor({ day }: { day: number }) {
  const uid = `gb-${day}`;
  return (
    <div className="advent-door-gingerbread" aria-hidden="true">
      <svg className="advent-door-ginger-svg" viewBox="0 0 88 76">
        <defs>
          <radialGradient id={`${uid}-dough`} cx="35%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#d98a4e" />
            <stop offset="65%" stopColor="#b4632c" />
            <stop offset="100%" stopColor="#854218" />
          </radialGradient>
        </defs>

        {/* Corazoncito flotando entre ambos muñecos */}
        <path
          className="advent-ginger-heart"
          d="M44 21.5l-1.1-1C39.2 17.2 37 15.2 37 12.7c0-2 1.6-3.5 3.6-3.5 1.1 0 2.2.5 2.9 1.4.7-.9 1.8-1.4 2.9-1.4 2 0 3.6 1.5 3.6 3.5 0 2.5-2.2 4.5-5.9 7.8l-1.1 1z"
          fill="#fb7185"
        />

        {/* Muñeco de jengibre 1 (izquierda, con moñito rojo) */}
        <g className="advent-ginger-figure ginger-left" transform="translate(4, 14) rotate(-6 20 30)">
          {/* Cabeza y cuerpo */}
          <circle cx="20" cy="14" r="10.5" fill={`url(#${uid}-dough)`} stroke="#713310" strokeWidth="1" />
          <path
            d="M11 26 C6 26, 3 30, 5 34 C7 37, 11 35, 13 34 L12 52 C11 56, 15 58, 18 56 L20 48 L22 56 C25 58, 29 56, 28 52 L27 34 C29 35, 33 37, 35 34 C37 30, 34 26, 29 26 Z"
            fill={`url(#${uid}-dough)`}
            stroke="#713310"
            strokeWidth="1"
            strokeLinejoin="round"
          />
          {/* Glaseado blanco en brazos y pies */}
          <path d="M6.5 29.5 Q8 32, 6.5 34" fill="none" stroke="#fffbeb" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M33.5 29.5 Q32 32, 33.5 34" fill="none" stroke="#fffbeb" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M12.5 52 Q15 50.5, 17.5 52" fill="none" stroke="#fffbeb" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M22.5 52 Q25 50.5, 27.5 52" fill="none" stroke="#fffbeb" strokeWidth="1.6" strokeLinecap="round" />
          {/* Carita feliz */}
          <circle cx="16.2" cy="12.5" r="1.5" fill="#2c1608" />
          <circle cx="23.8" cy="12.5" r="1.5" fill="#2c1608" />
          <circle cx="15.8" cy="12" r="0.5" fill="#ffffff" />
          <circle cx="23.4" cy="12" r="0.5" fill="#ffffff" />
          <ellipse cx="13.5" cy="15.2" rx="2" ry="1.2" fill="#f472b6" opacity="0.65" />
          <ellipse cx="26.5" cy="15.2" rx="2" ry="1.2" fill="#f472b6" opacity="0.65" />
          <path d="M16.5 17.2 Q20 20.5, 23.5 17.2" fill="none" stroke="#fffbeb" strokeWidth="1.6" strokeLinecap="round" />
          {/* Moño rojo navideño */}
          <polygon points="15.5,24 20,26.2 15.5,28.5" fill="#e11d48" />
          <polygon points="24.5,24 20,26.2 24.5,28.5" fill="#e11d48" />
          <circle cx="20" cy="26.2" r="1.7" fill="#fb7185" />
          {/* Botones de caramelo */}
          <circle cx="20" cy="34" r="2" fill="#22c55e" stroke="#fffbeb" strokeWidth="0.7" />
          <circle cx="20" cy="40.5" r="2" fill="#ef4444" stroke="#fffbeb" strokeWidth="0.7" />
        </g>

        {/* Muñeca de jengibre 2 (derecha, con lazo rosado y faldita de glaseado) */}
        <g className="advent-ginger-figure ginger-right" transform="translate(42, 16) rotate(5 20 30)">
          <circle cx="20" cy="14" r="10.2" fill={`url(#${uid}-dough)`} stroke="#713310" strokeWidth="1" />
          <path
            d="M11 26 C6 26, 3 30, 5 34 C7 37, 11 35, 13 34 L10.5 46 L13.5 46 L13 54 C13 57, 17 58, 19 55 L20 48 L21 55 C23 58, 27 57, 27 54 L26.5 46 L29.5 46 L27 34 C29 35, 33 37, 35 34 C37 30, 34 26, 29 26 Z"
            fill={`url(#${uid}-dough)`}
            stroke="#713310"
            strokeWidth="1"
            strokeLinejoin="round"
          />
          {/* Moñito en la cabeza */}
          <ellipse cx="16.5" cy="4.8" rx="3.4" ry="2.2" transform="rotate(-18 16.5 4.8)" fill="#f43f5e" />
          <ellipse cx="23.5" cy="4.8" rx="3.4" ry="2.2" transform="rotate(18 23.5 4.8)" fill="#f43f5e" />
          <circle cx="20" cy="5.2" r="1.8" fill="#fda4af" />
          {/* Onda de glaseado en faldita y muñecas */}
          <path d="M11.5 44.5 Q14.5 42, 17.5 44.5 T23.5 44.5 T28.5 44.5" fill="none" stroke="#fffbeb" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M6.5 29.5 Q8 32, 6.5 34" fill="none" stroke="#fffbeb" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M33.5 29.5 Q32 32, 33.5 34" fill="none" stroke="#fffbeb" strokeWidth="1.5" strokeLinecap="round" />
          {/* Carita feliz */}
          <circle cx="16.3" cy="12.8" r="1.5" fill="#2c1608" />
          <circle cx="23.7" cy="12.8" r="1.5" fill="#2c1608" />
          <circle cx="15.9" cy="12.3" r="0.5" fill="#ffffff" />
          <circle cx="23.3" cy="12.3" r="0.5" fill="#ffffff" />
          <ellipse cx="13.6" cy="15.4" rx="2" ry="1.2" fill="#f472b6" opacity="0.7" />
          <ellipse cx="26.4" cy="15.4" rx="2" ry="1.2" fill="#f472b6" opacity="0.7" />
          <path d="M16.8 17.2 Q20 20.3, 23.2 17.2" fill="none" stroke="#fffbeb" strokeWidth="1.5" strokeLinecap="round" />
          {/* Corazoncito de caramelo en el pecho */}
          <path
            d="M20 37.5l-.8-.7C16.8 34.7 15.5 33.5 15.5 32c0-1.2.9-2.1 2.1-2.1.7 0 1.4.3 1.8.9.4-.6 1.1-.9 1.8-.9 1.2 0 2.1.9 2.1 2.1 0 1.5-1.3 2.7-3.7 4.8l-.6.7z"
            fill="#fb7185"
          />
        </g>
      </svg>
    </div>
  );
}

/** Parejita de muñecos de jengibre dentro de la carta cuando Adi vuelve a abrir un día ya visto */
function LetterGingerbreadBanner() {
  return (
    <div className="advent-letter-ginger-banner" aria-label="Recuerdo ya visto">
      <svg className="advent-letter-ginger-duo" viewBox="0 0 132 58" aria-hidden="true">
        <defs>
          <radialGradient id="modalGingerDough" cx="35%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#de9054" />
            <stop offset="68%" stopColor="#b5622a" />
            <stop offset="100%" stopColor="#824016" />
          </radialGradient>
        </defs>

        {/* Muñeco izquierdo */}
        <g transform="translate(8, 4) rotate(-5 20 26)">
          <circle cx="20" cy="13" r="9.2" fill="url(#modalGingerDough)" stroke="#713310" strokeWidth="0.9" />
          <path
            d="M12 24 C7 24, 5 28, 7 31.5 C8.5 34, 12 32.5, 13.5 31.5 L12.5 47 C12 50.5, 15.5 52, 18 50 L20 43.5 L22 50 C24.5 52, 28 50.5, 27.5 47 L26.5 31.5 C28 32.5, 31.5 34, 33 31.5 C35 28, 33 24, 28 24 Z"
            fill="url(#modalGingerDough)"
            stroke="#713310"
            strokeWidth="0.9"
          />
          <circle cx="16.5" cy="11.8" r="1.35" fill="#2c1608" />
          <circle cx="23.5" cy="11.8" r="1.35" fill="#2c1608" />
          <path d="M16.8 16 Q20 18.8, 23.2 16" fill="none" stroke="#fffbeb" strokeWidth="1.4" strokeLinecap="round" />
          <ellipse cx="14" cy="14.2" rx="1.8" ry="1" fill="#f472b6" opacity="0.65" />
          <ellipse cx="26" cy="14.2" rx="1.8" ry="1" fill="#f472b6" opacity="0.65" />
          <polygon points="16,22.5 20,24.4 16,26.3" fill="#16a34a" />
          <polygon points="24,22.5 20,24.4 24,26.3" fill="#16a34a" />
          <circle cx="20" cy="31" r="1.8" fill="#ef4444" stroke="#fffbeb" strokeWidth="0.6" />
          <circle cx="20" cy="37" r="1.8" fill="#fde68a" stroke="#fffbeb" strokeWidth="0.6" />
        </g>

        {/* Corazón brillante en medio */}
        <path
          className="advent-ginger-heart"
          d="M66 31.5l-1.5-1.4C59.3 25.4 56 22.4 56 18.7c0-2.9 2.3-5.2 5.2-5.2 1.7 0 3.3.8 4.3 2 1-1.2 2.6-2 4.3-2 2.9 0 5.2 2.3 5.2 5.2 0 3.7-3.3 6.7-8.5 11.4l-1.5 1.4z"
          fill="#e11d48"
        />

        {/* Muñeca derecha */}
        <g transform="translate(84, 4) rotate(5 20 26)">
          <circle cx="20" cy="13" r="9.2" fill="url(#modalGingerDough)" stroke="#713310" strokeWidth="0.9" />
          <path
            d="M12 24 C7 24, 5 28, 7 31.5 C8.5 34, 12 32.5, 13.5 31.5 L11 41.5 L13.5 41.5 L13 48.5 C13 51, 16.5 52, 18.5 49.5 L20 43.5 L21.5 49.5 C23.5 52, 27 51, 27 48.5 L26.5 41.5 L29 41.5 L26.5 31.5 C28 32.5, 31.5 34, 33 31.5 C35 28, 33 24, 28 24 Z"
            fill="url(#modalGingerDough)"
            stroke="#713310"
            strokeWidth="0.9"
          />
          <ellipse cx="16.8" cy="4.4" rx="3" ry="1.9" transform="rotate(-16 16.8 4.4)" fill="#e11d48" />
          <ellipse cx="23.2" cy="4.4" rx="3" ry="1.9" transform="rotate(16 23.2 4.4)" fill="#e11d48" />
          <circle cx="20" cy="4.8" r="1.6" fill="#fda4af" />
          <circle cx="16.5" cy="11.8" r="1.35" fill="#2c1608" />
          <circle cx="23.5" cy="11.8" r="1.35" fill="#2c1608" />
          <path d="M16.8 16 Q20 18.8, 23.2 16" fill="none" stroke="#fffbeb" strokeWidth="1.4" strokeLinecap="round" />
          <ellipse cx="14" cy="14.2" rx="1.8" ry="1" fill="#f472b6" opacity="0.7" />
          <ellipse cx="26" cy="14.2" rx="1.8" ry="1" fill="#f472b6" opacity="0.7" />
          <path d="M12 40 Q15 38, 18 40 T24 40 T28 40" fill="none" stroke="#fffbeb" strokeWidth="1.4" strokeLinecap="round" />
        </g>
      </svg>
      <span className="advent-letter-ginger-caption">Recuerdo ya descubierto · A &amp; E</span>
    </div>
  );
}

/** Ilustración navideña de la carta abierta: árbol en el costado izquierdo + esferas colgantes arriba a la derecha + muérdago */
function LetterChristmasScene() {
  return (
    <div className="advent-letter-scene" aria-hidden="true">
      {/* Árbol navideño ilustrado asomándose por el costado izquierdo */}
      <svg className="advent-letter-side-tree" viewBox="0 0 130 270" preserveAspectRatio="xMinYMax meet">
        <defs>
          <linearGradient id="letterPineDark" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#166534" />
            <stop offset="100%" stopColor="#0f3d23" />
          </linearGradient>
          <linearGradient id="letterPineMid" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#15803d" />
            <stop offset="100%" stopColor="#14532d" />
          </linearGradient>
          <radialGradient id="letterBaubleRed" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#fecdd3" />
            <stop offset="38%" stopColor="#dc2626" />
            <stop offset="100%" stopColor="#7f1d1d" />
          </radialGradient>
          <radialGradient id="letterBaubleGold" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#fffbeb" />
            <stop offset="40%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#92400e" />
          </radialGradient>
        </defs>

        {/* Tronco suave */}
        <rect x="0" y="246" width="24" height="24" rx="3" fill="#78350f" opacity="0.82" />

        {/* Ramas escalonadas del pino asomándose desde el borde izquierdo */}
        <path d="M 14 34 L 62 86 Q 32 94, 0 88 Z" fill="url(#letterPineMid)" />
        <path d="M 14 68 L 80 132 Q 42 142, 0 134 Z" fill="url(#letterPineDark)" />
        <path d="M 12 110 L 98 184 Q 48 196, 0 186 Z" fill="url(#letterPineMid)" />
        <path d="M 10 158 L 116 244 Q 56 258, 0 248 Z" fill="url(#letterPineDark)" />

        {/* Destellos suaves de nieve/escarcha en las puntas */}
        <path d="M 48 74 Q 56 80, 62 86" stroke="#fff7ed" strokeWidth="2" strokeLinecap="round" opacity="0.45" />
        <path d="M 64 118 Q 72 125, 80 132" stroke="#fff7ed" strokeWidth="2" strokeLinecap="round" opacity="0.42" />
        <path d="M 80 168 Q 90 176, 98 184" stroke="#fff7ed" strokeWidth="2.2" strokeLinecap="round" opacity="0.4" />
        <path d="M 96 226 Q 106 235, 116 244" stroke="#fff7ed" strokeWidth="2.4" strokeLinecap="round" opacity="0.38" />

        {/* Guirnalda dorada recorriendo el árbol */}
        <path d="M 2 76 Q 28 84, 52 74" fill="none" stroke="#f5d07b" strokeWidth="1.6" strokeDasharray="3 3" opacity="0.85" />
        <path d="M 2 120 Q 38 134, 70 118" fill="none" stroke="#f5d07b" strokeWidth="1.8" strokeDasharray="3 3" opacity="0.85" />
        <path d="M 2 170 Q 48 186, 88 168" fill="none" stroke="#f5d07b" strokeWidth="1.8" strokeDasharray="3 3" opacity="0.85" />
        <path d="M 2 224 Q 56 244, 102 222" fill="none" stroke="#f5d07b" strokeWidth="2" strokeDasharray="3 3" opacity="0.85" />

        {/* Estrella dorada en la cima */}
        <path
          d="M14 12 L17.6 21.2 L27.4 22 L19.8 28.4 L22.2 38 L14 32.8 L5.8 38 L8.2 28.4 L0.6 22 L10.4 21.2 Z"
          fill="#fbbf24"
          stroke="#fef3c7"
          strokeWidth="0.9"
        />

        {/* Esferas rojas y doradas dentro del pino */}
        <circle cx="28" cy="70" r="6" fill="url(#letterBaubleRed)" />
        <circle cx="44" cy="116" r="6.5" fill="url(#letterBaubleGold)" />
        <circle cx="18" cy="126" r="5.5" fill="url(#letterBaubleRed)" />
        <circle cx="62" cy="166" r="7" fill="url(#letterBaubleRed)" />
        <circle cx="28" cy="176" r="6" fill="url(#letterBaubleGold)" />
        <circle cx="76" cy="222" r="7.5" fill="url(#letterBaubleGold)" />
        <circle cx="42" cy="232" r="6.8" fill="url(#letterBaubleRed)" />
        <circle cx="14" cy="216" r="5.8" fill="url(#letterBaubleRed)" />

        {/* Lucecitas cálidas del árbol */}
        <circle className="letter-tree-light l1" cx="38" cy="84" r="2.6" fill="#fef08a" />
        <circle className="letter-tree-light l2" cx="22" cy="100" r="2.4" fill="#fde68a" />
        <circle className="letter-tree-light l3" cx="56" cy="134" r="2.8" fill="#fef08a" />
        <circle className="letter-tree-light l1" cx="38" cy="156" r="2.5" fill="#fffbeb" />
        <circle className="letter-tree-light l2" cx="78" cy="186" r="2.8" fill="#fde68a" />
        <circle className="letter-tree-light l3" cx="56" cy="212" r="2.6" fill="#fef08a" />
        <circle className="letter-tree-light l1" cx="92" cy="238" r="2.8" fill="#fffbeb" />
      </svg>

      {/* Esferas navideñas colgando desde la parte superior derecha */}
      <svg className="advent-letter-hanging-baubles" viewBox="0 0 116 118">
        <defs>
          <radialGradient id="hangRed" cx="34%" cy="28%" r="70%">
            <stop offset="0%" stopColor="#ffe4e6" />
            <stop offset="35%" stopColor="#dc2626" />
            <stop offset="100%" stopColor="#7f1d1d" />
          </radialGradient>
          <radialGradient id="hangGreen" cx="34%" cy="28%" r="70%">
            <stop offset="0%" stopColor="#dcfce7" />
            <stop offset="38%" stopColor="#16a34a" />
            <stop offset="100%" stopColor="#14532d" />
          </radialGradient>
          <radialGradient id="hangGold" cx="34%" cy="28%" r="70%">
            <stop offset="0%" stopColor="#fffbeb" />
            <stop offset="40%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#92400e" />
          </radialGradient>
        </defs>

        {/* Ramita de pino superior */}
        <path d="M 10 4 Q 58 20, 114 6" fill="none" stroke="#166534" strokeWidth="4" strokeLinecap="round" />
        <path d="M 20 8 L 12 18 M 34 11 L 28 22 M 52 13 L 46 25 M 72 13 L 78 24 M 92 10 L 100 20" stroke="#15803d" strokeWidth="2.2" strokeLinecap="round" />

        {/* Esfera roja (izquierda del racimo) */}
        <g className="advent-bauble-sway sway-a">
          <line x1="28" y1="10" x2="28" y2="48" stroke="#c5a059" strokeWidth="1.2" />
          <rect x="24" y="46" width="8" height="4.5" rx="1.2" fill="#d4af37" />
          <circle cx="28" cy="64" r="14.5" fill="url(#hangRed)" />
          <path d="M 15 64 Q 28 70, 41 64" fill="none" stroke="#fde68a" strokeWidth="1.2" opacity="0.8" />
          <ellipse cx="23" cy="59" rx="3.8" ry="2.2" transform="rotate(-30 23 59)" fill="#ffffff" opacity="0.55" />
        </g>

        {/* Esfera verde pino (centro, más larga) */}
        <g className="advent-bauble-sway sway-b">
          <line x1="62" y1="12" x2="62" y2="70" stroke="#c5a059" strokeWidth="1.2" />
          <rect x="57.5" y="68" width="9" height="5" rx="1.2" fill="#d4af37" />
          <circle cx="62" cy="88" r="16" fill="url(#hangGreen)" />
          <path d="M 62 78 L 64 84 L 70 86 L 64 88 L 62 94 L 60 88 L 54 86 L 60 84 Z" fill="#fde68a" opacity="0.9" />
          <ellipse cx="56.5" cy="82" rx="4.2" ry="2.4" transform="rotate(-30 56.5 82)" fill="#ffffff" opacity="0.5" />
        </g>

        {/* Esfera dorada (derecha, corta) */}
        <g className="advent-bauble-sway sway-c">
          <line x1="94" y1="9" x2="94" y2="34" stroke="#c5a059" strokeWidth="1.2" />
          <rect x="90.5" y="32" width="7" height="4" rx="1" fill="#b45309" />
          <circle cx="94" cy="46.5" r="11.5" fill="url(#hangGold)" />
          <ellipse cx="90" cy="42.5" rx="3" ry="1.8" transform="rotate(-30 90 42.5)" fill="#ffffff" opacity="0.6" />
        </g>
      </svg>

      {/* Ramita de muérdago con bayas rojas en la esquina inferior derecha */}
      <svg className="advent-letter-holly-corner" viewBox="0 0 84 70">
        <path
          d="M 76 62 C 56 58, 42 46, 36 28 C 52 30, 66 42, 76 62 Z"
          fill="#15803d"
          opacity="0.88"
        />
        <path
          d="M 76 62 C 68 44, 70 24, 80 10 C 64 18, 56 36, 76 62 Z"
          fill="#166534"
          opacity="0.92"
        />
        <path
          d="M 76 62 C 52 66, 30 62, 16 52 C 32 48, 54 50, 76 62 Z"
          fill="#14532d"
          opacity="0.86"
        />
        <circle cx="64" cy="52" r="5" fill="#dc2626" />
        <circle cx="72" cy="44" r="4.5" fill="#b91c1c" />
        <circle cx="56" cy="58" r="4.2" fill="#ef4444" />
        <circle cx="62.5" cy="50.5" r="1.4" fill="#ffe4e6" opacity="0.7" />
        <circle cx="70.6" cy="42.6" r="1.2" fill="#ffe4e6" opacity="0.7" />
      </svg>
    </div>
  );
}

// Detección de soporte de transición discreta de `display` para animar cierre de <dialog>
// en navegadores que aún no soportan `overlay` o transición de `display` (Firefox / Safari).
let cachedSupportsDisplayTransition: boolean | undefined;
function canTransitionDisplay(): boolean {
  if (cachedSupportsDisplayTransition !== undefined) return cachedSupportsDisplayTransition;
  if (typeof window === 'undefined' || !window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  cachedSupportsDisplayTransition = getComputedStyle(probe).display === 'block';
  probe.remove();
  return cachedSupportsDisplayTransition;
}

function supportsTopLayerExit(): boolean {
  return typeof window !== 'undefined' && Boolean(window.CSS?.supports?.('overlay', 'auto')) && canTransitionDisplay();
}

function lockedMessageFor(day: number, daysLeft: number): string {
  if (daysLeft <= 1) {
    return `¡Ya casi, mi amor! El día ${day} se abre mañana a medianoche ✨`;
  }
  const templates = [
    `Paciencia, mi amor ✨ El día ${day} se abre el ${day} de diciembre.`,
    `Todavía está sellado con lacre 💌 Faltan ${daysLeft} días para abrirlo.`,
    `Un poquito más, Adi… el ${day} de diciembre te espera esta sorpresa.`,
  ];
  return templates[day % templates.length];
}

export default function AdventCalendar() {
  const { days, loading } = useAdvent();
  const [openDay, setOpenDay] = useState<number | null>(null);
  const [displayDay, setDisplayDay] = useState<number | null>(null);
  const [openedDays, setOpenedDays] = useState<number[]>([]);
  const [revisitModal, setRevisitModal] = useState(false);
  const [now, setNow] = useState<Date | null>(null);
  const [shakingDay, setShakingDay] = useState<number | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const shakeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Cargar sobres que Adi ya descubrió desde localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(OPENED_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setOpenedDays(parsed.filter((n): n is number => typeof n === 'number' && n >= 1 && n <= 24));
        }
      }
    } catch {
      // almacenamiento no disponible
    }
  }, []);

  // Reloj en vivo cada segundo (iniciado solo en cliente para evitar mismatch de hidratación)
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  // Limpiar temporizadores de toast/shake al desmontar
  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (shakeTimerRef.current) clearTimeout(shakeTimerRef.current);
    };
  }, []);

  // Cierre animado de <dialog> con fallback de top-layer para Firefox/Safari
  const closeDialogAnimated = useCallback(async () => {
    const dialog = dialogRef.current;
    if (!dialog || !dialog.open) return;

    if (!supportsTopLayerExit()) {
      dialog.setAttribute('data-closing', '');
      const animations = dialog.getAnimations({ subtree: true });
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((a) => a.finished)),
          new Promise((r) => setTimeout(r, 600)),
        ]);
      }
      if (!dialog.hasAttribute('data-closing')) return;
      dialog.removeAttribute('data-closing');
    }

    if (dialog.open) dialog.close();
  }, []);

  // Abrir el <dialog> nativo cuando se selecciona un día
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (openDay !== null) {
      dialog.removeAttribute('data-closing');
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [openDay]);

  // Interceptar `cancel` (Esc / back gesture) para animar salida y añadir fallback de light-dismiss en Safari
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleCancel = (event: Event) => {
      if (!supportsTopLayerExit()) {
        event.preventDefault();
        closeDialogAnimated();
      }
    };
    dialog.addEventListener('cancel', handleCancel);

    // Fallback obligatorio para navegadores sin <dialog closedby="any"> (Safari)
    let cleanupBackdropFallback: (() => void) | undefined;
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const isOutside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      const onPointerDown = (e: PointerEvent) => {
        pressedOutside = isOutside(e);
      };
      const onPointerUp = (e: PointerEvent) => {
        if (pressedOutside && isOutside(e)) {
          closeDialogAnimated();
        }
        pressedOutside = false;
      };
      dialog.addEventListener('pointerdown', onPointerDown);
      dialog.addEventListener('pointerup', onPointerUp);
      cleanupBackdropFallback = () => {
        dialog.removeEventListener('pointerdown', onPointerDown);
        dialog.removeEventListener('pointerup', onPointerUp);
      };
    }

    return () => {
      dialog.removeEventListener('cancel', handleCancel);
      cleanupBackdropFallback?.();
    };
  }, [closeDialogAnimated]);

  const byDay = useMemo(() => new Map(days.map((d) => [d.day, d])), [days]);
  const openedSet = useMemo(() => new Set(openedDays), [openedDays]);
  const today = now ? todayAdventDay(now) : null;
  const nextUnlock = now ? getNextUnlockInfo(now) : null;

  const unlockedDaysList = useMemo(() => (now ? DAYS.filter((d) => isDayUnlocked(d, now)) : []), [now]);
  const unlockedCount = unlockedDaysList.length;
  const discoveredCount = now ? openedDays.filter((d) => isDayUnlocked(d, now)).length : 0;
  const progressPercent = Math.round((discoveredCount / 24) * 100);

  const modalDay = openDay ?? displayDay;
  const active: AdventDay | undefined = modalDay !== null ? byDay.get(modalDay) : undefined;
  const spotifyEmbed = openDay !== null ? getSpotifyEmbed(active?.spotifyLink) : null;

  const markDayOpened = useCallback((day: number) => {
    setOpenedDays((prev) => {
      if (prev.includes(day)) return prev;
      const next = [...prev, day].sort((a, b) => a - b);
      try {
        localStorage.setItem(OPENED_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignorar
      }
      return next;
    });
  }, []);

  function showLockedFeedback(day: number) {
    setShakingDay(day);
    if (shakeTimerRef.current) clearTimeout(shakeTimerRef.current);
    shakeTimerRef.current = setTimeout(() => setShakingDay(null), 450);

    const remaining = daysUntilDay(day, now ?? new Date());
    setToastMessage(lockedMessageFor(day, remaining));
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMessage(null), 3400);
  }

  function handleDoorClick(day: number, e: React.MouseEvent<HTMLButtonElement>) {
    const currentNow = now ?? new Date();
    const unlocked = isDayUnlocked(day, currentNow);
    if (!unlocked) {
      showLockedFeedback(day);
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const burstX = e.clientX || rect.left + rect.width / 2;
    const burstY = e.clientY || rect.top + rect.height / 2;
    triggerAdventBurst(burstX, burstY, day === 24 ? 46 : 28);

    setRevisitModal(openedSet.has(day));
    markDayOpened(day);
    setDisplayDay(day);
    setOpenDay(day);
  }

  function handleOpenToday() {
    if (!now || !today || !isDayUnlocked(today, now)) return;
    triggerAdventBurst(window.innerWidth / 2, window.innerHeight * 0.35, 34);
    setRevisitModal(openedSet.has(today));
    markDayOpened(today);
    setDisplayDay(today);
    setOpenDay(today);
  }

  function handleStepDay(delta: -1 | 1) {
    if (!now || openDay === null) return;
    const candidate = openDay + delta;
    if (candidate >= 1 && candidate <= 24 && isDayUnlocked(candidate, now)) {
      setRevisitModal(openedSet.has(candidate));
      markDayOpened(candidate);
      setDisplayDay(candidate);
      setOpenDay(candidate);
    }
  }

  const prevUnlockedDay = now && modalDay !== null && modalDay > 1 && isDayUnlocked(modalDay - 1, now) ? modalDay - 1 : null;
  const nextUnlockedDay = now && modalDay !== null && modalDay < 24 && isDayUnlocked(modalDay + 1, now) ? modalDay + 1 : null;

  return (
    <>
      <section className="advent-status-bar" aria-label="Progreso del calendario">
        <div className="advent-progress-group">
          <div className="advent-progress-label">
            <Icon name="heart" className="ui-icon-rose" />
            <span>
              {discoveredCount} de 24 sobres abiertos
              {unlockedCount > discoveredCount ? ` · ${unlockedCount - discoveredCount} por descubrir` : ''}
            </span>
          </div>
          <div className="advent-progress-track" aria-hidden="true">
            <div className="advent-progress-fill" style={{ width: `${Math.max(progressPercent, discoveredCount > 0 ? 4 : 0)}%` }} />
          </div>
        </div>

        <div className="advent-countdown-group">
          <div className="advent-countdown-chip">
            <Icon name="clock" className="ui-icon-gold" />
            {!now ? (
              <span>
                Próximo sobre en <strong className="advent-countdown-time">--:--:--</strong>
              </span>
            ) : nextUnlock ? (
              <span>
                Día {nextUnlock.targetDay} en{' '}
                <strong className="advent-countdown-time">{formatCountdown(nextUnlock.msRemaining)}</strong>
              </span>
            ) : (
              <span>¡Feliz Nochebuena, mi amor!</span>
            )}
          </div>

          {now && today !== null && isDayUnlocked(today, now) && (
            <button type="button" className="advent-today-cta" onClick={handleOpenToday}>
              <Icon name="sparkle" />
              <span>{openedSet.has(today) ? `Releer día ${today}` : `Abrir día ${today}`}</span>
            </button>
          )}
        </div>
      </section>

      <div className="advent-doors-grid" role="list" aria-label="Calendario de adviento para Adi, 24 días">
        {DAYS.map((day) => {
          const unlocked = now ? isDayUnlocked(day, now) : false;
          const data = byDay.get(day);
          const hasContent = Boolean(data?.message || data?.image || data?.spotifyLink);
          const isToday = today === day;
          const isOpened = unlocked && openedSet.has(day);
          const isEve = day === 24;
          const isShaking = shakingDay === day;
          const variant = DOOR_VARIANTS[(day - 1) % DOOR_VARIANTS.length];
          const motif = DOOR_MOTIFS[(day - 1) % DOOR_MOTIFS.length];

          return (
            <button
              key={day}
              type="button"
              role="listitem"
              aria-disabled={!unlocked}
              className={[
                'advent-door',
                !isEve ? variant : 'is-eve',
                unlocked ? 'is-unlocked' : 'is-locked',
                isToday ? 'is-today' : '',
                isOpened ? 'is-opened' : '',
                unlocked && hasContent ? 'has-content' : '',
                isShaking ? 'is-shaking' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              aria-label={
                unlocked
                  ? `Día ${day} de diciembre${isToday ? ', hoy' : ''}${isOpened ? ', ya abierto' : ', listo para abrir'}`
                  : `Día ${day} de diciembre, se abre el ${day} de diciembre`
              }
              onClick={(e) => handleDoorClick(day, e)}
            >
              {isOpened && data?.image && (
                <div className="advent-door-photo-peek" aria-hidden="true">
                  <img src={data.image} alt="" loading="lazy" />
                </div>
              )}

              <DoorChristmasDecor day={day} isGreenCard={!isEve && (variant === 'variant-pine' || variant === 'variant-holly')} />

              {isOpened && <DoorGingerbreadDecor day={day} />}

              {unlocked && !isOpened && <span className="advent-door-ribbon" aria-hidden="true" />}

              <div className="advent-door-top">
                {isToday ? (
                  <span className="advent-door-tag tag-today">Hoy</span>
                ) : isEve ? (
                  <span className="advent-door-tag tag-eve">Nochebuena</span>
                ) : isOpened ? (
                  <span className="advent-door-tag tag-opened">Leído</span>
                ) : (
                  <DoorMotif kind={motif} />
                )}
              </div>

              <div className="advent-door-center">
                <span className="advent-door-num">{day}</span>
                <span className="advent-door-month">dic</span>
              </div>

              <div className="advent-door-bottom">
                {unlocked ? (
                  isOpened ? (
                    <>
                      <Icon name="heart" className="ui-icon-rose" />
                      <span>Ver de nuevo</span>
                    </>
                  ) : (
                    <>
                      <span className="advent-wax-dot" aria-hidden="true">
                        <Icon name={hasContent ? 'heart' : 'sparkle'} />
                      </span>
                      <span>Abrir</span>
                    </>
                  )
                ) : (
                  <>
                    <Icon name="lock" />
                    <span>Sellado</span>
                  </>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {loading && (
        <p className="advent-footer-quote" style={{ textAlign: 'center' }}>
          Preparando tus sobres de diciembre…
        </p>
      )}

      {toastMessage && (
        <div className="advent-toast" role="status" aria-live="polite">
          <Icon name="sparkle" className="ui-icon-gold" />
          <span>{toastMessage}</span>
        </div>
      )}

      <dialog
        ref={dialogRef}
        id="modal-advent"
        className="advent-dialog"
        aria-labelledby="advent-modal-title"
        {...({ closedby: 'any' } as Record<string, string>)}
        onClose={() => {
          if (dialogRef.current) dialogRef.current.returnValue = '';
          setOpenDay(null);
        }}
      >
        <div className="advent-letter-card">
          <LetterChristmasScene />

          <button
            type="button"
            className="advent-letter-close"
            aria-label="Cerrar sobre"
            autoFocus
            onClick={() => closeDialogAnimated()}
          >
            &times;
          </button>

          <div className="advent-letter-content">
            <header className="advent-letter-header">
              <span className={`advent-letter-badge ${modalDay === 24 ? 'is-eve-badge' : ''}`}>
                <Icon name={modalDay === 24 ? 'sparkle' : 'heart'} className="ui-icon-rose" />
                <span>{modalDay === 24 ? 'Nochebuena · Para Adi' : `Para Adi · Sobre ${modalDay ?? ''} de 24`}</span>
              </span>

              <h1 id="advent-modal-title" className="advent-letter-title">
                {modalDay === 24 ? '24 de diciembre · Nochebuena' : `Día ${modalDay ?? ''} de diciembre`}
              </h1>

              <div className="advent-letter-divider" aria-hidden="true">
                <span />
                <DoorMotif kind="holly" />
                <span />
              </div>
            </header>

            {active?.image && (
              <figure className="advent-polaroid">
                <div className="advent-polaroid-frame">
                  <img src={active.image} alt={`Recuerdo del día ${modalDay} de diciembre`} />
                </div>
                <figcaption className="advent-polaroid-caption">
                  <span>Nuestro día {modalDay}</span>
                  <Icon name="heart" className="ui-icon-rose" />
                </figcaption>
              </figure>
            )}

            <div className="advent-letter-body">
              <p className={`advent-letter-message ${!active?.message ? 'is-empty-msg' : ''}`}>
                {active?.message || 'Todavía estoy escribiendo tu sorpresa de hoy, mi amor… vuelve en un ratito ✨'}
              </p>
            </div>

            {spotifyEmbed && (
              <div className="advent-spotify-box">
                <div className="advent-spotify-label">
                  <Icon name="sparkle" className="ui-icon-gold" />
                  <span>La canción que pensé para ti hoy</span>
                </div>
                <iframe
                  className="advent-spotify-iframe"
                  src={spotifyEmbed}
                  title={`Canción del día ${modalDay}`}
                  allow="encrypted-media"
                  loading="lazy"
                  height={80}
                />
              </div>
            )}

            {revisitModal && <LetterGingerbreadBanner />}

            <footer className="advent-letter-signature">
              <div className="advent-sign-left">
                <span className="advent-sign-intro">Con todo mi amor,</span>
                <span className="advent-sign-name">Emi</span>
              </div>
              <span className="advent-wax-seal-mini" aria-hidden="true">
                A&amp;E
              </span>
            </footer>

            {(prevUnlockedDay !== null || nextUnlockedDay !== null) && (
              <nav className="advent-modal-nav" aria-label="Navegar entre días abiertos">
                {prevUnlockedDay !== null ? (
                  <button type="button" className="advent-nav-btn" onClick={() => handleStepDay(-1)}>
                    <span aria-hidden="true">←</span>
                    <span>Día {prevUnlockedDay}</span>
                  </button>
                ) : (
                  <span className="advent-nav-spacer" />
                )}

                {nextUnlockedDay !== null ? (
                  <button type="button" className="advent-nav-btn" onClick={() => handleStepDay(1)}>
                    <span>Día {nextUnlockedDay}</span>
                    <span aria-hidden="true">→</span>
                  </button>
                ) : (
                  <span className="advent-nav-spacer" />
                )}
              </nav>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}
