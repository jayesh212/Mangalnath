/* Draws a North Indian kundli as an SVG string. Used by the build and by the checker. */
(function (root) {
  const POLY = ["200,0 300,100 200,200 100,100", "0,0 200,0 100,100", "0,0 100,100 0,200", "0,200 100,100 200,200 100,300", "0,200 100,300 0,400", "0,400 100,300 200,400", "200,400 100,300 200,200 300,300", "200,400 300,300 400,400", "400,400 300,300 400,200", "400,200 300,300 200,200 300,100", "400,200 300,100 400,0", "400,0 300,100 200,0"];
  const MID = [[200, 92], [100, 38], [36, 100], [96, 200], [36, 300], [100, 364], [200, 308], [300, 364], [364, 300], [304, 200], [364, 100], [300, 38]];
  // Where the sign number sits: the corner of each house nearest the middle of its side.
  const NUM = [[200, 184], [100, 88], [87, 104], [184, 204], [87, 304], [100, 320], [200, 224], [300, 320], [313, 304], [216, 204], [313, 104], [300, 88]];

  // Points along a smooth curve through the given house centres.
  function curve(houses, per) {
    const p = houses.map((h) => MID[h - 1]);
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c;
      for (let k = 0; k < per; k++) {
        const t = k / per, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }

  // Serpent from Rahu's house (mouth) to Ketu's house (tail). dir is +1 or -1 through the houses.
  function serpent(from, dir) {
    const houses = Array.from({ length: 7 }, (_, i) => ((from - 1 + dir * i + 120) % 12) + 1);
    const pts = curve(houses, 9);
    const n = pts.length;
    const at = (i, j) => pts[i][j].toFixed(1);
    let s = "";
    // The same body twice: a wider ink line first, then the pale fill, which leaves an outline.
    for (const [cls, extra] of [["sn", 3], ["sf", 0]])
      for (let i = n - 2; i >= 0; i--) s += `<line class="${cls}" x1="${at(i, 0)}" y1="${at(i, 1)}" x2="${at(i + 1, 0)}" y2="${at(i + 1, 1)}" stroke-width="${(i < 3 ? 23 - i : 20 * (1 - i / n) + 3) + extra}"/>`.replace(/stroke-width="([\d.]+)"/, (_, w) => `stroke-width="${(+w).toFixed(1)}"`);
    // Belly bands across the body.
    for (let i = 4; i < n - 6; i += 2) {
      const dx = pts[i + 1][0] - pts[i - 1][0], dy = pts[i + 1][1] - pts[i - 1][1], l = Math.hypot(dx, dy) || 1, w = (20 * (1 - i / n) + 3) / 2 - 1;
      s += `<line class="sc" x1="${(pts[i][0] - (dy / l) * w).toFixed(1)}" y1="${(pts[i][1] + (dx / l) * w).toFixed(1)}" x2="${(pts[i][0] + (dy / l) * w).toFixed(1)}" y2="${(pts[i][1] - (dx / l) * w).toFixed(1)}"/>`;
    }
    s += `<path class="bl" fill="none" stroke-linecap="round" d="M${pts.slice(4, n - 8).map((q) => q.map((v) => v.toFixed(1)).join(" ")).join("L")}"/>`;
    // Hood, eyes and tongue, turned to face away from the body.
    const [hx, hy] = pts[0], turn = (Math.atan2(hy - pts[2][1], hx - pts[2][0]) * 180) / Math.PI;
    s += `<g transform="translate(${hx.toFixed(1)} ${hy.toFixed(1)}) rotate(${turn.toFixed(1)})"><path class="to" d="M44 0h11m0 0 7-5m-7 5 7 5"/><path class="hd" d="M-14-12C0-30 28-24 45-5q3 5 0 10C28 24 0 30-14 12Z"/><circle class="ey" cx="32" cy="-7.5" r="3.2"/><circle class="ey" cx="32" cy="7.5" r="3.2"/></g>`;
    return `<g class="serpent" aria-hidden="true">${s}</g>`;
  }

  /* o: { label, planets: {house: [text]}, sign: 0-11 of house 1 or null, hot: [houses], rahu: house, ketu: house, serpent: {from, dir} } */
  function draw(o) {
    const hot = o.hot || [];
    let s = POLY.map((p, i) => `<polygon points="${p}" class="h${hot.includes(i + 1) ? " hot" : ""}${o.rahu === i + 1 ? " r" : o.ketu === i + 1 ? " k" : ""}"/>`).join("");
    if (o.serpent) s += serpent(o.serpent.from, o.serpent.dir);
    for (let h = 1; h <= 12; h++) {
      const n = o.sign == null ? (o.numbers ? h : "") : ((o.sign + h - 1) % 12) + 1;
      if (n !== "") s += `<text class="n" x="${NUM[h - 1][0]}" y="${NUM[h - 1][1]}">${n}</text>`;
      const t = (o.planets && o.planets[h]) || [];
      const per = [3, 5, 9, 11].includes(h) ? 2 : 3;
      const rows = [];
      for (let i = 0; i < t.length; i += per) rows.push(t.slice(i, i + per));
      const step = rows.length > 2 ? 19 : 23;
      rows.forEach((r, i) => {
        s += `<text class="g" x="${MID[h - 1][0]}" y="${(MID[h - 1][1] + 7 + (i - (rows.length - 1) / 2) * step).toFixed(1)}">${r.map((x) => `<tspan class="${/^(मं|Ma)$/.test(x) ? "ma" : /^(रा|के|Ra|Ke)$/.test(x) ? "rk" : ""}">${x}</tspan>`).join(" ")}</text>`;
      });
    }
    if (!o.rahu) s = `<path class="fr" d="M-8-8H408V408H-8Z"/><path class="fr2" d="M-12-12H412V412H-12Z"/>` + s;
    return `<svg class="kundli" viewBox="-14 -14 428 428" ${o.label ? `role="img" aria-label="${o.label}"` : 'aria-hidden="true"'}>${s}</svg>`;
  }
  const api = { draw };
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.Kundli = api;
})(typeof self !== "undefined" ? self : this);
