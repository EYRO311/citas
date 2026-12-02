// ==============================================================================
// NEVADA ROMÁNTICA EN CANVAS 2D ❄️✨ para el Calendario de Adviento de Adi
// Copos suaves con paralaje + destellos dorados cálidos + estallido de estrellas
// cuando Adi abre un sobre del calendario. Respeta prefers-reduced-motion.
// ==============================================================================

interface Snowflake {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  swaySpeed: number;
  swayAmp: number;
  swayPhase: number;
  opacity: number;
  warm: boolean;
  twinklePhase: number;
  twinkleSpeed: number;
}

interface SparkleParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decay: number;
  color: string;
  rotation: number;
  rotationSpeed: number;
}

type BurstHandler = (x: number, y: number, count?: number) => void;
let activeBurstHandler: BurstHandler | null = null;

export function triggerAdventBurst(x: number, y: number, count = 28) {
  activeBurstHandler?.(x, y, count);
}

const SPARKLE_COLORS = ['#FDE68A', '#F5D07B', '#FFF7DF', '#FDA4AF', '#F472B6'];

export class SnowEngine {
  canvas: HTMLCanvasElement | null;
  ctx: CanvasRenderingContext2D | null = null;
  flakes: Snowflake[] = [];
  sparkles: SparkleParticle[] = [];
  isActive = true;
  reducedMotion = false;
  private rafId: number | null = null;
  private dpr = 1;
  private width = 0;
  private height = 0;
  private onResize = () => this.resize();

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    this.init();
  }

  init() {
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.resize();
    window.addEventListener('resize', this.onResize);

    const count = window.innerWidth < 640 ? 48 : 85;
    this.flakes = Array.from({ length: count }, () => this.createFlake(true));

    activeBurstHandler = (x, y, burstCount = 28) => this.burst(x, y, burstCount);

    if (this.reducedMotion) {
      this.drawFrame(false);
    } else {
      this.rafId = requestAnimationFrame(() => this.animate());
    }
  }

  createFlake(randomizeY = false): Snowflake {
    const depth = Math.random() * 0.65 + 0.35;
    const warm = Math.random() < 0.22;

    return {
      x: Math.random() * (this.width || window.innerWidth),
      y: randomizeY ? Math.random() * (this.height || window.innerHeight) : -12,
      radius: (warm ? Math.random() * 1.6 + 0.9 : Math.random() * 2.1 + 1.0) * depth,
      speedY: (warm ? Math.random() * 0.45 + 0.2 : Math.random() * 0.85 + 0.35) * depth,
      swaySpeed: Math.random() * 0.018 + 0.006,
      swayAmp: Math.random() * 1.1 + 0.35,
      swayPhase: Math.random() * Math.PI * 2,
      opacity: (warm ? Math.random() * 0.45 + 0.3 : Math.random() * 0.48 + 0.28) * depth,
      warm,
      twinklePhase: Math.random() * Math.PI * 2,
      twinkleSpeed: Math.random() * 0.03 + 0.015,
    };
  }

  burst(x: number, y: number, count = 28) {
    if (this.reducedMotion) return;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const speed = Math.random() * 3.8 + 1.6;
      this.sparkles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.2,
        size: Math.random() * 4.5 + 2.5,
        alpha: 1,
        decay: Math.random() * 0.016 + 0.014,
        color: SPARKLE_COLORS[Math.floor(Math.random() * SPARKLE_COLORS.length)],
        rotation: Math.random() * Math.PI,
        rotationSpeed: (Math.random() - 0.5) * 0.14,
      });
    }
  }

  resize() {
    if (!this.canvas || !this.ctx) return;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    if (this.reducedMotion) this.drawFrame(false);
  }

  private drawStar(x: number, y: number, size: number, rotation: number, color: string, alpha: number) {
    if (!this.ctx) return;
    this.ctx.save();
    this.ctx.translate(x, y);
    this.ctx.rotate(rotation);
    this.ctx.globalAlpha = Math.max(0, alpha);
    this.ctx.fillStyle = color;
    this.ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      const ox = Math.cos(a) * size;
      const oy = Math.sin(a) * size;
      const ix = Math.cos(a + Math.PI / 4) * (size * 0.28);
      const iy = Math.sin(a + Math.PI / 4) * (size * 0.28);
      if (i === 0) this.ctx.moveTo(ox, oy);
      else this.ctx.lineTo(ox, oy);
      this.ctx.lineTo(ix, iy);
    }
    this.ctx.closePath();
    this.ctx.fill();
    this.ctx.restore();
  }

  private drawFrame(advance: boolean) {
    if (!this.ctx || !this.canvas) return;
    this.ctx.clearRect(0, 0, this.width, this.height);

    for (const f of this.flakes) {
      if (advance) {
        f.y += f.speedY;
        f.swayPhase += f.swaySpeed;
        f.twinklePhase += f.twinkleSpeed;
        f.x += Math.sin(f.swayPhase) * f.swayAmp * 0.35;

        if (f.y > this.height + f.radius + 6) Object.assign(f, this.createFlake(false));
        if (f.x < -12) f.x = this.width + 12;
        if (f.x > this.width + 12) f.x = -12;
      }

      const twinkle = 0.72 + 0.28 * Math.sin(f.twinklePhase);
      const alpha = f.opacity * twinkle;

      this.ctx.beginPath();
      this.ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
      this.ctx.fillStyle = f.warm
        ? `rgba(253, 230, 138, ${alpha})`
        : `rgba(241, 245, 255, ${alpha})`;
      this.ctx.fill();

      if (f.radius > 1.7) {
        this.ctx.beginPath();
        this.ctx.arc(f.x, f.y, f.radius * 2.2, 0, Math.PI * 2);
        this.ctx.fillStyle = f.warm
          ? `rgba(253, 230, 138, ${alpha * 0.18})`
          : `rgba(224, 242, 254, ${alpha * 0.14})`;
        this.ctx.fill();
      }
    }

    if (advance && this.sparkles.length > 0) {
      for (let i = this.sparkles.length - 1; i >= 0; i--) {
        const s = this.sparkles[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.06;
        s.vx *= 0.985;
        s.rotation += s.rotationSpeed;
        s.alpha -= s.decay;

        if (s.alpha <= 0) {
          this.sparkles.splice(i, 1);
          continue;
        }
        this.drawStar(s.x, s.y, s.size, s.rotation, s.color, s.alpha);
      }
    }
  }

  animate() {
    if (!this.isActive) return;
    this.drawFrame(true);
    this.rafId = requestAnimationFrame(() => this.animate());
  }

  destroy() {
    this.isActive = false;
    activeBurstHandler = null;
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.onResize);
  }
}
