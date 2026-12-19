"""Lunar arithmetic for the Egyptian temple calendar and for Babylonian double dates.

True new moons (astronomical conjunctions in ecliptic longitude) follow Meeus, *Astronomical
Algorithms*, 2nd ed., ch. 49, which gives the instant in Terrestrial Time; Universal Time is obtained
with the ΔT polynomials of Espenak and Meeus (2006). Before about 500 BCE ΔT is an extrapolation whose
uncertainty (σ ≈ 0.8 t² s, t in centuries from 1820) amounts to several hours, so a conjunction near
local midnight may belong to either civil day.

The Egyptian lunar month began, after Parker (1950), on the first day on whose morning the old crescent
could no longer be seen (psḏntyw); that day usually falls on the day of conjunction or the day before,
depending on the visibility of the last crescent, which is not modelled here. The 25-year cycle of the
demotic Papyrus Carlsberg 9 (Neugebauer and Volten 1938; Parker 1950) sets 309 lunar months equal to
25 civil years of 365 days (9125 days), so that lunar dates recur on the same civil dates every 25 years.
"""
from math import sin, radians, floor

SYNODIC = 29.530588861
CYCLE_DAYS = 9125            # 25 Egyptian civil years
CYCLE_MONTHS = 309
# Longitudes east of Greenwich (degrees) of the places used for local time.
SITES = {'memphis': 31.25, 'thebes': 32.65, 'elephantine': 32.89, 'babylon': 44.42, 'alexandria': 29.92}


def delta_t(year):
    """ΔT = TT − UT in seconds (Espenak and Meeus 2006), year as a decimal astronomical year."""
    y = year
    if y < -500:
        u = (y - 1820) / 100
        return -20 + 32 * u * u
    if y < 500:
        u = y / 100
        return (10583.6 - 1014.41 * u + 33.78311 * u**2 - 5.952053 * u**3 - 0.1798452 * u**4
                + 0.022174192 * u**5 + 0.0090316521 * u**6)
    if y < 1600:
        u = (y - 1000) / 100
        return (1574.2 - 556.01 * u + 71.23472 * u**2 + 0.319781 * u**3 - 0.8503463 * u**4
                - 0.005050998 * u**5 + 0.0083572073 * u**6)
    if y < 1700:
        t = y - 1600
        return 120 - 0.9808 * t - 0.01532 * t**2 + t**3 / 7129
    if y < 1800:
        t = y - 1700
        return 8.83 + 0.1603 * t - 0.0059285 * t**2 + 0.00013336 * t**3 - t**4 / 1174000
    if y < 1860:
        t = y - 1800
        return (13.72 - 0.332447 * t + 0.0068612 * t**2 + 0.0041116 * t**3 - 0.00037436 * t**4
                + 0.0000121272 * t**5 - 0.0000001699 * t**6 + 0.000000000875 * t**7)
    if y < 1900:
        t = y - 1860
        return 7.62 + 0.5737 * t - 0.251754 * t**2 + 0.01680668 * t**3 - 0.0004473624 * t**4 + t**5 / 233174
    if y < 1920:
        t = y - 1900
        return -2.79 + 1.494119 * t - 0.0598939 * t**2 + 0.0061966 * t**3 - 0.000197 * t**4
    if y < 1941:
        t = y - 1920
        return 21.20 + 0.84493 * t - 0.076100 * t**2 + 0.0020936 * t**3
    if y < 1961:
        t = y - 1950
        return 29.07 + 0.407 * t - t**2 / 233 + t**3 / 2547
    if y < 1986:
        t = y - 1975
        return 45.45 + 1.067 * t - t**2 / 260 - t**3 / 718
    if y < 2005:
        t = y - 2000
        return 63.86 + 0.3345 * t - 0.060374 * t**2 + 0.0017275 * t**3 + 0.000651814 * t**4 + 0.00002373599 * t**5
    if y < 2050:
        t = y - 2000
        return 62.92 + 0.32217 * t + 0.005589 * t**2
    u = (y - 1820) / 100
    if y < 2150:
        return -20 + 32 * u * u - 0.5628 * (2150 - y)
    return -20 + 32 * u * u


def delta_t_sigma(year):
    """1σ uncertainty of ΔT in seconds, the 0.8 t² s rule used elsewhere in HELIOS (t in centuries from 1820)."""
    t = (year - 1820) / 100
    return 0.8 * t * t


_A = ((299.77, 0.107408, 0.000325), (251.88, 0.016321, 0.000165), (251.83, 26.651886, 0.000164),
      (349.42, 36.412478, 0.000126), (84.66, 18.206239, 0.000110), (141.74, 53.303771, 0.000062),
      (207.14, 2.453732, 0.000060), (154.84, 7.306860, 0.000056), (34.52, 27.261239, 0.000047),
      (207.19, 0.121824, 0.000042), (291.34, 1.844379, 0.000040), (161.72, 24.198154, 0.000037),
      (239.56, 25.513099, 0.000035), (331.55, 3.592518, 0.000023))


