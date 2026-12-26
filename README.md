# mangalkalsarpdosh.com

Mangal Dosh and Kaal Sarp Dosh website for Pandit Omprakash Ji Bharadwaj, Mangalnath Temple, Ujjain.
Plain HTML, CSS and JavaScript, built by one Node script with no dependencies. Hindi is at `/`, English at `/en/`.

## Edit
- Pages: `content/hi/*.md` and `content/en/*.md`. A page needs both languages.
- Home page: `content/home.mjs`. Menus, phone, Instagram and the list of reels: `content/site.mjs`.
- In a page, `+ item` lists samagri, `> name | mantra | use` makes a mantra card, and `1.` lists become the vidhi timeline.
- Drawings: `art.mjs`. After changing them or the icon, run `node scripts/images.cjs` for the share images.
- The twelve Kaal Sarp types: `content/types.json`.
- Colours and layout: `assets/site.css`, in the Temple Line Art style of mangalpujari.com.

## Build
- `node build.mjs` writes `dist/`. `node build.mjs --preview` writes `preview/` with relative links.
- `node test/check.mjs` checks links, titles, structured data, that no price appears, and the kundli maths.

## Hosting
This branch of `jayesh212/mangalnath` holds only this site. Netlify builds it from here (`netlify.toml`) and serves
mangalkalsarpdosh.com. The same repository's `site` and `gh-pages` branches are mangalpujari.com on GitHub Pages: never
merge this branch into them or publish this site there.

## The kundli checker
`assets/dosh.js` does the maths with [astronomy-engine](https://github.com/cosinekitty/astronomy) (MIT): Lahiri ayanamsa,
mean Rahu, whole-sign houses. It agrees with Swiss Ephemeris to within 0.02 degrees. It runs in the visitor's browser and
sends nothing anywhere. Place data in `assets/cities.txt` is from [GeoNames](https://www.geonames.org/) (CC BY 4.0).

## Once a year
Run `npm i --no-save astronomy-engine && node scripts/dates.cjs 2028`, change the year in the `puja-dates.md` pages and wherever `grep -rn 2027 content` finds it, and push.

## House rules
- No prices on the site.
- Always the full name, Pandit Omprakash Ji Bharadwaj. Acharya Omprakash Vyas is someone else.
- Don't copy text from mangalpujari.com. Two sites with the same text compete with each other in search.
- Only publish reviews that devotees wrote themselves.
