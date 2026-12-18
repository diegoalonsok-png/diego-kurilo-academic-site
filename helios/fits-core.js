/* Bounded FITS primary 2D uncompressed image reader. Big endian, physical scaling. */
(function(root){'use strict';
/* Strict ICRS TAN WCS subset; unsupported headers do not prevent image inspection. */
function wcsFromHeader(v){
 const own=k=>Object.hasOwn(v,k), keys=Object.keys(v);
 if(!keys.some(k=>/^(CTYPE|CRPIX|CRVAL|CD[12]_|PC[12]_|CDELT|RADESYS)/.test(k)))return {status:'absent'};
 try{
  const str=k=>{const m=/^'([^']*)'$/.exec(v[k]||'');if(!m)throw Error('Invalid or missing '+k);return m[1].trim()};
  const num=(k,def)=>{if(!own(k)&&def!==undefined)return def;const raw=v[k];if(!raw||!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[ED][+-]?\d+)?$/i.test(raw))throw Error('Invalid or missing '+k);const value=Number(raw.replace(/D/i,'E'));if(!Number.isFinite(value))throw Error('Invalid '+k);return value};
  if(str('CTYPE1')!=='RA---TAN'||str('CTYPE2')!=='DEC--TAN')throw Error('Only RA---TAN / DEC--TAN primary axes');
  if(str('RADESYS')!=='ICRS')throw Error('Explicit RADESYS=ICRS required');
  for(const k of ['CUNIT1','CUNIT2'])if(own(k)&&str(k)!=='deg')throw Error('Only degree units');
  if(num('WCSAXES',2)!==2||num('LONPOLE',180)!==180||num('LATPOLE',90)!==90)throw Error('Unsupported WCS axes or pole convention');
  if(keys.some(k=>/^(PV\d+_|PS\d+_|CROTA|CPDIS|CQDIS|DP\d|DQ\d|D2IM|DET2IM|A_ORDER|B_ORDER|AP_ORDER|BP_ORDER|A_\d|B_\d|AP_\d|BP_\d|LTM|LTV|SIP|WAT)/.test(k)))throw Error('Distortions or legacy transformations unsupported');
  const crpix=[num('CRPIX1'),num('CRPIX2')],crval=[num('CRVAL1'),num('CRVAL2')];
  if(crval[0]<0||crval[0]>=360||Math.abs(crval[1])>=90)throw Error('Reference direction outside supported range');
  const cd=keys.some(k=>/^CD[12]_[12]$/.test(k)),pc=keys.some(k=>/^PC[12]_[12]$/.test(k));
  if(cd&&pc)throw Error('Conflicting CD and PC matrices');
  const matrix=cd?[[num('CD1_1',0),num('CD1_2',0)],[num('CD2_1',0),num('CD2_2',0)]]:[[num('CDELT1')*num('PC1_1',1),num('CDELT1')*num('PC1_2',0)],[num('CDELT2')*num('PC2_1',0),num('CDELT2')*num('PC2_2',1)]];
  const [[a,b],[c,d]]=matrix,det=a*d-b*c;if(!Number.isFinite(det)||Math.abs(det)<1e-30)throw Error('Singular or degenerate WCS matrix');
  return {status:'available',frame:'ICRS',projection:'TAN',pixel_origin:1,crpix,crval_deg:crval,matrix_deg_per_pixel:matrix,linear_convention:cd?'CD':'PC+CDELT',distortion_model:'none_supported',calibration_verified:false};
 }catch(e){return {status:'unsupported',reason:e.message}}
}
function pixelToSky(w,x,y){
 if(w?.status!=='available'||![x,y].every(Number.isFinite))throw Error('Available TAN WCS and finite FITS pixel required');
 const rad=Math.PI/180,dx=x-w.crpix[0],dy=y-w.crpix[1],[[a,b],[c,d]]=w.matrix_deg_per_pixel,xi=(a*dx+b*dy)*rad,eta=(c*dx+d*dy)*rad;
 if(!Number.isFinite(xi)||!Number.isFinite(eta))throw Error('WCS numeric overflow');
 const ra0=w.crval_deg[0]*rad,dec0=w.crval_deg[1]*rad,q=Math.cos(dec0)-eta*Math.sin(dec0);
 return {ra_deg:((ra0+Math.atan2(xi,q))/rad%360+360)%360,dec_deg:Math.atan2(Math.sin(dec0)+eta*Math.cos(dec0),Math.hypot(q,xi))/rad,frame:'ICRS'};
}
function headerValue(card){const raw=card.slice(10);let quoted=false;for(let i=0;i<raw.length;i++){if(raw[i]==="'"){if(quoted&&raw[i+1]==="'"){i++;continue}quoted=!quoted;}else if(raw[i]==='/'&&!quoted)return raw.slice(0,i).trim();}return raw.trim();}
function parse(buffer){if(!(buffer instanceof ArrayBuffer)||buffer.byteLength<2880||buffer.byteLength>33554432)throw Error('FITS file must be 2880 bytes–32 MiB');const bytes=new Uint8Array(buffer),view=new DataView(buffer),dec=new TextDecoder('ascii'),cards=[],values={};let end=-1;for(let i=0;i+80<=Math.min(bytes.length,288000);i+=80){const card=dec.decode(bytes.subarray(i,i+80));cards.push(card);const key=card.slice(0,8).trim();if(key==='END'){end=i+80;break}if(card.slice(8,10)==='= '){if(Object.hasOwn(values,key))throw Error('Duplicate FITS keyword '+key);values[key]=headerValue(card);}}if(end<0||values.SIMPLE!=='T')throw Error('Missing SIMPLE or END');const num=(key,def)=>{if(values[key]===undefined&&def!==undefined)return def;const raw=values[key];if(!raw||!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[ED][+-]?\d+)?$/i.test(raw))throw Error('Invalid '+key);const v=Number(raw.replace(/D/i,'E'));if(!Number.isFinite(v))throw Error('Invalid '+key);return v;};const bit=num('BITPIX'),naxis=num('NAXIS'),w=num('NAXIS1'),h=num('NAXIS2');if(naxis!==2||![8,16,32,-32,-64].includes(bit)||!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1||w*h>4000000||values.GROUPS==='T')throw Error('Only uncompressed 2D primary images, supported BITPIX, at most 4 million pixels');const offset=Math.ceil(end/2880)*2880,step=Math.abs(bit)/8,needed=offset+w*h*step;if(Math.ceil(needed/2880)*2880>buffer.byteLength)throw Error('Truncated FITS data or padding');const scale=num('BSCALE',1),zero=num('BZERO',0),blank=bit>0&&values.BLANK!==undefined?num('BLANK'):null;if(blank!==null&&!Number.isInteger(blank))throw Error('Invalid BLANK');const pixels=new Float64Array(w*h);let n=0,mean=0,m2=0,min=Infinity,max=-Infinity;for(let j=0;j<pixels.length;j++){const p=offset+j*step,v=bit===8?view.getUint8(p):bit===16?view.getInt16(p):bit===32?view.getInt32(p):bit===-32?view.getFloat32(p):view.getFloat64(p),x=v===blank?NaN:v*scale+zero;pixels[j]=Number.isFinite(x)?x:NaN;if(!Number.isFinite(x))continue;n++;const delta=x-mean;mean+=delta/n;m2+=delta*(x-mean);min=Math.min(min,x);max=Math.max(max,x);}if(!n||![mean,m2,min,max].every(Number.isFinite))throw Error('No finite usable pixels or numeric overflow');return {w,h,bit,scale,zero,blank,pixels,cards,bunit:values.BUNIT?.match(/^'((?:[^']|'')*)'$/)?.[1].replace(/''/g,"'").trim()??null,wcs:wcsFromHeader(values),n,invalid:pixels.length-n,min,max,mean,std:Math.sqrt(Math.max(0,m2/n))};}
const api={parse,pixelToSky};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HeliosFITS=api;
})(typeof window!=='undefined'?window:globalThis);
