/* Fixed TT event: sensitivity only, not a Besselian eclipse path calculation. */
(function(root){'use strict';
const RATE=360*1.00273781191135448/86400; // IAU Earth rotation angle, degrees per UT1 second.
function historicalSigma(year){
 if(!Number.isInteger(year)||year< -1000||year>1200)throw Error('Historical approximation limited to astronomical years −1000 through 1200.');
 return 0.8*((year-1820)/100)**2;
}
function sensitivity(jdTT,deltaT,halfRange){
 if(![jdTT,deltaT,halfRange].every(Number.isFinite)||jdTT<0||jdTT>4000000||Math.abs(deltaT)>200000||halfRange<0||halfRange>86400)throw Error('Finite JD TT, ΔT and nonnegative half-range within supported bounds required.');
 const make=(d)=>({delta_t_seconds:d,jd_ut1:jdTT-d/86400,longitude_shift_east_deg:(d-deltaT)*RATE});
 return {method:'fixed_tt_linear_earth_rotation_angle_sensitivity',jd_tt:jdTT,baseline_delta_t_seconds:deltaT,half_range_seconds:halfRange,earth_rotation_rate_deg_per_ut1_second:RATE,earliest_ut1_jd:jdTT-(deltaT+halfRange)/86400,latest_ut1_jd:jdTT-(deltaT-halfRange)/86400,longitude_half_range_deg:halfRange*RATE,scenarios:[make(deltaT-halfRange),make(deltaT),make(deltaT+halfRange)],local_visibility_calculated:false};
}
const api={historicalSigma,sensitivity};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HeliosDeltaT=api;
})(typeof window!=='undefined'?window:globalThis);
