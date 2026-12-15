/* The cover is geocentric. Dates and principal phase times use UTC. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const es = window.HeliosLanguage === 'es';
  const t = (en,sp) => es ? sp : en;
  const C = window.HeliosLunar;
  const name = i => C.phases[i][es ? 1 : 0];
  const locale = es ? 'es-ES' : 'en-GB';
  const date = (value,opts) => new Intl.DateTimeFormat(locale,{...opts,timeZone:'UTC'}).format(value);
  const fixed = (value,n) => value.toFixed(n).replace('.',es ? ',' : '.');
  function paint(phase,illum) {
    const sign = phase<=180 ? 1 : -1, points = [];
    // Draw the bright area from the computed illuminated fraction.
    for (const factor of [1,1-2*illum]) for (let i=0;i<=48;i++) {
      const y = (factor===1 ? 1 : -1)*46*(i/24-1);
      const x = Math.sqrt(Math.max(0,46*46-y*y));
      points.push([50+sign*factor*x,50+y]);
    }
    $('frontMoonDisk').querySelector('polygon').setAttribute('points',points.map(p=>p.join(',')).join(' '));
  }
  function refresh() {
    try {
      const A = window.Astronomy, now = new Date(), day = now.toISOString().slice(0,10);
      const phase = A.MoonPhase(now), illum = A.Illumination('Moon',now).phase_fraction;
      const last = A.SearchMoonPhase(0,now,-40), next = A.SearchMoonQuarter(now);
      const clock = {hour:'2-digit',minute:'2-digit',hourCycle:'h23'};
      paint(phase,illum);
      $('frontMoonDate').textContent = date(now,{weekday:'long',day:'numeric',month:'long',year:'numeric'});
      $('frontMoonPhase').textContent = name(C.phaseIndex(phase));
      $('frontMoonIllum').textContent = fixed(illum*100,1)+'%';
      $('frontMoonAge').textContent = last ? fixed((+now-+last.date)/86400000,2)+t(' days',' días') : '—';
      $('frontMoonNext').textContent = name(next.quarter*2)+' · '+date(next.time.date,{day:'numeric',month:'short',...clock})+' UTC';
      $('frontMoonUpdated').textContent = t('Calculated at ','Calculado a las ')+date(now,clock)+' UTC · Astronomy Engine 2.1.19';
      const u = new URL('lunar.html',location.href);
      u.search = new URLSearchParams({year:day.slice(0,4),month:+day.slice(5,7),day,offset:0});
      if (es) u.searchParams.set('lang','es');
      $('frontMoonToday').href = u.href;
    } catch {
      $('frontMoonPhase').textContent = t('Lunar calculation unavailable','Cálculo lunar no disponible');
      $('frontMoonUpdated').textContent = t('See the annual calendar.','Consultá el calendario anual.');
      for (const id of ['frontMoonIllum','frontMoonAge','frontMoonNext']) $(id).textContent = '—';
      $('frontMoonDisk').querySelector('polygon').setAttribute('points','');
    }
  }
  refresh();
  setInterval(()=>{if (!document.hidden) refresh();},60000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
})();
