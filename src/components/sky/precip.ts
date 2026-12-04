/*
 * Rain and snow on a transparent 2D canvas above the sky, plus the timing of
 * lightning flashes (the flash itself lights up the clouds in the shader).
 * The weather falls at its own pace and pays no attention to the page: it is
 * between you and the scene rather than part of it, so scrolling never slows
 * it, lifts it or stops it. Where the browser allows, the layer is drawn in
 * a worker (precip.worker.ts) on a canvas of its own, so not even a busy
 * page can hold up a single drop.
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

/** What the rain layer needs to know; the same whether drawn here or in the worker. */
export interface PrecipState {
  precip: Precip;
  intensity: number; // target 0..1, eased by the layer itself
  windKmh: number;
  night: number;
  reduced: boolean; // reduced motion: the drops stand still
}

/** Timing of lightning flashes, for the shader to light the clouds with. */
export class Lightning {
  private pulses: { start: number; peak: number }[] = [];
  private nextFlash = 0;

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
}

export class PrecipLayer {
  private ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
  private w = 0;
  private h = 0;
  private dpr = 1;
  private drops: Drop[] = [];
  private cleared = true;
  private shown = -1; // eased intensity; -1 until the first weather arrives

  constructor(private canvas: HTMLCanvasElement | OffscreenCanvas) {
    this.ctx = canvas.getContext("2d") as CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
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
    // Rain is soft by nature, so it is drawn at one device pixel per CSS
    // pixel however dense the screen is: a quarter of the fill on a retina
    // display, and no one can tell
    this.dpr = Math.min(dpr, 1);
    this.w = cssW;
    this.h = cssH;
    this.canvas.width = Math.round(cssW * this.dpr);
    this.canvas.height = Math.round(cssH * this.dpr);
    this.cleared = true;
  }

  /** Draw one frame; dt in seconds since the last one. */
  draw(state: PrecipState, dt: number, now: number) {
    // The first report shows at once; later changes ease in over a few seconds
    const target = state.precip === "none" ? 0 : state.intensity;
    const k = this.shown < 0 || state.reduced ? 1 : 1 - Math.exp(-dt * 0.7);
    this.shown = this.shown < 0 ? target : this.shown + (target - this.shown) * k;
    const opts = {
      precip: state.precip,
      intensity: this.shown,
      windKmh: state.windKmh,
      night: state.night,
      dt: state.reduced ? 0 : dt,
      now,
    };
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
    ctx.lineCap = "round";
    const count = Math.round(this.drops.length * opts.intensity);
    const wrap = (d: Drop) => {
      if (d.y > 1.05) {
        d.y -= 1.1;
        d.x = (d.x + 0.37) % 1;
      }
    };

    if (opts.precip === "snow") {
      ctx.fillStyle = `rgba(255,255,255,${0.8 - opts.night * 0.25})`;
      const t = opts.now / 1000;
      for (let i = 0; i < count; i++) {
        const d = this.drops[i];
        d.y += (0.035 + d.speed * 0.03) * opts.dt;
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
    const fall = (drizzle ? 0.8 : 1.25) * h;
    // Three depths, far to near: the distant rain is short, slow and barely
    // there, the near rain longer and brighter. Each depth is a single path,
    // so the whole shower costs three strokes a frame, and the softness comes
    // from low opacity and rounded ends rather than from drawing more of it.
    for (let b = 0; b < 3; b++) {
      const near = b / 2; // 0 far, 1 near
      const depth = 0.6 + near * 0.4;
      const alpha =
        ((drizzle ? 0.1 : 0.14) + near * (drizzle ? 0.07 : 0.13)) *
        (1 - opts.night * 0.2);
      // Fading in over the first stretch keeps the shower from beginning on a
      // hard line across the top of the window
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, `rgba(216,228,245,${alpha * 0.15})`);
      g.addColorStop(0.14, `rgba(216,228,245,${alpha})`);
      g.addColorStop(1, `rgba(216,228,245,${alpha})`);
      ctx.strokeStyle = g;
      ctx.lineWidth = 0.8 + near * 0.6;
      ctx.beginPath();
      for (let i = b; i < count; i += 3) {
        const d = this.drops[i];
        d.y += (fall * depth * d.speed * opts.dt) / h;
        wrap(d);
        const len = ((drizzle ? 5 : 9) + near * (drizzle ? 5 : 11)) * (0.7 + d.len * 0.5);
        const y = d.y * h;
        const x = (((d.x * w + y * slant) % w) + w) % w;
        ctx.moveTo(x, y);
        ctx.lineTo(x - len * slant, y - len);
      }
      ctx.stroke();
    }
  }
}
