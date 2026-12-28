// Checks the built site and the kundli maths. Run after `node build.mjs`: `node test/check.mjs`
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
let bad = 0;
const fail = (m) => { bad++; console.error("✗ " + m); };

// pages
const files = ["", "en"].flatMap((d) => fs.readdirSync(path.join("dist", d)).filter((f) => f.endsWith(".html") && !/^google\w+\.html$/.test(f)).map((f) => path.join(d, f)));
const exists = (u) => { const p = "dist" + u; return u.endsWith("/") ? fs.existsSync(p + "index.html") : fs.existsSync(p) || fs.existsSync(p + ".html"); };
const seen = {};
for (const f of files) {
  const h = fs.readFileSync(path.join("dist", f), "utf8"), one = (re) => (h.match(re) || [])[1] || "";
  if ((h.match(/<h1[ >]/g) || []).length !== 1) fail(`${f}: needs exactly one h1`);
  const title = one(/<title>(.*?)<\/title>/), desc = one(/name="description" content="(.*?)"/);
  for (const [k, v] of [["title", title], ["description", desc]]) { if (!v) fail(`${f}: no ${k}`); if (seen[k + v]) fail(`${f}: same ${k} as ${seen[k + v]}`); seen[k + v] = f; }
  if (title.length > 72) fail(`${f}: title is ${title.length} characters`);
  if (desc.length > 170) fail(`${f}: description is ${desc.length} characters`);
  for (const [, u] of h.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) if (!exists(u)) fail(`${f}: broken link ${u}`);
  for (const [, u] of h.matchAll(/href="#([^"]+)"/g)) if (!h.includes(`id="${u}"`)) fail(`${f}: missing #${u}`);
  for (const [, j] of h.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)) JSON.parse(j);
  if (/undefined|\{\{|\*\*|NaN/.test(h)) fail(`${f}: leftover template text`);
  if (/₹|Rs\.? ?\d/.test(h)) fail(`${f}: shows a price`);
}
// plain copies for AI assistants
for (const f of files.filter((f) => f !== "404.html")) {
  const m = f.replace(".html", ".md");
  if (!fs.existsSync(path.join("dist", m))) { fail(`${m} is missing`); continue; }
  const t = fs.readFileSync(path.join("dist", m), "utf8");
  if (/undefined|\{\{|\[object|NaN|₹/.test(t)) fail(`${m}: leftover template text`);
  for (const [, u] of t.matchAll(/\]\(https:\/\/mangalkalsarpdosh\.com([^)#]*)/g)) if (!exists(u)) fail(`${m}: broken link ${u}`);
}
for (const f of ["llms.txt", "sitemap.xml"]) for (const [, u] of fs.readFileSync(`dist/${f}`, "utf8").matchAll(/(?:\]\(|image:loc>)https:\/\/mangalkalsarpdosh\.com([^)<]*)/g)) if (!exists(u)) fail(`${f}: ${u}`);
for (const [, u] of files.map((f) => fs.readFileSync(path.join("dist", f), "utf8")).join("").matchAll(/https:\/\/mangalkalsarpdosh\.com(\/assets\/[^"]+)/g)) if (!exists(u)) fail(`missing picture ${u}`);
for (const [, u] of fs.readFileSync("dist/sitemap.xml", "utf8").matchAll(/<loc>https:\/\/[^/]+(.*?)<\/loc>/g)) if (!exists(u)) fail(`sitemap: ${u}`);

// kundli maths, against positions from Swiss Ephemeris (Lahiri, mean node)
const box = { window: {}, Date }; box.self = box; vm.createContext(box);
vm.runInContext(fs.readFileSync("assets/astronomy.min.js", "utf8"), box);
const A = box.Astronomy || box.window.Astronomy, D = require("../assets/dosh.js");
const cases = JSON.parse(fs.readFileSync("test/positions.json", "utf8"));
for (const c of cases) {
  const p = D.chart(A, new Date(c.utc), c.lat, c.lon);
  for (const k in c.pos) { const d = Math.abs(((p[k] - c.pos[k] + 540) % 360) - 180); if (d > 0.02) fail(`${c.utc} ${k}: off by ${d.toFixed(3)} degrees`); }
}
const r = D.check(A, { year: 1996, month: 2, day: 10, hour: 9, minute: 0, lat: 22.72, lon: 75.86 });
if (r.mangal.level !== "yes" || r.kaalSarp.level !== "yes" || r.kaalSarp.type !== 7) fail("10 Feb 1996, Indore should give Mangal Dosh and Takshak");

console.log(bad ? `${bad} problems` : `${files.length} pages and ${cases.length} charts checked, all good`);
process.exit(bad ? 1 : 0);
