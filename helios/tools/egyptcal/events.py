"""Curated dated events of Egyptian chronology, each with the date as attested, its source and the
assumptions needed to place it on the Julian calendar. Resolution yields the same day in every
calendar of the package. Dates attested only as a regnal year and a civil date need an absolute
accession year; those are taken from the chronology used by the HELIOS index and are marked."""
import json
from pathlib import Path
from .calendars import (jdn_from_civil, jdn_from_julian, julian_from_jdn, gregorian_from_jdn, civil_from_jdn,
                        alexandrian_from_jdn, ALEXANDRIAN_START, fmt_year, MONTHS, SEASON_EN, SEASON_ES)
from .canon import canon_year, nabonassar_of
from . import doubledates

ROOT = Path(__file__).resolve().parents[2]


def civil_year_of(julian_year, month, day):
    """Nabonassar year whose civil date (month, day) falls in the given Julian year (the first one)."""
    jan1 = jdn_from_julian(julian_year, 1, 1)
    dec31 = jdn_from_julian(julian_year, 12, 31)
    n = civil_from_jdn(jan1).nabonassar - 1
    for k in (n, n + 1, n + 2):
        j = jdn_from_civil(k, month, day)
        if jan1 <= j <= dec31:
            return k
    raise ValueError('civil date not found in that year')


def regnal_to_jdn(acc_julian_year, acc, year, month, day):
    """Regnal year counted from the accession day (New Kingdom practice) to a JDN.
    acc = (month, day) of accession; year 1 runs from accession to the day before its anniversary."""
    n0 = civil_year_of(acc_julian_year, *acc)
    later = (month, day) >= acc
    return jdn_from_civil(n0 + year - 1 + (0 if later else 1), month, day)


