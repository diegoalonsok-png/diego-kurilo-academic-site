/* HELIOS · Bayesian inference laboratory.
   Affine-invariant ensemble sampler (Goodman & Weare 2010, "stretch move", a = 2), as in emcee
   (Foreman-Mackey et al. 2013). Gaussian likelihood with known per-point σ, optional extra
   scatter term s (Hogg, Bovy & Lang 2010). Uniform (bounded) priors. Diagnostics: acceptance
   fraction, split-R̂ (Gelman et al. 2013; Vehtari et al. 2021) over walkers, integrated
   autocorrelation time (Sokal; automatic window c = 5). Validation: for the linear model with
   uniform priors and no extra scatter, the posterior is Gaussian with mean and covariance equal
   to weighted least squares; the page compares both. Everything runs locally; no data leave
   the browser. */
(function(){'use strict';
const ES=(window.HeliosLanguage||document.documentElement.lang)==='es',L=(e,s)=>ES?s:e,$=id=>document.getElementById(id);
const nf=(x,d=4)=>Number.isFinite(x)?x.toLocaleString(ES?'es-ES':'en-GB',{maximumSignificantDigits:d,useGrouping:false}):'—';

/* Seeded RNG (mulberry32) and Gaussian deviates (Box–Muller) so that every run is reproducible. */
function rng(seed){let a=seed>>>0;const u=()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};let spare=null;u.gauss=()=>{if(spare!=null){const v=spare;spare=null;return v}let x,y,r;do{x=2*u()-1;y=2*u()-1;r=x*x+y*y}while(r>=1||r===0);const f=Math.sqrt(-2*Math.log(r)/r);spare=y*f;return x*f};return u}

/* Models: f(theta, x). The last parameter of each model may be the extra scatter ln s. */
const MODELS={
 line:{name:L('Straight line  y = a + b·x','Recta  y = a + b·x'),par:['a','b'],f:(t,x)=>t[0]+t[1]*x},
 quad:{name:L('Parabola  y = a + b·x + c·x²','Parábola  y = a + b·x + c·x²'),par:['a','b','c'],f:(t,x)=>t[0]+t[1]*x+t[2]*x*x},
 sine:{name:L('Sinusoid  y = c + A·sin(2π·x/P + φ)','Sinusoide  y = c + A·sen(2π·x/P + φ)'),par:['c','A','P','φ'],f:(t,x)=>t[0]+t[1]*Math.sin(2*Math.PI*x/t[2]+t[3])},
};

function logPost(model,data,bounds,scatter){return th=>{for(let i=0;i<th.length;i++)if(!(th[i]>=bounds[i][0]&&th[i]<=bounds[i][1]))return -Infinity;
 const k=model.par.length,s2=scatter?Math.exp(2*th[k]):0;let ll=0;for(const [x,y,sg] of data){const v=sg*sg+s2,r=y-model.f(th,x);ll-=0.5*(r*r/v+Math.log(2*Math.PI*v))}return ll}}

/* Goodman–Weare stretch move, serial update of the two halves is not needed for correctness with
   the sequential variant used here (each walker uses the current positions of the others). */
function sample(lp,init,{walkers,steps,seed}){const R=rng(seed),d=init.length,a=2;let pos=[],lps=[];
 for(let w=0;w<walkers;w++){let p,v,tries=0;do{p=init.map(([c,sd])=>c+sd*R.gauss());v=lp(p);tries++}while(!Number.isFinite(v)&&tries<1000);if(!Number.isFinite(v))throw Error(L('No starting point inside the prior bounds','Ningún punto inicial dentro de los límites del prior'));pos.push(p);lps.push(v)}
 const chain=Array.from({length:walkers},()=>[]),lchain=Array.from({length:walkers},()=>[]);let acc=0;
 for(let s=0;s<steps;s++){for(let k=0;k<walkers;k++){let j;do{j=Math.floor(R()*walkers)}while(j===k);const z=Math.pow((a-1)*R()+1,2)/a;const q=pos[k].map((v,i)=>pos[j][i]+z*(v-pos[j][i]));const lq=lp(q);const lr=(d-1)*Math.log(z)+lq-lps[k];if(Math.log(R())<lr){pos[k]=q;lps[k]=lq;acc++}chain[k].push(pos[k].slice());lchain[k].push(lps[k])}}
 return {chain,lchain,acc:acc/(walkers*steps)}}

function quantile(sorted,q){const i=(sorted.length-1)*q,lo=Math.floor(i),hi=Math.ceil(i);return sorted[lo]+(sorted[hi]-sorted[lo])*(i-lo)}
/* Integrated autocorrelation time of a walker-averaged series (Goodman & Weare 2010; emcee docs). */
function tauInt(series){const n=series.length;const m=series.reduce((s,v)=>s+v,0)/n;const c=series.map(v=>v-m);const v0=c.reduce((s,v)=>s+v*v,0)/n;if(!(v0>0))return NaN;let tau=1;for(let lag=1;lag<n/2;lag++){let r=0;for(let i=0;i+lag<n;i++)r+=c[i]*c[i+lag];r/=n*v0;tau+=2*r;if(lag>=5*tau)break}return tau}
/* Split-R̂ over walkers (each walker split in two halves). */
function rhat(chs){const halves=[];for(const c of chs){const h=Math.floor(c.length/2);halves.push(c.slice(0,h),c.slice(h,2*h))}const m=halves.length,n=halves[0].length;const means=halves.map(c=>c.reduce((s,v)=>s+v,0)/n),gm=means.reduce((s,v)=>s+v,0)/m;const B=n/(m-1)*means.reduce((s,v)=>s+(v-gm)**2,0);const W=halves.map((c,i)=>c.reduce((s,v)=>s+(v-means[i])**2,0)/(n-1)).reduce((s,v)=>s+v,0)/m;return Math.sqrt(((n-1)/n*W+B/n)/W)}

/* Weighted least squares for polynomial models: mean and covariance of the Gaussian posterior. */
function wls(data,deg){const k=deg+1,A=Array.from({length:k},()=>Array(k).fill(0)),b=Array(k).fill(0);for(const [x,y,s] of data){const w=1/(s*s),ph=[];for(let i=0;i<k;i++)ph.push(x**i);for(let i=0;i<k;i++){b[i]+=w*ph[i]*y;for(let j=0;j<k;j++)A[i][j]+=w*ph[i]*ph[j]}}
 const n=k,M=A.map((r,i)=>[...r,...Array.from({length:n},(_,j)=>i===j?1:0)]);for(let c=0;c<n;c++){let p=c;for(let r=c+1;r<n;r++)if(Math.abs(M[r][c])>Math.abs(M[p][c]))p=r;[M[c],M[p]]=[M[p],M[c]];const d=M[c][c];for(let j=0;j<2*n;j++)M[c][j]/=d;for(let r=0;r<n;r++)if(r!==c){const f=M[r][c];for(let j=0;j<2*n;j++)M[r][j]-=f*M[c][j]}}
 const C=M.map(r=>r.slice(n)),mu=C.map(r=>r.reduce((s,v,j)=>s+v*b[j],0));return {mu,sd:C.map((r,i)=>Math.sqrt(r[i]))}}

/* Synthetic example datasets (clearly synthetic, seeded). */
function example(kind){const R=rng(kind==='sine'?11:7),d=[];if(kind==='sine'){for(let i=0;i<40;i++){const x=+(R()*30).toFixed(3),s=0.3;d.push([x,+(1.2+2.0*Math.sin(2*Math.PI*x/7.5+0.8)+s*R.gauss()).toFixed(4),s])}d.sort((a,b)=>a[0]-b[0])}else{for(let i=0;i<25;i++){const x=+(i*0.4).toFixed(2),s=+(0.4+0.4*R()).toFixed(3);d.push([x,+(1.5+0.8*x+(kind==='quad'?-0.05*x*x:0)+s*R.gauss()).toFixed(4),s])}}return d}

function parse(text){const out=[];for(const line of text.split(/\r?\n/)){const t=line.trim();if(!t||t[0]==='#')continue;const v=t.split(/[\s,;\t]+/).map(Number);if(v.length<2||!v.slice(0,2).every(Number.isFinite))continue;out.push([v[0],v[1],Number.isFinite(v[2])&&v[2]>0?v[2]:1])}return out}

let last=null;
function bounds(model,data,scatter){const xs=data.map(d=>d[0]),ys=data.map(d=>d[1]),yr=Math.max(...ys)-Math.min(...ys)||1,xr=Math.max(...xs)-Math.min(...xs)||1,ym=Math.max(...ys.map(Math.abs))+yr;
 const B={line:[[-10*ym,10*ym],[-100*yr/xr,100*yr/xr]],quad:[[-10*ym,10*ym],[-100*yr/xr,100*yr/xr],[-100*yr/xr/xr,100*yr/xr/xr]],sine:[[-10*ym,10*ym],[0,5*yr],[+$('bPmin').value,+$('bPmax').value],[-Math.PI,Math.PI]]}[$('bModel').value].map(x=>x.slice());
 if(scatter)B.push([Math.log(1e-6*yr),Math.log(10*yr)]);return B}
function initGuess(key,data,scatter){const ys=data.map(d=>d[1]),m=ys.reduce((s,v)=>s+v,0)/ys.length,sd=Math.sqrt(ys.reduce((s,v)=>s+(v-m)**2,0)/ys.length)||1;let g;
 if(key==='sine'){/* coarse grid in P on the likelihood to start near the global mode */const P0=+$('bPmin').value,P1=+$('bPmax').value;let best=null;for(let i=0;i<=400;i++){const P=P0+(P1-P0)*i/400;let sc=0,ss=0,cc=0,sy=0,cy=0;for(const [x,y] of data){const s=Math.sin(2*Math.PI*x/P),c=Math.cos(2*Math.PI*x/P);sc+=s*c;ss+=s*s;cc+=c*c;sy+=s*(y-m);cy+=c*(y-m)}const det=ss*cc-sc*sc;if(!det)continue;const As=(sy*cc-cy*sc)/det,Ac=(cy*ss-sy*sc)/det;const pw=As*sy+Ac*cy;if(!best||pw>best.pw)best={pw,P,A:Math.hypot(As,Ac),ph:Math.atan2(Ac,As)}}g=[[m,sd*.05],[best.A,best.A*.05+1e-3],[best.P,(P1-P0)/2000],[best.ph,.05]]}
 else{const w=wls(data,key==='line'?1:2);g=w.mu.map((v,i)=>[v,w.sd[i]*.5||1e-3])}
 if(scatter)g.push([Math.log(sd*.1),.5]);return g}

function run(){const key=$('bModel').value,model=MODELS[key],data=parse($('bData').value),scatter=$('bScatter').checked;
 const out=$('bResult');if(data.length<model.par.length+2){out.textContent=L('At least ','Se necesitan al menos ')+(model.par.length+2)+L(' data rows are needed.',' filas de datos.');return}
 const walkers=Math.max(2*(model.par.length+1),+$('bWalkers').value|0),steps=Math.min(20000,Math.max(200,+$('bSteps').value|0)),burn=Math.floor(steps*(+$('bBurn').value)/100),seed=+$('bSeed').value|0;
 const B=bounds(model,data,scatter),lp=logPost(model,data,B,scatter);const t0=performance.now();
 const res=sample(lp,initGuess(key,data,scatter),{walkers,steps,seed});const ms=performance.now()-t0;
 const names=[...model.par,...(scatter?['ln s']:[])],d=names.length;const flat=[];for(const c of res.chain)for(let s=burn;s<c.length;s++)flat.push(c[s]);
 const stats=names.map((n,i)=>{const v=flat.map(p=>p[i]).sort((a,b)=>a-b);const per=res.chain.map(c=>c.slice(burn).map(p=>p[i]));const mean=Array.from({length:steps-burn},(_,s)=>per.reduce((a,c)=>a+c[s],0)/walkers);const tau=tauInt(mean);return {n,med:quantile(v,.5),lo:quantile(v,.16),hi:quantile(v,.84),lo95:quantile(v,.025),hi95:quantile(v,.975),mean:v.reduce((a,b)=>a+b,0)/v.length,sd:Math.sqrt(v.reduce((a,b)=>a+b*b,0)/v.length-(v.reduce((a,b)=>a+b,0)/v.length)**2),rhat:rhat(per),tau}});
 const best=flat.reduce((b,p)=>{const v=lp(p);return v>b.v?{v,p}:b},{v:-Infinity,p:null});
 let chi2=0;for(const [x,y,s] of data){const r=(y-model.f(best.p,x))/s;chi2+=r*r}const dof=data.length-model.par.length;
 const bic=-2*best.v+d*Math.log(data.length);
 last={key,model,data,names,stats,flat,res,burn,best,chi2,dof,bic,walkers,steps,seed,scatter,ms,B};
 report();plotFit();plotPost();plotTrace()}

function report(){const r=last,f=nf;let html='<table class="bt"><thead><tr><th>'+L('Parameter','Parámetro')+'</th><th>'+L('Median','Mediana')+'</th><th>'+L('68 % interval','Intervalo 68 %')+'</th><th>'+L('95 % interval','Intervalo 95 %')+'</th><th>R̂</th><th>τ<sub>int</sub></th></tr></thead><tbody>';
 for(const s of r.stats)html+=`<tr><td>${s.n}</td><td>${f(s.med,5)}</td><td>${f(s.lo,4)} – ${f(s.hi,4)}</td><td>${f(s.lo95,4)} – ${f(s.hi95,4)}</td><td class="${s.rhat<1.05?'ok':'warn'}">${f(s.rhat,4)}</td><td>${f(s.tau,3)}</td></tr>`;
 html+='</tbody></table>';
 const nEff=Math.min(...r.stats.map(s=>(r.steps-r.burn)/s.tau*r.walkers));const okTau=r.stats.every(s=>(r.steps-r.burn)>50*s.tau);
 html+=`<p class="note">${L('Walkers','Caminantes')} ${r.walkers} · ${L('steps','pasos')} ${r.steps} (${L('burn-in','calentamiento')} ${r.burn}) · ${L('seed','semilla')} ${r.seed} · ${L('acceptance fraction','fracción de aceptación')} ${f(r.res.acc,3)} · ${L('effective samples (min.)','muestras efectivas (mín.)')} ≈ ${Math.round(nEff)} · χ²<sub>min</sub>/ν = ${f(r.chi2,4)}/${r.dof} = ${f(r.chi2/r.dof,3)} · BIC = ${f(r.bic,6)} · ${Math.round(r.ms)} ms</p>`;
 const warn=[];if(r.stats.some(s=>s.rhat>=1.05))warn.push(L('R̂ ≥ 1.05 in at least one parameter: walkers disagree; run longer.','R̂ ≥ 1,05 en algún parámetro: los caminantes discrepan; aumentar los pasos.'));if(!okTau)warn.push(L('Chain shorter than 50 τ after burn-in: τ estimate and intervals unreliable.','Cadena menor que 50 τ tras el calentamiento: τ e intervalos poco fiables.'));if(r.res.acc<.1||r.res.acc>.85)warn.push(L('Acceptance fraction outside 0.1–0.85.','Fracción de aceptación fuera de 0,1–0,85.'));
 const edge=r.stats.map((s,i)=>{const [a,b]=r.B[i],w=b-a;return (s.lo95-a<.01*w||b-s.hi95<.01*w)?s.n:null}).filter(Boolean);if(edge.length)warn.push(L('Posterior reaches the prior bound of: ','El posterior toca el límite del prior en: ')+edge.join(', '));
 html+=warn.length?'<p class="warn">'+warn.join(' ')+'</p>':'<p class="ok">'+L('Diagnostics within the thresholds used here (R̂ < 1.05 between walkers, chain > 50 τ, acceptance 0.1–0.85). This does not prove convergence.','Diagnósticos dentro de los umbrales usados aquí (R̂ < 1,05 entre caminantes, cadena > 50 τ, aceptación 0,1–0,85). Esto no demuestra la convergencia.')+'</p>';
 if((r.key==='line'||r.key==='quad')&&!r.scatter){const w=wls(r.data,r.key==='line'?1:2);html+='<h3>'+L('Analytic check: weighted least squares','Comprobación analítica: mínimos cuadrados ponderados')+'</h3><table class="bt"><thead><tr><th>'+L('Parameter','Parámetro')+'</th><th>'+L('WLS mean ± σ','Media MCP ± σ')+'</th><th>'+L('MCMC mean ± σ','Media MCMC ± σ')+'</th><th>'+L('Difference / σ','Diferencia / σ')+'</th></tr></thead><tbody>'+r.stats.map((s,i)=>`<tr><td>${s.n}</td><td>${f(w.mu[i],6)} ± ${f(w.sd[i],4)}</td><td>${f(s.mean,6)} ± ${f(s.sd,4)}</td><td>${f((s.mean-w.mu[i])/w.sd[i],2)}</td></tr>`).join('')+'</tbody></table><p class="note">'+L('With uniform priors far wider than the likelihood and no extra scatter, the exact posterior is Gaussian with the WLS mean and covariance; differences of a few hundredths of σ are Monte Carlo error.','Con priors uniformes mucho más anchos que la verosimilitud y sin dispersión extra, el posterior exacto es gaussiano con la media y la covarianza de MCP; diferencias de algunas centésimas de σ son error de Monte Carlo.')+'</p>'}
 $('bResult').innerHTML=html}

function cv(id){const c=$(id),dpr=Math.min(2,devicePixelRatio||1),W=c.clientWidth,H=c.clientHeight||W*.5;c.width=W*dpr;c.height=H*dpr;const x=c.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);x.fillStyle='#080c14';x.fillRect(0,0,W,H);x.font='11px system-ui,sans-serif';return {x,W,H}}
function axes(x,W,H,[x0,x1],[y0,y1],pad=40,noY=false){const X=v=>pad+(v-x0)/(x1-x0)*(W-pad-10),Y=v=>H-24-(v-y0)/(y1-y0)*(H-34);x.strokeStyle='#33465e';x.strokeRect(pad,10,W-pad-10,H-34);x.fillStyle='#8fa1b6';x.fillText(nf(x0,3),pad,H-8);x.textAlign='right';x.fillText(nf(x1,3),W-10,H-8);if(!noY){x.fillText(nf(y1,3),pad-4,18);x.fillText(nf(y0,3),pad-4,H-26)}x.textAlign='left';return {X,Y}}
function plotFit(){const r=last,{x,W,H}=cv('bFit'),xs=r.data.map(d=>d[0]),lo=Math.min(...xs),hi=Math.max(...xs),ys=r.data.flatMap(d=>[d[1]-d[2],d[1]+d[2]]);let y0=Math.min(...ys),y1=Math.max(...ys);const m=(y1-y0)*.08;y0-=m;y1+=m;const {X,Y}=axes(x,W,H,[lo,hi],[y0,y1]);
 const R=rng(3);x.strokeStyle='rgba(207,178,122,.10)';for(let k=0;k<60;k++){const p=r.flat[Math.floor(R()*r.flat.length)];x.beginPath();for(let i=0;i<=200;i++){const v=lo+(hi-lo)*i/200;const yy=r.model.f(p,v);i?x.lineTo(X(v),Y(yy)):x.moveTo(X(v),Y(yy))}x.stroke()}
 x.strokeStyle='#cfb27a';x.lineWidth=1.6;x.beginPath();for(let i=0;i<=300;i++){const v=lo+(hi-lo)*i/300,yy=r.model.f(r.stats.map(s=>s.med),v);i?x.lineTo(X(v),Y(yy)):x.moveTo(X(v),Y(yy))}x.stroke();x.lineWidth=1;
 x.strokeStyle='#9fc6e6';x.fillStyle='#e9eef5';for(const [a,b,s] of r.data){x.beginPath();x.moveTo(X(a),Y(b-s));x.lineTo(X(a),Y(b+s));x.stroke();x.beginPath();x.arc(X(a),Y(b),2.6,0,7);x.fill()}
 x.fillStyle='#cfb27a';x.fillText(L('data ± σ · median model (gold) · 60 posterior draws','datos ± σ · modelo mediano (oro) · 60 extracciones del posterior'),46,22)}
