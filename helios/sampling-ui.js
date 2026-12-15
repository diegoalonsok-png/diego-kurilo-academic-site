(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const es = document.documentElement.lang === 'es';
  const t = (en,spanish) => es ? spanish : en;
  const rows = [...$('pairs').tBodies[0].rows];
  const group = document.querySelector('.metrics');
  const url = new URL(location.href);
  const buttons = [...group.querySelectorAll('button')];
  const notes = {
    rms: t('RMS across all dates. Nine of ten bodies have a larger RMS in B. Neptune is the exception.',
      'RMS de todas las fechas. En 9 de los 10 astros el RMS es mayor en B. La excepción es Neptuno.'),
    max: t('Largest separation for each body. All ten maxima are larger in B. Saturn reaches 20.002″ on 1 January 1950.',
      'Mayor separación por astro. Los diez máximos son mayores en B. Saturno alcanza 20,002″ el 1 de enero de 1950.'),
    reduced: t('RMS after omitting the largest separation for each body in each sample. A retains seven dates and B nine. For Mars the RMS in B falls to 1.872″.',
      'RMS tras quitar el máximo de cada astro en cada muestra. Quedan siete fechas en A y nueve en B. En Marte el RMS de B baja a 1,872″.')
  };
  function draw(stat) {
    const limit = stat === 'max' ? 24 : 16;
    for (const [i,span] of [...$('ruler').children].entries()) span.textContent = i*limit/4+(i===4?'″':'');
    for (const button of buttons) button.setAttribute('aria-pressed',String(stat===button.dataset.stat));
    for (const row of rows) {
      const line = row.querySelector('.plot div');
      for (const [i,key] of ['a','b'].entries()) {
        const value = Number(row.getAttribute('data-'+key+'-'+stat));
        line.style.setProperty('--'+key,(100*value/limit)+'%');
        const link = row.cells[2+i].querySelector('a');
        link.textContent = value.toFixed(3).replace('.',es?',':'.');
        link.setAttribute('aria-label',row.cells[0].textContent+' · '+key.toUpperCase()+' · '+link.textContent+'″ · '+
          t('Inspect dates','Examinar fechas'));
      }
    }
    $('fig-status').textContent = notes[stat];
  }
  draw(buttons.some(b=>b.dataset.stat===url.searchParams.get('stat')) ? url.searchParams.get('stat') : 'rms');
  for (const button of buttons) button.onclick = () => {
    const key = button.dataset.stat;
    draw(key);
    const current = new URL(location.href);
    if (key==='rms') current.searchParams.delete('stat');
    else current.searchParams.set('stat',key);
    history.replaceState(null,'',current);
    for (const a of document.querySelectorAll('.toc a,.helios-nav a[href*="#cite"],.helios-languages a')) {
      const link = new URL(a.href);
      if (key==='rms') link.searchParams.delete('stat');
      else link.searchParams.set('stat',key);
      a.href = link.href;
    }
  };
  group.hidden = false;
  $('printPaper').hidden = false;
  $('printPaper').onclick = () => window.print();
  // Keep the static figure usable before the optional numerical libraries have loaded.
  const dependencies = ['vendor/astronomy.browser.min.js','science-core.js?v=2','validation.js?v=1','sampling.js?v=1'];
  const loaded = new Set();
  async function load(path) {
    if (loaded.has(path)) return;
    await new Promise((resolve,reject) => {
      const script = document.createElement('script');
      script.src = path;
      script.onload = () => { loaded.add(path); resolve(); };
      script.onerror = () => { script.remove(); reject(Error(path)); };
      document.head.append(script);
    });
  }
  const verify = $('verify'), output = $('verification');
  verify.hidden = false;
  verify.onclick = async () => {
    verify.disabled = true;
    output.textContent = t('Checking source hashes and recalculating…','Comprobando huellas y recalculando…');
    try {
      for(const path of dependencies) await load(path);
      const responses = new Map();
      async function read(path) {
        if(!responses.has(path)) responses.set(path,fetch(path,{cache:'no-cache',signal:AbortSignal.timeout(20000)})
          .then(r=>{if(!r.ok)throw Error(path+' · HTTP '+r.status);return r.text()}));
        return responses.get(path);
      }
      const {data} = await window.HeliosSampling.reproduce(read);
      if (data.length !== rows.length) throw Error('N');
      for (const body of data) {
        const row = rows.find(r=>r.dataset.naif === body.id);
        for(const [key,sample] of [['a',body.daily],['b',body.decades]]) {
          for(const k of ['rms','max','reduced']) {
            const value = row?.getAttribute('data-'+key+'-'+k);
            if(!value || !(Math.abs(Number(value)-sample[k])<1e-6)) throw Error(body.id+' · '+k);
          }
        }
      }
      output.textContent = t('Verified 180 vector pairs. All 60 statistics agree within 0.000001″.',
        'Se verificaron 180 pares de vectores. Las 60 medidas coinciden con una tolerancia de 0,000001″.');
    } catch(error) {
      output.textContent = t('Verification incomplete. The figure still shows the published values. ',
        'Verificación incompleta. La figura conserva los valores publicados. ')+error.message;
    } finally { verify.disabled = false; }
  };
})();
