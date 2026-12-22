# egyptcal

Conversions between the Egyptian civil calendar, the Alexandrian calendar,
Ptolemy's Royal Canon and the Julian and proleptic Gregorian calendars, with
a curated set of dated events of Egyptian history. Part of HELIOS
(<https://helios-sky.org/egyptian-events>). Python 3.9 or later, standard
library only.

## Conventions

* Every date is reduced to an integer Julian Day Number (JDN) at noon.
* Years are astronomical: 0 = 1 BCE, −1 = 2 BCE.
* The Egyptian civil year has 12 months of 30 days and 5 epagomenal days
  (month 13), with no leap day, and is counted in the era of Nabonassar:
  1 Thoth of year 1 = 26 February 747 BCE (Julian) = JDN 1448638
  (Ptolemy, *Almagest* III.7). Before that epoch the count is proleptic.
* Ptolemy's Canon assigns each civil year to the king in whose reign it began;
  `canon.py` lists the 55 reigns from Nabonassar to Antoninus (907 years).
  Regnal years in documents do not always coincide with those of the Canon.
* The Alexandrian calendar is the civil calendar with a sixth epagomenal day
  every fourth year, applied from 1 Thoth = 29 August 25 BCE (JDN 1712533);
  its first sixth epagomenal day fell on 29 August 22 BCE. Years are counted
  in the era of Diocletian (1 Thoth year 1 = 29 August 284, JDN 1825030),
  the era still used by the Coptic Church.
* Dates in the Macedonian, Babylonian and Roman republican calendars are
  recorded as attested but not converted on their own.

## Lunar calendar and double dates

* `lunar.py` computes true new moons with Meeus, *Astronomical Algorithms* (1998), ch. 49, corrected by
  a cubic in time fitted to 960 conjunctions computed with JPL DE441 from −3000 to +3000 (residuals:
  rms 1.8 min, largest 6.4 min; `tests/lunar-de441.json`), and converts them to Universal Time with the
  ΔT of Morrison and others (2021), Table S15.2020; σ(ΔT) = 0.8 t² s is reported with each result. The lunar day is
  counted from the civil day of conjunction at a given longitude; Parker's psḏntyw (first morning of
  invisibility of the old crescent) falls on that day or the day before, which is not modelled. The
  25-year cycle of Papyrus Carlsberg 9 (309 months = 9125 days) is evaluated against true new moons.
* `doubledates.py` lists the fifteen complete Babylonian–Egyptian double dates of the Elephantine
  Aramaic papyri in Horn and Wood (1954) and recomputes them: the Egyptian date exactly, the Babylonian
  one through the day on which its month began, which falls one to three days after conjunction in
  every case.

## Command line

Run from `helios/tools`:

```
python3 -m egyptcal julian -584 5 28                     # Julian → all calendars
python3 -m egyptcal gregorian 2026 12 19
python3 -m egyptcal civil 27 1 29                        # Nabonassar 27, 29 Thoth
python3 -m egyptcal canon "Ptolemaios Euergetes" 9 5 17  # 17 Tybi, year 9
python3 -m egyptcal alexandrian 1743 4 10                # era of Diocletian
python3 -m egyptcal lunar -1456 5 9 thebes                # lunar day at a place
python3 -m egyptcal double                               # Elephantine double dates
python3 -m egyptcal events                               # the dated events
python3 -m egyptcal build                                # writes ../data/egyptian-events.json
```

## Library

```python
from egyptcal import calendars, canon, events
j = calendars.jdn_from_civil(27, 1, 29)
calendars.julian_from_jdn(j)          # (-720, 3, 19)
calendars.civil_from_jdn(j).glyphs    # hieroglyphic writing of the date
canon.canon_year(27)                  # {'king': 'Mardokempados', 'realm': 'Babylon', 'year': 1, ...}
events.build()                        # list of events with all conversions
```

## Events and certainty

Each event in `events.py` keeps the date as the source gives it apart from the
computed day, and carries one of these labels:

* `exact` — exact given the calendar (e.g. the Canopus and Memphis decrees);
* `chronology` — depends on the absolute chronology of the reign;
* `model` — depends on a model of visibility (the Sothic risings of Illahun
  and Ebers, for which several candidate years are given by place and
  threshold, from `data/sothic-anchors.json`);
* `identification` — rests on a modern astronomical identification.

## Tests

```
cd helios && python3 -m unittest tests.test_egyptcal
node tests/egyptcal.test.cjs
```

The Python tests check the epochs, standard equivalents (the Babylonian lunar
eclipse of Nabonassar 27 = 19 March 721 BCE, the Canopus decree = 7 March
238 BCE, the Memphis decree = 27 March 196 BCE, the Coptic new year of 2026
and 2027), the continuity of the Canon and 20 000 random round trips. The
JavaScript port used by the site (`helios-egyptcal.js`) is checked against
600 dates computed by this package (`tests/egyptcal-vectors.json`).

## Licence

CC BY 4.0, as the rest of HELIOS. Cite: Kurilo, Diego. 2026. HELIOS.
<https://doi.org/10.5281/zenodo.25309150>.
