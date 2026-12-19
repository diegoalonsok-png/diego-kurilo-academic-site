"""Calendar arithmetic for Egyptian chronology.

All conversions pass through the Julian Day Number (JDN) of the civil day, an integer counted from
noon. Years are astronomical (1 BCE = 0, 2 BCE = -1). The Egyptian civil year has 12 months of
30 days in three seasons (ꜣḫt, prt, šmw) and five epagomenal days, with no leap day; its count of
years follows the era of Nabonassar, whose 1 Thoth fell on 26 February 747 BCE (Julian), JDN 1448638,
as in Ptolemy's Almagest. The Alexandrian (Coptic) year has the same months and a sixth epagomenal
day every fourth year; its era of Diocletian begins on 1 Thoth = 29 August 284 CE (Julian), JDN 1825030.
"""
from dataclasses import dataclass

NABONASSAR_EPOCH = 1448638   # 1 Thoth, Nabonassar year 1 = 26 Feb 747 BCE (Julian)
DIOCLETIAN_EPOCH = 1825030   # 1 Thoth, era of Diocletian year 1 = 29 Aug 284 CE (Julian)
# First Alexandrian year: 1 Thoth = 29 Aug 25 BCE (Julian), the last civil 1 Thoth before the first sixth
# epagomenal day, which fell on 29 Aug 22 BCE. Earlier dates have no Alexandrian equivalent.
ALEXANDRIAN_START = 1712533

SEASONS = ('ꜣḫt', 'prt', 'šmw')
SEASON_EN = ('Akhet (inundation)', 'Peret (emergence)', 'Shemu (harvest)')
SEASON_ES = ('Ajet (inundación)', 'Peret (emergencia)', 'Shemu (cosecha)')
MONTHS = ('Thoth', 'Phaophi', 'Athyr', 'Choiak', 'Tybi', 'Mechir',
          'Phamenoth', 'Pharmouthi', 'Pachon', 'Payni', 'Epiphi', 'Mesore')
# Unicode Egyptian hieroglyphs (Gardiner numbers in comments)
YEAR_GROUP = '\U000131B3\U000133CF\U000133E4'          # M4 X1 Z1  ḥsbt
MONTH_SIGN = '\U000131F9'                              # N11  ꜣbd
DAY_SIGN = '\U000131F3'                                # N5   sw
SEASON_SIGNS = ('\U000131B7', '\U00013250\U0001308B\U000133CF', '\U00013219\U00013171')  # M8 · O1 D21 X1 · N37 G43
UNITS = ('', '\U000133FA', '\U000133FB', '\U000133FC', '\U000133FD', '\U000133FE', '\U000133FF',
         '\U00013400', '\U00013401', '\U00013402')    # Z15–Z15H
MONTH_STROKES = ('', '\U00013404', '\U00013405', '\U00013406', '\U00013407')  # Z16–Z16C
TEN, HUNDRED = '\U00013386', '\U0001336B'             # V20, V1


def _check_int(*xs):
    for x in xs:
        if not isinstance(x, int) or isinstance(x, bool):
            raise TypeError('integer expected')


def jdn_from_julian(year, month, day):
    _check_int(year, month, day)
    if not (1 <= month <= 12 and 1 <= day <= 31):
        raise ValueError('date out of range')
    a = (14 - month) // 12
    y = year + 4800 - a
    m = month + 12 * a - 3
    jdn = day + (153 * m + 2) // 5 + 365 * y + y // 4 - 32083
    if julian_from_jdn(jdn) != (year, month, day):
        raise ValueError('no such Julian date')
    return jdn


def julian_from_jdn(jdn):
    _check_int(jdn)
    c = jdn + 32082
    d = (4 * c + 3) // 1461
    e = c - 1461 * d // 4
    m = (5 * e + 2) // 153
    return d - 4800 + m // 10, m + 3 - 12 * (m // 10), e - (153 * m + 2) // 5 + 1


def jdn_from_gregorian(year, month, day):
    _check_int(year, month, day)
    if not (1 <= month <= 12 and 1 <= day <= 31):
        raise ValueError('date out of range')
    a = (14 - month) // 12
    y = year + 4800 - a
    m = month + 12 * a - 3
    jdn = day + (153 * m + 2) // 5 + 365 * y + y // 4 - y // 100 + y // 400 - 32045
    if gregorian_from_jdn(jdn) != (year, month, day):
        raise ValueError('no such Gregorian date')
    return jdn


