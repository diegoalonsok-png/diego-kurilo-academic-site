"""HELIOS · registro editorial de páginas, secciones y fuentes.

Fuente única para la cabecera común, los metadatos para compartir, el mapa del
sitio y el apartado «Fuentes, método y límites» de cada módulo.  Editar aquí y
ejecutar  python3 helios/tools/site_shell.py
"""

BASE = 'https://helios-sky.org/'
VERSION = '3.0.0'
RELEASE_DATE = '2026-12-16'
AUTHOR = 'Diego Kurilo'
ORCID = 'https://orcid.org/0009-0004-3527-1588'
OG_IMAGE = BASE + 'assets/og/helios-og.png'

# ---------------------------------------------------------------------------
# Bibliografía (Chicago, autor-fecha abreviado).  Solo obras verificables.
# ---------------------------------------------------------------------------
REFS = {
 'eg-time': 'The Metropolitan Museum of Art. <a href="https://www.metmuseum.org/essays/telling-time-in-ancient-egypt">Telling Time in Ancient Egypt</a>. <i>Heilbrunn Timeline of Art History</i>.',
 'eg-ucl': 'University College London. <a href="https://www.ucl.ac.uk/museums-static/digitalegypt/chronology/calendar.html">The Egyptian – Coptic calendar</a>. <i>Digital Egypt for Universities</i>.',
 'eg-jones': 'Jones, A. 1997. <a href="https://archive.nyu.edu/jspui/bitstream/2451/48015/2/Jones%201997%20Reconstructed%20Macedonian%20and%20Egyptian%20ZPE.pdf">On the Reconstructed Macedonian and Egyptian Lunar Calendars</a>. <i>Zeitschrift für Papyrologie und Epigraphik</i>.',
 'eg-sirius': 'Gautschy, R. <a href="https://www.gautschy.ch/~rita/archast/sirius/siriuseng.htm">Sirius</a>. <a href="https://edoc.unibas.ch/entities/publication/29a0fb89-9a08-4638-88a1-bf8dfb4469f5">Der Stern Sirius im Alten Ägypten</a>. Universität Basel.',
 'eg-imcce': 'IMCCE, Observatoire de Paris. <a href="https://promenade.imcce.fr/en/pages6/724.html">Heliacal rise of Sirius</a>.',
 'ur-firth': 'Firth, R. 2016. <a href="https://cdli.earth/articles/cdlj/2016-1">Synchronization of the Drehem, Nippur, and Umma Calendars During the Latter Part of Ur III</a>. <i>Cuneiform Digital Library Journal</i> 2016 (1), §§ 1.2, 2.4–2.7.',
 'bab-months': 'Van Gent, R. H. Utrecht University. <i>The Babylonian Calendar</i>. <a href="https://webspace.science.uu.nl/~gent0113/babylon/babycal_introduction.htm">Introduction</a> · <a href="https://webspace.science.uu.nl/~gent0113/babylon/babycal_months.htm">Months and intercalations</a>.',
 'bab-chal': '<i>Encyclopædia Iranica</i>. <a href="https://www.iranicaonline.org/articles/chaldeans-kaldu-west-semitic-tribes/">Chaldeans</a> · <a href="https://www.iranicaonline.org/articles/berossus-babylonian-4th-3rd-century-priest-chronicler-whose-work-has-some-bearing-on-iranian-history/">Berossus</a>.',
 'bab-vit': 'Vitruvius. <i>De architectura</i> IX.8.1. <a href="https://vitruvius-digital-library.org/lector-bilingue?edition=recensio-es&amp;locus=9.8.1">Vitruvius Digital Library</a> · <a href="https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Vitruvius/9*.html#8">LacusCurtius</a>.',
 'kasten1989': 'Kasten, F. and A. T. Young. 1989. Revised optical air mass tables and approximation formula. <i>Applied Optics</i> 28 (22): 4735–4738. <a href="https://doi.org/10.1364/AO.28.004735">doi:10.1364/AO.28.004735</a>.',
 'astroplan': 'Astroplan documentation. <a href="https://astroplan.readthedocs.io/en/latest/tutorials/constraints.html">Defining Observing Constraints</a>.',
 'goodman2010': 'Goodman, J. y J. Weare. 2010. «Ensemble Samplers with Affine Invariance». <i>Communications in Applied Mathematics and Computational Science</i> 5 (1): 65–80. <a href="https://doi.org/10.2140/camcos.2010.5.65">doi:10.2140/camcos.2010.5.65</a>.',
 'emcee2013': 'Foreman-Mackey, D., D. W. Hogg, D. Lang y J. Goodman. 2013. «emcee: The MCMC Hammer». <i>Publications of the Astronomical Society of the Pacific</i> 125: 306–312. <a href="https://doi.org/10.1086/670067">doi:10.1086/670067</a>.',
 'gelman2013': 'Gelman, A., J. B. Carlin, H. S. Stern, D. B. Dunson, A. Vehtari y D. B. Rubin. 2013. <i>Bayesian Data Analysis</i>. 3.ª ed. Boca Raton: CRC Press.',
 'vehtari2021': 'Vehtari, A., A. Gelman, D. Simpson, B. Carpenter y P.-C. Bürkner. 2021. «Rank-Normalization, Folding, and Localization: An Improved R̂ for Assessing Convergence of MCMC». <i>Bayesian Analysis</i> 16 (2): 667–718. <a href="https://doi.org/10.1214/20-BA1221">doi:10.1214/20-BA1221</a>.',
 'hogg2010': 'Hogg, D. W., J. Bovy y D. Lang. 2010. «Data Analysis Recipes: Fitting a Model to Data». <a href="https://arxiv.org/abs/1008.4686">arXiv:1008.4686</a>.',
 'schwarz1978': 'Schwarz, G. 1978. «Estimating the Dimension of a Model». <i>The Annals of Statistics</i> 6 (2): 461–464. <a href="https://doi.org/10.1214/aos/1176344136">doi:10.1214/aos/1176344136</a>.',
 'fits2010': 'Pence, W. D., L. Chiappetti, C. G. Page, R. A. Shaw y E. Stobie. 2010. «Definition of the Flexible Image Transport System (FITS), version 3.0». <i>Astronomy &amp; Astrophysics</i> 524: A42. <a href="https://doi.org/10.1051/0004-6361/201015362">doi:10.1051/0004-6361/201015362</a>.',
 'gwosc2021': 'Abbott, R. et al. (LIGO Scientific Collaboration y Virgo Collaboration). 2021. «Open Data from the First and Second Observing Runs of Advanced LIGO and Advanced Virgo». <i>SoftwareX</i> 13: 100658. <a href="https://doi.org/10.1016/j.softx.2021.100658">doi:10.1016/j.softx.2021.100658</a>.',
 'de440': 'Park, R. S., W. M. Folkner, J. G. Williams y D. H. Boggs. 2021. «The JPL Planetary and Lunar Ephemerides DE440 and DE441». <i>The Astronomical Journal</i> 161: 105. <a href="https://doi.org/10.3847/1538-3881/abd414">doi:10.3847/1538-3881/abd414</a>.',
 'horizons': 'NASA/JPL Solar System Dynamics. <i>Horizons On-Line Ephemeris System</i>. Jet Propulsion Laboratory, California Institute of Technology. <a href="https://ssd.jpl.nasa.gov/horizons/">ssd.jpl.nasa.gov/horizons</a>.',
 'vsop87': 'Bretagnon, P. y G. Francou. 1988. «Planetary Theories in Rectangular and Spherical Variables: VSOP87 Solutions». <i>Astronomy and Astrophysics</i> 202: 309–315.',
 'astronomy-engine': 'Cross, D. 2019–2025. <i>Astronomy Engine</i>, v2.1.19. Biblioteca de cálculo astronómico, licencia MIT. <a href="https://github.com/cosinekitty/astronomy">github.com/cosinekitty/astronomy</a>.',
 'expl-suppl': 'Urban, S. E. y P. K. Seidelmann, eds. 2013. <i>Explanatory Supplement to the Astronomical Almanac</i>. 3.ª ed. Mill Valley: University Science Books.',
 'meeus': 'Meeus, J. 1998. <i>Astronomical Algorithms</i>. 2.ª ed. Richmond: Willmann-Bell.',
 'iers2010': 'Petit, G. y B. Luzum, eds. 2010. <i>IERS Conventions (2010)</i>. IERS Technical Note 36. Fráncfort del Meno: Bundesamt für Kartographie und Geodäsie. <a href="https://www.iers.org/IERS/EN/Publications/TechnicalNotes/tn36.html">iers.org</a>.',
 'iers-finals': 'IERS Rapid Service/Prediction Center (U.S. Naval Observatory). <i>finals2000A.all</i>: parámetros de orientación de la Tierra, UT1−UTC (Boletín A). <a href="https://www.iers.org/IERS/EN/DataProducts/EarthOrientationData/eop.html">iers.org</a>.',
 'kaplan2005': 'Kaplan, G. H. 2005. <i>The IAU Resolutions on Astronomical Reference Systems, Time Scales, and Earth Rotation Models</i>. USNO Circular 179. Washington: U.S. Naval Observatory. <a href="https://arxiv.org/abs/astro-ph/0602086">arXiv:astro-ph/0602086</a>.',
 'vondrak2011': 'Vondrák, J., N. Capitaine y P. Wallace. 2011. «New Precession Expressions, Valid for Long Time Intervals». <i>Astronomy and Astrophysics</i> 534: A22. <a href="https://doi.org/10.1051/0004-6361/201117274">doi:10.1051/0004-6361/201117274</a>. Corrigendum: 2012, <i>A&amp;A</i> 541: C1.',
 'capitaine2003': 'Capitaine, N., P. T. Wallace y J. Chapront. 2003. «Expressions for IAU 2000 Precession Quantities». <i>Astronomy and Astrophysics</i> 412: 567–586. <a href="https://doi.org/10.1051/0004-6361:20031539">doi:10.1051/0004-6361:20031539</a>.',
 'mccarthy2003': 'McCarthy, D. D. y B. J. Luzum. 2003. «An Abridged Model of the Precession-Nutation of the Celestial Pole». <i>Celestial Mechanics and Dynamical Astronomy</i> 85: 37–49. <a href="https://doi.org/10.1023/A:1021762727016">doi:10.1023/A:1021762727016</a>.',
 'sofa': 'IAU SOFA Board. <i>IAU SOFA Software Collection</i>. International Astronomical Union. <a href="https://www.iausofa.org/">iausofa.org</a>; implementación libre ERFA: <a href="https://github.com/liberfa/erfa">github.com/liberfa/erfa</a>.',
 'gaia-dr3': 'Gaia Collaboration, A. Vallenari et al. 2023. «Gaia Data Release 3: Summary of the Content and Survey Properties». <i>Astronomy and Astrophysics</i> 674: A1. <a href="https://doi.org/10.1051/0004-6361/202243940">doi:10.1051/0004-6361/202243940</a>.',
 'gaia-mission': 'Gaia Collaboration, T. Prusti et al. 2016. «The Gaia Mission». <i>Astronomy and Astrophysics</i> 595: A1. <a href="https://doi.org/10.1051/0004-6361/201629272">doi:10.1051/0004-6361/201629272</a>.',
 'lindegren2021': 'Lindegren, L. et al. 2021. «Gaia Early Data Release 3: The Astrometric Solution». <i>Astronomy and Astrophysics</i> 649: A2. <a href="https://doi.org/10.1051/0004-6361/202039709">doi:10.1051/0004-6361/202039709</a>.',
 'hip2007': 'van Leeuwen, F. 2007. «Validation of the New Hipparcos Reduction». <i>Astronomy and Astrophysics</i> 474: 653–664. <a href="https://doi.org/10.1051/0004-6361:20078357">doi:10.1051/0004-6361:20078357</a>. Catálogo VizieR I/311.',
 'hip1997': 'ESA. 1997. <i>The Hipparcos and Tycho Catalogues</i>. ESA SP-1200. Noordwijk: ESA Publications Division.',
 'xhip': 'Anderson, E. y C. Francis. 2012. «XHIP: An Extended Hipparcos Compilation». <i>Astronomy Letters</i> 38: 331–346. <a href="https://doi.org/10.1134/S1063773712050015">doi:10.1134/S1063773712050015</a>.',
 'iau-wgsn': 'IAU Working Group on Star Names (WGSN). <i>IAU Catalog of Star Names</i>. International Astronomical Union. <a href="https://www.iau.org/public/themes/naming_stars/">iau.org</a>.',
 'iau-const': 'International Astronomical Union. <i>The Constellations</i>: 88 constelaciones y límites de Delporte (1930). <a href="https://www.iau.org/public/themes/constellations/">iau.org</a>.',
 'd3celestial': 'Frischauf, O. <i>d3-celestial</i>: datos de estrellas (Hipparcos, V ≤ 6) y figuras de constelaciones, licencia BSD-3. <a href="https://github.com/ofrohn/d3-celestial">github.com/ofrohn/d3-celestial</a>.',
 'morrison2004': 'Morrison, L. V. y F. R. Stephenson. 2004. «Historical Values of the Earth’s Clock Error ΔT and the Calculation of Eclipses». <i>Journal for the History of Astronomy</i> 35: 327–336. <a href="https://doi.org/10.1177/002182860403500305">doi:10.1177/002182860403500305</a>.',
 'stephenson2016': 'Stephenson, F. R., L. V. Morrison y C. Y. Hohenkerk. 2016. «Measurement of the Earth’s Rotation: 720 BC to AD 2015». <i>Proceedings of the Royal Society A</i> 472: 20160404. <a href="https://doi.org/10.1098/rspa.2016.0404">doi:10.1098/rspa.2016.0404</a>.',
 'espenak2009': 'Espenak, F. y J. Meeus. 2009. <i>Five Millennium Canon of Lunar Eclipses: −1999 to +3000</i>. NASA/TP-2009-214172. Greenbelt: NASA Goddard Space Flight Center. <a href="https://eclipse.gsfc.nasa.gov/SEpubs/5MCLE.html">eclipse.gsfc.nasa.gov</a>.',
 'ryholt1997': 'Ryholt, K. S. B. 1997. <i>The Political Situation in Egypt during the Second Intermediate Period, c. 1800–1550 B.C.</i> CNI Publications 20. Copenhague: Museum Tusculanum Press. Tabla de reyes según UCL Digital Egypt: <a href="https://www.ucl.ac.uk/museums-static/digitalegypt/chronology/2interkings/kings2intermediateryholt.html">ucl.ac.uk/digitalegypt</a>.',
 'hayes1971': 'Hayes, W. C. 1971. Tablas cronológicas. En I. E. S. Edwards, C. J. Gadd y N. G. L. Hammond (eds.), <i>The Cambridge Ancient History</i>, vol. I, parte 2, 3.ª ed., p. 996. Cambridge: Cambridge University Press. <a href="https://search.worldcat.org/oclc/33234410">WorldCat</a>.',
 'depuydt1997': 'Depuydt, L. 1997. <i>Civil Calendar and Lunar Calendar in Ancient Egypt</i>. Orientalia Lovaniensia Analecta 77. Lovaina: Peeters.',
 'ryholt2004': 'Ryholt, K. 2004. «The Turin King-List». <i>Ägypten und Levante</i> 14: 135–155.',
 'wiki-turin': 'Wikipedia. «Turin King List», tabla de la reconstrucción de Ryholt (consultado el 19 de diciembre de 2026). <a href="https://en.wikipedia.org/wiki/Turin_King_List">en.wikipedia.org</a>.',
 'wiki-abydos': 'Wikipedia. «Abydos King List», transcripción de los cartuchos en Manuel de Codage (consultado el 19 de diciembre de 2026). <a href="https://en.wikipedia.org/wiki/Abydos_King_List">en.wikipedia.org</a>.',
 'horn-wood1954': 'Horn, S. H. y L. H. Wood. 1954. «The Fifth-Century Jewish Calendar at Elephantine». <i>Journal of Near Eastern Studies</i> 13: 1–20.',
 'cowley1923': 'Cowley, A. E. 1923. <i>Aramaic Papyri of the Fifth Century B.C.</i> Oxford: Clarendon Press.',
 'kraeling1953': 'Kraeling, E. G. 1953. <i>The Brooklyn Museum Aramaic Papyri</i>. New Haven: Yale University Press.',
 'parker-dubberstein1956': 'Parker, R. A. y W. H. Dubberstein. 1956. <i>Babylonian Chronology 626 B.C.–A.D. 75</i>. Providence: Brown University Press.',
 'neugebauer-volten1938': 'Neugebauer, O. y A. Volten. 1938. «Untersuchungen zur antiken Astronomie IV: Ein demotischer astronomischer Papyrus (Pap. Carlsberg 9)». <i>Quellen und Studien zur Geschichte der Mathematik, Astronomie und Physik</i> B 4: 383–406.',
 'porten-yardeni': 'Porten, B. y A. Yardeni. 1986–1999. <i>Textbook of Aramaic Documents from Ancient Egypt</i>. 4 vols. Jerusalén: Hebrew University.',
 'depuydt1995': 'Depuydt, L. 1995. «“More Valuable than All Gold”: Ptolemy’s Royal Canon and Babylonian Chronology». <i>Journal of Cuneiform Studies</i> 47: 97–117.',
 'skeat1993': 'Skeat, T. C. 1993. <i>The Reigns of the Ptolemies</i>. 2.ª ed. Münchener Beiträge zur Papyrusforschung 39. Múnich: Beck.',
 'espenak2006': 'Espenak, F. y J. Meeus. 2006. <i>Five Millennium Canon of Solar Eclipses: −1999 to +3000</i>. NASA/TP-2006-214141. Greenbelt: NASA Goddard Space Flight Center. <a href="https://eclipse.gsfc.nasa.gov/SEpubs/5MCSE.html">eclipse.gsfc.nasa.gov</a>.',
 'saemundsson': 'Sæmundsson, Þ. 1986. «Astronomical Refraction». <i>Sky and Telescope</i> 72: 70.',
 'nasa-eclipse': 'Espenak, F. <i>NASA Eclipse Web Site</i>. NASA Goddard Space Flight Center. <a href="https://eclipse.gsfc.nasa.gov/">eclipse.gsfc.nasa.gov</a>.',
 'usno-moon': 'U.S. Naval Observatory, Astronomical Applications Department. <i>Phases of the Moon</i>. <a href="https://aa.usno.navy.mil/data/MoonPhases">aa.usno.navy.mil</a>.',
 'nasa-svs-moon': 'NASA Scientific Visualization Studio. <i>Moon Phase and Libration</i>. NASA Goddard Space Flight Center. <a href="https://svs.gsfc.nasa.gov/">svs.gsfc.nasa.gov</a>.',
 'hathaway2015': 'Hathaway, D. H. 2015. «The Solar Cycle». <i>Living Reviews in Solar Physics</i> 12: 4. <a href="https://doi.org/10.1007/lrsp-2015-4">doi:10.1007/lrsp-2015-4</a>.',
 'silso': 'SILSO World Data Center. <i>The International Sunspot Number</i>. Royal Observatory of Belgium, Bruselas. <a href="https://www.sidc.be/SILSO/">sidc.be/SILSO</a>.',
 'swpc-cycle': 'NOAA Space Weather Prediction Center. <i>Solar Cycle Progression</i> y escalas de clima espacial R, S y G. <a href="https://www.swpc.noaa.gov/products/solar-cycle-progression">swpc.noaa.gov</a>.',
 'sdo': 'Pesnell, W. D., B. J. Thompson y P. C. Chamberlin. 2012. «The Solar Dynamics Observatory (SDO)». <i>Solar Physics</i> 275: 3–15. <a href="https://doi.org/10.1007/s11207-011-9841-3">doi:10.1007/s11207-011-9841-3</a>.',
 'wmm2025': 'NOAA National Centers for Environmental Information y British Geological Survey. 2024. <i>The World Magnetic Model 2025</i>. <a href="https://www.ncei.noaa.gov/products/world-magnetic-model">ncei.noaa.gov</a>.',
 'igrf13': 'Alken, P. et al. 2021. «International Geomagnetic Reference Field: The Thirteenth Generation». <i>Earth, Planets and Space</i> 73: 49. <a href="https://doi.org/10.1186/s40623-020-01288-x">doi:10.1186/s40623-020-01288-x</a>.',
 'nssdc': 'NASA Space Science Data Coordinated Archive. <i>Planetary Fact Sheets</i>. NASA Goddard Space Flight Center. <a href="https://nssdc.gsfc.nasa.gov/planetary/factsheet/">nssdc.gsfc.nasa.gov</a>.',
 'iau-wgccre': 'Archinal, B. A. et al. 2018. «Report of the IAU Working Group on Cartographic Coordinates and Rotational Elements: 2015». <i>Celestial Mechanics and Dynamical Astronomy</i> 130: 22. <a href="https://doi.org/10.1007/s10569-017-9805-5">doi:10.1007/s10569-017-9805-5</a>.',
 'jpl-ssd-phys': 'NASA/JPL Solar System Dynamics. <i>Planetary Physical Parameters</i> y <i>Planetary Satellite Physical Parameters</i>. <a href="https://ssd.jpl.nasa.gov/planets/phys_par.html">ssd.jpl.nasa.gov</a>.',
 'freeth2006': 'Freeth, T. et al. 2006. «Decoding the Ancient Greek Astronomical Calculator Known as the Antikythera Mechanism». <i>Nature</i> 444: 587–591. <a href="https://doi.org/10.1038/nature05357">doi:10.1038/nature05357</a>.',
 'freeth2021': 'Freeth, T. et al. 2021. «A Model of the Cosmos in the Ancient Greek Antikythera Mechanism». <i>Scientific Reports</i> 11: 5821. <a href="https://doi.org/10.1038/s41598-021-84310-w">doi:10.1038/s41598-021-84310-w</a>.',
 'samuel1972': 'Samuel, A. E. 1972. <i>Greek and Roman Chronology: Calendars and Years in Classical Antiquity</i>. Handbuch der Altertumswissenschaft I.7. Múnich: C. H. Beck.',
 'bickerman1980': 'Bickerman, E. J. 1980. <i>Chronology of the Ancient World</i>. 2.ª ed. Londres: Thames and Hudson.',
 'hannah2005': 'Hannah, R. 2005. <i>Greek and Roman Calendars: Constructions of Time in the Classical World</i>. Londres: Duckworth.',
 'feeney2007': 'Feeney, D. 2007. <i>Caesar’s Calendar: Ancient Time and the Beginnings of History</i>. Berkeley: University of California Press.',
 'gibbs1976': 'Gibbs, S. L. 1976. <i>Greek and Roman Sundials</i>. New Haven: Yale University Press.',
 'vit-books': 'Vitruvius. <i>De architectura</i>. D. Kurilo, <a href="https://vitruvius-digital-library.org/astronomia-calendarios-vitruvio">Vitruvius Digital Library</a> · V514, V554, V297. LacusCurtius, University of Chicago · <a href="https://penelope.uchicago.edu/Thayer/L/Roman/Texts/Vitruvius/1*.html">I</a>, <a href="https://penelope.uchicago.edu/Thayer/L/Roman/Texts/Vitruvius/9*.html">IX</a>, <a href="https://penelope.uchicago.edu/Thayer/L/Roman/Texts/Vitruvius/10*.html">X</a>.',
 'vit-bude': 'Vitruve. <i>De l’architecture</i>. Collection des Universités de France, Les Belles Lettres (Budé). <a href="https://www.lesbelleslettres.com/livre/9782251013084/de-l-architecture-livre-ix">IX</a> (J. Soubiran, 1969) · <a href="https://www.lesbelleslettres.com/livre/9782251013091/de-l-architecture-livre-x">X</a> (L. Callebat, Ph. Fleury, 1986).',
 'vit-bowl': 'Jones, A. <a href="https://assets.press.princeton.edu/chapters/i10918.pdf"><i>Time and Cosmos in Greco-Roman Antiquity</i></a>, introduction. <a href="https://repository.edition-topoi.org/collection/BSDP/overview"><i>Ancient Sundials</i></a>, Edition Topoi.',
 'vit-months': 'NASA/GSFC. <a href="https://eclipse.gsfc.nasa.gov/5MCLE/5MCLE-Text10.pdf#page=53"><i>Five Millennium Canon of Lunar Eclipses</i></a>, NASA/TP–2009–214172, §4. <a href="https://mathshistory.st-andrews.ac.uk/BEA/callippus_bea.pdf">Callippus</a>, University of St Andrews. <a href="https://penelope.uchicago.edu/encyclopaedia_romana/calendar/romancalendar.html">Roman Calendar</a>, University of Chicago.',
 'vitruvius': 'Vitruvio. <i>De architectura</i>, libro IX (gnomónica, astronomía y relojes). Edición digital: <a href="https://vitruvius-digital-library.org/">Vitruvius Digital Library</a>.',
 'evans1998': 'Evans, J. 1998. <i>The History and Practice of Ancient Astronomy</i>. Nueva York: Oxford University Press.',
 'stellarium-web': 'Stellarium Web Engine. Noctua Software, licencia AGPL-3.0. <a href="https://github.com/Stellarium/stellarium-web-engine">github.com/Stellarium/stellarium-web-engine</a>.',
 'celestrak': 'Kelso, T. S. <i>CelesTrak</i>: elementos orbitales GP/TLE públicos. <a href="https://celestrak.org/">celestrak.org</a>.',
 'sgp4': 'Vallado, D. A., P. Crawford, R. Hujsak y T. S. Kelso. 2006. «Revisiting Spacetrack Report #3». AIAA 2006-6753. <a href="https://doi.org/10.2514/6.2006-6753">doi:10.2514/6.2006-6753</a>.',
 'vallado2013': 'Vallado, D. A. 2013. <i>Fundamentals of Astrodynamics and Applications</i>. 4.ª ed. Hawthorne: Microcosm Press.',
 'gvp': 'Global Volcanism Program. 2024. <i>Volcanoes of the World</i> (v. 5.x). Smithsonian Institution. <a href="https://volcano.si.edu/">volcano.si.edu</a>.',
 'usgs-eq': 'U.S. Geological Survey. <i>Earthquake Hazards Program: ComCat real-time feeds</i>. <a href="https://earthquake.usgs.gov/earthquakes/feed/">earthquake.usgs.gov</a>.',
 'unscear': 'UNSCEAR. 2008. <i>Sources and Effects of Ionizing Radiation</i>. Informe a la Asamblea General, vol. I, anexo B. Nueva York: Naciones Unidas.',
 'metno': 'Norwegian Meteorological Institute. <i>Locationforecast 2.0 API</i>. <a href="https://api.met.no/">api.met.no</a>.',
 'epic': 'NASA. <i>DSCOVR: EPIC — Earth Polychromatic Imaging Camera</i>. NASA Goddard Space Flight Center. <a href="https://epic.gsfc.nasa.gov/">epic.gsfc.nasa.gov</a>.',
 'dsn': 'NASA/JPL. <i>Deep Space Network Now</i>. Jet Propulsion Laboratory. <a href="https://eyes.jpl.nasa.gov/dsn/dsn.html">eyes.jpl.nasa.gov</a>.',
 'thompson2017': 'Thompson, A. R., J. M. Moran y G. W. Swenson Jr. 2017. <i>Interferometry and Synthesis in Radio Astronomy</i>. 3.ª ed. Cham: Springer. <a href="https://doi.org/10.1007/978-3-319-44431-4">doi:10.1007/978-3-319-44431-4</a>.',
 'bowditch': 'National Geospatial-Intelligence Agency. 2019. <i>The American Practical Navigator (Bowditch)</i>. Pub. No. 9. Springfield: NGA.',
 'usno-celnav': 'U.S. Naval Observatory. <a href="https://aa.usno.navy.mil/data/celnav">Celestial Navigation Data for Assumed Position and Time</a>.',
 'simbad': 'Wenger, M. et al. 2000. «The SIMBAD Astronomical Database». <i>Astronomy and Astrophysics Supplement Series</i> 143: 9–22. <a href="https://doi.org/10.1051/aas:2000332">doi:10.1051/aas:2000332</a>.',
 'astropy2022': 'Astropy Collaboration, A. M. Price-Whelan et al. 2022. «The Astropy Project: Sustaining and Growing a Community-oriented Open-source Project and the Latest Major Release (v5.0) of the Core Package». <i>The Astrophysical Journal</i> 935: 167. <a href="https://doi.org/10.3847/1538-4357/ac7c74">doi:10.3847/1538-4357/ac7c74</a>.',
 'nist-codata': 'Tiesinga, E., P. J. Mohr, D. B. Newell y B. N. Taylor. 2021. «CODATA Recommended Values of the Fundamental Physical Constants: 2018». <i>Reviews of Modern Physics</i> 93: 025010. <a href="https://doi.org/10.1103/RevModPhys.93.025010">doi:10.1103/RevModPhys.93.025010</a>.',
 'exoplanet-archive': 'NASA Exoplanet Science Institute. <i>NASA Exoplanet Archive</i>. IPAC/Caltech. <a href="https://exoplanetarchive.ipac.caltech.edu/">exoplanetarchive.ipac.caltech.edu</a>.',
 'starman-horizons': 'NASA/JPL Horizons, objeto −143205 (Tesla Roadster / Falcon Heavy, 2018-017A). <a href="https://ssd.jpl.nasa.gov/horizons/">ssd.jpl.nasa.gov/horizons</a>.',
 'price1974': 'Price, D. J. de S. 1974. «Gears from the Greeks: The Antikythera Mechanism — A Calendar Computer from ca. 80 B.C.». <i>Transactions of the American Philosophical Society</i>, n. s., 64 (7): 1–70.',
 'freeth2008': 'Freeth, T., A. Jones, J. M. Steele y Y. Bitsakis. 2008. «Calendars with Olympiad Display and Eclipse Prediction on the Antikythera Mechanism». <i>Nature</i> 454: 614–617. <a href="https://doi.org/10.1038/nature07130">doi:10.1038/nature07130</a>.',
 'freethjones2012': 'Freeth, T. y A. Jones. 2012. «The Cosmos in the Antikythera Mechanism». <i>ISAW Papers</i> 4. Nueva York: Institute for the Study of the Ancient World.',
 'freeth2014': 'Freeth, T. 2014. «Eclipse Prediction on the Ancient Greek Astronomical Calculating Machine Known as the Antikythera Mechanism». <i>PLoS ONE</i> 9 (7): e103275. <a href="https://doi.org/10.1371/journal.pone.0103275">doi:10.1371/journal.pone.0103275</a>.',
 'carman2014': 'Carman, C. C. y J. Evans. 2014. «On the Epoch of the Antikythera Mechanism and Its Eclipse Predictor». <i>Archive for History of Exact Sciences</i> 68: 693–774.',
 'iversen2017': 'Iversen, P. A. 2017. «The Calendar on the Antikythera Mechanism and the Corinthian Family of Calendars». <i>Hesperia</i> 86 (1): 129–203.',
 'jones2017': 'Jones, A. 2017. <i>A Portable Cosmos: Revealing the Antikythera Mechanism, Scientific Wonder of the Ancient World</i>. Nueva York: Oxford University Press.',
 'meritt1961': 'Meritt, B. D. 1961. <i>The Athenian Year</i>. Sather Classical Lectures 32. Berkeley: University of California Press.',
 'pritchett1947': 'Pritchett, W. K. y O. Neugebauer. 1947. <i>The Calendars of Athens</i>. Cambridge (Massachusetts): Harvard University Press.',
 'trumpy1997': 'Trümpy, C. 1997. <i>Untersuchungen zu den altgriechischen Monatsnamen und Monatsfolgen</i>. Heidelberg: Winter.',
 'evans-berggren2006': 'Evans, J. y J. L. Berggren. 2006. <i>Geminos’s Introduction to the Phenomena: A Translation and Study of a Hellenistic Survey of Astronomy</i>. Princeton: Princeton University Press.',
 'lehoux2007': 'Lehoux, D. 2007. <i>Astronomy, Weather, and Calendars in the Ancient World: Parapegmata and Related Texts in Classical and Near-Eastern Societies</i>. Cambridge: Cambridge University Press.',
 'hannah2009': 'Hannah, R. 2009. <i>Time in Antiquity</i>. Londres y Nueva York: Routledge.',
 'winter2013': 'Winter, E. 2013. <i>Zeitzeichen: Zur Entwicklung und Verwendung antiker Zeitmesser</i>. 2 vols. Berlín y Boston: De Gruyter.',
 'talbert2017': 'Talbert, R. J. A. 2017. <i>Roman Portable Sundials: The Empire in Your Hand</i>. Nueva York: Oxford University Press.',
 'toomer1984': 'Toomer, G. J., trad. 1984. <i>Ptolemy’s Almagest</i>. Londres: Duckworth.',
 'christesen2007': 'Christesen, P. 2007. <i>Olympic Victor Lists and Ancient Greek History</i>. Cambridge: Cambridge University Press.',
 'stephenson1997': 'Stephenson, F. R. 1997. <i>Historical Eclipses and Earth’s Rotation</i>. Cambridge: Cambridge University Press.',
 'hkw2006': 'Hornung, E., R. Krauss y D. A. Warburton, eds. 2006. <i>Ancient Egyptian Chronology</i>. Handbook of Oriental Studies I.83. Leiden y Boston: Brill.',
 'shaw2000': 'Shaw, I., ed. 2000. <i>The Oxford History of Ancient Egypt</i>. Oxford: Oxford University Press.',
 'waddell1940': 'Waddell, W. G., ed. y trad. 1940. <i>Manetho</i>. Loeb Classical Library 350. Cambridge (Massachusetts): Harvard University Press. <a href="https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Manetho/home.html">LacusCurtius</a>.',
 'beckerath1999': 'Beckerath, J. von. 1999. <i>Handbuch der ägyptischen Königsnamen</i>. 2.ª ed. Münchner Ägyptologische Studien 49. Maguncia: von Zabern.',
 'leprohon2013': 'Leprohon, R. J. 2013. <i>The Great Name: Ancient Egyptian Royal Titulary</i>. Writings from the Ancient World 33. Atlanta: Society of Biblical Literature.',
 'bronkramsey2010': 'Bronk Ramsey, C. et al. 2010. «Radiocarbon-Based Chronology for Dynastic Egypt». <i>Science</i> 328: 1554–1557. <a href="https://doi.org/10.1126/science.1189395">doi:10.1126/science.1189395</a>.',
 'dee2013': 'Dee, M. et al. 2013. «An Absolute Chronology for Early Egypt Using Radiocarbon Dating and Bayesian Statistical Modelling». <i>Proceedings of the Royal Society A</i> 469: 20130395. <a href="https://doi.org/10.1098/rspa.2013.0395">doi:10.1098/rspa.2013.0395</a>.',
 'unicode-egy': 'The Unicode Consortium. <i>Egyptian Hieroglyphs</i>, U+13000–U+1342F, según la lista de signos de Gardiner. <a href="https://www.unicode.org/charts/PDF/U13000.pdf">unicode.org</a>.',
 'parker1950': 'Parker, R. A. 1950. <i>The Calendars of Ancient Egypt</i>. Studies in Ancient Oriental Civilization 26. Chicago: University of Chicago Press.',
 'krauss1985': 'Krauss, R. 1985. <i>Sothis- und Monddaten: Studien zur astronomischen und technischen Chronologie Altägyptens</i>. Hildesheimer Ägyptologische Beiträge 20. Hildesheim: Gerstenberg.',
 'krauss2006': 'Krauss, R. 2006. «Egyptian Sirius/Sothic Dates, and the Question of the Sothis-based Lunar Calendar». En E. Hornung, R. Krauss y D. A. Warburton, eds., <i>Ancient Egyptian Chronology</i>. Leiden y Boston: Brill.',
 'schaefer2000': 'Schaefer, B. E. 2000. «The Heliacal Rise of Sirius and Ancient Egyptian Chronology». <i>Journal for the History of Astronomy</i> 31: 149–155.',
 'luft1992': 'Luft, U. 1992. <i>Die chronologische Fixierung des ägyptischen Mittleren Reiches nach dem Tempelarchiv von Illahun</i>. Viena: Verlag der Österreichischen Akademie der Wissenschaften.',
 'borchardt1899': 'Borchardt, L. 1899. «Der zweite Papyrusfund von Kahun und die zeitliche Festlegung des mittleren Reiches der ägyptischen Geschichte». <i>Zeitschrift für Ägyptische Sprache und Altertumskunde</i> 37.',
 'censorinus': 'Censorino. <i>De die natali</i> 21.10. Ed. N. Sallmann. Leipzig: Teubner, 1983.',
 'wilkinson2019': 'Wilkinson, M. D. et al. 2016. «The FAIR Guiding Principles for Scientific Data Management and Stewardship». <i>Scientific Data</i> 3: 160018. <a href="https://doi.org/10.1038/sdata.2016.18">doi:10.1038/sdata.2016.18</a>.',
}

