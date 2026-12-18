/* Educational centre sights, standard atmosphere. Angles in degrees.
   Sæmundsson's approximation takes geometric altitude. Use the same function
   in the reflected image and in the numerical inverse for sight reduction. */
(function (root) {
  'use strict';
  function refraction(h) {
    if (!Number.isFinite(h) || h < 3 || h > 90) return NaN;
    return Math.max(0, 1.02 / Math.tan((h + 10.3 / (h + 5.11)) * Math.PI / 180));
  }
  const apparent = h => h + refraction(h) / 60;
  function inverse(a) {
    if (!Number.isFinite(a) || a < apparent(3) || a > 90) return NaN;
    let lo = 3, hi = 90;
    for (let i = 0; i < 48; i++) {
      const mid = (hi + lo) / 2;
      if (apparent(mid) < a) lo = mid;
      else hi = mid;
    }
    return (hi + lo) / 2;
  }
  const dip = eye => 1.76 * Math.sqrt(eye);
  function simulated(hc,eye,ic) {
    return apparent(hc) + (dip(eye) - ic) / 60;
  }
  function reduce(hs,hc,zn,eye,ic) {
    const depression = dip(eye);
    const ha = hs + (ic - depression) / 60;
    const ho = inverse(ha);
    return {hs,dip:depression,apparent:ha,refr:refraction(ho),ho,hc,zn,intercept:(ho-hc)*60};
  }
  // Prefer a well-separated second sight to keep the demonstration solvable.
  // Magnitude, cloud, glare, twilight and obstructions are not modelled.
  function choose(objects,first) {
    const score = p => first ?
      Math.abs(Math.sin((p.az-first.zn)*Math.PI/180)) : -Math.abs(p.alt-45);
    return objects.filter(p=>p.alt>=10 && p.alt<=80 && p.id!==first?.id)
      .sort((a,b)=>score(b)-score(a))[0];
  }
  const api = Object.freeze({refraction,inverse,simulated,reduce,choose});
  if (typeof module==='object' && module.exports) module.exports=api;
  else root.HeliosSextant=api;
})(globalThis);
