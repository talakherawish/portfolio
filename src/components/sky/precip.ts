/*
 * Rain and snow on a transparent 2D canvas above the sky, plus the timing of
 * lightning flashes (the flash itself lights up the clouds in the shader).
 * Particles also move with page scroll, so they feel like part of the scene.
 */

import { clamp } from "./palette";
import type { Precip } from "./weather";

interface Drop {
  x: number; // 0..1
  y: number; // 0..1
  len: number;
  speed: number;
  phase: number;
}

export class PrecipLayer {
  private ctx: CanvasRenderingContext2D;
  private w = 0;
  private h = 0;
  private dpr = 1;
  private drops: Drop[] = [];
  private pulses: { start: number; peak: number }[] = [];
  private nextFlash = 0;
  private cleared = true;

  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext("2d")!;
    for (let i = 0; i < 420; i++) {
      this.drops.push({
        x: Math.random(),
        y: Math.random(),
        len: 0.6 + Math.random() * 0.8,
        speed: 0.75 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  resize(cssW: number, cssH: number, dpr: number) {
    this.dpr = Math.min(dpr, 1.5);
    this.w = cssW;
    this.h = cssH;
    this.canvas.width = Math.round(cssW * this.dpr);
    this.canvas.height = Math.round(cssH * this.dpr);
    this.cleared = true;
  }

  /** Lightning brightness for this moment, 0..~0.6. */
  flash(thunder: boolean, now: number, enabled: boolean) {
    if (!thunder || !enabled) {
      this.pulses = [];
      return 0;
    }
    if (now >= this.nextFlash) {
      if (this.nextFlash !== 0) {
        this.pulses = [
          { start: now, peak: 0.35 },
          { start: now + 140, peak: 0.55 },
        ];
        if (Math.random() < 0.4) this.pulses.push({ start: now + 420, peak: 0.3 });
      }
      this.nextFlash = now + 7000 + Math.random() * 9000;
    }
    let a = 0;
    for (const p of this.pulses) {
      if (now >= p.start) a = Math.max(a, p.peak * Math.exp(-(now - p.start) / 120));
    }
    return a;
  }

  draw(opts: {
    precip: Precip;
    intensity: number; // eased 0..1
    windKmh: number;
    night: number;
    dt: number; // seconds, 0 when motion is reduced
    scrollDelta: number; // px scrolled since last frame
    now: number;
  }) {
    const { ctx, w, h } = this;
    if (opts.intensity < 0.02 || opts.precip === "none") {
      if (!this.cleared) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.cleared = true;
      }
      return;
    }
    this.cleared = false;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const count = Math.round(this.drops.length * opts.intensity);
    // scrolling down carries the particles up the screen, a bit slower than the page
    const lift = (opts.scrollDelta * 0.45) / h;
    const wrap = (d: Drop) => {
      if (d.y > 1.05) {
        d.y -= 1.1;
        d.x = (d.x + 0.37) % 1;
      } else if (d.y < -0.05) {
        d.y += 1.1;
      }
    };

    if (opts.precip === "snow") {
      ctx.fillStyle = `rgba(255,255,255,${0.85 - opts.night * 0.25})`;
      const t = opts.now / 1000;
      for (let i = 0; i < count; i++) {
        const d = this.drops[i];
        d.y += (0.035 + d.speed * 0.03) * opts.dt - lift;
        wrap(d);
        const sway = Math.sin(t * 0.8 + d.phase) * 18;
        const drift = (opts.windKmh / 40) * d.y * 60;
        const x = ((((d.x * w + sway + drift) % (w + 40)) + w + 40) % (w + 40)) - 20;
        ctx.beginPath();
        ctx.arc(x, d.y * h, 1 + d.len * 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }

    const drizzle = opts.precip === "drizzle";
    const slant = clamp(opts.windKmh / 60, 0, 0.45);
    const fall = (drizzle ? 0.9 : 1.5) * h;
    ctx.strokeStyle = `rgba(205,218,236,${drizzle ? 0.32 : 0.52 - opts.night * 0.12})`;
    ctx.lineWidth = drizzle ? 0.8 : 1.3;
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const d = this.drops[i];
      d.y += (fall * d.speed * opts.dt) / h - lift;
      wrap(d);
      const len = (drizzle ? 8 : 18) * d.len + (drizzle ? 0 : 8);
      const y = d.y * h;
      const x = (((d.x * w + y * slant) % w) + w) % w;
      ctx.moveTo(x, y);
      ctx.lineTo(x - len * slant, y - len);
    }
    ctx.stroke();
  }
}
