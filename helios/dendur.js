/* Dendur · metres, +X east, +Y north, +Z up. Explanatory geometry,
   not a survey. See the two Met references in the adjacent source note. */
(function(root){
'use strict';
const rad=Math.PI/180,lat=23.383,lon=32.95;
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function frame(bearing,tilt){
  const a=bearing*rad,b=tilt*rad,x=Math.sin(a),y=Math.cos(a),s=Math.sin(b),c=Math.cos(b);
  return [[-y,x,0],[-x*s,-y*s,c],[x*c,y*c,s]];
}
function solar(A,jdn,minute){
  const t=A.MakeTime(jdn-2451545-.5+minute/1440-lon/360),o=new A.Observer(lat,lon,0);
  const q=A.Equator('Sun',t,o,true,true);
  return A.Horizon(t,o,q.ra,q.dec);
}
function model(open){
  const faces=[];
  function face(p,k=1){
    const [a,b,c]=p,u=b.map((v,i)=>v-a[i]),v=c.map((w,i)=>w-a[i]);
    const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],len=Math.hypot(...n);
    faces.push({p,k,n:n.map(x=>x/len)});
  }
  function shell(rings,k){
    face(rings[0].slice().reverse(),k);
    for(let j=1;j<rings.length;j++){
      const a=rings[j-1],b=rings[j];
      a.forEach((p,i)=>{const h=(i+1)%a.length;face([p,a[h],b[h],b[i]],k)});
    }
    face(rings.at(-1),k);
  }
  function box(x,y,w,d,z,h,k=1,offset=0){
    shell([0,1].map(i=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>
      [x+a*(w/2+i*offset),y+b*(d/2+i*offset),z+i*h])),k);
  }
  box(0,0,12.5,6.4,0,.28,.88);
  box(0,0,12.34,6.26,.28,.15,1.06);
  const high=open?1.22:5.33;
  for(const s of [-1,1])box(-.05,2.8*s,12.08,.64,.43,high,1,open?0:-.105);
  box(-5.76,0,.65,5.02,.43,high);
  for(const x of [-2.3,1.37]){
    for(const s of [-1,1]){
      box(x,1.62*s,.56,1.78,.43,high);
      box(x,.85*s,.76,.26,.43,open?high:3.36,1.08);
    }
    if(!open){
      box(x,0,.56,1.6,3.79,1.97);
      box(x,0,.83,2.1,3.79,.35,1.1);
    }
  }
  for(const s of [-1,1]){
    const x=5.26,y=1.42*s;
    box(5.3,2.18*s,.49,1.25,.43,open?high:1.83,.93);
    box(5.3,2.18*s,.59,1.27,open?1.65:2.26,.1,1.07);
    const profile=[[.43,.58],[.61,.58],[.69,.48],[.77,.44],[1.6,.42]];
    if(!open)profile.push([4.18,.35],[4.23,.405],[4.34,.405],[4.4,.37],[4.56,.44],[4.9,.64],[5.08,.71],[5.16,.68],[5.23,.46]);
    shell(profile.map(([z,r])=>Array.from({length:32},(_,i)=>{
      const a=i*Math.PI/16,f=r*(i%2&&z>4.4?.94:1);
      return [x+f*Math.cos(a),y+f*Math.sin(a),z];
    })),1.06);
    if(!open)box(x,y,.91,.91,5.23,.53,1.04);
  }
  if(!open){
    box(0,0,12.08,6.08,5.76,.21,.95);
    box(0,0,12.12,6.11,5.97,.08,1.11);
    box(0,0,12.04,5.94,6.05,.25,1.04,.21);
    box(0,0,12.5,6.4,6.30,.10,1.12);
  }
  return faces;
}
// Orthographic depth rasterization. The light uses the same triangles as
// the camera, with a separate depth map for self-shadowing and the ground.
function raster(faces,basis,w,h,scale,cz,paint){
  const depth=new Float32Array(w*h).fill(-Infinity);
  const project=p=>[w/2+scale*dot(p,basis[0]),h/2-scale*(dot(p,basis[1])-cz*basis[1][2]),dot(p,basis[2])];
  for(const f of faces){
    if(dot(f.n,basis[2])<=1e-7)continue;
    const pts=f.p.map(project),a=pts[0];
    for(let i=2;i<pts.length;i++){
      const b=pts[i-1],c=pts[i],u=b[0]-a[0],v=b[1]-a[1],s=c[0]-a[0],t=c[1]-a[1],det=u*t-v*s;
      if(Math.abs(det)<1e-8)continue;
      const x0=Math.max(0,Math.ceil(Math.min(a[0],b[0],c[0]))),x1=Math.min(w-1,Math.max(a[0],b[0],c[0]));
      const y0=Math.max(0,Math.ceil(Math.min(a[1],b[1],c[1]))),y1=Math.min(h-1,Math.max(a[1],b[1],c[1]));
      for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
        const m=((x-a[0])*t-(y-a[1])*s)/det,n=((y-a[1])*u-(x-a[0])*v)/det;
        if(m< -1e-7||n< -1e-7||m+n>1.0000001)continue;
        const z=a[2]+m*(b[2]-a[2])+n*(c[2]-a[2]),j=y*w+x;
        if(z<=depth[j])continue;
        depth[j]=z;
        if(paint)paint(j,f,f.p[0],f.p[i-1],f.p[i],m,n);
      }
    }
  }
  return depth;
}
function draw(canvas,view,angle,tilt,sun,caption,L){
  const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  const open=view==='cut'||view==='plan',mesh=model(open);
  const cam=frame(angle,tilt),light=frame(sun.azimuth,sun.altitude),day=sun.altitude>0;
  const map=day?raster(mesh,light,768,768,40,3):null;
  const cz=open?1:3.2;
  let rx=0,ry=0;
  for(const f of mesh)for(const p of f.p){
    rx=Math.max(rx,Math.abs(dot(p,cam[0])));
    ry=Math.max(ry,Math.abs(dot(p,cam[1])-cz*cam[1][2]));
  }
  const scale=Math.min(.405*w/rx,.355*h/ry,w/10);
  const bg=ctx.createLinearGradient(0,0,0,h);
  bg.addColorStop(0,'#0c1a28');bg.addColorStop(1,'#223846');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
  const point=([x,y,z])=>[w/2+scale*(cam[0][0]*x+cam[0][1]*y),h/2-scale*(cam[1][0]*x+cam[1][1]*y+cam[1][2]*(z-cz))];
  const line=(a,b,color,size=1)=>{ctx.strokeStyle=color;ctx.lineWidth=size;ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke()};
  if(tilt>3)for(let i=-16;i<=16;i++){
    const col=i%5?'#789ca322':'#95b4bc44';
    line(point([i,-16,0]),point([i,16,0]),col);
    line(point([-16,i,0]),point([16,i,0]),col);
  }
  if(day&&tilt>1){
    ctx.beginPath();
    for(const f of mesh){
      if(dot(f.n,light[2])<=0)continue;
      const pp=f.p.map(([x,y,z])=>point([x-z*light[2][0]/light[2][2],y-z*light[2][1]/light[2][2],0]));
      ctx.moveTo(...pp[0]);for(const p of pp.slice(1))ctx.lineTo(...p);ctx.closePath();
    }
    ctx.fillStyle='#020911ac';ctx.fill();
  }
  const image=ctx.getImageData(0,0,w,h),pixels=image.data;
  const warm=Math.max(0,1-sun.altitude/30);
  raster(mesh,cam,w,h,scale,cz,(i,f,a,b,c,m,n)=>{
    const x=a[0]*(1-m-n)+m*b[0]+n*c[0],y=a[1]*(1-m-n)+m*b[1]+n*c[1],z=a[2]*(1-m-n)+m*b[2]+n*c[2];
    let direct=Math.max(0,dot(f.n,light[2]));
    if(day&&direct>0){
      const X=Math.round(384+40*(x*light[0][0]+y*light[0][1]));
      const Y=Math.round(384-40*(x*light[1][0]+y*light[1][1]+(z-3)*light[1][2]));
      if(map[Y*768+X]>x*light[2][0]+y*light[2][1]+z*light[2][2]+.029/direct)direct=0;
    }else direct=0;
    const vertical=Math.abs(f.n[2])<.05,along=Math.abs(f.n[0])>.5?y:x;
    const row=vertical?z/.46:y/.85,block=(vertical?along:x)/1.24+.5*(Math.floor(row)%2);
    const grain=((i*167+Math.floor(i/13)*31)%113)/113;
    const seam=(row-Math.floor(row)<.037||block-Math.floor(block)<.014)&&(!vertical||Math.max(Math.abs(f.n[0]),Math.abs(f.n[1]))>.999);
    const stain=.97+.045*Math.sin(Math.floor(block)*45+Math.floor(row)*31)+.045*grain;
    const albedo=f.k*stain*(seam?.75:1);
    const amb=.54+.16*f.n[2]+.08*f.n[0]-.05*f.n[1];
    const j=i*4;
    pixels[j]=albedo*(amb*(day?198:107)+direct*132);
    pixels[j+1]=albedo*(amb*(day?173:134)+direct*(112-26*warm));
    pixels[j+2]=albedo*(amb*(day?146:161)+direct*(82-35*warm));
    pixels[j+3]=255;
  });
  ctx.putImageData(image,0,0);
  const fs=Math.max(16,Math.round(w*.021)),pad=fs*1.15;
  ctx.font='600 '+fs+'px sans-serif';ctx.fillStyle='#f3d69f';
  ctx.fillText('DENDUR   /   68.154',pad,pad+fs*.55);
  ctx.textAlign='right';ctx.fillStyle='#a7dbd5';
  ctx.fillText(L('Modelo interpretativo','Interpretive model'),w-pad,pad+fs*.55);
  const l=2*scale,y=h-pad*1.4;
  line([pad,y],[pad+l,y],'#f4ddac',3);
  for(let i=0;i<=2;i++)line([pad+i*scale,y-5],[pad+i*scale,y+5],'#f4ddac',2);
  ctx.textAlign='left';ctx.fillText('2 m',pad+l+10,y+fs*.32);
  ctx.textAlign='right';ctx.fillText(caption,w-pad,y+fs*.32,w-l-6*pad);
  if(view==='plan'){ctx.textAlign='center';ctx.fillText('↑ N',w/2,pad+fs*.55)}
}

