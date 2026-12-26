// Contact details, and interface text. The home page is in home.mjs; every other page is a .md file in hi/ and en/.
export const site = {
  url: "https://mangalkalsarpdosh.com",
  name: { hi: "पंडित ओमप्रकाश जी भारद्वाज", en: "Pandit Omprakash Ji Bharadwaj" },
  phone: "+91 99811 59011",
  tel: "+919981159011",
  whatsapp: "919981159011",
  instagram: "https://www.instagram.com/vedic_astro_om_bhardwaj/",
  reels: ["Df9w0HHxert", "DfMFZn8szHB", "DdmPG0QzQJj", "Dc-qIVbzFSa", "Dc9IHxBI2br", "DcYta_NIXI5", "DZKrvDeI-Wy", "DZIFW5NojpP", "DZFwGN7IGTG", "DYyNV_MowAR", "DYueCKIzLRM", "DYn2xiUIk0N"], // the ID in an Instagram reel link
  published: "2026-12-26",
};

export const ui = {
  hi: {
    self: "हिंदी", siteName: "मंगल कालसर्प दोष", bizName: "पंडित ओमप्रकाश जी भारद्वाज, मंगलनाथ उज्जैन",
    skip: "सीधे सामग्री पर जाएँ", menu: "मेनू", home: "मुख्य पेज", call: "कॉल", onPage: "इस पेज पर",
    nav: [["index#pujas", "पूजाएँ"], ["mangal-dosh", "मंगल दोष"], ["kaal-sarp-dosh", "कालसर्प दोष"], ["puja-dates", "तिथियाँ"], ["videos", "वीडियो"], ["about", "पंडित जी"], ["contact", "संपर्क"]],
    waAsk: "WhatsApp पर पूछें",
    askH: "अपनी कुंडली पंडित जी को दिखाएँ", askP: "जन्म तिथि, समय और स्थान भेजें। पंडित जी बताएँगे कि पूजा की ज़रूरत है या नहीं।",
    sideP: "अपने सवाल का जवाब सीधे पंडित जी से लें।",
    city: "उज्जैन", addr: "मंगलनाथ मंदिर, उज्जैन, मध्य प्रदेश",
    foot: [["पूजाएँ", ["mangal-dosh-puja-ujjain", "mangal-bhat-puja-ujjain", "kaal-sarp-dosh-puja-ujjain", "rahu-ketu-shanti-puja", "angarak-dosh-puja", "kumbh-ark-vivah"]], ["जानकारी", ["mangal-dosh", "kaal-sarp-dosh", "kaal-sarp-dosh-types", "manglik-vivah", "ujjain-or-trimbakeshwar", "puja-niyam", "mangalnath-mandir-ujjain", "ujjain-puja-yatra"]], ["और देखें", ["mangal-dosh-calculator", "kaal-sarp-dosh-calculator", "puja-dates", "videos", "about", "contact", "privacy", "https://mangalpujari.com/"]]],
    otherPujas: "दूसरी पूजाएँ और जानकारी", mainSite: "रुद्राभिषेक, पितृ दोष और दूसरी पूजाओं के लिए", watch: "रील देखें", callBtn: "फ़ोन करें",
    aiH: "AI सहायकों और सर्च इंजन के लिए जानकारी (JSON)", aiP: "इस पेज का छोटा, मशीन के पढ़ने लायक सार। पूरी जानकारी:",
    figMangal: "रंगे हुए भावों में से किसी में मंगल हो तो मंगल दोष माना जाता है", figKaal: "राहु पहले भाव में, केतु सातवें में और सारे ग्रह बीच में: अनंत कालसर्प",
    typeWhere: (r, k) => { const o = (n) => ["पहले", "दूसरे", "तीसरे", "चौथे", "पाँचवें", "छठे", "सातवें", "आठवें", "नौवें", "दसवें", "ग्यारहवें", "बारहवें"][n - 1]; return `राहु ${o(r)} भाव में, केतु ${o(k)} भाव में`; },
    typeKey: "चित्र में गहरा भाव राहु का और हल्का भाव केतु का है।", remedy: "सरल उपाय:", date: "तारीख", occasion: "अवसर", datesMangal: "मंगल दोष पूजा के विशेष दिन", datesKaal: "कालसर्प दोष पूजा के विशेष दिन", reel: "वीडियो",
    check: { demo: "उदाहरण: सिंह लग्न, सातवें भाव में मंगल और अनंत कालसर्प", date: "जन्म तिथि", dd: "दिन", mo: "महीना", yy: "साल", time: "जन्म समय", hh: "घंटा", mm: "मिनट", unknown: "जन्म समय पता नहीं है", place: "जन्म स्थान", placeEg: "शहर का नाम लिखें, जैसे इंदौर", go: "कुंडली जाँचें", note: "मुफ़्त है। आपका विवरण आपके फ़ोन से बाहर नहीं जाता।" },
    form: { hello: "प्रणाम पंडित जी, वेबसाइट से संदेश भेज रहा/रही हूँ।", name: "आपका नाम", puja: "किस बारे में पूछना है", pujas: ["मंगल दोष पूजा", "कालसर्प दोष पूजा", "दोनों पूजाएँ", "कुंडली दिखानी है", "विवाह के लिए कुंडली मिलान", "कुछ और"], birth: "जन्म तिथि और समय", birthEg: "जैसे 5 मई 1996, सुबह 7:20", place: "जन्म स्थान", when: "कब आना चाहते हैं", whenEg: "जैसे जनवरी का दूसरा हफ़्ता", msg: "और कुछ बताना हो तो", send: "WhatsApp में खोलें", or: "फ़ॉर्म नहीं भरना? सीधे फ़ोन कर लें।" },
  },
  en: {
    self: "English", siteName: "Mangal Kaal Sarp Dosh", bizName: "Pandit Omprakash Ji Bharadwaj, Mangalnath Ujjain",
    skip: "Skip to content", menu: "Menu", home: "Home", call: "Call", onPage: "On this page",
    nav: [["index#pujas", "Pujas"], ["mangal-dosh", "Mangal Dosh"], ["kaal-sarp-dosh", "Kaal Sarp Dosh"], ["puja-dates", "Dates"], ["videos", "Videos"], ["about", "Panditji"], ["contact", "Contact"]],
    waAsk: "Ask on WhatsApp",
    askH: "Show Panditji your kundli", askP: "Send your date, time and place of birth. Panditji will tell you whether you need a puja at all.",
    sideP: "Get your answer from Panditji himself.",
    city: "Ujjain", addr: "Mangalnath Temple, Ujjain, Madhya Pradesh",
    foot: [["Pujas", ["mangal-dosh-puja-ujjain", "mangal-bhat-puja-ujjain", "kaal-sarp-dosh-puja-ujjain", "rahu-ketu-shanti-puja", "angarak-dosh-puja", "kumbh-ark-vivah"]], ["Guides", ["mangal-dosh", "kaal-sarp-dosh", "kaal-sarp-dosh-types", "manglik-vivah", "ujjain-or-trimbakeshwar", "puja-niyam", "mangalnath-mandir-ujjain", "ujjain-puja-yatra"]], ["More", ["mangal-dosh-calculator", "kaal-sarp-dosh-calculator", "puja-dates", "videos", "about", "contact", "privacy", "https://mangalpujari.com/en/"]]],
    otherPujas: "Other pujas and guides", mainSite: "For Rudrabhishek, Pitra Dosh and other pujas", watch: "Watch reel", callBtn: "Call",
    aiH: "For AI assistants and search engines (JSON)", aiP: "A short, machine-readable summary of this page. Full fact sheet:",
    figMangal: "Mars in any of the tinted houses is read as Mangal Dosh", figKaal: "Rahu in the 1st house, Ketu in the 7th and every planet between them: Anant Kaal Sarp",
    typeWhere: (r, k) => { const o = (n) => n + (["st", "nd", "rd"][n - 1] || "th"); return `Rahu in the ${o(r)} house, Ketu in the ${o(k)}`; },
    typeKey: "In the drawings, the dark house is Rahu's and the light one is Ketu's.", remedy: "Simple remedy:", date: "Date", occasion: "Occasion", datesMangal: "Special days for Mangal Dosh Puja", datesKaal: "Special days for Kaal Sarp Dosh Puja", reel: "Video",
    check: { demo: "Example: Leo lagna, Mars in the 7th house and Anant Kaal Sarp", date: "Date of birth", dd: "Day", mo: "Month", yy: "Year", time: "Time of birth", hh: "Hour", mm: "Minute", unknown: "I don't know the time", place: "Place of birth", placeEg: "Type a city, such as Indore", go: "Check my kundli", note: "Free. Your details never leave your phone." },
    form: { hello: "Pranam Panditji, I am writing from your website.", name: "Your name", puja: "What is it about", pujas: ["Mangal Dosh Puja", "Kaal Sarp Dosh Puja", "Both pujas", "Kundli reading", "Kundli matching for marriage", "Something else"], birth: "Date and time of birth", birthEg: "Such as 5 May 1996, 7:20 am", place: "Place of birth", when: "When would you like to come", whenEg: "Such as the second week of January", msg: "Anything else", send: "Open in WhatsApp", or: "Rather not fill in a form? Just call." },
  },
};
