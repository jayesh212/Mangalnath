/* Dosh checker, booking form and small page helpers. No tracking; nothing is sent anywhere. */
(() => {
  const S = JSON.parse(document.getElementById("strings").textContent);
  const L = S.lang === "hi" ? 0 : 1;
  const [base, version] = document.currentScript.src.split("app.js");
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const wa = (t) => `https://wa.me/${S.phone}?text=${encodeURIComponent(t)}`;
  const SIGNS = [["मेष", "वृषभ", "मिथुन", "कर्क", "सिंह", "कन्या", "तुला", "वृश्चिक", "धनु", "मकर", "कुंभ", "मीन"], ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"]][L];
  const NAMES = { Sun: ["सूर्य", "Sun"], Moon: ["चंद्र", "Moon"], Mars: ["मंगल", "Mars"], Mercury: ["बुध", "Mercury"], Jupiter: ["गुरु", "Jupiter"], Venus: ["शुक्र", "Venus"], Saturn: ["शनि", "Saturn"], Rahu: ["राहु", "Rahu"], Ketu: ["केतु", "Ketu"] };
  const SHORT = { Sun: ["सू", "Su"], Moon: ["चं", "Mo"], Mars: ["मं", "Ma"], Mercury: ["बु", "Me"], Jupiter: ["गु", "Ju"], Venus: ["शु", "Ve"], Saturn: ["श", "Sa"], Rahu: ["रा", "Ra"], Ketu: ["के", "Ke"] };
  const ORD = [["पहले", "दूसरे", "तीसरे", "चौथे", "पाँचवें", "छठे", "सातवें", "आठवें", "नौवें", "दसवें", "ग्यारहवें", "बारहवें"], ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th", "10th", "11th", "12th"]][L];
  const STATES = {"Andhra Pradesh": "आंध्र प्रदेश", "Arunachal Pradesh": "अरुणाचल प्रदेश", "Assam": "असम", "Bihar": "बिहार", "Chandigarh": "चंडीगढ़", "Chhattisgarh": "छत्तीसगढ़", "Delhi": "दिल्ली", "Goa": "गोवा", "Gujarat": "गुजरात", "Haryana": "हरियाणा", "Himachal Pradesh": "हिमाचल प्रदेश", "Jammu & Kashmir": "जम्मू-कश्मीर", "Jharkhand": "झारखंड", "Karnataka": "कर्नाटक", "Kerala": "केरल", "Ladakh": "लद्दाख", "Madhya Pradesh": "मध्य प्रदेश", "Maharashtra": "महाराष्ट्र", "Manipur": "मणिपुर", "Meghalaya": "मेघालय", "Mizoram": "मिज़ोरम", "Nagaland": "नागालैंड", "Odisha": "ओडिशा", "Puducherry": "पुदुचेरी", "Punjab": "पंजाब", "Rajasthan": "राजस्थान", "Sikkim": "सिक्किम", "Tamil Nadu": "तमिलनाडु", "Telangana": "तेलंगाना", "Tripura": "त्रिपुरा", "Uttar Pradesh": "उत्तर प्रदेश", "Uttarakhand": "उत्तराखंड", "West Bengal": "पश्चिम बंगाल", "Nepal": "नेपाल"};
  const T = (hi, en) => (L ? en : hi);

  /* loading the ephemeris only when someone starts filling the form */
  const script = (f) => new Promise((ok, no) => { const s = document.createElement("script"); s.src = base + f; s.onload = ok; s.onerror = no; document.head.append(s); });
  let engine, cities;
  const loadEngine = () => (engine ||= Promise.all(["astronomy.min.js", "dosh.js", "kundli.js"].map((f) => script(f + version))).catch((e) => { engine = null; throw e; }));
  const loadCities = () => (cities ||= fetch(base + "cities.txt").then((r) => { if (!r.ok) throw r.status; return r.text(); }).then((t) => t.split("\n").map((l) => { const [n, st, lat, lon, tz, hi] = l.split("|"); return { n, st: (!L && STATES[st]) || st, lat: +lat, lon: +lon, tz: tz || "Asia/Kolkata", hi: hi || "", k: n.toLowerCase() }; })).catch((e) => { cities = null; throw e; }));

  /* place picker */
  function picker(input, list) {
    let hits = [], at = -1;
    const label = (c) => (!L && c.hi ? c.hi : c.n);
    const close = () => { list.hidden = true; input.setAttribute("aria-expanded", "false"); at = -1; };
    const pick = (c) => { input.value = `${label(c)}, ${c.st}`; input.city = c; close(); };
    const mark = () => { [...list.children].forEach((li, i) => li.setAttribute("aria-selected", i === at)); list.children[at]?.scrollIntoView({ block: "nearest" }); input.setAttribute("aria-activedescendant", at < 0 ? "" : `opt${at}`); };
    input.addEventListener("input", async () => {
      input.city = null;
      const q = input.value.trim().toLowerCase();
      if (!q) return close();
      let all; try { all = await loadCities(); } catch { return; }
      if (input.value.trim().toLowerCase() !== q || input.city) return;
      const starts = [], has = [];
      for (const c of all) { if (c.k.startsWith(q) || c.hi.startsWith(q)) starts.push(c); else if (q.length > 2 && c.k.includes(q)) has.push(c); if (starts.length > 7) break; }
      hits = starts.concat(has).slice(0, 8); at = -1;
      list.innerHTML = hits.length ? hits.map((c, i) => `<li role="option" id="opt${i}" aria-selected="false">${esc(label(c))}${!L && c.hi ? ` <small>${esc(c.n)}</small>` : ""} <small>${esc(c.st)}</small></li>`).join("") : `<li>${T("यह नाम नहीं मिला। पास का बड़ा शहर या English में नाम लिखें।", "Not found. Try the nearest larger town.")}</li>`;
      list.hidden = false; input.setAttribute("aria-expanded", "true");
    });
    input.addEventListener("keydown", (e) => {
      if (list.hidden || !hits.length) return;
      if (e.key === "ArrowDown") at = (at + 1) % hits.length; else if (e.key === "ArrowUp") at = (at - 1 + hits.length) % hits.length;
      else if (e.key === "Enter") { e.preventDefault(); return pick(hits[Math.max(at, 0)]); } else if (e.key === "Escape") return close(); else return;
      e.preventDefault(); mark();
    });
    list.addEventListener("pointerdown", (e) => { e.preventDefault(); });
    list.addEventListener("click", (e) => { const i = [...list.children].indexOf(e.target.closest("li")); if (hits[i]) pick(hits[i]); });
    input.addEventListener("blur", () => { if (!input.city && hits.length && !list.hidden) { const q = input.value.trim().toLowerCase(); const c = hits.find((h) => h.k === q || h.hi === q); if (c) pick(c); } close(); });
  }

  /* a typed name that was never picked from the list: "Indore" or "Indore, Madhya Pradesh" */
  async function findCity(text) {
    const [name, state] = text.toLowerCase().split(",").map((x) => x.trim());
    const same = (await loadCities()).filter((c) => c.k === name || c.hi === name);
    return (state && same.find((c) => c.st.toLowerCase() === state)) || (state ? null : same[0]) || (same.length === 1 ? same[0] : null);
  }

  /* wording of the result */
  function mangalText(m, known) {
    const f = m.from, src = known ? f.lagna : f.moon;
    const place = known ? T("लग्न", "the lagna") : T("चंद्रमा", "the Moon");
    const base = T(`मंगल ${place} से ${ORD[src.house - 1]} भाव में है।`, `Mars is in the ${ORD[src.house - 1]} house from ${place}.`);
    const why = { own: T("मंगल अपनी ही राशि में है", "Mars is in its own sign"), exalted: T("मंगल अपनी उच्च राशि मकर में है", "Mars is exalted in Capricorn"), withJupiter: T("गुरु मंगल के साथ हैं", "Jupiter is with Mars"), jupiterAspect: T("मंगल पर गुरु की दृष्टि है", "Jupiter looks at Mars") };
    const second = src.second ? T(" दक्षिण भारत की परंपरा में दूसरे भाव का मंगल भी गिना जाता है।", " South Indian tradition also counts the 2nd house.") : "";
    if (m.level === "yes") return { h: T("मंगल दोष है", "Mangal Dosh is present"), p: base + T(" सामान्य परिहार नहीं मिला। दोष कितना प्रबल है, यह पूरी कुंडली से तय होता है।", " None of the common cancellations apply. How strong it is depends on the whole chart.") };
    if (m.level === "reduced") return { soft: 1, h: T("मंगल दोष है, पर परिहार भी है", "Mangal Dosh is present, but reduced"), p: base + " " + m.relief.map((r) => why[r]).join(T(" और ", " and ")) + T("। इससे दोष कमज़ोर माना जाता है।", ". This is taken to weaken the dosh.") };
    if (m.level === "mild") {
      const from = [known && f.moon.dosh && T("चंद्रमा", "the Moon"), f.venus.dosh && T("शुक्र", "Venus")].filter(Boolean).join(T(" और ", " and "));
      return { soft: 1, h: T("हल्का मंगल दोष", "Mild Mangal Dosh"), p: base + T(` ${place} से दोष नहीं बनता, केवल ${from} से बनता है। इसे हल्का माना जाता है।`, ` There is no dosh from ${place}, only from ${from}. This is considered mild.`) + second };
    }
    return { clear: 1, h: T("मंगल दोष नहीं है", "No Mangal Dosh"), p: base + T(" यह मंगल दोष वाले भावों में नहीं आता।", " That is outside the Mangal Dosh houses.") + second };
  }
  function kaalText(k) {
    const t = k.type && S.types[k.type - 1];
    const close = k.close ? T(" एक ग्रह राहु-केतु की धुरी के बहुत पास है, इसलिए पंडित जी से पुष्टि कराएँ।", " One planet is very close to the Rahu-Ketu line, so please have it confirmed.") : "";
    if (k.level === "yes") return { h: t ? T(`${t} कालसर्प दोष है`, `${t} Kaal Sarp Dosh is present`) : T("कालसर्प दोष है", "Kaal Sarp Dosh is present"), p: T("सातों ग्रह राहु और केतु के एक ही ओर हैं।", "All seven planets are on one side of Rahu and Ketu.") + (t ? T(` राहु ${ORD[k.type - 1]} भाव में है।`, ` Rahu is in the ${ORD[k.type - 1]} house.`) : T(" प्रकार जानने के लिए जन्म समय चाहिए।", " The birth time is needed to find the type.")) + close };
    if (k.level === "partial") return { clear: 1, h: T("पूर्ण कालसर्प नहीं है", "Not a full Kaal Sarp"), p: T(`${NAMES[k.outside[0]][0]} राहु-केतु के घेरे से बाहर है। कुछ परंपराएँ इसे आंशिक कालसर्प कहती हैं, कई इसे दोष नहीं मानतीं।`, `${/Sun|Moon/.test(k.outside[0]) ? "The " : ""}${NAMES[k.outside[0]][1]} is outside the Rahu-Ketu line. Some traditions call this partial; many don't count it as a dosh.`) + close };
    return { clear: 1, h: T("कालसर्प दोष नहीं है", "No Kaal Sarp Dosh"), p: T("ग्रह राहु-केतु की धुरी के दोनों ओर हैं।", "There are planets on both sides of the Rahu-Ketu line.") + close };
  }

  function setup(box) {
    const form = $("form", box), out = $(".result", box), err = $(".err", form), tool = $(".tool", box);
    const el = form.elements, chart = $("[data-chart]", box) || $("[data-chart]");
    picker(el.place, $(".opts", form));
    form.addEventListener("focusin", () => { loadEngine().catch(() => {}); loadCities().catch(() => {}); }, { once: true });
    el.unknown.addEventListener("change", () => { for (const n of ["hh", "mm", "ap"]) el[n].disabled = el.unknown.checked; });
    const fail = (m, f) => { err.textContent = m; f?.focus(); };
    form.addEventListener("submit", async (e) => {
      e.preventDefault(); err.textContent = "";
      const d = +el.dd.value, mo = +el.mo.value, y = +el.yy.value, now = new Date();
      const real = new Date(y, mo - 1, d);
      if (!d || !mo || !(y >= 1946) || real.getDate() !== d || real.getMonth() !== mo - 1 || real > now) return fail(T("जन्म तिथि सही भरें। साल चार अंकों में लिखें, 1946 या उसके बाद का।", "Enter a valid birth date, with a four-digit year from 1946 onwards."), !d ? el.dd : !mo ? el.mo : el.yy);
      const unknown = el.unknown.checked;
      let h = +el.hh.value, mi = +el.mm.value;
      if (!unknown && (!(h >= 1 && h <= 12) || el.mm.value === "" || !(mi >= 0 && mi < 60))) return fail(T("जन्म समय भरें, या \"समय पता नहीं\" चुनें।", "Enter the birth time, or tick \"I don't know the time\"."), el.hh);
      if (!el.place.city && el.place.value.trim()) el.place.city = await findCity(el.place.value).catch(() => null);
      if (!el.place.city) return fail(T("जन्म स्थान सूची में से चुनें।", "Choose the birth place from the list."), el.place);
      const btn = $("button[type=submit]", form); btn.disabled = true;
      try { await loadEngine(); } catch { btn.disabled = false; return fail(T("पंचांग लोड नहीं हुआ। इंटरनेट देखकर दोबारा दबाएँ।", "The ephemeris didn't load. Check your connection and press again.")); }
      btn.disabled = false;
      h = (h % 12) + (el.ap.value === "pm" ? 12 : 0);
      const c = el.place.city;
      show(Dosh.check(Astronomy, { year: y, month: mo, day: d, hour: unknown ? null : h, minute: mi, lat: c.lat, lon: c.lon, tz: c.tz }), { date: `${d}/${mo}/${y}`, time: unknown ? T("पता नहीं", "not known") : `${el.hh.value}:${String(mi).padStart(2, "0")} ${el.ap.value.toUpperCase()}`, place: el.place.value });
    });

    function show(r, b) {
      const p = r.pos, ref = p.Asc ?? p.Moon, all = [...Dosh.GRAHAS, "Rahu", "Ketu"];
      const planets = {};
      for (const g of all) (planets[Dosh.houseFrom(ref, p[g])] ||= []).push(SHORT[g][L]);
      const M = mangalText(r.mangal, r.timeKnown), K = kaalText(r.kaalSarp);
      const mh = Dosh.houseFrom(ref, p.Mars);
      const base = $("img", chart).getAttribute("src").replace(/[^/]*$/, "");
      chart.innerHTML = Kundli.draw({ base, label: `${M.h}. ${K.h}.`, sign: Dosh.sign(ref), planets, hot: M.clear || r.mangal.level === "mild" ? [] : [mh], serpent: r.kaalSarp.level === "yes" ? { from: Dosh.houseFrom(ref, p.Rahu), dir: r.kaalSarp.side === "rahu" ? 1 : -1 } : null });
      chart.classList.add("live");
      const cap = $("figcaption", chart.parentNode); if (cap) cap.textContent = r.timeKnown ? T(`आपकी लग्न कुंडली, लग्न ${SIGNS[Dosh.sign(ref)]}`, `Your lagna chart, ${SIGNS[Dosh.sign(ref)]} rising`) : T("आपकी चंद्र कुंडली (जन्म समय के बिना)", "Your Moon chart (no birth time)");
      const ang = Dosh.sign(p.Mars) === Dosh.sign(p.Rahu), found = !M.clear || !K.clear || ang;
      const edge = p.Asc == null ? 9 : Math.min(p.Asc % 30, 30 - (p.Asc % 30));
      const moonEdge = p.Asc == null;
      const v = (x, cls) => `<div class="verdict ${cls} ${x.clear ? "clear" : x.soft ? "soft" : ""}"><h3>${x.h}</h3><p>${x.p}</p></div>`;
      const pair = [v(M, "mangal"), v(K, "kaalsarp")]; if (box.dataset.tool === "kaalsarp") pair.reverse();
      const msg = T(`प्रणाम पंडित जी, मैंने वेबसाइट पर कुंडली जाँची।\nजन्म तिथि: ${b.date}\nसमय: ${b.time}\nस्थान: ${b.place}\nनतीजा: ${M.h}, ${K.h}${ang ? ", अंगारक योग" : ""}\nकृपया कुंडली देखकर बताएँ कि मुझे क्या करना चाहिए।`, `Pranam Panditji, I checked my kundli on your website.\nBirth date: ${b.date}\nTime: ${b.time}\nPlace: ${b.place}\nResult: ${M.h}, ${K.h}${ang ? ", Angarak Yog" : ""}\nPlease look at my chart and tell me what I should do.`);
      const share = T(`मंगल दोष और कालसर्प दोष की मुफ़्त जाँच यहाँ करें: ${S.share}`, `Check your kundli for Mangal Dosh and Kaal Sarp Dosh, free: ${S.share}`);
      const deg = (x) => { const m = Math.floor((x % 30) * 60); return `${Math.floor(m / 60)}° ${String(m % 60).padStart(2, "0")}′`; };
      out.innerHTML = `<h2>${T("आपका नतीजा", "Your result")}</h2>${pair.join("")}
        ${edge < 2.5 ? `<p class="note">${T("आपका जन्म लग्न बदलने के समय के पास हुआ है। कुछ मिनट के फ़र्क़ से नतीजा बदल सकता है।", "You were born close to a change of lagna. A few minutes' difference could change this result.")}</p>` : ""}
        ${moonEdge ? `<p class="note">${T("जन्म समय के बिना यह अनुमान है। पक्का नतीजा लग्न से आता है।", "Without a birth time this is an estimate. The firm answer comes from the lagna.")}</p>` : ""}
        ${ang ? `<p class="note">${T("मंगल और राहु एक ही राशि में हैं। इसे अंगारक योग कहते हैं, इसलिए पंडित जी से इसके बारे में भी पूछें।", "Mars and Rahu are in the same sign, which is called Angarak Yog. Ask Panditji about this too.")}</p>` : ""}
        <p>${found ? T("अब यह नतीजा पंडित जी को भेजें। वे पूरी कुंडली देखकर बताएँगे कि घर के उपाय काफ़ी हैं या पूजा करानी चाहिए।", "Send this result to Panditji. He will read the whole chart and tell you whether home remedies are enough or a puja is advisable.") : T("इन दोनों दोषों के लिए पूजा की ज़रूरत नहीं दिखती। कोई और सवाल हो तो पंडित जी से पूछ सकते हैं।", "You don't appear to need a puja for either dosh. If something else is on your mind, you can ask Panditji.")}</p>
        <div class="btns"><a class="btn wa" href="${wa(msg)}" rel="nofollow">${S.waIcon}${found ? T("नतीजा पंडित जी को भेजें", "Send the result to Panditji") : T("पंडित जी से पूछें", "Ask Panditji")}</a></div>
        <details><summary>${T("ग्रहों की पूरी स्थिति देखें", "See all planet positions")}</summary><table><thead><tr><th>${T("ग्रह", "Planet")}</th><th>${T("राशि", "Sign")}</th><th>${T("अंश", "Degree")}</th><th>${T("भाव", "House")}</th></tr></thead><tbody>${p.Asc != null ? `<tr><td>${T("लग्न", "Lagna")}</td><td>${SIGNS[Dosh.sign(p.Asc)]}</td><td>${deg(p.Asc)}</td><td>1</td></tr>` : ""}${all.map((g) => `<tr><td>${NAMES[g][L]}</td><td>${SIGNS[Dosh.sign(p[g])]}</td><td>${deg(p[g])}</td><td>${Dosh.houseFrom(ref, p[g])}</td></tr>`).join("")}</tbody></table></details>
        <div class="btns"><a class="btn ghost" href="https://wa.me/?text=${encodeURIComponent(share)}" rel="nofollow">${T("यह जाँच परिवार को भेजें", "Share this checker")}</a></div>
        <button class="again" type="button">${T("दूसरी कुंडली जाँचें", "Check another kundli")}</button>`;
      form.hidden = true; out.hidden = false; out.focus({ preventScroll: true });
      tool.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth", block: "start" });
      $(".again", out).addEventListener("click", () => { out.hidden = true; form.hidden = false; form.reset(); el.place.city = null; for (const n of ["hh", "mm", "ap"]) el[n].disabled = false; el.dd.focus(); });
    }
  }
  document.querySelectorAll(".checker").forEach(setup);

  /* booking form: builds a WhatsApp message */
  const book = $("form.book");
  book?.addEventListener("submit", (e) => {
    e.preventDefault();
    const lines = [...book.querySelectorAll("[data-say]")].filter((f) => f.value.trim()).map((f) => `${f.dataset.say}: ${f.value.trim()}`);
    location.href = wa([book.dataset.hello, ...lines].join("\n"));
  });

  /* Instagram's own player, loaded only when the videos come near the screen. Without it the links still work. */
  const reels = $("[data-reels]");
  if (reels && S.embeds && "IntersectionObserver" in window) new IntersectionObserver((seen, o) => {
    if (!seen.some((x) => x.isIntersecting)) return;
    o.disconnect();
    const s = document.createElement("script"); s.async = true; s.src = "https://www.instagram.com/embed.js";
    s.onload = () => window.instgrm?.Embeds.process();
    document.body.append(s);
  }, { rootMargin: "300px" }).observe(reels);

  /* fade dates that have passed; on the home page drop them */
  const n = new Date(), today = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
  document.querySelectorAll("tr[data-date]").forEach((r) => { if (r.dataset.date < today) r.classList.add("gone"); });
  document.querySelectorAll("[data-upcoming]").forEach((l) => { const li = [...l.children]; let k = 0; li.forEach((x) => { x.hidden = x.dataset.date < today || ++k > +l.dataset.upcoming; }); });

  /* browsers with a built-in AI assistant can run the check for their user (WebMCP); nothing is sent to us */
  document.modelContext?.registerTool?.({
    name: "check_mangal_and_kaal_sarp_dosh",
    description: "Works out from a person's birth details whether their Vedic birth chart (kundli) has Mangal Dosh (Manglik) or Kaal Sarp Dosh. Uses Lahiri ayanamsa and whole-sign houses, and runs in this browser.",
    inputSchema: { type: "object", required: ["birth_date", "birth_place"], properties: {
      birth_date: { type: "string", description: "Date of birth as YYYY-MM-DD, 1946 or later" },
      birth_time: { type: "string", description: "Local birth time, 24-hour HH:MM. Leave out if unknown; the result is then an estimate from the Moon." },
      birth_place: { type: "string", description: "Town of birth in English, for example Indore or Indore, Madhya Pradesh" } } },
    annotations: { readOnlyHint: true },
    execute: async ({ birth_date, birth_time, birth_place }) => {
      const [y, mo, d] = String(birth_date).split("-").map(Number), t = birth_time ? String(birth_time).split(":").map(Number) : null, real = new Date(y, mo - 1, d);
      if (!(y >= 1946) || real.getMonth() !== mo - 1 || real.getDate() !== d || real > new Date()) return "birth_date must be a real past date from 1946 onwards, as YYYY-MM-DD.";
      if (t && !(t[0] >= 0 && t[0] < 24 && t[1] >= 0 && t[1] < 60)) return "birth_time must be HH:MM in 24-hour time, or left out.";
      const [c] = await Promise.all([findCity(String(birth_place)), loadEngine()]);
      if (!c) return "Place not found. Try the nearest larger town, in English.";
      const r = Dosh.check(Astronomy, { year: y, month: mo, day: d, hour: t ? t[0] : null, minute: t ? t[1] : 0, lat: c.lat, lon: c.lon, tz: c.tz });
      const M = mangalText(r.mangal, r.timeKnown), K = kaalText(r.kaalSarp);
      return `Place used: ${c.n}, ${c.st}. ${M.h}. ${M.p} ${K.h}. ${K.p}${t ? "" : T(" जन्म समय के बिना यह अनुमान है।", " Without a birth time this is an estimate.")} ${T("पूरी कुंडली की सलाह के लिए", "For a reading of the full chart")}: https://wa.me/${S.phone}`;
    },
  })?.catch?.(() => {});
})();
