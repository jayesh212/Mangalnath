// Line drawings, all in one hand: maroon ink, gold for water, light and orbit. Drawn as SVG at build time.
const P = (d, c = "") => `<path${c ? ` class="${c}"` : ""} d="${d}"/>`;
const f = (n) => +n.toFixed(1);
const svg = (w, h, body, label, cls = "", top = 0) => `<svg class="art ${cls}" viewBox="0 ${top} ${w} ${h - top}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}><g fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`;
const ink = (s) => `<g class="ink">${s}</g>`, gold = (s) => `<g class="gold">${s}</g>`;

// A curved nagara spire: outline, ribs, courses, ribbed crown and kalash.
function spire(cx, base, half, height, ribs, courses) {
  const w = (t) => half * (1 - 0.8 * Math.pow(t, 1.75));
  const y = (t) => base - height * t;
  const line = (k) => { let d = ""; for (let i = 0; i <= 24; i++) { const t = i / 24; d += `${i ? "L" : "M"}${f(cx + k * w(t))} ${f(y(t))}`; } return P(d); };
  let s = "";
  for (const k of ribs) s += line(k) + (k ? line(-k) : "");
  for (let i = 1; i < courses; i++) { const t = i / courses, a = w(t), n = 3; s += P(`M${f(cx - a - n)} ${f(y(t))}h${f(2 * (a + n))}`) + P(`M${f(cx - a - n)} ${f(y(t))}v-3M${f(cx + a + n)} ${f(y(t))}v-3`); }
  const top = y(1), tw = w(1);
  s += P(`M${f(cx - tw)} ${f(top)}h${f(2 * tw)}`);
  const r = tw * 1.7, h = Math.max(5, half * 0.11);
  s += `<ellipse cx="${cx}" cy="${f(top - h)}" rx="${f(r)}" ry="${f(h)}"/>`;
  for (const k of [-0.6, -0.2, 0.2, 0.6]) s += P(`M${f(cx + k * r)} ${f(top - 2 * h + Math.abs(k) * h * 0.6)}q${f(k * 5)} ${f(h)} 0 ${f(2 * h - Math.abs(k) * h * 1.2)}`);
  const kt = top - 2 * h, u = half * 0.075;
  s += P(`M${f(cx - u * 1.2)} ${f(kt)}h${f(u * 2.4)}M${f(cx)} ${f(kt)}c${f(-u * 2.6)} ${f(-u)} ${f(-u * 2)} ${f(-u * 3.4)} ${f(-u * 0.5)} ${f(-u * 3.6)}h${f(u)}c${f(u * 1.5)} ${f(u * 0.2)} ${f(u * 2.1)} ${f(u * 2.6)} ${f(-u * 0.5)} ${f(u * 3.6)}M${f(cx)} ${f(kt - u * 3.6)}v${f(-u * 2.6)}`);
  return { s, tip: kt - u * 6.2 };
}
const waves = (x, y, w, n) => { let d = `M${x} ${y}`; const s = w / n; for (let i = 0; i < n; i++) d += `q${f(s / 2)} ${i % 2 ? 7 : -7} ${f(s)} 0`; return P(d); };
const diya = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">${P("M-13 0c3 9 23 9 26 0Z")}${P("M0-4c-5-4-4-9 0-14 4 5 5 10 0 14Z", "lit")}</g>`;

