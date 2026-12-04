"use client";

import { useEffect, useState } from "react";

/*
 * Current conditions from Open-Meteo (free, no API key), polled every
 * 10 minutes. Everything that changes faster than that, the sun, the moon
 * and the sky colours, is computed locally from the clock instead.
 *
 * Rain is put to a vote. A single forecast model misses showers: on a
 * pouring evening in Ramallah the default one can report a dry overcast
 * while four other services report drizzle over the same hill. So the sky
 * asks five of the world's models and goes with the majority, and the more
 * of them that agree, the harder it rains on the page.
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

const POLL_MS = 10 * 60 * 1000;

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

function fromOpenMeteo(c: Current, hourly?: Hourly): Weather {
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
  // Two services have to agree before it rains on the page — unless there is
  // only one to ask, and then its word is all there is
  const raining = wet.length >= (verdicts.length > 2 ? 2 : 1);

  let precip: Precip = "none";
  let intensity = 0;
  if (raining) {
    const tally = {} as Record<Precip, number>;
    for (const v of wet) tally[v.precip] = (tally[v.precip] ?? 0) + 1;
    // The kind most of them agree on; a tie goes to the heavier weather
    precip = (Object.keys(tally) as Precip[]).sort(
      (a, b) => tally[b] - tally[a] || RANK[b] - RANK[a],
    )[0];
    if (num(c.snowfall) > 0) precip = "snow";
    const mm = median(wet.map((v) => v.mm));
    // The drizzle codes describe the size of the drops, not how much is
    // coming down. Half a millimetre an hour is rain, whatever they call it.
    if (precip === "drizzle" && mm >= 0.5) precip = "rain";
    const floor = precip === "drizzle" ? 0.35 : 0.55;
    // A split verdict falls lighter than a unanimous one
    intensity = Math.min(1, Math.max(floor, mm / 4)) * (0.55 + 0.45 * share);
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
        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) return;
        const data = await res.json();
        if (data?.current) setWeather(fromOpenMeteo(data.current, data.hourly));
      } catch {
        // offline or blocked: keep the last known (or default clear) sky
      }
    };
    load();
    const id = setInterval(load, POLL_MS);
    return () => {
      clearInterval(id);
      controller.abort();
    };
  }, [lat, lon, preset]);

  return preset ?? weather;
}