EVENTS = [
    dict(id='almagest-721', kind='eclipse',
         title={'en': 'Lunar eclipse observed at Babylon, first in Ptolemy’s series',
                'es': 'Eclipse de Luna observado en Babilonia, primero de la serie de Ptolomeo'},
         attested={'en': 'Year 1 of Mardokempados = Nabonassar 27, night of 29/30 Thoth (Almagest IV.6)',
                   'es': 'Año 1 de Mardokempados = Nabonasar 27, noche del 29 al 30 de Thot (Almagesto IV.6)'},
         resolve=lambda: jdn_from_civil(27, 1, 29),
         note={'en': 'The civil day is that of the evening; the eclipse fell in the night that followed. Exact, given the era of Nabonassar.',
               'es': 'El día civil es el de la tarde; el eclipse ocurrió en la noche siguiente. Exacta, dada la era de Nabonasar.'},
         certainty='exact', sources=['toomer1984', 'depuydt1995']),
    dict(id='illahun', kind='sothic',
         title={'en': 'Heliacal rising of Sothis announced at Illahun', 'es': 'Orto helíaco de Sotis anunciado en Illahun'},
         attested={'en': 'Year 7 of Senusret III, IV prt 16 (pBerlin 10012)', 'es': 'Año 7 de Senusret III, IV prt 16 (pBerlín 10012)'},
         sothic='illahun', civil=(8, 16),
         note={'en': 'Absolute year computed by HELIOS for the observing site and visibility threshold; the civil date is attested.',
               'es': 'Año absoluto calculado por HELIOS según el lugar de observación y el umbral de visibilidad; la fecha civil está atestiguada.'},
         certainty='model', sources=['borchardt1899', 'krauss1985', 'hkw2006']),
    dict(id='ebers', kind='sothic',
         title={'en': 'Rising of Sothis in the Ebers calendar', 'es': 'Orto de Sotis en el calendario Ebers'},
         attested={'en': 'Year 9 of Amenhotep I, III šmw 9', 'es': 'Año 9 de Amenofis I, III šmw 9'},
         sothic='ebers', civil=(11, 9),
         note={'en': 'Whether the entry records an observed rising, and where, is debated.',
               'es': 'Se discute si la entrada registra un orto observado, y dónde.'},
         certainty='model', sources=['krauss2006', 'hkw2006']),
    dict(id='megiddo', kind='battle',
         title={'en': 'Battle of Megiddo', 'es': 'Batalla de Megido'},
         attested={'en': 'Year 23 of Thutmose III, I šmw 21 (Annals, Karnak)', 'es': 'Año 23 de Tutmosis III, I šmw 21 (Anales, Karnak)'},
         resolve=lambda: regnal_to_jdn(-1478, (9, 4), 23, 9, 21),
         note={'en': 'Assumes accession on I šmw 4 of 1479 BCE and a continuous civil calendar; a different accession year moves the result by whole years and by a quarter day per year in the Julian date.',
               'es': 'Supone el ascenso el I šmw 4 de 1479 a. C. y un calendario civil continuo; otro año de ascenso desplaza el resultado en años enteros y en un cuarto de día por año en la fecha juliana.'},
         certainty='chronology', sources=['hkw2006']),
    dict(id='kadesh', kind='battle',
         title={'en': 'Battle of Kadesh, camp south of the city', 'es': 'Batalla de Qadesh, campamento al sur de la ciudad'},
         attested={'en': 'Year 5 of Ramesses II, III šmw 9 (Bulletin)', 'es': 'Año 5 de Ramsés II, III šmw 9 (Boletín)'},
         resolve=lambda: regnal_to_jdn(-1278, (11, 27), 5, 11, 9),
         note={'en': 'Assumes accession on III šmw 27 of 1279 BCE; the regnal year counts from the accession day.',
               'es': 'Supone el ascenso el III šmw 27 de 1279 a. C.; el año de reinado se cuenta desde el día del ascenso.'},
         certainty='chronology', sources=['hkw2006']),
    dict(id='thales-585', kind='eclipse',
         title={'en': 'Solar eclipse of Thales (Herodotus 1.74)', 'es': 'Eclipse de Sol de Tales (Heródoto 1.74)'},
         attested={'en': 'No calendar date in the source; identified astronomically with 28 May 585 BCE (Julian)',
                   'es': 'Sin fecha de calendario en la fuente; identificado astronómicamente con el 28 de mayo de 585 a. C. (juliano)'},
         resolve=lambda: jdn_from_julian(-584, 5, 28),
         note={'en': 'The identification is modern and rests on the eclipse calculation, not on a dated record.',
               'es': 'La identificación es moderna y descansa en el cálculo del eclipse, no en un registro fechado.'},
         certainty='identification', sources=['stephenson1997', 'espenak2006']),
    dict(id='nicias-413', kind='eclipse',
         title={'en': 'Lunar eclipse before the retreat from Syracuse (Thucydides 7.50)', 'es': 'Eclipse de Luna antes de la retirada de Siracusa (Tucídides 7.50)'},
         attested={'en': 'Summer of the 19th year of the war; identified with 27 August 413 BCE (Julian)',
                   'es': 'Verano del año 19 de la guerra; identificado con el 27 de agosto de 413 a. C. (juliano)'},
         resolve=lambda: jdn_from_julian(-412, 8, 27),
         note={'en': 'Identification by calculation; see the eclipse calculator for the local circumstances.',
               'es': 'Identificación por cálculo; véanse las circunstancias locales en la calculadora de eclipses.'},
         certainty='identification', sources=['espenak2009']),
    dict(id='canopus', kind='decree',
         title={'en': 'Canopus decree', 'es': 'Decreto de Canopo'},
         attested={'en': 'Year 9 of Ptolemy III, 7 Apellaios = 17 Tybi (OGIS 56)', 'es': 'Año 9 de Ptolomeo III, 7 de Apelaios = 17 de Tybi (OGIS 56)'},
         resolve=lambda: jdn_from_civil(nabonassar_of('Ptolemaios Euergetes', 9), 5, 17),
         note={'en': 'Egyptian date in the year of the Canon; the Macedonian date is attested but not convertible on its own.',
               'es': 'Fecha egipcia en el año del Canon; la fecha macedonia está atestiguada pero no es convertible por sí sola.'},
         certainty='exact', sources=['bickerman1980', 'skeat1993']),
    dict(id='rosetta', kind='decree',
         title={'en': 'Memphis decree (Rosetta Stone)', 'es': 'Decreto de Menfis (Piedra de Rosetta)'},
         attested={'en': 'Year 9 of Ptolemy V, 4 Xandikos = 18 Mekhir (OGIS 90)', 'es': 'Año 9 de Ptolomeo V, 4 de Xandikos = 18 de Mequir (OGIS 90)'},
         resolve=lambda: jdn_from_civil(nabonassar_of('Ptolemaios Epiphanes', 9), 6, 18),
         note={'en': 'Egyptian date in the year of the Canon.', 'es': 'Fecha egipcia en el año del Canon.'},
         certainty='exact', sources=['bickerman1980', 'skeat1993']),
    dict(id='actium', kind='battle',
         title={'en': 'Battle of Actium', 'es': 'Batalla de Accio'},
         attested={'en': '2 September 31 BCE, Roman calendar (Cassius Dio 51.1)', 'es': '2 de septiembre de 31 a. C., calendario romano (Dion Casio 51.1)'},
         resolve=lambda: jdn_from_julian(-30, 9, 2),
         note={'en': 'The Roman calendar of 31 BCE is taken as aligned with the proleptic Julian; the irregular pontifical intercalation of the period may shift it by a day or more.',
               'es': 'Se toma el calendario romano de 31 a. C. como alineado con el juliano; la intercalación pontifical irregular del período puede desplazarlo un día o más.'},
         certainty='calendar', sources=['bickerman1980', 'samuel1972']),
    dict(id='alexandria-30', kind='conquest',
         title={'en': 'Octavian enters Alexandria', 'es': 'Octavio entra en Alejandría'},
         attested={'en': '1 Sextilis (August) 30 BCE, kept as a festival in the Roman calendars', 'es': '1 de Sextilis (agosto) de 30 a. C., conmemorado como fiesta en los calendarios romanos'},
         resolve=lambda: jdn_from_julian(-29, 8, 1),
         note={'en': 'Same caveat on the Roman calendar as for Actium.', 'es': 'Con la misma salvedad sobre el calendario romano que para Accio.'},
         certainty='calendar', sources=['bickerman1980', 'samuel1972']),
    dict(id='alexandrian-reform', kind='calendar',
         title={'en': 'First sixth epagomenal day of the Alexandrian calendar', 'es': 'Primer sexto día epagómeno del calendario alejandrino'},
         attested={'en': '29 August 22 BCE (Julian), after the reform of Augustus', 'es': '29 de agosto de 22 a. C. (juliano), tras la reforma de Augusto'},
         resolve=lambda: jdn_from_julian(-21, 8, 29),
         note={'en': 'From then on 1 Thoth falls on 29 August, or 30 August before a Julian leap year.',
               'es': 'Desde entonces el 1 de Thot cae el 29 de agosto, o el 30 de agosto antes de un año bisiesto juliano.'},
         certainty='reconstruction', sources=['hannah2005', 'bickerman1980']),
    dict(id='diocletian-era', kind='calendar',
         title={'en': 'Epoch of the era of Diocletian (era of the Martyrs)', 'es': 'Época de la era de Diocleciano (era de los Mártires)'},
         attested={'en': '1 Thoth, year 1 of Diocletian = 29 August 284 CE (Julian)', 'es': '1 de Thot, año 1 de Diocleciano = 29 de agosto de 284 d. C. (juliano)'},
         resolve=lambda: jdn_from_julian(284, 8, 29),
         note={'en': 'The Coptic calendar continues this era today.', 'es': 'El calendario copto continúa hoy esta era.'},
         certainty='exact', sources=['bickerman1980']),
]

