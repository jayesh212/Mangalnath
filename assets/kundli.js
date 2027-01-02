/* Draws a North Indian kundli as an HTML string. Used by the build and by the checker. */
(function (root) {
  const POLY = ["200,0 300,100 200,200 100,100", "0,0 200,0 100,100", "0,0 100,100 0,200", "0,200 100,100 200,200 100,300", "0,200 100,300 0,400", "0,400 100,300 200,400", "200,400 100,300 200,200 300,300", "200,400 300,300 400,400", "400,400 300,300 400,200", "400,200 300,300 200,200 300,100", "400,200 300,100 400,0", "400,0 300,100 200,0"];
  const MID = [[200, 92], [100, 39], [39, 100], [96, 200], [39, 300], [100, 361], [200, 308], [300, 361], [361, 300], [304, 200], [361, 100], [300, 39]];
  // Where the sign number sits: the corner of each house nearest the middle of its side.
  const NUM = [[200, 184], [100, 88], [87, 104], [184, 204], [87, 304], [100, 320], [200, 224], [300, 320], [313, 304], [216, 204], [313, 104], [300, 88]];

  // The painted pictures (scripts/kundli.cjs) run from BOX[0] and are BOX[1] wide.
  const BOX = [-40, 480];

  // Each graha as its own gemstone: [light, middle, dark, letter].
  const GEM = {
    su: ["#FF9A8C", "#C8102E", "#5E0312", "#fff"], mo: ["#FFFFFF", "#F1ECE4", "#A99F92", "#3A1A12"], ma: ["#FFB08A", "#E0401F", "#7C1408", "#fff"],
    me: ["#8BE3B0", "#0E8A50", "#033D22", "#fff"], ju: ["#FFF1A8", "#F0BE2E", "#93640A", "#3A1A12"], ve: ["#FFFFFF", "#DCEBF3", "#8AA5B5", "#3A1A12"],
    sa: ["#8FB2FF", "#1F3FA6", "#0A1650", "#fff"], ra: ["#E8A070", "#8A3A14", "#3A1204", "#fff"], ke: ["#F2EFB0", "#B5AE58", "#5C5718", "#2E1408"],
  };
  const KEY = { "सू": "su", "चं": "mo", "मं": "ma", "बु": "me", "गु": "ju", "शु": "ve", "श": "sa", "रा": "ra", "के": "ke", Su: "su", Mo: "mo", Ma: "ma", Me: "me", Ju: "ju", Ve: "ve", Sa: "sa", Ra: "ra", Ke: "ke" };
  const DEFS = `<defs><linearGradient id="k-rim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF0B8"/><stop offset=".45" stop-color="#C98F2C"/><stop offset="1" stop-color="#6B3F0C"/></linearGradient>${Object.entries(GEM).map(([k, [a, b, c]]) => `<radialGradient id="k-${k}" cx=".36" cy=".3" r=".78"><stop offset="0" stop-color="${a}"/><stop offset=".42" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`).join("")}</defs>`;

  // The gems of one house: in rows, or in columns where the house is tall and narrow.
  function gems(h, list) {
    const tall = [3, 5, 9, 11].includes(h), rows = [];
    for (let i = 0; i < list.length; i += 3) rows.push(list.slice(i, i + 3));
    const r = rows.length > 2 ? 11 : rows.length > 1 ? 13.5 : 17, gap = 2 * r + 2.5;
    return rows.map((row, i) => row.map((t, j) => {
      const a = (j - (row.length - 1) / 2) * gap, b = (i - (rows.length - 1) / 2) * gap;
      const k = KEY[t], x = (MID[h - 1][0] + (tall ? b : a)).toFixed(1), y = (MID[h - 1][1] + (tall ? a : b)).toFixed(1);
      return `<g transform="translate(${x} ${y})${r === 17 ? "" : ` scale(${(r / 17).toFixed(2)})`}"><circle cx="1.5" cy="2.5" r="18" fill="#2A0804" opacity=".35"/><circle r="17.4" fill="url(#k-rim)"/><circle r="14.6" fill="#4A1A08"/><circle r="13.8" fill="url(#k-${k})"/><ellipse cx="-3.5" cy="-8.4" rx="6.6" ry="3" fill="#fff" opacity=".5" transform="rotate(-22 -3.5 -8.4)"/><text y="6" fill="${GEM[k][3]}">${t}</text></g>`;
    }).join("")).join("");
  }

  /* The small key charts: { label, rahu: house, ketu: house }.
     The full chart: { label, planets: {house: [text]}, sign: 0-11 of house 1 or null, numbers, hot: [houses], serpent: {from, dir}, base: folder of the pictures } */
  function draw(o) {
    if (o.rahu) return `<svg class="kundli" viewBox="-14 -14 428 428" ${o.label ? `role="img" aria-label="${o.label}"` : 'aria-hidden="true"'}>${POLY.map((p, i) => `<polygon points="${p}" class="h${o.rahu === i + 1 ? " r" : o.ketu === i + 1 ? " k" : ""}"/>`).join("")}</svg>`;
    const img = (f) => `<img src="${o.base}${f}.webp" width="1000" height="1000" alt="" loading="lazy" decoding="async">`;
    const svg = (s) => `<svg viewBox="${BOX[0]} ${BOX[0]} ${BOX[1]} ${BOX[1]}" aria-hidden="true">${s}</svg>`;
    let s = DEFS;
    for (let h = 1; h <= 12; h++) {
      const n = o.sign == null ? (o.numbers ? h : "") : ((o.sign + h - 1) % 12) + 1;
      if (n !== "") s += `<text class="n" x="${NUM[h - 1][0]}" y="${NUM[h - 1][1]}">${n}</text>`;
      s += gems(h, (o.planets && o.planets[h]) || []);
    }
    const hot = (o.hot || []).map((h) => `<polygon points="${POLY[h - 1]}"/>`).join("");
    return `<div class="kundli-full" role="img" aria-label="${o.label}">${img("kundli")}${hot ? svg(hot).replace("<svg", '<svg class="hot"') : ""}${o.serpent ? img(`naag-${o.serpent.from}${o.serpent.dir > 0 ? "f" : "b"}`) : ""}${svg(s)}</div>`;
  }
  const api = { draw, MID, BOX };
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.Kundli = api;
})(typeof self !== "undefined" ? self : this);
