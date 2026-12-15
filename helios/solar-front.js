/* A successful download only establishes availability, not time of acquisition. */
(() => {
  'use strict';
  const im = document.getElementById('frontSunImage');
  const status = document.getElementById('frontSolarStatus');
  const es = window.HeliosLanguage === 'es';
  const src = im.src;
  function state(ok) {
    im.style.display = ok ? 'block' : 'none';
    status.textContent = ok
      ? (es ? 'Consultá la hora de captura en la imagen de SDO.' : 'Check the SDO image for its acquisition time.')
      : (es ? 'Imagen de SDO no disponible. Consultá el archivo de la misión.' : 'SDO image unavailable. See the mission archive.');
    if (!ok) {
      const link = document.createElement('a');
      link.href = 'https://sdo.gsfc.nasa.gov/data/';
      link.textContent = 'NASA SDO';
      status.append(' ',link);
    }
  }
  im.onload = () => state(true);
  im.onerror = () => state(false);
  if (im.complete) state(im.naturalWidth>0);
  setInterval(()=>{if(!document.hidden) im.src = src+'?refresh='+Math.floor(Date.now()/300000);},300000);
})();
