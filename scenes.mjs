// The large pictures: painted scenes in the colours of a temple miniature, each seen through a cusped arch.
// build.mjs writes them to assets/art/*.svg. The small one-colour icons are in art.mjs.
const f = (n) => +n.toFixed(1);
const C = { ink: "#5E0F1C", maroon: "#7A1424", deep: "#3B0912", red: "#B3261E", gold: "#D9A441", pale: "#F6DDA6", cream: "#FFF6E6", leaf: "#5F7F4B", dark: "#3C5A3A", stone: ["#F6CDA2", "#EDB183", "#DC9168", "#C27252", "#9C4F40"], saffron: "#E9822B" };
const p = (d, fill = "none", o = "") => `<path d="${d}" fill="${fill}" ${o}/>`;
const line = (d, c = C.ink, w = 1.4, o = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" ${o}/>`;
const inked = (d, fill, w = 1.4) => `<path d="${d}" fill="${fill}" stroke="${C.ink}" stroke-width="${w}"/>`;
const circle = (x, y, r, fill, o = "") => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}" ${o}/>`;
const oval = (x, y, rx, ry, fill, o = "") => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}" ${o}/>`;
const at = (x, y, k, s, r = 0) => `<g transform="translate(${f(x)} ${f(y)})${r ? ` rotate(${f(r)})` : ""}${k === 1 ? "" : ` scale(${k})`}">${s}</g>`;
const flip = (x, s) => `<g transform="translate(${x} 0) scale(-1 1)">${s}</g>`;
// Repeatable random numbers, so every build draws the same picture.
const dice = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const linear = (id, stops, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a == null ? "" : ` stop-opacity="${a}"`}/>`).join("")}</linearGradient>`;
const radial = (id, stops) => `<radialGradient id="${id}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a == null ? "" : ` stop-opacity="${a}"`}/>`).join("")}</radialGradient>`;
const glow = radial("glow", [[0, "#FFE7A8", 0.95], [0.35, "#FFC766", 0.5], [1, "#FFB347", 0]]);

/* ---------- frame ---------- */
// A cusped arch, W by H, with the point at the top. `lobes` scallops on each side.
export function arch(W, H, m, spring, lobes = 4) {
  const cx = W / 2, pts = [];
  for (let i = 0; i <= lobes; i++) { const a = (i / lobes) * Math.PI / 2; pts.push([m + (cx - m) * (1 - Math.cos(a)), spring - (spring - m - 26) * Math.sin(a)]); }
  pts[lobes] = [cx, m];
  let d = `M${m} ${H - 11}V${f(spring)}`;
  const cusp = (a, b) => { const r = Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.56; return `A${f(r)} ${f(r)} 0 0 1 ${f(b[0])} ${f(b[1])}`; };
  for (let i = 1; i < lobes; i++) d += cusp(pts[i - 1], pts[i]);
  const [lx, ly] = pts[lobes - 1];
  d += `C${f(lx + 6)} ${f(ly - 34)} ${f(cx - 26)} ${f(m + 26)} ${cx} ${m}C${f(cx + 26)} ${f(m + 26)} ${f(W - lx - 6)} ${f(ly - 34)} ${f(W - lx)} ${f(ly)}`;
  for (let i = lobes - 1; i > 0; i--) d += cusp([W - pts[i][0], pts[i][1]], [W - pts[i - 1][0], pts[i - 1][1]]);
  return d + `V${H - 11}Z`;
}
export function framed(W, H, defs, body, shape) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${defs}<clipPath id="win"><path d="${shape}"/></clipPath></defs><g clip-path="url(#win)" stroke-linecap="round" stroke-linejoin="round">${body}</g><g fill="none" stroke-linejoin="round"><path d="${shape}" stroke="${C.maroon}" stroke-width="13"/><path d="${shape}" stroke="${C.gold}" stroke-width="8"/><path d="${shape}" stroke="${C.cream}" stroke-width="2" stroke-dasharray="0.1 8" stroke-linecap="round"/></g></svg>\n`;
}

/* ---------- parts ---------- */
const flame = (h, k = 1) => at(0, 0, k, circle(0, -h * 0.5, h * 1.5, "url(#glow)") + p(`M0 0C${f(-h * 0.42)} ${f(-h * 0.2)} ${f(-h * 0.3)} ${f(-h * 0.6)} 0 ${-h}C${f(h * 0.3)} ${f(-h * 0.6)} ${f(h * 0.42)} ${f(-h * 0.2)} 0 0Z`, "#F08A24") + p(`M0 0C${f(-h * 0.22)} ${f(-h * 0.12)} ${f(-h * 0.16)} ${f(-h * 0.4)} 0 ${f(-h * 0.66)}C${f(h * 0.16)} ${f(-h * 0.4)} ${f(h * 0.22)} ${f(-h * 0.12)} 0 0Z`, "#FFE9A6"));
const diya = (x, y, k = 1) => at(x, y, k, at(0, -3, 1, flame(17)) + inked("M-15-3C-13 9 13 9 15-3 6 0-6 0-15-3Z", "#C5703F", 1.2) + line("M-9 2q9 3 18 0", C.pale, 1.2));
const petals = (n, r, w, fill, o = "") => Array.from({ length: n }, (_, i) => `<path transform="rotate(${f((i * 360) / n)})" d="M0 0C${-w} ${f(-r * 0.4)} ${f(-w * 0.8)} ${f(-r * 0.9)} 0 ${-r}C${f(w * 0.8)} ${f(-r * 0.9)} ${w} ${f(-r * 0.4)} 0 0Z" fill="${fill}" ${o}/>`).join("");
const marigold = (x, y, r = 7, c = "#EE9A27") => at(x, y, 1, circle(0, 0, r, "#C9651B") + petals(10, r, r * 0.32, c) + petals(7, r * 0.62, r * 0.24, "#FFC24D"));
const hibiscus = (x, y, k = 1, r = 0) => at(x, y, k, petals(5, 15, 9, "#C42B2B", `stroke="#7A1424" stroke-width=".8"`) + line("M0 0L7-9", C.pale, 1.8) + circle(8, -10, 2, C.gold), r);
const bilva = (x, y, k = 1, r = 0) => at(x, y, k, ["-52", "52", "0"].map((a) => `<g transform="rotate(${a})"><path d="M0 0C-10-8-9-24 0-32 9-24 10-8 0 0Z" fill="${a === "0" ? "#7A9A58" : C.leaf}" stroke="${C.dark}" stroke-width=".9"/><path d="M0 0V-27" stroke="${C.dark}" stroke-width=".7"/></g>`).join(""), r);
// Garland: marigolds along a hanging curve from (x1,y1) to (x2,y2).
function garland(x1, y1, x2, y2, sag, r = 6, gap = 1.55) {
  const n = Math.max(3, Math.round(Math.hypot(x2 - x1, y2 - y1 + sag) / (r * gap))); let s = "";
  for (let i = 0; i <= n; i++) { const t = i / n; s += marigold(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t + sag * 4 * t * (1 - t), r, i % 4 === 3 ? "#D8432B" : "#F0A02C"); }
  return s;
}
const mango = (x, y, k = 1) => at(x, y, k, [-60, -32, 32, 60, 0].map((a) => `<path transform="rotate(${a})" d="M0 0C-8 8-7 26 0 38 7 26 8 8 0 0Z" fill="${Math.abs(a) > 40 ? C.dark : C.leaf}" stroke="#2E4A2E" stroke-width=".8"/>`).join(""), 180);
const bird = (x, y, k = 1, c = C.maroon) => at(x, y, k, line("M-9-3Q-4-7 0 0 4-7 9-3", c, 1.5));
const kalash = (x, y, k = 1) => at(x, y, k,
  mango(0, -66, 0.95) + inked("M-15-66C-15-92 15-92 15-66Z", "#8A5230") + line("M-8-70q2-10 8-13M8-70q-2-8-6-12", "#C28A58", 1.2) +
  inked("M0 0C-44 0-46-46-17-58L-20-66H20L17-58C46-46 44 0 0 0Z", "url(#brass)") + inked("M-22-68h44v5h-44Z", "#F4CF7E") + line("M-31-42Q0-30 31-42M-34-20Q0-8 34-20", C.maroon, 1.6) +
  p("M-22-44C-31-34-32-18-25-9-26-20-26-32-22-44Z", "#FFEFC2", 'opacity=".8"') + p("M0-36C-7-28-6-16 0-13 6-16 7-28 0-36Z", C.red) + [-14, 14].map((q) => circle(q, -23, 2.6, C.red)).join("") + inked("M-18 0h36l4 6h-44Z", C.gold));
const brass = linear("brass", [[0, "#F7D88C"], [0.45, "#E2AC4B"], [1, "#A8692A"]], 1, 0);
const stoneG = linear("dark", [[0, "#6B5A63"], [0.35, "#4B3B46"], [1, "#241721"]], 1, 0);
const yoniG = linear("yoni", [[0, "#8A7680"], [0.5, "#5D4A55"], [1, "#33232D"]], 1, 0);
const lingam = (x, y, k = 1, cover = "") => at(x, y, k,
  inked("M-58 34h116l12 22H-70Z", "url(#yoni)") + inked("M-40 14h80l6 20h-92Z", "url(#yoni)") +
  inked("M-39 4V-70A39 40 0 0 1 39-70V4Z", "url(#dark)") + cover +
  inked("M-92-2H92C92 14 66 20 44 20H-44C-66 20-92 14-92-2ZM88 2l44 6-5 12-46-4Z", "url(#yoni)") + oval(0, -2, 92, 7, "#A3909A", `stroke="${C.ink}" stroke-width="1.2"`) + line("M-70 12Q0 24 70 12", "#B9A6AF", 1));

