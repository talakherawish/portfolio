/*
 * WebGL wrapper for the sky shader: one full-screen triangle, a set of
 * uniforms, a small texture of random bytes for the cloud noise, and a
 * render resolution chosen from how long the GPU actually takes to draw it
 * (the sky is soft, so the browser's upscale costs no visible detail).
 */

import { FRAGMENT_SHADER, VERTEX_SHADER } from "./shader";
import type { RGB } from "./palette";

export interface SkyUniforms {
  time: number;
  pitch: number; // degrees
  yaw: number; // degrees, positive = west
  fov: number; // vertical, degrees
  zenith: RGB;
  mid: RGB;
  horizon: RGB;
  sunGlow: RGB;
  cloudLit: RGB;
  cloudShade: RGB;
  sunDir: [number, number, number];
  sunAlt: number;
  sunDisc: number;
  sunGlowAmt: number;
  moonDir: [number, number, number];
  moonPhase: number;
  moonAlpha: number;
  night: number;
  stars: number;
  cover: number;
  high: number;
  haze: number;
  flash: number;
  wind: [number, number];
  travel: number;
}

// Render-resolution budgets in pixels, best first. The sky is soft, so the
// browser's upscale is barely visible.
const PIXEL_BUDGETS = [400_000, 300_000, 220_000, 160_000, 110_000];

// How much GPU time the sky may take per frame. The page itself (scrolling,
// text, the rain) needs the rest of the ~16ms; on an integrated GPU a cloudy
// sky at full budget took ~10ms, which is what made scrolling stutter.
const GPU_TARGET_MS = 4;

const NOISE_SIZE = 256; // keep in step with the 256.0 in the shader

/** EXT_disjoint_timer_query, which the DOM typings don't describe. */
interface TimerQueryExt {
  TIME_ELAPSED_EXT: number;
  GPU_DISJOINT_EXT: number;
  QUERY_RESULT_EXT: number;
  QUERY_RESULT_AVAILABLE_EXT: number;
  createQueryEXT(): WebGLQuery | null;
  deleteQueryEXT(q: WebGLQuery | null): void;
  beginQueryEXT(target: number, q: WebGLQuery): void;
  endQueryEXT(target: number): void;
  getQueryObjectEXT(q: WebGLQuery, pname: number): number | boolean;
}

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const sh = gl.createShader(type)!;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(sh);
    gl.deleteShader(sh);
    throw new Error(log ?? "shader compile failed");
  }
  return sh;
}

export class SkyGL {
  private gl: WebGLRenderingContext;
  private loc: Record<string, WebGLUniformLocation | null> = {};
  private lost = false;
  private prog: WebGLProgram | null = null;
  private buf: WebGLBuffer | null = null;
  private noiseTex: WebGLTexture | null = null;
  private level = 0;
  private cssW = 1;
  private cssH = 1;
  private slowFrames = 0;

  // GPU timing
  private timer: TimerQueryExt | null = null;
  private query: WebGLQuery | null = null;
  private gpuMs = 0; // running average for the current level
  private samples = 0; // since the last level change
  private fitsAbove = 0; // samples in a row that say the level above would fit

