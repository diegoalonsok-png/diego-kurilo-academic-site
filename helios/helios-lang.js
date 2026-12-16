/* HELIOS · edición en castellano.
   El sitio se publica en una sola lengua por página. Algunos módulos heredados conservan
   textos alternativos en inglés y eligen la lengua leyendo el parámetro «lang» de la URL;
   este archivo fija ese parámetro en «es» antes de que se ejecute cualquier otro script,
   de modo que ninguna pantalla mezcle lenguas. No altera datos ni cálculos. */
(function(){'use strict';
  try{
    var get=URLSearchParams.prototype.get,has=URLSearchParams.prototype.has;
    URLSearchParams.prototype.get=function(k){return k==='lang'?'es':get.call(this,k)};
    URLSearchParams.prototype.has=function(k){return k==='lang'?true:has.call(this,k)};
    window.HeliosLanguage='es';
    document.documentElement.lang='es';
  }catch(e){}
})();
