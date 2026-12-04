"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { getMoonIllumination, getMoonPosition, getPosition } from "suncalc";
import { clamp, clearSky, mix, RGB, rgba, skyColors, smoothstep } from "./palette";
import { Lightning } from "./precip";
import { createRain } from "./rain";
import { SkyGL } from "./skyGL";
import { CLEAR, useWeather } from "./weather";

/** Read a URL query parameter without a hydration mismatch (null on the server). */
export function useSearchParam(name: string): string | null {
  const search = useSyncExternalStore(
    () => () => {},
    () => window.location.search,
    () => "",
  );
  return new URLSearchParams(search).get(name);
}

/*
 * A live sky behind the page: the real sun, moon, stars and weather for one
 * place. Astronomy is computed on the device (suncalc), the weather comes
 * from Open-Meteo every 20 minutes, and the sky itself is a WebGL shader.
 *
 * The page is a camera: scrolling carries you forward under the clouds and
 * tilts the view toward the horizon; the mouse turns it slightly.
 *
 * Preview other conditions with URL parameters:
 *   ?sky-time=18:30        local time at the sky's location (keeps ticking)
 *   ?sky-speed=600         fast-forward the clock (600 = one day in 2.4 min)
 *   ?sky-weather=storm     clear | cloudy | overcast | fog | drizzle | rain | snow | storm
 */

/** Where the sky (and Tala) is */
export const SKY_LAT = 31.9038;
export const SKY_LON = 35.2034;
export const SKY_TIME_ZONE = "Asia/Hebron";

interface LiveSkyProps {
  lat?: number;
  lon?: number;
  timeZone?: string;
}

// Camera: elevation of the bottom edge of the screen at the top of the page,
// and at the bottom of the page. It stops just above the horizon: drop below
// it and the last screenful ends on a flat, empty band of ground.
const BOTTOM_ELEV_START = 12;
const BOTTOM_ELEV_END = 1.5;
// The camera faces a little west of south, so the midday sun sits to the
// left of the hero heading instead of right behind it.
const BASE_YAW = 18;
// Forward travel per scrolled pixel, in cloud-layer units.
const TRAVEL_PER_PX = 0.0012;

const RAD = Math.PI / 180;

/** WCAG relative luminance of an sRGB colour (0 black .. 1 white). */
function luminance(c: RGB) {
  const lin = (v: number) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
}

/**
 * Direction vector (x = west, y = up, z = south) for a body at a suncalc
 * azimuth (degrees from north) and altitude. The view faces south, and the
 * azimuth is squeezed so most of the sun's daily path fits on screen.
 */
function bodyDir(azFromNorth: number, alt: number): [number, number, number] {
  const az = (azFromNorth - 180) * 0.42 * RAD;
  const a = alt * RAD;
  return [Math.sin(az) * Math.cos(a), Math.sin(a), Math.cos(az) * Math.cos(a)];
}

/** Minutes east of UTC for a time zone at a given instant, e.g. 120 for UTC+2. */
function tzOffsetMinutes(timeZone: string, at: Date) {
  const name = new Intl.DateTimeFormat("en-US", { timeZone, timeZoneName: "shortOffset" })
    .formatToParts(at)
    .find((p) => p.type === "timeZoneName")?.value;
  const m = name?.match(/GMT([+-])(\d+)(?::(\d+))?/);
  if (!m) return 0;
  return (m[1] === "-" ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3] ?? 0));
}

/** Milliseconds to add to the real clock so it reads `hhmm` at the location today. */
export function clockShift(hhmm: string, timeZone: string) {
  const m = hhmm.match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return 0;
  const now = new Date();
  const offset = tzOffsetMinutes(timeZone, now);
  const local = new Date(now.getTime() + offset * 60000); // wall clock as UTC fields
  const target = Date.UTC(
    local.getUTCFullYear(),
    local.getUTCMonth(),
    local.getUTCDate(),
    Number(m[1]),
    Number(m[2]),
  );
  return target - offset * 60000 - now.getTime();
}