CERTAINTY = {
    'exact': ('exact, given the calendar', 'exacta, dado el calendario'),
    'model': ('computed for a model of visibility', 'calculada según un modelo de visibilidad'),
    'chronology': ('depends on the absolute chronology', 'depende de la cronología absoluta'),
    'identification': ('modern astronomical identification', 'identificación astronómica moderna'),
    'calendar': ('Roman calendar aligned with the Julian', 'calendario romano alineado con el juliano'),
    'reconstruction': ('reconstruction of the reform', 'reconstrucción de la reforma'),
}


def describe(jdn):
    """The same day in every calendar of the package."""
    jy, jm, jd = julian_from_jdn(jdn)
    gy, gm, gd = gregorian_from_jdn(jdn)
    c = civil_from_jdn(jdn)
    out = {'jdn': jdn, 'julian': [jy, jm, jd], 'gregorian': [gy, gm, gd], 'year': fmt_year(jy),
           'civil': {'nabonassar': c.nabonassar, 'month': c.month, 'day': c.day, 'conventional': c.conventional(),
                     'month_name': MONTHS[c.month - 1] if c.month <= 12 else 'epagomenal',
                     'season_en': SEASON_EN[c.season] if c.season is not None else '', 'season_es': SEASON_ES[c.season] if c.season is not None else '',
                     'translit': c.transliteration(), 'glyphs': c.hieroglyphs()}}
    k = canon_year(c.nabonassar)
    if k:
        out['canon'] = k
    if jdn >= ALEXANDRIAN_START:
        ay, am, ad = alexandrian_from_jdn(jdn)
        out['alexandrian'] = {'diocletian': ay, 'month': am, 'day': ad}
    return out


