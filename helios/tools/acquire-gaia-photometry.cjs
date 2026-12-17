/* Acquire an independent nearby Gaia DR3 photometry subset, never overwrite astrometric reference. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const S=require('../stellar-core.js'),A=require('../gaia-analysis.js');
const endpoint='https://gea.esac.esa.int/tap-server/tap/sync';
const query='SELECT TOP 10000 source_id,ra,dec,ref_epoch,pmra,pmdec,parallax,parallax_error,phot_g_mean_mag,phot_bp_mean_mag,phot_rp_mean_mag,ruwe,radial_velocity FROM gaiadr3.gaia_source WHERE parallax >= 10 AND parallax_over_error >= 10 AND ruwe > 0 AND ruwe <= 1.4 AND phot_g_mean_mag IS NOT NULL AND phot_bp_mean_mag IS NOT NULL AND phot_rp_mean_mag IS NOT NULL ORDER BY random_index';
(async()=>{const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({REQUEST:'doQuery',LANG:'ADQL',FORMAT:'csv',QUERY:query}),signal:AbortSignal.timeout(180000)});if(!r.ok)throw Error('ESA TAP HTTP '+r.status);
const raw=await r.text();if(raw.length>10000000)throw Error('Unexpected catalogue size');const rows=S.parse(raw);
if(rows.length<100||rows.length>10000||rows.some(x=>x.ref_epoch!==2016||!Number.isFinite(x.phot_g_mean_mag)||!Number.isFinite(x.phot_bp_mean_mag)||!Number.isFinite(x.phot_rp_mean_mag)||!Number.isFinite(x.parallax)||x.parallax<10||!Number.isFinite(x.parallax_error)||x.parallax_error<=0||x.parallax/x.parallax_error<9.99999||!Number.isFinite(x.ruwe)||x.ruwe<=0||x.ruwe>1.4))throw Error('Unexpected archive selection');
const analysis=A.analyze(rows,{snr:10,ruwe:1.4,maxPc:100});if(analysis.counts.colour<.99*rows.length)throw Error('Incomplete photometric sample');
const out=process.argv[2]||'gaia-photometry';fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'gaia-photometry.csv'),raw);
const manifest={release:'Gaia DR3',endpoint,query,acquired:new Date().toISOString(),rows:rows.length,sha256:crypto.createHash('sha256').update(raw).digest('hex'),selection:'Capped deterministic random_index-ordered subset selected by measured parallax >= 10 mas, parallax S/N >= 10, RUWE <= 1.4 and finite G/BP/RP; not volume complete or an unbiased census. No extinction or parallax zero-point correction.',credit:'ESA Gaia DPAC',analysis:analysis.counts};
fs.writeFileSync(path.join(out,'gaia-photometry.manifest.json'),JSON.stringify(manifest,null,2)+'\n');console.log(JSON.stringify(manifest,null,2));})().catch(e=>{console.error(e);process.exitCode=1});