ASTRO_CORE = ['astronomy-engine', 'vsop87', 'de440', 'horizons', 'expl-suppl', 'iers2010']
STARS = ['hip2007', 'gaia-dr3', 'lindegren2021', 'vondrak2011', 'mccarthy2003', 'sofa']
TIME = ['iers-finals', 'kaplan2005', 'morrison2004', 'stephenson2016', 'espenak2006']

# ---------------------------------------------------------------------------
# Secciones
# ---------------------------------------------------------------------------
SECTIONS = [
 ('planetario', 'Planetario', 'El cielo de hoy desde cualquier lugar: estrellas, planetas, Luna y fenómenos.'),
 ('sistema-solar', 'Sistema solar', 'Planetas, el Sol y su ciclo de actividad, y laboratorios de dinámica.'),
 ('historico', 'Cielo histórico', 'El cielo de fechas antiguas, calendarios, ciclos e instrumentos.'),
]
MINOR = [('metodo', 'Método'), ('autor', 'Autor y cita')]
ANNEX = ('anexo', 'Anexo · Tierra y vuelos espaciales')

# slug: (sección, título de menú, título de página, descripción, opciones)
# opciones: menu (bool), index (bool), immersive (bool), dev (texto de aviso)
P = {}
def page(slug, sec, menu_title, title, desc, refs, method, **opt):
    P[slug] = dict(slug=slug, sec=sec, menu=menu_title, title=title, desc=desc, refs=refs, method=method,
                   in_menu=opt.get('in_menu', True), index=opt.get('index', True),
                   immersive=opt.get('immersive', False), dev=opt.get('dev'), note=opt.get('note', ''),
                   sources=opt.get('sources', True), lastmod=opt.get('lastmod', RELEASE_DATE))