// A nagara spire, painted band by band. The light falls from the right.
function spire(cx, base, half, h, courses, o = {}) {
  const w = (t) => half * (1 - 0.8 * Math.pow(t, 1.8)), y = (t) => base - h * t, N = 18;
  const edge = (k, up) => { let d = ""; for (let i = 0; i <= N; i++) { const t = up ? i / N : 1 - i / N; d += `L${f(cx + k * w(t))} ${f(y(t))}`; } return d; };
  const bands = [[-1, -0.68, 4], [-0.68, -0.32, 3], [-0.32, 0.32, 1], [0.32, 0.68, 2], [0.68, 1, 1]];
  let s = "";
  for (const [a, b, c] of bands) s += p("M" + (edge(a, true) + edge(b, false)).slice(1) + "Z", C.stone[Math.max(0, c - (o.lit || 0))]);
  s += p("M" + (edge(-0.12, true) + edge(0.12, false)).slice(1) + "Z", C.stone[0]);
  for (let i = 1; i < courses; i++) {
    const t = i / courses, a = w(t), yy = y(t);
    s += line(`M${f(cx - a)} ${f(yy)}H${f(cx + a)}`, C.ink, 0.8, 'opacity=".55"') + line(`M${f(cx - a * 0.3)} ${f(yy + 1.6)}H${f(cx + a)}`, "#FFE3BF", 0.9, 'opacity=".7"');
    if (half > 24) for (const k of [-1, 1]) s += oval(cx + k * a, yy, half * 0.045 + 1, 2, C.stone[k < 0 ? 3 : 1], `stroke="${C.ink}" stroke-width=".7"`);
    // little arched windows up the middle band
    if (half > 40 && i < courses - 1) { const z = w(t) * 0.17, q = (h / courses) * 0.62; s += p(`M${f(cx - z)} ${f(yy - 1)}v${f(-q * 0.4)}a${f(z)} ${f(q * 0.55)} 0 0 1 ${f(2 * z)} 0v${f(q * 0.4)}Z`, C.stone[4], 'opacity=".75"'); }
  }
  for (const k of [-1, -0.68, -0.32, 0.32, 0.68, 1]) s += line("M" + edge(k, true).slice(1), C.ink, Math.abs(k) === 1 ? 1.5 : 0.9);
  const tw = w(1), top = y(1), r = tw * 1.75, a = Math.max(4, half * 0.12), u = Math.max(2.2, half * 0.08);
  s += inked(`M${f(cx - tw * 1.15)} ${f(top)}h${f(tw * 2.3)}v${f(-a * 0.4)}h${f(-tw * 2.3)}Z`, C.stone[2], 1);
  s += oval(cx, top - a * 1.25, r, a, C.stone[1], `stroke="${C.ink}" stroke-width="1.2"`);
  for (const k of [-0.7, -0.35, 0, 0.35, 0.7]) s += line(`M${f(cx + k * r)} ${f(top - a * (1.25 + Math.sqrt(1 - k * k)))}q${f(k * 6)} ${f(a)} 0 ${f(2 * a * Math.sqrt(1 - k * k))}`, C.ink, 0.9);
  const kt = top - 2.2 * a;
  s += inked(`M${f(cx - u)} ${f(kt)}h${f(2 * u)}c${f(u * 2.2)} ${f(-u * 1.2)} ${f(u * 1.6)} ${f(-u * 3.4)} ${f(-u * 0.4)} ${f(-u * 3.7)}h${f(-u * 1.2)}c${f(-u * 2)} ${f(u * 0.3)} ${f(-u * 2.6)} ${f(u * 2.5)} ${f(-u * 0.4)} ${f(u * 3.7)}Z`, C.gold, 1) + line(`M${f(cx)} ${f(kt - u * 3.7)}v${f(-u * 2.8)}`, C.gold, 2);
  return { s, tip: kt - u * 6.5 };
}
const pennant = (x, y, k = 1) => at(x, y, k, line("M0 0V-40", C.ink, 1.8) + inked("M0-40C14-46 22-34 46-34 34-28 36-26 40-20 22-20 14-28 0-22Z", C.saffron, 1.1) + line("M4-36C15-40 22-31 36-31", "#FFC26B", 1.2));
// Leaves gathered in clumps around a trunk.
function tree(x, y, k, seed, tone = 0) {
  const d = dice(seed), cs = [["#2F4B34", "#42633F", "#5F8150", "#86A266"], ["#4B5B34", "#667A41", "#8A9B55", "#B0B96F"]][tone]; let s = inked("M-6 0C-3-24-5-40-14-56L-4-46 0-66 4-46 16-58C6-42 4-22 8 0Z", "#7B4630", 1.1);
  const clumps = Array.from({ length: 26 }, () => { const a = d() * 6.28, r = Math.sqrt(d()) * 38; return [Math.cos(a) * r * 1.15, -82 + Math.sin(a) * r * 0.85, 9 + d() * 8]; });
  for (let j = 0; j < 3; j++) for (const [a, b, r] of clumps) s += circle(a + j * 2.4, b - j * 3.5, r * (1 - j * 0.28), cs[j]);
  for (let i = 0; i < 40; i++) { const a = d() * 6.28, r = Math.sqrt(d()) * 40; s += `<path transform="translate(${f(Math.cos(a) * r * 1.15 + 3)} ${f(-88 + Math.sin(a) * r * 0.8)}) rotate(${f(d() * 360)})" d="M0 0q3-4 7 0-4 4-7 0Z" fill="${cs[3]}"/>`; }
  return at(x, y, k, s);
}
// Broken bands of light on water between y1 and y2.
function ripples(x1, x2, y1, y2, seed, c, n = 60, o = 0.6) {
  const d = dice(seed); let s = "";
  for (let i = 0; i < n; i++) { const t = d(), y = y1 + (y2 - y1) * t, w = 8 + t * 34 * d() + 6; const x = x1 + (x2 - x1) * d(); s += `M${f(x)} ${f(y)}q${f(w / 4)} -2 ${f(w / 2)} 0t${f(w / 2)} 0`; }
  return line(s, c, 1.3, `opacity="${o}"`);
}
// Small people seen from behind, in simple drapes.
const person = (x, y, k, wrap, trim, woman) => at(x, y, k, woman
  ? p("M-7 0C-9-14-8-26-5-34H5C9-24 9-12 8 0Z", wrap) + p("M-6-34C-8-46 8-46 6-34 9-26 7-16 3-8 3-20 0-28-6-34Z", trim) + circle(0, -42, 5, "#3A1B18") + p("M-6-42C-6-52 6-52 6-42L7-32H-7Z", trim) + line("M-7-2h15", C.pale, 1.6)
  : p("M-6 0C-7-10-7-18-6-24H6C7-18 7-10 6 0H1L0-14-1 0Z", C.cream) + p("M-7-24C-8-34-5-38 0-38S8-34 7-24Z", wrap) + p("M-6-37C-2-32 4-28 7-24L6-20C0-24-6-30-8-34Z", trim) + circle(0, -43, 4.8, "#5B3222") + p("M-5-44A5 5 0 0 1 5-44Z", "#2A1412"));

const dawn = linear("sky", [[0, "#F2B98F"], [0.3, "#F8D0A0"], [0.62, "#FCE6C4"], [1, "#FFF3DC"]]);
const cloud = (x, y, k, c = "#FFF7EA", o = 0.75) => at(x, y, k, p("M-70 0C-66-12-48-12-42-6-38-20-12-22-6-10 2-20 24-18 26-6 38-12 60-10 64 0Z", c, `opacity="${o}"`));

