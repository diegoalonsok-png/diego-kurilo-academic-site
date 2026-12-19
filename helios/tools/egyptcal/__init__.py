"""egyptcal: conversions between the Julian, proleptic Gregorian, Egyptian civil (era of Nabonassar),
Alexandrian (era of Diocletian) calendars and the years of Ptolemy's Royal Canon, with a curated set
of dated events. Part of HELIOS (https://helios-sky.org)."""
from .calendars import *  # noqa: F401,F403
from .canon import canon_year, nabonassar_of, CANON  # noqa: F401
__version__ = '1.0.0'
