"use client";

import { useEffect, useState } from "react";

/*
 * Current conditions, fetched fresh on every page load, again every five
 * minutes, and whenever the page comes back into view. Nothing is cached.
 * Everything that changes faster, the sun, the moon and the sky colours, is
 * computed locally from the clock instead.
 *
 * Whether it is raining comes from rain radar (RainViewer, free, no key):
 * what is actually falling over Ramallah in the last ten minutes. Forecast
 * models are guesses about the hour, and they miss both ways: one evening
 * the default model called a downpour a dry overcast, and the next, four of
 * five kept forecasting drizzle for hours after the rain had stopped. The
 * models (Open-Meteo, free, no key) still give the clouds, the wind, the
 * visibility, and whether what falls is rain or snow.
 *
 * If the radar can't be reached, rain goes to a vote of five models instead,
 * and the more of them that agree, the harder it rains.
 */

export type Precip = "none" | "drizzle" | "rain" | "snow";

export interface Weather {
  cloudCover: number; // 0..1
  highCloudShare: number; // 0..1, share of the cover that is thin, high cloud
  precip: Precip;
  intensity: number; // 0..1
  thunder: boolean;
  fog: boolean;
  visibility: number; // metres
  windKmh: number;
}

export const CLEAR: Weather = {
  cloudCover: 0.15,
  highCloudShare: 0.5,
  precip: "none",
  intensity: 0,
  thunder: false,
  fog: false,
  visibility: 40000,
  windKmh: 8,
};

/** Presets for previewing with ?sky-weather=… */
export const PRESETS: Record<string, Weather> = {
  clear: { ...CLEAR, cloudCover: 0 },
  cloudy: { ...CLEAR, cloudCover: 0.55, highCloudShare: 0.2 },
  overcast: { ...CLEAR, cloudCover: 0.95, highCloudShare: 0.1, visibility: 15000 },
  fog: { ...CLEAR, cloudCover: 0.7, fog: true, visibility: 800 },
  drizzle: { ...CLEAR, cloudCover: 0.85, precip: "drizzle", intensity: 0.25, windKmh: 10 },
  rain: { ...CLEAR, cloudCover: 0.95, precip: "rain", intensity: 0.65, windKmh: 22 },
  snow: { ...CLEAR, cloudCover: 0.9, precip: "snow", intensity: 0.6, windKmh: 9 },
  storm: { ...CLEAR, cloudCover: 1, precip: "rain", intensity: 1, thunder: true, windKmh: 35 },
};

const POLL_MS = 5 * 60 * 1000;

/* ---- Rain radar ---- */

/** What the radar sees falling around the spot right now. */
interface RadarReading {
  wet: boolean;
  intensity: number; // 0..1
}

// Zoom 7 is the free tier's closest: about a kilometre a pixel here
const RADAR_ZOOM = 7;
// Look 2 pixels around the spot, a 5 × 5 km square, about the size of the city
const RADAR_REACH = 2;
// Below a fifth of the square, it's a passing fleck or a band's edge, not
// rain on the city
const RADAR_WET_SHARE = 0.2;
// A frame older than this says nothing about now
const RADAR_MAX_AGE_S = 30 * 60;

/**
 * How hard one radar pixel says it is raining. The free tier draws its own
 * fixed palette: faint, half-transparent beige for drizzle, blues for light
 * to steady rain, then yellow, orange and red as it gets heavy.
 */
function pixelIntensity(r: number, g: number, b: number, a: number) {
  if (a === 0) return 0;
  if (a < 200) return 0.2;
  if (b > r && b > g * 0.8) return 0.45;
  return r > 200 && g < 120 ? 0.95 : 0.7;
}

