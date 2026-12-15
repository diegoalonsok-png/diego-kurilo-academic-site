/* An explicit save keeps a copy in this origin's local storage. No background collection. */
(() => {
  'use strict';
  const id = key => document.getElementById(key);
  const book = id('observationBook'), list = id('bookEntries'), target = id('bookTarget');
  const status = id('bookStatus'), note = id('bookNote');
  const key = 'helios.planetarium.observations.1';
  const es = window.HeliosLanguage === 'es', t = (en,sp) => es ? sp : en;
  const objects = [...planets.filter(p=>p.key!=='Earth'),...moons];
  const name = obj => es ? obj.name : obj.key.replace('moon-','').replace(/^./,x=>x.toUpperCase());
  for (const obj of objects) target.add(new Option(name(obj),obj.key));
  const format = new Intl.NumberFormat(es?'es-ES':'en-GB',{maximumFractionDigits:3});
  const unavailable = t('Local storage unavailable. Export the current state from the ephemeris table.',
    'El almacenamiento local no está disponible. Exportá el estado actual desde la tabla de efemérides.');
  let entries = [], removed;
  function read() {
    const data = JSON.parse(localStorage.getItem(key)||'[]');
    if(!Array.isArray(data) || !data.every(e=>typeof e?.id==='string' && typeof e.text==='string' &&
      objects.some(o=>o.key===e.body) && e.state?.observer && e.state?.layers &&
      Array.isArray(e.state.objects) && e.state.objects.some(o=>o.id===e.body))) throw Error('Invalid observation');
    return data;
  }
  function change(fn,message) {
    try {
      const next = fn(read());
      localStorage.setItem(key,JSON.stringify(next));
      entries = next;
      renderList();
      status.textContent = message;
      return true;
    } catch {
      status.textContent = unavailable;
      return false;
    }
  }
  // Restore in place so a saved location never has to travel through a URL.
  function restore(state,body) {
    const when = Date.parse(state.dateUTC), site = state.observer;
    try {
      if (![when,site.latitude,site.longitude,site.heightM].every(Number.isFinite) ||
          Math.abs(site.latitude)>90 || Math.abs(site.longitude)>180 ||
          !['sky','ground','solar','orbit3d','equatorial'].includes(state.mode)) throw Error();
      new Intl.DateTimeFormat('en',{timeZone:state.timezone});
      if(timer) id('play').click();
      id('lat').value = site.latitude;
      id('lon').value = site.longitude;
      id('height').value = site.heightM;
      id('tz').value = state.timezone;
      id('city').value = '';
      id('observatorySelect').value = '';
      id('observatoryInfo').textContent = '';
      activeHistoricalScenario = null;
      observerFromInputs();
      for(const k of reproducibleLayers) id(k).checked = !!state.layers[k];
      id('mag').value = String(state.magnitudeLimit);
      setDate(when);
      setMode(state.mode);
      choose(objects.find(o=>o.key===body));
      target.value = body;
      id('planetariumPanel').scrollIntoView({block:'start'});
      status.textContent = t('Recalculated with the saved parameters.','Se repitió el cálculo con los parámetros guardados.');
    } catch {
      status.textContent = t('Unable to restore this entry.','No se pudo recuperar esta entrada.');
    }
  }
  function renderList() {
    list.replaceChildren();
    id('bookDownload').disabled = !entries.length;
    id('bookEmpty').hidden = !!entries.length;
    for(const item of entries) {
      const {state,body} = item;
      const result = state.objects.find(o=>o.id===body);
      const row = document.createElement('li'), desc = document.createElement('div');
      const title = document.createElement('strong'), details = document.createElement('span');
      title.textContent = name(objects.find(o=>o.key===body))+' · '+state.dateUTC.replace('T',' ').replace(/\.\d+Z$/,' UTC');
      details.textContent = [format.format(state.observer.latitude)+'°, '+format.format(state.observer.longitude)+'°',
        'Az '+format.format(result.azDeg)+'°', 'Alt '+format.format(result.altDeg)+'°'].join(' · ');
      desc.append(title,details);
      if(item.text) {
        const text = document.createElement('p');
        text.textContent = item.text;
        desc.append(text);
      }
      const open = document.createElement('button'), remove = document.createElement('button');
      open.type = remove.type = 'button';
      open.textContent = t('Reopen','Reabrir');
      open.onclick = () => restore(state,body);
      remove.textContent = t('Remove','Quitar');
      remove.onclick = () => {
        if(change(all=>all.filter(e=>e.id!==item.id),t('Entry removed.','Entrada retirada.'))) {
          removed = item;
          id('bookUndo').hidden = false;
        }
      };
      row.append(desc,open,remove);
      list.append(row);
    }
  }
  function refresh() {
    try {
      entries = read();
      renderList();
    } catch {status.textContent = unavailable;}
  }
  book.addEventListener('toggle',()=>{
    id('openBook').setAttribute('aria-expanded',String(book.open));
    if(!book.open)return;
    if(!note.value && objects.some(o=>o.key===selected.key)) target.value=selected.key;
    refresh();
  });
  id('openBook').onclick = () => {
    book.open = !book.open;
    if(!book.open)return;
    book.scrollIntoView({block:'center'});
    target.focus({preventScroll:true});
  };
  id('bookSave').onclick = () => {
    let state;
    try {
      observerFromInputs();
      calculate();
      state = calculationState();
      schedule();
    } catch {
      status.textContent = t('Check the observer and calculation before saving.','Revisá el observador y el cálculo antes de guardar.');
      return;
    }
    const entry = {id:crypto.randomUUID(),savedUTC:new Date().toISOString(),body:target.value,text:note.value.trim(),state};
    if(change(all=>[entry,...all],t('Saved in this browser.','Guardado en este navegador.'))) note.value='';
  };
  id('bookUndo').onclick = () => {
    if(removed && change(all=>[removed,...all.filter(e=>e.id!==removed.id)],t('Entry restored.','Entrada recuperada.'))) {
      removed = null;
      id('bookUndo').hidden = true;
    }
  };
  id('bookDownload').onclick = () => {
    if(entries.length) downloadState('helios-observations.json',JSON.stringify({schema:'helios-observation-book/1',entries},null,2),'application/json');
  };
  window.addEventListener('storage',e=>{if(book.open && (e.key===key || e.key===null))refresh()});
  if(location.hash==='#observationBook') book.open=true;
})();