function mount({$,L,A,H,C,skyLink,date,jul,clock,selected}){
  const canvas=$('temple-canvas'),field=k=>$('t-'+k),q=new URL(location.href).searchParams;
  const modes={outside:[135,27],cut:[144,55],plan:[180,90],front:[90,0]};
  let view='outside',job=0,drag=null;
  jul.forEach((m,i)=>{if(i)field('month').add(new Option(m,i))});
  field('month').value='12';
  const ids=['year','era','month','day','time','turn','tilt'];
  const buttons=[...$('temple-views').querySelectorAll('button')];
  function preset(name){
    view=name;
    [field('turn').value,field('tilt').value]=modes[name];
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===name)));
  }
  if(Object.hasOwn(modes,q.get('t-view')))preset(q.get('t-view'));
  for(const k of ids){
    const v=q.get('t-'+k);
    if(v&&((k==='era'&&['ce','bce'].includes(v))||(k!=='era'&&/^\d{1,4}$/.test(v))))field(k).value=v;
  }
  function render(){
    job=0;
    const hour=+field('time').value,angle=+field('turn').value,tilt=+field('tilt').value;
    const warning=$('temple-warning'),readout=$('temple-readout');
    const y=+field('year').value,m=+field('month').value,d=+field('day').value;
    field('year').max=field('era').value==='ce'?300:3000;
    const year=field('era').value==='ce'?y:1-y;
    field('day').max=[0,31,year%4===0?29:28,31,30,31,30,31,31,30,31,30,31][m]||31;
    const valid=field('year').checkValidity()&&field('day').checkValidity()&&m>0;
    field('clock').value=clock(hour/60);
    field('angle').value=angle+'°';field('elevation').value=tilt+'°';
    for(const id of ['sky','png','link'])field(id).hidden=!valid;
    canvas.hidden=!valid;
    if(!valid){
      warning.textContent=L('Revisá la fecha juliana. Intervalo de 3000 a. C. a 300 d. C., sin año cero.','Check the Julian date. Range 3000 BCE to 300 CE, without a year zero.');
      readout.textContent='';return;
    }
    warning.textContent=year<10?L('Ensayo retrospectivo. La fecha precede al límite de terminación publicado por el Met. La escena no acredita la existencia del edificio en ese momento.','Retrospective scenario before the Met’s completion bound. The scene does not establish that the building existed at this date.'):'';
    const jdn=H.jdFromCalendar(year,m,d,'julian')+.5,when=C.julianDate(jdn);
    const sun=solar(A,jdn,hour),time=clock(hour/60);
    const caption=date(when)+' · '+time+' '+L('HML','LMT');
    const fmt=x=>x.toFixed(1).replace('.',L(',','.'))+'°';
    readout.textContent=caption+' · JDN '+jdn+' · '+L('Altura solar ','Sun altitude ')+fmt(sun.altitude)+' · '+L('Azimut ','Azimuth ')+fmt(sun.azimuth)+(sun.altitude<=0?L(' · Sol bajo el horizonte',' · Sun below horizon'):'');
    field('sky').href=skyLink({...when,lat,lon},time);
    const link=new URL(location.href);
    link.search='';link.hash='dendur';link.searchParams.set('t-view',view);
    for(const k of ids)link.searchParams.set('t-'+k,field(k).value);
    field('link').href=link;
    const width=canvas.clientWidth;
    if(!width)return;
    canvas.width=Math.min(1280,Math.max(720,Math.round(width*1.5)));
    canvas.height=Math.round(canvas.width*canvas.clientHeight/width);
    draw(canvas,view,angle,tilt,sun,caption,L);
  }
  function schedule(){if(!job)job=requestAnimationFrame(render)}
  function orbit(){
    if(view==='front'||view==='plan'){
      view=view==='front'?'outside':'cut';
      buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===view)));
    }
    schedule();
  }
  for(const b of buttons)b.onclick=()=>{preset(b.dataset.view);schedule()};
  for(const k of ids)field(k).oninput=['turn','tilt'].includes(k)?orbit:schedule;
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,+field('turn').value]};
  canvas.onpointermove=e=>{
    if(!drag)return;
    field('turn').value=((drag[1]+Math.round((drag[0]-e.clientX)*300/canvas.clientWidth))%360+360)%360;
    orbit();
  };
  canvas.onlostpointercapture=()=>{drag=null};
  field('import').onclick=()=>{
    const j=selected();
    if(!j){$('temple-warning').textContent=L('Corregí la fecha en la rueda egipcia.','Correct the date on the Egyptian wheel.');return}
    const r=C.julianDate(j);
    field('year').value=r.year<=0?1-r.year:r.year;
    field('era').value=r.year<=0?'bce':'ce';
    field('month').value=r.month;field('day').value=r.day;schedule();
  };
  field('png').onclick=()=>{
    const a=document.createElement('a');a.download='HELIOS-Dendur-'+view+'.png';
    a.href=canvas.toDataURL();a.click();
  };
  window.addEventListener('resize',schedule);
  render();
}
const api={frame,model,solar,lat,lon,mount};
if(typeof module==='object'&&module.exports)module.exports=api;
else root.HeliosDendur=api;
})(globalThis);