  /** Throws if WebGL is unavailable, so the caller can fall back. */
  constructor(private canvas: HTMLCanvasElement) {
    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      depth: false,
      preserveDrawingBuffer: false,
    });
    if (!gl) throw new Error("WebGL unavailable");
    this.gl = gl;
    canvas.addEventListener("webglcontextlost", this.onLost);
    canvas.addEventListener("webglcontextrestored", this.onRestored);
    this.init();
  }

  private onLost = (e: Event) => {
    e.preventDefault();
    this.lost = true;
  };

  private onRestored = () => {
    this.init();
    this.lost = false;
  };

  /** Link the sky program, with texture noise if the GPU can sample it safely. */
  private link(texNoise: boolean) {
    const gl = this.gl;
    const header = texNoise
      ? "#extension GL_EXT_shader_texture_lod : enable\n#define TEX_NOISE\n"
      : "";
    const vs = compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compile(gl, gl.FRAGMENT_SHADER, header + FRAGMENT_SHADER);
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      const log = gl.getProgramInfoLog(prog);
      gl.deleteProgram(prog);
      throw new Error(log ?? "shader link failed");
    }
    return prog;
  }

  private init() {
    const gl = this.gl;

    // Extensions belong to the context, so they're fetched again after a loss
    const lod = !!gl.getExtension("EXT_shader_texture_lod");
    this.timer = gl.getExtension("EXT_disjoint_timer_query") as TimerQueryExt | null;
    this.query = null;

    let prog: WebGLProgram;
    let texNoise = lod;
    try {
      prog = this.link(texNoise);
    } catch {
      texNoise = false;
      prog = this.link(false);
    }
    this.prog = prog;
    gl.useProgram(prog);

    // one triangle that covers the whole screen
    const buf = gl.createBuffer();
    this.buf = buf;
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    // Random bytes, blended by the texture unit into smooth value noise
    if (texNoise) {
      const data = new Uint8Array(NOISE_SIZE * NOISE_SIZE);
      crypto.getRandomValues(data);
      const tex = gl.createTexture();
      this.noiseTex = tex;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, NOISE_SIZE, NOISE_SIZE, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, data);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
      gl.uniform1i(gl.getUniformLocation(prog, "uNoise"), 0);
    }

    const names = [
      "uRes", "uTime", "uPitch", "uYaw", "uTanV",
      "uZenith", "uMid", "uHorizon", "uSunGlow", "uCloudLit", "uCloudShade",
      "uSunDir", "uSunAlt", "uSunDisc", "uSunGlowAmt", "uMoonDir", "uMoonPhase", "uMoonAlpha",
      "uNight", "uStars", "uCover", "uHigh", "uHaze", "uFlash", "uWind", "uTravel",
    ];
    this.loc = {};
    for (const n of names) this.loc[n] = gl.getUniformLocation(prog, n);
  }

  private setLevel(level: number) {
    this.level = level;
    this.gpuMs = 0;
    this.samples = 0;
    this.fitsAbove = 0;
    this.resize(this.cssW, this.cssH);
  }

  /**
   * One GPU timing of a sky frame. Drops a level once the sky costs clearly
   * more than its share, and climbs back only after many seconds in which
   * the level above would have fitted comfortably (a clear sky after the
   * rain), so the resolution never flickers between two levels.
   */
  private gpuSample(ms: number) {
    this.samples++;
    this.gpuMs = this.samples === 1 ? ms : this.gpuMs + (ms - this.gpuMs) * 0.1;
    if (this.samples < 30) return;
    if (this.gpuMs > GPU_TARGET_MS * 1.25 && this.level < PIXEL_BUDGETS.length - 1) {
      this.setLevel(this.level + 1);
      return;
    }
    if (this.level > 0) {
      const above = this.gpuMs * (PIXEL_BUDGETS[this.level - 1] / PIXEL_BUDGETS[this.level]);
      this.fitsAbove = above < GPU_TARGET_MS * 0.8 ? this.fitsAbove + 1 : 0;
      if (this.fitsAbove > 400) this.setLevel(this.level - 1);
    }
  }

  /** Read back the last timing, if it is ready. */
  private collectTiming() {
    const t = this.timer;
    const q = this.query;
    if (!t || !q) return;
    if (!t.getQueryObjectEXT(q, t.QUERY_RESULT_AVAILABLE_EXT)) return;
    const disjoint = this.gl.getParameter(t.GPU_DISJOINT_EXT);
    const ns = t.getQueryObjectEXT(q, t.QUERY_RESULT_EXT) as number;
    t.deleteQueryEXT(q);
    this.query = null;
    if (!disjoint) this.gpuSample(ns / 1e6);
  }

  /**
   * Feed the time between frames. Only used where the GPU can't be timed
   * directly: after about a second's worth of frames slower than ~40fps,
   * drop to a lower resolution (never back up, to avoid flicker).
   */
  reportFrame(ms: number) {
    if (this.timer || this.level >= PIXEL_BUDGETS.length - 1) return;
    this.slowFrames = ms > 25 ? this.slowFrames + 1 : Math.max(0, this.slowFrames - 1);
    if (this.slowFrames > 40) {
      this.slowFrames = 0;
      this.setLevel(this.level + 1);
    }
  }

  resize(cssW: number, cssH: number) {
    this.cssW = cssW;
    this.cssH = cssH;
    const scale = Math.min(1, Math.sqrt(PIXEL_BUDGETS[this.level] / (cssW * cssH)));
    this.canvas.width = Math.max(1, Math.round(cssW * scale));
    this.canvas.height = Math.max(1, Math.round(cssH * scale));
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  }

  render(u: SkyUniforms) {
    if (this.lost) return;
    const gl = this.gl;
    const L = this.loc;
    const c3 = (name: string, c: RGB) => gl.uniform3f(L[name], c[0] / 255, c[1] / 255, c[2] / 255);

    gl.uniform2f(L.uRes, this.canvas.width, this.canvas.height);
    gl.uniform1f(L.uTime, u.time);
    gl.uniform1f(L.uPitch, u.pitch);
    gl.uniform1f(L.uYaw, u.yaw);
    gl.uniform1f(L.uTanV, Math.tan(((u.fov / 2) * Math.PI) / 180));
    c3("uZenith", u.zenith);
    c3("uMid", u.mid);
    c3("uHorizon", u.horizon);
    c3("uSunGlow", u.sunGlow);
    c3("uCloudLit", u.cloudLit);
    c3("uCloudShade", u.cloudShade);
    gl.uniform3f(L.uSunDir, ...u.sunDir);
    gl.uniform1f(L.uSunAlt, u.sunAlt);
    gl.uniform1f(L.uSunDisc, u.sunDisc);
    gl.uniform1f(L.uSunGlowAmt, u.sunGlowAmt);
    gl.uniform3f(L.uMoonDir, ...u.moonDir);
    gl.uniform1f(L.uMoonPhase, u.moonPhase);
    gl.uniform1f(L.uMoonAlpha, u.moonAlpha);
    gl.uniform1f(L.uNight, u.night);
    gl.uniform1f(L.uStars, u.stars);
    gl.uniform1f(L.uCover, u.cover);
    gl.uniform1f(L.uHigh, u.high);
    gl.uniform1f(L.uHaze, u.haze);
    gl.uniform1f(L.uFlash, u.flash);
    gl.uniform2f(L.uWind, u.wind[0], u.wind[1]);
    gl.uniform1f(L.uTravel, u.travel);

    // Time this draw unless the previous timing is still on its way back
    this.collectTiming();
    const t = this.timer;
    const q = t && !this.query ? t.createQueryEXT() : null;
    if (t && q) t.beginQueryEXT(t.TIME_ELAPSED_EXT, q);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (t && q) {
      t.endQueryEXT(t.TIME_ELAPSED_EXT);
      this.query = q;
    }
  }

  dispose() {
    this.canvas.removeEventListener("webglcontextlost", this.onLost);
    this.canvas.removeEventListener("webglcontextrestored", this.onRestored);
    // Free our resources but keep the context alive: the same canvas gets a
    // new SkyGL when the effect re-runs, and a lost context can't be reused.
    if (this.query) this.timer?.deleteQueryEXT(this.query);
    this.gl.deleteProgram(this.prog);
    this.gl.deleteBuffer(this.buf);
    this.gl.deleteTexture(this.noiseTex);
  }
}
