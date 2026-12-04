/*
 * The rain layer as LiveSky sees it: tell it the size and the weather, and
 * it falls. Where the browser can hand a canvas to a worker it is drawn
 * there, on its own clock; otherwise it is drawn here, from LiveSky's loop.
 */

import { PrecipLayer, type PrecipState } from "./precip";
import type { RainMessage } from "./precip.worker";

export interface Rain {
  resize(w: number, h: number, dpr: number): void;
  /** Called every sky frame; dt in seconds. */
  update(state: PrecipState, dt: number, now: number): void;
  /** Stop showing anything (the canvas may be reused by the next Rain). */
  dispose(): void;
}

// A canvas can be handed to a worker only once, and in development React
// mounts every effect twice, so the worker stays with its canvas for good
const workers = new WeakMap<HTMLCanvasElement, Worker>();

function sameState(a: PrecipState | null, b: PrecipState) {
  return (
    !!a &&
    a.precip === b.precip &&
    a.intensity === b.intensity &&
    a.windKmh === b.windKmh &&
    a.reduced === b.reduced &&
    Math.abs(a.night - b.night) < 0.01
  );
}

function workerRain(canvas: HTMLCanvasElement): Rain | null {
  let worker = workers.get(canvas);
  if (!worker) {
    if (typeof Worker === "undefined" || !("transferControlToOffscreen" in canvas)) return null;
    try {
      worker = new Worker(new URL("./precip.worker.ts", import.meta.url), { type: "module" });
      const offscreen = canvas.transferControlToOffscreen();
      const init: RainMessage = {
        type: "init",
        canvas: offscreen,
        w: window.innerWidth,
        h: window.innerHeight,
        dpr: window.devicePixelRatio || 1,
      };
      worker.postMessage(init, [offscreen]);
      workers.set(canvas, worker);
    } catch {
      worker?.terminate();
      return null;
    }
  }
  const w = worker;
  const post = (m: RainMessage) => w.postMessage(m);
  let sent: PrecipState | null = null;
  return {
    resize: (width, height, dpr) => post({ type: "resize", w: width, h: height, dpr }),
    // Only changes cross over: the weather every twenty minutes, the
    // night as the sun goes down. The drops themselves never wait on us.
    update: (state) => {
      if (sameState(sent, state)) return;
      sent = { ...state };
      post({ type: "state", state: sent });
    },
    dispose: () => {
      if (sent) post({ type: "state", state: { ...sent, precip: "none", intensity: 0 } });
    },
  };
}

function mainThreadRain(canvas: HTMLCanvasElement): Rain {
  const layer = new PrecipLayer(canvas);
  return {
    resize: (w, h, dpr) => layer.resize(w, h, dpr),
    update: (state, dt, now) => layer.draw(state, dt, now),
    dispose: () => layer.draw({ precip: "none", intensity: 0, windKmh: 0, night: 0, reduced: true }, 0, 0),
  };
}

export function createRain(canvas: HTMLCanvasElement): Rain {
  return workerRain(canvas) ?? mainThreadRain(canvas);
}
