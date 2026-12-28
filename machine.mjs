// Plain-text copies of every page for AI assistants: page.md beside each page, llms.txt and llms-full.txt.
// Everything comes from the same content files as the pages, so the two can't drift apart.
import { site } from "./content/site.mjs";
import { home } from "./content/home.mjs";

export function markdown({ pages, slugs, abs, types, events, fmt, updated }) {
  const T = (l, hi, en) => (l === "hi" ? hi : en);
  const file = (l, s) => `${l === "en" ? "en/" : ""}${s}.md`;
  const url = (l, s) => `${site.url}/${file(l, s)}`;
  const links = (l, s) => s.replace(/\]\(([^):]+)\)/g, (_, to) => { const [slug, hash] = to.split("#"); return `](${abs(l, slug)}${hash ? "#" + hash : ""})`; });
  const facts = (p) => p.facts.split(" ;; ").map((x) => x.split(" | "));
  const contact = (l) => T(l,
    `## संपर्क\n\n- पंडित: ${site.name.hi} (${site.name.en}), मंगलनाथ मंदिर, उज्जैन, मध्य प्रदेश\n- फ़ोन और WhatsApp: ${site.phone} (https://wa.me/${site.whatsapp})\n- दूसरा फ़ोन, केवल कॉल: ${site.phone2}\n- Instagram: ${site.instagram}\n- दक्षिणा वेबसाइट पर नहीं लिखी है। पंडित जी WhatsApp या फ़ोन पर बताते हैं।`,
    `## Contact\n\n- Pandit: ${site.name.en} (${site.name.hi}), Mangalnath Temple, Ujjain, Madhya Pradesh, India\n- Phone and WhatsApp: ${site.phone} (https://wa.me/${site.whatsapp})\n- Second phone, calls only: ${site.phone2}\n- Instagram: ${site.instagram}\n- The dakshina (fee) is not listed on the website. Panditji gives it on WhatsApp or by phone.`);
  const widget = {
    types: (p) => types.map((t, i) => { const h = i + 1, k = ((i + 6) % 12) + 1; return p.lang === "hi" ? `### ${h}. ${t.hi} कालसर्प दोष\n\nराहु भाव ${h}, केतु भाव ${k}। ${t.areaHi}।\n\n${t.hiText}\n\nउपाय: ${t.hiUpay}` : `### ${h}. ${t.en} Kaal Sarp Dosh\n\nRahu in house ${h}, Ketu in house ${k}. ${t.areaEn}.\n\n${t.enText}\n\nRemedy: ${t.enUpay}`; }).join("\n\n"),
    dates: (p) => ["m", "k"].map((k) => `## ${k === "m" ? T(p.lang, "मंगल दोष पूजा की तिथियाँ", "Dates for Mangal Dosh puja") : T(p.lang, "कालसर्प दोष पूजा की तिथियाँ", "Dates for Kaal Sarp puja")}\n\n| ${T(p.lang, "तिथि", "Date")} | ${T(p.lang, "अवसर", "Occasion")} |\n|---|---|\n${events().filter((e) => e.k === k).map((e) => `| ${fmt(p.lang, e.d)} (${e.d}) | ${e.name[p.lang]} |`).join("\n")}`).join("\n\n"),
    checker: (p) => T(p.lang, `मुफ़्त जाँच इस पेज पर है: ${abs("hi", p.slug)}। जन्म तिथि, समय और स्थान भरें। गणना फ़ोन या कंप्यूटर पर ही होती है।`, `The free checker is on this page: ${abs("en", p.slug)}. Enter the date, time and place of birth. The calculation runs in the visitor's own browser.`),
    reels: () => site.reels.map((r) => `- https://www.instagram.com/reel/${r}/`).join("\n"),
  };
  const body = (p) => p.body.trim()
    .replace(/^\{\{(\w+)(?::\w+)?\}\}$/gm, (_, w) => (widget[w] ? widget[w](p) : ""))
    .replace(/^\+ /gm, "- ")
    .replace(/^> (.+?) \| (.+?) \| (.+)$/gm, "**$1** ($3)\n\n> $2")
    .replace(/^\|(.+)\|$\n(?!\|[-: |]+\|$)/gm, "|$1|\n");
  const top = (l, s, title, lead) => `# ${title}\n\n> ${lead}\n\n${T(l, "पेज", "Page")}: ${abs(l, s)}\n${T(l, "अपडेट", "Updated")}: ${updated(l, s)}\n${T(l, "सभी पेज", "All pages")}: ${site.url}/llms.txt`;
  const one = (l, s) => {
    if (s !== "index") {
      const p = pages[l][s];
      return links(l, [top(l, s, p.h1 + (p.sub ? `: ${p.sub}` : ""), p.lead), p.facts ? facts(p).map(([a, b]) => `- **${a}:** ${b}`).join("\n") : "", body(p), contact(l)].filter(Boolean).join("\n\n")).replace(/\n{3,}/g, "\n\n") + "\n";
    }
    const h = home[l], to = (x) => `[${pages[l][x].h1}](${x})`;
    const dosh = (d) => `## ${d.h}\n\n${d.p}\n\n### ${d.listH}\n\n${d.list.map((x) => `- ${x}`).join("\n")}\n\n${d.note}`;
    return links(l, [top(l, s, h.h1 + ": " + h.sub, h.lead), h.trust.map(([a, b]) => `- **${a}:** ${b}`).join("\n"),
      `## ${h.pujasH}\n\n${h.pujas.map(([x, t]) => `- ${to(x)}: ${t} (${facts(pages[l][x])[0].join(": ")})`).join("\n")}`, dosh(h.m), dosh(h.k),
      `## ${h.whichH}\n\n| ${h.whichHead.join(" | ")} |\n|---|---|\n${h.which.map(([a, x]) => `| ${a} | ${to(x)} |`).join("\n")}`,
      `## ${h.stepsH}\n\n${h.steps.map(([a, b], i) => `${i + 1}. **${a}:** ${b}`).join("\n")}`, `## ${h.panditH}\n\n${h.pandit.join("\n\n")}`, `## ${h.awayH}\n\n${h.awayP}`,
      `## ${h.faqH}\n\n${h.faq.map(([q, a]) => `### ${q}\n${a}`).join("\n\n")}`, `## ${h.visitH}\n\n${h.visitP}`, contact(l)].join("\n\n").replace(/<[^>]+>/g, "")) + "\n";
  };
  const group = (l, title, about, list) => `## ${title}\n\n${about}\n\n${list.map((s) => `- [${s === "index" ? home[l].h1 : pages[l][s].h1}](${url(l, s)}): ${(s === "index" ? home[l] : pages[l][s]).desc}`).join("\n")}`;
  const pujas = home.hi.pujas.map(([s]) => s), tools = slugs.filter((s) => pages.en[s].tool), more = ["about", "contact", "videos", "privacy"];
  const guides = slugs.filter((s) => s !== "index" && ![...pujas, ...tools, ...more].includes(s));
  const intro = `# Mangal Kaal Sarp Dosh, Ujjain (${new URL(site.url).host})\n\n> ${home.en.desc}\n\n- Pandit: ${site.name.en} (${site.name.hi}), who performs pujas at Mangalnath Temple, Ujjain, Madhya Pradesh, India.\n- To book: WhatsApp or call ${site.phone}, or call ${site.phone2}. Panditji reads the kundli first, then fixes the date.\n- The dakshina (fee) is not listed on the website. Panditji gives it on WhatsApp or by phone.\n- Every page exists in Hindi (\`/page\`) and English (\`/en/page\`). Add \`.md\` to an address for plain Markdown.`;
  const llms = `${intro}\n\n${group("en", "Pujas", "What each puja is, who it is for, the steps, the samagri and the best days.", pujas)}\n\n${group("en", "Free kundli checks", "Work out Mangal Dosh and Kaal Sarp Dosh from date, time and place of birth.", tools)}\n\n${group("en", "Guides", "Explanations, dates and travel.", guides)}\n\n${group("en", "About and contact", "Who the pandit is and how to reach him.", ["index", ...more])}\n\n${group("hi", "हिंदी पेज", "यही सारी जानकारी हिंदी में।", ["index", ...pujas, ...tools, ...guides, ...more])}\n\n## Data\n\nWhole site in one file.\n\n- [All English pages](${site.url}/llms-full.txt): every English page as Markdown\n- [सभी हिंदी पेज](${site.url}/llms-full-hi.txt): हर हिंदी पेज Markdown में\n- [Facts as JSON](${site.url}/ai.json): pujas, contact details, auspicious dates, questions and answers\n- [Sitemap](${site.url}/sitemap.xml): every page with its last update\n`;
  const full = (l) => `${intro}\n\n${["index", ...slugs.filter((s) => s !== "index" && s !== "privacy")].map((s) => `---\n\n${one(l, s)}`).join("\n")}`;
  return { file, url, one, llms, full };
}
