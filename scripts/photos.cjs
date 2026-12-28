/* Crops and frames the photos in photos.mjs. Needs Playwright and the originals in photos/: node scripts/photos.cjs */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const root = path.join(__dirname, ".."), out = path.join(root, "assets/photos");
(async () => {
  const { arch, framed, medallion } = await import("../scenes.mjs"), { photos, medalPhotos, sizes } = await import("../photos.mjs");
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(), p = await b.newPage();
  const image = async (id, cx, cy, share, W, H) => {
    const src = `data:image/jpeg;base64,${fs.readFileSync(path.join(root, `photos/${id}.jpg`)).toString("base64")}`;
    const [w, h] = await p.evaluate(async (s) => { const i = new Image(); i.src = s; await i.decode(); return [i.width, i.height]; }, src);
    const k = Math.max(W / (w * share), W / w, H / h), at = (c, full, win) => Math.min(0, Math.max(win - full, win / 2 - c * full));
    return `<image href="${src}" width="${w * k}" height="${h * k}" x="${at(cx, w * k, W)}" y="${at(cy, h * k, H)}" style="filter:sepia(.14) saturate(1.06) contrast(1.02)"/>`;
  };
  const shade = `<radialGradient id="shade" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#4A0F18" stop-opacity="0"/><stop offset="1" stop-color="#4A0F18" stop-opacity=".42"/></radialGradient>`;
  const wide = (W, H, m = 10, r = 34) => `M${m} ${m + r}A${r} ${r} 0 0 0 ${m + r} ${m}H${W - m - r}A${r} ${r} 0 0 0 ${W - m} ${m + r}V${H - m - r}A${r} ${r} 0 0 0 ${W - m - r} ${H - m}H${m + r}A${r} ${r} 0 0 0 ${m} ${H - m - r}Z`;
  const save = async (svg, file, W, H, k) => {
    await p.setViewportSize({ width: W, height: H });
    const url = await p.evaluate(async ([s, w, h]) => {
      const i = new Image(); i.src = URL.createObjectURL(new Blob([s], { type: "image/svg+xml" })); await i.decode();
      const c = document.createElement("canvas"); c.width = w; c.height = h; c.getContext("2d").drawImage(i, 0, 0, w, h); return c.toDataURL("image/webp", 0.8);
    }, [svg, Math.round(W * k), Math.round(H * k)]);
    fs.writeFileSync(path.join(out, file), Buffer.from(url.split(",")[1], "base64"));
  };
  for (const [name, [id, frame, cx, cy, share]] of Object.entries(photos)) {
    const [W, H] = sizes[frame], body = (await image(id, cx, cy, share, W, H)) + `<rect width="${W}" height="${H}" fill="url(#shade)"/>`;
    await save(framed(W, H, shade, body, frame === "wide" ? wide(W, H) : arch(W, H, 26, frame === "hero" ? 256 : 228, 4)), `${name}.webp`, W, H, 1.5);
  }
  for (const [name, [id, cx, cy, share]] of Object.entries(medalPhotos))
    await save(medallion(`<g transform="translate(8 8)">${await image(id, cx, cy, share, 104, 104)}</g>`), `icon-${name}.webp`, 120, 120, 2);
  await b.close();
})();