function plotPost(){const r=last,box=$('bPost');box.innerHTML='';r.names.forEach((n,i)=>{const c=document.createElement('canvas');c.style.height='150px';c.setAttribute('role','img');c.setAttribute('aria-label',L('Marginal posterior of ','Posterior marginal de ')+n);box.appendChild(c);c.id='bP'+i;const {x,W,H}=cv(c.id),v=r.flat.map(p=>p[i]),s=r.stats[i],lo=s.lo95-(s.hi95-s.lo95)*.3,hi=s.hi95+(s.hi95-s.lo95)*.3,nb=40,h=Array(nb).fill(0);for(const t of v){const b=Math.floor((t-lo)/(hi-lo)*nb);if(b>=0&&b<nb)h[b]++}const mx=Math.max(...h);const {X,Y}=axes(x,W,H,[lo,hi],[0,mx],10,true);x.fillStyle='rgba(143,203,226,.55)';h.forEach((c,b)=>{const a=lo+(hi-lo)*b/nb,e=lo+(hi-lo)*(b+1)/nb;x.fillRect(X(a),Y(c),X(e)-X(a)-1,Y(0)-Y(c))});x.strokeStyle='#cfb27a';for(const q of [s.lo,s.med,s.hi]){x.beginPath();x.moveTo(X(q),10);x.lineTo(X(q),H-24);x.stroke()}x.fillStyle='#e9eef5';x.font='600 12px Georgia,serif';x.fillStyle='rgba(8,12,20,.8)';x.fillRect(12,12,W-24,18);x.fillStyle='#e9eef5';x.fillText(n+' = '+nf(s.med,4)+' (+'+nf(s.hi-s.med,2)+' / −'+nf(s.med-s.lo,2)+')',16,25)})}
function plotTrace(){const r=last,{x,W,H}=cv('bTrace'),i=0,vals=r.res.chain.flatMap(c=>c.map(p=>p[i]));let y0=Infinity,y1=-Infinity;for(const v of vals){if(v<y0)y0=v;if(v>y1)y1=v}const {X,Y}=axes(x,W,H,[0,r.steps],[y0,y1]);r.res.chain.slice(0,12).forEach((c,k)=>{x.strokeStyle=`hsla(${k*30},60%,65%,.45)`;x.beginPath();c.forEach((p,s)=>s?x.lineTo(X(s),Y(p[i])):x.moveTo(X(s),Y(p[i])));x.stroke()});x.strokeStyle='#ff9f6b';x.setLineDash([4,4]);x.beginPath();x.moveTo(X(r.burn),10);x.lineTo(X(r.burn),H-24);x.stroke();x.setLineDash([]);x.fillStyle='#cfb27a';x.fillText(L('trace of ','traza de ')+r.names[0]+L(' (12 walkers) · dashed: end of burn-in',' (12 caminantes) · discontinua: fin del calentamiento'),46,22)}

