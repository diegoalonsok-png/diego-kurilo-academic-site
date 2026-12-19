"""Command line:
  python3 -m egyptcal julian -720 3 19        a Julian date (astronomical year)
  python3 -m egyptcal gregorian 2026 12 19    a proleptic Gregorian date
  python3 -m egyptcal civil 27 1 29           an Egyptian civil date (Nabonassar year, month 1–13, day)
  python3 -m egyptcal canon Kambyses 5 1 1    a canon year of a king, then civil month and day
  python3 -m egyptcal alexandrian 1 1 1       an Alexandrian date (year of Diocletian)
  python3 -m egyptcal lunar -1456 5 9 thebes  lunar day of a Julian date at a place (memphis, thebes,
                                              elephantine, alexandria, babylon)
  python3 -m egyptcal double                  the double-dated papyri of Elephantine
  python3 -m egyptcal events                  the curated events
  python3 -m egyptcal build                   write data/egyptian-events.json"""
import json
import sys
from . import calendars as C
from .canon import nabonassar_of
from .events import describe, build, write


def main(argv):
    if not argv or argv[0] in ('-h', '--help'):
        print(__doc__)
        return 0
    cmd, args = argv[0], argv[1:]
    if cmd == 'build':
        print(write())
        return 0
    if cmd == 'events':
        for e in build():
            day = e.get('day') or (e['candidates'][0]['day'] if e.get('candidates') else None)
            print(f"{e['id']:20} {C.fmt_julian(day['jdn']):>20}  {day['civil']['conventional']:>14}  {e['attested']['en']}")
        return 0
    if cmd == 'lunar':
        from . import lunar
        y, m, d = map(int, args[:3])
        site = args[3] if len(args) > 3 else 'memphis'
        jdn = C.jdn_from_julian(y, m, d)
        day, c = lunar.lunar_day(jdn, lunar.SITES[site])
        print(json.dumps({'date': C.fmt_julian(jdn), 'site': site, 'lunar_day': day,
                          'conjunction': C.fmt_julian(c['day']), 'conjunction_hour_lmt': round(c['hour'], 2),
                          'delta_t_sigma_hours': round(c['sigma_hours'], 2)}, ensure_ascii=False, indent=1))
        return 0
    if cmd == 'double':
        from . import doubledates
        for x in doubledates.build():
            print(f"{x['id']:12} {C.fmt_julian(x['jdn']):>18}  {x['civil']['conventional']:>12}  "
                  f"{x['babylonian'][1]:>2} {x['babylonian'][0]:<11} month began {x['days_after_conjunction']} d after conjunction")
        return 0
    if cmd == 'canon':
        king = args[0]
        n = nabonassar_of(king, int(args[1]))
        jdn = C.jdn_from_civil(n, int(args[2]), int(args[3]))
    else:
        y, m, d = map(int, args[:3])
        jdn = {'julian': C.jdn_from_julian, 'gregorian': C.jdn_from_gregorian, 'civil': C.jdn_from_civil,
               'alexandrian': C.jdn_from_alexandrian}[cmd](y, m, d)
    print(json.dumps(describe(jdn), ensure_ascii=False, indent=1))
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
