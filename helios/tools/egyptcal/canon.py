"""Ptolemy's Royal Canon: kings counted in whole Egyptian civil years of the era of Nabonassar.

Each reign is assigned the civil years that begin in it (postdating), so a canon year is an
astronomer's year, not the regnal year written in documents, which in Egypt and Babylonia could be
counted differently. Names are the Greek forms of the Canon; numbers of years as in Toomer (1984)
and Depuydt (1995)."""

CANON = (
    ('Nabonassaros', 'Babylon', 14), ('Nadios', 'Babylon', 2), ('Chinzer and Poros', 'Babylon', 5),
    ('Iloulaios', 'Babylon', 5), ('Mardokempados', 'Babylon', 12), ('Arkeanos', 'Babylon', 5),
    ('First interregnum', 'Babylon', 2), ('Bilibos', 'Babylon', 3), ('Aparanadios', 'Babylon', 6),
    ('Rhegebelos', 'Babylon', 1), ('Mesesimordakos', 'Babylon', 4), ('Second interregnum', 'Babylon', 8),
    ('Asaradinos', 'Assyria/Babylon', 13), ('Saosdouchinos', 'Babylon', 20), ('Kineladanos', 'Babylon', 22),
    ('Nabopolassaros', 'Babylon', 21), ('Nabokolassaros', 'Babylon', 43), ('Illoaroudamos', 'Babylon', 2),
    ('Nerigasolassaros', 'Babylon', 4), ('Nabonadios', 'Babylon', 17),
    ('Kyros', 'Persia', 9), ('Kambyses', 'Persia', 8), ('Dareios I', 'Persia', 36), ('Xerxes', 'Persia', 21),
    ('Artaxerxes I', 'Persia', 41), ('Dareios II', 'Persia', 19), ('Artaxerxes II', 'Persia', 46),
    ('Ochos', 'Persia', 21), ('Arogos', 'Persia', 2), ('Dareios III', 'Persia', 4),
    ('Alexandros', 'Macedon', 8), ('Philippos', 'Macedon', 7), ('Alexandros II', 'Macedon', 12),
    ('Ptolemaios Lagou', 'Ptolemaic', 20), ('Ptolemaios Philadelphos', 'Ptolemaic', 38),
    ('Ptolemaios Euergetes', 'Ptolemaic', 25), ('Ptolemaios Philopator', 'Ptolemaic', 17),
    ('Ptolemaios Epiphanes', 'Ptolemaic', 24), ('Ptolemaios Philometor', 'Ptolemaic', 35),
    ('Ptolemaios Euergetes II', 'Ptolemaic', 29), ('Ptolemaios Soter', 'Ptolemaic', 36),
    ('Ptolemaios Neos Dionysos', 'Ptolemaic', 29), ('Kleopatra', 'Ptolemaic', 22),
    ('Augustus', 'Rome', 43), ('Tiberius', 'Rome', 22), ('Gaius', 'Rome', 4), ('Claudius', 'Rome', 14),
    ('Nero', 'Rome', 14), ('Vespasianus', 'Rome', 10), ('Titus', 'Rome', 3), ('Domitianus', 'Rome', 15),
    ('Nerva', 'Rome', 1), ('Traianus', 'Rome', 19), ('Hadrianus', 'Rome', 21), ('Antoninus', 'Rome', 23),
)


def _starts():
    out, n = [], 1
    for name, realm, years in CANON:
        out.append((name, realm, n, n + years - 1))
        n += years
    return tuple(out)


REIGNS = _starts()
LAST_YEAR = REIGNS[-1][3]


def canon_year(nabonassar):
    """King, realm and canon year for a year of Nabonassar, or None outside the Canon."""
    for name, realm, first, last in REIGNS:
        if first <= nabonassar <= last:
            return {'king': name, 'realm': realm, 'year': nabonassar - first + 1, 'first': first, 'last': last}
    return None


def nabonassar_of(king, year):
    for name, realm, first, last in REIGNS:
        if name == king:
            if not 1 <= year <= last - first + 1:
                raise ValueError('year outside the reign in the Canon')
            return first + year - 1
    raise KeyError(king)
