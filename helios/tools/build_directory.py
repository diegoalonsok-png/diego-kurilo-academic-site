"""Build the on-device search index from the HELIOS publication registry."""
import json
from pathlib import Path
import re

from site_registry import P, EN

ROOT = Path(__file__).resolve().parents[1]
# Extra terms for tools whose scientific scope is broader than the menu label.
ALIASES = {
    "index": "portada inicio home",
    "pharaohs": "faraones reyes dinastías Manetón Manetho Abidos Abydos Turín Turin Karnak Saqqara jeroglíficos cartucho kings dynasties hieroglyphs",
    "egyptian-events": "calendario egipcio Thot Nabonasar Canon de Ptolomeo luna nueva lunar Carlsberg Elefantina doble fecha Egyptian calendar double dates",
    "ancient-calendars": "Egipto Mesopotamia Sotis Sirio orto helíaco babilónico Egypt Babylonian Sothis",
    "sothic-dating": "Sotis Sirio Illahun Ebers orto helíaco Sothic heliacal rising Sirius",
    "eclipse-calculator": "eclipse solar lunar contactos magnitud delta T DE441 eclipse calculator",
    "historical-eclipses": "eclipses antiguos Tales Heródoto documented ancient eclipses",
    "vitruvius": "vitruvio vitruvius de architectura IX X reloj clepsidra escafa scaphe reloj de agua ctesibio hidráulica gnomon sombra planta shadow DXF CAD Buenos Aires lunisolar",
    "horologia": "reloj de sol gnomon solar sundial reloj horizontal ecuación del tiempo temporal hours",
    "gnomonica": "shadow gnomon gnomónica analema analemma",
    "sextant": "práctica guiada navegación astros altura corregida horizonte celestial astronómica sight reduction nautical refraction",
    "historical": "épocas personajes civilizaciones history ancient sky delta T",
    "cycles": "metónico Metón exeligmos Saros calípico callippic delta T",
    "chronos": "cronología grecia calendario juliano fechas",
    "roman-calendar": "roma julio césar cesar kalendas calendas idus consules emperadores roman dates",
    "greek-calendar": "griego grecia athens atenas meses ático",
    "olympia": "olimpiadas olímpicos olympics",
    "antikythera": "antikythera anticitera mecanismo engranajes",
    "planetario": "efemérides ephemeris planets planetas luna constelaciones telescopio estrellas sky",
    "observation-planner": "twilight planificar observación salida puesta luna masa aire altitude airmass target planificador de observación",
    "events": "eclipse solar eclipse lunar eclipses phases calendario tránsito",
    "fits": "aperture photometry fotometría apertura píxel imágenes WCS TAN astropy images",
    "stellar": "fotometría Gaia DR3 paralaje magnitud estrellas catálogo proper motion photometry",
    "science": "precisión exactitud efemérides NASA JPL Horizons benchmark ERFA",
    "labs": "termodinámica radiación espectros espectroscopía estadística órbitas análisis curva de luz tránsitos exoplanetas cosmología Doppler cinemática FLRW dynamics orbits statistics transit cosmology spectroscopy",
    "gravitational-waves": "ondas gravitacionales gravitational waves LIGO Fourier FFT",
    "research": "investigación reproducibilidad research",
    "autor": "Diego Kurilo biografía DOI citation autor",
    "solar": "sol tormentas solares viento solar flares sun",
    "guia": "aprendizaje tutorial aprender principiante guía observación beginner",
    "earth-live": "tierra en vivo satélite",
    "academic-ai": "inteligencia artificial arxiv literatura papers",
}

def build():
    rows=[]
    for path,page in P.items():
        if not page["index"]:
            continue
        slug=path.removesuffix(".html")
        en=EN[path]
        extra=" ".join((page["title"],en[1],ALIASES.get(slug,"")))
        extra=re.sub(r'(\s*\|\s*HELIOS\b|\bHELIOS · )',' ',extra)
        rows.append([slug,page["sec"],page["menu"],en[0]," ".join(extra.split())])
    rows.extend([
        ["nucleogenesis/","sistema-solar","Nucleogénesis cósmica","Cosmic nucleogenesis","nucleosynthesis elementos nucleosíntesis"],
        ["nucleogenesis/stellar-chronology","sistema-solar","Hornos estelares","Stellar chronology","nucleogénesis cronología evolución estelar stellar evolution"],
    ])
    return rows

def write_index():
    rows=build()
    (ROOT/'module-index.json').write_text('[\n'+',\n'.join(json.dumps(row,ensure_ascii=False) for row in rows)+'\n]\n',encoding='utf-8')

if __name__ == '__main__':
    write_index()