# --- Portada y páginas de marco -------------------------------------------
page('index.html', 'home', 'Inicio', 'HELIOS · Laboratorio de astronomía computacional y cielo histórico',
     'El cielo de cualquier fecha histórica calculado con movimiento propio estelar (Hipparcos y Gaia DR3), precesión de largo plazo e IERS. Planetario, sistema solar y cronología antigua.',
     ASTRO_CORE[:1] + STARS + TIME[:3],
     'La demostración de portada calcula el cielo visible para un lugar y una fecha: posición de cada estrella propagada desde su época de catálogo con movimiento propio, paralaje y velocidad radial; precesión de Vondrák et al. (2011) y nutación IAU 2000B; planetas y Luna con Astronomy Engine. La rotación terrestre usa UT1 del IERS desde 1973 y, para fechas anteriores, ΔT de Espenak y Meeus (2006), cuya incertidumbre se informa en pantalla.',
     in_menu=False)
page('autor.html', 'autor', 'Autor y cita', 'Autor, versión, registro de cambios y cita de HELIOS',
     'Autoría, versión 3.0.0, registro de cambios, licencia y forma recomendada de citar HELIOS, laboratorio independiente de astronomía computacional de Diego Kurilo.',
     ['sofa', 'wilkinson2019'], '', in_menu=False, sources=False)
page('privacy.html', 'autor', 'Privacidad', 'Privacidad y estadísticas de visitas | HELIOS',
     'Qué datos trata HELIOS: estadísticas anónimas de visitas con Google Analytics 4, alojamiento en Cloudflare y GitHub, y los servicios astronómicos externos que consultan algunos módulos.',
     [], '', in_menu=False, sources=False, lastmod='2026-12-19')
page('anexo.html', 'anexo', 'Anexo · Tierra y vuelos espaciales', 'Anexo: Tierra y vuelos espaciales | HELIOS',
     'Herramientas complementarias fuera del núcleo astronómico de HELIOS: satélites, sondas, cámaras espaciales, geofísica y meteorología, con sus fuentes institucionales.',
     [], '', in_menu=False, sources=False)

# --- Planetario -------------------------------------------------------------
page('planetario.html', 'planetario', 'Planetario y efemérides', 'Planetario y efemérides | HELIOS',
     'Planetario en el navegador: posiciones de planetas, Luna y estrellas para un lugar y una hora, tabla de efemérides, fase lunar, próximo eclipse y verificación con NASA/JPL Horizons.',
     ASTRO_CORE + ['saemundsson', 'd3celestial', 'iau-const', 'iau-wgsn'] + STARS[:2] + TIME[:1],
     'Las posiciones de los planetas proceden de las series VSOP87 de Astronomy Engine y la Luna de una teoría derivada de Brown; los vectores geocéntricos se reducen al equinoccio de fecha y se transforman a coordenadas horizontales del observador con refracción de Sæmundsson (opcional). La comparación con 80 vectores de JPL Horizons (DE440/DE441) del 14 al 21 de diciembre de 2026 da un RMS angular de 0,56″ a 15,1″ según el astro; otros 100 vectores en diez fechas entre 1950 y 2040 muestran que el error crece fuera del presente (Marte: hasta 11,9″). Las estrellas del atlas usan movimiento propio y paralaje (Hipparcos 2007 / Gaia DR3).',
     note='Límites: precisión de minuto de arco en 1700–2200, que se degrada fuera de ese intervalo; la refracción no usa meteorología local; la visibilidad real depende del horizonte y del cielo local.')
