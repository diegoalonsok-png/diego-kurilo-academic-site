"""Tests for tools/egyptcal: run with  python3 -m unittest discover -s tests -p 'test_egyptcal.py'  from helios/."""
import json
import random
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'tools'))
from egyptcal import calendars as C  # noqa: E402
from egyptcal.canon import canon_year, nabonassar_of, REIGNS  # noqa: E402
from egyptcal.events import build, regnal_to_jdn  # noqa: E402
HERE = Path(__file__).resolve().parent


class Epochs(unittest.TestCase):
    def test_nabonassar(self):
        self.assertEqual(C.julian_from_jdn(C.NABONASSAR_EPOCH), (-746, 2, 26))

    def test_diocletian(self):
        self.assertEqual(C.julian_from_jdn(C.DIOCLETIAN_EPOCH), (284, 8, 29))

    def test_alexandrian_start(self):
        self.assertEqual(C.julian_from_jdn(C.ALEXANDRIAN_START), (-24, 8, 29))
        self.assertEqual(C.civil_from_jdn(C.ALEXANDRIAN_START).month, 1)


class PublishedDates(unittest.TestCase):
    """Dates whose Julian equivalents are standard in the literature."""

    def test_almagest_eclipse_721(self):
        self.assertEqual(C.julian_from_jdn(C.jdn_from_civil(27, 1, 29)), (-720, 3, 19))

    def test_canopus(self):
        self.assertEqual(C.julian_from_jdn(C.jdn_from_civil(nabonassar_of('Ptolemaios Euergetes', 9), 5, 17)), (-237, 3, 7))

    def test_rosetta(self):
        self.assertEqual(C.julian_from_jdn(C.jdn_from_civil(nabonassar_of('Ptolemaios Epiphanes', 9), 6, 18)), (-195, 3, 27))

    def test_coptic_new_year(self):
        self.assertEqual(C.gregorian_from_jdn(C.jdn_from_alexandrian(1743, 1, 1)), (2026, 9, 11))
        self.assertEqual(C.gregorian_from_jdn(C.jdn_from_alexandrian(1744, 1, 1)), (2027, 9, 12))

    def test_first_sixth_epagomenal(self):
        self.assertEqual(C.alexandrian_from_jdn(C.jdn_from_julian(-21, 8, 29))[1:], (13, 6))

    def test_gregorian_reform(self):
        self.assertEqual(C.jdn_from_julian(1582, 10, 4) + 1, C.jdn_from_gregorian(1582, 10, 15))


class Canon(unittest.TestCase):
    def test_continuous(self):
        for a, b in zip(REIGNS, REIGNS[1:]):
            self.assertEqual(a[3] + 1, b[2])

    def test_anchors(self):
        self.assertEqual(canon_year(27)['king'], 'Mardokempados')
        self.assertEqual(nabonassar_of('Kyros', 1), 210)
        self.assertEqual(nabonassar_of('Augustus', 1), 719)
        self.assertEqual(REIGNS[-1][3], 907)


class RoundTrips(unittest.TestCase):
    def test_random(self):
        rng = random.Random(1)
        for _ in range(20000):
            j = rng.randint(625000, 2816788)   # about −3000 to +3000
            self.assertEqual(C.jdn_from_julian(*C.julian_from_jdn(j)), j)
            self.assertEqual(C.jdn_from_gregorian(*C.gregorian_from_jdn(j)), j)
            c = C.civil_from_jdn(j)
            self.assertEqual(C.jdn_from_civil(c.nabonassar, c.month, c.day), j)
            if j >= C.ALEXANDRIAN_START:
                self.assertEqual(C.jdn_from_alexandrian(*C.alexandrian_from_jdn(j)), j)

    def test_civil_drift(self):
        # the civil year loses a day on the Julian year every four years: 1460 Julian years = 1461 civil
        self.assertEqual(C.jdn_from_civil(1462, 1, 1) - C.jdn_from_civil(1, 1, 1), 1460 * 365.25)


class Writing(unittest.TestCase):
    def test_numerals(self):
        self.assertEqual(C.numeral(23), C.TEN * 2 + C.UNITS[3])
        self.assertEqual(C.numeral(100), C.HUNDRED)
        with self.assertRaises(ValueError):
            C.numeral(0)

    def test_formula(self):
        d = C.CivilDate(1, 8, 16)
        self.assertEqual(d.conventional(), 'IV prt 16')
        self.assertEqual(d.transliteration(7), 'ḥsbt 7 ꜣbd 4 prt sw 16')


class Events(unittest.TestCase):
    def test_build(self):
        ev = {e['id']: e for e in build()}
        self.assertEqual(ev['megiddo']['day']['civil']['conventional'], 'I šmw 21')
        self.assertTrue(ev['illahun']['candidates'])
        self.assertEqual(ev['kadesh']['day']['civil']['conventional'], 'III šmw 9')

    def test_regnal_before_anniversary(self):
        # a date earlier in the civil year than the accession day belongs to the next civil year
        a = regnal_to_jdn(-1278, (11, 27), 1, 11, 28)
        b = regnal_to_jdn(-1278, (11, 27), 1, 11, 26)  # last day of year 1
        self.assertEqual(b - a, 363)


class LunarTests(unittest.TestCase):
    def test_meeus_example(self):
        from egyptcal import lunar
        # Meeus, Astronomical Algorithms, example 49.a: new moon of 1977 February 18, JDE 2443192.65118
        self.assertAlmostEqual(lunar.new_moon_jde(-283), 2443192.65118, delta=2 / 1440)

    def test_against_de441(self):
        from egyptcal import lunar
        rows = json.loads((HERE / 'lunar-de441.json').read_text())['rows']
        worst = max(abs(lunar.new_moon_jde(k) - jd) * 1440 for k, jd in rows)
        self.assertLess(worst, 7.0)

    def test_megiddo_new_moon(self):
        from egyptcal import events
        e = next(x for x in events.build() if x['id'] == 'megiddo')
        self.assertEqual(e['lunar']['computed_day'], 1)   # the Annals' feast of the new moon

    def test_cycle(self):
        from egyptcal import lunar
        self.assertAlmostEqual(lunar.MEAN_CYCLE_ERROR, -0.048, places=3)
        self.assertLess(abs(lunar.cycle_shift(-30000)), 0.5)


class DoubleDateTests(unittest.TestCase):
    def test_horn_wood(self):
        from egyptcal import doubledates
        for d in doubledates.build():
            self.assertIn(d['difference_days'], (0, 1), d['id'])          # Horn and Wood give the night-day pair d/d+1
            self.assertTrue(1 <= d['days_after_conjunction'] <= 3, d['id'])  # month begins with the first crescent


if __name__ == '__main__':
    unittest.main()
