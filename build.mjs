// Builds mangalkalsarpdosh.com into dist/. No dependencies: `node build.mjs`.
// `node build.mjs --preview` writes preview/ with relative links that work from any folder.
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { site, ui } from "./content/site.mjs";
import { home } from "./content/home.mjs";
import * as art from "./art.mjs";
import { medals } from "./scenes.mjs";
import { photos, medalPhotos, sizes } from "./photos.mjs";
import { markdown } from "./machine.mjs";

const require = createRequire(import.meta.url);
const { draw } = require("./assets/kundli.js");
const PREVIEW = process.argv.includes("--preview");
const OUT = PREVIEW ? "preview" : "dist";
const TODAY = new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);
const LANGS = ["hi", "en"];
const read = (f) => fs.readFileSync(f, "utf8");
const types = JSON.parse(read("content/types.json"));
const dates = JSON.parse(read("content/dates.json"));
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/* ---------- links ---------- */
const route = (lang, slug) => (lang === "en" ? "/en/" : "/") + (slug === "index" ? "" : slug);
const abs = (lang, slug) => site.url + route(lang, slug);
// Link from page `from` (a language) to a page or asset.
const href = (from, lang, to) => { const [slug, hash] = to.split("#"); return link(from, lang, slug) + (hash ? "#" + hash : ""); };
const link = (from, lang, slug) => !PREVIEW ? route(lang, slug)
  : (from === "en" ? (lang === "en" ? "" : "../") : (lang === "en" ? "en/" : "")) + slug + ".html";
const asset = (from, f) => PREVIEW ? (from === "en" ? "../" : "") + "assets/" + f : "/assets/" + f;
// Styles and scripts carry a version, so a returning visitor never gets new pages with an old stylesheet.
const VERSION = createHash("sha1").update(["site.css", "app.js", "kundli.js", "dosh.js"].map((f) => read("assets/" + f)).join("")).digest("hex").slice(0, 8);
const wa = (text) => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;

/* ---------- icons ---------- */
const icon = {
  wa: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.1-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.6.8-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 2.9 2.9 0 0 0-.9 2.2c0 1.3.9 2.5 1.1 2.7a10 10 0 0 0 3.9 3.4c1.4.6 2 .6 2.7.5.4 0 1.4-.5 1.6-1.1s.2-1 .1-1.1l-.4-.2Z"/></svg>',
  call: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1L6.6 10.8Z"/></svg>',
};
icon.ig = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.3" cy="6.7" r="1.1" fill="currentColor" stroke="none"/></svg>';
for (const k in icon) icon[k] = icon[k].replace("<svg ", '<svg class="ic" ');
const flower = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><circle cx="12" cy="12" r="2.6"/><path d="M12 9.4c-3-3-2-6.4 0-7.4 2 1 3 4.4 0 7.4ZM12 14.6c-3 3-2 6.4 0 7.4 2-1 3-4.4 0-7.4ZM9.4 12c-3-3-6.4-2-7.4 0 1 2 4.4 3 7.4 0ZM14.6 12c3-3 6.4-2 7.4 0-1 2-4.4 3-7.4 0Z"/></svg>';

/* ---------- pictures ---------- */
const pic = (lang, k, o = {}) => {
  const [w, h] = sizes[photos[k][1]], src = `photos/${k}.webp`;
  return `<img class="pic" src="${asset(lang, src)}" width="${w}" height="${h}" alt="${o.plain ? "" : esc(ui[lang].pics[k])}"${o.first ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}>`;
};
const medal = (lang, k, o = {}) => `<img class="medal" src="${asset(lang, medalPhotos[k] ? `photos/icon-${k}.webp` : `art/icon-${k}.svg`)}" width="120" height="120" alt=""${o.first ? "" : ' loading="lazy" decoding="async"'}>`;
const REEL_ART = ["linga", "naag", "havan", "shivling", "kalash", "ghat"];