/* ---------- 1. Mangalnath at sunrise ---------- */
export function temple() {
  const W = 600, H = 660, cx = 300, y0 = 470;
  const main = spire(cx, y0 - 122, 92, 204, 12), side = (x) => spire(x, y0 - 122, 34, 104, 8), half = (x, h, w) => spire(x, y0 - 122, w, h, 9, { lit: 1 });
  const L = side(178), R = side(422), l2 = half(236, 142, 34), r2 = half(364, 142, 34), front = spire(cx, y0 - 122, 44, 128, 9, { lit: 1 });
  const pillar = (x) => inked(`M${x - 6} ${y0 - 26}V${y0 - 92}h12v66Z`, "url(#shaft)", 1.1) + inked(`M${x - 11} ${y0 - 92}h22l-4-8h-14ZM${x - 10} ${y0 - 26}h20v-7h-20Z`, C.stone[1], 1) + line(`M${x - 6} ${y0 - 60}h12M${x - 6} ${y0 - 56}h12`, C.ink, 0.8);
  const bay = (a, b) => { const m = (a + b) / 2; return p(`M${a} ${y0 - 26}V${y0 - 78}C${a} ${y0 - 92} ${m - 6} ${y0 - 90} ${m} ${y0 - 98}C${m + 6} ${y0 - 90} ${b} ${y0 - 92} ${b} ${y0 - 78}V${y0 - 26}Z`, "url(#hall)", `stroke="${C.ink}" stroke-width="1.1"`); };
  let s = `<rect width="${W}" height="${H}" fill="url(#sky)"/>`;
  s += circle(466, 216, 120, "url(#halo)") + cloud(120, 232, 1) + cloud(520, 300, 0.9) + cloud(90, 330, 0.7, "#FFF7EA", 0.6) + cloud(420, 118, 0.6);
  s += `<g fill="none" stroke="${C.maroon}" opacity=".55"><circle cx="466" cy="216" r="56" stroke-dasharray="1 7" stroke-width="2"/><circle cx="466" cy="216" r="76" stroke-dasharray="4 9"/></g>` + circle(466, 216, 34, "url(#mars)", `stroke="${C.ink}" stroke-width="1.4"`) + p("M440 206c12 6 26-4 38 2M446 230c14-6 24 4 40-2M452 192c10 3 18-2 26 1", "none", 'stroke="#F2A07A" stroke-width="2" opacity=".6"') + circle(526, 169, 6, C.gold, `stroke="${C.ink}" stroke-width="1"`);
  // far bank
  s += p(`M0 ${y0 - 60}C60 ${y0 - 84} 120 ${y0 - 60} 170 ${y0 - 74}S300 ${y0 - 60} 380 ${y0 - 76} 520 ${y0 - 58} 600 ${y0 - 80}V${y0 + 20}H0Z`, "#E3A98A", 'opacity=".7"') + p(`M0 ${y0 - 30}C90 ${y0 - 54} 160 ${y0 - 30} 240 ${y0 - 40}S460 ${y0 - 24} 600 ${y0 - 48}V${y0 + 46}H0Z`, "#A9A36F");
  s += tree(74, y0 + 2, 1.25, 11) + tree(28, y0 + 8, 1, 5, 1) + tree(536, y0 + 2, 1.15, 23) + tree(580, y0 + 8, 1.05, 9, 1);
  s += L.s + R.s + main.s + l2.s + r2.s + front.s;
  s += pennant(cx, main.tip + 4, 0.66) + pennant(178, L.tip + 3, 0.55) + pennant(422, R.tip + 3, 0.55);
  // roof line, hall and pillars
  s += inked(`M132 ${y0 - 122}h336l10 10H122Z`, C.stone[2]) + inked(`M128 ${y0 - 112}h344v12H128Z`, C.stone[1]) + Array.from({ length: 28 }, (_, i) => p(`M${132 + i * 12} ${y0 - 100}a6 7 0 0 0 12 0Z`, i % 2 ? C.gold : C.maroon)).join("");
  s += p(`M140 ${y0 - 100}h320v74H140Z`, C.stone[3]) + [[146, 176], [192, 226], [374, 408], [424, 454]].map(([a, b]) => bay(a, b)).join("");
  s += p(`M242 ${y0 - 26}V${y0 - 76}C242 ${y0 - 104} 286 ${y0 - 100} 300 ${y0 - 114}C314 ${y0 - 100} 358 ${y0 - 104} 358 ${y0 - 76}V${y0 - 26}Z`, C.stone[0], `stroke="${C.ink}" stroke-width="1.4"`) + p(`M254 ${y0 - 26}V${y0 - 72}C254 ${y0 - 92} 288 ${y0 - 90} 300 ${y0 - 102}C312 ${y0 - 90} 346 ${y0 - 92} 346 ${y0 - 72}V${y0 - 26}Z`, "url(#sanctum)", `stroke="${C.ink}" stroke-width="1.2"`);
  s += circle(cx, y0 - 52, 40, "url(#glow)") + `<g transform="translate(300 ${y0 - 37}) scale(.24)">${inked("M-39 4V-70A39 40 0 0 1 39-70V4Z", "#2A1A24", 3)}${line("M-37-52h74M-37-42h74M-37-32h74", C.pale, 5)}${inked("M-92-2H92C92 14 66 20 44 20H-44C-66 20-92 14-92-2ZM-58 24h116l12 22H-70Z", "#4A3540", 3)}</g>`;
  s += line(`M300 ${y0 - 101}v11`, C.gold, 1.5) + inked(`M293 ${y0 - 80}c0-13 14-13 14 0l2 3h-18Z`, C.gold, 0.9) + circle(300, y0 - 75, 2, C.gold);
  s += garland(256, y0 - 74, 300, y0 - 92, 13, 3.4) + garland(300, y0 - 92, 344, y0 - 74, 13, 3.4);
  s += [138, 184, 234, 366, 416, 462].map(pillar).join("");
  // plinth, carved band and steps
  s += inked(`M118 ${y0 - 26}h364v10H118Z`, C.stone[0]) + inked(`M126 ${y0 - 16}h348v20H126Z`, C.stone[2]) + Array.from({ length: 29 }, (_, i) => p(`M${132 + i * 12} ${y0 + 1}c0-14 9-14 9 0Z`, C.stone[4], 'opacity=".7"')).join("") + inked(`M104 ${y0 + 4}h392v12H104Z`, C.stone[1]) + inked(`M84 ${y0 + 16}h432v26H84Z`, C.stone[3]) + line(Array.from({ length: 17 }, (_, i) => `M${96 + i * 26} ${y0 + 16}v13m-13 0v13`).join("") + `M84 ${y0 + 29}h432`, C.ink, 0.8, 'opacity=".6"');
  for (let i = 0; i < 7; i++) s += inked(`M${250 - i * 7} ${y0 - 26 + i * 10}H${350 + i * 7}V${y0 - 16 + i * 10}H${250 - i * 7}Z`, C.stone[i % 2 ? 1 : 0], 1);
  s += diya(238, y0 - 28, 0.6) + diya(362, y0 - 28, 0.6) + diya(150, y0 + 14, 0.55) + diya(450, y0 + 14, 0.55);
  s += person(276, y0 + 22, 0.92, "#C42B2B", C.gold, 1) + person(296, y0 + 25, 0.95, C.saffron, C.maroon) + person(392, y0 + 42, 1.05, "#2F6B5A", C.pale, 1) + person(196, y0 + 42, 1.05, C.maroon, C.gold);
  // river with the reflection of the temple
  s += `<rect y="${y0 + 42}" width="${W}" height="${H - y0}" fill="url(#river)"/>` + p(`M206 ${y0 + 42}L278 ${H - 24}Q300 ${H + 6} 322 ${H - 24}L394 ${y0 + 42}Z`, "url(#mirror)") + p(`M430 ${y0 + 42}h72l-14 130h-44Z`, "url(#mirror2)");
  s += ripples(0, W, y0 + 50, H, 7, "#FFF1D6", 80, 0.65) + ripples(0, W, y0 + 50, H, 41, "#2F5F5D", 60, 0.4);
  s += [[86, 562, 0.9], [196, 594, 1.1], [330, 570, 0.8], [418, 604, 1.15], [520, 560, 0.85], [280, 628, 1.2]].map(([x, y, k]) => oval(x, y + 9 * k, 24 * k, 4 * k, "#FFD27A", 'opacity=".5"') + p(`M${x - 22 * k} ${y}q${22 * k} ${15 * k} ${44 * k} 0Z`, C.leaf) + diya(x, y, k)).join("");
  s += bird(150, 150) + bird(176, 134, 0.8) + bird(196, 158, 0.7) + bird(372, 90, 0.7) + bird(392, 80, 0.6);
  const defs = dawn + glow + radial("halo", [[0, "#FFF3CF", 1], [0.4, "#FBC98C", 0.6], [1, "#FBC98C", 0]]) + `<radialGradient id="mars" cx=".62" cy=".35" r=".75"><stop offset="0" stop-color="#E8603C"/><stop offset=".55" stop-color="#B3261E"/><stop offset="1" stop-color="#6E0F1A"/></radialGradient>` + linear("river", [[0, "#B8C9B4"], [0.35, "#7FA8A0"], [1, "#3E6E6E"]]) + linear("mirror", [[0, C.stone[3], 0.6], [1, C.stone[3], 0]]) + linear("mirror2", [[0, "#F2A07A", 0.55], [1, "#F2A07A", 0]]) + linear("hall", [[0, "#5E1B22"], [1, "#2C0A12"]]) + radial("sanctum", [[0, "#C9682E"], [1, "#4A101A"]]) + linear("shaft", [[0, C.stone[3]], [0.6, C.stone[1]], [1, C.stone[0]]], 1, 0);
  return framed(W, H, defs, s, arch(W, H, 26, 256, 4));
}

