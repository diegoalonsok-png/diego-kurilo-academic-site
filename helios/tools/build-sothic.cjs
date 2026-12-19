/* HELIOS · Sothic dating of the Illahun and Ebers records.
   For each site, altitude threshold for Sirius (2° or 3°) and solar depression (arcus visionis proxy, 6°–9°),
   find the astronomical years in which the computed heliacal rising of Sirius falls on the civil date of the record,
   using ancient-calendars-core.js (HIP 32349 propagated with proper motion, parallax and radial velocity, Astronomy
   Engine for the Sun) and the Egyptian civil year of 365 days anchored on 1 Thoth of Nabonassar year 1.
   Output: data/sothic-anchors.json. Run: node helios/tools/build-sothic.cjs */
'use strict';
const fs = require('node:fs'), path = require('node:path');
const C = require('../ancient-calendars-core'), H = require('../helios-astrometry'), A = require('../vendor/astronomy.browser.min.js');
const RECORDS = [
  {id: 'illahun', civil: [1, 4, 16], regnal: 7, king: 'Senusret III', guess: -1870},
  {id: 'ebers', civil: [2, 3, 9], regnal: 9, king: 'Amenhotep I', guess: -1535}];
const SITES = ['memphis', 'illahun', 'thebes', 'elephantine'], HEIGHTS = [2, 3], DEPS = [6, 7, 8, 9];
const memo = new Map();
function rise(year, site, h) { const k = year + site + h; if (!memo.has(k)) memo.set(k, C.rising(A, H, year, site, h)); return memo.get(k); }
function civil(year, site, h, dep) { const r = rise(year, site, h)[dep - 6], jdn = Math.round(r.jdUT); return {ord: C.yearWindow(jdn, 'civil').rise, month: r.month, day: r.day}; }
function solve(target, y0, site, h, dep) {
  let y = y0, r = civil(y, site, h, dep).ord;
  for (let k = 0; k < 20 && Math.abs(target - r) >= 1; k++) { y += Math.round((target - r) * 4); r = civil(y, site, h, dep).ord; }
  const ys = [];
  for (let x = y - 6; x <= y + 6; x++) { const c = civil(x, site, h, dep); if (c.ord === target) ys.push({year: x, julian: [c.month, c.day]}); }
  return ys;
}
const out = {generated: new Date().toISOString(), method: 'ancient-calendars-core.js rising(); civil year of 365 days from JDN 1448638 (1 Thoth, Nabonassar year 1, 26 Feb 747 BCE Julian)',
  years: 'astronomical (0 = 1 BCE); Julian calendar for the month/day of the rising', records: RECORDS.map(r => ({...r, ordinal: C.ordinal(...r.civil)})), rows: []};
for (const site of SITES) for (const h of HEIGHTS) for (const dep of DEPS) {
  const row = {site, h, dep};
  for (const r of RECORDS) row[r.id] = solve(C.ordinal(...r.civil), r.guess, site, h, dep);
  out.rows.push(row); console.log(site, h, dep, row.illahun.map(x => 1 - x.year).join(','), '|', row.ebers.map(x => 1 - x.year).join(','));
}
fs.writeFileSync(path.join(__dirname, '../data/sothic-anchors.json'), JSON.stringify(out, null, 1));