async function readRadar(lat: number, lon: number, signal: AbortSignal): Promise<RadarReading | null> {
  const mapsRes = await fetch("https://api.rainviewer.com/public/weather-maps.json", { cache: "no-store", signal });
  const maps = await mapsRes.json();
  const frame = maps?.radar?.past?.at(-1);
  if (!frame || Date.now() / 1000 - frame.time > RADAR_MAX_AGE_S) return null;

  const n = 2 ** RADAR_ZOOM;
  const rad = (lat * Math.PI) / 180;
  const fx = ((lon + 180) / 360) * n;
  const fy = ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * n;
  const tx = Math.floor(fx);
  const ty = Math.floor(fy);
  const px = Math.floor((fx - tx) * 256);
  const py = Math.floor((fy - ty) * 256);

  const tile = `${maps.host}${frame.path}/256/${RADAR_ZOOM}/${tx}/${ty}/2/0_0.png`;
  const res = await fetch(tile, { cache: "no-store", signal });
  if (!res.ok) return null;
  const bitmap = await createImageBitmap(await res.blob());
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(bitmap, 0, 0);
  bitmap.close();

  // The square around the spot, kept inside the tile
  const x0 = Math.max(0, px - RADAR_REACH);
  const y0 = Math.max(0, py - RADAR_REACH);
  const x1 = Math.min(canvas.width - 1, px + RADAR_REACH);
  const y1 = Math.min(canvas.height - 1, py + RADAR_REACH);
  const { data } = ctx.getImageData(x0, y0, x1 - x0 + 1, y1 - y0 + 1);

  let wet = 0;
  let strength = 0;
  for (let i = 0; i < data.length; i += 4) {
    const v = pixelIntensity(data[i], data[i + 1], data[i + 2], data[i + 3]);
    if (v > 0) {
      wet++;
      strength = Math.max(strength, v);
    }
  }
  const share = wet / (data.length / 4);
  return {
    wet: share >= RADAR_WET_SHARE,
    // How hard it falls where it's heaviest, eased by how much of the city
    // it covers
    intensity: strength * (0.6 + 0.4 * Math.min(1, share / 0.6)),
  };
}

/* ---- Forecast models ---- */

/* The services that get a vote on whether it is raining. The first one also
   supplies the cloud, visibility and wind readings for right now. */
const MODELS = [
  "best_match",
  "gfs_seamless",
  "ecmwf_ifs025",
  "meteofrance_seamless",
  "ukmo_seamless",
] as const;

const QUERY =
  "&current=cloud_cover,cloud_cover_low,cloud_cover_mid,cloud_cover_high," +
  "precipitation,snowfall,weather_code,visibility,wind_speed_10m" +
  "&hourly=precipitation,weather_code&forecast_hours=1" +
  `&models=${MODELS.join(",")}`;

interface Current {
  cloud_cover: number;
  cloud_cover_low: number;
  cloud_cover_mid: number;
  cloud_cover_high: number;
  precipitation: number;
  snowfall: number;
  weather_code: number;
  visibility: number | null;
  wind_speed_10m: number;
}

type Hourly = Record<string, (number | null)[]>;

interface Verdict {
  precip: Precip;
  mm: number; // millimetres over the hour
  thunder: boolean;
}

const RANK: Record<Precip, number> = { none: 0, drizzle: 1, rain: 2, snow: 3 };

/** What one model says is falling, from its WMO code and its millimetres. */
function readModel(code: number | null, mm: number): Verdict {
  let precip: Precip = "none";
  if (code !== null) {
    // 51–57 drizzle, 61–67/80–82 rain, 71–77/85–86 snow, 95–99 thunder
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) precip = "snow";
    else if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82) || code >= 95) precip = "rain";
    else if (code >= 51 && code <= 57) precip = "drizzle";
  }
  // A model can call the sky overcast and still put millimetres on the
  // ground in the same breath. Believe the millimetres.
  if (precip === "none" && mm > 0) precip = mm >= 0.5 ? "rain" : "drizzle";
  return { precip, mm, thunder: code !== null && code >= 95 };
}

function median(xs: number[]) {
  const s = [...xs].sort((a, b) => a - b);
  const i = s.length >> 1;
  return s.length % 2 ? s[i] : (s[i - 1] + s[i]) / 2;
}