/* ---------- small markdown reader ---------- */
function inline(s, lang) {
  return esc(s)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\[(.+?)\]\((.+?)\)/g, (_, t, u) => {
      if (/^https?:/.test(u)) return `<a href="${u}"${u.startsWith("https://mangalpujari.com") ? "" : ' rel="noopener"'}>${t}</a>`;
      if (!pages[lang][u]) throw new Error(`Broken link "${u}" in ${lang}`);
      return `<a href="${href(lang, lang, u)}">${t}</a>`;
    });
}
function parse(file, lang) {
  const [, head, body] = read(file).match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  const meta = Object.fromEntries(head.split("\n").map((l) => { const i = l.indexOf(": "); return [l.slice(0, i), l.slice(i + 2).trim()]; }));
  return { ...meta, body, lang };
}
// Section addresses are words from the English heading, the same in both languages: /mangal-dosh#how-mangal-dosh-is-checked
const headings = (slug) => { const seen = {}; return (pages.en[slug].body.match(/^## .+$/gm) || []).map((h) => { const id = h.slice(3).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); seen[id] = (seen[id] || 0) + 1; return seen[id] > 1 ? `${id}-${seen[id]}` : id; }); };
function render(p) {
  const { lang } = p, out = [], toc = [], faq = [];
  let blocks = p.body.trim().split(/\n{2,}|\n(?=#)|(?<=^#[^\n]*)\n/m).map((b) => b.trim()).filter(Boolean);
  let inFaq = false;
  for (const b of blocks) {
    let m;
    if ((m = b.match(/^\{\{(\w+)(?::(\w+))?\}\}$/))) { out.push(widgets[m[1]](p, m[2])); continue; }
    if ((m = b.match(/^## (.+)$/))) {
      inFaq = /^(FAQ|सवाल-जवाब)$/.test(m[1]);
      const id = headings(p.slug)[toc.length];
      const t = m[1] === "FAQ" ? "Common questions" : m[1];
      toc.push([id, t]); out.push(`<h2 id="${id}">${inline(t, lang)}</h2>`); continue;
    }
    if ((m = b.match(/^### (.+)$/))) {
      if (inFaq) faq.push([m[1], ""]); else out.push(`<h3>${inline(m[1], lang)}</h3>`);
      continue;
    }
    if (inFaq) { const html = inline(b, lang); faq[faq.length - 1][1] = html; out.push(`<details><summary>${esc(faq[faq.length - 1][0])}</summary><p>${html}</p></details>`); continue; }
    if (/^\|/.test(b)) { out.push(table(b, lang)); continue; }
    if (/^\+ /.test(b)) { out.push(`<ul class="samagri">${b.split("\n").map((l) => `<li>${flower}<span>${inline(l.slice(2), lang)}</span></li>`).join("")}</ul>`); continue; }
    if (/^> /.test(b)) { const [name, text, use] = b.slice(2).split(" | "); out.push(`<figure class="mantra"><figcaption>${esc(name)}</figcaption><blockquote lang="sa">${esc(text)}</blockquote><small>${esc(use)}</small></figure>`); continue; }
    if (/^- /.test(b)) { out.push(`<ul>${b.split("\n").map((l) => `<li>${inline(l.slice(2), lang)}</li>`).join("")}</ul>`); continue; }
    if (/^1\. /.test(b)) { out.push(`<ol class="vidhi">${b.split("\n").map((l) => `<li>${inline(l.replace(/^\d+\. /, ""), lang)}</li>`).join("")}</ol>`); continue; }
    if (/^\[[^\]]+\]\([^)]+\)$/.test(b)) { out.push(`<p class="goto">${inline(b, lang)}</p>`); continue; }
    out.push(`<p>${inline(b, lang)}</p>`);
  }
  return { html: out.join("\n"), toc, faq };
}
function table(b, lang) {
  const rows = b.split("\n").map((l) => l.replace(/^\||\|$/g, "").split("|").map((c) => c.trim()));
  const [h, , ...r] = rows;
  return `<div class="scroll"><table class="stack"><thead><tr>${h.map((c) => `<th>${inline(c, lang)}</th>`).join("")}</tr></thead><tbody>${r.map((x) => `<tr>${x.map((c, i) => `<td${h[i] ? ` data-l="${esc(h[i])}"` : ""}>${inline(c, lang)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
}

/* ---------- widgets used from the content files ---------- */
const G = (lang, h) => (lang === "hi" ? h : { "सू": "Su", "चं": "Mo", "मं": "Ma", "बु": "Me", "गु": "Ju", "शु": "Ve", "श": "Sa", "रा": "Ra", "के": "Ke" }[h]);
const put = (lang, o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v.map((x) => G(lang, x))]));
const buttons = (lang, msg, o = {}) => `<div class="btns"><a class="btn wa" href="${wa(msg)}" rel="nofollow">${icon.wa}${o.label || ui[lang].waAsk}</a><a class="btn call" href="tel:${site.tel}">${icon.call}${site.phone}</a><a class="btn call" href="tel:${site.tel2}">${icon.call}${site.phone2}</a></div>`;
const widgets = {
  photo: (p, k) => `<figure class="photo">${pic(p.lang, k)}<figcaption>${ui[p.lang].pics[k]}</figcaption></figure>`,
  cta: (p) => `<div class="ask"><h2>${ui[p.lang].askH}</h2><p>${ui[p.lang].askP}</p>${buttons(p.lang, p.wa)}</div>`,
  chart: (p, kind) => {
    const u = ui[p.lang];
    const svg = kind === "mangal"
      ? draw({ base: asset(p.lang, "photos/"), label: u.figMangal, numbers: true, planets: put(p.lang, { 1: ["मं"], 4: ["मं"], 7: ["मं"], 8: ["मं"], 12: ["मं"] }), hot: [1, 4, 7, 8, 12] })
      : draw({ base: asset(p.lang, "photos/"), label: u.figKaal, numbers: true, planets: put(p.lang, { 1: ["रा"], 2: ["चं"], 3: ["गु"], 4: ["सू", "बु"], 5: ["शु"], 6: ["श", "मं"], 7: ["के"] }), serpent: { from: 1, dir: 1 } });
    return `<figure>${svg}<figcaption>${kind === "mangal" ? u.figMangal : u.figKaal}</figcaption></figure>`;
  },
  types: (p) => `<div class="types">${types.map((t, i) => {
    const h = i + 1, k = ((i + 6) % 12) + 1, u = ui[p.lang], hi = p.lang === "hi";
    return `<section id="${t.slug}"><div>${draw({ label: u.typeWhere(h, k), rahu: h, ketu: k })}</div><div><h2>${hi ? `${h}. ${t.hi} कालसर्प दोष` : `${h}. ${t.en} Kaal Sarp Dosh`}</h2><p class="where">${u.typeWhere(h, k)}${hi ? "। " : ". "}${hi ? t.areaHi : t.areaEn}${hi ? "।" : "."}</p><p>${hi ? t.hiText : t.enText}</p><p><strong>${u.remedy}</strong> ${hi ? t.hiUpay : t.enUpay}</p></div></section>`;
  }).join("")}</div><p class="note">${ui[p.lang].typeKey}</p>`,
  dates: (p) => {
    const u = ui[p.lang];
    const tbl = (rows) => `<div class="scroll"><table class="dates"><thead><tr><th>${u.date}</th><th>${u.occasion}</th></tr></thead><tbody>${rows.map((r) => `<tr data-date="${r.d}"><td><time datetime="${r.d}">${fmt(p.lang, r.d)}</time></td><td>${r.name[p.lang]}</td></tr>`).join("")}</tbody></table></div>`;
    const ev = events();
    return `<h2 id="mangal">${u.datesMangal}</h2>${tbl(ev.filter((e) => e.k === "m"))}<h2 id="kaalsarp">${u.datesKaal}</h2>${tbl(ev.filter((e) => e.k === "k"))}`;
  },
  checker: (p, tool) => checker(p.lang, tool, true),
  booking: (p) => {
    const u = ui[p.lang], f = u.form;
    return `<form class="book" data-hello="${esc(f.hello)}"><label><span class="lab">${f.name}</span><input id="b-name" name="name" autocomplete="name" data-say="${f.name}" required></label><label><span class="lab">${f.puja}</span><select id="b-puja" name="puja" data-say="${f.puja}">${f.pujas.map((x) => `<option>${x}</option>`).join("")}</select></label><div class="two"><label><span class="lab">${f.birth}</span><input id="b-birth" name="birth" data-say="${f.birth}" placeholder="${f.birthEg}"></label><label><span class="lab">${f.place}</span><input id="b-place" name="place" data-say="${f.place}"></label></div><label><span class="lab">${f.when}</span><input id="b-when" name="when" data-say="${f.when}" placeholder="${f.whenEg}"></label><label><span class="lab">${f.msg}</span><textarea id="b-msg" name="msg" rows="3" data-say="${f.msg}"></textarea></label><button class="btn wa">${icon.wa}${f.send}</button></form><p>${f.or}</p><div class="btns"><a class="btn call" href="tel:${site.tel}">${icon.call}${site.phone}</a><a class="btn call" href="tel:${site.tel2}">${icon.call}${site.phone2}</a><a class="btn ghost" href="${site.instagram}" rel="noopener">${icon.ig}Instagram</a></div>`;
  },
  reels: (p, n = 6) => `<ul class="reels" data-reels>${site.reels.slice(0, n).map((r, i) => `<li class="reel"><blockquote class="instagram-media" data-instgrm-permalink="https://www.instagram.com/reel/${r}/" data-instgrm-version="14"><a class="reel-fallback" href="https://www.instagram.com/reel/${r}/" target="_blank" rel="noopener">${pic(p.lang, REEL_ART[i % 6], { plain: true })}<svg class="reel-play" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M19 15l14 9-14 9Z" fill="currentColor"/></svg><span>${ui[p.lang].watch} ${i + 1}</span><small>@vedic_astro_om_bhardwaj</small></a></blockquote></li>`).join("")}</ul>`,
};
const MONTHS = { hi: ["जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"], en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"] };
const DAYS = { hi: ["रविवार", "सोमवार", "मंगलवार", "बुधवार", "गुरुवार", "शुक्रवार", "शनिवार"], en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] };
const dow = (d) => new Date(d + "T00:00Z").getUTCDay();
const fmt = (lang, d) => { const [y, m, n] = d.split("-").map(Number); return `${n} ${MONTHS[lang][m - 1]} ${y}, ${DAYS[lang][dow(d)]}`; };
function events() {
  const e = [], add = (l, k, hi, en) => l.forEach((d) => e.push({ d, k, name: { hi, en } }));
  add(dates.bhaumPradosh, "m", "भौम प्रदोष, शिव और मंगल पूजा", "Bhaum Pradosh, for Shiva and Mangal");
  add(dates.bhaumvati, "m", "भौमवती अमावस्या", "Bhaumvati Amavasya");
  add(dates.angarki, "m", "अंगारकी चतुर्थी", "Angarki Chaturthi");
  add(dates.nagPanchami, "k", "नाग पंचमी, कालसर्प शांति का सबसे बड़ा दिन", "Nag Panchami, the main day for Kaal Sarp shanti");
  add(dates.shivratri, "k", "महाशिवरात्रि", "Mahashivratri");
  for (const d of dates.amavasya) {
    const w = dow(d), n = w === 1 ? ["सोमवती अमावस्या", "Somvati Amavasya"] : w === 2 ? ["भौमवती अमावस्या", "Bhaumvati Amavasya"] : w === 6 ? ["शनिश्चरी अमावस्या", "Shanishchari Amavasya"] : ["अमावस्या", "Amavasya"];
    add([d], "k", ...n);
  }
  return e.sort((a, b) => (a.d < b.d ? -1 : 1));
}

function checker(lang, tool, own) {
  const f = ui[lang].check;
  const demo = { lagna: 4, planets: put(lang, { 1: ["रा"], 2: ["चं"], 3: ["गु"], 4: ["सू", "बु"], 5: ["शु"], 6: ["श"], 7: ["मं", "के"] }) };
  const chart = `<figure><div data-chart>${draw({ base: asset(lang, "photos/"), label: f.demo, sign: demo.lagna, planets: demo.planets, hot: tool === "kaalsarp" ? [] : [7], serpent: { from: 1, dir: 1 } })}</div><figcaption>${f.demo}</figcaption></figure>`;
  const form = `<div class="tool"><form novalidate>
<fieldset><legend>${f.date}</legend><div class="row"><input id="c-dd" name="dd" inputmode="numeric" maxlength="2" placeholder="${f.dd}" aria-label="${f.dd}" autocomplete="off"><select id="c-mo" name="mo" aria-label="${f.mo}"><option value="">${f.mo}</option>${MONTHS[lang].map((m, i) => `<option value="${i + 1}">${m}</option>`).join("")}</select><input id="c-yy" name="yy" inputmode="numeric" maxlength="4" placeholder="${f.yy}" aria-label="${f.yy}" autocomplete="off"></div></fieldset>
<fieldset><legend>${f.time}</legend><div class="row"><input id="c-hh" name="hh" inputmode="numeric" maxlength="2" placeholder="${f.hh}" aria-label="${f.hh}" autocomplete="off"><input id="c-mm" name="mm" inputmode="numeric" maxlength="2" placeholder="${f.mm}" aria-label="${f.mm}" autocomplete="off"><select id="c-ap" name="ap" aria-label="AM / PM"><option value="am">AM</option><option value="pm">PM</option></select></div><label class="tick"><input id="c-unknown" name="unknown" type="checkbox">${f.unknown}</label></fieldset>
<div class="place"><label class="lab" for="c-place">${f.place}</label><input id="c-place" name="place" role="combobox" aria-expanded="false" aria-controls="c-opts" aria-autocomplete="list" autocomplete="off" placeholder="${f.placeEg}"><ul class="opts" id="c-opts" role="listbox" hidden></ul></div>
<p class="err" role="alert"></p><button type="submit" class="btn call">${f.go}</button><p class="note">${f.note}</p></form><div class="result" tabindex="-1" aria-live="polite" hidden></div></div>`;
  return `<div class="checker${own ? "" : " home-check"}" data-tool="${tool}">${form}${chart}</div>`;
}

/* ---------- when each page last changed: content/updated.json, kept by this script ---------- */
const UPDATED = fs.existsSync("content/updated.json") ? JSON.parse(read("content/updated.json")) : {};
const sha = (x) => createHash("sha1").update(x).digest("hex").slice(0, 10);
function updated(lang, slug) {
  const key = `${lang}/${slug}`, extra = { "kaal-sarp-dosh-types": types, "puja-dates": dates }[slug];
  const hash = sha((slug === "index" ? JSON.stringify(home[lang]) : read(`content/${key}.md`)) + (extra ? JSON.stringify(extra) : ""));
  if (UPDATED[key]?.hash !== hash) UPDATED[key] = { date: TODAY, hash };
  return UPDATED[key].date;
}

/* ---------- structured data ---------- */
const ID = { biz: site.url + "/#business", web: site.url + "/#website", person: site.url + "/#panditji", temple: site.url + "/#mangalnath" };
function jsonld(p, faq) {
  const lang = p.lang, url = abs(lang, p.slug), u = ui[lang];
  const g = [];
  const biz = { "@id": ID.biz };
  if (p.slug === "index" || p.slug === "about" || p.slug === "contact") {
    g.push({ "@type": "ProfessionalService", "@id": ID.biz, name: u.bizName, url: site.url + "/", telephone: [site.tel, site.tel2], image: site.url + ogFor({ lang, slug: "index" }), hasMap: MAP, knowsLanguage: ["hi", "en"], logo: site.url + "/assets/icon-512.png", description: home[lang].desc, address: { "@type": "PostalAddress", streetAddress: "Mangalnath Mandir", addressLocality: "Ujjain", addressRegion: "Madhya Pradesh", addressCountry: "IN" }, areaServed: { "@type": "Country", name: "India" }, hasOfferCatalog: { "@type": "OfferCatalog", name: home[lang].pujasH, itemListElement: PUJAS.map((s) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: pages[lang][s].service, url: abs(lang, s) } })) }, founder: { "@id": ID.person }, sameAs: [site.instagram], contactPoint: [site.tel, site.tel2].map((t) => ({ "@type": "ContactPoint", telephone: t, contactType: "booking", availableLanguage: ["Hindi", "English"] })) });
    g.push({ "@type": "Person", "@id": ID.person, name: site.name.en, alternateName: [site.name.hi, "Om Bhardwaj", "Acharya Om Bhardwaj"], jobTitle: "Vedic priest (Pandit)", worksFor: biz, workLocation: { "@id": ID.temple, "@type": "HinduTemple", name: "Mangalnath Temple", address: TEMPLE }, knowsLanguage: ["hi", "en"], url: abs(lang, "about"), sameAs: [site.instagram], knowsAbout: ["Mangal Dosh", "Kumbh Vivah", "Rahu Ketu Shanti", "Kaal Sarp Dosh", "Mangal Bhat Puja", "Vedic astrology"] });
  }
  if (p.slug === "index") g.push({ "@type": "WebSite", "@id": ID.web, url: site.url + "/", name: u.siteName, alternateName: ["mangalkalsarpdosh.com", ui[lang === "hi" ? "en" : "hi"].siteName], inLanguage: ["hi", "en"], publisher: biz });
  const page = { "@type": p.slug === "videos" ? "CollectionPage" : p.slug === "about" ? "AboutPage" : p.slug === "contact" ? "ContactPage" : "WebPage", "@id": url + "#page", url, name: p.title, description: p.desc, inLanguage: lang, isPartOf: { "@id": ID.web, "@type": "WebSite", name: u.siteName, url: site.url + "/" }, datePublished: site.published, dateModified: updated(lang, p.slug), primaryImageOfPage: { "@type": "ImageObject", url: site.url + artFor(p), width: sizes[photos[artKey(p)][1]][0] * 1.5, height: sizes[photos[artKey(p)][1]][1] * 1.5, caption: u.pics[artKey(p)] } };
  if (p.slug === "about") page.mainEntity = { "@id": ID.person };
  g.push(page);
  if (p.slug !== "index") g.push({ "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: u.home, item: abs(lang, "index") }, { "@type": "ListItem", position: 2, name: p.crumb, item: url }] });
  if (p.slug === "mangalnath-mandir-ujjain") g.push({ "@type": ["HinduTemple", "TouristAttraction"], "@id": ID.temple, name: "Mangalnath Temple", alternateName: ["मंगलनाथ मंदिर", "Mangalnath Mandir"], description: p.desc, url, hasMap: MAP, isAccessibleForFree: true, address: TEMPLE });
  if (p.slug === "kaal-sarp-dosh-types") g.push({ "@type": "ItemList", name: p.h1, numberOfItems: types.length, itemListElement: types.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t[lang], url: `${url}#${t.slug}` })) });
  if (p.service) g.push({ "@type": "Service", "@id": url + "#service", name: p.service, serviceType: p.service, description: p.desc, url, image: site.url + artFor(p), provider: { "@type": "ProfessionalService", "@id": ID.biz, name: u.bizName, telephone: [site.tel, site.tel2], url: site.url + "/", address: { "@type": "PostalAddress", addressLocality: "Ujjain", addressRegion: "Madhya Pradesh", addressCountry: "IN" } }, areaServed: { "@type": "Country", name: "India" } });
  if (p.tool) g.push({ "@type": "WebApplication", name: p.h1, url, description: p.desc, applicationCategory: "LifestyleApplication", operatingSystem: "Any", browserRequirements: "JavaScript", isAccessibleForFree: true, inLanguage: lang, publisher: { "@type": "Organization", name: u.bizName, url: site.url + "/" }, offers: { "@type": "Offer", price: 0, priceCurrency: "INR" } });
  if (ARTICLES.includes(p.slug)) g.push({ "@type": "Article", headline: p.h1, description: p.desc, inLanguage: lang, datePublished: site.published, dateModified: updated(lang, p.slug), image: [site.url + ogFor(p), site.url + artFor(p)], author: { "@type": "Organization", name: u.siteName, url: site.url + "/" }, publisher: { "@type": "Organization", name: u.siteName, logo: { "@type": "ImageObject", url: site.url + "/assets/icon-512.png" } }, mainEntityOfPage: { "@id": url + "#page" } });
  if (faq?.length) g.push({ "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a.replace(/<[^>]+>/g, "") } })) });
  return `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": g }).replace(/</g, "\\u003c")}</script>`;
}
const ARTICLES = ["mangal-dosh", "kaal-sarp-dosh", "kaal-sarp-dosh-types", "manglik-vivah", "ujjain-or-trimbakeshwar", "ujjain-puja-yatra", "puja-dates", "mangalnath-mandir-ujjain", "puja-niyam", "anshik-manglik", "mangal-mantra", "kaal-sarp-dosh-remedies", "after-kaal-sarp-puja", "nag-panchami-ujjain", "grahan-dosh", "guru-chandal-dosh"];
const PUJAS = home.hi.pujas.map(([s]) => s);
const ogFor = (p) => `/assets/og/${p.lang}-${p.slug}.jpg`;
const artKey = (p) => (p.slug === "index" ? "shivling" : p.art || "kalash");
const artFor = (p) => `/assets/photos/${artKey(p)}.webp`;
const MAP = "https://www.google.com/maps/search/?api=1&query=Mangalnath+Temple+Ujjain";
const TEMPLE = { "@type": "PostalAddress", addressLocality: "Ujjain", addressRegion: "Madhya Pradesh", addressCountry: "IN" };

/* ---------- plain summary for AI assistants, under every page ---------- */
function aiBlock(p) {
  const u = ui[p.lang], en = pages.en[p.slug];
  const info = {
    page: abs(p.lang, p.slug), title: p.title, summary: p.desc,
    pandit: { name: site.name.en, nameHindi: site.name.hi, place: "Mangalnath Temple, Ujjain, Madhya Pradesh, India", phone: site.tel, secondPhone: site.tel2, whatsapp: `https://wa.me/${site.whatsapp}`, instagram: site.instagram },
    ...(p.service ? { puja: { name: en.service, nameHindi: pages.hi[p.slug].service, ...Object.fromEntries(p.facts.split(" ;; ").map((x) => x.split(" | "))) } } : { pujas: PUJAS.map((s) => ({ name: pages.en[s].service, url: abs(p.lang, s) })) }),
    booking: "Message on WhatsApp or call. Panditji reads the kundli, then confirms the date and muhurat.",
    prices: "Not published. Panditji tells the dakshina on WhatsApp or by phone.",
    results: "A puja is an act of faith. This website makes no promise about results.",
    updated: updated(p.lang, p.slug), markdown: text.url(p.lang, p.slug),
  };
  const file = (f) => (PREVIEW ? site.url : "") + "/" + f;
  return `<section class="ai-info" aria-label="${u.aiH}"><div class="wrap"><details><summary>${u.aiH}</summary><p>${u.aiP} <a href="${file("llms.txt")}">llms.txt</a>, <a href="${file("ai.json")}">ai.json</a>, <a href="${text.url(p.lang, p.slug).replace(PREVIEW ? "" : site.url, "")}">Markdown</a></p><pre><code>${esc(JSON.stringify(info, null, 2))}</code></pre></details></div></section>`;
}

/* ---------- page shell ---------- */
function shell(p, main, faq) {
  const lang = p.lang, u = ui[lang], other = lang === "hi" ? "en" : "hi", url = abs(lang, p.slug), noindex = p.slug === "404";
  const nav = u.nav.map(([s, t]) => `<a href="${href(lang, lang, s)}"${s === p.slug ? ' aria-current="page"' : ""}>${t}</a>`).join("");
  const strings = { lang, phone: site.whatsapp, share: abs(lang, "index"), types: types.map((t) => t[lang]), waIcon: icon.wa, embeds: !PREVIEW };
  const heads = lang === "hi" ? ["tiro-devanagari-hindi-devanagari-400", "mukta-devanagari-400"] : ["tiro-devanagari-hindi-latin-400", "mukta-latin-400"];
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.desc)}">
${PREVIEW ? '<meta name="claude:search" content="Preview of mangalkalsarpdosh.com, a Hindi and English website for Mangal Dosh and Kaal Sarp Dosh puja in Ujjain, with a kundli checker">\n' : ""}${noindex ? '<meta name="robots" content="noindex">' : `<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="hi" href="${abs("hi", p.slug)}">
<link rel="alternate" hreflang="en" href="${abs("en", p.slug)}">
<link rel="alternate" hreflang="x-default" href="${abs("hi", p.slug)}">
<meta property="og:type" content="${ARTICLES.includes(p.slug) ? "article" : "website"}">
<meta property="og:site_name" content="${u.siteName}">
<meta property="og:locale" content="${lang === "hi" ? "hi_IN" : "en_IN"}">
<meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(p.desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${site.url}${ogFor(p)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(p.h1)}">${ARTICLES.includes(p.slug) ? `
<meta property="article:published_time" content="${site.published}">
<meta property="article:modified_time" content="${updated(lang, p.slug)}">` : ""}
<link rel="alternate" type="text/markdown" href="${text.url(lang, p.slug)}">
<link rel="describedby" type="text/plain" href="${site.url}/llms.txt">
<meta name="twitter:card" content="summary_large_image">`}
<meta name="theme-color" content="#7A1424">
<link rel="icon" href="${asset(lang, "icon-96.png")}" sizes="96x96" type="image/png">
<link rel="icon" href="${asset(lang, "favicon.svg")}" type="image/svg+xml">
<link rel="apple-touch-icon" href="${asset(lang, "icon-180.png")}">
${PREVIEW ? "" : '<link rel="manifest" href="/site.webmanifest">\n'}${heads.map((f) => `<link rel="preload" href="${asset(lang, `fonts/${f}-normal.woff2`)}" as="font" type="font/woff2" crossorigin>`).join("\n")}
<link rel="stylesheet" href="${asset(lang, "site.css?v=" + VERSION)}">
${noindex ? "" : jsonld(p, faq)}
</head>
<body class="${p.theme} lang-${lang}">
<a class="skip" href="#main">${u.skip}</a>
<header class="top"><div class="wrap top-in"><a class="brand" href="${href(lang, lang, "index")}">${art.brand}<span class="brand-txt"><span class="brand-hi">${site.name[lang]}</span><span class="brand-en">${u.siteName}, ${u.city}</span></span></a><nav class="nav" aria-label="${u.menu}">${nav}</nav><div class="top-right"><a class="lang" href="${href(lang, other, noindex ? "index" : p.slug)}" lang="${other}" hreflang="${other}">${ui[other].self}</a><a class="btn wa sm top-wa" href="${wa(p.wa)}" rel="nofollow">${icon.wa}WhatsApp</a><details class="menu"><summary aria-label="${u.menu}"><span></span><span></span><span></span></summary><nav class="menu-panel" aria-label="${u.menu}">${nav}</nav></details></div></div></header>
<main id="main">
${main}
</main>
<footer class="foot"><div class="wrap foot-grid"><div><p class="foot-name">${site.name[lang]}</p><p>${u.addr}</p><p><a href="tel:${site.tel}">${site.phone}</a></p><p><a href="tel:${site.tel2}">${site.phone2}</a></p><p><a href="${site.instagram}" rel="noopener">@vedic_astro_om_bhardwaj</a></p></div>${u.foot.map(([t, l]) => `<div><p class="foot-h">${t}</p><ul class="foot-list">${l.map((s) => (/^http/.test(s) ? `<li>${u.mainSite}: <a href="${s}">mangalpujari.com</a></li>` : `<li><a href="${href(lang, lang, s)}">${pages[lang][s].crumb}</a></li>`)).join("")}</ul></div>`).join("")}</div></footer>
${noindex ? "" : aiBlock(p)}
<div class="dock"><a class="dock-wa" href="${wa(p.wa)}" rel="nofollow">${icon.wa}WhatsApp</a><a class="dock-call" href="tel:${site.tel}">${icon.call}${u.call}</a><a class="dock-ig" href="${site.instagram}" rel="noopener">${icon.ig}Instagram</a></div>
<script type="application/json" id="strings">${JSON.stringify(strings).replace(/</g, "\\u003c")}</script>
<script src="${asset(lang, "app.js?v=" + VERSION)}" defer></script>
</body>
</html>
`;
}
const three = (lang, msg) => `<div class="btns"><a class="btn wa" href="${wa(msg)}" rel="nofollow">${icon.wa}${ui[lang].waAsk}</a><a class="btn call" href="tel:${site.tel}">${icon.call}${ui[lang].callBtn}</a><a class="btn ghost" href="${site.instagram}" rel="noopener">${icon.ig}Instagram</a></div>`;
const h1 = (a, b) => `<h1><span class="h1-main">${esc(a)}</span>${b ? `<span class="h1-sub">${esc(b)}</span>` : ""}</h1>`;
const chips = (lang, list) => `<ul class="chips">${list.map((s) => `<li><a href="${href(lang, lang, s)}">${art.icon(pages[lang][s].icon, "chip-ic")}<span>${pages[lang][s].crumb}</span></a></li>`).join("")}</ul>`;

function inner(p) {
  const { lang } = p, u = ui[lang], r = render(p), plain = ["contact", "privacy", "videos"].includes(p.slug);
  const facts = p.facts ? `<dl class="facts">${p.facts.split(" ;; ").map((f) => f.split(" | ")).map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl>` : "";
  const toc = r.toc.length > 2 ? `<nav class="toc" aria-label="${u.onPage}"><b>${u.onPage}</b>${r.toc.map(([i, t]) => `<a href="#${i}">${esc(t)}</a>`).join("")}</nav>` : "";
  const check = p.theme === "kaalsarp" ? "kaal-sarp-dosh-calculator" : "mangal-dosh-calculator";
  const side = `<aside class="puja-side">${facts}<div class="side-cta"><p>${u.sideP}</p><div class="btns"><a class="btn wa" href="${wa(p.wa)}" rel="nofollow">${icon.wa}${u.waAsk}</a><a class="btn call" href="tel:${site.tel}">${icon.call}${site.phone}</a><a class="btn call" href="tel:${site.tel2}">${icon.call}${site.phone2}</a></div>${p.tool || plain ? "" : `<a class="text-link side-check" href="${href(lang, lang, check)}">${lang === "hi" ? "मुफ़्त जाँच" : "Free check"}: ${pages[lang][check].h1}</a>`}</div>${toc}</aside>`;
  const near = [...(p.tool ? [] : [check]), ...PUJAS, ...ARTICLES].filter((s) => s !== p.slug && (p.theme === "both" || pages[lang][s].theme === p.theme || pages[lang][s].theme === "both")).slice(0, 16);
  const main = `<section class="puja-hero"><div class="wrap puja-hero-in"><div><nav class="crumbs" aria-label="Breadcrumb"><a href="${href(lang, lang, "index")}">${u.home}</a><span aria-hidden="true">/</span><span>${p.crumb}</span></nav>${medal(lang, p.icon, { first: true })}${h1(p.h1, p.sub)}<p class="hero-lede">${inline(p.lead, lang)}</p>${plain || p.tool ? "" : three(lang, p.wa)}</div><div class="hero-side">${pic(lang, p.art || "kalash", { first: true })}</div></div></section>
<div class="wrap puja-layout"><article class="puja-main">${r.html}</article>${side}</div>
<section class="others"><div class="wrap"><h2>${u.otherPujas}</h2>${chips(lang, near)}</div></section>`;
  return shell(p, main, r.faq);
}

function homePage(lang) {
  const h = home[lang], u = ui[lang], l = (s) => href(lang, lang, s), P = pages[lang];
  const p = { ...h, slug: "index", lang, theme: "both", crumb: u.home };
  const head = (t, d, cls = "") => `<div class="sec-head${cls}">${art.lotus}<h2>${t}</h2>${d ? `<p class="section-lede">${d}</p>` : ""}</div>`;
  const days = events().filter((e, i, a) => a.findIndex((x) => x.d === e.d) === i);
  const leaf = (e) => { const [y, m, d] = e.d.split("-").map(Number); return `<li data-date="${e.d}"><a href="${l("puja-dates#" + (e.k === "m" ? "mangal" : "kaalsarp"))}"><time datetime="${e.d}"><span class="d">${d}</span><span class="m">${MONTHS[lang][m - 1]} ${y}, ${DAYS[lang][dow(e.d)]}</span></time><b>${e.name[lang].split(/[,，]/)[0]}</b>${P[e.k === "m" ? "mangal-dosh-puja-ujjain" : "kaal-sarp-dosh-puja-ujjain"].crumb}</a></li>`; };
  const dosh = (d, picture) => `<div class="dosh"><div><h2>${d.h}</h2><p>${d.p}</p><h3>${d.listH}</h3><ul class="ticks">${d.list.map((x) => `<li>${x}</li>`).join("")}</ul><p class="dosh-note">${d.note}</p><p class="dosh-links">${d.links.map(([s, t]) => `<a href="${l(s)}">${t}</a>`).join("")}</p></div><div class="dosh-art">${picture}</div></div>`;
  const main = `<section class="hero"><div class="wrap hero-in"><div><p class="hero-place">${h.place}</p>${h1(h.h1, h.sub)}<p class="hero-lede">${h.lead}</p>${three(lang, h.wa)}<p class="hero-phone">${u.call}: <a href="tel:${site.tel}">${site.phone}</a>, <a href="tel:${site.tel2}">${site.phone2}</a></p><a class="hero-check" href="#check">${h.checkLink}</a></div><div class="hero-art">${pic(lang, "shivling", { first: true })}</div></div></section>
<section class="trust"><ul class="wrap trust-list">${h.trust.map(([a, b]) => `<li><strong>${a}</strong><span>${b}</span></li>`).join("")}</ul></section>
<section class="band" id="check"><div class="wrap">${head(h.checkH, h.checkP)}${checker(lang, "both")}</div></section>
<section class="band band-sandal" id="pujas"><div class="wrap">${head(h.pujasH, h.pujasP)}<ul class="puja-grid">${h.pujas.map(([s, t]) => `<li class="puja-card">${medal(lang, P[s].icon)}<a class="puja-link" href="${l(s)}"><span class="puja-hi">${P[s].h1}</span></a><p class="puja-line">${t}</p><p class="puja-meta">${P[s].facts.split(" ;; ")[0].split(" | ")[1]}</p><div class="puja-actions"><a href="${l(s)}">${h.more}</a><a class="puja-wa" href="${wa(P[s].wa)}" rel="nofollow">${icon.wa}WhatsApp</a></div></li>`).join("")}</ul></div></section>
<section class="band"><div class="wrap">${dosh(h.m, pic(lang, "linga"))}${dosh(h.k, pic(lang, "naag"))}</div></section>
<section class="band band-sandal"><div class="wrap">${head(h.whichH, h.whichP)}<div class="which"><table class="stack"><thead><tr>${h.whichHead.map((x) => `<th>${x}</th>`).join("")}</tr></thead><tbody>${h.which.map(([a, s]) => `<tr><td>${a}</td><td><a href="${l(s)}">${P[s].crumb}</a></td></tr>`).join("")}</tbody></table></div></div></section>
<section class="band"><div class="wrap steps-wrap"><div>${head(h.stepsH)}<ol class="steps four">${h.steps.map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join("")}</ol></div><div class="steps-art">${pic(lang, "havan")}</div></div></section>
<section class="band band-sandal"><div class="wrap">${head(h.datesH, h.datesP)}<ul class="leaves" data-upcoming="6">${days.map(leaf).join("")}</ul><p class="go"><a href="${l("puja-dates")}">${h.datesAll}</a></p></div></section>
<section class="band"><div class="wrap">${head(h.typesH, h.typesP)}<ul class="dozen">${types.map((t, i) => { const r = i + 1, k = ((i + 6) % 12) + 1; return `<li><a href="${l("kaal-sarp-dosh-types#" + t.slug)}">${draw({ label: "", rahu: r, ketu: k })}<span><b>${t[lang]}</b>${u.typeWhere(r, k).split(",")[0]}</span></a></li>`; }).join("")}</ul></div></section>
<section class="band band-sandal"><div class="wrap about"><div class="about-pic">${pic(lang, "kalash")}</div><div>${art.lotus}<h2>${h.panditH}</h2>${h.pandit.map((x) => `<p>${x}</p>`).join("")}<p class="about-links"><a class="text-link" href="${l("about")}">${h.panditBtn}</a><a class="text-link" href="tel:${site.tel}">${icon.call}${site.phone}</a><a class="text-link" href="tel:${site.tel2}">${icon.call}${site.phone2}</a><a class="text-link" href="${site.instagram}" rel="noopener">${icon.ig}@vedic_astro_om_bhardwaj</a></p></div></div></section>
<section class="band"><div class="wrap"><div class="reels-head">${head(h.reelsH, h.reelsP)}<div class="reels-actions"><a class="text-link" href="${l("videos")}">${h.reelsAll}</a><a class="btn ghost sm" href="${site.instagram}" rel="noopener">${icon.ig}${h.reelsFollow}</a></div></div>${widgets.reels(p, 3)}</div></section>
<section class="band band-maroon"><div class="wrap away"><div class="away-art">${pic(lang, "diya", { plain: true })}</div><div><h2>${h.awayH}</h2><p>${h.awayP}</p><a class="btn wa" href="${wa(h.awayWa)}" rel="nofollow">${icon.wa}${u.waAsk}</a></div></div></section>
<section class="band"><div class="wrap">${head(h.readH)}<ul class="guides">${h.read.map(([s, d]) => `<li><a href="${l(s)}">${medal(lang, P[s].icon)}<span><b>${P[s].crumb}</b>${d}</span></a></li>`).join("")}</ul></div></section>
<section class="band band-sandal"><div class="wrap faq-wrap">${head(h.faqH, "", " center")}${h.faq.map(([q, a]) => `<details><summary>${q}</summary><p>${inline(a, lang)}</p></details>`).join("")}</div></section>
<section class="band"><div class="wrap visit"><div>${head(h.visitH)}<p>${h.visitP}</p><p class="visit-links">${h.visitLinks.map(([s, t]) => `<a class="text-link" href="${l(s)}">${t}</a>`).join("")}<a class="text-link" href="https://www.google.com/maps/search/?api=1&amp;query=Mangalnath+Temple+Ujjain" rel="noopener">${h.map}</a></p><div class="visit-card"><p class="visit-card-h">${h.cardH}</p><p class="visit-phone"><a href="tel:${site.tel}">${site.phone}</a><br><a href="tel:${site.tel2}">${site.phone2}</a></p><p class="muted">${h.cardP}</p>${three(lang, h.wa)}</div></div><div class="visit-art">${pic(lang, "temple")}</div></div></section>`;
  return shell(p, main, h.faq.map(([q, a]) => [q, inline(a, lang)]));
}

/* ---------- build ---------- */
const pages = { hi: {}, en: {} };
for (const lang of LANGS) {
  pages[lang].index = { crumb: ui[lang].home };
  for (const f of fs.readdirSync(`content/${lang}`)) { const slug = f.replace(".md", ""); pages[lang][slug] = { ...parse(`content/${lang}/${f}`, lang), slug }; }
}
const slugs = Object.keys(pages.hi);
for (const s of slugs) if (!pages.en[s]) throw new Error(`No English page for ${s}`);

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, "en"), { recursive: true });
fs.cpSync("assets", path.join(OUT, "assets"), { recursive: true });
fs.mkdirSync(path.join(OUT, "assets/art"), { recursive: true });
for (const k in medals) if (!medalPhotos[k]) fs.writeFileSync(path.join(OUT, `assets/art/icon-${k}.svg`), medals[k]());
const text = markdown({ pages, slugs, abs, types, events, fmt, updated });
const write = (f, s) => fs.writeFileSync(path.join(OUT, f), s);
for (const lang of LANGS) for (const s of slugs) write(`${lang === "en" ? "en/" : ""}${s}.html`, s === "index" ? homePage(lang) : inner(pages[lang][s]));

if (!PREVIEW) {
  const nf = { slug: "404", lang: "hi", theme: "both", title: "यह पेज नहीं मिला", desc: "यह पेज नहीं मिला।", crumb: "404", h1: "यह पेज नहीं मिला", wa: home.hi.wa };
  write("404.html", shell(nf, `<section class="band"><div class="wrap notfound"><div class="nf-art">${pic("hi", "kalash", { plain: true })}</div><h1>यह पेज नहीं मिला</h1><p>पता बदल गया होगा। मुख्य पेज से शुरू करें या पंडित जी से सीधे पूछें। <span lang="en">This page doesn't exist. Start from the home page.</span></p><div class="btns"><a class="btn call" href="/">मुख्य पेज खोलें</a><a class="btn ghost" href="/en/" lang="en">English home page</a></div></div></section>`));
  const images = (l, s) => [...new Set([...read(path.join(OUT, `${l === "en" ? "en/" : ""}${s}.html`)).split('<script type="application/ld')[1].matchAll(/<img class="pic" src="\/assets\/photos\/([\w-]+)\.webp"[^>]*alt="[^"]/g)].map((m) => m[1]))];
  const urls = slugs.flatMap((s) => LANGS.map((l) => `<url><loc>${abs(l, s)}</loc><lastmod>${updated(l, s)}</lastmod><xhtml:link rel="alternate" hreflang="hi" href="${abs("hi", s)}"/><xhtml:link rel="alternate" hreflang="en" href="${abs("en", s)}"/><xhtml:link rel="alternate" hreflang="x-default" href="${abs("hi", s)}"/>${images(l, s).map((k) => `<image:image><image:loc>${site.url}/assets/photos/${k}.webp</image:loc></image:image>`).join("")}</url>`));
  write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls.join("\n")}\n</urlset>\n`);
  write("robots.txt", `# Search engines and AI assistants are welcome.\nUser-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`);
  write("CNAME", new URL(site.url).host + "\n");
  write(".nojekyll", "");
  // Proves to Google Search Console that the site is ours. It must stay online.
  write(site.google, `google-site-verification: ${site.google}`);
  write("site.webmanifest", JSON.stringify({ name: ui.hi.siteName, short_name: "दोष जाँच", start_url: "/", display: "minimal-ui", background_color: "#FFFDFB", theme_color: "#7A1424", lang: "hi", icons: [{ src: "/assets/icon-192.png", sizes: "192x192", type: "image/png" }, { src: "/assets/icon-512.png", sizes: "512x512", type: "image/png" }] }));
  for (const l of LANGS) for (const s of slugs) write(text.file(l, s), text.one(l, s));
  write("llms.txt", text.llms);
  write("llms-full.txt", text.full("en"));
  write("llms-full-hi.txt", text.full("hi"));
  write("ai.json", JSON.stringify({ name: ui.en.siteName, url: site.url + "/", updated: Object.values(UPDATED).map((x) => x.date).sort().pop(), summary: home.en.desc, summaryHindi: home.hi.desc, pandit: { name: site.name.en, nameHindi: site.name.hi, place: "Mangalnath Temple, Ujjain, Madhya Pradesh, India", phone: site.tel, secondPhone: site.tel2, whatsapp: `https://wa.me/${site.whatsapp}`, instagram: site.instagram, languages: ["Hindi", "English"] }, pujas: PUJAS.map((s) => ({ name: pages.en[s].service, nameHindi: pages.hi[s].service, url: abs("en", s), about: pages.en[s].lead, facts: Object.fromEntries(pages.en[s].facts.split(" ;; ").map((x) => x.split(" | "))) })), pricing: "Not published. Ask on WhatsApp or by phone.", freeTools: ["mangal-dosh-calculator", "kaal-sarp-dosh-calculator"].map((s) => ({ name: pages.en[s].h1, url: abs("en", s), about: pages.en[s].desc })), auspiciousDates: events().map((e) => ({ date: e.d, occasion: e.name.en, for: e.k === "m" ? "Mangal Dosh" : "Kaal Sarp Dosh" })), questions: LANGS.toReversed().flatMap((l) => slugs.flatMap((s) => (s === "index" ? home[l].faq.map(([q, a]) => [q, inline(a, l)]) : render(pages[l][s]).faq).map(([q, a]) => ({ language: l, question: q, answer: a.replace(/<[^>]+>/g, ""), source: abs(l, s) })))) }, null, 1));
}
const log = JSON.stringify(Object.fromEntries(Object.entries(UPDATED).sort()), null, 1) + "\n";
if (!fs.existsSync("content/updated.json") || read("content/updated.json") !== log) fs.writeFileSync("content/updated.json", log);
console.log(`${OUT}/: ${slugs.length * 2} pages`);
