/*
 * The rain, drawn off the main thread. The page hands this worker its rain
 * canvas once and then only sends the weather when it changes; the worker
 * runs its own animation frames, so the drops keep falling at the same pace
 * however busy the page is with scrolling, layout or anything else.
 */

import { PrecipLayer, type PrecipState } from "./precip";

export type RainMessage =
  | { type: "init"; canvas: OffscreenCanvas; w: number; h: number; dpr: number }
  | { type: "resize"; w: number; h: number; dpr: number }
  | { type: "state"; state: PrecipState };

let layer: PrecipLayer | null = null;
let state: PrecipState | null = null;
let last = 0;
let drawnStill = false; // reduced motion: one frame per change is enough

const nextFrame: (cb: (now: number) => void) => void =
  typeof self.requestAnimationFrame === "function"
    ? (cb) => self.requestAnimationFrame(cb)
    : (cb) => setTimeout(() => cb(performance.now()), 16);

function frame(now: number) {
  nextFrame(frame);
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!layer || !state) return;
  if (state.reduced) {
    if (drawnStill) return;
    drawnStill = true;
  }
  layer.draw(state, dt, now);
}

self.onmessage = (e: MessageEvent<RainMessage>) => {
  const m = e.data;
  if (m.type === "init") {
    layer = new PrecipLayer(m.canvas);
    layer.resize(m.w, m.h, m.dpr);
    last = performance.now();
    nextFrame(frame);
  } else if (m.type === "resize") {
    layer?.resize(m.w, m.h, m.dpr);
    drawnStill = false;
  } else {
    state = m.state;
    drawnStill = false;
  }
};
