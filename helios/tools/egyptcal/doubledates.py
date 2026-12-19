"""Aramaic papyri from Elephantine dated both in the Babylonian (Jewish) calendar and in the Egyptian
civil calendar, as listed by Horn and Wood (1954), with the editions of Cowley (1923, "AP") and
Kraeling (1953). The Egyptian side converts exactly; the Babylonian side is checked by the day on which
the month would have begun, which should fall one to three days after the astronomical conjunction if
the month began with the first visible crescent (cf. Parker and Dubberstein 1956).

Each entry: (id, king as in Ptolemy's Canon, regnal year as written in the Egyptian date, Babylonian
month, day, Egyptian month (1–12), day, Horn and Wood's Julian date as (year, month, day) of the first
of their two dates "d/d+1", flags, note_en, note_es). Years are astronomical (−470 = 471 BCE)."""
from . import calendars as cal, canon, lunar

ELEPHANTINE = lunar.SITES['elephantine']
DOCS = (
    ('AP 5', 'Xerxes', 15, 'Elul', 18, 9, 28, (-470, 9, 11), '', '', ''),
    ('AP 6', 'Xerxes', 21, 'Kislev', 18, 1, 17, (-463, 1, 1), 'restored',
     'Egyptian day restored. Dated in year 21 of Xerxes, the accession year of Artaxerxes I, in a civil year that the Canon already assigns to Artaxerxes I.',
     'Día egipcio restituido. Fechado en el año 21 de Jerjes, año de ascenso de Artajerjes I, en un año civil que el Canon ya asigna a Artajerjes I.'),
    ('Kraeling 1', 'Artaxerxes I', 14, 'Sivan', 20, 7, 25, (-450, 7, 6), '', '', ''),
    ('Kraeling 2', 'Artaxerxes I', 16, 'Tammuz', 18, 8, 3, (-448, 7, 12), 'restored',
     'Both days restored.', 'Ambos días restituidos.'),
    ('AP 13', 'Artaxerxes I', 19, 'Kislev', 2, 12, 11, (-445, 11, 18), 'uncertain',
     'Both days uncertain in the reading.', 'Ambos días de lectura incierta.'),
    ('AP 14', 'Artaxerxes I', 25, 'Ab', 14, 9, 19, (-439, 8, 26), '', '', ''),
    ('Kraeling 3', 'Artaxerxes I', 28, 'Elul', 7, 10, 9, (-436, 9, 14), '', '', ''),
    ('Kraeling 4', 'Artaxerxes I', 31, 'Tishri', 25, 11, 25, (-433, 10, 29), '', '', ''),
    ('Kraeling 5', 'Artaxerxes I', 38, 'Sivan', 20, 7, 7, (-426, 6, 11), '', '', ''),
    ('Kraeling 6', 'Dareios II', 3, 'Tammuz', 8, 8, 8, (-419, 7, 10), '',
     'The regnal year falls one civil year later than the year of the Canon.',
     'El año de reinado cae un año civil después del año del Canon.'),
    ('Kraeling 8', 'Dareios II', 8, 'Tishri', 6, 11, 22, (-415, 10, 21), 'emended',
     'Written Payni 22; Horn and Wood read Epiphi 22 as a scribal slip.',
     'Escrito Payni 22; Horn y Wood leen Epifi 22 como error del escriba.'),
    ('AP 25', 'Dareios II', 9, 'Kislev', 3, 1, 12, (-415, 12, 15), '',
     'Year 8 in the Babylonian date, year 9 in the Egyptian one.',
     'Año 8 en la fecha babilónica y año 9 en la egipcia.'),
    ('AP 28', 'Dareios II', 14, 'Shebat', 24, 3, 9, (-409, 2, 10), '',
     'Year 13 in the Babylonian date, year 14 in the Egyptian one.',
     'Año 13 en la fecha babilónica y año 14 en la egipcia.'),
    ('Kraeling 9', 'Artaxerxes II', 1, 'Marcheshvan', 24, 12, 29, (-403, 11, 25), '', '', ''),
    ('Kraeling 10', 'Artaxerxes II', 3, 'Adar', 20, 4, 8, (-401, 3, 8), '', '', ''),
)
KING_KEY = {'Xerxes': '27|Xerxes I', 'Artaxerxes I': '27|Artaxerxes I', 'Dareios II': '27|Darius II',
            'Artaxerxes II': None}
SOURCES = ['horn-wood1954', 'cowley1923', 'kraeling1953', 'porten-yardeni', 'parker-dubberstein1956']


def analyse(doc):
    did, king, year, bm, bd, em, ed, hw, flag, note_en, note_es = doc
    n_canon = canon.nabonassar_of(king, year)
    hw_jdn = cal.jdn_from_julian(*hw)
    # Egyptian civil date in the Canon year, or one year later where Horn and Wood's date requires it.
    offset = 0
    jdn = cal.jdn_from_civil(n_canon, em, ed)
    if abs(jdn - hw_jdn) > 2:
        offset = round((hw_jdn - jdn) / 365)
        jdn = cal.jdn_from_civil(n_canon + offset, em, ed)
    first = jdn - (bd - 1)
    conj = lunar.conjunction_before(first, ELEPHANTINE)
    return {'id': did, 'king': king, 'king_key': KING_KEY.get(king), 'year': year, 'babylonian': [bm, bd],
            'egyptian': [em, ed], 'nabonassar': n_canon + offset, 'canon_offset': offset, 'jdn': jdn,
            'julian': list(cal.julian_from_jdn(jdn)), 'horn_wood': list(hw), 'difference_days': jdn - hw_jdn,
            'implied_month_start': list(cal.julian_from_jdn(first)),
            'conjunction': {'julian': list(cal.julian_from_jdn(conj['day'])), 'hour_lmt': round(conj['hour'], 1)},
            'days_after_conjunction': first - conj['day'], 'flag': flag,
            'note': {'en': note_en, 'es': note_es}}


def build():
    out = []
    for d in DOCS:
        r = analyse(d)
        c = cal.civil_from_jdn(r['jdn'])
        r['civil'] = {'conventional': c.conventional(), 'translit': c.transliteration(d[2]), 'glyphs': c.hieroglyphs(d[2]),
                      'month_name': cal.MONTHS[d[5] - 1]}
        out.append(r)
    return out
