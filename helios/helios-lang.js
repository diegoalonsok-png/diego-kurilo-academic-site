/* HELIOS · edition language (English default, Spanish edition under /helios/es/).
   Legacy modules choose their language from the URL parameter «lang». This file runs before any
   other script and answers that parameter from the edition being served, so no page mixes languages.
   Old ?lang=es links are forwarded to the Spanish edition. No data or calculations are changed. */
(function(){'use strict';
  try{
    var path=location.pathname, es=/\/helios\/es(\/|$)/.test(path);
    var q=new URLSearchParams(location.search), asked=q.get('lang');
    if(!es&&asked==='es'){
      q.delete('lang');var rest=path.replace(/^(.*\/helios\/)/,'');var qs=q.toString();
      location.replace(path.replace(/\/helios\/.*$/,'/helios/es/')+rest+(qs?'?'+qs:'')+location.hash);return;
    }
    var lang=es?'es':'en',get=URLSearchParams.prototype.get,has=URLSearchParams.prototype.has;
    URLSearchParams.prototype.get=function(k){return k==='lang'?lang:get.call(this,k)};
    URLSearchParams.prototype.has=function(k){return k==='lang'?true:has.call(this,k)};
    window.HeliosLanguage=lang;document.documentElement.lang=lang;
    if('serviceWorker' in navigator)window.addEventListener('load',function(){try{navigator.serviceWorker.register(new URL('sw.js',document.baseURI),{updateViaCache:'none'})}catch(e){}});
  }catch(e){}
})();
