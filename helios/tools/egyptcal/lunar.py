"""Lunar arithmetic for the Egyptian temple calendar and for Babylonian double dates.

True new moons (astronomical conjunctions in ecliptic longitude) follow Meeus, *Astronomical
Algorithms*, 2nd ed., ch. 49, which gives the instant in Terrestrial Time; Universal Time is obtained
with the ΔT of Morrison and others (2021). Before about 500 BCE ΔT is an extrapolation whose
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


# Table S15.2020 (Morrison and others 2021) with the joins described in helios-deltat.js: start, end, a3, a2, a1, a0.
S15 = (
    (-1520, -720, 1048.2748871, 673.2418629, -17394, 36044.33125),
    (-720, -100, 409.16, 776.247, -9999.586, 20371.848),
    (-100, 400, -503.433, 1303.151, -5822.27, 11557.668),
    (400, 1000, 1085.087, -298.291, -5671.519, 6535.116),
    (1000, 1150, -25.346, 184.811, -753.21, 1650.393),
    (1150, 1300, -24.641, 108.771, -459.628, 1056.647),
    (1300, 1500, -29.414, 61.953, -421.345, 681.149),
    (1500, 1600, 16.197, -6.572, -192.841, 292.343),
    (1600, 1650, 3.018, 10.505, -78.697, 109.127),
    (1650, 1720, -2.127, 38.333, -68.089, 43.952),
    (1720, 1800, -37.939, 41.731, 2.507, 12.068),
    (1800, 1810, 1.918, -1.126, -3.481, 18.367),
    (1810, 1820, -3.812, 4.629, 0.021, 15.678),
    (1820, 1830, 3.25, -6.806, -2.157, 16.516),
    (1830, 1840, -0.096, 2.944, -6.018, 10.804),
    (1840, 1850, -0.539, 2.658, -0.416, 7.634),
    (1850, 1855, -0.883, 0.261, 1.642, 9.338),
    (1855, 1860, 1.558, -2.389, -0.486, 10.357),
    (1860, 1865, -2.477, 2.284, -0.591, 9.04),
    (1865, 1870, 2.72, -5.148, -3.456, 8.255),
    (1870, 1875, -0.914, 3.011, -5.593, 2.371),
    (1875, 1880, -0.039, 0.269, -2.314, -1.126),
    (1880, 1885, 0.563, 0.152, -1.893, -3.21),
    (1885, 1890, -1.438, 1.842, 0.101, -4.388),
    (1890, 1895, 1.871, -2.474, -0.531, -3.884),
    (1895, 1900, -0.232, 3.138, 0.134, -5.017),
    (1900, 1905, -1.257, 2.443, 5.715, -1.977),
    (1905, 1910, 0.72, -1.329, 6.828, 4.923),
    (1910, 1915, -0.825, 0.831, 6.33, 11.142),
    (1915, 1920, 0.262, -1.643, 5.518, 17.479),
    (1920, 1925, 0.008, -0.856, 3.02, 21.617),
    (1925, 1930, 0.127, -0.831, 1.333, 23.789),
    (1930, 1935, 0.142, -0.449, 0.052, 24.418),
    (1935, 1940, 0.702, -0.022, -0.419, 24.164),
    (1940, 1945, -1.106, 2.086, 1.645, 24.426),
    (1945, 1950, 0.614, -1.232, 2.499, 27.05),
    (1950, 1953, -0.277, 0.22, 1.127, 28.932),
    (1953, 1956, 0.631, -0.61, 0.737, 30.002),
    (1956, 1959, -0.799, 1.282, 1.409, 30.76),
    (1959, 1962, 0.507, -1.115, 1.577, 32.652),
    (1962, 1965, 0.199, 0.406, 0.868, 33.621),
    (1965, 1968, -0.414, 1.002, 2.275, 35.093),
    (1968, 1971, 0.202, -0.242, 3.035, 37.956),
    (1971, 1974, -0.229, 0.364, 3.157, 40.951),
    (1974, 1977, 0.172, -0.323, 3.199, 44.244),
    (1977, 1980, -0.192, 0.193, 3.069, 47.291),
    (1980, 1983, 0.081, -0.384, 2.878, 50.361),
    (1983, 1986, -0.165, -0.14, 2.354, 52.936),
    (1986, 1989, 0.448, -0.637, 1.577, 54.984),
    (1989, 1992, -0.276, 0.708, 1.648, 56.373),
    (1992, 1995, 0.11, -0.121, 2.235, 58.453),
    (1995, 1998, -0.313, 0.21, 2.324, 60.678),
    (1998, 2001, 0.109, -0.729, 1.804, 62.898),
    (2001, 2004, 0.199, -0.402, 0.674, 64.083),
    (2004, 2007, -0.017, 0.194, 0.466, 64.553),
    (2007, 2010, -0.084, 0.144, 0.804, 65.197),
    (2010, 2013, 0.128, -0.109, 0.839, 66.061),
    (2013, 2016, -0.095, 0.277, 1.007, 66.92),
    (2016, 2019, -0.139, -0.007, 1.277, 68.109),
    (2019, 2027.0595504, 2.4021928, -4.8246811, 2.2727932, 69.24),
    (2027.0595504, 2800, -518.6745181, 3235.4181902, -16.302727, 69.0903049),
)


def delta_t(year):
    """ΔT = TT − UT in seconds (Morrison, Stephenson, Hohenkerk and Zawilski 2021), decimal astronomical year."""
    if year < S15[0][0] or year >= S15[-1][1]:
        t = (year - 1825) / 100
        return 32.5 * t * t - 320
    x0, x1, a3, a2, a1, a0 = next(r for r in reversed(S15) if r[0] <= year)
    t = (year - x0) / (x1 - x0)
    return ((a3 * t + a2) * t + a1) * t + a0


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
