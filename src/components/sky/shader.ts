/*
 * Full-screen fragment shader for the sky, rendered through a pinhole camera.
 *
 * World axes: x = west, y = up, z = south (the view faces south). Every pixel
 * becomes a ray; the gradient, stars, sun and moon are looked up by that ray's
 * direction, and the clouds are two flat layers above the viewer that the ray
 * hits, so they foreshorten toward the horizon like a real cloud deck.
 */

export const VERTEX_SHADER = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

export const FRAGMENT_SHADER = `
precision highp float;

uniform vec2 uRes;
uniform float uTime;
uniform float uPitch;    // camera elevation, degrees
uniform float uYaw;      // camera turn, degrees (positive = west)
uniform float uTanV;     // tan(vertical fov / 2)

uniform vec3 uZenith;
uniform vec3 uMid;
uniform vec3 uHorizon;
uniform vec3 uSunGlow;
uniform vec3 uCloudLit;
uniform vec3 uCloudShade;

uniform vec3 uSunDir;
uniform float uSunAlt;    // degrees
uniform float uSunDisc;   // 0..1 visibility of the disc
uniform float uSunGlowAmt;
uniform vec3 uMoonDir;
uniform float uMoonPhase; // 0 new, 0.5 full
uniform float uMoonAlpha;
uniform float uNight;     // 0 day .. 1 night
uniform float uStars;

uniform float uCover;     // low cloud cover 0..1
uniform float uHigh;      // high cloud cover 0..1
uniform float uHaze;
uniform float uFlash;     // lightning, lights the clouds
uniform vec2 uWind;       // accumulated drift of the cloud layers
uniform float uTravel;    // forward travel from scrolling

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

#ifdef TEX_NOISE
// Value noise read from a 256x256 texture of random bytes (see skyGL.ts):
// the texture unit does the four-corner blend that the hash version below
// does by hand, which halves what the clouds cost on an integrated GPU.
// Sampling at i + smoothstep(f) keeps the same smooth curve. It must be an
// explicit-level lookup: an ordinary texture2D inside the cloud branch
// makes Windows' D3D11 compiler run the clouds for every pixel, clear
// sky included.
uniform sampler2D uNoise;
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return texture2DLodEXT(uNoise, (i + u + 0.5) / 256.0, 0.0).r;
}
#else
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash12(i), hash12(i + vec2(1.0, 0.0)), u.x),
    mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}
#endif

const mat2 ROT = mat2(1.6, 1.2, -1.2, 1.6);

// fbm whose fine octaves fade out with distance, so far-away cloud doesn't
// alias into streaks (detail = 1 near, 0 far)
float fbm(vec2 p, float detail) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    float keep = i < 3 ? 1.0 : detail;
    v += a * mix(0.5, noise(p), keep);
    p = ROT * p;
    a *= 0.5;
  }
  return v;
}

// cheaper 4-octave version for the shadow samples, where fine detail is invisible
float fbm4(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = ROT * p;
    a *= 0.5;
  }
  return v + 0.03;
}

float fbm3(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 3; i++) {
    v += a * noise(p);
    p = ROT * p;
    a *= 0.5;
  }
  return v;
}

void main() {
  // ---- camera ray ----------------------------------------------------------
  vec2 ndc = (gl_FragCoord.xy / uRes) * 2.0 - 1.0;
  float aspect = uRes.x / uRes.y;
  float cp = cos(radians(uPitch));
  float sp = sin(radians(uPitch));
  float cy = cos(radians(uYaw));
  float sy = sin(radians(uYaw));
  vec3 fwd = vec3(sy * cp, sp, cy * cp);
  vec3 right = vec3(cy, 0.0, -sy);
  vec3 up = cross(fwd, right);
  vec3 ray = normalize(fwd + right * ndc.x * uTanV * aspect + up * ndc.y * uTanV);

  float elev = degrees(asin(clamp(ray.y, -1.0, 1.0)));
  float az = degrees(atan(ray.x, ray.z));
  float pxPerDeg = uRes.y / degrees(2.0 * atan(uTanV));
  // pixels per radian at the centre; discs use this so they stay round
  // even near the screen edges, where perspective would stretch them
  float pxPerRad = uRes.y / (2.0 * uTanV);

  // ---- 1. sky gradient by elevation --------------------------------------
  float e = clamp(elev / 90.0, 0.0, 1.0);
  vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.3, e));
  col = mix(col, uZenith, smoothstep(0.22, 0.9, e));
  col = mix(col, uHorizon * 0.86, clamp(-elev / 10.0, 0.0, 1.0));

  // ---- 2. sun glow, stars, moon, sun disc ---------------------------------
  float sdist = degrees(acos(clamp(dot(ray, uSunDir), -1.0, 1.0)));
  float sunAz = degrees(atan(uSunDir.x, uSunDir.z));
  float low = 1.0 - smoothstep(0.0, 25.0, uSunAlt);
  col += uSunGlow * uSunGlowAmt *
    (exp(-sdist / (9.0 + low * 16.0)) * (0.4 + low * 0.3) + exp(-sdist / 2.2) * 0.45);
  // warm band along the horizon on the sun's side at sunrise and sunset
  col += uSunGlow * uSunGlowAmt * low * 0.4 *
    exp(-abs(az - sunAz) / 50.0) * exp(-max(elev, 0.0) / 8.0);

  if (uStars > 0.01 && elev > 0.0) {
    vec2 sp2 = vec2(az * cos(radians(elev)), elev) / 1.2;
    vec2 cell = floor(sp2);
    float h = hash12(cell);
    if (h > 0.84) {
      vec2 pos = vec2(hash12(cell + 3.1), hash12(cell + 7.7)) * 0.8 + 0.1;
      float dpx = length((fract(sp2) - pos) * 1.2) * pxPerDeg;
      float size = 0.5 + pow(hash12(cell + 1.7), 8.0) * 1.8;
      float twinkle = 0.65 + 0.35 * sin(uTime * (0.8 + h * 2.5) + h * 40.0);
      float b = smoothstep(size + 0.9, size * 0.2, dpx) *
        (0.3 + 0.7 * hash12(cell + 9.1)) * twinkle;
      col += vec3(0.92, 0.95, 1.0) * b * uStars * smoothstep(1.0, 18.0, elev);
    }
  }

  if (uMoonAlpha > 0.01) {
    // project the moon to the screen and draw it as a pixel-space disc
    vec3 mc = vec3(dot(uMoonDir, right), dot(uMoonDir, up), dot(uMoonDir, fwd));
    float facing = step(0.01, mc.z);
    vec2 moonPx = (vec2(mc.x / (mc.z * uTanV * aspect), mc.y / (mc.z * uTanV)) * 0.5 + 0.5) * uRes;
    float rPx = radians(1.45) * pxPerRad; // enlarged so it reads on screen
    vec2 md = (gl_FragCoord.xy - moonPx) / rPx;
    float mr = length(md);
    float th = uMoonPhase * 6.28318;
    float illum = 0.5 - 0.5 * cos(th);
    col += vec3(0.72, 0.78, 0.95) * uMoonAlpha * uNight * illum * exp(-mr / 2.6) * 0.16 * facing;
    if (mr < 1.05 && facing > 0.5) {
      vec3 N = vec3(md, sqrt(max(0.0, 1.0 - mr * mr)));
      vec3 L = vec3(sin(th), 0.0, -cos(th)); // waxing moons lit from the right
      float lit = smoothstep(-0.04, 0.1, dot(N, L));
      float maria = 0.78 + 0.22 * fbm3(md * 2.6 + 11.0);
      vec3 moon = vec3(0.96, 0.95, 0.9) * maria * lit;
      moon += vec3(0.1, 0.11, 0.15) * uNight * (1.0 - lit); // earthshine
      float edgeM = smoothstep(1.0, 0.9, mr);
      col = mix(col, max(col, moon), edgeM * uMoonAlpha);
    }
  }

  vec3 sunCore = mix(vec3(1.0, 0.8, 0.55), vec3(1.0, 0.99, 0.95), smoothstep(0.0, 20.0, uSunAlt));
  vec3 sc = vec3(dot(uSunDir, right), dot(uSunDir, up), dot(uSunDir, fwd));
  if (sc.z > 0.01) {
    vec2 sunPx = (vec2(sc.x / (sc.z * uTanV * aspect), sc.y / (sc.z * uTanV)) * 0.5 + 0.5) * uRes;
    float sr = length(gl_FragCoord.xy - sunPx) / (radians(1.6) * pxPerRad);
    col = mix(col, sunCore, smoothstep(1.15, 0.8, sr) * uSunDisc);
  }

  // ---- 3. clouds -----------------------------------------------------------
  if (ray.y > 0.003 && (uCover > 0.01 || uHigh > 0.01)) {
    float t = min(1.0 / ray.y, 18.0);
    vec2 p = ray.xz * t;            // where the ray meets a cloud layer at height 1
    float dist = length(p);
    float detail = 1.0 - smoothstep(3.0, 11.0, dist);
    float horizonFade = smoothstep(0.003, 0.12, ray.y);
    float sunNear = exp(-sdist / 16.0) * uSunGlowAmt;

    // high, thin cirrus: twice as high, slow, fibrous, warm at sunset
    if (uHigh > 0.01) {
      vec2 hp = p * 0.35 + uWind * 0.35 + vec2(0.0, uTravel * 0.5);
      float n = fbm(vec2(hp.x * 0.6, hp.y * 1.9) + fbm3(hp * 1.3) * 0.7, detail);
      float thr = mix(0.78, 0.5, uHigh);
      float a = smoothstep(thr, thr + 0.3, n) * 0.5 * horizonFade;
      vec3 hc = mix(uCloudLit, uSunGlow, low * 0.55);
      col = mix(col, hc, a);
    }

    // low cumulus
    if (uCover > 0.01) {
      vec2 q = p * 1.1 + uWind + vec2(0.0, uTravel);
      // a gentle warp keeps edges organic without smearing them into streaks
      vec2 w = vec2(fbm3(q * 0.6 + uTime * 0.012), fbm3(q * 0.6 + vec2(5.2, 1.3) - uTime * 0.01));
      vec2 wq = q + (w - 0.5) * 0.6;
      float thr = mix(0.72, 0.3, uCover);
      // crisp puffs in fair weather and up close; softer when overcast or far
      float edge = 0.13 + uCover * 0.08 + (1.0 - detail) * 0.12;
      float d = smoothstep(thr, thr + edge, fbm(wq, detail));
      if (d > 0.002) {
        // self-shadowing: march two steps toward the sun; cloud in the way means shade
        vec2 L = normalize(uSunDir.xz + vec2(0.0001));
        float da = smoothstep(thr, thr + edge, fbm4(wq + L * 0.1));
        float db = smoothstep(thr, thr + edge, fbm4(wq + L * 0.26));
        float shadow = clamp((da + db) * 0.62 - d * 0.35, 0.0, 1.0);
        // thick cores are grey underneath, as cumulus bases are
        float thick = smoothstep(0.35, 1.0, d) * (0.45 + uCover * 0.55);
        vec3 cc = mix(uCloudShade, uCloudLit, (1.0 - shadow * 0.9) * (1.0 - thick * 0.5));
        cc += uSunGlow * sunNear * (1.0 - d) * 1.1;     // bright, thin edges near the sun
        cc += vec3(0.85, 0.88, 1.0) * uFlash * (0.4 + 0.6 * d);
        col = mix(col, cc, d * horizonFade);
      }
      // far away the clouds blur into a band along the horizon
      vec3 band = mix(uCloudShade, uCloudLit, 0.6);
      col = mix(col, band, uCover * 0.5 * (1.0 - horizonFade));
    }
  }

  // ---- haze near the horizon ---------------------------------------------
  col = mix(col, uHorizon, uHaze * 0.6 * (1.0 - smoothstep(0.0, 25.0, elev)));

  // dither so the smooth gradients never band
  col += (hash12(gl_FragCoord.xy + fract(uTime) * 91.0) - 0.5) / 255.0;
  gl_FragColor = vec4(col, 1.0);
}
`;
