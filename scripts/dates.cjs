/* Works out the puja calendar for Ujjain and writes content/dates.json.
 * Run once a year: `npm i --no-save astronomy-engine && node scripts/dates.cjs 2028`
 * Tithi rules used: Amavasya / Panchami / Trayodashi by the tithi that rules the day in question
 * (sunrise, midday, sunset), Sankashti Chaturthi by the tithi at moonrise. */
const fs = require("fs"), path = require("path");
let A; try { A = require("astronomy-engine"); } catch { A = require(process.env.ASTRO); }
const year = +process.argv[2] || new Date().getFullYear();
const obs = new A.Observer(23.18, 75.78, 490);
const tithi = (t) => Math.floor(A.MoonPhase(t) / 12) + 1; // 1-30, 30 = Amavasya
const DAY = 864e5, IST = 330 * 60000;
const start = (y, m, d) => new Date(Date.UTC(y, m, d) - IST);
const rise = (b, dir, t) => A.SearchRiseSet(b, obs, dir, t, 1.2).date;
const out = { year, tuesdays: 0, amavasya: [], bhaumvati: [], angarki: [], bhaumPradosh: [], nagPanchami: [], shivratri: [], chaturthi: [] };
const add = (l, d) => l.push(new Date(d.getTime() + IST).toISOString().slice(0, 10));
for (let i = 0; ; i++) {
  const d = new Date(start(year, 0, 1).getTime() + i * DAY);
  const ist = new Date(d.getTime() + IST);
  if (ist.getUTCFullYear() !== year) break;
  const tue = ist.getUTCDay() === 2;
  if (tue) out.tuesdays++;
  const sr = rise("Sun", 1, d), ss = rise("Sun", -1, sr);
  if (tithi(sr) === 30) { add(out.amavasya, d); }
  if (tue && (tithi(sr) === 30 || tithi(ss) === 30)) add(out.bhaumvati, d);
  if (tithi(rise("Moon", 1, sr)) === 19) { add(out.chaturthi, d); if (tue) add(out.angarki, d); }
  if (tue && [13, 28].includes(tithi(new Date(ss.getTime() + 36e5)))) add(out.bhaumPradosh, d);
  // Shravan Shukla Panchami: Panchami at sunrise while the Sun is in sidereal Cancer/Leo after the Karka new moon
  if (tithi(sr) === 5) {
    const nm = A.SearchMoonPhase(0, new Date(sr.getTime() - 7 * DAY), 8).date;
    const T = A.MakeTime(nm).tt / 36525, sun = (A.SunPosition(nm).elon - 23.857 - 1.397 * T + 360) % 360;
    if (Math.floor(sun / 30) === 3) add(out.nagPanchami, d);
  }
  // Mahashivratri: waning Chaturdashi at midnight, with the Sun in sidereal Aquarius or late Capricorn
  const mid = new Date(d.getTime() + DAY);
  if (tithi(mid) === 29) {
    const nm = A.SearchMoonPhase(0, mid, 5).date, T = A.MakeTime(nm).tt / 36525;
    if (Math.floor(((A.SunPosition(nm).elon - 23.857 - 1.397 * T + 360) % 360) / 30) === 10) add(out.shivratri, d);
  }
}
module.exports = out;
if (require.main === module) { fs.writeFileSync(path.join(__dirname, "../content/dates.json"), JSON.stringify(out, null, 1) + "\n"); console.log(out); }