function fromOpenMeteo(c: Current, hourly?: Hourly, radar?: RadarReading | null): Weather {
  const num = (v: unknown) => (typeof v === "number" ? v : 0);
  // The current reading is a quarter of an hour, so scale it to the hour the
  // models are reporting on
  const nowMm = num(c.precipitation) * 4;

  const verdicts: Verdict[] = hourly
    ? MODELS.map((m) => {
        const mm = num(hourly[`precipitation_${m}`]?.[0]);
        const code = hourly[`weather_code_${m}`]?.[0] ?? null;
        return readModel(code, m === "best_match" ? Math.max(mm, nowMm) : mm);
      })
    : [readModel(c.weather_code, nowMm)];

  const wet = verdicts.filter((v) => v.precip !== "none");
  const share = wet.length / verdicts.length;
  // The radar has the last word. Without it, two services have to agree
  // before it rains on the page, unless there is only one to ask
  const raining = radar ? radar.wet : wet.length >= (verdicts.length > 2 ? 2 : 1);

  let precip: Precip = "none";
  let intensity = 0;
  if (raining) {
    const tally = {} as Record<Precip, number>;
    for (const v of wet) tally[v.precip] = (tally[v.precip] ?? 0) + 1;
    // The kind most of them agree on; a tie goes to the heavier weather
    precip = (Object.keys(tally) as Precip[]).sort(
      (a, b) => tally[b] - tally[a] || RANK[b] - RANK[a],
    )[0] ?? "rain";
    if (num(c.snowfall) > 0) precip = "snow";
    if (radar) {
      // The radar says how hard; the models only say whether it's snow
      if (precip !== "snow") precip = radar.intensity <= 0.25 ? "drizzle" : "rain";
      intensity = Math.max(precip === "drizzle" ? 0.3 : 0.45, radar.intensity);
    } else {
      const mm = median(wet.map((v) => v.mm));
      // The drizzle codes describe the size of the drops, not how much is
      // coming down. Half a millimetre an hour is rain, whatever they call it.
      if (precip === "drizzle" && mm >= 0.5) precip = "rain";
      const floor = precip === "drizzle" ? 0.35 : 0.55;
      // A split verdict falls lighter than a unanimous one
      intensity = Math.min(1, Math.max(floor, mm / 4)) * (0.55 + 0.45 * share);
    }
  }

  const code = c.weather_code;
  const layers = num(c.cloud_cover_low) + num(c.cloud_cover_mid) + num(c.cloud_cover_high);
  const visibility = typeof c.visibility === "number" ? c.visibility : 40000;
  return {
    cloudCover: num(c.cloud_cover) / 100,
    highCloudShare: layers > 0 ? num(c.cloud_cover_high) / layers : 0.5,
    precip,
    intensity,
    thunder: raining && verdicts.filter((v) => v.thunder).length >= 2,
    fog: code === 45 || code === 48 || (!raining && visibility < 1000),
    visibility,
    windKmh: num(c.wind_speed_10m),
  };
}

/** Current weather, or null until the first report arrives. */
export function useWeather(
  lat: number,
  lon: number,
  override?: string | null,
): Weather | null {
  const [weather, setWeather] = useState<Weather | null>(null);
  const preset = override ? PRESETS[override] : undefined;

  useEffect(() => {
    if (preset) return;
    const controller = new AbortController();
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}${QUERY}`;

    const load = async () => {
      try {
        const [res, radar] = await Promise.all([
          fetch(url, { cache: "no-store", signal: controller.signal }),
          readRadar(lat, lon, controller.signal).catch(() => null),
        ]);
        if (!res.ok) return;
        const data = await res.json();
        if (data?.current) setWeather(fromOpenMeteo(data.current, data.hourly, radar));
      } catch {
        // offline or blocked: keep the last known (or default clear) sky
      }
    };
    load();
    const id = setInterval(load, POLL_MS);
    // A tab left open for hours, a laptop woken from sleep, a page brought
    // back with the Back button: each asks again rather than show old weather
    const onVisible = () => {
      if (document.visibilityState === "visible") load();
    };
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) load();
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("pageshow", onShow);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("pageshow", onShow);
      controller.abort();
    };
  }, [lat, lon, preset]);

  return preset ?? weather;
}
