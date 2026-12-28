/* Draws the share images and icons into assets/. Needs Playwright, and scripts/photos.cjs run first: node scripts/images.cjs */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const dir = path.join(__dirname, "../assets"), css = "file://" + dir + "/site.css";
const NAME = { hi: "पंडित ओम भारद्वाज", en: "Pandit Om Bharadwaj" };
const front = (f) => Object.fromEntries(fs.readFileSync(f, "utf8").split("\n---")[0].split("\n").slice(1).map((l) => [l.split(": ")[0], l.slice(l.indexOf(": ") + 2)]));
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 } }), tmp = path.join(dir, "_t.html");
  const shot = async (html, file, w, h) => { await p.setViewportSize({ width: w, height: h }); fs.writeFileSync(tmp, `<meta charset=utf-8><link rel=stylesheet href="${css}">${html}`); await p.goto("file://" + tmp); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: path.join(dir, file), ...(file.endsWith("jpg") ? { type: "jpeg", quality: 82 } : { omitBackground: true }) }); };
  // One share picture for each page, with its own heading and photo.
  const { home } = await import("../content/home.mjs");
  fs.mkdirSync(path.join(dir, "og"), { recursive: true });
  for (const l of ["hi", "en"]) for (const f of ["index.md", ...fs.readdirSync(path.join(dir, `../content/${l}`))]) {
    const slug = f.replace(".md", ""), m = slug === "index" ? { h1: home[l].h1, sub: home[l].sub, art: "shivling" } : front(path.join(dir, `../content/${l}/${f}`));
    const size = m.h1.length > 34 ? 56 : m.h1.length > 24 ? 64 : 74;
    await shot(`<div lang="${l}" style="width:1200px;height:630px;background:#FFFDFB;border-bottom:18px solid #7A1424;display:grid;grid-template-columns:1fr 510px;gap:34px;align-items:center;padding:0 40px 0 68px"><div><h1 style="font-size:${size}px;line-height:1.22;margin:0">${m.h1}</h1><p style="font-size:33px;line-height:1.4;margin:22px 0 36px;color:#5F4F50">${m.sub || ""}</p><p style="font-size:29px;font-weight:600;margin:0;color:#7A1424">${NAME[l]}<br>99811 59011, 96697 59011</p></div><img src="photos/${m.art || "kalash"}.webp" style="width:100%;height:auto"></div>`, `og/${l}-${slug}.jpg`, 1200, 630);
  }
  const svg = fs.readFileSync(path.join(dir, "favicon.svg"), "utf8");
  for (const n of [96, 180, 192, 512]) await shot(`<style>body{padding:0;background:none}</style><div style="width:${n}px;height:${n}px;line-height:0">${svg.replace("<svg ", `<svg width="${n}" height="${n}" `)}</div>`, `icon-${n}.png`, n, n);
  fs.unlinkSync(tmp); await b.close();
})();
