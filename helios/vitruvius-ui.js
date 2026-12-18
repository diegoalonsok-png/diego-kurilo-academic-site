/* Linked readings of a spherical dial, equinoctial section and water regulator. */
(() => {
  'use strict';
  const V=window.HeliosVitruvius, $=s=>document.getElementById(s);
  const es=document.documentElement.lang==='es', L=(a,b)=>es?a:b;
  const fmt=(n,d=2)=>(Math.abs(n)<0.5*10**-d?0:n).toFixed(d).replace('.',L(',','.'));
  const deg=Math.PI/180, tau=2*Math.PI;
  const clock=h=>[Math.floor(Math.round(h*60)/60),Math.round(h*60)%60].map(x=>String(x).padStart(2,'0')).join(':');
  const roman='I II III IV V VI VII VIII IX X XI XII'.split(' ');
  const gold='#e6c487', ice='#91cee4', white='#eff4fc', dim='#a4b8cf', mint='#86e2cb';
  const pt=p=>p.map(n=>n.toFixed(2)).join(' ');
  const line=(p,q,c,w=1,extra='')=>'<path d="M'+pt(p)+'L'+pt(q)+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" '+extra+'/>';
  const dot=([x,y],r,c,edge='none',w=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+edge+'" stroke-width="'+w+'"/>';
  const label=([x,y],t,c=dim,size=15,align='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+align+'" fill="'+c+'" font-size="'+size+'" font-family="Georgia,serif">'+t+'</text>';
  const polar=(x,y,a,r)=>[x+r*Math.cos(a),y+r*Math.sin(a)];
  const path=(pts,c,w=1,extra='')=>'<path d="M'+pts.map(pt).join('L')+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" '+extra+'/>';
  const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
  const dashed='stroke-dasharray="5 5"';
  const background='<rect width="100%" height="100%" fill="#0c1623"/>';
  const signs=[...document.querySelectorAll('[data-station]')];
  const tabs=[...document.querySelectorAll('[data-view]')];
  let view='bowl', lambda=60, current, frame;
  function bowl(s,t) {
    const R=169, X=295, Y=218, c=[X,Y], pol=(a,r)=>polar(X,Y,a,r);
    const xy=p=>[X+R*p.x,Y-R*p.y], sun=V.point(s,t);
    let g='<defs><radialGradient id="stone" cx="46%" cy="62%" r="66%"><stop stop-color="#29455c"/><stop offset=".72" stop-color="#162c41"/><stop offset="1" stop-color="#080f18"/></radialGradient></defs>';
    g+=dot(c,193,'#141e2a','#6a593e')+dot(c,187,'#0c1623','#8b7957')+dot(c,R,'url(#stone)',gold,1.6);
    for(let i=0;i<120;i++)g+=line(pol(i*tau/120,172),pol(i*tau/120,i%10===0?186:i%5===0?182:177),i%10?'#837352':gold,i%10?1:2);
    for(const a of [30,60])g+=dot(c,R*Math.cos(a*deg),'none','#406077');
    g+=line([X,26],[X,410],'#677d91',1,dashed)+line([106,Y],[484,Y],'#677d91',1,dashed);
    g+=label([X,19],'N',white,17)+label([X,429],'S',white,17)+label([89,224],L('O','W'),white,17)+label([501,224],'E',white,17);
    for(const {layer,pts} of V.curves(s.phi)){
      const h=layer==='HORAE';
      g+=path(pts.map(xy),h?'#acbac8':({SOLSTITIUM:gold,BRUMA:ice,AEQUINOCTIUM:'#d4dfef'})[layer],h?1:1.8,h?'opacity=".72"':'');
    }
    g+=path(seq(145,i=>xy(V.point(s,i/12))),mint,2.8,dashed);
    const ref=V.year(s.phi,0);
    for(let i=1;i<=11;i++) {
      const [x,y]=xy(V.point(ref,i));g+=label([x,y+17],roman[i-1],white,13);
    }
    const loc=xy(sun);
    g+=line(c,loc,gold,2.2)+dot(c,6,'#122332',gold,2)+dot(c,1.6,gold);
    g+=dot(loc,11,'#9cffdb33',mint)+dot(loc,5,mint,'#121c24',1.5);
    return g;
  }
  function section(s) {
    const X=202,Y=206,R=142,A=[X,Y],B=[X,Y+R],n=Y+R;
    const gnd=d=>[X+R*Math.tan((s.phi-d)*deg),n];
    const ray=(d,r)=>polar(X,Y,Math.PI/2-(s.phi-d)*deg,r);
    let g=dot(A,R,'#112437','#8294a9',1.4);
    for(let i=0;i<60;i++)g+=line(ray(6*i,R),ray(6*i,R+(i%5?4:9)),'#677c90');
    g+=line([29,n],[558,n],dim,1.6)+line([30,Y],[380,Y],dim,1,dashed);
    g+=line(A,B,gold,4)+line(ray(90,-R),ray(90,R),'#687d8e',1.4,dashed);
    g+=label([36,Y-10],L('Sur','South'))+label([402,Y+5],L('Norte','North'));
    for(const [d,col] of [[24,gold],[0,white],[-24,ice]]){
      const u=ray(d,-R), q=gnd(d);
      g+=line(u,q,col,1.7)+dot(u,4,col)+dot(q,4,col);
      g+=label([u[0]-10,u[1]-13],(d>0?'+':'')+d+'°',col,16);
    }
    const C=gnd(0);
    g+=line(ray(s.dec,-R),gnd(s.dec),mint,2.5,dashed)+dot(gnd(s.dec),5,mint);
    g+=dot(A,5,gold)+dot(B,4,gold)+label([X+14,Y-11],'A',white,18)+label([X-2,n+23],'B',white,18)+label([C[0],n+23],'C',white,18);
    g+=label([X-13,Y+R/2],'1',gold,17,'end')+label([(C[0]+X)/2,n+23],fmt(Math.tan(s.phi*deg),3),white,17);
    g+=label([295,415],'AB = 1     ·     BC = tan φ     ·     ε = 24°',dim,18);
    return g;
  }
  const morning=t=>Math.min(5.5,Math.max(0.5,Math.min(t,12-t)));
  function compass(s,t) {
    // Mirror a morning observation in the afternoon. Restrict the construction to
    // two distinct above-horizon observations, including when the other slider is at noon.
    const a=morning(t);
    const p=V.point(s,a), R=146, r=Math.hypot(p.x,p.y), u=p.x/r*R, v=-p.y/r*R;
    const A=[295,219], B=[295+u,219+v], C=[295-u,219+v];
    const radius=Math.hypot(u,39);
    let g=dot(A,R,'#112437',dim,1.5);
    for(let i=0;i<8;i++)g+=line(A,polar(...A,i*tau/8,R),i%2?'#405162':'#7390a7',1,dashed);
    for(const [P,dir] of [[B,1],[C,-1]]) {
      const beta=Math.atan2(39,Math.abs(u));
      g+=path(seq(41,i=>polar(...P,(dir>0?0:Math.PI)+(i/20-1)*(beta+.12),radius)),ice,1.6);
    }
    g+=line(B,C,gold,1.7)+line(B,A,dim)+line(C,A,dim)+line([295,31],[295,404],mint,2);
    g+=dot(A,5,mint)+dot(B,5,gold)+dot(C,5,gold)+dot([295,B[1]-39],4,ice)+dot([295,B[1]+39],4,ice);
    g+=label([295,22],'N',mint,18)+label([295,426],'S',mint,18)+label([310,225],'A',white,18,'start');
    g+=label([B[0]-10,B[1]-14],'B · '+clock(p.solar),gold,16,'end')+label([C[0]+10,C[1]-14],'C · '+clock(24-p.solar),gold,16,'start');
    g+=label([27,405],'AB = AC = '+fmt(r/-p.z,3)+' h',white,16,'start');
    return g;
  }
  function regulator(s,t) {
    const X=177,Y=176,pol=(i,r)=>polar(X,Y,Math.PI+i*tau,r),O=[X,Y];
    let g=dot(O,137,'#112437',gold,1.8)+dot(O,112,'#0d1d2d','#957a50');
    for(let i=0;i<365;i++)g+=line(pol(i/365,i%5?127:119),pol(i/365,135),i===s.mark-1?mint:gold,i===s.mark-1?3:1);
    for(let i=0;i<12;i++){
      g+=line(pol((i+.5)/12,76),pol((i+.5)/12,112),'#627487');
      g+=label(pol(i/12,94).map((v,j)=>v+(j?5:0)),signs[i].dataset.latin,white,14);
    }
    g+=dot(O,76,'#14293b','#93794f')+dot(O,57,'none','#3e596a');
    const pivot=pol(s.lambda/360,131);
    g+=line(O,pivot,mint,2.6)+dot(pivot,6,mint,'#0c1623',1.6)+dot(O,8,gold,'#0c1623',2);
    g+=label([X,338],'CCCLXV',gold,17);
    const y=289-t*18;
    g+='<path d="M407 62V297H521V62" fill="#192e40" stroke="'+gold+'" stroke-width="2"/>';
    g+='<rect x="409" width="110" y="'+y+'" height="'+(295-y)+'" fill="#246080"/>';
    for(let i=0;i<=12;i++){
      const z=289-i*18;
      g+=line([520,z],[532,z],dim,1.5);
      if(i%3===0)g+=label([540,z+5],i===0?'0':roman[i-1],dim,15,'start');
    }
    g+=line([465,y],[533,y],mint,2)+'<rect x="427" y="'+(y-6)+'" rx="5" width="72" height="12" fill="'+gold+'"/>';
    g+=label([465,44],L('Flotador','Float'),white,18)+label([465,338],fmt(t/12*100,1)+' %',mint,17);
    return g;
  }
  const show=(id,text)=>{$(id).textContent=text;};
  const views={bowl,section,compass};
  function render() {
    const city=V.cities[$('city').selectedIndex], phi=$('basis').value==='ratio'?city.phi:city.lat;
    const s=current=V.year(phi,lambda), t=Number($('hour').value)/12, p=V.point(s,t);
    const i=Math.floor(s.lambda/30)%12;
    const title=$('city').selectedOptions[0].textContent+' · '+fmt(phi,2)+'° N';
    for (const b of tabs) {
      const active=b.dataset.view===view;
      b.setAttribute('aria-pressed',String(active));
      $('note-'+b.dataset.view).hidden=!active;
    }
    $('hour').disabled=view==='section';
    $('tip-section').hidden=view!=='section';
    for(const b of signs){
      const j=Number(b.dataset.station);
      b.setAttribute('aria-pressed',String(i===j));
      $('season-'+j).hidden=i!==j;
    }
    for(const b of document.querySelectorAll('[data-season]'))
      b.setAttribute('aria-pressed',String(Number(b.dataset.season)===lambda));
    for(const id of ['day','wheel-day']) $(id).value=s.mark;
    $('wheel-hour').value=$('hour').value;
    show('place',title);
    show('station',signs[i].textContent+' · '+fmt(s.lambda,1)+'°');
    show('position',s.mark+' / 365');
    show('wheel-position',s.mark+' / 365');
    show('wheel-place',title+' · '+signs[i].textContent+' · δ '+fmt(s.dec,2)+'°');
    const reading=clock(p.solar)+' · '+(t===12?L('ocaso','sunset'):L('hora ','hour ')+roman[Math.floor(t)]);
    const pair=V.point(s,morning(t));
    show('time',view==='section'?L('12:00 · mediodía','12:00 · noon'):
      view==='compass'?clock(pair.solar)+' / '+clock(24-pair.solar):reading);
    show('wheel-time',reading);
    show('daylight',clock(s.day));
    show('hour-length',fmt(s.minutes,1)+' min');
    show('night-length',fmt(s.nightMinutes,1)+' min');
    show('noon-shadow',fmt(s.noon,3)+' h');
    show('flow',fmt(s.flow,3)+' ×');
    show('charge',fmt(t/12*100,1)+' %');
    show('deck',L('Declinación ','Declination ')+fmt(s.dec,2)+'°  ·  '+L('Altura solar ','Solar altitude ')+fmt(view==='section'?90-phi+s.dec:view==='compass'?pair.altitude:p.altitude,2)+'°');
    show('graphic-info',title+' · '+$('deck').textContent+' · '+$('time').textContent);
    $('dial').innerHTML=background+views[view](s,t);
    $('water').innerHTML=background+regulator(s,t);
    $('water').setAttribute('aria-label',$('wheel-place').textContent+' · '+$('wheel-position').textContent+' · '+$('charge').textContent);
    plan();
    for(const row of document.querySelectorAll('[data-city]'))
      row.setAttribute('aria-pressed',String(Number(row.dataset.city)===$('city').selectedIndex));
  }
  function schedule(){cancelAnimationFrame(frame);frame=requestAnimationFrame(render);}
  for(const id of ['city','basis'])$(id).addEventListener('change',render);
  for(const id of ['hour','wheel-hour'])$(id).addEventListener('input',()=>{$('hour').value=$(id).value;schedule();});
  for(const id of ['day','wheel-day'])$(id).addEventListener('input',()=>{lambda=V.angle(+$(id).value);schedule();});
  for(const b of tabs)b.addEventListener('click',()=>{view=b.dataset.view;render();});
  for(const b of signs)b.addEventListener('click',()=>{lambda=Number(b.dataset.station)*30;render();});
  for(const b of document.querySelectorAll('[data-season]'))b.addEventListener('click',()=>{lambda=Number(b.dataset.season);render();});
  for(const b of document.querySelectorAll('[data-city]'))b.addEventListener('click',()=>{
    $('city').selectedIndex=Number(b.dataset.city);render();
    $('city').focus({preventScroll:true});$('experiment').scrollIntoView();
  });
  function save(name,type,text) {
    const a=document.createElement('a'),blob=URL.createObjectURL(new Blob([text],{type}));
    a.href=blob;a.download='HELIOS-'+V.cities[$('city').selectedIndex].name+'-'+name;
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(blob),30000);
  }
  $('csv').addEventListener('click',()=>{render();save('365.csv','text/csv;charset=utf-8',V.annualCSV(current.phi));});
  $('dxf').addEventListener('click',()=>{
    render();
    if(!$('radius').reportValidity())return;
    save('scaphe-'+current.mark+'.dxf','application/dxf',V.dxf(current,$('radius').valueAsNumber));
  });
  $('svg').addEventListener('click',()=>{
    render();
    const copy=$('dial').cloneNode(true);
    copy.setAttribute('viewBox','0 0 590 494');copy.setAttribute('width','1180');copy.setAttribute('height','988');
    copy.removeAttribute('aria-labelledby');copy.removeAttribute('aria-describedby');
    copy.innerHTML+='<title>HELIOS · '+view+'</title>'+label([295,455],$('place').textContent+' · '+$('station').textContent,gold,16)
      +label([295,481],$('deck').textContent+' · '+$('time').textContent,white,15);
    save(view+'.svg','image/svg+xml',new XMLSerializer().serializeToString(copy));
  });
  const norm=v=>v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  $('filter').addEventListener('input',()=>{
    const q=norm($('filter').value);let n=0;
    for(const row of $('types').rows){
      row.hidden=!norm(row.textContent).includes(q);
      if(!row.hidden)n++;
    }
    show('found',n+' / '+$('types').rows.length);
  });
  function moon(){
    const days=+$('age').value,phase=days/29.53059*tau,light=(1-Math.cos(phase))/2;
    const side=phase<=Math.PI?1:-1;
    const boundary=seq(81,i=>Math.PI*(i/80-.5));
    const edge=(a,v)=>[70+side*55*Math.cos(a)*v,70+55*Math.sin(a)];
    const pts=[...boundary.map(a=>edge(a,1)),...boundary.reverse().map(a=>edge(a,Math.cos(phase)))];
    $('luna').innerHTML=dot([70,70],55,'#1a3047','#7293ac')+'<path d="M'+pts.map(pt).join('L')+'Z" fill="#f4deae"/>';
    show('age-label',fmt(days,1)+' d · '+fmt(100*light,1)+' %');
  }
  $('age').addEventListener('input',moon);
  function pump(){
    const phase=Number($('stroke').value), {offset,discharge}=V.stroke(phase);
    const idle=discharge===0, push=L('impulsión','delivery'), fill=L('admisión','intake');
    const turn=L('reposo','stop');
    const action=side=>idle?turn:side===discharge?push:fill;
    const arrow=(p,q)=>{
      const a=Math.atan2(q[1]-p[1],q[0]-p[0]);
      return line(p,q,mint,3)+path([polar(...q,a+2.6,10),q,polar(...q,a-2.6,10)],mint,3);
    };
    const valve=(x,y,open)=>dot([x,y],10,'#0b1420',open?mint:gold,1.6)
      +(open?arrow([x,y+7],[x,y-6]):line([x-8,y],[x+8,y],gold,4));
    let g=background+'<path d="M28 260H562V327H28Z" fill="#173d57"/>'+line([28,260],[562,260],ice);
    g+='<path d="M245 217V160L282 128V85H308V128L345 160V217Z" fill="#225777" stroke="'+gold+'" stroke-width="3"/>';
    g+=label([322,105],L('Salida','Outlet'),white,16,'start');
    g+=label([295,179],L('Cámara','Chamber'),white,15);
    if (!idle)g+=arrow([295,149],[295,83]);
    for (const side of [-1,1]) {
      const x=295+side*176, y=195+side*offset*34, inlet=!idle&&side!==discharge;
      const outlet=discharge===side, port=295+side*27;
      const pipe=[[x,242],[port,242],[port,217]];
      g+=path(pipe,gold,19)+path(pipe,'#225777',14);
      g+=line([x,265],[x,304],gold,19)+line([x,265],[x,304],'#225777',14);
      g+='<rect x="'+(x-47)+'" y="134" width="94" height="134" fill="#152637"/>';
      g+='<rect x="'+(x-46)+'" y="'+y+'" width="92" height="'+(267-y)+'" fill="#225777"/>';
      g+=path([[x-47,134],[x-47,268],[x+47,268],[x+47,134]],gold,3);
      g+=line([x,y-136],[x,y],gold,8)+line([x-45,y],[x+45,y],gold,11);
      g+=valve(x,268,inlet)+valve(port,217,outlet);
      if (inlet)g+=arrow([x,311],[x,283])+arrow([x,251],[x,233]);
      if (outlet)g+=arrow([x-side*57,242],[port+side*9,242])+arrow([port,201],[port,188]);
      g+=label([x,348],(side<0?'A · ':'B · ')+action(side),white,17);
    }
    g+=line([119,59-offset*34],[471,59+offset*34],gold,7)+dot([295,59],12,'#122232',gold,3);
    for(const side of [-1,1])g+=dot([295+176*side,59+34*side*offset],6,'#0c1623',gold,2);
    $('pump').innerHTML=g;
    show('phase',phase+'°');
    show('valves','A · '+action(-1)+'   /   B · '+action(1));
  }
  $('stroke').addEventListener('input',pump);
  $('reverse').addEventListener('click',()=>{$('stroke').value=(Number($('stroke').value)+180)%360;pump();});
  function planParams(){
    const phi=$('site-lat').valueAsNumber, height=$('site-height').valueAsNumber;
    if (!['site-lat','site-height'].every(id=>$(id).validity.valid))return null;
    return [[current.phi,phi],current.dec,+$('site-time').value,height];
  }
  function plan(){
    const data=planParams();
    const ok=Boolean(data), map=$('plan-map'), rows=$('plan-rows');
    rows.replaceChildren();map.replaceChildren();
    $('site-dxf').disabled=$('site-csv').disabled=$('site-share').hidden=!ok;
    show('site-error',ok?'':L('Usa una latitud de −90° a 90° y una altura de 0,01 a 1000 m.',
      'Use a latitude between −90° and 90° and a height from 0.01 to 1000 m.'));
    show('site-clock',clock(+$('site-time').value/60));
    show('site-state',L('Marca ','Mark ')+current.mark+' / 365 · λ '+fmt(lambda,2)+'° · δ '+fmt(current.dec,2)+'°');
    if(!ok)return;
    const [places,dec,minute,height]=data;
    const names=[$('place').textContent,(places[1]===-34.6037?'Buenos Aires · ':'')+
      fmt(Math.abs(places[1]),4)+'°'+(places[1]<0?' S':places[1]>0?' N':'')];
    const rays=places.map(phi=>V.shadow(phi,dec,minute,height));
    const reach=Math.max(...rays.map(r=>r.length||0));
    $('site-dxf').disabled=!reach;
    const scale=reach>0?116/reach:1, O=[210,160];
    let g=background;
    if(reach>0)for(const r of [29,58,87,116])g+=dot(O,r,'none','#324c64');
    g+=line([210,31],[210,289],dim,.9,dashed)+line([81,160],[339,160],dim,.9,dashed);
    g+=label([210,22],'N',white,17)+label([210,309],'S',white,17)
      +label([65,165],L('O','W'),white,17)+label([355,165],'E',white,17);
    const metres=n=>n==null?'—':(n!==0&&Math.abs(n)<0.0005?fmt(n*1000,3)+' mm':fmt(n,3)+' m');
    rays.forEach((r,i)=>{
      const tint=i?mint:gold;
      const tr=rows.insertRow(), head=document.createElement('th');
      head.textContent=names[i];head.scope='row';head.style.color=tint;tr.append(head);
      for(const v of [fmt(r.alt,2)+'°',r.length===null?L('Sin proyección','No projection'):metres(r.length),
        r.bearing===null?'—':fmt(Math.round(r.bearing*100)%36000/100,2)+'°',metres(r.x),metres(r.y)])
        tr.insertCell().textContent=v;
      if(r.length>0){
        const dest=[O[0]+scale*r.x,O[1]-scale*r.y];
        g+=line(O,dest,tint,i?2.6:4,i?'stroke-dasharray="7 5"':'')+dot(dest,i?4:6,tint);
      }
      g+=line([13,16+i*23],[40,16+i*23],tint,3,i?dashed:'')+label([48,21+i*23],i?L('Sitio','Site'):$('city').selectedOptions[0].textContent,tint,15,'start');
    });
    if(reach)g+=label([408,308],'R = '+metres(reach),dim,14,'end');
    else g+=label([210,205],L('Sin trazos de sombra','No shadow lines'),white,15);
    map.innerHTML=g+dot(O,4,white,'#101b29',1.5);
    const url=new URL(location.href);
    url.search=new URLSearchParams({city:$('city').value,basis:$('basis').value,
      lambda:String(lambda),lat:String(places[1]),h:String(height),time:String(minute)}).toString();
    url.hash='plan';$('site-share').href=url.href;
  }
  for(const id of ['site-lat','site-height','site-time'])$(id).addEventListener('input',plan);
  $('site-ba').onclick=()=>{$('site-lat').value='-34.6037';plan();};
  $('site-noon').onclick=()=>{$('site-time').value='720';plan();};
  for(const ext of ['csv','dxf'])$('site-'+ext).onclick=()=>{
    render();
    const data=planParams();
    if(!data||$('site-'+ext).disabled)return;
    const csv=ext==='csv';
    save('plan-'+data[2]+'.'+ext,csv?'text/csv;charset=utf-8':'application/dxf',
       csv?V.planCSV(...data):V.planDXF(...data));
  };
  function restorePlan(){
    const q=new URLSearchParams(location.search);
    if(!q.has('lambda'))return;
    const numeric=k=>q.get(k)?.trim() ? Number(q.get(k)):NaN;
    const city=numeric('city'),l=numeric('lambda'),time=numeric('time'),basis=q.get('basis');
    if(!Number.isInteger(city)||!V.cities[city]||!['ratio','modern'].includes(basis)||
      !(l>=0&&l<360)||!Number.isInteger(time)||time<0||time>1439||
      !(Math.abs(numeric('lat'))<=90)||!(numeric('h')>=.01&&numeric('h')<=1000))return;
    $('city').selectedIndex=city;$('basis').value=basis;lambda=l;
    $('site-lat').value=numeric('lat');$('site-height').value=numeric('h');$('site-time').value=time;
  }
  restorePlan();render();moon();pump();
  // Same-page links in the Spanish edition use a base element at the site root.
  // Keep the comparison parameters when jumping between sections.
  for (const a of document.querySelectorAll('main a[href*="#"]')) {
    const target=new URL(a.href);
    if(target.origin===location.origin && target.pathname.replace(/\.html$/,'')===location.pathname.replace(/\.html$/,'')){
      target.search=location.search;
      if(a.id!=='site-share')a.href=target.href;
    }
  }
})();
