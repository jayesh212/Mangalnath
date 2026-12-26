/* Draws the share images and icons into assets/. Needs Playwright: node scripts/images.cjs */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const { draw } = require("../assets/kundli.js");
const dir = path.join(__dirname, "../assets"), css = "file://" + dir + "/site.css";
const T = {
  hi: { home: ["मंगल दोष और कालसर्प दोष", "मुफ़्त कुंडली जाँच और पूजा, उज्जैन"], mangal: ["मंगल दोष", "जाँच, परिहार और मंगलनाथ में पूजा"], kaalsarp: ["कालसर्प दोष", "जाँच, बारह प्रकार और उज्जैन में पूजा"], n: "पंडित ओमप्रकाश जी भारद्वाज" },
  en: { home: ["Mangal Dosh and Kaal Sarp Dosh", "Free kundli check and puja in Ujjain"], mangal: ["Mangal Dosh", "Check, cancellation and puja at Mangalnath"], kaalsarp: ["Kaal Sarp Dosh", "Check, twelve types and puja in Ujjain"], n: "Pandit Omprakash Ji Bharadwaj" },
};
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 } }), tmp = path.join(dir, "_t.html");
  const shot = async (html, file, w, h) => { await p.setViewportSize({ width: w, height: h }); fs.writeFileSync(tmp, `<meta charset=utf-8><link rel=stylesheet href="${css}"><style>body{padding:0}</style>${html}`); await p.goto("file://" + tmp); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: path.join(dir, file), omitBackground: true }); };
  for (const l of ["hi", "en"]) for (const k of ["home", "mangal", "kaalsarp"]) {
    const bg = { home: "#f6b92b", mangal: "#a5161d", kaalsarp: "#0d4a3a" }[k], fg = k === "home" ? "#2b1013" : "#fff", hi = l === "hi";
    const s = draw({ label: "", planets: { 1: [hi ? "रा" : "Ra"], 7: hi ? ["मं", "के"] : ["Ma", "Ke"] }, hot: k === "kaalsarp" ? [] : [7], serpent: k === "mangal" ? null : { from: 1, dir: 1 } });
    await shot(`<div lang="${l}" style="width:1200px;height:630px;background:${bg};color:${fg};display:grid;grid-template-columns:1fr 480px;gap:56px;align-items:center;padding:0 72px"><div><h1 style="font-size:78px">${T[l][k][0]}</h1><p style="font-size:34px;line-height:1.4;margin:26px 0 40px">${T[l][k][1]}</p><p style="font-size:28px;font-weight:600;margin:0">${T[l].n}<br>+91 99811 59011</p></div>${s}</div>`, `og-${l}-${k}.png`, 1200, 630);
  }
  const svg = fs.readFileSync(path.join(dir, "favicon.svg"), "utf8");
  for (const n of [96, 180, 192, 512]) await shot(`<div style="width:${n}px;height:${n}px;display:block;line-height:0">${svg.replace("<svg ", `<svg width="${n}" height="${n}" `)}</div>`, `icon-${n}.png`, n, n);
  fs.unlinkSync(tmp); await b.close();
})();
