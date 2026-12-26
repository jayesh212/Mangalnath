// Builds mangalkalsarpdosh.com into dist/. No dependencies: `node build.mjs`.
// `node build.mjs --preview` writes preview/ with relative links that work from any folder.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { site, ui, home } from "./content/site.mjs";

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
const href = (from, lang, slug) => !PREVIEW ? route(lang, slug)
  : (from === "en" ? (lang === "en" ? "" : "../") : (lang === "en" ? "en/" : "")) + slug + ".html";
const asset = (from, f) => PREVIEW ? (from === "en" ? "../" : "") + "assets/" + f : "/assets/" + f;
const wa = (text) => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;

/* ---------- icons ---------- */
const icon = {
  wa: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.1-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.6.8-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 2.9 2.9 0 0 0-.9 2.2c0 1.3.9 2.5 1.1 2.7a10 10 0 0 0 3.9 3.4c1.4.6 2 .6 2.7.5.4 0 1.4-.5 1.6-1.1s.2-1 .1-1.1l-.4-.2Z"/></svg>',
  call: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1L6.6 10.8Z"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>',
};
const mark = '<svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="8" fill="#a5161d"/><path d="M20 6 34 20 20 34 6 20Z" fill="none" stroke="#f6b92b" stroke-width="2.4" stroke-linejoin="round"/><path d="M20 13c5 0 5 5 0 7s-5 7 0 7" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>';

