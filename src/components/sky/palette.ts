/*
 * Colour math for the live sky: palettes keyed by the sun's altitude,
 * plus the weather adjustments (overcast greying, haze, storm darkening).
 */

export type RGB = [number, number, number];

export interface SkyColors {
  zenith: RGB; // top of the viewport
  mid: RGB;
  horizon: RGB; // bottom of the viewport
  sunGlow: RGB; // colour of the halo around the sun
  cloudLit: RGB; // sunlit tops of clouds
  cloudShade: RGB; // undersides of clouds
}

const hex = (h: string): RGB => [
  parseInt(h.slice(1, 3), 16),
  parseInt(h.slice(3, 5), 16),
  parseInt(h.slice(5, 7), 16),
];

// Stops ordered by sun altitude in degrees. Between two stops every colour
// is interpolated linearly, so the sky changes continuously through the day.
const STOPS: { alt: number; c: SkyColors }[] = [
  {
    // deep night
    alt: -18,
    c: {
      zenith: hex("#03060f"), mid: hex("#08112a"), horizon: hex("#111d3f"),
      sunGlow: hex("#1a2550"), cloudLit: hex("#1c2440"), cloudShade: hex("#0b1020"),
    },
  },
  {
    // nautical twilight
    alt: -12,
    c: {
      zenith: hex("#070f2c"), mid: hex("#152350"), horizon: hex("#2b3a6e"),
      sunGlow: hex("#3b3f7a"), cloudLit: hex("#2c3460"), cloudShade: hex("#121833"),
    },
  },
  {
    // blue hour
    alt: -6,
    c: {
      zenith: hex("#13235a"), mid: hex("#33498c"), horizon: hex("#8a74a8"),
      sunGlow: hex("#c07a9c"), cloudLit: hex("#7a6a9e"), cloudShade: hex("#2a2f5c"),
    },
  },
  {
    // civil twilight, pink horizon
    alt: -2,
    c: {
      zenith: hex("#25407e"), mid: hex("#6470aa"), horizon: hex("#eb8e8a"),
      sunGlow: hex("#ff9a6c"), cloudLit: hex("#f0a0a0"), cloudShade: hex("#5a4f86"),
    },
  },
  {
    // sun on the horizon
    alt: 0.5,
    c: {
      zenith: hex("#34589a"), mid: hex("#8a8cbc"), horizon: hex("#f7a46e"),
      sunGlow: hex("#ffb066"), cloudLit: hex("#ffc08a"), cloudShade: hex("#8a6f9a"),
    },
  },
  {
    // golden hour
    alt: 5,
    c: {
      zenith: hex("#3f6fb4"), mid: hex("#9ab0d6"), horizon: hex("#f6cc92"),
      sunGlow: hex("#ffd28a"), cloudLit: hex("#fff0d8"), cloudShade: hex("#b4aac0"),
    },
  },
  {
    alt: 12,
    c: {
      zenith: hex("#3b74c2"), mid: hex("#7fa8dc"), horizon: hex("#d6e4f2"),
      sunGlow: hex("#fff1cc"), cloudLit: hex("#ffffff"), cloudShade: hex("#c6d0de"),
    },
  },
  {
    // midday
    alt: 30,
    c: {
      zenith: hex("#2f68b4"), mid: hex("#6b9bd6"), horizon: hex("#cfe0f3"),
      sunGlow: hex("#fffbe8"), cloudLit: hex("#ffffff"), cloudShade: hex("#cbd6e4"),
    },
  },
  {
    alt: 90,
    c: {
      zenith: hex("#2a60ae"), mid: hex("#5d93d3"), horizon: hex("#c4dbf2"),
      sunGlow: hex("#ffffff"), cloudLit: hex("#ffffff"), cloudShade: hex("#cdd8e6"),
    },
  },
];

export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

export const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

export const mix = (a: RGB, b: RGB, t: number): RGB => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

export const rgba = (c: RGB, a = 1) =>
  `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${a})`;

const mixColors = (a: SkyColors, b: SkyColors, t: number): SkyColors => ({
  zenith: mix(a.zenith, b.zenith, t),
  mid: mix(a.mid, b.mid, t),
  horizon: mix(a.horizon, b.horizon, t),
  sunGlow: mix(a.sunGlow, b.sunGlow, t),
  cloudLit: mix(a.cloudLit, b.cloudLit, t),
  cloudShade: mix(a.cloudShade, b.cloudShade, t),
});

/** Clear-sky colours for a given sun altitude (degrees). */
export function clearSky(sunAltDeg: number): SkyColors {
  if (sunAltDeg <= STOPS[0].alt) return STOPS[0].c;
  for (let i = 1; i < STOPS.length; i++) {
    const hi = STOPS[i];
    if (sunAltDeg <= hi.alt) {
      const lo = STOPS[i - 1];
      return mixColors(lo.c, hi.c, (sunAltDeg - lo.alt) / (hi.alt - lo.alt));
    }
  }
  return STOPS[STOPS.length - 1].c;
}

const luminance = (c: RGB) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];

/** Pull a colour toward a slate grey of the same brightness. */
const toSlate = (c: RGB, t: number, dim: number): RGB => {
  const l = luminance(c) * dim;
  return mix(c, [l * 0.96, l * 0.99, l * 1.06], t);
};

export interface Atmosphere {
  cloudCover: number; // 0..1
  haze: number; // 0..1, from low visibility / fog
  storm: number; // 0..1, darkening from rain or thunder
}

/** Clear-sky colours adjusted for the current weather. */
export function skyColors(sunAltDeg: number, atm: Atmosphere): SkyColors {
  const c = clearSky(sunAltDeg);
  // Overcast skies lose their colour and a little light; storms lose more.
  // An S-curve keeps a few clouds blue while letting the mid-range (cloudy to
  // broken) grey in step with the real cloud cover, and overcast go fully flat.
  const grey = clamp(smoothstep(0.05, 1.0, atm.cloudCover) * 0.88 + atm.storm * 0.18);
  const dim = 1 - atm.storm * 0.4 - atm.cloudCover * 0.12;
  const hazeTint = mix(c.horizon, [214, 220, 228], 0.6);

  const adjust = (col: RGB) => mix(toSlate(col, grey, dim), hazeTint, atm.haze * 0.55);
  return {
    zenith: adjust(c.zenith),
    mid: adjust(c.mid),
    horizon: adjust(c.horizon),
    sunGlow: c.sunGlow,
    cloudLit: toSlate(c.cloudLit, grey * 0.6, 1 - atm.storm * 0.45),
    cloudShade: toSlate(c.cloudShade, grey * 0.5, 1 - atm.storm * 0.5),
  };
}
