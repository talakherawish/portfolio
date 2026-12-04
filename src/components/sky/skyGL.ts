/*
 * WebGL wrapper for the sky shader: one full-screen triangle, a set of
 * uniforms, and a render resolution capped at about a megapixel (the sky is
 * soft, so it is upscaled by the browser without visible loss).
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
// browser's upscale is barely visible; slow devices step down a level.
const PIXEL_BUDGETS = [400_000, 260_000, 170_000, 110_000];

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const sh = gl.createShader(type)!;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(sh) ?? "shader compile failed");
  }
  return sh;
}

export class SkyGL {
  private gl: WebGLRenderingContext;
  private loc: Record<string, WebGLUniformLocation | null> = {};
  private lost = false;
  private prog: WebGLProgram | null = null;
  private buf: WebGLBuffer | null = null;
  private level = 0;
  private cssW = 1;
  private cssH = 1;
  private slowFrames = 0;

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

  private init() {
    const gl = this.gl;
    const prog = gl.createProgram()!;
    this.prog = prog;
    gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER));
    gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(prog) ?? "shader link failed");
    }
    gl.useProgram(prog);

    // one triangle that covers the whole screen
    const buf = gl.createBuffer();
    this.buf = buf;
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const names = [
      "uRes", "uTime", "uPitch", "uYaw", "uTanV",
      "uZenith", "uMid", "uHorizon", "uSunGlow", "uCloudLit", "uCloudShade",
      "uSunDir", "uSunAlt", "uSunDisc", "uSunGlowAmt", "uMoonDir", "uMoonPhase", "uMoonAlpha",
      "uNight", "uStars", "uCover", "uHigh", "uHaze", "uFlash", "uWind", "uTravel",
    ];
    this.loc = {};
    for (const n of names) this.loc[n] = gl.getUniformLocation(prog, n);
  }

  /**
   * Feed the time between frames; after about a second's worth of frames
   * slower than ~40fps, drop to a lower resolution (never back up, to avoid
   * flicker). It reacts within a short burst of scrolling, which is when a
   * slow GPU falls behind, instead of waiting out two seconds of it.
   */
  reportFrame(ms: number) {
    if (this.level >= PIXEL_BUDGETS.length - 1) return;
    this.slowFrames = ms > 25 ? this.slowFrames + 1 : Math.max(0, this.slowFrames - 1);
    if (this.slowFrames > 40) {
      this.slowFrames = 0;
      this.level++;
      this.resize(this.cssW, this.cssH);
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
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  dispose() {
    this.canvas.removeEventListener("webglcontextlost", this.onLost);
    this.canvas.removeEventListener("webglcontextrestored", this.onRestored);
    // Free our resources but keep the context alive: the same canvas gets a
    // new SkyGL when the effect re-runs, and a lost context can't be reused.
    this.gl.deleteProgram(this.prog);
    this.gl.deleteBuffer(this.buf);
  }
}