# King of the pharaohs index (dynasty|name) whose reign the event dates, the place from which its sky is
# shown (latitude, longitude °E) and the local mean time (hours) of that sky.
KING = {'illahun': '12|Senusret III', 'ebers': '18|Amenhotep I', 'megiddo': '18|Thutmose III',
        'kadesh': '19|Ramesses II', 'thales-585': '26|Apries', 'nicias-413': '27|Darius II',
        'canopus': 'pt|Ptolemy III Euergetes I', 'rosetta': 'pt|Ptolemy V Epiphanes',
        'actium': 'pt|Cleopatra VII', 'alexandria-30': 'pt|Cleopatra VII'}
PLACES = {'babylon': (32.54, 44.42), 'memphis': (29.85, 31.25), 'thebes': (25.70, 32.65),
          'elephantine': (24.09, 32.89), 'alexandria': (31.20, 29.92), 'megiddo': (32.585, 35.185),
          'kadesh': (34.56, 36.52), 'canopus': (31.32, 30.06), 'syracuse': (37.07, 15.29), 'actium': (38.95, 20.77),
          'sardis': (38.48, 28.04)}
SKY = {'almagest-721': ('babylon', 21), 'illahun': ('memphis', 4.5), 'ebers': ('thebes', 4.5), 'megiddo': ('megiddo', 5),
       'kadesh': ('kadesh', 21), 'thales-585': ('sardis', 18), 'nicias-413': ('syracuse', 22), 'canopus': ('canopus', 21),
       'rosetta': ('memphis', 21), 'actium': ('actium', 21), 'alexandria-30': ('alexandria', 21),
       'alexandrian-reform': ('alexandria', 4.5), 'diocletian-era': ('alexandria', 4.5)}
# Lunar statements in the source: the day named is a lunar day (1 = psḏntyw, the day of the new-moon feast).
LUNAR = {'megiddo': 1}


