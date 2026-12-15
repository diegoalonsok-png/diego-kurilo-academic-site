/* HELIOS technical note 01. Shared calculation for the page, CSV and tests. */
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports;
  const V = node ? require('./validation.js') : root.HeliosValidation;
  const S = node ? require('./science-core.js') : root.HeliosScience;
  function measure(body) {
    const rows = body.rows;
    const peak = rows.reduce((a,b) => b.arcsec > a.arcsec ? b : a);
    const {rms, max, n} = S.stats(rows);
    const reduced = S.stats(rows.filter(row => row !== peak)).rms;
    return {rms, max, reduced, date:peak.date, share:100 * max ** 2 / (n * rms ** 2)};
  }
  async function reproduce(read) {
    // Both archives have to pass their own hash, frame and date checks.
    const [a,b] = await Promise.all(['daily','decades'].map(key => V.horizons(read,key)));
    if (a.engineSha256 !== b.engineSha256 || a.frame !== b.frame) throw Error('Engine / frame');
    const data = a.bodies.map(body => {
      const other = b.bodies.find(item => item.id === body.id);
      if (!other || body.targetKernel !== other.targetKernel || body.centerKernel !== other.centerKernel)
        throw Error('Horizons · ' + body.id);
      return {id:body.id, name:body.body, daily:measure(body), decades:measure(other)};
    });
    return {data, archives:[a,b]};
  }
  function csv(archives) {
    const rows = [['sample','naif_id','body','date_tdb','jd_tdb','horizons_x_au','horizons_y_au','horizons_z_au',
      'helios_x_au','helios_y_au','helios_z_au','angle_arcsec','maximum_in_sample_for_body','source_sha256']];
    for (const archive of archives) for (const body of archive.bodies) {
      const peak = measure(body).date;
      for (const row of body.rows) rows.push([archive.sample,body.id,body.body,row.date,row.jd,...row.v,
        ...row.local,row.arcsec,Number(row.date === peak),body.sha256]);
    }
    return rows.map(row => row.join(',')).join('\n') + '\n';
  }
  const api = {measure,reproduce,csv};
  if (node) module.exports = api;
  else root.HeliosSampling = api;
})(globalThis);
