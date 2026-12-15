/* HELIOS lunar calendar: Astronomy Engine, fixed UTC offset, proleptic Gregorian dates. */
(function(root){
'use strict';
const DAY=86400000,AU=149597870.7,phases=[['New Moon','Luna nueva'],['Waxing crescent','Creciente'],['First quarter','Cuarto creciente'],['Waxing gibbous','Gibosa creciente'],['Full Moon','Luna llena'],['Waning gibbous','Gibosa menguante'],['Last quarter','Cuarto menguante'],['Waning crescent','Menguante']];
function civil(y,m,d,h=0){const t=new Date(0);t.setUTCFullYear(y,m-1,d);t.setUTCHours(h,0,0,0);return t}
// Reserve the four principal phase names for their event angles. Between
// them use the waxing/waning interval, even on the day of a quarter.
function phaseIndex(a){
 const angle=((a%360)+360)%360,quadrant=Math.floor(angle/90);
 return quadrant*2+(angle%90===0?0:1);
}
function localISO(t,offset){return new Date(+t+offset*3600000).toISOString()}
function month(A,y,m,offset,lat,lon,height){
 if(!Number.isInteger(y)||y<1||y>2500||!Number.isInteger(m)||m<1||m>12||![offset,lat,lon,height].every(Number.isFinite)||Math.abs(lat)>90||Math.abs(lon)>180||offset< -12||offset>14)throw Error('Invalid month or observer');
 const first=civil(y,m,1),end=civil(y,m+1,1),start=+first-offset*3600000,stop=+end-offset*3600000,observer=new A.Observer(lat,lon,height),out=[],quarters=[];
 let q=A.SearchMoonQuarter(new Date(start));for(let j=0;j<6&&+q.time.date<stop;j++,q=A.NextMoonQuarter(q)){if(+q.time.date>=start)quarters.push({index:q.quarter*2,time:q.time.date,local:localISO(q.time.date,offset)})}
 for(let t=start;t<stop;t+=DAY){const date=new Date(t+DAY/2),a=A.MoonPhase(date),illum=A.Illumination('Moon',date).phase_fraction,eq=A.Equator('Moon',date,observer,true,true),hor=A.Horizon(date,observer,eq.ra,eq.dec),g=A.GeoMoon(date),last=A.SearchMoonPhase(0,date,-40),event=dir=>{const v=A.SearchRiseSet('Moon',observer,dir,new Date(t),1);return v&&+v.date>=t&&+v.date<t+DAY?v.date:null};
 const local=localISO(date,offset).slice(0,10);out.push({local,date,phase:a,index:phaseIndex(a),illum,age:last?(+date-+last.date)/DAY:null,distance:Math.hypot(g.x,g.y,g.z)*AU,az:hor.azimuth,alt:hor.altitude,ra:eq.ra,dec:eq.dec,rise:event(1),set:event(-1),quarters:quarters.filter(q=>q.local.slice(0,10)===local)})}
 return {days:out,quarters,weekday:first.getUTCDay()}
}
root.HeliosLunar={month,phaseIndex,phases,localISO,civil};
})(typeof window==='undefined'?globalThis:window);