def new_moon_jde(k):
    """Julian Ephemeris Day (TT) of the true new moon of integer lunation k (k = 0 near 6 Jan 2000)."""
    T = k / 1236.85
    jde = (2451550.09766 + SYNODIC * k + 0.00015437 * T**2 - 0.000000150 * T**3 + 0.00000000073 * T**4)
    E = 1 - 0.002516 * T - 0.0000074 * T**2
    M = radians(2.5534 + 29.10535670 * k - 0.0000014 * T**2 - 0.00000011 * T**3)
    Mp = radians(201.5643 + 385.81693528 * k + 0.0107582 * T**2 + 0.00001238 * T**3 - 0.000000058 * T**4)
    F = radians(160.7108 + 390.67050284 * k - 0.0016118 * T**2 - 0.00000227 * T**3 + 0.000000011 * T**4)
    Om = radians(124.7746 - 1.56375588 * k + 0.0020672 * T**2 + 0.00000215 * T**3)
    c = (-0.40720 * sin(Mp) + 0.17241 * E * sin(M) + 0.01608 * sin(2 * Mp) + 0.01039 * sin(2 * F)
         + 0.00739 * E * sin(Mp - M) - 0.00514 * E * sin(Mp + M) + 0.00208 * E * E * sin(2 * M)
         - 0.00111 * sin(Mp - 2 * F) - 0.00057 * sin(Mp + 2 * F) + 0.00056 * E * sin(2 * Mp + M)
         - 0.00042 * sin(3 * Mp) + 0.00042 * E * sin(M + 2 * F) + 0.00038 * E * sin(M - 2 * F)
         - 0.00024 * E * sin(2 * Mp - M) - 0.00017 * sin(Om) - 0.00007 * sin(Mp + 2 * M)
         + 0.00004 * sin(2 * Mp - 2 * F) + 0.00004 * sin(3 * M) + 0.00003 * sin(Mp + M - 2 * F)
         + 0.00003 * sin(2 * Mp + 2 * F) - 0.00003 * sin(Mp + M + 2 * F) + 0.00003 * sin(Mp - M + 2 * F)
         - 0.00002 * sin(Mp - M - 2 * F) - 0.00002 * sin(3 * Mp + M) + 0.00002 * sin(4 * Mp))
    a = sum(w * sin(radians(a0 + a1 * k - (0.009173 * T * T if i == 0 else 0))) for i, (a0, a1, w) in enumerate(_A))
    return jde + c + a + _de441_correction(T)


# Cubic in T (Julian centuries from J2000) fitted to 960 conjunctions computed with JPL DE441 between
# −3000 and +3000 (HELIOS, tools/egyptcal/README.md): it removes the secular drift of the mean elements
# of Meeus' series far from the present. Residuals after the correction: rms 1.8 min, largest 6.4 min.
_DE441_FIT = (-0.00013136, 0.00063518, -0.00634046, 0.02100237)   # minutes, highest power first


def _de441_correction(T):
    a, b, c, d = _DE441_FIT
    return (((a * T + b) * T + c) * T + d) / 1440


def _year_of_jd(jd):
    return 2000 + (jd - 2451545.0) / 365.25


def new_moon_ut(k):
    jde = new_moon_jde(k)
    return jde - delta_t(_year_of_jd(jde)) / 86400


def lunation_near(jd):
    return round((jd - 2451550.09766) / SYNODIC)


def new_moons_around(jd, n=1):
    """True new moons (JD UT) from n lunations before to n after the one nearest jd."""
    k0 = lunation_near(jd)
    return [(k, new_moon_ut(k)) for k in range(k0 - n, k0 + n + 1)]


def local_day(jd_ut, lon):
    """Civil day (JDN) and local mean time in hours of an instant at longitude lon (° east), days from midnight."""
    t = jd_ut + 0.5 + lon / 360
    day = floor(t)
    return day, (t - day) * 24


def conjunction_before(jdn, lon=SITES['memphis']):
    """The last conjunction falling on or before local civil day jdn (midnight-to-midnight reckoning)."""
    for k, ut in reversed(new_moons_around(jdn, 2)):
        d, h = local_day(ut, lon)
        if d <= jdn:
            return {'k': k, 'jd_ut': ut, 'day': d, 'hour': h,
                    'sigma_hours': delta_t_sigma(_year_of_jd(ut)) / 3600}
    raise ValueError('no conjunction found')


def lunar_day(jdn, lon=SITES['memphis']):
    """Day of the lunar month counted from the civil day of conjunction (= 1), with the conjunction used.

    Parker's psḏntyw is that day or the day before, so the count may be one higher in his reckoning."""
    c = conjunction_before(jdn, lon)
    return jdn - c['day'] + 1, c


def cycle_shift(k):
    """Days by which the new moon of lunation k + 309 falls after the same civil date 9125 days later."""
    return (new_moon_ut(k + CYCLE_MONTHS) - new_moon_ut(k)) - CYCLE_DAYS


MEAN_CYCLE_ERROR = CYCLE_MONTHS * SYNODIC - CYCLE_DAYS   # days per cycle (about −0.05)
