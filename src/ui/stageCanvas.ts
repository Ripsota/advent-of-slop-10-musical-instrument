import type { AudioStats } from '../audio/organEngine';

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  hue: string;
}

interface Star {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
  color: string;
}

export class GlamStageCanvas {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 0;
  private height = 0;
  private dpr = 1;
  private sparks: Spark[] = [];
  private stars: Star[] = [];
  private time = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not acquire 2D context for stage canvas');
    }
    this.ctx = context;
    this.initStars();
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  private initStars(): void {
    const colors = ['#ffd86b', '#ff4fd8', '#4ff6ff', '#ffffff'];
    this.stars = Array.from({ length: 68 }, (_, i) => ({
      x: Math.random(),
      y: Math.random() * 0.72,
      r: 0.7 + Math.random() * 1.8,
      phase: Math.random() * Math.PI * 2,
      speed: 0.9 + Math.random() * 2.2,
      color: colors[i % colors.length] ?? '#ffffff',
    }));
  }

  public resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  public spawnBurst(xPx: number, yPx: number, accent: 'gold' | 'magenta' | 'cyan', count = 10): void {
    const hueMap = {
      gold: '#ffd65c',
      magenta: '#ff42d0',
      cyan: '#3bf4ff',
    };
    const hue = hueMap[accent];
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.15;
      const speed = 1.4 + Math.random() * 4.4;
      this.sparks.push({
        x: xPx + (Math.random() - 0.5) * 14,
        y: yPx,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.6,
        life: 0,
        maxLife: 24 + Math.random() * 26,
        size: 1.5 + Math.random() * 2.8,
        hue,
      });
    }
    if (this.sparks.length > 260) {
      this.sparks.splice(0, this.sparks.length - 260);
    }
  }

  public render(stats: AudioStats, driveAmount: number, dtSec: number): void {
    this.time += dtSec;
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    ctx.clearRect(0, 0, w, h);

    // Subtle concert haze glow
    const energy = Math.min(1, stats.rms * 2.4);
    const bass = Math.min(1, stats.bass * 1.6);
    const treble = Math.min(1, stats.treble * 2.1);

    // Starlight glitter sky
    for (const star of this.stars) {
      const twinkle = 0.28 + 0.72 * (0.5 + 0.5 * Math.sin(this.time * star.speed + star.phase));
      ctx.globalAlpha = twinkle * (0.42 + treble * 0.45);
      ctx.fillStyle = star.color;
      ctx.beginPath();
      ctx.arc(star.x * w, star.y * h, star.r * (1 + treble * 0.4), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Sweeping glam rock spotlights
    const beams = [
      {
        originX: w * 0.14,
        angle: 0.36 + Math.sin(this.time * 0.55) * 0.22,
        spread: 0.14 + energy * 0.08,
        color: `rgba(255, 45, 175, ${0.1 + energy * 0.18})`,
      },
      {
        originX: w * 0.86,
        angle: -0.36 + Math.cos(this.time * 0.48) * 0.22,
        spread: 0.14 + energy * 0.08,
        color: `rgba(45, 240, 255, ${0.09 + treble * 0.17})`,
      },
      {
        originX: w * 0.5,
        angle: Math.sin(this.time * 0.35) * 0.15,
        spread: 0.19 + bass * 0.12,
        color: `rgba(255, 200, 70, ${0.07 + bass * 0.15 + driveAmount * 0.05})`,
      },
    ];

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const beam of beams) {
      const len = Math.max(w, h) * 1.25;
      const x1 = beam.originX + Math.sin(beam.angle - beam.spread) * len;
      const y1 = Math.cos(beam.angle - beam.spread) * len;
      const x2 = beam.originX + Math.sin(beam.angle + beam.spread) * len;
      const y2 = Math.cos(beam.angle + beam.spread) * len;

      const grad = ctx.createLinearGradient(beam.originX, -20, (x1 + x2) * 0.5, h * 0.85);
      grad.addColorStop(0, beam.color);
      grad.addColorStop(1, 'rgba(0,0,0,0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(beam.originX, -20);
      ctx.lineTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.closePath();
      ctx.fill();
    }

    // Audio-reactive stadium radial aura behind the organ
    const auraRadius = Math.min(w, h) * (0.34 + bass * 0.14);
    const aura = ctx.createRadialGradient(w * 0.5, h * 0.34, 10, w * 0.5, h * 0.34, auraRadius);
    aura.addColorStop(0, `rgba(255, 68, 204, ${0.12 + energy * 0.25})`);
    aura.addColorStop(0.55, `rgba(110, 45, 255, ${0.05 + bass * 0.14})`);
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, w, h);

    // Sparks / stage pyro
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i]!;
      s.life += 1;
      if (s.life >= s.maxLife) {
        this.sparks.splice(i, 1);
        continue;
      }
      s.x += s.vx;
      s.y += s.vy;
      s.vy -= 0.04; // warm rising sparks
      s.vx *= 0.985;
      const alpha = 1 - s.life / s.maxLife;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = s.hue;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size * (0.5 + alpha * 0.6), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }
}