def gregorian_from_jdn(jdn):
    _check_int(jdn)
    a = jdn + 32044
    b = (4 * a + 3) // 146097
    c = a - 146097 * b // 4
    d = (4 * c + 3) // 1461
    e = c - 1461 * d // 4
    m = (5 * e + 2) // 153
    return 100 * b + d - 4800 + m // 10, m + 3 - 12 * (m // 10), e - (153 * m + 2) // 5 + 1


@dataclass(frozen=True)
class CivilDate:
    """Egyptian civil date. month 1–12, or 13 for the epagomenal days (day 1–5)."""
    nabonassar: int
    month: int
    day: int

    @property
    def season(self):
        return None if self.month == 13 else (self.month - 1) // 4

    @property
    def month_in_season(self):
        return None if self.month == 13 else (self.month - 1) % 4 + 1

    def conventional(self):
        """Egyptological notation, e.g. 'IV prt 16'; epagomenal days as 'epag. 3'."""
        if self.month == 13:
            return f'epag. {self.day}'
        return f"{'I II III IV'.split()[self.month_in_season - 1]} {SEASONS[self.season]} {self.day}"

    def transliteration(self, regnal_year=None):
        head = f'ḥsbt {regnal_year} ' if regnal_year else ''
        if self.month == 13:
            return head + f'ḥryw-rnpt {self.day}'
        return head + f'ꜣbd {self.month_in_season} {SEASONS[self.season]} sw {self.day}'

    def hieroglyphs(self, regnal_year=None):
        parts = [YEAR_GROUP + numeral(regnal_year)] if regnal_year else []
        if self.month != 13:
            parts.append(MONTH_SIGN + MONTH_STROKES[self.month_in_season] + SEASON_SIGNS[self.season] + ' ' + DAY_SIGN + numeral(self.day))
        return ' '.join(parts)


def numeral(n):
    """Egyptian numeral in Unicode hieroglyphs: hundreds (V1), tens (V20), grouped units (Z15)."""
    _check_int(n)
    if not 1 <= n <= 999:
        raise ValueError('numeral out of range')
    return HUNDRED * (n // 100) + TEN * (n // 10 % 10) + UNITS[n % 10]


def civil_from_jdn(jdn):
    _check_int(jdn)
    k = jdn - NABONASSAR_EPOCH
    year, doy = divmod(k, 365)
    month, day = divmod(doy, 30)
    return CivilDate(year + 1, month + 1, day + 1)


def jdn_from_civil(nabonassar, month, day):
    _check_int(nabonassar, month, day)
    if not (1 <= month <= 13) or not (1 <= day <= (5 if month == 13 else 30)):
        raise ValueError('civil date out of range')
    return NABONASSAR_EPOCH + 365 * (nabonassar - 1) + 30 * (month - 1) + day - 1


def alexandrian_from_jdn(jdn):
    """Alexandrian (Coptic) date as (era-of-Diocletian year, month, day); month 13 has 5 or 6 days."""
    _check_int(jdn)
    k = jdn - DIOCLETIAN_EPOCH
    year = (4 * k + 1463) // 1461
    start = jdn_from_alexandrian(year, 1, 1)
    doy = jdn - start
    return year, doy // 30 + 1, doy % 30 + 1


def jdn_from_alexandrian(year, month, day):
    _check_int(year, month, day)
    leap = year % 4 == 3
    limit = (6 if leap else 5) if month == 13 else 30
    if not (1 <= month <= 13 and 1 <= day <= limit):
        raise ValueError('Alexandrian date out of range')
    return DIOCLETIAN_EPOCH - 1 + 365 * (year - 1) + year // 4 + 30 * (month - 1) + day


def fmt_year(y):
    """Astronomical year to historical notation."""
    return f'{1 - y} BCE' if y <= 0 else f'{y} CE'


def fmt_julian(jdn):
    y, m, d = julian_from_jdn(jdn)
    return f"{d} {'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split()[m - 1]} {fmt_year(y)}"