export function temple(label) {
  const main = spire(290, 300, 92, 232, [1, 0.66, 0.34, 0], 11);
  const l = spire(186, 300, 30, 96, [1, 0.45], 6), r = spire(394, 300, 30, 96, [1, 0.45], 6);
  const col = (x) => P(`M${x} 326v66M${x + 12} 326v66M${x - 4} 326h20M${x - 4} 392h20M${x} 336h12M${x} 382h12`);
  const s = ink([
    main.s, l.s, r.s,
    P(`M290 ${f(main.tip)}v-22M290 ${f(main.tip - 22)}l34 9-34 11`),
    P("M140 300h300v8H140ZM148 308v10h284v-10M136 318h308v8H136Z"),
    P("M150 326v66M430 326v66"), col(166), col(204), col(364), col(402),
    // doorway with a garland and the lingam inside
    P("M240 392v-40c0-32 100-32 100 0v40M250 392v-38c0-22 80-22 80 0v38"),
    P("M240 344c12 12 20 12 25 2 6 12 19 12 25 2 6 10 19 10 25-2 5 10 13 10 25-2"),
    P("M273 392c0-5 6-7 17-7s17 2 17 7M281 385v-13a9 9 0 0 1 18 0v13M283 374h14M283 378h14"),
    P("M290 330v8M286 344c0-8 8-8 8 0M284 344h12M290 344v3"),
    // plinth and steps
    P("M124 392h332v10H124ZM112 402h356v10H112ZM232 412l-14 34h144l-14-34M229 420h122M225 429h130M222 437h136"),
    P("M100 412h-34v34h152M480 412h34v34H362M100 412h12M468 412h12"),
    // nandi, facing the door
    P("M108 392c-2-10 2-15 10-15"),
    // trees
    P("M62 446v-46M62 420c-22 4-34-10-26-24-12-12 0-30 14-26 6-16 28-12 28 2 16 0 20 20 6 28 2 12-8 20-22 20M62 412l-10-10M62 406l9-9"),
    P("M520 446v-34M520 424c-16 2-24-8-18-18-8-10 2-22 12-18 6-12 22-8 20 4 12 2 12 16 2 20 0 8-6 12-16 12"),
    // birds
    P("M120 118q8-8 14 0 6-8 14 0M158 96q6-6 10 0 5-6 10 0M96 150q6-6 10 0 5-6 10 0"),
  ].join("")) + gold([
    waves(20, 466, 540, 14), waves(60, 484, 460, 12), waves(20, 502, 520, 14),
    '<circle cx="468" cy="106" r="46" stroke-dasharray="1 7"/><circle cx="468" cy="106" r="64" stroke-dasharray="3 9"/>',
    diya(130, 480), diya(262, 498, 0.9), diya(396, 480), diya(486, 500, 0.8),
  ].join("")) + '<circle class="sun" cx="468" cy="106" r="28"/><circle class="orb" cx="515" cy="62" r="4.5"/>';
  return svg(580, 520, s, label, "temple-art", -34);
}

