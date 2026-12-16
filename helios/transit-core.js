/* Phase-binned box least-squares search. Flux (not magnitude); time in days. */
(function(root){'use strict';
const finite=Number.isFinite,B=100;
function scan(rows,{minPeriod=.5,maxPeriod=5,steps=401,width=8}={}){
if(rows.length<20||rows.length>5000||!finite(minPeriod)||!finite(maxPeriod)||minPeriod<=0||maxPeriod<=minPeriod||!Number.isInteger(steps)||steps<100||steps>2000||!Number.isInteger(width)||width<2||width>20||rows.length*steps>1e7)throw Error('Invalid search bounds');
if(rows.some(r=>![r.t,r.y,r.e].every(finite)||r.e<=0))throw Error('Invalid flux or uncertainty');
const t0=rows.reduce((a,r)=>Math.min(a,r.t),Infinity),span=rows.reduce((a,r)=>Math.max(a,r.t-t0),0),emin=rows.reduce((a,r)=>Math.min(a,r.e),Infinity);
if(!finite(span)||span<2*maxPeriod||span/minPeriod>1e7)throw Error('Require baseline at least twice the maximum period and bounded frequency range');
const data=rows.map(r=>({t:r.t-t0,y:r.y,w:(emin/r.e)**2})),sw=data.reduce((a,r)=>a+r.w,0),mean=data.reduce((a,r)=>a+r.w*r.y,0)/sw;
let yy=0;for(const r of data){r.y-=mean;yy+=r.w*r.y*r.y}if(!finite(yy)||yy<=0)throw Error('No measurable variance');
const series=[];let best=null;const f0=1/maxPeriod,f1=1/minPeriod;
for(let i=0;i<steps;i++){const f=f0+(f1-f0)*i/(steps-1),W=new Float64Array(B),Y=new Float64Array(B),N=new Uint32Array(B);
for(const r of data){const x=r.t*f,b=Math.min(B-1,Math.floor((x-Math.floor(x))*B));W[b]+=r.w;Y[b]+=r.w*r.y;N[b]++;}
let wi=0,yi=0,ni=0;for(let b=0;b<width;b++){wi+=W[b];yi+=Y[b];ni+=N[b]}let peak=null;
for(let b=0;b<B;b++){const wo=sw-wi;if(ni>=3&&rows.length-ni>=3&&wi>0&&wo>0){const inside=mean+yi/wi,outside=mean-yi/wo,depth=outside-inside;if(depth>0&&outside>0){const power=Math.max(0,Math.min(1,depth*depth*wi*wo/sw/yy));const candidate={period:1/f,frequency:f,power,depth,relativeDepth:depth/outside,inside,outside,startPhase:b/B,duration:width/B/f,nIn:ni,nOut:rows.length-ni};if(!peak||power>peak.power)peak=candidate;}}
const j=(b+width)%B;wi+=W[j]-W[b];yi+=Y[j]-Y[b];ni+=N[j]-N[b];}
series.push({frequency:f,period:1/f,power:peak?.power??null});if(peak&&(!best||peak.power>best.power))best=peak;}
if(!best)throw Error('No admissible downward box');const cycles=new Set();for(const r of data){const phase=r.t/best.period-best.startPhase;if(phase-Math.floor(phase)<width/B)cycles.add(Math.floor(phase));}best.sampledCycles=cycles.size;
return{t0,span,series,best,width,steps,minPeriod,maxPeriod};
}
const api={scan};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HeliosTransit=api;
})(typeof window!=='undefined'?window:globalThis);