/* A sanctum wall: carved niche, pillars and floor, shared by the indoor scenes. */
function room(W, H, floor, wall, tint) {
  let s = `<rect width="${W}" height="${H}" fill="url(#wall)"/>`;
  for (let y = 40; y < floor; y += 34) for (let x = (y / 34) % 2 ? -20 : 14; x < W + 40; x += 68) s += line(`M${x} ${y}h68v34`, tint, 1, 'opacity=".35"');
  s += p(`M0 ${floor}H${W}V${H}H0Z`, "url(#floor)") + line(`M0 ${floor}H${W}`, C.ink, 1.6);
  for (let i = -6; i <= 6; i++) s += line(`M${W / 2 + i * 44} ${floor}L${W / 2 + i * 96} ${H}`, tint, 1, 'opacity=".5"');
  s += line(`M0 ${floor + 26}H${W}M0 ${floor + 64}H${W}`, tint, 1, 'opacity=".5"');
  return s;
}
const column = (x, floor, w = 44) => inked(`M${x - w / 2} ${floor}V120h${w}V${floor}Z`, "url(#shaft)") + inked(`M${x - w * 0.72} ${floor + 12}h${w * 1.44}v-22h${-w * 1.44}Z`, C.stone[2]) + inked(`M${x - w * 0.62} ${floor - 10}h${w * 1.24}v-10h${-w * 1.24}Z`, C.stone[1]) + [200, 300].map((y) => inked(`M${x - w * 0.58} ${y}h${w * 1.16}v14h${-w * 1.16}Z`, C.stone[1], 1.1) + Array.from({ length: 5 }, (_, i) => circle(x - w * 0.4 + i * w * 0.2, y + 7, 2.6, C.maroon)).join("")).join("") + line(`M${x - w * 0.2} 214v86M${x + w * 0.2} 214v86M${x - w * 0.2} 314V${floor - 22}M${x + w * 0.2} 314V${floor - 22}`, C.ink, 0.8, 'opacity=".5"');
const bell = (x, y, k = 1) => at(x, y, k, line("M0-120V0", C.gold, 2, 'stroke-dasharray="5 3"') + inked("M-6 0h12c0 8 13 14 14 36l6 8h-52l6-8C-19 14-6 8-6 0Z", "url(#brass)") + line("M-19 30h38M-17 25h34", C.ink, 1) + circle(0, 48, 5, C.gold, `stroke="${C.ink}"`));
const defsRoom = (a, b, c, d) => linear("wall", [[0, a], [1, b]]) + linear("floor", [[0, c], [1, d]]) + linear("shaft", [[0, C.stone[3]], [0.45, C.stone[0]], [1, C.stone[3]]], 1, 0) + glow + brass + stoneG + yoniG;