export default function LiveSky({
  lat = SKY_LAT,
  lon = SKY_LON,
  timeZone = SKY_TIME_ZONE,
}: LiveSkyProps) {
  const skyRef = useRef<HTMLCanvasElement>(null);
  const precipRef = useRef<HTMLCanvasElement>(null);
  const skyTimeParam = useSearchParam("sky-time");
  const skySpeedParam = useSearchParam("sky-speed");
  const weather = useWeather(lat, lon, useSearchParam("sky-weather"));
  const weatherRef = useRef(weather);
  useEffect(() => {
    weatherRef.current = weather;
  }, [weather]);

  useEffect(() => {
    const skyCanvas = skyRef.current;
    const precipCanvas = precipRef.current;
    if (!skyCanvas || !precipCanvas) return;

    let sky: SkyGL | null = null;
    try {
      sky = new SkyGL(skyCanvas);
    } catch (err) {
      // no WebGL (or the shader failed): fall back to a CSS gradient below
      console.warn("LiveSky: using a plain gradient instead of WebGL.", err);
      sky = null;
    }
    // Rain falls on its own clock, in a worker where the browser allows
    const rain = createRain(precipCanvas);
    const lightning = new Lightning();

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = motionQuery.matches;
    const onMotionChange = () => (reduced = motionQuery.matches);
    motionQuery.addEventListener("change", onMotionChange);

    let vw = 0;
    let vh = 0;
    const resize = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      sky?.resize(vw, vh);
      rain.resize(vw, vh, window.devicePixelRatio || 1);
    };
    resize();
    window.addEventListener("resize", resize);

    // The page height, kept up to date by an observer instead of being read
    // every frame: reading scrollHeight in the loop forces a synchronous
    // layout whenever anything on the page has changed since the last one.
    let docH = document.documentElement.scrollHeight;
    const sizeObserver = new ResizeObserver(() => {
      docH = document.documentElement.scrollHeight;
    });
    sizeObserver.observe(document.body);

    // pointer position, -1..1, eased in the loop
    let mouseX = 0;
    let mouseY = 0;
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mouseX = (e.clientX / vw - 0.5) * 2;
      mouseY = (e.clientY / vh - 0.5) * 2;
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    const shift = clockShift(skyTimeParam ?? "", timeZone);
    const speed = Math.max(1, Number(skySpeedParam) || 1);
    const start = Date.now();
    const skyTime = () => new Date(start + shift + (Date.now() - start) * speed);

    const astro = { sunAlt: 0, sunAz: 180, moonAlt: -90, moonAz: 180, moonPhase: 0 };
    const updateAstro = () => {
      const date = skyTime();
      const sun = getPosition(date, lat, lon);
      const moon = getMoonPosition(date, lat, lon);
      astro.sunAlt = sun.altitude;
      astro.sunAz = sun.azimuth;
      astro.moonAlt = moon.altitude;
      astro.moonAz = moon.azimuth;
      astro.moonPhase = getMoonIllumination(date).phase;
    };

    // Text colours flip once the sky is dark enough (see globals.css).
    const root = document.documentElement;
    // Night text once the sun is well down, or earlier whenever the sky behind
    // the text is already too dark for dark text: twilight, or a heavy storm.
    // A gap between the two brightness thresholds stops it flickering.
    const setTheme = (sunAlt: number, bgLum: number) => {
      const isNight = root.dataset.sky === "night";
      const tooDark = bgLum < (isNight ? 0.24 : 0.2);
      const night = sunAlt < -4 || ((sunAlt < 3 || atm.storm > 0.6) && tooDark);
      const mode = night ? "night" : "day";
      if (root.dataset.sky !== mode) root.dataset.sky = mode;
    };

    // eased state
    const cam = { scroll: window.scrollY, mx: 0, my: 0 };
    const atm = { cover: 0, high: 0, sky: 0, storm: 0, haze: 0 };
    const wind: [number, number] = [0, 0];
    let hadWeather = false;
    let snap = true;
    let themeDue = true;

    let raf = 0;
    let last = performance.now();
    let lastAstro = -Infinity;
    let lastStatic = -Infinity;
    let skyTop = "";
    const bornAt = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      // reduced motion: a still sky, redrawn once a second as the light changes
      if (reduced && now - lastStatic < 1000) return;
      // Skip every other refresh on fast screens (120Hz and up), so the sky
      // draws at 60-80 frames a second instead of costing two to two and a
      // half times as much for clouds that drift too slowly to tell. Screens
      // up to ~90Hz still get every frame.
      if (!reduced && now - lastStatic < 11) return;
      lastStatic = now;

      // (not while the page is still loading, when every frame is slow)
      if (!reduced && document.visibilityState === "visible" && now - bornAt > 2500) {
        sky?.reportFrame(now - last);
      }
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const move = reduced ? 0 : dt;

      if (speed > 1 || now - lastAstro > 1000) {
        updateAstro();
        lastAstro = now;
        themeDue = true;
      }

      // weather eases over a few seconds, except the first report
      const real = weatherRef.current;
      if (!hadWeather && real) {
        hadWeather = true;
        snap = true;
      }
      const wx = real ?? CLEAR;
      const k = snap || reduced ? 1 : 1 - Math.exp(-dt * 0.7);
      snap = false;
      const ease = (key: keyof typeof atm, target: number) => {
        atm[key] += (target - atm[key]) * k;
      };
      ease("cover", wx.cloudCover * (1 - wx.highCloudShare * 0.4));
      ease("high", Math.min(1, wx.cloudCover * 1.3) * wx.highCloudShare);
      // total sky obscuration (low + high), used for greying the gradient
      ease("sky", wx.cloudCover);
      ease("storm", wx.thunder ? 1 : wx.precip === "none" ? 0 : wx.intensity * 0.7);
      ease("haze", wx.fog ? 0.9 : clamp(1 - wx.visibility / 20000) * 0.6);

      // camera follows scroll and pointer smoothly
      const maxScroll = Math.max(1, docH - vh);
      const ks = reduced ? 1 : 1 - Math.exp(-dt * 7);
      cam.scroll += (window.scrollY - cam.scroll) * ks;
      const km = 1 - Math.exp(-dt * 2.5);
      cam.mx += ((reduced ? 0 : mouseX) - cam.mx) * km;
      cam.my += ((reduced ? 0 : mouseY) - cam.my) * km;
      const page = reduced ? 0 : clamp(cam.scroll / maxScroll);

      // vertical field of view: moderate on wide screens, taller on phones
      const fov = clamp((55 * (vh / vw)) / 0.6, 50, 80);
      const bottomElev = BOTTOM_ELEV_START + (BOTTOM_ELEV_END - BOTTOM_ELEV_START) * page;

      const windSpeed = 0.002 + wx.windKmh * 0.0005;
      wind[0] += windSpeed * move;
      wind[1] += windSpeed * 0.25 * move;

      const colors = skyColors(astro.sunAlt, {
        cloudCover: atm.sky,
        haze: atm.haze,
        storm: atm.storm,
      });
      if (themeDue) {
        themeDue = false;
        // the sky behind mid-screen text: between the mid and zenith colours,
        // lightened or darkened by however much cloud is in the way
        const sky = mix(colors.mid, colors.zenith, 0.35);
        const cloud = mix(colors.cloudShade, colors.cloudLit, 0.6);
        setTheme(astro.sunAlt, luminance(mix(sky, cloud, atm.cover * 0.5)));
        // The colour at the very top of the screen, handed to CSS so the
        // floating clock and links sit on the sky's own colour rather than a bar
        // Only when it changes: a new value on the root element sends the
        // whole document through style recalculation
        const top = rgba(mix(colors.zenith, cloud, atm.cover * 0.45), 0.82);
        if (top !== skyTop) {
          skyTop = top;
          root.style.setProperty("--sky-top", top);
        }
      }
      const daylight = smoothstep(-6, 8, astro.sunAlt);
      const flash = lightning.flash(wx.thunder, now, !reduced);

      if (sky) {
        sky.render({
          time: reduced ? 0 : now / 1000,
          pitch: bottomElev + fov / 2 - cam.my * 1.5,
          yaw: BASE_YAW + cam.mx * 3,
          fov,
          ...colors,
          sunDir: bodyDir(astro.sunAz, astro.sunAlt),
          sunAlt: astro.sunAlt,
          sunDisc: smoothstep(-1.5, 0.5, astro.sunAlt) * (1 - atm.storm) * (1 - atm.haze * 0.7),
          sunGlowAmt:
            smoothstep(-10, 0, astro.sunAlt) * (1 - atm.storm * 0.6) * (1 - atm.cover * 0.35),
          moonDir: bodyDir(astro.moonAz, astro.moonAlt),
          moonPhase: astro.moonPhase,
          moonAlpha:
            (astro.moonAlt > -2 ? 1 : 0) *
            (1 - daylight * 0.6) *
            (1 - atm.storm) *
            (1 - atm.haze * 0.6),
          night: 1 - smoothstep(-8, 2, astro.sunAlt),
          stars: smoothstep(-4, -14, astro.sunAlt) * (1 - atm.haze),
          cover: atm.cover,
          high: atm.high,
          haze: atm.haze,
          flash,
          wind,
          travel: cam.scroll * TRAVEL_PER_PX,
        });
      } else {
        // painted behind the (transparent) rain canvas, so a half-initialised
        // WebGL canvas underneath can never cover it
        const c = clearSky(astro.sunAlt);
        precipCanvas.style.background = `linear-gradient(${rgba(c.zenith)}, ${rgba(c.mid)}, ${rgba(c.horizon)})`;
      }

      // Only the weather goes to the rain, never the scroll. Nothing until
      // the first report, which then shows at once.
      if (real) {
        rain.update(
          {
            precip: wx.precip,
            intensity: wx.intensity,
            windKmh: wx.windKmh,
            night: Math.round((1 - smoothstep(-8, 4, astro.sunAlt)) * 50) / 50,
            reduced,
          },
          dt,
          now,
        );
      }
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      sizeObserver.disconnect();
      window.removeEventListener("pointermove", onPointer);
      motionQuery.removeEventListener("change", onMotionChange);
      sky?.dispose();
      rain.dispose();
      precipCanvas.style.background = "";
      root.style.removeProperty("--sky-top");
      delete root.dataset.sky;
    };
  }, [skyTimeParam, skySpeedParam, lat, lon, timeZone]);

  return (
    <>
      <canvas
        ref={skyRef}
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10 h-full w-full"
      />
      <canvas
        ref={precipRef}
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10 h-full w-full"
      />
    </>
  );
}
