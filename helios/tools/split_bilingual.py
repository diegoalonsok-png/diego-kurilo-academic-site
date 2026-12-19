"""Split a bilingual source page (data-only="en" and data-only="es" blocks) into an English page and a
Spanish source in tools/src/<page>.es.html, so that neither edition carries the other's hidden copy
(duplicate ids and a second h1). Run before site_shell.py:  python3 tools/split_bilingual.py page.html ..."""
import re, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from site_shell import match_close  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent


def drop(s, lang):
    while True:
        m = re.search(r'<(\w+)[^>]*\sdata-only="%s"' % lang, s)
        if not m:
            return s
        s = s[:m.start()] + s[match_close(s, m.start(), m.group(1)):]


def split(name):
    p = ROOT / name
    s = p.read_text(encoding='utf-8')
    if 'data-only="es"' not in s:
        return False
    es = drop(s, 'en')
    es = re.sub(r'(<\w+)([^>]*?)\shidden(?=[\s>])([^>]*\sdata-only="es")', r'\1\2\3', es)
    es = re.sub(r'<html lang="en"', '<html lang="es"', es, count=1)
    (ROOT / 'tools' / 'src' / (name[:-5] + '.es.html')).write_text(es, encoding='utf-8')
    p.write_text(drop(s, 'es'), encoding='utf-8')
    return True


if __name__ == '__main__':
    for n in sys.argv[1:]:
        print(n, 'split' if split(n) else 'unchanged')
