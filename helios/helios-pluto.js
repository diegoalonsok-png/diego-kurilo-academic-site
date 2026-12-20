// Astronomy Engine integrates Pluto before its first tabulated state (TT -730000).
// Use exactly the same input and vectors off the UI thread. Only the latest request waits.
(function(){
  'use strict';
  if(typeof document==='undefined'){
    importScripts('vendor/astronomy.browser.min.js');
    self.onmessage=({data:r})=>{
      try{
        const A=self.Astronomy,t=new A.AstroTime(r.ut),o=new A.Observer(...r.site);
        const eq=A.Equator('Pluto',t,o,r.ofDate,true),geo=A.GeoVector('Pluto',t,false);
        let illum=null;
        if(r.ofDate){try{const i=A.Illumination('Pluto',t);illum={mag:i.mag,phase_fraction:i.phase_fraction}}catch{}}
        postMessage({id:r.id,eq,geo,illum});
      }catch{postMessage({id:r.id,error:true})}
    };
    return;
  }
  const src=document.currentScript.src;
  let worker,active=null,last=null,wanted,failed=false;
  function start(){
    if(active||failed||!wanted||last?.id===wanted.id)return;
    try{
      if(!worker){
        worker=new Worker(src);
        worker.onerror=()=>{failed=true;active=null;worker.terminate();wanted?.refresh()};
        worker.onmessage=({data})=>{
          active=null;last=data;
          if(wanted?.id===data.id)wanted.refresh();
          else start();
        };
      }
      const {id,ut,site,ofDate}=wanted;
      active=id;
      worker.postMessage({id,ut,site,ofDate});
    }catch{failed=true;active=null}
  }
  window.ancientPluto=(time,obs,ofDate,refresh)=>{
    if(time.tt>-729990){wanted=null;return null}
    const site=[obs.latitude,obs.longitude,obs.height],ut=time.ut;
    const id=[ut,...site,ofDate].join('/');
    wanted={id,site,ut,ofDate,refresh};
    if(last?.id===id)return last;
    start();
    return failed?{error:true}:{pending:true};
  };
})();