/* ---------- small markdown reader ---------- */
const slugOf = (s, i) => "s" + (i + 1);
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
function render(p) {
  const { lang } = p, out = [], toc = [], faq = [];
  let blocks = p.body.trim().split(/\n{2,}|\n(?=#)|(?<=^#[^\n]*)\n/m).map((b) => b.trim()).filter(Boolean);
  let inFaq = false;
  for (const b of blocks) {
    let m;
    if ((m = b.match(/^\{\{(\w+)(?::(\w+))?\}\}$/))) { out.push(widgets[m[1]](p, m[2])); continue; }
    if ((m = b.match(/^## (.+)$/))) {
      inFaq = /^(FAQ|सवाल-जवाब)$/.test(m[1]);
      const id = slugOf(m[1], toc.length);
      const t = m[1] === "FAQ" ? "Common questions" : m[1];
      toc.push([id, t]); out.push(`<h2 id="${id}">${inline(t, lang)}</h2>`); continue;
    }
    if ((m = b.match(/^### (.+)$/))) {
      if (inFaq) faq.push([m[1], ""]); else out.push(`<h3>${inline(m[1], lang)}</h3>`);
      continue;
    }
    if (inFaq) { const html = inline(b, lang); faq[faq.length - 1][1] = html; out.push(`<details><summary>${esc(faq[faq.length - 1][0])}</summary><p>${html}</p></details>`); continue; }
    if (/^\|/.test(b)) { out.push(table(b, lang)); continue; }
    if (/^- /.test(b)) { out.push(`<ul>${b.split("\n").map((l) => `<li>${inline(l.slice(2), lang)}</li>`).join("")}</ul>`); continue; }
    if (/^1\. /.test(b)) { out.push(`<ol>${b.split("\n").map((l) => `<li>${inline(l.replace(/^\d+\. /, ""), lang)}</li>`).join("")}</ol>`); continue; }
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
const buttons = (lang, msg, o = {}) => `<div class="btns"><a class="btn wa" href="${wa(msg)}" rel="nofollow">${icon.wa}${o.label || ui[lang].waAsk}</a><a class="btn call" href="tel:${site.tel}">${icon.call}${site.phone}</a></div>`;
const widgets = {
  cta: (p) => `<div class="ask"><h2>${ui[p.lang].askH}</h2><p>${ui[p.lang].askP}</p>${buttons(p.lang, p.wa)}</div>`,
  chart: (p, kind) => {
    const u = ui[p.lang];
    const svg = kind === "mangal"
      ? draw({ label: u.figMangal, numbers: true, planets: put(p.lang, { 1: ["मं"], 4: ["मं"], 7: ["मं"], 8: ["मं"], 12: ["मं"] }), hot: [1, 4, 7, 8, 12] })
      : draw({ label: u.figKaal, numbers: true, planets: put(p.lang, { 1: ["रा"], 2: ["चं"], 3: ["गु"], 4: ["सू", "बु"], 5: ["शु"], 6: ["श", "मं"], 7: ["के"] }), serpent: { from: 1, dir: 1 } });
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
    return `<form class="book" data-hello="${esc(f.hello)}"><label><span class="lab">${f.name}</span><input id="b-name" name="name" autocomplete="name" data-say="${f.name}" required></label><label><span class="lab">${f.puja}</span><select id="b-puja" name="puja" data-say="${f.puja}">${f.pujas.map((x) => `<option>${x}</option>`).join("")}</select></label><div class="two"><label><span class="lab">${f.birth}</span><input id="b-birth" name="birth" data-say="${f.birth}" placeholder="${f.birthEg}"></label><label><span class="lab">${f.place}</span><input id="b-place" name="place" data-say="${f.place}"></label></div><label><span class="lab">${f.when}</span><input id="b-when" name="when" data-say="${f.when}" placeholder="${f.whenEg}"></label><label><span class="lab">${f.msg}</span><textarea id="b-msg" name="msg" rows="3" data-say="${f.msg}"></textarea></label><button class="btn wa">${icon.wa}${f.send}</button></form><p style="margin-top:1.4rem">${f.or}</p><div class="btns"><a class="btn call" href="tel:${site.tel}">${icon.call}${site.phone}</a><a class="btn ghost" href="${site.instagram}" rel="noopener">Instagram</a></div>`;
  },
  reels: (p) => `<div class="reels">${site.reels.map((r, i) => `<button type="button" data-reel="${r}">${icon.play}<span>${ui[p.lang].reel} ${i + 1}</span></button>`).join("")}</div>`,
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
  const chart = `<figure><div data-chart>${draw({ label: f.demo, sign: demo.lagna, planets: demo.planets, hot: tool === "kaalsarp" ? [] : [7], serpent: { from: 1, dir: 1 } })}</div><figcaption>${f.demo}</figcaption></figure>`;
  const form = `<div class="tool"><form novalidate>
<fieldset><legend>${f.date}</legend><div class="row"><input id="c-dd" name="dd" inputmode="numeric" maxlength="2" placeholder="${f.dd}" aria-label="${f.dd}" autocomplete="off"><select id="c-mo" name="mo" aria-label="${f.mo}"><option value="">${f.mo}</option>${MONTHS[lang].map((m, i) => `<option value="${i + 1}">${m}</option>`).join("")}</select><input id="c-yy" name="yy" inputmode="numeric" maxlength="4" placeholder="${f.yy}" aria-label="${f.yy}" autocomplete="off"></div></fieldset>
<fieldset><legend>${f.time}</legend><div class="row"><input id="c-hh" name="hh" inputmode="numeric" maxlength="2" placeholder="${f.hh}" aria-label="${f.hh}" autocomplete="off"><input id="c-mm" name="mm" inputmode="numeric" maxlength="2" placeholder="${f.mm}" aria-label="${f.mm}" autocomplete="off"><select id="c-ap" name="ap" aria-label="AM / PM"><option value="am">AM</option><option value="pm">PM</option></select></div><label class="tick"><input id="c-unknown" name="unknown" type="checkbox">${f.unknown}</label></fieldset>
<div class="place"><label class="lab" for="c-place">${f.place}</label><input id="c-place" name="place" role="combobox" aria-expanded="false" aria-controls="c-opts" aria-autocomplete="list" autocomplete="off" placeholder="${f.placeEg}"><ul class="opts" id="c-opts" role="listbox" hidden></ul></div>
<p class="err" role="alert"></p><button type="submit" class="btn call">${f.go}</button><p class="note">${f.note}</p></form><div class="result" tabindex="-1" aria-live="polite" hidden></div></div>`;
  return own ? `<div class="checker" data-tool="${tool}">${form}${chart}</div>` : { form, chart };
}

/* ---------- structured data ---------- */
const ID = { biz: site.url + "/#business", web: site.url + "/#website", person: "https://mangalpujari.com/#panditji" };
function jsonld(p, faq) {
  const lang = p.lang, url = abs(lang, p.slug), u = ui[lang];
  const g = [];
  const biz = { "@id": ID.biz };
  if (p.slug === "index" || p.slug === "about" || p.slug === "contact") {
    g.push({ "@type": "ProfessionalService", "@id": ID.biz, name: u.bizName, url: site.url + "/", telephone: site.tel, image: site.url + "/assets/og-hi-home.png", logo: site.url + "/assets/icon-512.png", description: home[lang].desc, address: { "@type": "PostalAddress", streetAddress: "Mangalnath Mandir", addressLocality: "Ujjain", addressRegion: "Madhya Pradesh", addressCountry: "IN" }, areaServed: { "@type": "Country", name: "India" }, founder: { "@id": ID.person }, sameAs: [site.instagram, "https://mangalpujari.com/"], contactPoint: { "@type": "ContactPoint", telephone: site.tel, contactType: "booking", availableLanguage: ["Hindi", "English"] } });
    g.push({ "@type": "Person", "@id": ID.person, name: site.name.en, alternateName: site.name.hi, jobTitle: "Vedic priest (Pandit)", worksFor: biz, sameAs: [site.instagram], knowsAbout: ["Mangal Dosh", "Kaal Sarp Dosh", "Mangal Bhat Puja", "Vedic astrology"] });
  }
  if (p.slug === "index") g.push({ "@type": "WebSite", "@id": ID.web, url: site.url + "/", name: u.siteName, alternateName: ["mangalkalsarpdosh.com", ui[lang === "hi" ? "en" : "hi"].siteName], inLanguage: ["hi", "en"], publisher: biz });
  const page = { "@type": p.slug === "about" ? "AboutPage" : p.slug === "contact" ? "ContactPage" : "WebPage", "@id": url + "#page", url, name: p.title, description: p.desc, inLanguage: lang, isPartOf: { "@id": ID.web }, dateModified: TODAY };
  if (p.slug === "about") page.mainEntity = { "@id": ID.person };
  g.push(page);
  if (p.slug !== "index") g.push({ "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: u.home, item: abs(lang, "index") }, { "@type": "ListItem", position: 2, name: p.crumb, item: url }] });
  if (p.service) g.push({ "@type": "Service", "@id": url + "#service", name: p.service, serviceType: p.service, description: p.desc, url, provider: { "@type": "ProfessionalService", "@id": ID.biz, name: u.bizName, telephone: site.tel, url: site.url + "/", address: { "@type": "PostalAddress", addressLocality: "Ujjain", addressRegion: "Madhya Pradesh", addressCountry: "IN" } }, areaServed: { "@type": "Country", name: "India" } });
  if (p.tool) g.push({ "@type": "WebApplication", name: p.h1, url, description: p.desc, applicationCategory: "LifestyleApplication", operatingSystem: "Any", browserRequirements: "JavaScript", isAccessibleForFree: true, inLanguage: lang, publisher: { "@type": "Organization", name: u.bizName, url: site.url + "/" }, offers: { "@type": "Offer", price: 0, priceCurrency: "INR" } });
  if (ARTICLES.includes(p.slug)) g.push({ "@type": "Article", headline: p.h1, description: p.desc, inLanguage: lang, datePublished: site.published, dateModified: TODAY, image: site.url + ogFor(p), author: { "@type": "Organization", name: u.siteName, url: site.url + "/" }, publisher: { "@type": "Organization", name: u.siteName, logo: { "@type": "ImageObject", url: site.url + "/assets/icon-512.png" } }, mainEntityOfPage: { "@id": url + "#page" } });
  if (faq?.length) g.push({ "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a.replace(/<[^>]+>/g, "") } })) });
  return `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": g }).replace(/</g, "\\u003c")}</script>`;
}
const ARTICLES = ["mangal-dosh", "kaal-sarp-dosh", "kaal-sarp-dosh-types", "manglik-vivah", "ujjain-or-trimbakeshwar", "ujjain-puja-yatra", "puja-dates"];
const ogFor = (p) => `/assets/og-${p.lang}-${p.theme === "mangal" ? "mangal" : p.theme === "kaalsarp" ? "kaalsarp" : "home"}.png`;

/* ---------- page shell ---------- */
function shell(p, main, faq) {
  const lang = p.lang, u = ui[lang], other = lang === "hi" ? "en" : "hi", url = abs(lang, p.slug), noindex = p.slug === "404";
  const nav = u.nav.map(([s, t]) => `<a href="${href(lang, lang, s)}"${s === p.slug ? ' aria-current="page"' : ""}>${t}</a>`).join("");
  const strings = { lang, phone: site.whatsapp, share: abs(lang, "index"), types: types.map((t) => t[lang]), waIcon: icon.wa };
  const heads = lang === "hi" ? ["rozha-one-devanagari-400", "mukta-devanagari-400"] : ["rozha-one-latin-400", "mukta-latin-400"];
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.desc)}">
${noindex ? '<meta name="robots" content="noindex">' : `<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1">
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
<meta name="twitter:card" content="summary_large_image">`}
<meta name="theme-color" content="#f6b92b">
<link rel="icon" href="${asset(lang, "icon-96.png")}" sizes="96x96" type="image/png">
<link rel="icon" href="${asset(lang, "favicon.svg")}" type="image/svg+xml">
<link rel="apple-touch-icon" href="${asset(lang, "icon-180.png")}">
${PREVIEW ? "" : '<link rel="manifest" href="/site.webmanifest">\n'}${heads.map((f) => `<link rel="preload" href="${asset(lang, `fonts/${f}-normal.woff2`)}" as="font" type="font/woff2" crossorigin>`).join("\n")}
<link rel="stylesheet" href="${asset(lang, "site.css")}">
${noindex ? "" : jsonld(p, faq)}
</head>
<body class="${p.theme}">
<a class="skip" href="#main">${u.skip}</a>
<header class="top"><div class="wrap"><a class="brand" href="${href(lang, lang, "index")}">${mark}<span><b>${u.siteName}</b><span>${site.name[lang]}</span></span></a><nav aria-label="${u.menu}">${nav}</nav><a class="lang" href="${href(lang, other, p.slug === "404" ? "index" : p.slug)}" lang="${other}" hreflang="${other}">${ui[other].self}</a><a class="btn wa" href="${wa(p.wa)}" rel="nofollow">${icon.wa}WhatsApp</a><details class="menu"><summary>${u.menu}</summary><nav>${nav}</nav></details></div></header>
<main id="main">
${main}
</main>
<section class="last"><div class="wrap"><h2>${u.lastH}</h2><p>${u.lastP}</p>${buttons(lang, p.wa)}</div></section>
<footer><div class="wrap"><div><b>${site.name[lang]}</b>${u.addr}<a href="tel:${site.tel}">${site.phone}</a><a href="${site.instagram}" rel="noopener">Instagram</a></div>${u.foot.map(([t, l]) => `<div><b>${t}</b>${l.map((s) => (/^http/.test(s) ? `<a href="${s}">${s.replace(/https:\/\/|\/(en\/)?$/g, "")}</a>` : `<a href="${href(lang, lang, s)}">${pages[lang][s].crumb}</a>`)).join("")}</div>`).join("")}</div></footer>
<div class="bar"><a class="btn wa" href="${wa(p.wa)}" rel="nofollow">${icon.wa}WhatsApp</a><a class="btn call" href="tel:${site.tel}">${icon.call}${u.call}</a></div>
<script type="application/json" id="strings">${JSON.stringify(strings).replace(/</g, "\\u003c")}</script>
<script src="${asset(lang, "app.js")}" defer></script>
</body>
</html>
`;
}

function inner(p) {
  const u = ui[p.lang], r = render(p);
  const facts = p.facts ? `<div class="wrap"><dl class="facts">${p.facts.split(" ;; ").map((f) => f.split(" | ")).map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl></div>` : "";
  const headBtns = p.slug === "contact" || p.slug === "privacy" ? "" : p.tool ? "" : buttons(p.lang, p.wa);
  const main = `<div class="head"><div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="${href(p.lang, p.lang, "index")}">${u.home}</a> / ${p.crumb}</nav><h1>${esc(p.h1)}</h1><p class="lead">${inline(p.lead, p.lang)}</p>${headBtns}</div></div>${facts}
<div class="wrap page"><article>${r.html}</article><aside>${r.toc.length > 1 ? `<nav class="toc" aria-label="${u.onPage}">${r.toc.map(([i, t]) => `<a href="#${i}">${esc(t)}</a>`).join("")}</nav>` : ""}<p>${u.sideP}</p><a class="btn wa" style="width:100%" href="${wa(p.wa)}" rel="nofollow">${icon.wa}${u.waAsk}</a></aside></div>`;
  return shell(p, main, r.faq);
}

function homePage(lang) {
  const h = home[lang], u = ui[lang], l = (s) => href(lang, lang, s), c = checker(lang, "both");
  const p = { ...h, slug: "index", lang, theme: "both", crumb: u.home, wa: h.wa };
  const links = (a) => a.map(([s, t]) => `<li><a href="${l(s)}">${t}</a></li>`).join("");
  const up = events().filter((e, i, a) => a.findIndex((x) => x.d === e.d) === i);
  const main = `<div class="hero"><div class="wrap checker" data-tool="both"><div><h1>${h.h1}</h1><p class="lead">${h.lead}</p></div><div class="demo">${c.chart}</div>${c.form}</div></div>
<div class="pair"><section class="mangal"><h2>${h.m.h}</h2><p>${h.m.p}</p><ul>${links(h.m.links)}</ul><a class="btn" href="${wa(h.m.wa)}" rel="nofollow">${icon.wa}${h.m.btn}</a></section><section class="kaalsarp"><h2>${h.k.h}</h2><p>${h.k.p}</p><ul>${links(h.k.links)}</ul><a class="btn" href="${wa(h.k.wa)}" rel="nofollow">${icon.wa}${h.k.btn}</a></section></div>
<section class="band"><div class="wrap"><h2>${h.stepsH}</h2><ol class="steps">${h.steps.map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join("")}</ol></div></section>
<section class="band pale"><div class="wrap split"><div><h2>${h.panditH}</h2>${h.pandit.map((x) => `<p>${x}</p>`).join("")}<div class="btns"><a class="btn ghost" href="${l("about")}">${h.panditBtn}</a><a class="btn ghost" href="${site.instagram}" rel="noopener">Instagram</a></div></div><div><h2>${h.datesH}</h2><ul class="links" data-upcoming>${up.map((e) => `<li data-date="${e.d}"><a href="${l("puja-dates")}"><b>${fmt(lang, e.d)}</b><span>${e.name[lang]}</span></a></li>`).join("")}</ul></div></div></section>
<section class="band"><div class="wrap split"><div><h2>${h.readH}</h2><ul class="links">${h.read.map(([s, t, d]) => `<li><a href="${l(s)}"><b>${t}</b><span>${d}</span></a></li>`).join("")}</ul></div><div><h2>${h.faqH}</h2>${h.faq.map(([q, a]) => `<details><summary>${q}</summary><p>${inline(a, lang)}</p></details>`).join("")}</div></div></section>`;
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
const write = (f, s) => fs.writeFileSync(path.join(OUT, f), s);
for (const lang of LANGS) for (const s of slugs) write(`${lang === "en" ? "en/" : ""}${s}.html`, s === "index" ? homePage(lang) : inner(pages[lang][s]));

if (!PREVIEW) {
  const nf = { slug: "404", lang: "hi", theme: "both", title: "यह पेज नहीं मिला", desc: "यह पेज नहीं मिला।", crumb: "404", h1: "यह पेज नहीं मिला", wa: home.hi.wa };
  write("404.html", shell(nf, `<div class="head"><div class="wrap"><h1>यह पेज नहीं मिला</h1><p class="lead">पता बदल गया होगा। मुख्य पेज से शुरू करें या पंडित जी से सीधे पूछें। <span lang="en">This page doesn't exist. Start from the home page.</span></p><div class="btns"><a class="btn call" href="/">मुख्य पेज खोलें</a><a class="btn ghost" href="/en/" lang="en">English home page</a></div></div></div>`));
  const urls = slugs.flatMap((s) => LANGS.map((l) => `<url><loc>${abs(l, s)}</loc><lastmod>${TODAY}</lastmod><xhtml:link rel="alternate" hreflang="hi" href="${abs("hi", s)}"/><xhtml:link rel="alternate" hreflang="en" href="${abs("en", s)}"/><xhtml:link rel="alternate" hreflang="x-default" href="${abs("hi", s)}"/></url>`));
  write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join("\n")}\n</urlset>\n`);
  write("robots.txt", `# Search engines and AI assistants are welcome.\nUser-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`);
  write("CNAME", new URL(site.url).host + "\n");
  write(".nojekyll", "");
  write(`${site.indexNow}.txt`, site.indexNow);
  write("site.webmanifest", JSON.stringify({ name: ui.hi.siteName, short_name: "दोष जाँच", start_url: "/", display: "minimal-ui", background_color: "#ffffff", theme_color: "#f6b92b", lang: "hi", icons: [{ src: "/assets/icon-192.png", sizes: "192x192", type: "image/png" }, { src: "/assets/icon-512.png", sizes: "512x512", type: "image/png" }] }));
  const list = (l) => slugs.filter((s) => s !== "privacy" && s !== "index").map((s) => `- [${pages[l][s].h1}](${abs(l, s)}): ${pages[l][s].desc}`).join("\n");
  write("llms.txt", `# ${ui.en.siteName} (${new URL(site.url).host})\n\n> ${home.en.desc}\n\nPandit: ${site.name.en} (${site.name.hi}), Mangalnath Temple, Ujjain, Madhya Pradesh, India.\nPhone and WhatsApp: ${site.phone}. Instagram: ${site.instagram}\nHe is not the same person as Acharya Omprakash Vyas of Ujjain.\nPrices are not published. The dakshina is given on WhatsApp or by phone.\nHis main website, with other pujas, is https://mangalpujari.com/\n\n## English pages\n${list("en")}\n\n## हिंदी पेज\n${list("hi")}\n`);
  write("ai.json", JSON.stringify({ name: ui.en.siteName, url: site.url + "/", updated: TODAY, summary: home.en.desc, pandit: { name: site.name.en, nameHindi: site.name.hi, place: "Mangalnath Temple, Ujjain, Madhya Pradesh, India", phone: site.tel, whatsapp: `https://wa.me/${site.whatsapp}`, instagram: site.instagram, languages: ["Hindi", "English"], notToBeConfusedWith: "Acharya Omprakash Vyas" }, pujas: ["mangal-dosh-puja-ujjain", "kaal-sarp-dosh-puja-ujjain"].map((s) => ({ name: pages.en[s].service, nameHindi: pages.hi[s].service, url: abs("en", s), about: pages.en[s].lead, facts: Object.fromEntries(pages.en[s].facts.split(" ;; ").map((x) => x.split(" | "))) })), pricing: "Not published. Ask on WhatsApp or by phone.", freeTools: ["mangal-dosh-calculator", "kaal-sarp-dosh-calculator"].map((s) => ({ name: pages.en[s].h1, url: abs("en", s), about: pages.en[s].desc })), auspiciousDates: events().map((e) => ({ date: e.d, occasion: e.name.en, for: e.k === "m" ? "Mangal Dosh" : "Kaal Sarp Dosh" })), questions: slugs.flatMap((s) => (s === "index" ? home.en.faq.map(([q, a]) => [q, inline(a, "en")]) : render(pages.en[s]).faq).map(([q, a]) => ({ question: q, answer: a.replace(/<[^>]+>/g, ""), source: abs("en", s) }))) }, null, 1));
}
console.log(`${OUT}/: ${slugs.length * 2} pages`);
