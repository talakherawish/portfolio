"use client";

import { useEffect, useState } from "react";

/*
 * Current conditions from Open-Meteo (free, no API key), polled every
 * 20 minutes. Everything that changes faster than that, the sun, the moon
 * and the sky colours, is computed locally from the clock instead.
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

const POLL_MS = 20 * 60 * 1000;

interface OpenMeteoCurrent {
  cloud_cover: number;
  cloud_cover_high: number;
  cloud_cover_mid: number;
  cloud_cover_low: number;
  precipitation: number;
  snowfall: number;
  weather_code: number;
  visibility: number;
  wind_speed_10m: number;
}

function fromOpenMeteo(c: OpenMeteoCurrent): Weather {
  const code = c.weather_code;
  // WMO weather codes: 51–57 drizzle, 61–67/80–82 rain, 71–77/85–86 snow, 95–99 thunder
  let precip: Precip = "none";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86 || c.snowfall > 0) precip = "snow";
  else if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82) || code >= 95) precip = "rain";
  else if (code >= 51 && code <= 57) precip = "drizzle";

  const layers = c.cloud_cover_low + c.cloud_cover_mid + c.cloud_cover_high;
  const heavy = [65, 67, 75, 82, 86, 99].includes(code);
  return {
    cloudCover: c.cloud_cover / 100,
    highCloudShare: layers > 0 ? c.cloud_cover_high / layers : 0.5,
    precip,
    intensity:
      precip === "none"
        ? 0
        : Math.min(
            1,
            Math.max(precip === "drizzle" ? 0.35 : heavy ? 0.85 : 0.45, c.precipitation / 4),
          ),
    thunder: code >= 95,
    fog: code === 45 || code === 48,
    visibility: c.visibility,
    windKmh: c.wind_speed_10m,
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
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
      "&current=cloud_cover,cloud_cover_low,cloud_cover_mid,cloud_cover_high," +
      "precipitation,snowfall,weather_code,visibility,wind_speed_10m";

    const load = async () => {
      try {
        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) return;
        const data = await res.json();
        if (data?.current) setWeather(fromOpenMeteo(data.current));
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
