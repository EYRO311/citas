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

const DOOR_VARIANTS = ['variant-midnight', 'variant-velvet', 'variant-pine', 'variant-champagne'] as const;

type MotifKind = 'star' | 'heart' | 'snowflake' | 'moon';
const DOOR_MOTIFS: MotifKind[] = ['star', 'heart', 'snowflake', 'moon'];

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
  if (kind === 'moon') {
    return (
      <svg className="advent-door-motif" viewBox="0 0 24 24" aria-hidden="true">
        <path fill="currentColor" d="M19.5 14.2A7.5 7.5 0 0 1 9.8 4.5a7.5 7.5 0 1 0 9.7 9.7z" />
      </svg>
    );
  }
  return (
    <svg className="advent-door-motif" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2L12 2z" />
    </svg>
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

    markDayOpened(day);
    setDisplayDay(day);
    setOpenDay(day);
  }

  function handleOpenToday() {
    if (!now || !today || !isDayUnlocked(today, now)) return;
    triggerAdventBurst(window.innerWidth / 2, window.innerHeight * 0.35, 34);
    markDayOpened(today);
    setDisplayDay(today);
    setOpenDay(today);
  }

  function handleStepDay(delta: -1 | 1) {
    if (!now || openDay === null) return;
    const candidate = openDay + delta;
    if (candidate >= 1 && candidate <= 24 && isDayUnlocked(candidate, now)) {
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
          <button
            type="button"
            className="advent-letter-close"
            aria-label="Cerrar sobre"
            autoFocus
            onClick={() => closeDialogAnimated()}
          >
            &times;
          </button>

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
              <Icon name="sparkle" className="ui-icon-gold" />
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
      </dialog>
    </>
  );
}
