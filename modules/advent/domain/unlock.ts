// Diciembre del gesto: el calendario es para este diciembre puntual. Si algún
// año se reutiliza el calendario, basta con cambiar este número.
export const ADVENT_YEAR = 2026;

export function unlockDateOf(day: number): Date {
  return new Date(ADVENT_YEAR, 11, day, 0, 0, 0);
}

export function isDayUnlocked(day: number, now: Date = new Date()): boolean {
  return now.getTime() >= unlockDateOf(day).getTime();
}

/** El día "de hoy" en el calendario (1-24), o null si no estamos en diciembre de ese año. */
export function todayAdventDay(now: Date = new Date()): number | null {
  if (now.getFullYear() !== ADVENT_YEAR || now.getMonth() !== 11) return null;
  return Math.min(now.getDate(), 24);
}

export interface NextUnlockInfo {
  targetDay: number;
  targetDate: Date;
  msRemaining: number;
}

/** Devuelve el próximo día por desbloquear (1-24) y el tiempo restante, o null si los 24 ya están abiertos. */
export function getNextUnlockInfo(now: Date = new Date()): NextUnlockInfo | null {
  const nowMs = now.getTime();
  for (let day = 1; day <= 24; day++) {
    const targetDate = unlockDateOf(day);
    const diff = targetDate.getTime() - nowMs;
    if (diff > 0) {
      return { targetDay: day, targetDate, msRemaining: diff };
    }
  }
  return null;
}

/** Días calendario aproximados que faltan para abrir un día futuro (mínimo 1). */
export function daysUntilDay(day: number, now: Date = new Date()): number {
  const diff = unlockDateOf(day).getTime() - now.getTime();
  if (diff <= 0) return 0;
  return Math.max(1, Math.ceil(diff / 86_400_000));
}

/** Formatea milisegundos restantes en formato compacto "Xd HH:MM:SS" o "HH:MM:SS". */
export function formatCountdown(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(totalSeconds / 86_400);
  const hours = Math.floor((totalSeconds % 86_400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = (n: number) => String(n).padStart(2, '0');
  const hms = `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  return days > 0 ? `${days}d ${hms}` : hms;
}
