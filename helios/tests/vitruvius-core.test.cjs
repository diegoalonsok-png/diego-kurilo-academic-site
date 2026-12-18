const test=require('node:test'),strict=require('node:assert/strict');
const V=require('../vitruvius-core.js');
const near=(x,y,d=1e-10)=>strict.ok(Math.abs(x-y)<d,`${x} ≠ ${y}`);

test('IX.7.1 shadow/height and equinoctial hours',()=>{
  strict.deepEqual(V.cities.map(c=>[c.s,c.g]),[[8,9],[3,4],[5,7],[9,11],[3,5]]);
  for(const c of V.cities){
    for (const lambda of [0,180]){
      const d=V.year(c.phi,lambda);
      near(d.noon,c.s/c.g);near(d.minutes,60);near(d.nightMinutes,60);
      near(d.flow,1);near(V.point(d,6).solar,12);
    }
  }
});
test('Scaphe on a unit sphere, geometric horizon, equal shadows and water balance',()=>{
  for(const c of V.cities)for (const phi of [c.phi,c.lat]){
    for(let i=1;i<=365;i++){
      const a=V.angle(i),s=V.year(phi,a);
      strict.equal(s.mark,i);near(s.day+V.year(phi,a+180).day,24);
      near(s.minutes+s.nightMinutes,120);near(s.day*s.flow,12);
      near(V.point(s,0).z,0);near(V.point(s,12).z,0);
      const noon=V.point(s,6);near(noon.y/-noon.z,s.noon);
      for(let h=0;h<6;h++){
        const p=V.point(s,h),q=V.point(s,12-h);
        near(p.x,-q.x);near(p.y,q.y);near(p.z,q.z);
        near(Math.hypot(p.x,p.y,p.z),1);
        strict.ok(p.x<0 && p.z<1e-10);
      }
    }
  }
});
test('IX.7.4 and IX.8.13–15 northern seasons',()=>{
  const p=V.cities[0].phi, summer=V.year(p,90),winter=V.year(p,270);
  near(summer.dec,24);near(winter.dec,-24);near(summer.day,15.1084411782);
  strict.ok(summer.minutes>60 && winter.minutes<60 && summer.flow<1 && winter.flow>1);
  strict.equal(V.annualCSV(p).trim().split('\r\n').length,366);
  for (const i of [0,366,1.1])strict.throws(()=>V.angle(i));
  strict.throws(()=>V.year(80,0));strict.throws(()=>V.year(40,NaN));
  strict.throws(()=>V.point(summer,13));strict.throws(()=>V.dxf(summer,0));
});
test('DXF in metres with 3D polylines for rim, three seasons, eleven hours, chosen date',()=>{
  const lines=V.dxf(V.year(36,119),0.7).trim().split('\r\n');
  strict.equal(lines[lines.indexOf('$INSUNITS')+2],'6');
  strict.equal(lines.filter(s=>s==='POLYLINE').length,16);
  strict.equal(lines.filter(s=>s==='SEQEND').length,16);
  const vertices=lines.reduce((n,t,i)=>{
    if(t!=='VERTEX')return n;
    const coords=lines.slice(i+1,i+21);
    const [x,y,z]=[10,20,30].map(code=>Number(coords[coords.indexOf(String(code))+1]));
    near(Math.hypot(x,y,z),0.7,1e-8);strict.ok(z<=1e-8);
    return n+1;
  },0);
  strict.equal(vertices,361+4*145+11*73);
});
test('X.7 schematic reverses piston positions and valve states at half a cycle',()=>{
  for(const a of [0,180,360])strict.equal(V.stroke(a).discharge,0);
  for(let a=1;a<180;a++){
    near(V.stroke(a).offset,-V.stroke(a+180).offset);
    strict.equal(V.stroke(a).discharge,-1);strict.equal(V.stroke(a+180).discharge,1);
  }
});

test('Same solar hour at both latitudes: directions, zenith, night and boundaries',()=>{
  const rome=V.cities[0].phi;
  near(V.shadow(rome,0,720,1.5).y,4/3);
  near(V.shadow(rome,0,720,1.5).bearing,0);
  const ba=V.shadow(-34.6037,0,720,1.5);
  near(ba.alt,55.3963);near(ba.y,-1.03492365819);near(ba.bearing,180);
  const zenith=V.shadow(-12,-12,720,2);
  strict.equal(zenith.length,0);strict.equal(zenith.bearing,null);
  for(const t of [0,360,1080])strict.equal(V.shadow(0,0,t,1).length,null);
  strict.equal(V.shadow(90,-24,720,1).length,null);
  near(V.shadow(0,0,540,1).bearing,270);near(V.shadow(0,0,900,1).bearing,90);
  for(const args of [[91,0,720,1],[0,25,720,1],[0,0,1440,1],[0,0,720,0],[NaN,0,720,1]])strict.throws(()=>V.shadow(...args));
});
test('Planar projection agrees with the sphere and preserves length units',()=>{
  for(const c of V.cities)for(const lambda of [0,90,140,270]){
    const s=V.year(c.phi,lambda);
    for(let h=1;h<12;h++){
      const p=V.point(s,h),ground=V.shadow(c.phi,s.dec,p.solar*60,1.8);
      near(ground.x,1.8*p.x/-p.z);near(ground.y,1.8*p.y/-p.z);
      near(ground.length*Math.tan(p.altitude*Math.PI/180),1.8);
    }
  }
});
test('Plan exports preserve current minute and omit undefined shadow vectors',()=>{
  const sites=[45,-45];
  const csv=V.planCSV(sites,0,721,1);
  strict.equal(csv.trim().split('\r\n').length,99);
  strict.equal(csv.match(/,721,/g).length,2);
  strict.ok(!/NaN|Infinity|null/.test(csv));
  const drawing=V.planDXF(sites,0,720,1);
  strict.equal(drawing.split('\r\n').filter(x=>x==='LINE').length,3);
  strict.ok(drawing.includes('21\r\n-1.000000000000'));
  strict.throws(()=>V.planDXF(sites,0,0,1));
});
