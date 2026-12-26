/* Kundli maths for the dosh checker. Runs in the browser and in Node.
 * Needs astronomy-engine as `A` (global `Astronomy` in the browser).
 * Sidereal zodiac, Lahiri (Chitrapaksha) ayanamsa, mean Rahu, whole-sign houses. */
(function (root) {
  const D = Math.PI / 180;
  const norm = (x) => ((x % 360) + 360) % 360;
  const GRAHAS = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"];
  const MANGAL_HOUSES = [1, 4, 7, 8, 12];

  // Offset of a time zone from UTC in minutes, at a given local wall-clock time.
  function utcFromLocal(y, m, d, hh, mm, tz) {
    const wall = Date.UTC(y, m - 1, d, hh, mm);
    if (!tz || tz === "Asia/Kolkata") return new Date(wall - 330 * 60000);
    const f = new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric" });
    const offset = (t) => {
      const p = Object.fromEntries(f.formatToParts(new Date(t)).map((x) => [x.type, +x.value]));
      return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - t;
    };
    let t = wall - offset(wall);
    t = wall - offset(t);
    return new Date(t);
  }

  function chart(A, date, lat, lon) {
    const time = A.MakeTime(date);
    const T = time.tt / 36525;
    const ayanamsa = 23.85709 + 1.396971 * T + 0.000308 * T * T;
    const sid = (x) => norm(x - ayanamsa);
    const pos = {};
    for (const g of GRAHAS) pos[g] = sid(A.Ecliptic(A.GeoVector(g, time, true)).elon);
    pos.Rahu = sid(125.0445479 - 1934.1362891 * T + 0.0020754 * T * T);
    pos.Ketu = norm(pos.Rahu + 180);
    if (lat != null) {
      const ramc = norm(A.SiderealTime(time) * 15 + lon) * D;
      const e = (23.4392911 - 0.0130042 * T) * D;
      pos.Asc = sid(Math.atan2(Math.cos(ramc), -(Math.sin(ramc) * Math.cos(e) + Math.tan(lat * D) * Math.sin(e))) / D);
    }
    return pos;
  }

  const sign = (x) => Math.floor(x / 30);
  const houseFrom = (ref, x) => ((sign(x) - sign(ref) + 12) % 12) + 1;

  function mangal(pos) {
    const from = {};
    for (const [k, ref] of [["lagna", pos.Asc], ["moon", pos.Moon], ["venus", pos.Venus]]) {
      if (ref == null) continue;
      const h = houseFrom(ref, pos.Mars);
      from[k] = { house: h, dosh: MANGAL_HOUSES.includes(h), second: h === 2 };
    }
    const relief = [];
    const s = sign(pos.Mars);
    if (s === 0 || s === 7) relief.push("own");
    if (s === 9) relief.push("exalted");
    const j = houseFrom(pos.Jupiter, pos.Mars);
    if (j === 1) relief.push("withJupiter");
    else if ([5, 7, 9].includes(j)) relief.push("jupiterAspect");
    // The main reading is from the lagna; without a birth time, from the Moon.
    const main = from.lagna ? from.lagna.dosh : from.moon.dosh;
    const other = from.moon.dosh || from.venus.dosh;
    const level = main ? (relief.length ? "reduced" : "yes") : other ? "mild" : "no";
    return { level, from, relief };
  }

  function kaalSarp(pos) {
    // Degrees travelled from Rahu, for each graha. 0-180 is one side of the axis.
    const arc = GRAHAS.map((g) => [g, norm(pos[g] - pos.Rahu)]);
    const a = arc.filter((x) => x[1] < 180), b = arc.filter((x) => x[1] >= 180);
    const outside = (a.length < b.length ? a : b).map((x) => x[0]);
    // How close the nearest graha is to the axis; under 1 degree a manual check is needed.
    const margin = Math.min(...arc.map((x) => Math.min(x[1] % 180, 180 - (x[1] % 180))));
    const level = outside.length === 0 ? "yes" : outside.length === 1 ? "partial" : "no";
    return { level, outside, close: margin < 1, side: a.length > b.length ? "rahu" : "ketu", type: pos.Asc == null ? null : houseFrom(pos.Asc, pos.Rahu) };
  }

  function check(A, b) {
    const known = b.hour != null;
    const date = utcFromLocal(b.year, b.month, b.day, known ? b.hour : 12, known ? b.minute : 0, b.tz);
    const pos = chart(A, date, known ? b.lat : null, b.lon);
    return { pos, date, mangal: mangal(pos), kaalSarp: kaalSarp(pos), timeKnown: known };
  }

  const api = { check, chart, mangal, kaalSarp, houseFrom, sign, utcFromLocal, GRAHAS };
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.Dosh = api;
})(typeof self !== "undefined" ? self : this);
