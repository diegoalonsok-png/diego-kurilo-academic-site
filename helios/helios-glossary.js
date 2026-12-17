/* HELIOS · glossary tooltips (EN/ES).
   Marks the first occurrence of each technical term in the main content with an accessible
   definition: hover, keyboard focus or tap shows it; screen readers read it as a description.
   Definitions are short paraphrases of the standard usage (IAU, IERS, Explanatory Supplement). */
(function(){'use strict';
const ES=(window.HeliosLanguage||document.documentElement.lang)==='es';
const G=[
 [['ΔT','Delta T'],'Difference TT − UT1 between uniform Terrestrial Time and Earth-rotation time; it grows into hours in antiquity and is known only with uncertainty.','Diferencia TT − UT1 entre el Tiempo Terrestre uniforme y el tiempo de rotación de la Tierra; en la Antigüedad llega a horas y solo se conoce con incertidumbre.'],
 [['UT1'],'Universal Time defined by Earth’s actual rotation, measured by the IERS.','Tiempo Universal definido por la rotación real de la Tierra, medido por el IERS.'],
 [['UTC'],'Coordinated Universal Time: civil atomic time kept within 0.9 s of UT1 by leap seconds.','Tiempo Universal Coordinado: tiempo atómico civil mantenido a menos de 0,9 s de UT1 con segundos intercalares.'],
 [['TT'],'Terrestrial Time, the uniform time scale of geocentric ephemerides (TAI + 32.184 s).','Tiempo Terrestre, escala uniforme de las efemérides geocéntricas (TAI + 32,184 s).'],
 [['precession','precesión'],'Slow change in the direction of Earth’s axis (one turn in about 25 800 years) that moves the celestial poles and equinoxes.','Cambio lento de la dirección del eje terrestre (una vuelta en unos 25 800 años) que desplaza los polos celestes y los equinoccios.'],
 [['nutation','nutación'],'Small periodic oscillation of Earth’s axis, mainly with the 18.6-year lunar nodal period (up to about 17″).','Pequeña oscilación periódica del eje terrestre, sobre todo con el período nodal lunar de 18,6 años (hasta unos 17″).'],
 [['proper motion','movimiento propio'],'Apparent angular motion of a star across the sky, in milliarcseconds per year.','Desplazamiento angular aparente de una estrella en el cielo, en milisegundos de arco por año.'],
 [['parallax','paralaje'],'Apparent annual shift of a star caused by Earth’s orbit; its inverse gives the distance (1 mas ↔ 1000 pc).','Desplazamiento aparente anual de una estrella por la órbita terrestre; su inversa da la distancia (1 mas ↔ 1000 pc).'],
 [['ICRS'],'International Celestial Reference System, the IAU frame fixed by distant quasars.','Sistema Internacional de Referencia Celeste, el marco de la IAU fijado por cuásares lejanos.'],
 [['J2000'],'Standard reference epoch: 1 January 2000, 12:00 TT (JD 2 451 545.0).','Época de referencia estándar: 1 de enero de 2000, 12:00 TT (DJ 2 451 545,0).'],
 [['Julian Day','día juliano','Día juliano'],'Continuous count of days since noon on 1 January 4713 BCE (Julian calendar), used to date astronomical events.','Cuenta continua de días desde el mediodía del 1 de enero de 4713 a. C. (calendario juliano), usada para fechar fenómenos astronómicos.'],
 [['AUC'],'Ab urbe condita: years counted from the traditional foundation of Rome in 753 BCE (Varronian era).','Ab urbe condita: años contados desde la fundación tradicional de Roma en 753 a. C. (era varroniana).'],
 [['Kalends','calendas','Calendas'],'First day of the Roman month.','Primer día del mes romano.'],
 [['Nones','nonas','Nonas'],'Ninth day before the Ides (counting inclusively): the 5th, or the 7th in March, May, July and October.','Noveno día antes de los idus (contando ambos extremos): el 5, o el 7 en marzo, mayo, julio y octubre.'],
 [['Ides','idus','Idus'],'Middle of the Roman month: the 13th, or the 15th in March, May, July and October.','Mitad del mes romano: el 13, o el 15 en marzo, mayo, julio y octubre.'],
 [['Saros'],'Eclipse cycle of 223 synodic months (≈ 18 years 11 days 8 hours).','Ciclo de eclipses de 223 meses sinódicos (≈ 18 años, 11 días y 8 horas).'],
 [['exeligmos'],'Triple Saros (669 synodic months, ≈ 54 years 33 days) that returns eclipses to nearly the same time of day.','Triple saros (669 meses sinódicos, ≈ 54 años y 33 días) que devuelve los eclipses casi a la misma hora del día.'],
 [['Metonic','metónico'],'Cycle of 19 years ≈ 235 synodic months, attributed to Meton of Athens (432 BCE).','Ciclo de 19 años ≈ 235 meses sinódicos, atribuido a Metón de Atenas (432 a. C.).'],
 [['gnomon'],'Vertical rod or pillar whose shadow marks the time or the season on a sundial.','Varilla o pilar vertical cuya sombra marca la hora o la estación en un reloj de sol.'],
 [['analemma','analema'],'Figure traced by the Sun at the same mean time through the year; in Vitruvius, the geometric construction of a sundial.','Figura que traza el Sol a la misma hora media durante el año; en Vitruvio, la construcción geométrica del reloj de sol.'],
 [['equation of time','ecuación del tiempo'],'Difference between apparent (sundial) and mean (clock) solar time, between about −14 and +16 minutes today.','Diferencia entre el tiempo solar verdadero (reloj de sol) y el medio (reloj), hoy entre unos −14 y +16 minutos.'],
 [['temporal hours','horas temporales'],'Ancient hours: one twelfth of the daylight (or night) interval, longer in summer than in winter.','Horas antiguas: un doceavo del intervalo de luz diurna (o de la noche), más largas en verano que en invierno.'],
 [['RUWE'],'Renormalised unit weight error of a Gaia solution; values above about 1.4 suggest unreliable astrometry.','Error de peso unitario renormalizado de una solución Gaia; valores mayores que 1,4 sugieren astrometría poco fiable.'],
 [['ephemeris','efeméride','efemérides'],'Table of computed positions of celestial bodies at given times.','Tabla de posiciones calculadas de los astros para instantes dados.'],
 [['azimuth','acimut'],'Horizontal direction measured from north through east (0° to 360°).','Dirección horizontal medida desde el norte hacia el este (0° a 360°).'],
];
const map=[];for(const [terms,en,es] of G)for(const t of terms)map.push([t,ES?es:en]);
map.sort((a,b)=>b[0].length-a[0].length);
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const done=new Set();
function mark(root){
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode(n){const p=n.parentElement;if(!p||p.closest('script,style,code,pre,a,button,label,select,option,textarea,input,abbr,h1,h2,h3,summary,.hx-bar,.hx-foot,.hx-sources,.hx-crumbs,svg,canvas,[contenteditable],.no-gloss'))return NodeFilter.FILTER_REJECT;return n.nodeValue.trim().length>2?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT}});
 const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
 for(const node of nodes){
  for(const [t,def] of map){
   if(done.has(def))continue;
   const re=new RegExp('(^|[^\\p{L}\\p{N}])('+esc(t)+')(?![\\p{L}\\p{N}])','u');const m=re.exec(node.nodeValue);if(!m)continue;
   const start=m.index+m[1].length,text=node.nodeValue,before=text.slice(0,start),after=text.slice(start+t.length);
   const ab=document.createElement('abbr');ab.className='hx-term';ab.textContent=t;ab.title=def;ab.setAttribute('data-tip',def);ab.tabIndex=0;
   const frag=document.createDocumentFragment();if(before)frag.append(before);frag.append(ab);const rest=document.createTextNode(after);frag.append(rest);
   node.parentNode.replaceChild(frag,node);done.add(def);break;
  }
 }
}
function run(){const main=document.getElementById('hx-main');const root=main&&main.tagName==='MAIN'?main:document.querySelector('main')||document.body;try{mark(root)}catch(e){}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(run,600));else setTimeout(run,600);
})();
