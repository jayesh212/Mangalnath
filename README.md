# mangalkalsarpdosh.com

Mangal Dosh and Kaal Sarp Dosh website for Pandit Om Bharadwaj, Mangalnath Temple, Ujjain.
Plain HTML, CSS and JavaScript, built by one Node script with no dependencies. Hindi is at `/`, English at `/en/`.

## Edit
- Pages: `content/hi/*.md` and `content/en/*.md`. A page needs both languages.
- Home page: `content/home.mjs`. Menus, phone, Instagram and the list of reels: `content/site.mjs`.
- In a page, `+ item` lists samagri, `> name | mantra | use` makes a mantra card, and `1.` lists become the vidhi timeline.
- Photos: `photos.mjs` lists each photo, its Pexels number and its crop. Originals are in `photos/`. `node scripts/photos.cjs`
  frames them into `assets/photos/`; then run `node scripts/images.cjs` for the share images. Use only photos whose licence
  allows business use, or Pandit Ji's own. `bhat-river`, `bhat` (spare) and `mandir` were supplied by Jay. `scenes.mjs` has the
  frames and the one drawing still used (the round kundli icon). `art.mjs` has the small line icons.
- The twelve Kaal Sarp types: `content/types.json`.
- Colours and layout: `assets/site.css`, in the maroon and white style of mangalpujari.com.

## Build
- `node build.mjs` writes `dist/`. `node build.mjs --preview` writes `preview/` with relative links.
- `node test/check.mjs` checks links, titles, structured data, that no price appears, and the kundli maths.

## Search engines and AI assistants
- `machine.mjs` writes a Markdown copy of every page (`/mangal-dosh.md`), `llms.txt`, `llms-full.txt` and `llms-full-hi.txt`. `build.mjs`
  writes `ai.json`, the sitemap with pictures and the structured data. All of it comes from the content files, so edit only those.
- `content/updated.json` holds the day each page's text last changed. The build keeps it; commit it with your edit.
- Each page has its own share picture in `assets/og/`. After changing a heading or main picture run `node scripts/images.cjs`.
- `assets/app.js` also offers the kundli check as a WebMCP tool, for browsers with a built-in assistant.

## Hosting
GitHub Pages in `jayesh212/mangalnath`. Pushing to `claude/project-thread-kxta73` builds and checks the site, then publishes
the result to the `mangalkalsarpdosh` branch. Never edit that branch by hand, each publish replaces it.
Settings > Pages must have branch `mangalkalsarpdosh`, folder `/ (root)`, and custom domain `mangalkalsarpdosh.com`.

A repository can serve only one domain, so this takes mangalpujari.com offline. Its source (`site`) and built copy (`gh-pages`)
stay untouched. To bring it back, set the Pages branch to `gh-pages` and the custom domain to `mangalpujari.com`.

## The kundli checker
`assets/kundli.js` lays the planets, as gemstones, over pictures painted by `node scripts/kundli.cjs`: the framed paper and the
cobra for each house of Rahu. Run that script again only to change how they look.

`assets/dosh.js` does the maths with [astronomy-engine](https://github.com/cosinekitty/astronomy) (MIT): Lahiri ayanamsa,
mean Rahu, whole-sign houses. It agrees with Swiss Ephemeris to within 0.02 degrees. It runs in the visitor's browser and
sends nothing anywhere. Place data in `assets/cities.txt` is from [GeoNames](https://www.geonames.org/) (CC BY 4.0).

## Once a year
Run `npm i --no-save astronomy-engine && node scripts/dates.cjs 2028`, change the year in the `puja-dates.md` pages and wherever `grep -rn 2027 content` finds it, and push.

## House rules
- No prices on the site.
- The name is Pandit Om Bharadwaj, पंडित ओम भारद्वाज. WhatsApp goes to `phone`; `phone2` is for calls only.
- Don't copy text from mangalpujari.com. Two sites with the same text compete with each other in search.
- Only publish reviews that devotees wrote themselves.