page('sky.html', 'planetario', 'Cielo 360°', 'Cielo 360° interactivo | HELIOS',
     'Visor inmersivo del cielo en 360°: estrellas, constelaciones, planetas y Luna para cualquier lugar y hora, con búsqueda de astros.',
     ASTRO_CORE[:2] + ['d3celestial', 'iau-const', 'iau-wgsn'],
     'Visor de proyección esférica a pantalla completa con el mismo motor de efemérides que el planetario.', immersive=True)
page('stellarium.html', 'planetario', 'Motor Stellarium', 'Stellarium Web Engine en HELIOS',
     'Simulación del cielo con Stellarium Web Engine (licencia AGPL): Vía Láctea, catálogos estelares y objetos de cielo profundo desde observatorios y ciudades.',
     ['stellarium-web', 'astronomy-engine'], 'Integra el motor de código abierto Stellarium Web Engine; sus catálogos y su modelo de cielo son los del proyecto Stellarium.', immersive=True)
page('lunar.html', 'planetario', 'Fase lunar de hoy', 'Fase lunar de hoy y calendario lunar | HELIOS',
     'Fase, iluminación y edad de la Luna para hoy, con las próximas fases principales calculadas para la zona horaria del observador.',
     ['astronomy-engine', 'meeus', 'usno-moon', 'nasa-svs-moon', 'de440'],
     'La fase se define por la diferencia de longitud eclíptica geocéntrica entre la Luna y el Sol (0°, 90°, 180°, 270°); la iluminación es la fracción del disco iluminado vista desde el centro de la Tierra. Los instantes de fase se obtienen por búsqueda numérica sobre esa diferencia.',
     note='Límites: valores geocéntricos; la hora mostrada depende de la zona horaria elegida; la precisión típica de los instantes es de un minuto frente a USNO.')
page('lunar-2027.html', 'planetario', 'Calendario lunar 2027', 'Calendario lunar 2027: fases de la Luna mes a mes | HELIOS',
     'Las fases de la Luna de todo 2027, día por día, con descarga ICS y CSV para Buenos Aires y comparación con fuentes oficiales.',
     ['astronomy-engine', 'usno-moon', 'nasa-svs-moon', 'meeus'],
     'Calendario anual precalculado con el mismo método de búsqueda de fases; se publica el archivo de datos para su verificación independiente.')
page('events.html', 'planetario', 'Eclipses y fenómenos', 'Eclipses, conjunciones y fenómenos astronómicos | HELIOS',
     'Próximos eclipses de Sol y de Luna, conjunciones, elongaciones, tránsitos, equinoccios y solsticios calculados para el observador, con enlaces al canon de NASA.',
     ['astronomy-engine', 'espenak2006', 'nasa-eclipse', 'meeus', 'de440'],
     'Los fenómenos se calculan por búsqueda numérica de mínimos de separación angular y de cruces de longitud; los eclipses locales se evalúan con la geometría Sol–Luna–observador.',
     note='Límites: las franjas y horarios oficiales deben consultarse en el canon de NASA; los eclipses locales no incluyen el perfil del limbo lunar.')
page('stellar.html', 'planetario', 'Astrometría Gaia DR3', 'Laboratorio de astrometría estelar Gaia DR3 | HELIOS',
     'Diez mil estrellas de Gaia DR3 con movimiento propio, paralaje e incertidumbres; propagación de coordenadas entre épocas y comparación con ERFA.',
     ['gaia-dr3', 'gaia-mission', 'lindegren2021', 'sofa'],
     'Las posiciones ICRS de Gaia DR3 (época J2016.0) se propagan con movimiento espacial lineal; la muestra de 7657 fuentes con solución completa se contrasta con ERFA (RMS 0,0003 mas a J2050).',
     note='Límites: muestra limitada por brillo (G ≤ 8), no es un censo completo; las estrellas más brillantes que G ≈ 4 tienen astrometría Gaia degradada.')
page('observatories.html', 'planetario', 'Observatorios', 'Observatorios astronómicos y lugares de observación | HELIOS',
     'Observatorios profesionales del mundo con coordenadas, altitud y acceso directo al cielo calculado desde cada sitio.',
     ['astronomy-engine', 'expl-suppl'], 'Directorio de observatorios con coordenadas geodésicas publicadas por cada institución; el cielo se calcula para esas coordenadas.')
page('observation-planner.html', 'planetario', 'Planificador de observación', 'Planificador de observación astronómica | HELIOS',
     'Ventanas geométricas por objetivo, observatorio, altura, masa de aire relativa, crepúsculo y separación lunar; gráficos y exportación CSV y JSON.',
     ['astronomy-engine', 'horizons', 'kasten1989', 'astroplan'],
     'Efemérides topocéntricas con Astronomy Engine. Las direcciones fijas J2000 se rotan al equinoccio de fecha sin movimiento propio, paralaje ni aberración anual. La altura del Sol, de la Luna y del objetivo es geométrica; masa de aire relativa de Kasten y Young (1989) usando la altura aparente con refracción estándar.',
     note='No predice meteorología, seeing, brillo del cielo ni obstrucciones; los intervalos más cortos que la cadencia pueden perderse. La prueba contra JPL se limita a las fechas, cuerpos y sitio archivados.',
     lastmod='2026-12-18')
page('guia.html', 'planetario', 'Cómo observar', 'Cómo observar el cielo con HELIOS',
     'Guía práctica para usar el planetario: elegir lugar y hora, buscar astros, interpretar altura y azimut y comprobar resultados.',
     ['meeus', 'expl-suppl'], 'Guía de uso; no introduce cálculos propios.')

# --- Sistema solar ----------------------------------------------------------
page('planets.html', 'sistema-solar', 'Atlas planetario', 'Atlas planetario y lunar | HELIOS',
     'Atlas de planetas y satélites con parámetros físicos y orbitales de referencia, rotación, inclinación axial y mapas derivados de observaciones de misiones de NASA y ESA.',
     ['jpl-ssd-phys', 'nssdc', 'iau-wgccre', 'de440'],
     'Los parámetros físicos proceden de las tablas de NASA/JPL y NSSDCA; los ejes de rotación siguen las recomendaciones del grupo de trabajo IAU WGCCRE. Los mapas son mosaicos de misiones identificadas en cada ficha.',
     note='Límites: los mapas pueden ser composiciones o colores realzados (se indica en cada caso); las escalas visuales no son proporcionales salvo indicación.')
page('solar.html', 'sistema-solar', 'Sol y clima espacial', 'Ciclo solar y clima espacial | HELIOS',
     'El ciclo solar 25, las escalas de NOAA para tormentas de radio, radiación y geomagnéticas, y las imágenes del Solar Dynamics Observatory.',
     ['hathaway2015', 'silso', 'swpc-cycle', 'sdo'],
     'Los datos en tiempo real proceden de los servicios públicos de NOAA SWPC; las imágenes, de NASA SDO. HELIOS no produce pronósticos propios: muestra los publicados y su hora de emisión.',
     note='Límites: el máximo del ciclo 25 se fija a posteriori con el número de manchas suavizado (SILSO); las fechas del ciclo 26 son estimaciones con incertidumbre de años.')
page('bayes.html', 'sistema-solar', 'Inferencia bayesiana', 'Laboratorio de inferencia bayesiana (MCMC) | HELIOS',
     'Ajuste de modelos a datos con incertidumbre por MCMC de conjunto invariante afín: posteriores, intervalos creíbles, R̂, tiempo de autocorrelación y comprobación con mínimos cuadrados.',
     ['goodman2010', 'emcee2013', 'gelman2013', 'vehtari2021', 'hogg2010', 'schwarz1978'],
     'Muestreador de conjunto de Goodman y Weare (2010) con movimiento de estiramiento, verosimilitud gaussiana con dispersión extra opcional y priors uniformes acotados; diagnósticos R̂ dividido, τ integrado y aceptación; validación frente a la solución analítica de mínimos cuadrados ponderados.',
     note='Límites: errores gaussianos independientes; sin errores en x ni covarianzas; el BIC no es una evidencia bayesiana completa.')
page('fits.html', 'sistema-solar', 'Imágenes FITS', 'Laboratorio de imágenes astronómicas FITS | HELIOS',
     'Inspección local de imágenes FITS primarias: cabecera, estadística de píxeles en unidades físicas, histograma y procedencia.',
     ['fits2010', 'astropy2022'], 'Lectura en el navegador de la HDU primaria según el estándar FITS 3.0 (BITPIX, BSCALE, BZERO); los archivos no se envían a ningún servidor.',
     note='Límites: solo HDU primaria de imagen; no interpreta WCS completo ni tablas binarias.')
page('gravitational-waves.html', 'sistema-solar', 'Ondas gravitacionales', 'Laboratorio de señales de ondas gravitacionales | HELIOS',
     'Análisis local de series de deformación (strain) muestreadas uniformemente: FFT, densidad espectral y procedencia, con enlaces a GWOSC.',
     ['gwosc2021'], 'Transformada de Fourier y densidad espectral de potencia de una serie temporal uniforme; el ejemplo sintético es una prueba matemática, no una observación.',
     note='Límites: no realiza filtrado adaptado ni estimación de parámetros de la fuente.')
page('labs.html', 'sistema-solar', 'Laboratorios de dinámica', 'Laboratorios científicos de dinámica y astrofísica | HELIOS',
     'Laboratorios reproducibles de mecánica orbital, problema de tres cuerpos, tránsitos, estadística, relatividad, espectroscopía y cosmología, con su modelo y sus límites.',
     ['vallado2013', 'nist-codata', 'exoplanet-archive', 'astropy2022', 'de440'],
     'Cada laboratorio identifica su modelo (analítico, numérico o estadístico), sus constantes (CODATA 2018, IAU) y una prueba de regresión publicada en el repositorio.',
     note='Límites: modelos didácticos y de investigación exploratoria; no sustituyen software de misión ni análisis revisados por pares.')

# --- Cielo histórico --------------------------------------------------------
page('historical.html', 'historico', 'Simulador del cielo histórico', 'Simulador del cielo histórico | HELIOS',
     'El cielo de cualquier fecha entre −3000 y 3000 para un lugar dado, con movimiento propio y paralaje estelar, precesión de largo plazo, nutación IAU 2000B e incertidumbre de ΔT.',
     ['de440', 'horizons', 'astronomy-engine', 'vsop87'] + STARS + ['xhip'] + TIME + ['iau-const', 'd3celestial'],
     'Las estrellas se propagan desde su época de catálogo (Gaia DR3 J2016.0 o Hipparcos J1991.25) con movimiento espacial rectilíneo, incluidos paralaje y velocidad radial; se aplican paralaje anual y aberración, precesión de Vondrák, Capitaine y Wallace (2011) con sesgo de marco IERS 2010 y nutación IAU 2000B. El Sol, la Luna, los planetas y Plutón se toman de la efeméride numérica JPL DE441 (Park et al. 2021) en la representación de Chebyshev de HELIOS, que coincide con JPL Horizons dentro de 0,02″ entre −3000 y +3000. Los planetas se reducen con la misma matriz. Entre 1973 y 2027 la hora UTC se convierte a UT1 con el IERS; antes, la hora indicada es UT y TT − UT sigue a Espenak y Meeus (2006).',
     note='Límites: σ(ΔT) ≈ 0,8·t² s con t = (año − 1820)/100 (Morrison y Stephenson 2004), es decir unos 31 min en −3000 (7,7° de rotación terrestre); fuera de −3000 a +3000 se vuelve a la teoría VSOP87 truncada, que pierde precisión fuera de 1700–2200; las figuras de constelaciones son convenciones modernas de la IAU.')
page('cycles.html', 'historico', 'Ciclos astronómicos', 'Ciclos astronómicos y cronología antigua | HELIOS',
     'Saros, metónico, calípico, octaeteris y exeligmos: períodos, residuos y su uso en la cronología antigua, con comparación numérica de eventos.',
     ['espenak2006', 'freeth2006', 'evans1998', 'meeus', 'astronomy-engine'],
     'Los períodos se expresan en meses sinódicos, dracónicos y anomalísticos medios; los residuos se calculan frente a las duraciones medias modernas.')
page('chronos.html', 'historico', 'CHRONOS · cronología', 'CHRONOS: cronología astronómica y calendarios antiguos | HELIOS',
     'Conversión entre años olímpicos, calendario romano y juliano, días julianos y geometría solar antigua, con un motor en Python ejecutado en el navegador.',
     ['samuel1972', 'bickerman1980', 'hannah2005', 'meeus'],
     'El cálculo se ejecuta en Pyodide con el módulo chronos.py publicado; las conversiones usan el calendario juliano proléptico y la cuenta astronómica de años (0 = 1 a. C.).')
page('roman-calendar.html', 'historico', 'Calendario romano', 'Calendarium Romanum: calendario romano y juliano | HELIOS',
     'Calendas, nonas e idus, años consulares y ab urbe condita, y un catálogo de acontecimientos con su grado de certeza documental.',
     ['feeney2007', 'samuel1972', 'bickerman1980', 'hannah2005'],
     'Las fechas se expresan en calendario juliano proléptico; las anteriores a la reforma de 46 a. C. se señalan como aproximadas, porque la intercalación republicana no es reconstruible con exactitud.')
