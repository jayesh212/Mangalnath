// Small one-colour line icons and ornaments. The painted pictures are in scenes.mjs.
export const lotus = '<svg class="lotus" viewBox="0 0 48 26" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.500" stroke-linejoin="round"><path d="M24 3c5 5 7 10 7 14s-3 7-7 7-7-3-7-7 2-9 7-14Z"/><path d="M12 7c7 2 10 7 11 17-8 0-13-7-11-17ZM36 7c-7 2-10 7-11 17 8 0 13-7 11-17Z"/><path d="M3 14c9-1 15 3 18 10-9 1-16-2-18-10ZM45 14c-9-1-15 3-18 10 9 1 16-2 18-10Z"/></g></svg>'.replace("1.500", "1.5");
export const brand = '<svg class="brand-mark" viewBox="0 0 32 40" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M16 2v5M11 9.500h10M12.500 9.500C12 18 10 26 6 33h20c-4-7-6-15-6.500-23.500M16 10v23M10 20h12M8 27h16M3 33h26v4H3Z"/></g></svg>'.replaceAll(".500", ".5");

// Small icons for cards and chips, on a 48 grid.
const I = {
  mangal: "M20 39a12 12 0 1 0 0-24 12 12 0 0 0 0 24ZM29 19 40 8M31 8h9v9",
  bhat: "M7 26h34a17 13 0 0 1-34 0ZM11 26c2-11 24-11 26 0M17 20l2-3M23 17l3 1M30 20l-1-3M18 42h12",
  naag: "M8 41h23a6.5 6.5 0 0 0 0-13H19a7 7 0 0 1 0-14h8M27 9c7-1 12 1 13 5-1 4-6 6-13 5-3-3-3-7 0-10ZM34 13h.1M40 14l4-1M40 14l4 2",
  fire: "M24 6c6 8 11 14 11 22a11 11 0 0 1-22 0c0-6 4-10 6-14 2 4 5 6 5 6ZM24 34c-3-2-3-5 0-9 3 4 3 7 0 9",
  kumbh: "M15 17h18M17 17c-9 6-8 24 7 24s16-18 7-24M24 17c-2-5-6-8-11-8M24 17c2-5 6-8 11-8M24 17V7M14 28c6 3 14 3 20 0",
  rahu: "M24 8v32M8 24h32M24 24m-16 0a16 16 0 1 0 32 0 16 16 0 1 0-32 0M24 24m-5 0a5 5 0 1 0 10 0 5 5 0 1 0-10 0",
  kundli: "M8 8h32v32H8ZM8 8l32 32M40 8 8 40M24 8 40 24 24 40 8 24Z",
  match: "M17 31a11 11 0 1 1 0-22 11 11 0 0 1 0 22ZM31 39a11 11 0 1 1 0-22 11 11 0 0 1 0 22",
  temple: "M24 4v4M18 10h12M20 10c-1 9-3 16-7 23h22c-4-7-6-14-7-23M8 33h32v8H8ZM21 41v-6h6v6",
  days: "M8 12h32v28H8ZM8 20h32M16 8v8M32 8v8M28 25a6 6 0 1 0 0 10 5 5 0 0 1 0-10",
  list: "M10 12h.1M10 24h.1M10 36h.1M18 12h22M18 24h22M18 36h22",
  road: "M24 42s13-13 13-22a13 13 0 0 0-26 0c0 9 13 22 13 22ZM24 25a5 5 0 1 0 0-10 5 5 0 0 0 0 10",
};
const iconG = (k) => `<path d="${(I[k] || I.temple).replace(".500", ".5")}"/>`;
export const icon = (k, cls = "picon") => `<svg class="${cls}" viewBox="0 0 48 48" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${iconG(k)}</g></svg>`;