/* ---------- 2. Bhat puja: the Shivling dressed in rice ---------- */
export function bhat() {
  const W = 560, H = 580, F = 424, d = dice(77); let s = room(W, H, F, 0, "#A4553C");
  s += circle(280, 300, 250, "url(#glow)", 'opacity=".8"');
  // niche behind the lingam
  s += inked(arch(300, 372, 0, 150, 3).replace(/^/, ""), "url(#niche)", 2).replace("<path ", `<path transform="translate(130 ${F - 372})" `);
  s += `<g transform="translate(280 238)" opacity=".5">${petals(24, 112, 9, "#F6C46A")}${circle(0, 0, 74, "#8E2A2B")}</g>`;
  s += column(66, F) + column(494, F) + bell(170, 118, 0.72) + bell(390, 118, 0.72);
  // hanging kalash dripping on the lingam
  s += line("M280 0V84M280 84L252 104M280 84L308 104", C.gold, 2.4) + inked("M246 104h68c-3 8-7 9-9 11 26 13 20 45-20 50l-5 7-5-7c-40-5-46-37-20-50-2-2-6-3-9-11Z", "url(#brass)") + line("M243 140q37 14 74 0", C.maroon, 2) + p("M280 180c-4 7-4 11 0 11s4-4 0-11ZM280 198c-3 6-3 9 0 9s3-3 0-9Z", "#BFE0E6", `stroke="#5C8C96" stroke-width=".8"`);
  // rice in a heaped, grainy mass
  let grains = ""; const shade = ["#FFFFFF", "#FFF8EA", "#F3E3C8", "#E6D0AE"];
  for (let i = 0; i < 620; i++) { const t = d(), y = 2 - 122 * t, hw = t > 0.62 ? 50 * Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.62) / 0.4, 2))) : 50 + (0.62 - t) * 10, u = d() * 2 - 1; const sh = u < -0.5 ? 3 : u < 0 ? 2 : u < 0.6 ? 1 : 0; grains += `<ellipse cx="${f(u * hw)}" cy="${f(y)}" rx="3.6" ry="1.5" transform="rotate(${Math.round(d() * 180)} ${f(u * hw)} ${f(y)})" fill="${shade[Math.max(0, sh - (d() > 0.7 ? 1 : 0))]}" stroke="#C9A77C" stroke-width=".35"/>`; }
  const heap = "M-57 4C-60-20-54-34-52-58-50-98-28-124 0-124S50-98 52-58C54-34 60-20 57 4Z";
  const deco = garland(-46, -70, 46, -70, 24, 6.5) + at(0, -84, 1, line("M-22-6Q0 2 22-6M-23 0Q0 8 23 0M-22 6Q0 14 22 6", "#E0A83C", 2.6)) + oval(0, -81, 4, 7, C.red) + hibiscus(0, -122, 1.05) + bilva(-13, -118, 0.7, -50) + bilva(13, -118, 0.7, 50);
  s += lingam(280, 366, 1.12, inked(heap, "#EBD9BB", 1.6) + grains + deco);
  let spill = ""; for (let i = 0; i < 90; i++) { const x = 190 + d() * 180, y = 356 + d() * 8; spill += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="3.6" ry="1.5" transform="rotate(${Math.round(d() * 180)} ${f(x)} ${f(y)})" fill="#FFF8EA" stroke="#C9A77C" stroke-width=".35"/>`; } s += spill;
  // offerings
  const bowl = (x, y, k, fill, heapc) => at(x, y, k, p("M-30-6C-20-30 20-30 30-6Z", heapc, `stroke="${C.ink}" stroke-width="1.1"`) + inked("M-36-6h72c-3 20-16 28-36 28s-33-8-36-28Z", fill) + line("M-28 6q28 10 56 0", C.maroon, 1.4));
  s += kalash(112, 500, 0.95) + bowl(186, 494, 0.95, "url(#brass)", "#FFF6E3") + at(186, 494, 0.95, Array.from({ length: 34 }, () => { const x = d() * 44 - 22, y = -8 - d() * (14 - Math.abs(x) * 0.4); return `<ellipse cx="${f(x)}" cy="${f(y)}" rx="3" ry="1.2" transform="rotate(${Math.round(d() * 180)} ${f(x)} ${f(y)})" fill="#fff" stroke="#C9A77C" stroke-width=".4"/>`; }).join(""));
  s += bowl(398, 494, 0.85, "#B9683F", "#C9472F") + oval(462, 508, 52, 13, "url(#brass)", `stroke="${C.ink}" stroke-width="1.3"`) + oval(462, 505, 42, 9, "#F9DF9F") + hibiscus(440, 500, 0.8) + hibiscus(466, 497, 0.9, 40) + marigold(486, 502, 9) + marigold(452, 506, 8) + bilva(420, 508, 0.7, -70);
  s += hibiscus(262, 500, 1) + marigold(238, 512, 9) + marigold(290, 508, 9, "#D8432B") + bilva(318, 516, 0.8, 60) + diya(238, 474, 1) + diya(330, 480, 1) + diya(280, 540, 1.3) + diya(64, 534, 1.1) + diya(500, 540, 1.1);
  s += garland(-10, 96, 170, 78, 46, 8) + garland(390, 78, 570, 96, 46, 8);
  return framed(W, H, defsRoom("#6B1822", "#B5523A", "#D28A5E", "#8E4632") + linear("niche", [[0, "#3B0912"], [0.6, "#7A1F22"], [1, "#B2502F"]]), s, arch(W, H, 26, 228, 4));
}

/* ---------- 3. Kaal Sarp: the five-hooded naag over the lingam, by moonlight ---------- */
function hoodPart(k, r, dim) {
  const g = dim ? ["#8E6A2E", "#C2943F", "#E0B55C"] : ["#A67A32", "#DDAE4E", "#F6D88E"]; let scales = "";
  for (let y = 36; y < 118; y += 9) { const w = 15 - (y - 36) * 0.03; scales += `M${-w} ${y}Q0 ${y + 7} ${w} ${y}`; }
  let rim = ""; for (const m of [-1, 1]) for (const [x, y, q] of [[34, -6, 3.4], [41, 12, 3.8], [40, 31, 3.4], [31, 48, 2.8]]) rim += oval(m * x, y, q * 0.8, q, C.maroon);
  return `<g transform="rotate(${r}) scale(${k})">` + `<g transform="translate(0 -150)">` +
    inked("M-17 150C-19 110-20 86-30 66-54 44-52 2-32-20-20-34-10-40 0-42 10-40 20-34 32-20 52 2 54 44 30 66 20 86 19 110 17 150Z", g[1], 1.8) +
    p("M-32-20C-52 2-54 44-30 66-22 82-20 104-18 130-24 96-22 70-28 40-32 16-26-6-10-34-18-34-26-28-32-20Z", g[0], 'opacity=".75"') + p("M36-8C46 10 46 38 28 58 40 36 40 10 26-14Z", g[2], 'opacity=".9"') +
    inked("M-15 150C-17 104-14 74-20 52-26 26-16 10 0 10S26 26 20 52C14 74 17 104 15 150Z", "#FFF0CC", 1) + line(scales, "#C08A3E", 1.3) + rim +
    line("M0 6C-16 12-20 14--9 34M0 6C16 12 20 26 9 34", C.maroon, 2.2) + circle(-10, 36, 3, C.maroon) + circle(10, 36, 3, C.maroon) +
    // head
    inked("M-13-14C-26-24-27-42-17-54-10-62 10-62 17-54 27-42 26-24 13-14 8-4-8-4-13-14Z", g[2], 1.7) + p("M-17-52C-26-40-24-24-13-15-17-28-16-42-8-57Z", g[0], 'opacity=".6"') + line("M-9-50q9 6 18 0M-6-44q6 4 12 0", "#B98638", 1.3) +
    [-1, 1].map((m) => `<g transform="translate(${m * 14} -34) rotate(${m * 24})">${oval(0, 0, 4.2, 6, "#F7B733", `stroke="${C.ink}" stroke-width="1.4"`)}${oval(0, 0, 1.3, 5, C.deep)}</g>`).join("") + circle(-4, -20, 1.3, C.ink) + circle(4, -20, 1.3, C.ink) + line("M-11-13Q0-7 11-13", C.ink, 1.5) + line("M0-9V6M0 6l-5 8M0 6l5 8", C.red, 2.2) + p("M0-58C-5-51-4-46 0-43 4-46 5-51 0-58Z", C.red) +
    "</g></g>";
}
export function naag() {
  const W = 560, H = 580, F = 452, d = dice(303); let s = `<rect width="${W}" height="${H}" fill="url(#night)"/>`;
  for (let i = 0; i < 90; i++) s += circle(d() * W, d() * 330, 0.6 + d() * 1.3, C.pale, `opacity="${f(0.4 + d() * 0.6)}"`);
  s += circle(280, 236, 236, "url(#aura)") + `<g transform="translate(280 236)" opacity=".34" fill="none" stroke="${C.gold}" stroke-width="1.6">${Array.from({ length: 48 }, (_, i) => `<path transform="rotate(${i * 7.5})" d="M0-${i % 2 ? 206 : 196}V-${i % 2 ? 232 : 218}"/>`).join("")}<circle r="190"/><circle r="184" stroke-dasharray="2 7"/></g>`;
  s += at(420, 124, 0.9, circle(0, 0, 46, "url(#glow)", 'opacity=".5"') + p("M10-26A27 27 0 1 0 24 14 22 22 0 0 1 10-26Z", "#FFF3D0"));
  // hills, temple silhouettes and the ground
  const far = (x, h, w) => p(`M${x - w} ${F}C${x - w * 0.9} ${F - h * 0.6} ${x - w * 0.3} ${F - h * 0.9} ${x - 3} ${F - h}V${F - h - 12}h6V${F - h}C${x + w * 0.3} ${F - h * 0.9} ${x + w * 0.9} ${F - h * 0.6} ${x + w} ${F}Z`, "#2A0710");
  s += p(`M0 ${F - 46}Q110 ${F - 92} 210 ${F - 40}T420 ${F - 50} 560 ${F - 70}V${F}H0Z`, "#571221") + far(52, 128, 30) + far(96, 84, 20) + far(508, 118, 28) + far(466, 76, 18);
  s += p(`M0 ${F}Q280 ${F - 22} 560 ${F}V${H}H0Z`, "url(#ground)") + line(`M0 ${F}Q280 ${F - 22} 560 ${F}`, C.gold, 1.2, 'opacity=".5"');
  // hoods: outer ones first, middle one last
  s += `<g transform="translate(280 356)">${hoodPart(0.86, -66, 1)}${hoodPart(0.86, 66, 1)}${hoodPart(1.02, -36, 0)}${hoodPart(1.02, 36, 0)}</g><g transform="translate(280 340)">${hoodPart(1.2, 0, 0)}</g>`;
  // coils behind, then the lingam, then coils in front
  const coil = (dd, w) => line(dd, C.ink, w + 3.4) + line(dd, "url(#body)", w) + line(dd, "#FBE3A4", w * 0.24, `stroke-dasharray="1 ${f(w * 0.42)}" opacity=".9"`) + line(dd, "#8A5A22", w * 0.72, `stroke-dasharray="1.6 ${f(w * 0.42)}" opacity=".35" stroke-linecap="butt"`);
  s += coil("M150 436C160 398 400 398 412 436", 30);
  s += lingam(280, 420, 0.98, line("M-37-54Q0-44 37-54M-38-45Q0-35 38-45M-38-36Q0-26 38-36", "#F3E6D4", 4) + oval(0, -42, 5, 9, C.red) + garland(-37, -22, 37, -22, 10, 5) + p("M-27-80C-30-60-30-30-28-8-33-30-34-62-27-80Z", "#C9B7C4", 'opacity=".5"'));
  s += line("M500 452C512 440 520 428 520 410", C.ink, 17) + line("M500 452C512 440 520 428 520 410", "#C2943F", 13.6) + line("M519 420C521 406 518 396 510 388", C.ink, 9) + line("M519 420C521 406 518 396 510 388", "#C2943F", 5.8);
  s += coil("M160 474C190 526 420 528 462 486 480 466 492 462 502 450", 22) + coil("M412 436C446 492 160 512 142 468 138 458 146 448 150 436", 30);
  s += diya(64, 500, 1.2) + diya(498, 520, 1.3) + diya(280, 552, 1.3) + diya(180, 548, 1) + diya(388, 550, 1) + hibiscus(110, 530, 1) + bilva(142, 546, 0.9, -40) + bilva(440, 546, 0.9, 40) + marigold(334, 548, 9) + marigold(226, 550, 9, "#D8432B") + hibiscus(458, 540, 0.9, 30);
  const defs = glow + brass + stoneG + yoniG + linear("night", [[0, "#22050D"], [0.5, "#5A1020"], [1, "#94323A"]]) + radial("aura", [[0, "#F2A65A", 0.75], [0.55, "#C4452F", 0.4], [1, "#7A1424", 0]]) + linear("ground", [[0, "#7A3328"], [1, "#2F0B12"]]) + `<linearGradient id="body" gradientUnits="userSpaceOnUse" x1="110" y1="0" x2="500" y2="0"><stop offset="0" stop-color="#A67A32"/><stop offset=".5" stop-color="#E9BE62"/><stop offset="1" stop-color="#B98638"/></linearGradient>`;
  return framed(W, H, defs, s, arch(W, H, 26, 228, 4));
}

/* ---------- 4. Havan ---------- */
export function havan() {
  const W = 560, H = 580, F = 392, d = dice(19); let s = room(W, H, F, 0, "#8F4A38");
  // courtyard arches opening on the evening sky
  for (const x of [150, 280, 410]) s += p(`M${x - 48} ${F}V214C${x - 48} 176 ${x - 12} 178 ${x} 152 ${x + 12} 178 ${x + 48} 176 ${x + 48} 214V${F}Z`, "url(#dusk)", `stroke="${C.ink}" stroke-width="1.6"`);
  s += `<g opacity=".8">` + p(`M102 ${F}v-40q20-14 48-4t48-6v50ZM232 ${F}v-46q30-12 50 0t46-4v50ZM362 ${F}v-44q26-10 50 2t46-8v50Z`, "#6E3A3C") + "</g>";
  s += [84, 215, 345, 476].map((x) => column(x, F, 34)).join("") + garland(84, 134, 215, 134, 34, 7) + garland(215, 134, 345, 134, 34, 7) + garland(345, 134, 476, 134, 34, 7) + garland(-30, 134, 84, 134, 34, 7) + garland(476, 134, 590, 134, 34, 7);
  s += circle(280, 330, 230, "url(#glow)", 'opacity=".9"');
  const smoke = (x, k) => line(`M${x} 210C${x - 34 * k} 170 ${x + 34 * k} 140 ${x} 96S${x + 26 * k} 40 ${x + 6} 0`, "#FFE9CC", 9, 'opacity=".2"') + line(`M${x} 210C${x - 34 * k} 170 ${x + 34 * k} 140 ${x} 96S${x + 26 * k} 40 ${x + 6} 0`, "#FFF6E6", 2, 'opacity=".5"');
  s += smoke(262, 1) + smoke(300, -1) + smoke(282, 0.6);
  // fire
  const tongue = (x, w, h, c, lean = 0) => p(`M${x - w} 424C${x - w * 1.5} ${424 - h * 0.35} ${x - w * 0.4 + lean} ${424 - h * 0.5} ${x + lean} ${424 - h}C${x + w * 0.3 + lean} ${424 - h * 0.6} ${x + w * 1.5} ${424 - h * 0.4} ${x + w} 424Z`, c);
  s += tongue(280, 74, 214, "#C9351F", 6) + tongue(226, 34, 138, "#D8481F", -12) + tongue(336, 36, 150, "#D8481F", 14) + tongue(280, 56, 172, "#EE7A1F", -4) + tongue(240, 26, 104, "#F08A24", -6) + tongue(322, 26, 112, "#F08A24", 8) + tongue(282, 38, 122, "#FBB53A", 4) + tongue(280, 22, 78, "#FFEDB0");
  for (let i = 0; i < 34; i++) s += circle(280 + (d() - 0.5) * 210, 300 - d() * 200, 1 + d() * 1.8, "#FFD27A", `opacity="${f(0.5 + d() * 0.5)}"`);
  // logs across the kund
  const log = (x, y, r, l = 130) => at(x, y, 1, inked(`M${-l / 2}-8H${l / 2}V8H${-l / 2}Z`, "#7B4630") + line(`M${-l / 2 + 12}-2H${l / 2 - 20}M${-l / 2 + 26} 4H${l / 2 - 10}`, "#A86B45", 1.4) + oval(l / 2, 0, 5, 8, "#D9A06B", `stroke="${C.ink}" stroke-width="1.2"`) + oval(l / 2, 0, 2, 4, "none", 'stroke="#8A5230"'), r);
  s += log(238, 412, -16) + log(322, 412, 196) + log(280, 422, 4, 150);
  // stepped brick kund
  const tier = (y, h, a, b, c) => inked(`M${280 - a} ${y}H${280 + a}L${280 + b} ${y + h}H${280 - b}Z`, c) + line(Array.from({ length: 11 }, (_, i) => `M${f(280 - a + ((i + 1) * 2 * a) / 12)} ${y}v${h / 2}M${f(280 - a + ((i + 0.5) * 2 * a) / 12)} ${y + h / 2}v${h / 2}`).join("") + `M${280 - (a + b) / 2} ${y + h / 2}H${280 + (a + b) / 2}`, C.ink, 0.9, 'opacity=".5"');
  s += tier(428, 24, 112, 116, "#E08A56") + tier(452, 26, 140, 144, "#C96A40") + tier(478, 28, 168, 172, "#A94E33") + line("M168 428h224M140 452h280M112 478h336", "#FFD9A8", 2) + Array.from({ length: 13 }, (_, i) => marigold(130 + i * 25, 492, 7, i % 2 ? "#D8432B" : "#F0A02C")).join("");
  // ladle pouring ghee, kalash, offerings
  s += at(424, 372, 1, line("M0 0L96-44", C.ink, 9) + line("M0 0L96-44", "#C68B4A", 6) + inked("M-34 4C-32-10-4-14 6-2 2 16-26 20-34 4Z", "url(#brass)") + p("M-34 6c-12 10-14 22-12 36 4-14 8-24 18-32Z", "#F8D26A"), -4);
  s += kalash(64, 520, 1.05) + oval(492, 516, 50, 13, "url(#brass)", `stroke="${C.ink}" stroke-width="1.3"`) + oval(492, 512, 40, 9, "#F9DF9F") + p("M462 511c6-24 24-26 32-8 8-14 22-10 26 8Z", "#8E5A34", `stroke="${C.ink}" stroke-width="1"`) + marigold(476, 512, 7) + marigold(508, 513, 7, "#D8432B");
  s += diya(150, 534, 1.15) + diya(280, 548, 1.3) + diya(410, 536, 1.15) + hibiscus(206, 544, 0.95) + bilva(236, 556, 0.8, -60) + bilva(330, 556, 0.8, 60) + hibiscus(358, 544, 0.95, 40);
  return framed(W, H, defsRoom("#5A1420", "#9E4434", "#C98058", "#7C3A2C") + linear("dusk", [[0, "#7E2C44"], [0.5, "#D9694C"], [1, "#F9C07C"]]), s, arch(W, H, 26, 228, 4));
}

/* ---------- 5. Ram Ghat on the Shipra, wide ---------- */
export function ghat() {
  const W = 900, H = 520, Y = 300; let s = `<rect width="${W}" height="${H}" fill="url(#sky)"/>`;
  s += circle(560, 208, 190, "url(#halo)") + circle(560, 208, 40, "url(#sun)") + cloud(250, 90, 1.1) + cloud(730, 110, 1) + cloud(420, 150, 0.7) + cloud(640, 60, 0.6);
  s += p(`M0 ${Y - 40}Q200 ${Y - 76} 420 ${Y - 34}T900 ${Y - 50}V${Y + 10}H0Z`, "#E0A184", 'opacity=".7"') + p(`M360 ${Y - 12}Q520 ${Y - 40} 640 ${Y - 14}T900 ${Y - 24}V${Y + 10}H360Z`, "#A9A36F");
  s += tree(690, Y + 4, 0.8, 31) + tree(868, Y + 8, 1.15, 13) + tree(640, Y + 4, 0.55, 3, 1) + tree(50, Y - 84, 0.9, 37);
  // temples on the right bank
  const a = spire(770, Y - 26, 40, 158, 11), b = spire(706, Y - 26, 24, 88, 8), c = spire(832, Y - 26, 22, 78, 7);
  s += b.s + c.s + a.s + pennant(770, a.tip + 3, 0.7) + pennant(706, b.tip + 3, 0.45);
  s += inked(`M676 ${Y - 26}h186v12H676Z`, C.stone[1]) + inked(`M684 ${Y - 14}h170v20H684Z`, C.stone[2]) + [702, 738, 770, 802, 836].map((x) => p(`M${x - 8} ${Y + 6}v-10c0-7 6-6 8-9 2 3 8 2 8 9v10Z`, "#4A101A")).join("");
  for (let i = 0; i < 4; i++) s += inked(`M${660 - i * 16} ${Y + 6 + i * 9}H${W + 20}v9H${660 - i * 16}Z`, C.stone[i % 2 ? 2 : 0], 1);
  // domed pavilions and the long steps on the left bank
  const chhatri = (x, y, k) => at(x, y, k, p("M-34-4h68v-52h-68Z", "#5E1B22", 'opacity=".55"') + [-32, -11, 11, 32].map((q) => inked(`M${q - 3} 0v-52h6V0Z`, C.stone[q < 0 ? 2 : 0], 1)).join("") + [-21, 0, 21].map((q) => p(`M${q - 8}-52c0 9 3 6 0 0ZM${q - 9}-52q9 12 18 0Z`, C.stone[1])).join("") + inked("M-46-52h92l-6-8h-80Z", C.stone[1], 1.1) + inked("M-34-60C-38-84-14-94 0-106 14-94 38-84 34-60Z", "url(#dome)", 1.4) + line("M-16-60C-20-80-8-92 0-104M16-60C20-80 8-92 0-104M0-60v-42", C.ink, 0.9, 'opacity=".6"') + inked("M-4-106c-5-6 0-11 4-12 4 1 9 6 4 12Z", C.gold, 0.9) + line("M0-118v-9", C.gold, 2) + inked("M-42 0h84v8h-84Z", C.stone[0], 1.1));
  s += inked(`M0 ${Y - 92}H214V${Y}H0Z`, C.stone[3]) + line(`M0 ${Y - 76}h214M0 ${Y - 60}h214`, C.ink, 0.8, 'opacity=".5"') + chhatri(70, Y - 100, 1.12) + chhatri(168, Y - 100, 0.86);
  for (let i = 0; i < 12; i++) { const y = Y - 76 + i * 9.6; s += inked(`M0 ${f(y)}H${222 + i * 17}v9.6H0Z`, C.stone[i % 2 ? 1 : 0], 0.9) + p(`M${212 + i * 17} ${f(y)}h10v9.6h-10Z`, C.stone[3], 'opacity=".6"'); }
  s += person(96, Y - 40, 0.95, "#C42B2B", C.gold, 1) + person(150, Y - 10, 1, C.saffron, C.maroon) + person(214, Y + 8, 1, "#2F6B5A", C.pale, 1) + person(236, Y + 8, 1, C.maroon, C.gold) + person(318, Y + 34, 1.02, "#8A3B7A", C.gold, 1) + person(46, Y - 4, 1, C.gold, C.red) + diya(270, Y + 6, 0.6) + diya(180, Y - 34, 0.55) + diya(120, Y + 20, 0.6);
  // river
  s += p(`M0 ${Y + 38}H${W}V${H}H0Z`, "url(#river)") + p(`M520 ${Y + 38}h80l40 182H480Z`, "url(#mirror)") + p(`M730 ${Y + 42}h80l-28 110h-24Z`, "url(#mirror2)") + p(`M0 ${Y + 38}h410l-60 26H0Z`, C.stone[4], 'opacity=".28"');
  s += ripples(0, W, Y + 48, H, 5, "#FFF1D6", 120, 0.7) + ripples(0, W, Y + 48, H, 99, "#2F5F5D", 90, 0.4) + ripples(500, 620, Y + 44, H, 17, "#FFFBEF", 50, 0.9);
  // boat with a boatman
  s += oval(560, Y + 118, 106, 9, "#234B4B", 'opacity=".4"') + inked(`M462 ${Y + 82}C492 ${Y + 128} 628 ${Y + 128} 662 ${Y + 80} 620 ${Y + 98} 504 ${Y + 98} 462 ${Y + 82}Z`, "#8A4A30") + line(`M470 ${Y + 90}Q560 ${Y + 116} 654 ${Y + 88}`, C.gold, 2.4) + line(`M500 ${Y + 92}v-34M612 ${Y + 92}v-36`, C.ink, 2.4) + inked(`M490 ${Y + 58}Q556 ${Y + 14} 622 ${Y + 56} 556 ${Y + 44} 490 ${Y + 58}Z`, C.saffron) + person(540, Y + 98, 1, "#C42B2B", C.gold, 1) + person(574, Y + 98, 1, C.cream, C.maroon) + person(642, Y + 92, 1.05, C.maroon, C.pale) + line(`M650 ${Y + 60}L700 ${Y + 132}`, "#7B4630", 3);
  s += [[96, 402, 1], [204, 440, 1.2], [330, 400, 0.9], [410, 456, 1.3], [736, 440, 1.2], [820, 398, 0.9], [640, 478, 1.35], [290, 484, 1.3], [120, 484, 1.25]].map(([x, y, k]) => oval(x, y + 10 * k, 26 * k, 4 * k, "#FFD27A", 'opacity=".5"') + p(`M${f(x - 22 * k)} ${y}q${22 * k} ${15 * k} ${44 * k} 0Z`, C.leaf) + diya(x, y, k)).join("");
  s += bird(330, 70) + bird(356, 56, 0.8) + bird(380, 78, 0.7) + bird(612, 128, 0.7) + bird(470, 104, 0.8);
  const defs = dawn + glow + radial("halo", [[0, "#FFF6D8", 1], [0.4, "#FBC98C", 0.6], [1, "#FBC98C", 0]]) + linear("sun", [[0, "#F2A03D"], [1, "#D8432B"]]) + linear("river", [[0, "#D9C9A6"], [0.3, "#8FB3A8"], [1, "#3E6E6E"]]) + linear("mirror", [[0, "#FFD9A0", 0.85], [1, "#FFD9A0", 0]]) + linear("mirror2", [[0, C.stone[3], 0.6], [1, C.stone[3], 0]]) + linear("dome", [[0, C.stone[4]], [0.6, C.stone[1]], [1, C.stone[0]]], 1, 0);
  const m = 10, r = 34, shape = `M${m} ${m + r}A${r} ${r} 0 0 0 ${m + r} ${m}H${W - m - r}A${r} ${r} 0 0 0 ${W - m} ${m + r}V${H - m - r}A${r} ${r} 0 0 0 ${W - m - r} ${H - m}H${m + r}A${r} ${r} 0 0 0 ${m} ${H - m - r}Z`;
  return framed(W, H, defs, s, shape);
}

/* ---------- 6. A lit diya, on the maroon band ---------- */
export function lamp() {
  const W = 360, H = 320;
  const s = circle(180, 116, 158, "url(#glow)") + `<g transform="translate(180 112)" stroke="${C.pale}" stroke-width="2.4" stroke-linecap="round" opacity=".7">${Array.from({ length: 16 }, (_, i) => `<path transform="rotate(${i * 22.5})" d="M0-${i % 2 ? 100 : 94}V-${i % 2 ? 112 : 118}"/>`).join("")}</g>` +
    p("M180 188C132 164 142 104 184 40 222 104 230 166 180 188Z", "#E2571E") + p("M181 186C148 166 154 118 184 72 208 118 214 168 181 186Z", "#F79A2B") + p("M181 184C162 170 166 136 183 108 198 138 200 170 181 184Z", "#FFF1BC") + line("M181 196v-22", C.deep, 4) +
    inked("M58 186C76 266 284 266 304 186 316 180 318 170 310 166 250 190 110 190 58 186Z", "url(#clay)", 2.4) + oval(181, 188, 122, 17, "#7A3320", `stroke="${C.ink}" stroke-width="2"`) + oval(181, 190, 104, 11, "#E9A53A") + line("M80 216Q181 256 284 216", C.pale, 2.6) + Array.from({ length: 11 }, (_, i) => { const t = (i + 1) / 12, x = 82 + 200 * t; return circle(x, 226 + 17 * 4 * t * (1 - t), 4, i % 2 ? C.pale : C.gold, `stroke="${C.ink}" stroke-width=".8"`); }).join("") +
    inked("M144 248h74l12 20H132Z", "#A3512F", 2) + [0].map(() => `<g transform="translate(181 296)">${[-74, -50, -26, 26, 50, 74].map((a) => `<path transform="rotate(${a})" d="M0 0C-16-14-14-40 0-54 14-40 16-14 0 0Z" fill="${Math.abs(a) > 60 ? "#C9606E" : Math.abs(a) > 40 ? "#DE8590" : "#EFA9AE"}" stroke="${C.ink}" stroke-width="1.6"/>`).join("")}<path d="M0 0C-16-14-14-38 0-48 14-38 16-14 0 0Z" fill="#F9D3D2" stroke="${C.ink}" stroke-width="1.6"/></g>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -46 ${W} ${H + 46}" width="${W}" height="${H + 46}"><defs>${glow}${linear("clay", [[0, "#8E3E26"], [0.55, "#D27C48"], [1, "#9A4529"]], 1, 0)}</defs><g stroke-linejoin="round" stroke-linecap="round">${s}</g></svg>\n`;
}