page('ancient-calendars.html', 'historico', 'Egipto y Mesopotamia', 'Calendarios de Egipto y Mesopotamia · Sotis, Sumer y Babilonia | HELIOS',
     'Recorre el año egipcio, calcula el orto helíaco de Sirio en cinco lugares del Nilo y compara los calendarios de Sumer y la tradición caldea de Babilonia.',
     ['eg-time','eg-ucl','eg-jones','eg-sirius','eg-imcce','ur-firth','bab-months','bab-chal','bab-vit','hip2007','vondrak2011','mccarthy2003','astronomy-engine','espenak2006'],
     'El ordinal civil empieza en 1. Cada mes regular suma 30 días. Las comparaciones usan una lunación media de 29,530589 días y un año trópico medio de 365,24219 días. Para Sirio se propaga HIP 32349 desde J1991,25 con movimiento propio, velocidad radial, paralaje y aberración anual. Se aplican precesión de Vondrák y nutación IAU 2000B. Se busca por bisección la hora a la que Sirio alcanza la altura aparente elegida y se evalúa la altura geométrica del centro del Sol. Se comprueban dos amaneceres consecutivos entre junio y agosto julianos.',
     note='Horizonte plano, altura del observador de 0 m, refracción estándar para la estrella y ΔT según el modelo de Astronomy Engine. Antes del año astronómico −1999 la estimación de ΔT extrapola el intervalo del canon de NASA. El polvo, la extinción, el relieve y la agudeza visual pueden desplazar la primera visibilidad. Los ejemplos de los textos antiguos son independientes de esta simulación.', lastmod='2026-12-19')
page('historical-eclipses.html', 'historico', 'Eclipses documentados', 'Eclipses documentados: prueba del cielo histórico con JPL DE441 | HELIOS',
     'Diez eclipses de la Antigüedad registrados por Ptolomeo, Heródoto, Tucídides, Livio y otros, contrastados con el motor de HELIOS y con JPL DE441, con la incertidumbre de ΔT.',
     ['de440', 'horizons', 'astronomy-engine', 'espenak2006', 'morrison2004', 'stephenson2016', 'stephenson1997', 'meeus'],
     'Circunstancias locales a partir de las direcciones topocéntricas del Sol y la Luna con JPL DE441 y con Astronomy Engine; ΔT de Espenak y Meeus (2006) con σ = 0,8 t² s.',
     note='Los lugares de algunos testimonios son supuestos; ΔT antiguo se deriva en parte de estos mismos registros, de modo que la prueba mide coherencia y no exactitud absoluta.', lastmod='2026-12-19')
page('eclipse-calculator.html', 'historico', 'Calculadora de eclipses', 'Calculadora de eclipses: cualquier fecha y lugar con JPL DE441 | HELIOS',
     'Eclipses de Sol y de Luna vistos desde cualquier lugar entre −3000 y +3000, con contactos, magnitud, oscuración y altura calculados con JPL DE441, y el efecto de la incertidumbre de ΔT a ±σ.',
     ['de440', 'horizons', 'astronomy-engine', 'espenak2006', 'espenak2009', 'nasa-eclipse', 'morrison2004', 'stephenson2016', 'meeus'],
     'Sicigias de Astronomy Engine refinadas con JPL DE441; circunstancias locales a partir de las direcciones topocéntricas (eclipses de Sol) y geocéntricas con aberración anual y sombra agrandada en 1/85 (eclipses de Luna); ΔT de Espenak y Meeus (2006) con σ = 0,8 t² s.',
     note='La Luna se trata como esfera, sin perfil del limbo; horizonte plano al nivel del mar; antes de alrededor de 500 a. C. ΔT es una extrapolación.', lastmod='2026-12-19')
page('pharaohs.html', 'historico', 'Faraones y dinastías', 'Faraones y dinastías: Manetón, lista de Abidos y cronología | HELIOS',
     'Índice de los reyes de Egipto de la dinastía I a Cleopatra VII, con los reyes heracleopolitanos, del Segundo Período Intermedio y los hicsos, nombres en jeroglíficos y transliteración, Manetón según Africano y Eusebio, las listas completas de Abidos y del Canon de Turín según Ryholt, las de Karnak y Saqqara, los calendarios y acontecimientos de cada reinado, el cielo histórico de sus fechas y la cronología de Hornung, Krauss y Warburton.',
     ['hkw2006', 'shaw2000', 'waddell1940', 'beckerath1999', 'leprohon2013', 'ryholt1997', 'ryholt2004', 'wiki-turin', 'wiki-abydos', 'hayes1971', 'parker1950', 'depuydt1997', 'porten-yardeni', 'horn-wood1954', 'skeat1993', 'samuel1972', 'bickerman1980', 'hannah2005', 'toomer1984', 'depuydt1995', 'de440', 'espenak2006', 'bronkramsey2010', 'dee2013', 'unicode-egy'],
     'Las fechas de cada reinado siguen al Metropolitan Museum of Art; las de cada dinastía, a Hornung, Krauss y Warburton (2006). Manetón se cita por la edición de Waddell; la lista de Abidos, por su número de cartucho; Karnak, por la numeración de Lepsius; Saqqara, desde Ramsés II. Los reyes de las dinastías IX–X siguen a Hayes (1971) y los de las dinastías XIII–XVII a Ryholt (1997).',
     note='Las fechas anteriores a 664 a. C. son estimaciones; varias equivalencias entre los nombres de Manetón y los reyes siguen discutidas; la escritura jeroglífica es una forma estándar sin determinativos.', lastmod='2026-12-19')
page('egyptian-events.html', 'historico', 'Acontecimientos y calendarios egipcios', 'Acontecimientos y calendarios egipcios: conversor y fechas atestiguadas | HELIOS',
     'Conversor entre los calendarios juliano, gregoriano, civil egipcio y alejandrino y el Canon real de Ptolomeo, con acontecimientos fechados de la historia de Egipto, sus fuentes y el grado de certeza de cada equivalencia; publicado también como paquete de Python con pruebas.',
     ['toomer1984', 'depuydt1995', 'parker1950', 'neugebauer-volten1938', 'depuydt1997', 'meeus', 'de440', 'horn-wood1954', 'cowley1923', 'kraeling1953', 'porten-yardeni', 'parker-dubberstein1956', 'skeat1993', 'samuel1972', 'bickerman1980', 'hannah2005', 'borchardt1899', 'krauss1985', 'krauss2006', 'hkw2006', 'stephenson1997', 'espenak2006', 'espenak2009'],
     'Números enteros de día juliano; calendario civil egipcio continuo de 365 días contado en la era de Nabonasar (26 de febrero de 747 a. C.); Canon de Ptolomeo con 55 reinados hasta Antonino; calendario alejandrino desde el 29 de agosto de 25 a. C. y era de Diocleciano desde el 29 de agosto de 284. Lunas nuevas verdaderas según Meeus (1998), corregidas con 960 conjunciones de JPL DE441 (error máximo de 6,4 min), con el ΔT de Espenak y Meeus (2006); ciclo lunar de 25 años del papiro Carlsberg 9; dobles fechas de Elefantina según Horn y Wood (1954). La versión en JavaScript se comprueba con 600 fechas y 300 días lunares de la referencia en Python.',
     note='Los años de reinado de los documentos no siempre coinciden con los del Canon; las fechas macedonias, babilónicas y romanas republicanas se registran pero no se convierten por sí solas; los ortos de Sotis dependen del lugar y del umbral de visibilidad; el día lunar se cuenta desde la conjunción y no modela la visibilidad del último creciente; antes de 500 a. C. el ΔT es una extrapolación.', lastmod='2026-12-19')
page('sothic-dating.html', 'historico', 'Fechación sótica', 'Fechación sótica: Illahun, Ebers y el orto helíaco de Sirio | HELIOS',
     'Los registros del orto de Sirio en los papiros de Illahun y Ebers, fechados con el modelo de orto helíaco de HELIOS para Menfis, Illahun, Tebas y Elefantina y cuatro umbrales de visibilidad.',
     ['borchardt1899', 'parker1950', 'krauss1985', 'luft1992', 'schaefer2000', 'krauss2006', 'hkw2006', 'censorinus', 'eg-sirius', 'hip2007', 'astronomy-engine'],
     'El orto se calcula con la estrella HIP 32349 propagada desde J1991,25 y el Sol de Astronomy Engine; se busca el año en que la primera visibilidad cae en la fecha civil del registro, con el año civil de 365 días anclado en el 1 de Thot del año 1 de Nabonasar.',
     note='Horizonte plano, refracción estándar y depresión solar fija como sustituto del arcus visionis; no se modelan extinción ni relieve; se supone un calendario civil continuo y la atribución habitual de cada registro.', lastmod='2026-12-19')
page('greek-calendar.html', 'historico', 'Calendarios griegos', 'Calendarios griegos locales | HELIOS',
     'Comparación de meses de Atenas, Delos, Delfos y del mecanismo de Anticitera, sin convertir días ni suponer comienzos de año idénticos.',
     ['samuel1972', 'hannah2005', 'freeth2006', 'meritt1961', 'pritchett1947', 'trumpy1997', 'evans-berggren2006', 'iversen2017', 'bickerman1980', 'lehoux2007'], 'Alineación relativa de meses según la bibliografía especializada; no es una conversión día a día.')
page('olympia.html', 'historico', 'Olimpiadas', 'Olimpiadas griegas: cronología desde 776 a. C. | HELIOS',
     'Conversión de años históricos a la era olímpica convencional, que comienza en 776 a. C., con sus límites documentales.',
     ['samuel1972', 'bickerman1980', 'christesen2007', 'freeth2008', 'hannah2005'], 'La era olímpica es una convención cronográfica posterior; la herramienta sitúa un año en el ciclo, no fecha un festival concreto.')
page('antikythera.html', 'historico', 'Mecanismo de Anticitera', 'Mecanismo de Anticitera y ciclos astronómicos | HELIOS',
     'Modelo didáctico del mecanismo de Anticitera: diales metónico, de saros y olímpico, con las relaciones de engranajes publicadas.',
     ['freeth2006', 'freeth2021', 'evans1998', 'price1974', 'freeth2008', 'freeth2014', 'freethjones2012', 'carman2014', 'iversen2017', 'jones2017'],
     'Las relaciones de engranajes siguen las reconstrucciones publicadas por Freeth et al. (2006, 2021); la animación es un modelo, no una réplica mecánica.')
page('gnomonica.html', 'historico', 'Gnomónica', 'Gnomónica: relojes de sol y sombras | HELIOS',
     'Geometría del gnomon y de los relojes de sol antiguos: sombras, horas temporales y declinación solar, con referencia al libro IX de Vitruvio.',
     ['gibbs1976', 'vitruvius', 'evans1998', 'meeus', 'hannah2009', 'winter2013', 'talbert2017', 'toomer1984'], 'Geometría ideal del gnomon sobre plano horizontal; la declinación solar se introduce o se calcula para la fecha.')
page('sextant.html', 'historico', 'Sextante y navegación', 'Sextante histórico y astronomía de posición | HELIOS',
     'Reducción de alturas observadas con sextante: corrección de índice, depresión del horizonte, refracción y recta de altura.',
     ['bowditch', 'meeus', 'simbad', 'astronomy-engine', 'usno-celnav'], 'Se usan 21 posiciones estelares J2000 precargadas y efemérides topocéntricas de Astronomy Engine. El modelo de refracción de Sæmundsson se evalúa sobre la altura geométrica y se invierte por bisección entre 3° y 90°. El ajuste local utiliza mínimos cuadrados sobre las rectas de altura. SIMBAD se ofrece como referencia.', lastmod='2026-12-18')
page('horologia.html', 'historico', 'Relojes de sol y horas romanas', 'Horologia: relojes de sol, analema y horas romanas | HELIOS',
     'Reloj de sol horizontal para cualquier lugar y época con las líneas de las horas temporales romanas, analema anual, ecuación del tiempo y duración de las horas del día y de la noche, con referencia a Vitruvio IX.',
     ['vitruvius', 'gibbs1976', 'evans1998', 'hannah2005', 'meeus', 'astronomy-engine', 'espenak2006'],
     'La posición aparente del Sol (Astronomy Engine, con refracción estándar) se calcula para el lugar y la fecha, en calendario juliano o gregoriano. El extremo de la sombra de un gnomon vertical sobre un plano horizontal se proyecta cada 5 minutos en los solsticios y el equinoccio del año; las horas temporales dividen en doce partes iguales el intervalo entre la salida y la puesta del Sol (borde superior, −0,833°). La ecuación del tiempo es la diferencia entre el tiempo solar verdadero y el medio.',
     note='Plano horizontal ideal y gnomon puntual; no modela relojes esféricos (escafa) ni verticales declinantes. Antes de 1600 la hora en tiempo medio depende de ΔT; la geometría solar (declinación) no.')
page('vitruvius.html', 'historico', 'Vitruvio · relojes y calendarios', 'Vitruvio, relojes de sol y calendarios antiguos | HELIOS',
     'Explora los libros IX y X de Vitruvio con una escafa 3D, un analema geométrico, cinco ciudades antiguas, un regulador de agua y los calendarios solar y lunar.',
     ['vit-books', 'vit-bude', 'vit-bowl', 'gibbs1976', 'hannah2005', 'vit-months'],
     'En el equinoccio φ = arctan(sombra / altura) para estas latitudes norte. Se adopta ε = 360°/15 = 24° de IX.7.4. Para el ángulo anual λ, δ = arcsen(sen ε · sen λ). Con H₀ = arccos(−tan φ · tan δ) en grados, las horas de luz son D = 2H₀ / 15. La sombra vertical sobre el suelo mide h · tan(φ − δ) al mediodía. Una hora diurna dura 60D/12 minutos y el caudal relativo es 12/D. La fracción lunar iluminada se aproxima por (1 − cos(2πt/29,53059))/2 con t en días.',
     note='Reconstrucción didáctica con horizonte plano, centro del Sol, declinación fija durante el día y sin refracción. La marca 1 coincide por convenio con el equinoccio de primavera boreal y las 365 marcas son equidistantes. Los botones de estación usan el ángulo exacto e indican la marca más cercana. El caudal supone volumen fijo y llenado uniforme cada día. Se excluyen pérdidas, presión variable y detalles constructivos desconocidos. El modelo no fecha testimonios ni identifica piezas arqueológicas.', lastmod='2026-12-18')
# --- Método ------------------------------------------------------------------
page('methodology.html', 'metodo', 'Metodología y límites', 'Métodos, fuentes y límites | HELIOS',
     'Cómo calcula HELIOS: marcos de referencia, escalas de tiempo, precesión y nutación, catálogos estelares, validación con JPL y ERFA, y límites conocidos.',
     ASTRO_CORE + STARS + TIME, '', sources=True)