def _sky(eid, jdn):
    place, hour = SKY[eid]
    lat, lon = PLACES[place]
    ut = jdn - 0.5 + (hour - lon / 15) / 24          # JD (UT) of that local mean time
    from .lunar import delta_t, delta_t_sigma
    y = 2000 + (ut - 2451545) / 365.25
    return {'place': place, 'lat': lat, 'lon': lon, 'lmt_hour': hour, 'jd_ut': round(ut, 5),
            'delta_t_s': round(delta_t(y)), 'delta_t_sigma_s': round(delta_t_sigma(y))}


def _lunar(eid, jdn):
    from .lunar import lunar_day
    lon = PLACES[SKY[eid][0]][1]
    d, c = lunar_day(jdn, lon)
    return {'stated_day': LUNAR[eid], 'computed_day': d, 'conjunction': list(julian_from_jdn(c['day'])),
            'conjunction_hour_lmt': round(c['hour'], 1), 'sigma_hours': round(c['sigma_hours'], 2)}


def _sothic():
    d = json.loads((ROOT / 'data' / 'sothic-anchors.json').read_text(encoding='utf-8'))
    return d


def build():
    sothic = _sothic()
    out = []
    for e in EVENTS:
        rec = {k: e[k] for k in ('id', 'kind', 'title', 'attested', 'note', 'certainty', 'sources')}
        rec['certainty_label'] = dict(zip(('en', 'es'), CERTAINTY[e['certainty']]))
        if 'sothic' in e:
            cands = []
            for row in sothic['rows']:
                if row['h'] == 2 and row['dep'] == 7 and row['site'] in ('memphis', 'elephantine'):
                    for r in row[e['sothic']]:
                        n = civil_year_of(r['year'], *e['civil'])
                        j = jdn_from_civil(n, *e['civil'])
                        cands.append({'site': row['site'], 'arcus': 7, 'day': describe(j)})
            rec['candidates'] = cands
        else:
            rec['day'] = describe(e['resolve']())
        j = rec['day']['jdn'] if 'day' in rec else rec['candidates'][0]['day']['jdn']
        if e['id'] in KING:
            rec['king'] = KING[e['id']]
        if e['id'] in SKY:
            rec['sky'] = _sky(e['id'], j)
        if e['id'] in LUNAR:
            rec['lunar'] = _lunar(e['id'], j)
        out.append(rec)
    return out


def lunar_cycle(years=(-2500, -2000, -1500, -1000, -500, 0, 144, 500, 1000)):
    """For the civil year beginning in each Julian year: the new moon nearest 1 Thoth, and the shift of the
    new moon 309 lunations later against the same civil date 25 civil years later (Memphis)."""
    from . import lunar
    rows = []
    for y in years:
        n = civil_year_of(y, 1, 1)
        j = jdn_from_civil(n, 1, 1)
        k = lunar.lunation_near(j)
        d0, _ = lunar.local_day(lunar.new_moon_ut(k), lunar.SITES['memphis'])
        d1, _ = lunar.local_day(lunar.new_moon_ut(k + lunar.CYCLE_MONTHS), lunar.SITES['memphis'])
        c0 = civil_from_jdn(d0)
        rows.append({'julian_year': y, 'nabonassar': c0.nabonassar, 'new_moon': list(julian_from_jdn(d0)),
                     'civil': c0.conventional(), 'shift_days': d1 - (d0 + lunar.CYCLE_DAYS)})
    return rows


def write(path=None):
    path = Path(path) if path else ROOT / 'data' / 'egyptian-events.json'
    data = {'generated_by': 'helios/tools/egyptcal (python3 -m egyptcal build)',
            'epochs': {'nabonassar_jdn': 1448638, 'diocletian_jdn': 1825030, 'alexandrian_start_jdn': ALEXANDRIAN_START},
            'events': build(), 'double_dates': doubledates.build(),
            'double_dates_sources': doubledates.SOURCES, 'lunar_cycle': lunar_cycle()}
    path.write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    return path
