// HELIOS · Nuclear counts, neutral atoms and the fixed-A liquid-drop estimate.
(function () {
  'use strict';

  // The Z-dependent terms are -ac Z²/A^(1/3) and -aa (A-2Z)²/A.
  // Maximizing the smoothed binding energy varies Z and N together at fixed A.
  function optimum(a) {
    const k = 0.711 / (2 * 23.7);
    const ratio = 1 + k * a ** (2 / 3);
    const z = a / (1 + ratio);
    return { z, n: a - z, ratio };
  }

  function counts(z, a, charge = 0) {
    if (![z,a,charge].every(Number.isInteger) || z < 1 || z > 118 || a < z || Math.abs(charge) > 1) {
      throw new RangeError('Expected Z = 1…118, A ≥ Z and q/e = −1, 0 or +1');
    }
    const n = a - z;
    return { z, a, n, electrons: z - charge, charge, ratio: n / z, excess: n - z };
  }

  function csv(rows) {
    const lines = ['Z,symbol,A,N,electrons,q_over_e,N_minus_Z,N_over_Z,Z_star_fixed_A,N_star_fixed_A,N_over_Z_star_fixed_A'];
    for (const r of rows) {
      const m = optimum(r.a);
      lines.push([r.z, r.symbol, r.a, r.n, r.electrons, r.charge, r.excess, r.ratio, m.z, m.n, m.ratio].join(','));
    }
    return lines.join('\r\n') + '\r\n';
  }

  // The reference includes its original charge, even when the same nuclide
  // is selected again with a different electron count.
  function difference(current, reference) {
    return Object.fromEntries(['z','n','electrons','charge','ratio'].map(key =>
      [key, current[key] - reference[key]]));
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { counts, optimum, csv, difference };
    return;
  }

  const section = document.getElementById('oganesson');
  if (!section) return;
  const find = id => section.querySelector('#nb-' + id);
  const element = find('element'), isotope = find('isotope'), charge = find('charge');
  const chart = find('chart'), caption = find('caption');
  const languageButtons = section.querySelectorAll('[data-locale]');
  const modes = section.querySelectorAll('[data-view]');
  const presets = find('presets');
  // The two existing pyramids already share change events. Reuse their selection and
  // isotope ordering rather than keeping a third independent reference catalogue.
  const selectors = Array.from(document.querySelectorAll('.pyramid-isotope'));
  const esNames = `Hidrógeno Helio Litio Berilio Boro Carbono Nitrógeno Oxígeno Flúor Neón
    Sodio Magnesio Aluminio Silicio Fósforo Azufre Cloro Argón Potasio Calcio
    Escandio Titanio Vanadio Cromo Manganeso Hierro Cobalto Níquel Cobre Zinc
    Galio Germanio Arsénico Selenio Bromo Kriptón Rubidio Estroncio Itrio Circonio
    Niobio Molibdeno Tecnecio Rutenio Rodio Paladio Plata Cadmio Indio Estaño
    Antimonio Telurio Yodo Xenón Cesio Bario Lantano Cerio Praseodimio Neodimio
    Prometio Samario Europio Gadolinio Terbio Disprosio Holmio Erbio Tulio Iterbio
    Lutecio Hafnio Tantalio Wolframio Renio Osmio Iridio Platino Oro Mercurio
    Talio Plomo Bismuto Polonio Astato Radón Francio Radio Actinio Torio
    Protactinio Uranio Neptunio Plutonio Americio Curio Berkelio Californio Einstenio Fermio
    Mendelevio Nobelio Lawrencio Rutherfordio Dubnio Seaborgio Bohrio Hasio Meitnerio Darmstatio
    Roentgenio Copernicio Nihonio Flerovio Moscovio Livermorio Teneso Oganesón`.split(/\s+/);
  const requested = new URLSearchParams(location.search).get('lang') || navigator.language;
  let spanish = /^es\b/i.test(requested);
  let z = 118, view = 'ratio', points = [], reference = null;
  const t = (es, en) => spanish ? es : en;
  const fmt = (x, decimals = 3) => x.toFixed(decimals).replace('.', t(',', '.'));
  const sign = q => q === 0 ? '0' : q > 0 ? '+1' : '−1';
  const label = (a, symbol) => String(a).replace(/\d/g, n => '⁰¹²³⁴⁵⁶⁷⁸⁹'[n]) + symbol;
  const rows = () => selectors.map((s, i) => ({
    ...counts(+s.dataset.z, +s.value, +charge.value), symbol: profiles[i].symbol
  }));

  function setLanguage() {
    section.lang = t('es','en');
    for (const b of languageButtons) {
      b.setAttribute('aria-pressed', b.dataset.locale === section.lang);
    }
    element.replaceChildren(...profiles.map((d, i) =>
      new Option(`${d.z} · ${t(esNames[i],d.name)} (${d.symbol})`, d.z)));
    const charges = [t('Anión','Anion'), t('Neutro','Neutral'), t('Catión','Cation')];
    Array.from(charge.options).forEach((o,i) => { o.textContent = sign(i - 1) + ' · ' + charges[i]; });
    update();
  }

  function compare(current) {
    const pin = find('pin');
    pin.setAttribute('aria-expanded', String(!!reference));
    find('pair').hidden = !reference;
    const name = label(current.a, current.symbol);
    pin.textContent = reference ? t('Quitar referencia', 'Clear reference')
      : t('Fijar ' + name + ' para comparar', 'Pin ' + name + ' for comparison');
    find('hint').textContent = reference
      ? t('Cambia el elemento, el isótopo o la carga. La primera fila queda fija.',
          'Change the element, isotope or charge. The first row stays fixed.')
      : t('Guarda la selección actual como referencia para la siguiente.',
          'Keep the current selection as a reference for the next one.');
    if (!reference) return;
    const delta = difference(current,reference);
    const signed = (v,decimals=0) => (v > 0 ? '+' : '') + fmt(v,decimals).replace('-', '−');
    const record = r => [label(r.a,r.symbol),r.z,r.n,r.electrons,sign(r.charge),fmt(r.ratio)];
    const data = [record(reference),record(current),
      ['Δ',signed(delta.z),signed(delta.n),signed(delta.electrons),signed(delta.charge),signed(delta.ratio,3)]];
    find('values').replaceChildren(...data.map(row => {
      const tr = document.createElement('tr');
      row.forEach((value,i) => {
        const cell = document.createElement(i ? 'td' : 'th');
        if (!i) cell.scope = 'row';
        cell.textContent = value;
        tr.append(cell);
      });
      return tr;
    }));
    let note;
    if (!delta.z && !delta.n) {
      note = delta.electrons
        ? t('Mismo núcleo. Al cambiar la cantidad de electrones cambia la carga. N/Z se conserva.',
            'Same nucleus. Changing the electron count changes the charge. N/Z stays the same.')
        : t('Prueba a cambiar solo la carga para ver qué ocurre con los electrones.',
            'Try changing just the charge to see what happens to the electrons.');
    } else if (!delta.z) {
      note = t('Dos isótopos del mismo elemento. Los protones se conservan y cambia la cantidad de neutrones.',
               'Two isotopes of the same element. The proton count stays fixed and the neutron count changes.');
    } else if (delta.n * delta.ratio < 0) {
      const more = delta.n > 0 ? current : reference;
      note = label(more.a,more.symbol) + t(' tiene más neutrones, pero menos neutrones por protón.',
                                         ' has more neutrons, but fewer neutrons per proton.');
    } else {
      note = t('N cuenta neutrones. N/Z indica cuántos hay por cada protón.',
               'N counts neutrons. N/Z gives the number of neutrons per proton.');
    }
    find('difference').textContent = t('Δ = selección actual − referencia. ','Δ = current selection − reference. ') + note;
  }

  function update() {
    const selected = selectors[z - 1];
    element.value = String(z);
    if (isotope.dataset.z !== String(z)) {
      isotope.replaceChildren(...Array.from(selected.options, o => new Option(o.textContent, o.value)));
      isotope.dataset.z = z;
      isotope.disabled = isotope.length === 1;
    }
    isotope.value = selected.value;
    const r = rows()[z - 1];
    find('nuclide').textContent = label(r.a,r.symbol);
    find('state').textContent = r.charge ? `q = ${sign(r.charge)}e` : t('Átomo neutro','Neutral atom');
    const scale = Math.max(z, r.n, r.electrons);
    for (const [id, value] of [['p',z], ['e',r.electrons], ['n',r.n]]) {
      find(id).textContent = value;
      find(id).parentNode.style.setProperty('--pct', 100 * value / scale + '%');
    }
    find('ratio').textContent = fmt(r.ratio);
    find('excess').textContent = String(r.excess).replace('-','−');
    find('math').textContent = `N = ${r.a} − ${z} = ${r.n}\nq/e = ${z} − ${r.electrons} = ${sign(r.charge)}`;
    presets.querySelectorAll('button').forEach(b => {
      b.setAttribute('aria-pressed', +b.dataset.z === z && +b.dataset.a === r.a);
    });
    compare(r);
    draw();
  }

  function draw() {
    const width = chart.clientWidth, height = chart.clientHeight;
    if (!width || !height) return;
    const data = rows(), current = data[z-1];
    const mass = view === 'mass', count = view === 'count';
    const left = 36, right = width-17, top = 25, bottom = height-37;
    const xmax = mass ? 294 : 118, ymax = count ? 180 : 1.8;
    const x = value => left + (value-1)/(xmax-1)*(right-left);
    const y = value => bottom - value/ymax*(bottom-top);
    const ticks = width < 450 ? (mass ? [1,100,200,294] : [1,30,60,90,118])
                              : (mass ? [1,50,100,150,200,250,294] : [1,20,40,60,80,100,118]);
    const axis = mass ? t('Número de masa A','Mass number A') : t('Protones Z','Protons Z');
    const ordinate = count ? 'N' : 'N/Z';
    chart.setAttribute('viewBox',`0 0 ${width} ${height}`);
    chart.setAttribute('aria-label',`${ordinate} · ${axis} · ${label(current.a,current.symbol)} · ${count ? current.n : fmt(current.ratio)}`);
    const svg = [`<text x="${left}" y="13" class="nb-tick-label">${ordinate}</text>`];
    for (const v of count ? [0,40,80,120,160] : [0,0.5,1,1.5]) {
      svg.push(`<path d="M${left} ${y(v)}H${right}" stroke="#d8e2e7"/>
        <text x="${left-8}" y="${y(v)+4}" text-anchor="end">${v%1 ? fmt(v,1) : v}</text>`);
    }
    for (const v of ticks) {
      svg.push(`<path d="M${x(v)} ${bottom}v4" stroke="#97a8b3"/>
        <text x="${x(v)}" y="${bottom+17}" text-anchor="middle">${v}</text>`);
    }
    svg.push(`<text x="${(left+right)/2}" y="${height-1}" text-anchor="middle" class="nb-tick-label">${axis}</text>`);
    if (mass) {
      const curve = [];
      for (let a = 20; a <= xmax; a++) curve.push(`${x(a)},${y(optimum(a).ratio)}`);
      svg.push(`<polyline points="${curve.join(' ')}" fill="none" stroke="#087873" stroke-width="2.4"/>`);
      const m = optimum(current.a);
      if (current.a >= 20) {
        svg.push(`<path d="M${x(current.a)} ${y(current.ratio)}V${y(m.ratio)}" stroke="#087873" stroke-dasharray="2 2"/>
          <circle cx="${x(current.a)}" cy="${y(m.ratio)}" r="4" fill="white" stroke="#087873" stroke-width="2"/>`);
      }
      const comparison = current.a < 20
        ? t('Se omite la curva para A < 20 por las limitaciones en núcleos ligeros.','The curve is omitted for A < 20 because the model is poor for light nuclei.')
        : `A = ${current.a} → Z* ≈ ${fmt(m.z,2)}, N* ≈ ${fmt(m.n,2)}, (N/Z)* ≈ ${fmt(m.ratio)}.`;
      caption.innerHTML = `<b>${t('Curva verde · Gota líquida a A fijo.','Green curve · Liquid drop at fixed A.')}</b> ${comparison} <a href="#nb-model">${t('Ver fórmula','See formula')}</a>`;
    } else {
      svg.push(`<path d="M${left} ${y(1)}L${right} ${y(count ? xmax : 1)}" stroke="#087873" stroke-dasharray="5 4" stroke-width="1.6"/>`);
      caption.innerHTML = `<b>${t('Línea discontinua · N = Z.','Dashed line · N = Z.')}</b> ` +
        (count ? t('La altura de cada punto indica cuántos neutrones hay en el núcleo.','The height of each point gives the neutron count in the nucleus.')
          : t('Por encima de 1 hay más neutrones que protones. En ¹H la razón es cero.','Above 1 there are more neutrons than protons. For ¹H the ratio is zero.'));
    }
    points = data.map(r => ({z:r.z, x:x(mass ? r.a : r.z), y:y(count ? r.n : r.ratio)}));
    const selected = points[z - 1];
    svg.push(`<path d="M${selected.x} ${selected.y}V${bottom}" stroke="#bd6841" stroke-dasharray="2 3"/>`);
    data.forEach((r,i) => {
      const p = points[i];
      svg.push(`<circle data-point="${r.z}" cx="${p.x}" cy="${p.y}" r="${width < 450 ? 2.1 : 3}" fill="#284f75" fill-opacity=".84">
        <title>${label(r.a,r.symbol)} · Z = ${r.z} · N = ${r.n} · N/Z = ${fmt(r.ratio)}</title></circle>`);
    });
    const flip = selected.x > (left+right)/2;
    // Keep the callout outside the band of nuclides and within the plotting frame.
    const above = count ? selected.y >= top + 36 : current.ratio < 0.8;
    const calloutY = selected.y + (above ? -24 : 34);
    svg.push(`<circle cx="${selected.x}" cy="${selected.y}" r="6" stroke="white" stroke-width="2" fill="#b8491e"/>
      <text x="${selected.x + (flip ? -5 : 5)}" y="${calloutY}" class="nb-annotation" text-anchor="${flip?'end':'start'}">${label(current.a,current.symbol)} · ${count?current.n:fmt(current.ratio)}</text>`);
    chart.innerHTML = svg.join('');
  }

  function select(nextZ, mass) {
    z = nextZ;
    const s = selectors[z - 1];
    if (mass && +s.value !== mass) {
      s.value = String(mass);
      s.dispatchEvent(new Event('change'));
    } else update();
  }

  find('pin').addEventListener('click', () => {
    const current = rows()[z-1];
    reference = reference ? null : current;
    compare(current);
  });
  for (const tr of section.querySelectorAll('#nb-table tbody tr')) {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.z = tr.cells[2].textContent;
    b.dataset.a = tr.cells[1].textContent;
    b.textContent = tr.cells[0].textContent;
    b.addEventListener('click', () => select(+b.dataset.z, +b.dataset.a));
    presets.append(b);
  }
  selectors.forEach(s => s.addEventListener('change', () => select(+s.dataset.z)));
  element.addEventListener('change', () => select(+element.value));
  isotope.addEventListener('change', () => select(z, +isotope.value));
  charge.addEventListener('change', update);
  modes.forEach(b => b.addEventListener('click', () => {
    view = b.dataset.view;
    modes.forEach(btn => btn.setAttribute('aria-pressed', btn === b));
    draw();
  }));
  languageButtons.forEach(b => b.addEventListener('click', () => {
    spanish = b.dataset.locale === 'es';
    setLanguage();
  }));
  chart.addEventListener('click', e => {
    const { left, top } = chart.getBoundingClientRect();
    const distance = p => Math.hypot(p.x - e.clientX + left, p.y - e.clientY + top);
    const nearest = points.reduce((a,b) => distance(a) <= distance(b) ? a : b);
    if (distance(nearest) < 22) select(nearest.z);
  });
  caption.addEventListener('click', e => {
    if (e.target.closest('a')) find('model').open = true;
  });
  document.addEventListener('click', e => {
    const link = e.target.closest('[data-nb-z]');
    if (!link) return;
    const dialog = link.closest('dialog');
    if (dialog) dialog.close();
    charge.value = '0';
    if (link.lang) spanish = link.lang === 'es';
    z = +link.dataset.nbZ;
    setLanguage();
    section.focus({preventScroll:true});
  });
  find('export').addEventListener('click', () => {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([csv(rows())], {type:'text/csv;charset=utf-8'}));
    link.download = 'helios-neutron-balance.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1500);
  });
  find('lab').hidden = false;
  section.querySelector('.nb-languages').hidden = false;
  setLanguage();
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(draw).observe(chart);
  else window.addEventListener('resize',draw);
})();