page('science.html', 'metodo', 'Validación con JPL y ERFA', 'Validación con NASA/JPL Horizons y ERFA | HELIOS',
     'Comparación de HELIOS con 180 vectores de referencia de JPL Horizons y de la propagación Gaia con ERFA, con datos y sumas SHA-256 publicados.',
     ['horizons', 'de440', 'sofa', 'gaia-dr3'], 'Las referencias se adquieren con flujos de trabajo reproducibles y se conservan con su suma SHA-256; los residuos valen solo para el intervalo y los astros indicados.')
page('academic-standards.html', 'metodo', 'Normas académicas', 'Normas académicas, citación y reproducibilidad | HELIOS',
     'Niveles de evidencia, reproducibilidad, política de fuentes y forma de citar HELIOS.', ['wilkinson2019'], '')
page('research.html', 'metodo', 'Centro de investigación', 'Investigación, datos y fuentes astronómicas | HELIOS',
     'Preguntas de investigación reproducibles con datos de JPL Horizons, Gaia DR3 y ERFA, y constructor de consultas ADQL.', ['horizons', 'gaia-dr3', 'sofa'], '')
page('teaching.html', 'metodo', 'Docencia', 'Docencia y prácticas de laboratorio | HELIOS',
     'Diez prácticas universitarias sugeridas sobre marcos de referencia, efemérides, astrometría y cronología, con criterios de evaluación.', ['meeus', 'expl-suppl', 'gaia-dr3'], '')
page('academic-ai.html', 'metodo', 'Búsqueda académica asistida', 'Búsqueda académica asistida en archivos astronómicos | HELIOS',
     'Búsqueda semántica local y consultas reproducibles a Crossref, SIMBAD, MAST, NASA Exoplanet Archive y GWOSC, con procedencia de cada resultado.',
     ['simbad', 'exoplanet-archive'], 'La similitud semántica ordena resultados recuperados de archivos identificados; no genera ni interpreta observaciones.')

# --- Anexo: Tierra y vuelos espaciales -------------------------------------
ANNEX_PAGES = [
 ('spaceflight.html', 'Satélites y sondas', 'Satélites, sondas y vuelos espaciales | HELIOS', 'Seguimiento de satélites con elementos GP de CelesTrak y posiciones de sondas interplanetarias consultadas en JPL Horizons.', ['celestrak', 'sgp4', 'horizons'], 'Las órbitas de satélites se propagan con SGP4 a partir de elementos GP públicos; su precisión disminuye con la antigüedad del conjunto de elementos.'),
 ('satellites.html', 'Tierra orbital 3D', 'Satélites en órbita alrededor de la Tierra en 3D | HELIOS', 'Globo terrestre en 3D con satélites propagados con SGP4 a partir de los elementos orbitales de CelesTrak.', ['celestrak', 'sgp4', 'vallado2013'], 'Propagación SGP4; altitudes visualmente comprimidas.'),
 ('starman.html', 'Tesla Roadster · Starman', 'Tesla Roadster y Starman en órbita solar | HELIOS', 'Posición heliocéntrica del Tesla Roadster lanzado en 2018, según JPL Horizons, con material audiovisual original de SpaceX.', ['starman-horizons'], 'Efemérides de JPL Horizons para el objeto −143205.'),
 ('cameras.html', 'Cámaras de la Luna y Marte', 'Cámaras de la Luna, Marte y observatorios | HELIOS', 'Accesos a imágenes oficiales de LRO, Perseverance, Curiosity, Mars Express y cámaras públicas de observatorios.', ['sdo'], 'Directorio de fuentes oficiales; HELIOS no procesa las imágenes.'),
 ('deep-space.html', 'Cámaras del sistema solar', 'Cámaras del sistema solar | HELIOS', 'Imágenes recientes publicadas por misiones de NASA y ESA en Marte, Júpiter, el Sol y la Tierra.', ['sdo', 'epic'], 'Directorio de imágenes oficiales con su fecha de publicación.'),
 ('radio.html', 'Radioastronomía y DSN', 'Radioastronomía y Deep Space Network | HELIOS', 'Conversión de frecuencia y longitud de onda, resolución angular de una antena y acceso al seguimiento de la Deep Space Network.', ['thompson2017', 'dsn', 'nist-codata'], 'Resolución por el criterio de difracción θ ≈ 1,22 λ/D.'),
 ('earth-live.html', 'La Tierra desde satélites', 'La Tierra y la Luna desde satélites | HELIOS', 'Imágenes recientes de la Tierra desde DSCOVR/EPIC, satélites geoestacionarios y mapas lunares.', ['epic'], 'Directorio de imágenes oficiales.'),
 ('earth-dual.html', 'Tierra dual 3D', 'Tierra dual en 3D | HELIOS', 'Globo terrestre con capas de relieve y datos geográficos.', ['wmm2025'], 'Visualización geográfica.'),
 ('magnetic.html', 'Campo magnético terrestre', 'Campo magnético terrestre en 3D (WMM2025) | HELIOS', 'Declinación, inclinación e intensidad del campo magnético terrestre calculadas con el Modelo Magnético Mundial 2025.', ['wmm2025', 'igrf13'], 'Evaluación del desarrollo en armónicos esféricos del WMM2025 (grado 12).'),
 ('weather.html', 'Tiempo y océano', 'Tiempo y océano | HELIOS', 'Pronóstico meteorológico puntual del Instituto Meteorológico de Noruega y accesos a servicios oficiales.', ['metno'], 'Muestra el pronóstico publicado; no es un modelo propio.'),
 ('volcanoes.html', 'Atlas volcánico', 'Atlas volcánico mundial | HELIOS', 'Volcanes holocenos del Global Volcanism Program de la Smithsonian Institution.', ['gvp'], 'Catálogo del Global Volcanism Program.'),
 ('seismic.html', 'Sismos y tsunamis', 'Mapa de sismos y tsunamis | HELIOS', 'Sismos recientes del USGS y avisos oficiales de tsunami.', ['usgs-eq'], 'Datos del catálogo en tiempo real del USGS.'),
 ('radiation.html', 'Radiación ambiental', 'Radiación ambiental | HELIOS', 'Referencias sobre radiación ionizante natural y accesos a redes oficiales de medición.', ['unscear'], 'Directorio de redes de medición y valores de referencia de UNSCEAR.'),
]
for s, m, t, d, r, me in ANNEX_PAGES:
    page(s, 'anexo', m, t, d, r, me)

REDIRECTS = {'planetario-virtual.html': 'planetario.html', 'stellarium-web.html': 'sky.html', 'traffic.html': 'anexo.html',
             'sundials.html': 'horologia.html', 'analemma.html': 'horologia.html', 'solar-arcs.html': 'horologia.html',
             'ancient-clocks.html': 'horologia.html'}

# ---------------------------------------------------------------------------
# English edition (default).  slug: (menu, title, description, method, limits)
# ---------------------------------------------------------------------------
SECTIONS_EN = {'planetario': ('Planetarium', 'Today’s sky from anywhere: stars, planets, the Moon and events.'),
               'sistema-solar': ('Solar System', 'Planets, the Sun and its activity cycle, and dynamics laboratories.'),
               'historico': ('Historical Sky', 'The sky of ancient dates, calendars, cycles and instruments.')}
LABELS_EN = {'metodo': 'Method', 'autor': 'Author & citation', 'anexo': 'Annex', 'anexo_long': 'Annex · Earth and spaceflight',
             'skip': 'Skip to content', 'menu': 'Menu', 'home': 'HELIOS, home', 'sub': 'Computational astronomy laboratory',
             'method_blurb': 'How results are computed, validated and cited.', 'path': 'Breadcrumb',
             'sources': 'Sources, method and limits', 'm': 'Method', 'l': 'Limits', 'b': 'Bibliography and data', 'c': 'How to cite this module',
             'accessed': 'accessed …', 'see': 'DOI: <a href="https://doi.org/10.5281/zenodo.25309150">10.5281/zenodo.25309150</a>.',
             'in': 'In', 'version': 'version', 'author_cite': 'Author, version and citation', 'code': 'Source code',
             'noads': 'No advertising. <a style="display:inline" href="privacy.html">Privacy</a>.', 'legal_role': 'architect specialising in urban planning',
             'license': 'Texts under CC BY 4.0; code as stated in the repository', 'lang_switch': 'Español', 'lang_switch_label': 'Leer en español'}
LABELS_ES = {'metodo': 'Método', 'autor': 'Autor y cita', 'anexo': 'Anexo', 'anexo_long': 'Anexo · Tierra y vuelos espaciales',
             'skip': 'Ir al contenido', 'menu': 'Menú', 'home': 'HELIOS, inicio', 'sub': 'Laboratorio de astronomía computacional',
             'method_blurb': 'Cómo se calcula, se valida y se cita.', 'path': 'Ruta',
             'sources': 'Fuentes, método y límites', 'm': 'Método', 'l': 'Límites', 'b': 'Bibliografía y datos', 'c': 'Cómo citar este módulo',
             'accessed': 'consultado el …', 'see': 'DOI: <a href="https://doi.org/10.5281/zenodo.25309150">10.5281/zenodo.25309150</a>.',
             'in': 'En', 'version': 'versión', 'author_cite': 'Autor, versión y cita', 'code': 'Código fuente',
             'noads': 'Sin publicidad. <a style="display:inline" href="privacy.html">Privacidad</a>.', 'legal_role': 'arquitecto con orientación en urbanismo',
             'license': 'Textos bajo CC BY 4.0; código según el repositorio', 'lang_switch': 'English', 'lang_switch_label': 'Read in English'}