/* ---------- 7. Kalash and offerings ---------- */
export function kalashScene() {
  const W = 560, H = 580, F = 408; let s = room(W, H, F, 0, "#A4553C");
  s += circle(280, 270, 250, "url(#glow)", 'opacity=".8"') + `<g transform="translate(280 262)" opacity=".6">${petals(32, 168, 12, "#E9A04A")}${circle(0, 0, 112, "#8E2A2B")}<g fill="none" stroke="${C.gold}" stroke-width="2"><circle r="104"/><circle r="97" stroke-dasharray="1 8"/></g></g>`;
  s += column(70, F) + column(490, F) + bell(166, 132, 0.72) + bell(394, 132, 0.72) + garland(-10, 104, 166, 84, 46, 8) + garland(394, 84, 570, 104, 46, 8);
  s += inked(`M120 ${F + 8}H440L462 ${F + 42}H98Z`, "#B5323A") + inked(`M98 ${F + 42}H462V${F + 74}H98Z`, "#8E1F2B") + line(`M98 ${F + 50}H462`, C.gold, 4) + Array.from({ length: 14 }, (_, i) => p(`M${98 + i * 26} ${F + 74}a13 14 0 0 0 26 0Z`, i % 2 ? C.gold : "#C9472F", `stroke="${C.ink}" stroke-width="1"`)).join("");
  s += oval(280, F + 26, 96, 13, "#FFF6E3", `stroke="${C.ink}" stroke-width="1.2"`) + kalash(280, F + 18, 2.35) + garland(196, 338, 364, 338, 22, 8);
  s += diya(148, F + 28, 1.5) + diya(412, F + 28, 1.5) + hibiscus(190, F + 34, 1) + hibiscus(370, F + 34, 1, 40);
  const fruit = (x, y, r, c) => circle(x, y, r, c, `stroke="${C.ink}" stroke-width="1.2"`) + p(`M${x - r * 0.5} ${y - r * 0.5}q${r * 0.3} ${-r * 0.4} ${r * 0.8} ${-r * 0.2}`, "none", 'stroke="#FFE9C0" stroke-width="2" opacity=".8"');
  s += oval(134, 532, 70, 17, "url(#brass)", `stroke="${C.ink}" stroke-width="1.4"`) + fruit(104, 514, 17, "#D8432B") + fruit(162, 514, 17, "#E9822B") + fruit(134, 508, 19, "#C42B2B") + bilva(134, 490, 0.6, 20);
  s += oval(428, 532, 70, 17, "url(#brass)", `stroke="${C.ink}" stroke-width="1.4"`) + oval(428, 528, 58, 12, "#F9DF9F") + marigold(398, 526, 11) + marigold(420, 531, 11, "#D8432B") + marigold(442, 525, 11) + hibiscus(464, 526, 0.8) + bilva(378, 530, 0.7, -60) + diya(280, 540, 1.5) + diya(226, 520, 1) + diya(334, 520, 1);
  return framed(W, H, defsRoom("#5F1521", "#B5523A", "#D28A5E", "#8E4632"), s, arch(W, H, 26, 228, 4));
}