const lingam = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">${P("M-26 0v-58a26 26 0 0 1 52 0V0", "skin")}${P("M-26-44h52M-26-38h52M-26-32h52")}<circle class="dot" cx="0" cy="-38" r="4.500"/>${P("M-66 0h132c0 10-16 14-30 15l-6 16h-60l-6-16c-14-1-30-5-30-15ZM66 2l26 4-4 8-28-1M-46 31h92v9h-92Z")}</g>`.replace("4.500", "4.5");
const bilva = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})">${P("M0 0v-8M0-8c-7-3-8-12 0-20 8 8 7 17 0 20ZM0-6c-8 2-15-3-17-13 10-1 17 5 17 13ZM0-6c8 2 15-3 17-13-10-1-17 5-17 13Z")}</g>`;
const flower = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><circle r="3"/>${[0, 60, 120, 180, 240, 300].map((a) => `<path transform="rotate(${a})" d="M-3-3c-3-7 0-10 3-11 3 1 6 4 3 11"/>`).join("")}</g>`;

// Bhat puja: the lingam under its covering of rice, with the hanging kalash.
export function bhat(label) {
  let rice = ""; const pts = [[-20, -58], [-10, -66], [0, -70], [10, -66], [20, -58], [-26, -46], [-15, -52], [-4, -58], [7, -57], [17, -50], [26, -44], [-22, -34], [-11, -42], [1, -46], [12, -42], [23, -33], [-27, -22], [-15, -29], [-3, -34], [8, -31], [18, -24], [28, -20], [-20, -14], [-8, -20], [4, -22], [14, -14], [-28, -8], [-14, -5], [0, -9], [22, -6]];
  pts.forEach(([x, y], i) => { rice += `<ellipse cx="${x}" cy="${y}" rx="4" ry="1.700" transform="rotate(${(i * 47) % 180} ${x} ${y})"/>`; });
  return svg(360, 320, ink([
    `<g transform="translate(180 218) scale(1.35)">${P("M-37 0c-4-14 2-20-1-30 0-12 7-16 8-26 3-14 14-22 30-22s27 8 30 22c1 10 9 14 8 26-3 10 3 16-1 30")}${rice.replaceAll("1.700", "1.7")}${P("M-66 0h132c0 10-16 14-30 15l-6 16h-60l-6-16c-14-1-30-5-30-15ZM66 2l26 4-4 8-28-1M-46 31h92v9h-92Z")}</g>`,
    P("M180 8v18M150 26h60M156 26c-14 18-8 40 24 42 32-2 38-24 24-42M174 68l6 8 6-8M150 40h60"),
    P("M54 274h40c-2 16-8 20-20 20s-18-4-20-20ZM58 274c4-16 28-16 32 0M66 262l2-6M74 260v-6M82 262l-2-6"),
    flower(286, 280, 1.1), flower(306, 290, 0.8), bilva(120, 300, -30), P("M24 300h312"),
  ].join("")) + gold([P("M180 82v10M180 98v8"), diya(270, 292, 0.9).replace("translate(270", "translate(250"), P("M60 60q-8-10 0-20t0-20M300 60q8-10 0-20t0-20", "smoke")].join("")), label);
}

// One hooded head of the five-headed naag, turned by `a` degrees about the point it rises from.
const hood = (a, k) => `<g transform="translate(180 176) rotate(${a}) translate(0 -94) scale(${k})">${P("M-13 74C-13 52-34 44-31 14-29-10-12-24 0-30 12-24 29-10 31 14 34 44 13 52 13 74", "skin")}${P("M-9-12c0-12 18-12 18 0 0 8-5 14-9 16-4-2-9-8-9-16Z")}<circle class="dot" cx="-4" cy="-11" r="1.6"/><circle class="dot" cx="4" cy="-11" r="1.6"/>${P("M0-30v-8m0 0-4-5m4 5 4-5", "tongue")}${P("M-7 14h14M-9 23h18M-10 32h20M-10 41h20M-9 50h18M-8 59h16M-22 8c-3 12 1 22 6 28M22 8c3 12-1 22-6 28")}</g>`;
// Kaal Sarp: the naag raised over the lingam, its coils around the base.
export function naag(label) {
  return svg(360, 320, ink([
    hood(-70, 0.72), hood(70, 0.72), hood(-37, 0.86), hood(37, 0.86), hood(0, 1),
    lingam(180, 226, 1.12),
    P("M96 262c-30 2-40 22-10 30 50 12 138 12 188 0 30-8 20-28-10-30M88 276c50 14 134 14 184 0", ""),
    P("M274 292c24-2 40-10 52-24M264 262c10-2 16-6 18-14"),
    P("M110 283l4-7M130 287l4-8M152 289l3-8M174 290l2-8M196 290v-8M218 289l-2-8M240 286l-3-8M258 281l-4-6"),
    bilva(60, 268, -20), bilva(44, 292, -50), flower(312, 226, 1), P("M14 306h332"),
  ].join("")) + gold([diya(78, 226, 0.9)].join("")), label, "", 0);
}

export function havan(label) {
  return svg(400, 300, ink([
    P("M56 262h208l-20-24H76ZM76 238l16-20h136l16 20M56 262v10h208v-10M96 250h128"),
    P("M160 214c-26-22-8-52 2-72 4 20 20 26 18 46 8-12 6-24 0-36 20 18 26 42 8 62", "lit"), P("M136 214c-12-12-6-26 2-36 2 12 10 16 8 26M204 214c10-12 6-22 0-30-2 10-8 12-8 20", "lit"),
    P("M108 218l40-14M212 218l-40-14M120 222l70-20M196 222l-66-20"),
    P("M312 262c-32 0-36-36-16-54h32c20 18 16 54-16 54ZM290 208h44M296 208c-2-8 2-14 16-18 14 4 18 10 16 18M284 232c18 8 38 8 56 0"),
    P("M312 190c-6-18-22-24-36-22 6 12 18 22 36 22ZM312 190c6-18 22-24 36-22-6 12-18 22-36 22ZM312 190c-10-14-10-28 0-40 10 12 10 26 0 40Z"),
    P("M302 222c0 8 20 8 20 0M312 224v8"),
    P("M30 272h350M24 262c0-8 8-12 14-6M34 244l54-34M30 240l8 8"),
  ].join("")) + gold([P("M150 128c-8-14 4-24-4-40M176 120c8-14-4-26 4-42M128 160c-6-10 2-18-4-30", "smoke")].join("")), label);
}

export function ghat(label) {
  const dome = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">${P("M-26 0v-34M26 0v-34M-12 0v-34M12 0v-34M-32-34h64v-6h-64ZM-26-40c0-20 12-30 26-36 14 6 26 16 26 36M0-76v-3M0-79c-6-3-4-10 0-10s6 7 0 10M0-89v-6M-34 0h68M-26-28q7-6 14 0t24 0 14 0")}</g>`;
  const s1 = spire(500, 190, 26, 96, [1, 0.45], 7), s2 = spire(556, 190, 15, 54, [1], 5);
  return svg(620, 310, ink([
    dome(44, 130, 1), dome(128, 150, 0.7), s1.s, s2.s, P(`M500 ${f(s1.tip)}v-12l16 5-16 5`),
    P("M474 190v16h52v-16M541 190v16h30v-16M492 206v-12a8 8 0 0 1 16 0v12"),
    P("M0 130h84v14h20v-14M84 144h80v14h40v14h40v14h40v14M0 144h84M0 158h204M0 172h244M0 186h284M0 200h324M450 206h160M440 214h180"),
    P("M250 246h110l-16 18h-78ZM304 246v-52l30 40h-30M304 200l-24 36h24M278 238c0-8 8-8 8 0v8"),
    P("M390 60q8-8 14 0 6-8 14 0M424 44q6-6 10 0 5-6 10 0"),
  ].join("")) + gold([waves(0, 216, 620, 16), waves(20, 236, 220, 6), waves(376, 238, 230, 6), waves(40, 280, 540, 14), waves(120, 298, 380, 10), diya(190, 262), diya(430, 262), diya(500, 280, 0.9), diya(110, 284, 0.9), diya(566, 254, 0.8)].join("")) + '<circle class="sun" cx="380" cy="92" r="22"/>', label);
}