EN = {
 'bayes.html': ('Bayesian inference', 'Bayesian inference laboratory (MCMC) | HELIOS', 'Fitting models to data with uncertainties by affine-invariant ensemble MCMC: posteriors, credible intervals, R̂, autocorrelation time and a check against least squares.',
   'Goodman & Weare (2010) ensemble sampler with the stretch move, Gaussian likelihood with optional extra scatter and bounded uniform priors; split-R̂, integrated τ and acceptance diagnostics; validation against the analytic weighted-least-squares solution.',
   'Independent Gaussian errors; no errors in x or covariances; BIC is not a full Bayesian evidence.'),
 'fits.html': ('FITS images', 'Astronomical FITS image laboratory | HELIOS', 'Local inspection of FITS primary images: header, pixel statistics in physical units, histogram and provenance.',
   'In-browser reading of the primary HDU following the FITS 3.0 standard (BITPIX, BSCALE, BZERO); files are not sent to any server.',
   'Primary image HDU only; no full WCS or binary tables.'),
 'gravitational-waves.html': ('Gravitational waves', 'Gravitational-wave strain signal laboratory | HELIOS', 'Local analysis of uniformly sampled strain series: FFT, spectral density and provenance, with links to GWOSC.',
   'Fourier transform and power spectral density of a uniform time series; the synthetic example is a mathematical test, not an observation.',
   'No matched filtering or source-parameter estimation.'),
 'index.html': ('Home', 'HELIOS · Computational astronomy laboratory and historical sky',
   'The sky of any historical date, computed with stellar proper motion (Hipparcos and Gaia DR3), long-term precession and IERS Earth orientation. Planetarium, Solar System and ancient chronology.',
   'The home demonstration computes the visible sky for a place and date: each star is propagated from its catalogue epoch with proper motion, parallax and radial velocity; Vondrák et al. (2011) precession and IAU 2000B nutation are applied; planets and the Moon come from Astronomy Engine. Earth rotation uses IERS UT1 from 1973 onwards and, for earlier dates, the Espenak and Meeus (2006) ΔT, whose uncertainty is shown on screen.', ''),
 'autor.html': ('Author & citation', 'Author, version, change log and citation of HELIOS',
   'Authorship, version 3.0.0, change log, licence and recommended citation of HELIOS, an independent computational astronomy laboratory by Diego Kurilo.', '', ''),
 'privacy.html': ('Privacy', 'Privacy and visit statistics | HELIOS', 'What data HELIOS processes: anonymous visit statistics with Google Analytics 4, hosting on Cloudflare and GitHub, and the external astronomical services queried by some modules.', '', ''),
 'anexo.html': ('Annex · Earth and spaceflight', 'Annex: Earth and spaceflight | HELIOS',
   'Complementary tools outside the astronomical core of HELIOS: satellites, probes, space cameras, geophysics and weather, with their institutional sources.', '', ''),
 'planetario.html': ('Planetarium & ephemerides', 'Planetarium and ephemerides | HELIOS',
   'Browser planetarium: positions of planets, the Moon and stars for any place and time, ephemeris table, lunar phase, next eclipse and verification against NASA/JPL Horizons.',
   'Planetary positions come from Astronomy Engine’s VSOP87 series and the Moon from a theory derived from Brown; geocentric vectors are reduced to the equinox of date and converted to the observer’s horizontal coordinates with optional Sæmundsson refraction. Against 80 JPL Horizons vectors (DE440/DE441) for 14–21 December 2026 the angular RMS is 0.56″ to 15.1″ depending on the body; another 100 vectors on ten dates between 1950 and 2040 show the error growing away from the present (Mars: up to 11.9″). Atlas stars use proper motion and parallax (Hipparcos 2007 / Gaia DR3).',
   'Arc-minute precision within 1700–2200, degrading outside that interval; refraction does not use local weather; actual visibility depends on the local horizon and sky.'),
 'sky.html': ('360° sky', 'Interactive 360° sky | HELIOS', 'Immersive 360° sky viewer: stars, constellations, planets and the Moon for any place and time, with object search.', 'Full-screen spherical-projection viewer using the same ephemeris engine as the planetarium.', ''),
 'stellarium.html': ('Stellarium engine', 'Stellarium Web Engine in HELIOS', 'Sky simulation with Stellarium Web Engine (AGPL licence): Milky Way, star catalogues and deep-sky objects from observatories and cities.', 'Integrates the open-source Stellarium Web Engine; its catalogues and sky model are those of the Stellarium project.', ''),
 'lunar.html': ('Today’s Moon phase', 'Today’s Moon phase and lunar calendar | HELIOS', 'Phase, illumination and age of the Moon today, with the next principal phases computed for the observer’s time zone.',
   'Phase is defined by the difference in geocentric ecliptic longitude between the Moon and the Sun (0°, 90°, 180°, 270°); illumination is the illuminated fraction of the disc seen from Earth’s centre. Phase instants are found by numerical search on that difference.',
   'Geocentric values; displayed times depend on the selected time zone; typical agreement with USNO is about one minute.'),
 'lunar-2027.html': ('2027 lunar calendar', '2027 Moon phases: full-year lunar calendar | HELIOS', 'Every Moon phase of 2027, day by day, with ICS and CSV downloads for Buenos Aires and comparison with official sources.', 'Pre-computed annual calendar using the same phase search; the data file is published for independent verification.', ''),
 'events.html': ('Eclipses & events', 'Eclipses, conjunctions and astronomical events | HELIOS', 'Upcoming solar and lunar eclipses, conjunctions, elongations, transits, equinoxes and solstices computed for the observer, linked to NASA’s canon.',
   'Events are found by numerical search for minima of angular separation and longitude crossings; local eclipses are evaluated from Sun–Moon–observer geometry.',
   'Official paths and times should be checked in NASA’s canon; local eclipses ignore the lunar limb profile.'),
 'stellar.html': ('Gaia DR3 astrometry', 'Gaia DR3 stellar astrometry laboratory | HELIOS', 'Ten thousand Gaia DR3 stars with proper motion, parallax and uncertainties; coordinate propagation between epochs compared with ERFA.',
   'Gaia DR3 ICRS positions (epoch J2016.0) are propagated with linear space motion; the 7,657 sources with full solutions are compared with ERFA (RMS 0.0003 mas at J2050).',
   'Brightness-limited sample (G ≤ 8), not a complete census; stars brighter than G ≈ 4 have degraded Gaia astrometry.'),
 'observatories.html': ('Observatories', 'Astronomical observatories and observing sites | HELIOS', 'Professional observatories worldwide with coordinates, altitude and direct access to the sky computed from each site.', 'Directory of observatories with geodetic coordinates published by each institution; the sky is computed for those coordinates.', ''),
 'observation-planner.html': ('Observation planner', 'Astronomical observation planner | HELIOS',
   'Geometric observing windows by target and site, altitude, relative air mass, twilight and lunar separation; chart, CSV and JSON export.',
   'Topocentric ephemerides from Astronomy Engine. Fixed J2000 directions are rotated to date without proper motion, annual aberration or parallax. Target, Sun and Moon altitudes are geometric; relative air mass uses the Kasten and Young (1989) formula with standard apparent altitude.',
   'Does not predict weather, seeing, sky brightness or horizon obstructions; intervals shorter than the cadence may be missed. The JPL comparison is confined to the archived site, bodies and dates.'),
 'guia.html': ('How to observe', 'How to observe the sky with HELIOS', 'Practical guide to the planetarium: choosing place and time, finding objects, reading altitude and azimuth, and checking results.', 'User guide; it introduces no calculations of its own.', ''),
 'planets.html': ('Planetary atlas', 'Planetary and lunar atlas | HELIOS', 'Atlas of planets and satellites with reference physical and orbital parameters, rotation, axial tilt and observation-derived maps from NASA and ESA missions.',
   'Physical parameters come from NASA/JPL and NSSDCA tables; rotation axes follow the IAU WGCCRE recommendations. Maps are mission mosaics identified on each card.',
   'Maps may be composites or enhanced colour (stated in each case); visual scales are not proportional unless stated.'),
 'solar.html': ('Sun & space weather', 'Solar cycle and space weather | HELIOS', 'Solar Cycle 25, NOAA scales for radio blackouts, radiation and geomagnetic storms, and Solar Dynamics Observatory imagery.',
   'Real-time data come from NOAA SWPC public services and images from NASA SDO. HELIOS issues no forecasts of its own: it shows those published, with their issue time.',
   'The Cycle 25 maximum is fixed retrospectively from the smoothed sunspot number (SILSO); Cycle 26 dates are estimates uncertain by years.'),
 'labs.html': ('Dynamics laboratories', 'Scientific laboratories in dynamics and astrophysics | HELIOS', 'Reproducible laboratories in orbital mechanics, the three-body problem, transits, statistics, relativity, spectroscopy and cosmology, each with its model and limits.',
   'Each laboratory states its model (analytical, numerical or statistical), its constants (CODATA 2018, IAU) and a regression test published in the repository.',
   'Teaching and exploratory research models; they do not replace mission software or peer-reviewed analyses.'),
 'historical.html': ('Historical sky simulator', 'Historical sky simulator | HELIOS', 'The sky of any date between −3000 and 3000 from a given place, with stellar proper motion and parallax, long-term precession, IAU 2000B nutation and ΔT uncertainty.',
   'Stars are propagated from their catalogue epoch (Gaia DR3 J2016.0 or Hipparcos J1991.25) with rectilinear space motion including parallax and radial velocity; annual parallax and aberration are applied, then Vondrák, Capitaine and Wallace (2011) precession with the IERS 2010 frame bias and IAU 2000B nutation. The Sun, the Moon, the planets and Pluto come from the JPL DE441 numerical ephemeris (Park et al. 2021) in HELIOS’s Chebyshev representation, which agrees with JPL Horizons to within 0.02″ between −3000 and +3000. Planets are reduced with the same matrix. Between 1973 and 2027 UTC is converted to UT1 with IERS data; before, the input time is UT and TT − UT follows Espenak and Meeus (2006).',
   'σ(ΔT) ≈ 0.8·t² s with t = (year − 1820)/100 (Morrison and Stephenson 2004), about 31 min at −3000 (7.7° of Earth rotation); outside −3000 to +3000 the truncated VSOP87 theory is used again, which loses precision outside 1700–2200; constellation figures are modern IAU conventions.'),
 'cycles.html': ('Astronomical cycles', 'Astronomical cycles and ancient chronology | HELIOS', 'Saros, Metonic, Callippic, octaeteris and exeligmos: periods, residuals and their use in ancient chronology, with numerical comparison of events.', 'Periods are expressed in mean synodic, draconic and anomalistic months; residuals are computed against modern mean durations.', ''),
 'chronos.html': ('CHRONOS · chronology', 'CHRONOS: astronomical chronology and ancient calendars | HELIOS', 'Conversion between Olympiad years, the Roman and Julian calendars, Julian days and ancient solar geometry, with a Python engine running in the browser.', 'Computation runs in Pyodide with the published chronos.py module; conversions use the proleptic Julian calendar and astronomical year numbering (0 = 1 BCE).', ''),
 'roman-calendar.html': ('Roman calendar', 'Calendarium Romanum: Roman and Julian calendar | HELIOS', 'Kalends, Nones and Ides, consular and ab urbe condita years, and a catalogue of events with their degree of documentary certainty.', 'Dates are given in the proleptic Julian calendar; those before the reform of 46 BCE are marked approximate, because Republican intercalation cannot be reconstructed exactly.', ''),
 'historical-eclipses.html': ('Documented eclipses', 'Documented eclipses: testing the historical sky with JPL DE441 | HELIOS', 'Ten ancient eclipses recorded by Ptolemy, Herodotus, Thucydides, Livy and others, compared with the HELIOS engine and with JPL DE441, with the uncertainty of ΔT.', 'Local circumstances from the topocentric directions of the Sun and the Moon with JPL DE441 and with Astronomy Engine; ΔT from Espenak and Meeus (2006) with σ = 0.8 t² s.', 'Some places of observation are assumed; ancient ΔT is partly derived from these same records, so the test measures consistency, not absolute accuracy.'),
 'pharaohs.html': ('Pharaohs and dynasties', 'Pharaohs and dynasties: Manetho, the Abydos King List and chronology | HELIOS', 'Index of the kings of Egypt from Dynasty I to Cleopatra VII, with the Herakleopolitan kings, the Second Intermediate Period and the Hyksos, hieroglyphic names and transliteration, Manetho according to Africanus and Eusebius, the complete Abydos list and Turin King List after Ryholt, the Karnak and Saqqara lists, the calendars and events of each reign, the historical sky of its dates and the chronology of Hornung, Krauss and Warburton.', 'Reign dates follow the Metropolitan Museum of Art; dynasty dates follow Hornung, Krauss and Warburton (2006). Manetho is cited from Waddell’s edition; the Abydos list by cartouche number; Karnak by Lepsius’ numbering; Saqqara from Ramesses II. Kings of Dynasties IX–X follow Hayes (1971) and those of Dynasties XIII–XVII Ryholt (1997).', 'Dates before 664 BCE are estimates; several equations between Manetho’s names and the kings remain disputed; the hieroglyphic writing is a standard form without determinatives.'),
 'eclipse-calculator.html': ('Eclipse calculator', 'Eclipse calculator: any date and place with JPL DE441 | HELIOS', 'Solar and lunar eclipses seen from any place between −3000 and +3000, with contacts, magnitude, obscuration and altitude computed with JPL DE441, and the effect of the uncertainty of ΔT at ±σ.', 'Syzygies from Astronomy Engine refined with JPL DE441; local circumstances from the topocentric directions (solar eclipses) and from geocentric directions with annual aberration and a shadow enlarged by 1/85 (lunar eclipses); ΔT from Espenak and Meeus (2006) with σ = 0.8 t² s.', 'The Moon is treated as a sphere, without limb profile; flat horizon at sea level; before about 500 BCE ΔT is an extrapolation.'),
 'egyptian-events.html': ('Egyptian events and calendars', 'Events and the Egyptian calendars: converter and attested dates | HELIOS', 'Converter between the Julian, Gregorian, Egyptian civil and Alexandrian calendars and Ptolemy’s Royal Canon, with dated events of Egyptian history, their sources and the certainty of each equivalence; also published as a tested Python package.', 'Integer Julian Day Numbers; continuous 365-day Egyptian civil calendar counted in the era of Nabonassar (26 February 747 BCE); Ptolemy’s Canon with 55 reigns to Antoninus; Alexandrian calendar from 29 August 25 BCE and era of Diocletian from 29 August 284. True new moons after Meeus (1998), corrected with 960 conjunctions from JPL DE441 (largest error 6.4 min), with the ΔT of Espenak and Meeus (2006); the 25-year lunar cycle of Papyrus Carlsberg 9; the Elephantine double dates after Horn and Wood (1954). The JavaScript port is checked against 600 dates and 300 lunar days from the Python reference.', 'Regnal years in documents do not always coincide with those of the Canon; Macedonian, Babylonian and Roman republican dates are recorded but not converted on their own; Sothic risings depend on place and visibility threshold; the lunar day is counted from conjunction and does not model the visibility of the last crescent; before 500 BCE ΔT is an extrapolation.'),
 'sothic-dating.html': ('Sothic dating', 'Sothic dating: Illahun, Ebers and the heliacal rising of Sirius | HELIOS', 'The records of the rising of Sirius in the Illahun and Ebers papyri, dated with the HELIOS heliacal rising model for Memphis, Illahun, Thebes and Elephantine and four visibility thresholds.', 'The rising is computed with the star HIP 32349 propagated from J1991.25 and the Sun of Astronomy Engine; the year is the one in which first visibility falls on the civil date of the record, with the 365-day civil year anchored on 1 Thoth of Nabonassar year 1.', 'Flat horizon, standard refraction and a fixed solar depression as a proxy for the arcus visionis; extinction and relief are not modelled; a continuous civil calendar and the usual attribution of each record are assumed.'),
 'greek-calendar.html': ('Greek calendars', 'Local Greek calendars | HELIOS', 'Comparison of the months of Athens, Delos, Delphi and the Antikythera mechanism, without day conversion or assuming identical year beginnings.', 'Relative month alignment from the specialist literature; not a day-by-day conversion.', ''),
 'olympia.html': ('Olympiads', 'Greek Olympiads: chronology from 776 BCE | HELIOS', 'Conversion of historical years to the conventional Olympic era beginning in 776 BCE, with its documentary limits.', 'The Olympic era is a later chronographic convention; the tool places a year in the cycle, it does not date a particular festival.', ''),
 'antikythera.html': ('Antikythera mechanism', 'The Antikythera mechanism and astronomical cycles | HELIOS', 'Teaching model of the Antikythera mechanism: Metonic, Saros and Olympiad dials with the published gear ratios.', 'Gear ratios follow the reconstructions published by Freeth et al. (2006, 2021); the animation is a model, not a mechanical replica.', ''),
 'gnomonica.html': ('Gnomonics', 'Gnomonics: sundials and shadows | HELIOS', 'Geometry of the gnomon and ancient sundials: shadows, temporal hours and solar declination, with reference to Book IX of Vitruvius.', 'Ideal gnomon geometry on a horizontal plane; solar declination is entered or computed for the date.', ''),
 'sextant.html': ('Sextant & navigation', 'Historical sextant and position astronomy | HELIOS', 'Reduction of sextant altitudes: index correction, dip, refraction and the line of position.', 'Uses 21 bundled J2000 star positions and topocentric ephemerides from Astronomy Engine. Sæmundsson refraction is evaluated at geometric altitude and inverted by bisection between 3° and 90°. Local position uses a least-squares fit to the lines of position. SIMBAD is a reference.', ''),
 'methodology.html': ('Methods & limits', 'Methods, sources and limits | HELIOS', 'How HELIOS computes: reference frames, time scales, precession and nutation, star catalogues, validation against JPL and ERFA, and known limits.', '', ''),
 'science.html': ('Validation: JPL & ERFA', 'Validation against NASA/JPL Horizons and ERFA | HELIOS', 'Comparison of HELIOS with 180 JPL Horizons reference vectors and of the Gaia propagation with ERFA, with published data and SHA-256 hashes.', 'References are acquired with reproducible workflows and kept with their SHA-256 hash; residuals apply only to the stated interval and bodies.', ''),
 'academic-standards.html': ('Academic standards', 'Academic standards, citation and reproducibility | HELIOS', 'Evidence levels, reproducibility, source policy and how to cite HELIOS.', '', ''),
 'research.html': ('Research centre', 'Research, data and astronomical sources | HELIOS', 'Reproducible research questions with JPL Horizons, Gaia DR3 and ERFA data, and an ADQL query builder.', '', ''),
 'teaching.html': ('Teaching', 'Teaching and laboratory exercises | HELIOS', 'Ten suggested university exercises on reference frames, ephemerides, astrometry and chronology, with assessment criteria.', '', ''),
 'academic-ai.html': ('Assisted literature search', 'Assisted search in astronomical archives | HELIOS', 'Local semantic search and reproducible queries to Crossref, SIMBAD, MAST, the NASA Exoplanet Archive and GWOSC, with the provenance of each result.', 'Semantic similarity ranks results retrieved from identified archives; it neither generates nor interprets observations.', ''),
 'spaceflight.html': ('Satellites & probes', 'Satellites, space probes and spaceflight | HELIOS', 'Satellite tracking with CelesTrak GP elements and interplanetary probe positions queried from JPL Horizons.', 'Satellite orbits are propagated with SGP4 from public GP elements; accuracy decreases with element-set age.', ''),
 'satellites.html': ('Orbital Earth 3D', 'Satellites orbiting the Earth in 3D | HELIOS', '3D globe with satellites propagated with SGP4 from CelesTrak orbital elements.', 'SGP4 propagation; altitudes visually compressed.', ''),
 'starman.html': ('Tesla Roadster · Starman', 'The Tesla Roadster and Starman in solar orbit | HELIOS', 'Heliocentric position of the Tesla Roadster launched in 2018, from JPL Horizons, with original SpaceX footage.', 'JPL Horizons ephemerides for object −143205.', ''),
 'cameras.html': ('Moon & Mars cameras', 'Moon, Mars and observatory cameras | HELIOS', 'Access to official imagery from LRO, Perseverance, Curiosity, Mars Express and public observatory cameras.', 'Directory of official sources; HELIOS does not process the images.', ''),
 'deep-space.html': ('Solar System cameras', 'Solar System cameras | HELIOS', 'Recent images published by NASA and ESA missions at Mars, Jupiter, the Sun and the Earth.', 'Directory of official images with their publication date.', ''),
 'radio.html': ('Radio astronomy & DSN', 'Radio astronomy and the Deep Space Network | HELIOS', 'Frequency–wavelength conversion, antenna angular resolution and access to Deep Space Network tracking.', 'Resolution from the diffraction criterion θ ≈ 1.22 λ/D.', ''),
 'earth-live.html': ('Earth from satellites', 'The Earth and Moon from satellites | HELIOS', 'Recent images of the Earth from DSCOVR/EPIC, geostationary satellites and lunar maps.', 'Directory of official images.', ''),
 'earth-dual.html': ('Dual Earth 3D', 'Dual Earth in 3D | HELIOS', 'Earth globe with relief and geographic layers.', 'Geographic visualisation.', ''),
 'magnetic.html': ('Earth’s magnetic field', 'Earth’s magnetic field in 3D (WMM2025) | HELIOS', 'Declination, inclination and intensity of the geomagnetic field computed with the World Magnetic Model 2025.', 'Evaluation of the WMM2025 spherical-harmonic expansion (degree 12).', ''),
 'weather.html': ('Weather & ocean', 'Weather and ocean | HELIOS', 'Point forecast from the Norwegian Meteorological Institute and links to official services.', 'Shows the published forecast; not a model of its own.', ''),
 'volcanoes.html': ('Volcano atlas', 'World volcano atlas | HELIOS', 'Holocene volcanoes from the Smithsonian Institution’s Global Volcanism Program.', 'Global Volcanism Program catalogue.', ''),
 'seismic.html': ('Earthquakes & tsunamis', 'Earthquake and tsunami map | HELIOS', 'Recent earthquakes from the USGS and official tsunami warnings.', 'Data from the USGS real-time catalogue.', ''),
 'radiation.html': ('Environmental radiation', 'Environmental radiation | HELIOS', 'References on natural ionising radiation and links to official monitoring networks.', 'Directory of monitoring networks and UNSCEAR reference values.', ''),
}
EN['vitruvius.html'] = ('Vitruvius · clocks and calendars', 'Vitruvius, sundials and ancient calendars | HELIOS',
    'Explore Vitruvius Books IX and X with a 3D scaphe, geometric analemma, five ancient cities, a water regulator and solar and lunar calendars.',
    'At the equinox φ = arctan(shadow / height) at these northern latitudes. We use ε = 360°/15 = 24° from IX.7.4. For annual angle λ, δ = arcsin(sin ε · sin λ). With H₀ = arccos(−tan φ · tan δ) in degrees, daylight in hours is D = 2H₀ / 15. Noon shadow on level ground is h · tan(φ − δ). One day hour lasts 60D/12 minutes and relative flow is 12/D. The illuminated fraction of the Moon is approximated by (1 − cos(2πt/29.53059))/2 with t in days.',
    'Educational reconstruction with a flat horizon, solar centre, constant declination during the day and no refraction. Mark 1 is the northern spring equinox by convention and all 365 marks are equally spaced. Season buttons use the exact angle and display the nearest mark. Flow assumes fixed volume and uniform filling each day. The model omits losses, variable pressure and unknown construction details. It cannot date evidence or identify archaeological objects.')