/* ---------- 8. The nine grahas over a kundli ---------- */
export function sky() {
  const W = 560, H = 580, d = dice(88), g = (x, y, r, a, b, extra = "") => at(x, y, 1, circle(0, 0, r * 2.2, "url(#glow)", 'opacity=".45"') + circle(0, 0, r, b, `stroke="${C.ink}" stroke-width="1.4"`) + circle(r * 0.22, -r * 0.24, r * 0.72, a, 'opacity=".85"') + extra);
  let s = `<rect width="${W}" height="${H}" fill="url(#night)"/>` + circle(280, 316, 300, "url(#aura)");
  for (let i = 0; i < 150; i++) s += circle(d() * W, d() * H, 0.6 + d() * 1.4, C.pale, `opacity="${f(0.35 + d() * 0.65)}"`);
  s += `<g transform="translate(280 316)" fill="none" stroke="${C.gold}"><circle r="222" stroke-width="1.6"/><circle r="230" stroke-width="1" stroke-dasharray="1 7"/>${Array.from({ length: 72 }, (_, i) => `<path transform="rotate(${i * 5})" d="M0-222V-${i % 6 ? 214 : 204}" stroke-width="1.3"/>`).join("")}</g>`;
  s += `<g transform="translate(280 316)"><path d="M-148-148H148V148H-148Z" fill="#3B0912" fill-opacity=".72" stroke="${C.gold}" stroke-width="4"/><path d="M-140-140H140V140H-140Z" fill="none" stroke="${C.pale}" stroke-width="1"/><path d="M0-140 70-70 0 0-70-70Z" fill="${C.red}" fill-opacity=".55"/><path d="M-140-140 140 140M140-140-140 140M0-140 140 0 0 140-140 0Z" fill="none" stroke="${C.gold}" stroke-width="2.4"/></g>`;
  const sun = `<g fill="#F9C45A">${Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${i * 30})" d="M-4-23L0-34 4-23Z"/>`).join("")}</g>`;
  s += at(280, 246, 1, sun) + g(280, 246, 21, "#FBB53A", "#E9822B") + at(210, 200, 1, circle(0, 0, 34, "url(#glow)", 'opacity=".5"') + p("M6-17A18 18 0 1 0 17 8 15 15 0 0 1 6-17Z", "#FFF3D0")) + g(166, 248, 14, "#E8603C", "#A81F22") + g(208, 316, 12, "#8DB36B", "#4F7A45");
  s += g(166, 386, 18, "#F3C978", "#C98A3A", line("M-17-3q17 6 34 0M-16 5q16 6 32 0", "#A9682A", 2)) + g(280, 386, 14, "#FFFFFF", "#D9D3E6") + g(352, 316, 15, "#7F8FB8", "#3F4C78", `<ellipse rx="27" ry="7" transform="rotate(-18)" fill="none" stroke="${C.pale}" stroke-width="2.6"/>`) + g(394, 246, 13, "#6B5A72", "#2E2036") + g(394, 386, 13, "#A9826B", "#6B4636");
  s += at(410, 104, 0.9, circle(0, 0, 40, "url(#glow)", 'opacity=".5"') + `<path d="M0-22 5-5 22 0 5 5 0 22-5 5-22 0-5-5Z" fill="#FFF3D0"/>`) + at(96, 142, 0.6, `<path d="M0-22 5-5 22 0 5 5 0 22-5 5-22 0-5-5Z" fill="#FFF3D0"/>`);
  return framed(W, H, glow + linear("night", [[0, "#1F0A1E"], [0.55, "#4A1028"], [1, "#7A1F2E"]]) + radial("aura", [[0, "#D9694C", 0.55], [1, "#7A1424", 0]]), s, arch(W, H, 26, 228, 4));
}

/* ---------- small medallions for the cards and page headings ---------- */
export function medallion(body, defs = "", bg = "#FBE6C8") {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120"><defs>${glow}${brass}${stoneG}${yoniG}${defs}<clipPath id="c"><circle cx="60" cy="60" r="50"/></clipPath></defs><g fill="${C.gold}" stroke="${C.maroon}" stroke-width=".8">${Array.from({ length: 24 }, (_, i) => `<path transform="rotate(${i * 15} 60 60)" d="M53 9C54 3 58 1 60 1 62 1 66 3 67 9Z"/>`).join("")}</g><circle cx="60" cy="60" r="52" fill="${bg}"/><g clip-path="url(#c)" stroke-linecap="round" stroke-linejoin="round">${body}</g><circle cx="60" cy="60" r="51" fill="none" stroke="${C.maroon}" stroke-width="3.4"/><circle cx="60" cy="60" r="51" fill="none" stroke="${C.gold}" stroke-width="1.4"/></svg>\n`;
}
const nightBg = "#5A1020";
const spireSmall = (x, base, w, h) => { const q = spire(x, base, w, h, 7); return q.s + pennant(x, q.tip + 3, 0.5); };
export const medals = {
  mangal: () => medallion(circle(60, 60, 56, "url(#glow)") + `<g fill="none" stroke="${C.pale}" opacity=".8"><circle cx="60" cy="60" r="38" stroke-dasharray="1 6" stroke-width="2"/></g>` + circle(60, 60, 25, "url(#m)", `stroke="${C.ink}" stroke-width="1.6"`) + line("M42 53c9 5 19-3 30 2M44 70c10-5 18 3 30-1M52 43c7 3 12-1 18 1", "#F2A07A", 2, 'opacity=".7"') + circle(89, 36, 5, C.gold, `stroke="${C.ink}"`), `<radialGradient id="m" cx=".62" cy=".35" r=".75"><stop offset="0" stop-color="#E8603C"/><stop offset=".55" stop-color="#B3261E"/><stop offset="1" stop-color="#6E0F1A"/></radialGradient>`, nightBg),
  bhat: () => { const d = dice(5); let g = ""; for (let i = 0; i < 90; i++) { const t = d(), hw = t > 0.6 ? 46 * Math.sqrt(1 - Math.pow((t - 0.6) / 0.42, 2)) : 50, x = (d() * 2 - 1) * hw, y = -120 * t; g += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="7" ry="3" transform="rotate(${Math.round(d() * 180)} ${f(x)} ${f(y)})" fill="${x < -10 ? "#EBD7B5" : "#fff"}" stroke="#B98E5C" stroke-width=".8"/>`; } return medallion(circle(60, 52, 54, "url(#glow)") + lingam(60, 82, 0.48, inked("M-57 4C-60-20-54-34-52-58-50-98-28-124 0-124S50-98 52-58C54-34 60-20 57 4Z", "#EBD9BB", 2.4) + g + garland(-46, -52, 46, -52, 24, 9)) + hibiscus(60, 24, 0.6), "", "#8E2A2B"); },
  naag: () => medallion(circle(60, 60, 58, "url(#glow)", 'opacity=".7"') + at(60, 118, 1, hoodPart(0.33, -48, 1) + hoodPart(0.33, 48, 1) + hoodPart(0.43, 0, 0)), "", nightBg),
  rahu: () => medallion(circle(60, 60, 62, "url(#glow)") + `<g transform="translate(60 60)" fill="#F9C45A">${Array.from({ length: 20 }, (_, i) => `<path transform="rotate(${i * 18})" d="M-3-29L0-${i % 2 ? 42 : 36} 3-29Z"/>`).join("")}</g>` + circle(60, 60, 28, "#FBB53A", `stroke="${C.ink}" stroke-width="1"`) + circle(64, 57, 25, "#1F0A14") + p("M46 72A25 25 0 0 0 82 74 30 30 0 0 1 46 72Z", "#5A2A3A"), "", "#3B0912"),
  fire: () => medallion(circle(60, 56, 58, "url(#glow)") + p("M36 82C22 58 48 48 58 14 72 40 100 56 84 82Z", "#D8431F") + p("M42 82C34 62 54 56 60 32 68 52 86 62 78 82Z", "#F39026") + p("M50 82C46 70 56 66 60 52 64 64 74 70 70 82Z", "#FFEDB0") + inked("M30 80h60l3 10H27Z", "#E08A56") + inked("M20 90h80l4 12H16Z", "#C96A40") + line("M44 80v10M60 80v10M76 80v10M36 90v12M52 90v12M68 90v12M84 90v12", C.ink, 0.9), "", "#7A1F22"),
  kumbh: () => medallion(circle(60, 60, 58, "url(#glow)", 'opacity=".8"') + kalash(60, 103, 0.86), "", "#B5523A"),
  kundli: () => medallion(`<path d="M28 28H92V92H28Z" fill="#FFF6E6" stroke="${C.maroon}" stroke-width="2.6"/><path d="M60 28 76 44 60 60 44 44Z" fill="${C.gold}"/><path d="M60 60 76 76 60 92 44 76Z" fill="#E08A6A"/><path d="M28 28 92 92M92 28 28 92M60 28 92 60 60 92 28 60Z" fill="none" stroke="${C.maroon}" stroke-width="1.8"/>` + circle(60, 44, 5, C.red) + circle(44, 60, 4, C.leaf) + circle(76, 60, 4, "#3F4C78") + circle(60, 76, 4.5, C.maroon)),
  match: () => { const ring = (x, y, c1, c2) => Array.from({ length: 16 }, (_, i) => marigold(x + 21 * Math.cos((i * Math.PI) / 8), y + 21 * Math.sin((i * Math.PI) / 8), 5.6, i % 4 ? c1 : c2)).join(""); return medallion(ring(46, 56, "#F0A02C", "#D8432B") + ring(74, 66, "#D8432B", "#F0A02C") + circle(46, 56, 5, C.red) + circle(74, 66, 5, C.gold, `stroke="${C.ink}"`)); },
  temple: () => medallion(circle(82, 38, 11, "#E2571E") + p("M0 92Q60 80 120 92V120H0Z", "#7FA8A0") + spireSmall(36, 86, 11, 26) + spireSmall(84, 86, 11, 26) + spireSmall(60, 86, 17, 38) + inked("M20 84h80v9H20Z", C.stone[1])),
  days: () => medallion(inked("M30 32h60v58H30Z", "#FFF9EE", 2) + inked("M30 32h60v16H30Z", C.red, 2) + line("M44 26v12M76 26v12", C.gold, 4) + p("M64 54A14 14 0 1 0 74 76 12 12 0 0 1 64 54Z", C.gold, `stroke="${C.ink}" stroke-width="1.4"`) + `<path d="M76 54l1.800 5 5 1.800-5 1.800-1.800 5-1.800-5-5-1.800 5-1.800Z" fill="${C.maroon}"/>`.replaceAll(".800", ".8")),
  list: () => medallion(oval(60, 72, 44, 18, "url(#brass)", `stroke="${C.ink}" stroke-width="1.8"`) + oval(60, 69, 36, 12, "#F9DF9F") + diya(60, 66, 1.35) + marigold(34, 70, 7) + hibiscus(86, 70, 0.62) + marigold(46, 78, 6, "#D8432B") + marigold(74, 78, 6)),
  road: () => medallion(p("M0 74Q60 62 120 74V120H0Z", "#7FA8A0") + ripples(6, 114, 80, 112, 3, "#FFF1D6", 16, 0.8) + circle(84, 44, 12, "#E2571E") + inked("M22 78C34 98 86 98 98 76 84 86 38 86 22 78Z", "#8A4A30") + inked("M36 66Q60 44 86 64 60 58 36 66Z", C.saffron) + line("M42 82V64M80 82V63", C.ink, 1.8) + person(60, 84, 0.8, "#C42B2B", C.gold, 1)),
};

export const scenes = { temple: [temple, 600, 660], bhat: [bhat, 560, 580], naag: [naag, 560, 580], havan: [havan, 560, 580], kalash: [kalashScene, 560, 580], sky: [sky, 560, 580], ghat: [ghat, 900, 520], lamp: [lamp, 360, 366] };
