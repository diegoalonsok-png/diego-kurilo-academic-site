/* De architectura IX.7–8. Ideal geometry, independent of calendar dates and civil time. */
(function (root) {
  'use strict';
  const deg = Math.PI / 180;
  // Numerators are SHADOW lengths. Coordinates are representative modern latitudes only.
  const cities = [
    ['Roma',       8, 9, 41.8902],
    ['Athenae',    3, 4, 37.9715],
    ['Rhodus',     5, 7, 36.44],
    ['Tarentum',   9,11, 40.47],
    ['Alexandria', 3, 5, 31.2001]
  ].map(([name, s, g, lat]) => Object.freeze({name, s, g, lat, phi:Math.atan(s/g)/deg}));
  const tilt = 360/15;  // IX.7.4, an ideal arc on either side of the equinoctial ray.
  const wrap = a => (a % 360 + 360) % 360;
  function angle(mark) {
    if (!Number.isInteger(mark) || mark < 1 || mark > 365) throw new RangeError('Mark 1–365');
    return (mark - 1) * 360 / 365;
  }
  function year(phi, lambda) {
    if (![phi,lambda].every(Number.isFinite) || Math.abs(phi) >= 90 - tilt)
      throw new RangeError('Two horizon crossings required');
    const p = phi*deg, d = Math.asin(Math.sin(tilt*deg)*Math.sin(lambda*deg));
    const h0 = Math.acos(-Math.tan(p)*Math.tan(d));
    const day = 2*h0/deg/15;
    return {phi, lambda:wrap(lambda), dec:d/deg, h0, day, minutes:day*5, nightMinutes:(24-day)*5,
      noon:Math.tan(p-d), flow:12/day, mark:1 + Math.round(wrap(lambda)*365/360)%365};
  }
  // t counts elapsed twelfths of daylight. Unit vector from central nodus to bowl,
  // east, north, up. At sunrise and sunset the tip is on the rim.
  function point(state,t) {
    if (!Number.isFinite(t) || t<0 || t>12) throw new RangeError('Temporal hour 0–12');
    const h = state.h0*(t/6-1), p = state.phi*deg, d = state.dec*deg;
    const c = Math.cos(d)*Math.cos(h);
    const x = Math.cos(d)*Math.sin(h);
    const y = Math.sin(p)*c-Math.cos(p)*Math.sin(d);
    const z = -Math.sin(p)*Math.sin(d)-Math.cos(p)*c;
    return {x,y,z,solar:12+h/deg/15, altitude:Math.asin(Math.min(1,Math.max(0,-z)))/deg};
  }
  const sample = (n,fn) => Array.from({length:n+1},(_,i)=>fn(i/n));
  function curves(phi) {
    const stations=sample(72,u=>year(phi,-90+180*u));
    return [
      ...[0,90,270].map((l,i)=>({layer:['AEQUINOCTIUM','SOLSTITIUM','BRUMA'][i],
        pts:sample(144,u=>point(year(phi,l),12*u))})),
      ...Array.from({length:11},(_,i)=>({layer:'HORAE',pts:stations.map(s=>point(s,i+1))}))
    ];
  }
  function annualCSV(phi) {
    const rows = ['model,latitude_deg,tilt_deg,mark,angle_from_equinox_deg,declination_deg,day_h,day_hour_min,night_hour_min,noon_shadow_per_height,flow_per_equinox'];
    for(let i=1;i<=365;i++){
      const s=year(phi,angle(i));
      rows.push(['HELIOS_IX_ideal',phi.toFixed(6),tilt,i,...[s.lambda,s.dec,s.day,s.minutes,
        s.nightMinutes,s.noon,s.flow].map(n=>n.toFixed(6))].join(','));
    }
    return rows.join('\r\n')+'\r\n';
  }
  // A wire drawing in metres at full scale, XYZ = east, north, up. One 3D polyline per curve.
  function dxf(state,radius) {
    if (!Number.isFinite(radius) || radius<=0) throw new RangeError('Radius must be positive');
    const paths = [{layer:'LIMBUS',pts:sample(360,u=>({x:Math.cos(2*Math.PI*u),y:Math.sin(2*Math.PI*u),z:0}))},
      ...curves(state.phi), {layer:'DIES',pts:sample(144,u=>point(state,12*u))}];
    const layers = {LIMBUS:7,AEQUINOCTIUM:3,SOLSTITIUM:2,BRUMA:4,HORAE:8,DIES:1};
    const a=[0,'SECTION',2,'HEADER',9,'$ACADVER',1,'AC1015',9,'$INSUNITS',70,6,0,'ENDSEC',
      0,'SECTION',2,'TABLES',0,'TABLE',2,'LAYER',70,Object.keys(layers).length];
    for (const [key,col] of Object.entries(layers))
      a.push(0,'LAYER',100,'AcDbSymbolTableRecord',100,'AcDbLayerTableRecord',2,key,70,0,62,col,6,'CONTINUOUS');
    a.push(0,'ENDTAB',0,'ENDSEC',0,'SECTION',2,'ENTITIES');
    for(const {layer,pts} of paths){
      a.push(0,'POLYLINE',100,'AcDbEntity',8,layer,100,'AcDb3dPolyline',66,1,10,0,20,0,30,0,70,8);
      for(const {x,y,z} of pts)
        a.push(0,'VERTEX',100,'AcDbEntity',8,layer,100,'AcDbVertex',100,'AcDb3dPolylineVertex',
          10,(radius*x).toFixed(9),20,(radius*y).toFixed(9),30,(radius*z).toFixed(9),70,32);
      a.push(0,'SEQEND',100,'AcDbEntity',8,layer);
    }
    return [...a,0,'ENDSEC',0,'EOF',''].join('\r\n');
  }
  function stroke(degrees) {
    if (!Number.isFinite(degrees)) throw new RangeError('Finite drive phase required');
    const a=wrap(degrees), offset=Math.cos(a*deg);
    const side=a===0||a===180 ? 0 : a<180 ? -1 : 1;
    // Positive offset means the left piston is up. During the first half it descends.
    return {offset,discharge:side};
  }
  // Project the shadow of an upright pole on a level plane. The time here
  // is local apparent solar time at both sites, not a UTC instant.
  function shadow(phi, dec, minutes, height) {
    if (![phi,dec,minutes,height].every(Number.isFinite) || Math.abs(phi)>90 ||
        Math.abs(dec)>tilt+1e-10 || minutes<0 || minutes>=1440 || height<=0)
      throw new RangeError('Invalid shadow input');
    const p=phi*deg, d=dec*deg, h=(minutes/4-180)*deg;
    const u=Math.cos(d)*Math.cos(h);
    const up=Math.sin(p)*Math.sin(d)+Math.cos(p)*u;
    const alt=Math.asin(Math.max(-1,Math.min(1,up)))/deg;
    // A horizontal ray has no finite intersection with the plane.
    if (up<=1e-12) return {alt,x:null,y:null,length:null,bearing:null};
    const x=height*Math.cos(d)*Math.sin(h)/up;
    const y=height*(Math.sin(p)*u-Math.cos(p)*Math.sin(d))/up;
    const length=Math.hypot(x,y);
    if (length<height*1e-12) return {alt,x:0,y:0,length:0,bearing:null};
    return {alt,x,y,length,bearing:wrap(Math.atan2(x,y)/deg)};
  }
  function planCSV(places,dec,minutes,height) {
    const rows=['site,latitude_deg,declination_deg,solar_minutes,gnomon_m,solar_altitude_deg,east_m,north_m,length_m,shadow_azimuth_deg'];
    const times=[...new Set([...Array.from({length:48},(_,i)=>i*30),minutes])].sort((a,b)=>a-b);
    for(const m of times) places.forEach((phi,i)=>{
      const s=shadow(phi,dec,m,height);
      rows.push([i+1,phi,dec.toFixed(8),m,height,...[s.alt,s.x,s.y,s.length,s.bearing].map(v=>v===null?'':v.toFixed(8))].join(','));
    });
    return rows.join('\r\n')+'\r\n';
  }
  // Both sites use the same origin and scale. The Z ordinate is zero for
  // all lines. Omit night-time and zero-length entities, even near zenith.
  function planDXF(places,dec,minutes,height) {
    const rays=places.map(phi=>shadow(phi,dec,minutes,height));
    if(!rays.some(r=>r.length>0))throw new RangeError('No drawable ray');
    const layers=['NORTH_1M','VITRUVIUS','SITE'];
    const a=[0,'SECTION',2,'HEADER',9,'$ACADVER',1,'AC1015',9,'$INSUNITS',70,6,0,'ENDSEC',
      0,'SECTION',2,'TABLES',0,'TABLE',2,'LAYER',70,layers.length];
    layers.forEach((key,i)=>a.push(0,'LAYER',100,'AcDbSymbolTableRecord',100,'AcDbLayerTableRecord',
       2,key,70,0,62,[8,2,4][i],6,'CONTINUOUS'));
    a.push(0,'ENDTAB',0,'ENDSEC',0,'SECTION',2,'ENTITIES');
    const ray=(i,x,y)=>a.push(0,'LINE',100,'AcDbEntity',8,layers[i],100,'AcDbLine',
      10,0,20,0,30,0,11,x.toFixed(12),21,y.toFixed(12),31,0);
    ray(0,0,1);
    rays.forEach((r,i)=>{if(r.length>0)ray(i+1,r.x,r.y);});
    return [...a,0,'ENDSEC',0,'EOF',''].join('\r\n');
  }
  const api=Object.freeze({shadow,planCSV,planDXF,stroke,cities:Object.freeze(cities),tilt,year,angle,point,curves,annualCSV,dxf});
  if (typeof module==='object' && module.exports) module.exports=api;
  else root.HeliosVitruvius=api;
})(globalThis);