EN['horologia.html'] = ('Sundials & Roman hours', 'Horologia: sundials, the analemma and Roman hours | HELIOS',
   'Horizontal sundial for any place and epoch with the lines of the Roman temporal hours, the annual analemma, the equation of time and the length of day and night hours, with reference to Vitruvius IX.',
   'The apparent position of the Sun (Astronomy Engine, standard refraction) is computed for the place and date, in the Julian or Gregorian calendar. The shadow tip of a vertical gnomon on a horizontal plane is projected every 5 minutes on the solstices and the equinox of the year; temporal hours divide the interval from sunrise to sunset (upper limb, −0.833°) into twelve equal parts. The equation of time is apparent minus mean solar time.',
   'Ideal horizontal plane and point gnomon; spherical (scaphe) and declining vertical dials are not modelled. Before 1600 mean-time clock readings depend on ΔT; the solar geometry (declination) does not.')
DEV_EN = 'Module in preparation: the interface is published for testing and is not part of the academic edition. Its results should not be cited.'

EN['ancient-calendars.html'] = ('Egypt and Mesopotamia', 'Calendars of Egypt and Mesopotamia · Sothis, Sumer and Babylon | HELIOS',
    'Explore the Egyptian year, estimate the heliacal rising of Sirius at five sites along the Nile and compare local Sumerian calendars with Babylonian and Chaldean traditions.',
    'Civil day numbers start at 1. Each regular month adds 30 days. Comparisons use a mean lunation of 29.530589 days and a mean tropical year of 365.24219 days. HIP 32349 is propagated from J1991.25 with proper motion, radial velocity, parallax and annual aberration. Vondrák precession and IAU 2000B nutation are applied. Bisection locates the time when Sirius reaches the chosen apparent altitude. The geometric altitude of the centre of the Sun is then evaluated. Two consecutive mornings between June and August in the Julian calendar bracket each crossing.',
    'Flat horizon, observer at 0 m, standard stellar refraction and the Astronomy Engine model of ΔT. Before astronomical year −1999 the ΔT estimate extrapolates beyond the NASA canon. Dust, extinction, terrain and visual acuity may shift first visibility. Textual examples are independent of the simulation.')

# --- Límites declarados por módulo (19 dic 2026) ------------------------------
_LIM = {
 'sky.html': ('Hereda los límites del planetario: precisión de minuto de arco entre 1700 y 2200, que se degrada fuera de ese intervalo; las figuras de constelaciones son convenciones modernas de la IAU.',
   'It inherits the limits of the planetarium: arc-minute precision between 1700 and 2200, degrading outside that interval; constellation figures are modern IAU conventions.'),
 'stellarium.html': ('Las posiciones, los catálogos y los efectos atmosféricos son los de Stellarium Web Engine y HELIOS no los valida; para cálculos de precisión, la referencia documentada son el planetario y el cielo histórico de HELIOS.',
   'Positions, catalogues and atmospheric effects are those of Stellarium Web Engine and are not validated by HELIOS; for precise work, the documented reference is the HELIOS planetarium and historical sky.'),
 'lunar-2027.html': ('Instantes geocéntricos con la precisión típica de la búsqueda de fases, alrededor de un minuto frente al USNO; la fecha local depende de la zona horaria, de modo que una fase próxima a la medianoche puede caer en otro día en otro huso.',
   'Geocentric instants with the typical precision of the phase search, about one minute against USNO; the local date depends on the time zone, so a phase near midnight can fall on another day in another zone.'),
 'observatories.html': ('Las coordenadas son las que publica cada institución y no se verifican sobre el terreno; el cielo calculado no tiene en cuenta el horizonte local ni las condiciones de observación.',
   'Coordinates are those published by each institution and are not verified on the ground; the computed sky does not account for the local horizon or observing conditions.'),
 'cycles.html': ('Los períodos son medios: las sizigias y los eclipses verdaderos se apartan de ellos en horas; un residuo pequeño frente a las duraciones modernas no prueba que una cultura antigua conociera el ciclo.',
   'Periods are mean values: true syzygies and eclipses depart from them by hours; a small residual against modern durations does not show that an ancient culture knew the cycle.'),
 'chronos.html': ('Las fechas en calendarios lunisolares o de intercalación irregular son aproximadas; antes de la era, la cuenta astronómica de años difiere en uno de la histórica; el resultado es una conversión, no la atestiguación de un acontecimiento.',
   'Dates in lunisolar or irregularly intercalated calendars are approximate; before the era, astronomical year numbering differs by one from the historical count; the result is a conversion, not the attestation of an event.'),
 'roman-calendar.html': ('Antes de 45 a. C. la equivalencia juliana es aproximada y puede errar en días o semanas; entre 45 y 8 a. C. la intercalación trienal errónea de los pontífices desplaza también las fechas, según la reconstrucción que se adopte.',
   'Before 45 BCE the Julian equivalent is approximate and may be wrong by days or weeks; between 45 and 8 BCE the pontiffs’ erroneous triennial intercalation also shifts dates, depending on the reconstruction adopted.'),
 'greek-calendar.html': ('Las equivalencias son alineaciones de meses, no fechas julianas exactas: los calendarios civiles griegos dependían de intercalaciones locales que en su mayoría no se conservan.',
   'Equivalences are alignments of months, not exact Julian dates: Greek civil calendars depended on local intercalations most of which are not preserved.'),
 'olympia.html': ('Situar un año en una olimpiada no fecha los juegos dentro de ese año; como el año olímpico va de verano a verano, un acontecimiento cae en uno u otro año juliano según la mitad del año en que ocurrió.',
   'Placing a year in an Olympiad does not date the games within that year; since the Olympic year runs from summer to summer, an event falls in one or the other Julian year depending on the half of the year in which it happened.'),
 'antikythera.html': ('Los engranajes de las partes perdidas son hipótesis publicadas, no lecturas del instrumento; la animación no reproduce los errores mecánicos ni las tolerancias del original.',
   'The gearing of the lost parts consists of published hypotheses, not readings of the instrument; the animation does not reproduce the mechanical errors or tolerances of the original.'),
 'gnomonica.html': ('El gnomon y el plano son ideales: no se modelan la penumbra, la refracción ni la orientación imperfecta o los errores de construcción de un cuadrante real.',
   'Gnomon and plane are ideal: penumbra, refraction and the imperfect orientation or construction errors of a real dial are not modelled.'),
 'sextant.html': ('La refracción de Sæmundsson supone una atmósfera estándar y se invierte solo entre 3° y 90° de altura; el ajuste por mínimos cuadrados supone errores de altura independientes y no estima los errores instrumentales.',
   'Sæmundsson refraction assumes a standard atmosphere and is inverted only between 3° and 90° of altitude; the least-squares fit assumes independent altitude errors and does not estimate instrumental errors.'),
 'science.html': ('Los residuos valen solo para los intervalos, astros y marcos documentados; no garantizan la exactitud en otras épocas ni para posiciones aparentes que no se compararon.',
   'Residuals hold only for the documented intervals, bodies and frames; they do not guarantee accuracy at other epochs or for apparent positions that were not compared.'),
 'academic-ai.html': ('La ordenación semántica puede omitir resultados pertinentes o destacar otros que no lo son; cada registro devuelto debe verificarse en el archivo de origen.',
   'Semantic ranking can miss relevant results or promote irrelevant ones; each returned record must be checked in its source archive.'),
}
for _s, (_es, _en) in _LIM.items():
    if not P[_s]['note']:
        P[_s]['note'] = 'Límites: ' + _es
    if _s in EN and len(EN[_s]) >= 5 and not EN[_s][4]:
        EN[_s] = EN[_s][:4] + (_en,) + EN[_s][5:]

# --- Uniformidad bibliográfica (autor-fecha de Chicago, 19 dic 2026) ------------
import re as _re
for _k in ['eg-time','eg-ucl','eg-sirius','eg-imcce','bab-months','astroplan','horizons','iers-finals','sofa','iau-wgsn','d3celestial',
           'nasa-eclipse','usno-moon','nasa-svs-moon','silso','swpc-cycle','nssdc','jpl-ssd-phys','celestrak','usgs-eq','metno','epic',
           'dsn','usno-celnav','exoplanet-archive','unicode-egy']:
    _t = REFS[_k]; _m = _re.search(r'<(i|a)\b', _t)
    if _m and _t[:_m.start()].endswith('. ') and 's. f.' not in _t:
        REFS[_k] = _t[:_m.start()] + 's. f. ' + _t[_m.start():]
REFS['kasten1989'] = REFS['kasten1989'].replace('Kasten, F. and A. T. Young. 1989. Revised optical air mass tables and approximation formula.',
    'Kasten, F. y A. T. Young. 1989. «Revised Optical Air Mass Tables and Approximation Formula».')
REFS['hayes1971'] = REFS['hayes1971'].replace('1971. Tablas cronológicas. En ', '1971. «Tablas cronológicas». En ')
