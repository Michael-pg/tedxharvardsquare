/**
 * The arithmetic every dot surface shares, so they all fray, fade and scatter
 * alike. Pure functions: safe in the browser and on the server (`lib/og`).
 */

export const clamp01 = (x: number) => Math.min(Math.max(x, 0), 1);

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

/** Stable per-cell random in [0, 1): the same cell always gets the same number. */
export const hash = (i: number, j: number, k = 0) => {
  const s = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453;
  return s - Math.floor(s);
};

/** A small copy of a photo to sample for its light. Sanity's CDN resizes and allows CORS. */
export const sampleUrl = (src: string) =>
  src.startsWith("https://cdn.sanity.io/") ? `${src}?w=480&fm=jpg&q=70` : src;
