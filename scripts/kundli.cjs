/* Paints the pictures behind the kundli: the framed paper (kundli.webp) and the cobra for each house of Rahu and each
   direction (naag-1f.webp to naag-12b.webp), into assets/photos/. Needs Playwright: node scripts/kundli.cjs */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const { MID, BOX } = require("../assets/kundli.js");
const out = path.join(__dirname, "../assets/photos");

// Everything below runs in the page. Units are those of the kundli: the chart is 400 wide, the picture runs from BOX[0].
function painter({ MID, BOX }) {
  const S = 2000, K = S / BOX[1], O = BOX[0];
  const mix = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const hash = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
  const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = smooth(0, 1, x - i), v = smooth(0, 1, y - j); return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v); };
  const fbm = (x, y, n = 4) => { let s = 0, a = 0.5; for (let i = 0; i < n; i++) { s += a * noise(x, y); x *= 2.03; y *= 2.03; a /= 2; } return s; };
  const canvas = (n = S) => { const c = document.createElement("canvas"); c.width = c.height = n; return c; };
  const unit = (c) => { const g = c.getContext("2d"); g.setTransform(K, 0, 0, K, -O * K, -O * K); g.lineJoin = g.lineCap = "round"; return g; };
  const save = (c, q) => { const s = canvas(1000), g = s.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(c, 0, 0, 1000, 1000); return s.toDataURL("image/webp", q); };
  const L = [-0.5, -0.6, 0.63];
  const ramp = (stops, t) => { t = clamp(t) * (stops.length - 1); const i = Math.min(stops.length - 2, Math.floor(t)), f = t - i; return stops[i].map((v, k) => mix(v, stops[i + 1][k], f)); };
  const GOLD = [[58, 26, 6], [128, 76, 18], [196, 138, 44], [240, 198, 98], [255, 244, 204]];

  // Lights a grey height drawing as cast gold and lays it on g, with a soft shadow.
  function gold(g, paint, blur = 5) {
    const h = canvas(), a = unit(h); a.fillStyle = a.strokeStyle = "#fff"; paint(a, false);
    const soft = canvas(), b = soft.getContext("2d"); b.fillStyle = "#000"; b.fillRect(0, 0, S, S);
    for (const [r, o] of [[blur, 1], [blur / 2.5, 0.5]]) { b.globalAlpha = o; b.filter = `blur(${r}px)`; b.drawImage(h, 0, 0); }
    const H = b.getImageData(0, 0, S, S).data, m = a.getImageData(0, 0, S, S), D = m.data;
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = (y * S + x) * 4; if (!D[i + 3]) continue;
      const nx = (H[i - 4] - H[i + 4]) * 0.07, ny = (H[i - S * 4] - H[i + S * 4]) * 0.07, l = Math.hypot(nx, ny, 1);
      const d = (nx * L[0] + ny * L[1] + L[2]) / l, c = ramp(GOLD, 0.06 + d * 0.72 + Math.pow(clamp(d), 14) * 0.32 + (fbm(x / 40, y / 40, 3) - 0.45) * 0.18);
      D[i] = c[0]; D[i + 1] = c[1]; D[i + 2] = c[2];
    }
    a.putImageData(m, 0, 0);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.shadowColor = "rgba(40,8,4,.6)"; g.shadowBlur = 7; g.shadowOffsetX = 3; g.shadowOffsetY = 4; g.drawImage(h, 0, 0); g.restore();
  }
  const petal = (g, len, w) => { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(w, -len * 0.3, w, -len * 0.7, 0, -len); g.bezierCurveTo(-w, -len * 0.7, -w, -len * 0.3, 0, 0); };
  const flower = (g, x, y, n, len, w, how, turn = 0) => { for (let i = 0; i < n; i++) { g.save(); g.translate(x, y); g.rotate(turn + (i * 2 * Math.PI) / n); petal(g, len, w); g[how](); g.restore(); } };
  const dot = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };

  function plate() {
    const c = canvas(), g = unit(c), px = g.createImageData(S, S), D = px.data;
    // Old paper: soft clouds, fibres and a tea-brown edge.
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = (y * S + x) * 4, u = x / K + O, v = y / K + O, e = Math.min(u, v, 400 - u, 400 - v);
      const n = fbm(u / 46, v / 46, 5), f = fbm(u / 3, v / 22, 2) * 0.5 + fbm(u / 24 + 9, v / 2.6, 2) * 0.5, grain = hash(x, y);
      const age = clamp((n - 0.42) * 1.1) + (1 - smooth(0, 58, e + (n - 0.5) * 50)) * 0.62;
      const k = 1 + (f - 0.4) * 0.09 + (grain - 0.5) * 0.035;
      D[i] = mix(255, 226, age) * k; D[i + 1] = mix(244, 186, age) * k; D[i + 2] = mix(219, 124, age) * k; D[i + 3] = 255;
    }
    g.putImageData(px, 0, 0);
    // A faint lotus wheel printed on the paper.
    g.strokeStyle = "rgba(150,78,22,.24)"; g.lineWidth = 0.7;
    for (const [n, len, w] of [[12, 62, 13], [24, 112, 12], [24, 168, 17]]) flower(g, 200, 200, n, len, w, "stroke", n === 24 && len > 150 ? Math.PI / 24 : 0);
    for (const r of [64, 115, 171, 175]) { g.beginPath(); g.arc(200, 200, r, 0, 7); g.stroke(); }
    for (const [x, y] of [[0, 0], [400, 0], [0, 400], [400, 400]]) { g.save(); g.beginPath(); g.rect(0, 0, 400, 400); g.clip(); flower(g, x, y, 24, 66, 9, "stroke"); flower(g, x, y, 24, 40, 6, "stroke"); g.restore(); }
    // House lines: maroon ink with a gold thread laid along it.
    const lines = (a) => { a.beginPath(); for (const [p, q, r, s] of [[0, 0, 400, 400], [400, 0, 0, 400], [200, 0, 400, 200], [400, 200, 200, 400], [200, 400, 0, 200], [0, 200, 200, 0]]) { a.moveTo(p, q); a.lineTo(r, s); } a.stroke(); };
    g.strokeStyle = "rgba(94,15,28,.16)"; g.lineWidth = 8; lines(g);
    g.strokeStyle = "#6E1120"; g.lineWidth = 3.6; lines(g);
    gold(g, (a) => { a.lineWidth = 1.5; lines(a); }, 2);
    // Frame: maroon enamel between gold rims, with a lotus border.
    const ring = (a, m, w) => { a.lineWidth = w; a.strokeRect(-m, -m, 400 + 2 * m, 400 + 2 * m); };
    g.save(); g.shadowColor = "rgba(50,14,4,.7)"; g.shadowBlur = 34; g.lineJoin = "miter"; g.strokeStyle = "#5A0C1A"; ring(g, 19, 38); g.restore();
    g.save(); g.lineJoin = "miter"; const en = g.createLinearGradient(-38, -38, 438, 438); en.addColorStop(0, "#9A1C2E"); en.addColorStop(0.5, "#6A0F1F"); en.addColorStop(1, "#4A0813"); g.strokeStyle = en; ring(g, 19, 38); g.restore();
    gold(g, (a) => { a.lineJoin = "miter"; ring(a, 2.4, 4.8); ring(a, 35, 6); }, 8);
    for (const over of [false, true]) gold(g, (a) => {
      const N = 18, step = 400 / N;
      for (let side = 0; side < 4; side++) {
        a.save(); a.translate(200, 200); a.rotate((side * Math.PI) / 2); a.translate(-200, -200);
        for (let i = 0; i < N; i++) {
          const x = (i + 0.5) * step;
          for (const t of over ? [0] : [-1.15, -0.62, 0.62, 1.15]) { a.save(); a.translate(x, -10); a.rotate(t); petal(a, t ? (Math.abs(t) > 1 ? 10.5 : 14) : 16.5, 4.6); a.fill(); a.restore(); }
          if (over) continue;
          dot(a, x, -9.6, 1.9);
          if (i) { dot(a, i * step, -25.5, 1.7); a.save(); a.translate(i * step, -9); petal(a, 9, 1.8); a.fill(); a.restore(); }
        }
        if (!over) for (let i = 0; i <= 74; i++) dot(a, -4 + (i * 408) / 74, -7.2, 1.35);
        a.restore();
      }
    }, 5);
    for (const [x, y] of [[-19, -19], [419, -19], [-19, 419], [419, 419]]) {
      g.fillStyle = "#6A0F1F"; g.fillRect(x - 14, y - 14, 28, 28);
      gold(g, (a) => { flower(a, x, y, 8, 15, 5, "fill", Math.PI / 8); }, 7);
      gold(g, (a) => { flower(a, x, y, 8, 10, 3.6, "fill"); dot(a, x, y, 3.4); }, 5);
    }
    // Rosettes where the lines cross.
    const cross = [[200, 200], [100, 100], [300, 100], [100, 300], [300, 300]];
    for (const [x, y] of cross) { g.fillStyle = "#6E1120"; dot(g, x, y, 7.4); }
    gold(g, (a) => { for (const [x, y] of cross) { flower(a, x, y, 8, 6.6, 2.3, "fill"); dot(a, x, y, 1.9); } }, 4);
    return save(c, 0.84);
  }

  function naag(from, dir) {
    const houses = Array.from({ length: 7 }, (_, i) => ((from - 1 + dir * i + 120) % 12) + 1), at = houses.map((h) => MID[h - 1]);
    // The head and the tail tip run on past the first and last house, along the edge in the corner houses.
    const past = (h, p, q, len, bend) => {
      let dx = p[0] - q[0], dy = p[1] - q[1];
      if ([2, 6, 8, 12].includes(h)) dy = 0; else if ([3, 5, 9, 11].includes(h)) dx = 0; else { const m = Math.hypot(dx, dy); dx = dx / m + (200 - p[0] ? Math.sign(200 - p[0]) * bend : 0); dy = dy / m + (200 - p[1] ? Math.sign(200 - p[1]) * bend * 0.4 : 0); }
      const m = Math.hypot(dx, dy); return [p[0] + (dx / m) * len, p[1] + (dy / m) * len];
    };
    const ctl = [past(houses[0], at[0], at[1], [2, 3, 5, 6, 8, 9, 11, 12].includes(houses[0]) ? 59 : 66, 0.1), ...at, past(houses[6], at[6], at[5], 46, 0.35)];
    const raw = [];
    for (let i = 0; i < ctl.length - 1; i++) {
      const b = ctl[i], c = ctl[i + 1], a = ctl[i - 1] || [2 * b[0] - c[0], 2 * b[1] - c[1]], d = ctl[i + 2] || [2 * c[0] - b[0], 2 * c[1] - b[1]];
      for (let k = 0; k < 200; k++) { const t = k / 200; raw.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); }
    }
    const P = [raw[0]]; let len = 0, next = 0.4;
    for (let i = 1; i < raw.length; i++) { len += Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]); if (len >= next) { P.push(raw[i]); next += 0.4; } }
    const Q = P.map((p, i) => { const a = P[Math.max(0, i - 6)], b = P[Math.min(P.length - 1, i + 6)], m = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / m, (b[1] - a[1]) / m]; });
    // Half the width of the cobra, from the snout back: head, neck, hood, body. Averaging over a few units rounds the corners.
    const KEY = [[0, 0], [1, 3.4], [5, 6], [10, 8], [14, 7.8], [19, 6.8], [22, 9], [27, 20], [32, 25.5], [37, 26], [44, 21.5], [54, 13.5], [66, 9.6], [90, 10.6]];
    const rough = (s) => { if (s > 90) return 0.25 + 10.35 * Math.pow(clamp((1.25 * (len - s)) / (len - 90)), 0.95); s = Math.max(0, s); let i = 0; while (KEY[i + 1][0] < s) i++; return mix(KEY[i][1], KEY[i + 1][1], (s - KEY[i][0]) / (KEY[i + 1][0] - KEY[i][0])); };
    const rad = (s) => { const w = Math.min(4.5, s / 4); let t = 0; for (let k = -4; k <= 4; k++) t += rough(s + (k * w) / 4) * (5 - Math.abs(k)); return t / 25; };
    const best = new Float32Array(S * S).fill(1e9), who = new Int32Array(S * S).fill(-1);
    P.forEach((p, i) => {
      const r = rad(i * 0.4) + 0.6, X = (p[0] - O) * K, Y = (p[1] - O) * K, R = r * K;
      for (let y = Math.max(0, Y - R | 0); y <= Math.min(S - 1, Y + R); y++) for (let x = Math.max(0, X - R | 0); x <= Math.min(S - 1, X + R); x++) { const d = (x - X) ** 2 + (y - Y) ** 2; if (d <= R * R && Math.abs((x - X) * Q[i][0] + (y - Y) * Q[i][1]) < 0.7 * K && d < best[y * S + x]) { best[y * S + x] = d; who[y * S + x] = i; } }
    });
    const c = canvas(), g = unit(c), im = g.createImageData(S, S), D = im.data;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = who[y * S + x]; if (i < 0) continue;
      const p = P[i], [tx, ty] = Q[i], ux = x / K + O - p[0], uy = y / K + O - p[1], s = i * 0.4 + ux * tx + uy * ty, r = rad(Math.max(0, i * 0.4)), w = ux * -ty + uy * tx, v = w / r;
      if (Math.abs(v) >= 1) continue;
      const hood = smooth(20, 27, s) * (1 - smooth(48, 60, s)), head = 1 - smooth(15, 19, s), a = Math.asin(v);
      // Roundness: a tube for the body; for the hood a thin sheet with a raised neck down the middle.
      let nv = v * mix(1, 0.42, hood) + hood * (Math.exp(-((w / 6.5) ** 2)) * w * 0.13 + 0.5 * v ** 9), ns = 0;
      if (head) { nv = mix(nv, v * 0.85, head); ns = -head * clamp(1 - s / 7) * 0.8; }
      // Overlapping scales, each one lit and tinted on its own.
      const small = mix(1, 0.62, head) * clamp(r / 8, 0.45, 1), size = 4.1 * small, across = hood > 0.4 ? w / 3.9 : (a * Math.max(r, 4) * 0.88) / (size * 0.95), along = s / size;
      const e = along + across, f = along - across, ie = Math.floor(e), jf = Math.floor(f), fe = e - ie - 0.5, ff = f - jf - 0.5, edge = 0.5 - Math.max(Math.abs(fe), Math.abs(ff)), groove = smooth(0, 0.16, edge), tint = hash(ie + 7, jf + 31);
      const depth = 1 - head * 0.65; ns += (fe + ff) * 0.62 * depth; nv += (fe - ff) * 0.34 * depth;
      const cs = ((ie + jf + 1) / 2) * size, ca = Math.abs((ie - jf) / 2) * (hood > 0.4 ? 3.9 / r : (size * 0.95) / (Math.max(r, 4) * 0.88));
      // Colour: honey gold with dark saddles, pale flanks, and the spectacle mark on the hood.
      const flank = smooth(0.75, 1.35, hood > 0.4 ? 0 : ca);
      let saddle = s > 58 ? smooth(0.1, 0.4, Math.cos((cs / 21) * 2 * Math.PI) - ca * 0.75 + 0.42) * (1 - flank) : 0;
      let col = ramp([[122, 66, 18], [190, 122, 36], [226, 168, 70]], 0.5 + (tint - 0.5) * 0.7);
      col = col.map((q, k) => mix(q, [246, 218, 156][k], flank * 0.75)); col = col.map((q, k) => mix(q, [58, 24, 14][k], saddle * 0.86));
      if (hood > 0.2) {
        const ring = (x0) => Math.abs(Math.hypot(Math.abs(w) - x0, (s - 33) * 0.95) - 4.4), U = Math.min(ring(9.2), s > 34 ? Math.abs(Math.hypot(w, (s - 34) * 0.9) - 9.2) + (Math.abs(w) > 9.4 ? 9 : 0) : 9);
        const mark = 1 - smooth(0.7, 1.5, U), rim = 1 - smooth(1.4, 2.6, U), pupil = 1 - smooth(1.5, 2.4, Math.hypot(Math.abs(w) - 9.2, s - 33));
        col = col.map((q, k) => mix(mix(mix(q, [70, 26, 14][k], Math.max(rim, pupil) * 0.85 * hood), [255, 238, 194][k], mark * hood), [90, 34, 14][k], smooth(0.86, 1, Math.abs(v)) * 0.5 * hood));
      }
      if (head) { const stripe = smooth(2.6, 3.4, Math.abs(w)) * (1 - smooth(4.4, 5.4, Math.abs(w))) * smooth(9.5, 12, s); col = col.map((q, k) => mix(q, [84, 38, 16][k], stripe * 0.6 * head)); }
      const nx = nv * -ty - ns * tx * 0.9, ny = nv * tx - ns * ty * 0.9, nz = Math.sqrt(Math.max(0.06, 1 - Math.min(0.94, nv * nv))), l = Math.hypot(nx, ny, nz);
      const d = (nx * L[0] + ny * L[1] + nz * L[2]) / l, hz = (nx * L[0] + ny * L[1] + nz * (L[2] + 1)) / l / 1.8, spec = Math.pow(clamp(hz), 34) * 105 * mix(1, 0.6, hood), rimShade = mix(0.42, 1, smooth(0, 0.32, 1 - Math.abs(v)));
      const lit = (0.34 + clamp(d) * 0.98) * mix(mix(0.42, 0.75, head), 1, groove) * rimShade, j = (y * S + x) * 4;
      D[j] = col[0] * lit + spec; D[j + 1] = col[1] * lit + spec * 0.9; D[j + 2] = col[2] * lit + spec * 0.66; D[j + 3] = 255 * clamp((1 - Math.abs(v)) * r * K * 0.6);
    }
    const body = canvas(); body.getContext("2d").putImageData(im, 0, 0);
    const [px, py] = P[0], ang = Math.atan2(-Q[0][1], -Q[0][0]);
    // Shadow, tongue, body, then the eyes.
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = "blur(11px) brightness(0)"; g.globalAlpha = 0.5; g.drawImage(body, 13, 17); g.restore();
    g.save(); g.translate(px, py); g.rotate(ang); g.strokeStyle = "#A3121F"; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-1, 0); g.quadraticCurveTo(5, -1.5, 8, 0); g.quadraticCurveTo(11, -0.6, 13, -3.4); g.moveTo(8, 0); g.quadraticCurveTo(11, 0.8, 13.4, 2.6); g.stroke(); g.restore();
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(body, 0, 0); g.restore();
    g.save(); g.translate(px, py); g.rotate(ang);
    for (const m of [-1, 1]) {
      g.fillStyle = "#2A0D08"; g.beginPath(); g.ellipse(-7.4, m * 5.2, 2.5, 1.8, m * 0.35, 0, 7); g.fill();
      g.fillStyle = "#E0901E"; g.beginPath(); g.ellipse(-7.4, m * 5.2, 1.8, 1.3, m * 0.35, 0, 7); g.fill();
      g.fillStyle = "#120504"; dot(g, -7.2, m * 5.2, 0.95); g.fillStyle = "#fff"; dot(g, -7.7, m * 5.2 - 0.6, 0.42);
      g.fillStyle = "#3A140C"; dot(g, -1.9, m * 1.7, 0.55);
    }
    g.restore();
    return save(c, 0.82);
  }
  return { plate, naag };
}

(async () => {
  const b = await chromium.launch(), only = process.argv[2];
  const put = (name, url) => fs.writeFileSync(path.join(out, name), Buffer.from(url.split(",")[1], "base64"));
  const jobs = [["plate"]]; for (let h = 1; h <= 12; h++) for (const d of [1, -1]) jobs.push(["naag", h, d]);
  const list = only ? jobs.slice(0, 2) : jobs;
  await Promise.all([0, 1, 2].map(async () => {
    const p = await b.newPage();
    await p.evaluate(`window.paint = (${painter})(${JSON.stringify({ MID, BOX })})`);
    for (let j; (j = list.shift()); ) put(j[0] === "plate" ? "kundli.webp" : `naag-${j[1]}${j[2] > 0 ? "f" : "b"}.webp`, await p.evaluate(([k, ...a]) => window.paint[k](...a), j));
  }));
  await b.close();
})();
