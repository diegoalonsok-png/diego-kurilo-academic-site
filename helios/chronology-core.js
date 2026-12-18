/* Calendar arithmetic only. Astronomical year numbering; dates are inclusive day intervals. */
(function(root){
'use strict';
const MIN=-4000,MAX=3000;
function leap(y,c){return y%4===0&&(c==='julian'||y%100!==0||y%400===0)}
function length(y,m,c){return [31,leap(y,c)?29:28,31,30,31,30,31,31,30,31,30,31][m-1]}
function jdn(y,m,d,c){
  if(!['julian','gregorian'].includes(c)||![y,m,d].every(Number.isInteger)||y<MIN||y>MAX+1||m<1||m>12||d<1||d>length(y,m,c))throw Error('Invalid calendar date');
  const a=Math.floor((14-m)/12),v=y+4800-a,k=m+12*a-3;
  return d+Math.floor((153*k+2)/5)+365*v+Math.floor(v/4)+(c==='gregorian'?-Math.floor(v/100)+Math.floor(v/400)-32045:-32083);
}
function parseDate(raw,c){
  const m=/^(-?\d{1,4})(?:-(\d{2})(?:-(\d{2}))?)?$/.exec(String(raw).trim());
  if(!m)throw Error('Use astronomical YYYY, YYYY-MM or YYYY-MM-DD');
  const y=Number(m[1]),month=m[2]===undefined?1:Number(m[2]),day=m[3]===undefined?1:Number(m[3]);
  if(y<MIN||y>MAX)throw Error('Year outside supported range');
  const start=jdn(y,month,day,c),end=m[3]!==undefined?start:m[2]!==undefined?jdn(y,month,length(y,month,c),c):jdn(y,12,31,c);
  return {start,end,precision:m[3]!==undefined?'day':m[2]!==undefined?'month':'year'};
}
function interval(raw,c,source=''){
  const parts=String(raw).split('/');
  if(parts.length>2)throw Error('At most two interval endpoints');
  const a=parseDate(parts[0],c),b=parts.length===2?parseDate(parts[1],c):a;
  if(a.start>b.end||parts.length===2&&a.start>b.start)throw Error('Reversed interval');
  return {input:String(raw).trim(),calendar:c,source:String(source).trim(),precision:parts.length===2?'range':a.precision,start_jdn:a.start,end_jdn:b.end};
}
function compare(a,b){
  const min=b.start_jdn-a.end_jdn,max=b.end_jdn-a.start_jdn;
  return {minimum_days_b_minus_a:min,maximum_days_b_minus_a:max,overlap_days:Math.max(0,Math.min(a.end_jdn,b.end_jdn)-Math.max(a.start_jdn,b.start_jdn)+1),relation:min>0?'a_before_b':max<0?'b_before_a':'possible_same_day'};
}
const api={jdn,interval,compare};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HeliosChronology=api;
})(typeof window!=='undefined'?window:globalThis);
