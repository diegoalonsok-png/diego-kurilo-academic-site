"""Independent analytic and calendar reference checks for CHRONOS."""
import math
import pathlib
import random
import sys
import unittest
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "engines"))
import chronos as c

class ChronosRegression(unittest.TestCase):
    def test_calendar_reference_dates(self):
        self.assertEqual(c.julian_jdn(2000, 1, 1), 2451558)
        self.assertEqual(c.julian_jdn(1582, 10, 4), 2299160)
        self.assertEqual(c.julian_jdn(0, 12, 31)+1, c.julian_jdn(1, 1, 1))
        self.assertEqual(c.julian_jdn(0, 2, 29)+1, c.julian_jdn(0, 3, 1))
        self.assertEqual(c.auc(-752), 1)
        self.assertEqual(c.olympiad(1)["astronomical_year"], -775)
        self.assertEqual(c.olympiad(701)["astronomical_year"], 2025)
        with self.assertRaises(ValueError):
            c.julian_jdn(1901, 2, 29)
        with self.assertRaises(ValueError):
            c.julian_jdn(2000, 1, 1.5)
    def test_solar_reference_geometry(self):
        self.assertAlmostEqual(c.solar_angles(-34.6, 0, 0)["altitude"], 55.4)
        self.assertAlmostEqual(c.solar_angles(0, 0, -90)["azimuth"], 90)
        self.assertAlmostEqual(c.solar_angles(0, 0, 90)["azimuth"], 270)
        self.assertIsNone(c.solar_angles(0, 0, 0)["azimuth"])
        self.assertAlmostEqual(c.solar_angles(0, 0, 0)["altitude"], 90)
        r=random.Random(20261216)
        for _ in range(1000):
            p,d,h=r.uniform(-90,90),r.uniform(-90,90),r.uniform(-180,180)
            self.assertAlmostEqual(math.hypot(*c.solar_direction(p,d,h)),1,places=12)
    def test_daylight(self):
        self.assertAlmostEqual(c.daylight(0,0)["daylight_hours"],12)
        self.assertAlmostEqual(c.daylight(0,0,-.8333)["daylight_hours"],12+2*.8333/15)
        self.assertEqual(c.daylight(80,23.44)["daylight_hours"],24)
        self.assertEqual(c.daylight(80,-23.44)["daylight_hours"],0)
        self.assertEqual(c.daylight(90,23.44)["daylight_hours"],24)
        self.assertIsNone(c.daylight(90,0)["daylight_hours"])
        for p in [-80,-45,0,45,80]:
            self.assertAlmostEqual(c.daylight(p,23.44)["daylight_hours"]+c.daylight(p,-23.44)["daylight_hours"],24)
    def test_shadow(self):
        s=c.shadow_on_plane((1,0,1))
        for got,want in zip(s,(-1,0,0)):
            self.assertAlmostEqual(got,want)
        self.assertIsNone(c.shadow_on_plane((1,0,-1)))
        with self.assertRaises(ValueError):
            c.shadow_on_plane((1,0,1),normal=(0,0,0))
    def test_invalid_inputs(self):
        for p in (91,float("nan"),float("inf")):
            with self.assertRaises(ValueError):
                c.solar_direction(p,0,0)
        with self.assertRaises(ValueError):
            c.recurrence(2451545,"metonic",1.5)
        with self.assertRaises(ValueError):
            c.solar_arc(0,0,0)

if __name__=="__main__":
    unittest.main()