export function bigDiya() {
  return svg(200, 160, `<g stroke="currentColor">${P("M36 100c10 34 118 34 128 0ZM36 100c-6-8-2-14 6-12M100 125v16M72 144h56M64 152h72M50 108c22 10 78 10 100 0")}${P("M100 90c-20-14-16-38 0-60 16 22 20 46 0 60ZM100 84c-8-6-6-18 0-28 6 10 8 22 0 28Z")}${P("M100 18V6M66 34l-8-10M134 34l8-10M52 62H38M148 62h14")}</g>`, "");
}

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
export function emblem(k) {
  let petals = ""; for (let i = 0; i < 24; i++) petals += `<path transform="rotate(${i * 15} 100 100)" d="M92 14c2-7 5-10 8-12 3 2 6 5 8 12"/>`;
  return `<svg class="emblem" viewBox="0 0 200 200" aria-hidden="true"><g fill="none" stroke="var(--gold)" stroke-width="1.2">${petals}<circle cx="100" cy="100" r="84"/></g><circle cx="100" cy="100" r="75" fill="var(--paper)" stroke="var(--maroon)" stroke-width="1.3" stroke-dasharray="1 6" stroke-linecap="round"/><g transform="translate(52 52) scale(2)" fill="none" stroke="var(--maroon)" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">${iconG(k)}</g></svg>`;
}