function dl(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},400)}
function exportCsv(){if(!last)return;const r=last,head=['# HELIOS Bayesian inference laboratory · doi:10.5281/zenodo.25309150','# model: '+r.model.name.trim(),'# sampler: affine-invariant ensemble (Goodman & Weare 2010), walkers '+r.walkers+', steps '+r.steps+', burn-in '+r.burn+', seed '+r.seed,'# priors: uniform within bounds '+r.B.map((b,i)=>r.names[i]+' ['+b[0]+', '+b[1]+']').join('; '),'walker,step,'+r.names.join(',')+',log_posterior'];const rows=[];r.res.chain.forEach((c,k)=>c.forEach((p,s)=>{if(s>=r.burn)rows.push([k,s,...p,r.res.lchain[k][s]].join(','))}));dl('helios-posterior-samples.csv',head.join('\n')+'\n'+rows.join('\n')+'\n','text/csv')}
function exportJson(){if(!last)return;const r=last;dl('helios-posterior-summary.json',JSON.stringify({generator:'HELIOS · doi:10.5281/zenodo.25309150',model:r.model.name.trim(),extra_scatter:r.scatter,n_data:r.data.length,sampler:{method:'affine-invariant ensemble, stretch move a=2 (Goodman & Weare 2010)',walkers:r.walkers,steps:r.steps,burn_in:r.burn,seed:r.seed,acceptance_fraction:r.res.acc},priors:r.names.map((n,i)=>({parameter:n,uniform:r.B[i]})),parameters:r.stats.map(s=>({name:s.n,median:s.med,p16:s.lo,p84:s.hi,p2_5:s.lo95,p97_5:s.hi95,mean:s.mean,sd:s.sd,split_rhat:s.rhat,tau_int:s.tau})),chi2_min:r.chi2,dof:r.dof,bic:r.bic},null,1),'application/json')}

function setExample(){const k=$('bModel').value;$('bData').value='# x, y, sigma  ('+L('synthetic example, seeded','ejemplo sintético con semilla')+')\n'+example(k).map(d=>d.join(', ')).join('\n')}
function init(){const sel=$('bModel');for(const [k,m] of Object.entries(MODELS)){const o=document.createElement('option');o.value=k;o.textContent=m.name;sel.appendChild(o)}
 sel.addEventListener('change',()=>{$('bPer').hidden=sel.value!=='sine';setExample()});setExample();
 $('bRun').addEventListener('click',()=>{$('bResult').textContent=L('Sampling…','Muestreando…');setTimeout(()=>{try{run()}catch(e){$('bResult').textContent=e.message}},20)});
 $('bExample').addEventListener('click',setExample);$('bCsv').addEventListener('click',exportCsv);$('bJson').addEventListener('click',exportJson);
 $('bFile').addEventListener('change',e=>{const f=e.target.files[0];if(f)f.text().then(t=>{$('bData').value=t})});
 window.addEventListener('resize',()=>{if(last){plotFit();plotPost();plotTrace()}});run()}
window.HeliosBayes={sample,rhat,tauInt,wls,logPost,MODELS,rng,example,parse};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
