#!/usr/bin/env python3
"""HELIOS · bilingual site shell (idempotent).

English is the default edition at  helios/<page>.html ; the Spanish edition is
generated at  helios/es/<page>.html  (one language per page, hreflang pairs).
For every registered page this script:
  - writes the <head> (title, description, canonical, hreflang, Open Graph, Twitter, JSON-LD);
  - replaces legacy headers with one navigation: Planetarium · Solar System · Historical Sky,
    plus Method, Author and a separate Annex (Earth and spaceflight), and an EN/ES switch;
  - appends «Sources, method and limits» and a common footer;
  - builds the Spanish copy: data-es texts applied statically, <base href="../">, internal
    links kept inside /es/;
  - regenerates sitemap.xml (with xhtml:link alternates) and urls.txt.
Pages with hand-written Spanish sources (tools/src/<page>.es.html) use those instead of data-es.
Usage:  python3 helios/tools/site_shell.py
"""
import html, json, re, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from site_registry import (P, REFS, SECTIONS, BASE, VERSION, RELEASE_DATE, AUTHOR, ORCID, OG_IMAGE, REDIRECTS,
                           SECTIONS_EN, LABELS_EN, LABELS_ES, EN, DEV_EN)

ROOT = Path(__file__).resolve().parents[1]
SRC = Path(__file__).parent / 'src'
VOID = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'}
esc = lambda s: html.escape(s, quote=True)
OG_IMAGE_ES = BASE + 'assets/og/helios-og-es.png'


def match_close(s, start, tag):
    pat = re.compile(r'<(/?)%s\b[^>]*>' % tag, re.I)
    depth = 0
    for m in pat.finditer(s, start):
        depth += -1 if m.group(1) else 1
        if depth == 0:
            return m.end()
    return -1


def strip_block(s, a, b):
    return re.sub(re.escape(a) + r'.*?' + re.escape(b), '', s, flags=re.S)


def T(p, lang):
    if lang == 'es':
        return dict(menu=p['menu'], title=p['title'], desc=p['desc'], method=p['method'],
                    note=re.sub(r'^Límites:\s*', '', p['note'] or ''), dev=p['dev'])
    m, t, d, me, no = EN[p['slug']]
    return dict(menu=m, title=t, desc=d, method=me, note=no, dev=DEV_EN if p['dev'] else None)


def section_label(key, lang):
    if lang == 'es':
        return {k: (v, b) for k, v, b in SECTIONS}.get(key)
    return SECTIONS_EN.get(key)


def url_of(slug, lang):
    tail = '' if slug == 'index.html' else slug.removesuffix('.html')
    return BASE + ('es/' if lang == 'es' else '') + tail


def ref_en(r):
    r = r.replace(' y ', ' and ')
    for a, b in [('. s. f. ', '. n.d. '), ('«Tablas cronológicas»', '«Chronological Tables»'), ('3.ª ed.', '3rd ed.'), ('2.ª ed.', '2nd ed.'), ('4.ª ed.', '4th ed.'), ('Londres', 'London'), ('Múnich', 'Munich'),
                 ('Nueva York', 'New York'), ('Fráncfort del Meno', 'Frankfurt am Main'), ('Bruselas', 'Brussels'),
                 ('Catálogo VizieR', 'VizieR catalogue'), ('Biblioteca de cálculo astronómico, licencia MIT', 'Astronomical computation library, MIT licence'),
                 ('implementación libre ERFA', 'open implementation ERFA'), ('datos de estrellas', 'star data'), ('y figuras de constelaciones', 'and constellation figures'),
                 ('licencia', 'licence'), ('parámetros de orientación de la Tierra', 'Earth orientation parameters'), ('Boletín A', 'Bulletin A'),
                 ('and escalas de clima espacial R, S and G', 'and the R, S and G space weather scales'),
                 ('Informe a la Asamblea General, vol. I, anexo B. New York: Naciones Unidas', 'Report to the General Assembly, vol. I, annex B. New York: United Nations'),
                 ('Vitruvio', 'Vitruvius'), ('libro IX (gnomónica, astronomía and relojes). Edición digital', 'Book IX (gnomonics, astronomy and clocks). Digital edition'),
                 ('elementos orbitales GP/TLE públicos', 'public GP/TLE orbital elements'), ('objeto', 'object'),
                 ('88 constelaciones and límites de Delporte (1930)', '88 constellations and Delporte (1930) boundaries'),
                 ('Viena', 'Vienna'), ('Censorino.', 'Censorinus.'), ('». En ', '». In '), ('Copenhague', 'Copenhagen'), ('Tabla de reyes según', 'Table of kings after'), ('Tablas cronológicas. En ', 'Chronological tables. In '), ('vol. I, parte 2', 'vol. I, part 2'), ('Lovaina', 'Leuven'), ('Jerusalén', 'Jerusalem'), (', trad. ', ', trans. '), (', tabla de la reconstrucción de Ryholt (consultado el 19 de diciembre de 2026)', ', table of Ryholt’s reconstruction (accessed 19 December 2026)'), (', transcripción de los cartuchos en Manuel de Codage (consultado el 19 de diciembre de 2026)', ', transcription of the cartouches in the Manuel de Codage (accessed 19 December 2026)'), (' (eds.)', ' (eds.)')]:
        r = r.replace(a, b)
    return r


# Pages that are technical documents in their own right: they receive Highwire/Google Scholar
# metadata (citation_*) and a TechArticle record. citation_title must match the page's <h1>.
SCHOLARLY = {
    'methodology.html': {
        'title': {'en': 'Methodology and reproducibility', 'es': 'Metodología y reproducibilidad'},
        'abstract': {
            'en': 'Technical note on the computational chain of HELIOS: catalogue astrometry (Gaia DR3 and the new Hipparcos '
                  'reduction), space motion, annual parallax and aberration, long-term precession (Vondr\u00e1k, Capitaine and '
                  'Wallace 2011) with IAU 2000B nutation, Earth rotation and \u0394T, validation against ERFA and NASA/JPL Horizons, '
                  'and the known limits of historical sky reconstruction.',
            'es': 'Nota t\u00e9cnica sobre la cadena de c\u00e1lculo de HELIOS: astrometr\u00eda de cat\u00e1logo (Gaia DR3 y la nueva '
                  'reducci\u00f3n de Hipparcos), movimiento espacial, paralaje anual y aberraci\u00f3n, precesi\u00f3n de largo plazo '
                  '(Vondr\u00e1k, Capitaine y Wallace 2011) con nutaci\u00f3n IAU 2000B, rotaci\u00f3n terrestre y \u0394T, '
                  'validaci\u00f3n frente a ERFA y NASA/JPL Horizons, y l\u00edmites conocidos de la reconstrucci\u00f3n del cielo hist\u00f3rico.'},
        'keywords': {'en': 'positional astronomy; historical sky; precession; nutation; Delta T; Gaia DR3; Hipparcos; ERFA; JPL Horizons; archaeoastronomy',
                     'es': 'astronom\u00eda de posici\u00f3n; cielo hist\u00f3rico; precesi\u00f3n; nutaci\u00f3n; Delta T; Gaia DR3; Hipparcos; ERFA; JPL Horizons; arqueoastronom\u00eda'},
        'date': '2026-12-15',
    },
}


def module_meta(p, lang, url):
    # Highwire Press / Google Scholar and Dublin Core tags for every citable module page, so that
    # reference managers (Zotero, Mendeley) and Scholar read the same record as "How to cite this module".
    if not p['index'] or not p['sources'] or p['slug'] == 'index.html':
        return ''
    t = T(p, lang)
    ymd = RELEASE_DATE.replace('-', '/')
    mod = p.get('lastmod', RELEASE_DATE)
    tags = [('citation_title', t['menu']), ('citation_author', 'Kurilo, Diego'), ('citation_author_orcid', ORCID),
            ('citation_publication_date', ymd), ('citation_online_date', mod.replace('-', '/')),
            ('citation_inbook_title', 'HELIOS: Computational Astronomy Laboratory and Historical Sky, version ' + VERSION),
            ('citation_publisher', 'HELIOS'), ('citation_language', lang),
            ('citation_abstract_html_url', url), ('citation_fulltext_html_url', url),
            ('DC.title', t['menu']), ('DC.creator', 'Kurilo, Diego'), ('DC.date', mod), ('DC.type', 'InteractiveResource'),
            ('DC.language', lang), ('DC.rights', 'https://creativecommons.org/licenses/by/4.0/'),
            ('DC.relation', 'https://doi.org/10.5281/zenodo.25309150')]
    return ''.join(f'<meta name="{k}" content="{esc(v)}">' for k, v in tags)


def cite_exports(p, lang):
    # BibTeX and RIS records of the module citation, served as data: downloads (no script needed).
    from urllib.parse import quote
    t = T(p, lang)
    url = url_of(p['slug'], lang)
    key = 'kurilo2026helios-' + re.sub(r'[^a-z0-9]+', '-', p['slug'].replace('.html', '').lower()).strip('-')
    bib = (f'@misc{{{key},\n  author = {{Kurilo, Diego}},\n  title = {{{t["menu"].replace('&', chr(92) + '&')}}},\n'
           f'  howpublished = {{HELIOS: Computational Astronomy Laboratory and Historical Sky, version {VERSION}}},\n'
           f'  year = {{2026}},\n  url = {{{url}}},\n  doi = {{10.5281/zenodo.25309150}},\n  language = {{{lang}}}\n}}\n')
    ris = '\r\n'.join(['TY  - ELEC', 'AU  - Kurilo, Diego', f'TI  - {t["menu"]}',
                         'T2  - HELIOS: Computational Astronomy Laboratory and Historical Sky', f'ET  - {VERSION}',
                         'PY  - 2026', 'PB  - HELIOS', f'UR  - {url}', 'DO  - 10.5281/zenodo.25309150', f'LA  - {lang}', 'ER  - ', ''])
    stem = key.replace('kurilo2026helios-', 'helios-')
    return (f' <span class="hx-cite-export"><a download="{stem}.bib" href="data:application/x-bibtex;charset=utf-8,{quote(bib)}">BibTeX</a>'
            f' · <a download="{stem}.ris" href="data:application/x-research-info-systems;charset=utf-8,{quote(ris)}">RIS</a></span>')


def scholarly_meta(p, lang, url):
    d = SCHOLARLY.get(p['slug'])
    if not d:
        return module_meta(p, lang, url), None
    ymd = d['date'].replace('-', '/')
    tags = [('citation_title', d['title'][lang]), ('citation_author', 'Kurilo, Diego'),
            ('citation_author_orcid', ORCID), ('citation_publication_date', ymd), ('citation_online_date', ymd),
            ('citation_technical_report_institution', 'HELIOS \u00b7 Computational astronomy laboratory'),
            ('citation_technical_report_number', 'Technical note, version ' + VERSION),
            ('citation_language', lang), ('citation_keywords', d['keywords'][lang]),
            ('citation_abstract_html_url', url), ('citation_fulltext_html_url', url),
            ('DC.title', d['title'][lang]), ('DC.creator', 'Kurilo, Diego'), ('DC.date', d['date']),
            ('DC.type', 'Text.TechnicalReport'), ('DC.language', lang),
            ('DC.relation', 'https://doi.org/10.5281/zenodo.25309150')]
    html_tags = ''.join(f'<meta name="{k}" content="{esc(v)}">' for k, v in tags)
    ld = {'@context': 'https://schema.org', '@type': 'TechArticle', '@id': url + '#article', 'headline': d['title'][lang],
          'abstract': d['abstract'][lang], 'inLanguage': lang, 'datePublished': d['date'], 'dateModified': p.get('lastmod', RELEASE_DATE),
          'author': {'@type': 'Person', 'name': AUTHOR, 'sameAs': [ORCID]}, 'url': url, 'mainEntityOfPage': url + '#page',
          'keywords': d['keywords'][lang], 'isPartOf': {'@id': BASE + '#app'},
          'isBasedOn': 'https://doi.org/10.5281/zenodo.25309150', 'license': 'https://creativecommons.org/licenses/by/4.0/'}
    return html_tags, ld


def head_block(p, lang):
    t = T(p, lang)
    url, url_en, url_es = url_of(p['slug'], lang), url_of(p['slug'], 'en'), url_of(p['slug'], 'es')
    robots = 'index,follow,max-image-preview:large' if p['index'] else 'noindex,follow'
    crumbs = [{'@type': 'ListItem', 'position': 1, 'name': 'HELIOS', 'item': url_of('index.html', lang)}]
    sl = section_label(p['sec'], lang)
    if sl:
        crumbs.append({'@type': 'ListItem', 'position': 2, 'name': sl[0], 'item': url_of('index.html', lang) + '#' + p['sec']})
    if p['slug'] != 'index.html':
        crumbs.append({'@type': 'ListItem', 'position': len(crumbs) + 1, 'name': t['menu'], 'item': url})
    ld = [{'@context': 'https://schema.org', '@type': 'WebPage', '@id': url + '#page', 'url': url, 'name': t['title'],
           'description': t['desc'], 'inLanguage': lang, 'dateModified': p.get('lastmod', RELEASE_DATE),
           'isPartOf': {'@type': 'WebSite', '@id': BASE + '#site', 'name': 'HELIOS', 'url': BASE},
           'author': {'@type': 'Person', 'name': AUTHOR, 'sameAs': [ORCID]}, 'version': VERSION,
           'license': 'https://creativecommons.org/licenses/by/4.0/'},
          {'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': crumbs}]
    if p['slug'] == 'index.html':
        ld.append({'@context': 'https://schema.org', '@type': 'WebApplication', '@id': BASE + '#app', 'url': BASE, 'name': 'HELIOS',
                   'alternateName': 'HELIOS Computational Astronomy Laboratory', 'applicationCategory': 'EducationalApplication',
                   'operatingSystem': 'Web browser', 'inLanguage': ['en', 'es'], 'softwareVersion': VERSION, 'isAccessibleForFree': True, 'identifier': 'https://doi.org/10.5281/zenodo.25309150', 'sameAs': ['https://www.wikidata.org/wiki/Q142716201', 'https://doi.org/10.5281/zenodo.25309150'],
                   'author': {'@type': 'Person', 'name': AUTHOR, 'sameAs': [ORCID]}})
    scholar_tags, scholar_ld = scholarly_meta(p, lang, url)
    if scholar_ld:
        ld.append(scholar_ld)
    img = OG_IMAGE_ES if lang == 'es' else OG_IMAGE
    loc, alt_loc = ('es_ES', 'en_GB') if lang == 'es' else ('en_GB', 'es_ES')
    ti, de = esc(t['title']), esc(t['desc'])
    return ('<!--hx-head-->'
            f'<title>{ti}</title><meta name="description" content="{de}">'
            f'<link rel="canonical" href="{url}">'
            f'<link rel="alternate" hreflang="en" href="{url_en}"><link rel="alternate" hreflang="es" href="{url_es}">'
            f'<link rel="alternate" hreflang="x-default" href="{url_en}">'
            f'<meta name="robots" content="{robots}"><meta name="author" content="{AUTHOR}"><meta name="theme-color" content="#0b111b">'
            f'<meta property="og:type" content="website"><meta property="og:site_name" content="HELIOS">'
            f'<meta property="og:locale" content="{loc}"><meta property="og:locale:alternate" content="{alt_loc}">'
            f'<meta property="og:title" content="{ti}"><meta property="og:description" content="{de}"><meta property="og:url" content="{url}">'
            f'<meta property="og:image" content="{img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">'
            f'<meta property="og:image:alt" content="{ti}"><meta name="twitter:card" content="summary_large_image">'
            f'<meta name="twitter:title" content="{ti}"><meta name="twitter:description" content="{de}">'
            f'<meta name="twitter:image" content="{img}"><meta name="twitter:image:alt" content="{ti}">'
            f'<link rel="icon" type="image/svg+xml" href="helios-icon.svg?v=3"><link rel="stylesheet" href="helios-shell.css?v={VERSION}">'
            f'<script src="helios-lang.js?v={VERSION}"></script><script defer src="helios-glossary.js?v={VERSION}"></script>'
            f'<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>'
            f'{scholar_tags}'
            '<!--/hx-head-->')


HEAD_PATTERNS = [r'<title>.*?</title>', r'<meta\s+name="description"[^>]*>', r'<link\s+rel="canonical"[^>]*>',
                 r'<link\s+rel="alternate"\s+hreflang[^>]*>', r'<meta\s+property="og:[^"]*"[^>]*>',
                 r'<meta\s+name="twitter:[^"]*"[^>]*>', r'<meta\s+name="robots"[^>]*>', r'<meta\s+name="theme-color"[^>]*>',
                 r'<link\s+rel="icon"[^>]*>', r'<script type="application/ld\+json">.*?</script>', r'<meta\s+name="author"[^>]*>',
                 r'<base\s[^>]*>']


def fix_head(s, p, lang):
    s = strip_block(s, '<!--hx-head-->', '<!--/hx-head-->')
    i, j = s.find('<head'), s.find('</head>')
    head = s[i:j]
    for pat in HEAD_PATTERNS:
        head = re.sub(pat, '', head, flags=re.S | re.I)
    if lang == 'es':
        mc = re.search(r'<meta charset="[^"]*">', head)
        k = mc.end() if mc else head.find('>') + 1
        head = head[:k] + '<base href="../">' + head[k:]
    m = re.search(r'<meta name="viewport"[^>]*>', head)
    pos = m.end() if m else head.find('>') + 1
    head = head[:pos] + head_block(p, lang) + head[pos:]
    s = s[:i] + head + s[j:]
    return re.sub(r'<html[^>]*>', f'<html lang="{lang}">', s, count=1)


def nav_html(p, lang):
    L = LABELS_ES if lang == 'es' else LABELS_EN
    t = T(p, lang)
    home = 'es/' if lang == 'es' else './'
    pre = 'es/' if lang == 'es' else ''
    other = p['slug'] if lang == 'es' else 'es/' + p['slug']
    if p['slug'] == 'index.html':
        other = './' if lang == 'es' else 'es/'
    out = [f'<!--hx-bar--><a class="hx-skip" href="{pre}{p["slug"]}#hx-main">{L["skip"]}</a>',
           f'<header class="hx-bar" id="hx-bar"><a class="hx-brand" href="{home}" aria-label="{L["home"]}">'
           f'<img src="helios-icon.svg?v=3" alt="" width="30" height="30"><span><b>HELIOS</b><small>{L["sub"]}</small></span></a>'
           '<button class="hx-toggle" type="button" aria-expanded="false" aria-controls="hx-nav" '
           'onclick="var b=document.getElementById(\'hx-bar\');var o=b.classList.toggle(\'hx-open\');this.setAttribute(\'aria-expanded\',o)">'
           f'{L["menu"]}</button><nav class="hx-nav" id="hx-nav" aria-label="HELIOS">']

    def menu(key, label, blurb, minor=False):
        items = [q for q in P.values() if q['sec'] == key and q['in_menu']]
        cur = ' class="hx-current"' if p['sec'] == key else ''
        cls = ' class="hx-minor"' if minor else ''
        out.append(f'<details{cur}><summary{cls}>{label}</summary><div class="hx-menu"><p>{blurb}</p>')
        for q in items:
            ac = ' aria-current="page"' if q['slug'] == p['slug'] else ''
            out.append(f'<a href="{pre}{q["slug"]}"{ac}>{T(q, lang)["menu"]}</a>')
        if key == 'sistema-solar':
            # Standalone module (static pages in nucleogenesis/, shared with Carbon Quantum Lab).
            out.append('<a href="nucleogenesis/">%s</a>' % ('Nucleogénesis cósmica' if lang == 'es' else 'Cosmic nucleogenesis'))
        out.append('</div></details>')

    for key, _, _ in SECTIONS:
        lab, bl = section_label(key, lang)
        menu(key, lab, bl)
    menu('metodo', L['metodo'], L['method_blurb'], minor=True)
    ac = ' aria-current="page"' if p['slug'] == 'autor.html' else ''
    out.append(f'<a class="hx-minor" href="{pre}autor.html"{ac}>{L["autor"]}</a>')
    ac = ' aria-current="page"' if p['sec'] == 'anexo' else ''
    out.append(f'<a class="hx-minor" href="{pre}anexo.html"{ac}>{L["anexo"]}</a>')
    hl = 'en' if lang == 'es' else 'es'
    out.append(f'<a class="hx-lang" href="{other}" hreflang="{hl}" lang="{hl}" aria-label="{L["lang_switch_label"]}">{L["lang_switch"]}</a>')
    out.append('</nav></header>')
    if p['slug'] != 'index.html':
        sl = section_label(p['sec'], lang)
        secname = sl[0] if sl else {'metodo': L['metodo'], 'anexo': L['anexo_long']}.get(p['sec'])
        out.append(f'<nav class="hx-crumbs" aria-label="{L["path"]}"><ol><li><a href="{home}">HELIOS</a></li>')
        if secname and p['slug'] not in ('anexo.html', 'autor.html'):
            if p['sec'] == 'anexo':
                href = pre + 'anexo.html'
            elif p['sec'] == 'metodo':
                href = pre + 'methodology.html'
            else:
                href = (pre + 'index.html#' if lang == 'es' else './#') + p['sec']
            out.append(f'<li><a href="{href}">{secname}</a></li>')
        out.append(f'<li><span aria-current="page">{t["menu"]}</span></li></ol></nav>')
    if t['dev']:
        out.append(f'<p class="hx-dev" role="note">{t["dev"]}</p>')
    out.append('<!--/hx-bar-->')
    return ''.join(out)


REMOVED_IDS = []


def stubs(s):
    old = re.search(r'<!--hx-stub-->(.*?)<!--/hx-stub-->', s, re.S)
    kept = re.findall(r'id="([^"]+)"', old.group(1)) if old else []
    s = strip_block(s, '<!--hx-stub-->', '<!--/hx-stub-->')
    ids = [i for i in dict.fromkeys(['lang', 'es', 'en', 'language'] + kept + REMOVED_IDS) if not re.search(r'id="%s"' % re.escape(i), s)]
    tags = ''.join(f'<a id="{i}"></a>' for i in ids)
    stub = (f'<!--hx-stub--><div class="helios-languages" hidden aria-hidden="true">{tags}'
            '<span hreflang="es"></span><span hreflang="en"></span></div><!--/hx-stub-->')
    j = s.find('<!--/hx-bar-->')
    if j < 0:
        return s
    j += len('<!--/hx-bar-->')
    return s[:j] + stub + s[j:]


def remove_old_mast(s):
    before = set(re.findall(r'id="([^"]+)"', s))
    out = _remove_old_mast(s)
    REMOVED_IDS[:] = sorted(before - set(re.findall(r'id="([^"]+)"', out)))
    return out


def _remove_old_mast(s):
    b = s.find('<body')
    b = s.find('>', b) + 1
    m = re.compile(r'<(div|header)\s+class="helios-mast"[^>]*>').search(s, b)
    if m and m.start() - b < 400:
        e = match_close(s, m.start(), m.group(1))
        if e > 0:
            return s[:m.start()] + s[e:]
    if re.compile(r'\s*<header>').match(s, b):
        hs = s.find('<header', b)
        s = s[:hs] + s[match_close(s, hs, 'header'):]
        if re.compile(r'\s*<nav>').match(s, b):
            ns = s.find('<nav', b)
            s = s[:ns] + s[match_close(s, ns, 'nav'):]
        return s
    if re.compile(r'\s*<main>\s*<nav>').match(s, b):
        ns = s.find('<nav', b)
        s = s[:ns] + s[match_close(s, ns, 'nav'):]
    return s


def add_main_id(s):
    if 'id="hx-main"' in s:
        return s
    m = re.search(r'<main\b([^>]*)>', s)
    if m and 'id=' not in m.group(1):
        return s[:m.start()] + '<main id="hx-main"' + m.group(1) + '>' + s[m.end():]
    m = re.search(r'<!--/hx-bar-->(?:<!--hx-stub-->.*?<!--/hx-stub-->)?', s, re.S)
    if m:
        return s[:m.end()] + '<span id="hx-main"></span>' + s[m.end():]
    return s


def spanish_static(s):
    pat = re.compile(r'<([a-zA-Z][a-zA-Z0-9]*)\b([^>]*?)\sdata-es="([^"]*)"([^>]*)>')
    out, pos = [], 0
    for m in pat.finditer(s):
        if m.start() < pos:
            continue
        tag = m.group(1).lower()
        if tag in VOID:
            continue
        end = match_close(s, m.start(), tag)
        if end < 0:
            continue
        close = s.rfind('</', m.start(), end)
        if '<script' in s[m.end():close].lower():
            continue
        out += [s[pos:m.end()], m.group(3), s[close:end]]
        pos = end
    out.append(s[pos:])
    return ''.join(out)


def common_links(s):
    s = re.sub(r'href="(?:\./|index\.html)\?lang=(?:es|en)"', 'href="planetario.html"', s)
    s = re.sub(r'href="index\.html([?#][^"]*)?"', lambda m: 'href="planetario.html' + (m.group(1) or '') + '"', s)
    s = re.sub(r'(href="[a-z0-9-]+\.html)\?lang=(?:es|en)&amp;', r'\1?', s)
    s = re.sub(r'(href="[a-z0-9-]+\.html)\?lang=(?:es|en)(#[^"]*)?"', lambda m: m.group(1) + (m.group(2) or '') + '"', s)
    s = s.replace('href="planetario-virtual.html"', 'href="planetario.html"')
    s = re.sub(r'<div class="helios-languages">(?:(?!hx-stub|</div>).)*</div>', '', s, flags=re.S)
    s = re.sub(r'<a[^>]*href="\?lang=(?:es|en)"[^>]*>[^<]*</a>', '', s)
    return s


def es_links(s, slug):
    names = '|'.join(re.escape(k) for k in list(P) + list(REDIRECTS))
    s = re.sub(r'href="(%s)([?#][^"]*)?"' % names, lambda m: f'href="es/{m.group(1)}{m.group(2) or ""}"', s)
    s = re.sub(r'href="#([^"]*)"', lambda m: f'href="es/{slug}#{m.group(1)}"', s)
    s = s.replace('href="./"', 'href="es/"').replace('href="./#', 'href="es/index.html#')
    s = s.replace('href="es/es/', 'href="es/')
    # the language switch must leave the Spanish edition
    s = re.sub(r'<a class="hx-lang" href="es/([^"]*)"', r'<a class="hx-lang" href="\1"', s)
    s = s.replace('<a class="hx-lang" href=""', '<a class="hx-lang" href="./"')
    s = s.replace('<a class="hx-lang" href="es/"', '<a class="hx-lang" href="./"')
    return s


ICON_LABELS = {'en': {'←': 'Rotate left', '→': 'Rotate right', '↑': 'Rotate up', '↓': 'Rotate down', '−': 'Zoom out or decrease',
                      '-': 'Zoom out or decrease', '+': 'Zoom in or increase', '✕': 'Close', '×': 'Close', '☰': 'Open settings',
                      '⌕': 'Search', '▶': 'Play', '⏸': 'Pause', '⟲': 'Reset'},
               'es': {'←': 'Girar a la izquierda', '→': 'Girar a la derecha', '↑': 'Girar hacia arriba', '↓': 'Girar hacia abajo',
                      '−': 'Alejar o disminuir', '-': 'Alejar o disminuir', '+': 'Acercar o aumentar', '✕': 'Cerrar', '×': 'Cerrar',
                      '☰': 'Abrir ajustes', '⌕': 'Buscar', '▶': 'Reproducir', '⏸': 'Pausar', '⟲': 'Restablecer'}}


def icon_labels(s, lang):
    lab = ICON_LABELS[lang]
    if lang == 'es':
        # The English source already carries English icon labels; give the Spanish edition its own.
        for k, en in ICON_LABELS['en'].items():
            es = ICON_LABELS['es'][k]
            s = s.replace(f'aria-label="{en}" title="{en}">{k}<', f'aria-label="{es}" title="{es}">{k}<')

    def fix(m):
        attrs, label = m.group(1), m.group(2).strip()
        if 'aria-label' in attrs or label not in lab:
            return m.group(0)
        return f'<button{attrs} aria-label="{lab[label]}" title="{lab[label]}">{m.group(2)}</button>'
    return re.sub(r'<button([^>]*)>([^<]{1,3})</button>', fix, s)


_attr_file = Path(__file__).parent / 'attr_es.json'
ATTR_ES = json.loads(_attr_file.read_text()) if _attr_file.exists() else {}


def spanish_attrs(s):
    for a, b in ATTR_ES.items():
        s = s.replace(a, b)
    return s


def sources_html(p, lang):
    t = T(p, lang)
    L = LABELS_ES if lang == 'es' else LABELS_EN
    if not p['sources'] or (not p['refs'] and not t['method']):
        return ''
    out = [f'<!--hx-sources--><section class="hx-sources" id="fuentes" aria-labelledby="hx-fuentes-t"><h2 id="hx-fuentes-t">{L["sources"]}</h2>']
    if t['method']:
        out.append(f'<h3>{L["m"]}</h3><p>{t["method"]}</p>')
    if t['note']:
        out.append(f'<h3>{L["l"]}</h3><p>{t["note"]}</p>')
    if p['refs']:
        out.append(f'<h3>{L["b"]}</h3><ol>')
        out += ['<li>' + (REFS[k] if lang == 'es' else ref_en(REFS[k])) + '</li>' for k in p['refs']]
        out.append('</ol>')
    q1, q2 = ('«', '»') if lang == 'es' else ('“', '”')
    out.append(f'<h3>{L["c"]}</h3><p class="hx-cite">Kurilo, Diego. 2026. {q1}{esc(t["menu"])}{q2}. {L["in"]} <i>HELIOS</i>, {L["version"]} {VERSION}. '
               f'{url_of(p["slug"], lang)} ({L["accessed"]}). {L["see"]}{cite_exports(p, lang)}</p>')
    out.append('</section><!--/hx-sources-->')
    return ''.join(out)


def footer_html(lang):
    L = LABELS_ES if lang == 'es' else LABELS_EN
    pre = 'es/' if lang == 'es' else ''
    home = 'es/' if lang == 'es' else './'
    links = [(('./' if lang == 'en' else 'es/') + '#' + k, section_label(k, lang)[0]) for k, _, _ in SECTIONS]
    links += [(pre + 'methodology.html', L['metodo']), (pre + 'autor.html', L['author_cite']), (pre + 'anexo.html', L['anexo_long'])]
    row = ''.join(f'<a href="{h}">{t}</a>' for h, t in links)
    return ('<!--hx-foot--><footer class="hx-foot"><nav class="hx-row" aria-label="' + ('Pie de página' if lang == 'es' else 'Footer') + '">' + row + '</nav>'
            f'<p class="hx-legal">HELIOS {VERSION} ({RELEASE_DATE}) · DOI <a style="display:inline" href="https://doi.org/10.5281/zenodo.25309150">10.5281/zenodo.25309150</a> · Diego Kurilo, {L["legal_role"]} · '
            f'<a style="display:inline" href="{ORCID}">ORCID 0009-0004-3527-1588</a> · {L["license"]} · '
            f'<a style="display:inline" href="https://github.com/diegoalonsok-png/diego-kurilo-academic-site/tree/main/helios">{L["code"]}</a> · {L["noads"]}</p></footer><!--/hx-foot-->')


def only(s, lang):
    """data-only="es" blocks stay (hidden) in the English source; data-only="en" blocks are removed from the Spanish copy."""
    if lang == 'en':
        return re.sub(r'<\w+[^>]*\sdata-only="es"[^>]*>', lambda m: m.group(0) if re.search(r'\shidden(?=[\s>=])', m.group(0)) else re.sub(r'^(<\w+)', r'\1 hidden', m.group(0)), s)
    while True:
        m = re.search(r'<(\w+)[^>]*\sdata-only="en"', s)
        if not m:
            break
        s = s[:m.start()] + s[match_close(s, m.start(), m.group(1)):]
    return re.sub(r'(<\w+) hidden([^>]*\sdata-only="es")', r'\1\2', s)


def shell(s, p, lang):
    s = only(s, lang)
    s = fix_head(s, p, lang)
    for a, b in [('<!--hx-bar-->', '<!--/hx-bar-->'), ('<!--hx-sources-->', '<!--/hx-sources-->'), ('<!--hx-foot-->', '<!--/hx-foot-->')]:
        s = strip_block(s, a, b)
    s = common_links(s)
    if not p['immersive']:
        REMOVED_IDS[:] = []
        s = remove_old_mast(s)
        b = s.find('<body')
        b = s.find('>', b) + 1
        s = s[:b] + nav_html(p, lang) + s[b:]
        s = stubs(s)
        s = add_main_id(s)
        j = s.rfind('</body>')
        s = s[:j] + sources_html(p, lang) + footer_html(lang) + s[j:]
    return s


HAND_ES = {'labs.html', 'fits.html', 'gravitational-waves.html', 'methodology.html', 'stellar.html', 'teaching.html',
           'roman-calendar.html', 'cycles.html', 'research.html', 'olympia.html', 'gnomonica.html',
           'guia.html', 'academic-ai.html', 'weather.html', 'radiation.html', 'seismic.html', 'volcanoes.html',
           'earth-live.html', 'earth-dual.html', 'satellites.html', 'deep-space.html', 'sky.html', 'radio.html', 'starman.html'}


def apply(path, p):
    src = path.read_text(encoding='utf-8')
    en = icon_labels(shell(src, p, 'en'), 'en')
    path.write_text(en, encoding='utf-8')
    es_src = SRC / (p['slug'][:-5] + '.es.html')
    es = es_src.read_text(encoding='utf-8') if es_src.exists() else spanish_attrs(spanish_static(src))
    es = es_links(icon_labels(shell(es, p, 'es'), 'es'), p['slug'])
    (ROOT / 'es').mkdir(exist_ok=True)
    dest = ROOT / 'es' / p['slug']
    if p['slug'] in HAND_ES and dest.exists():
        # Spanish edition maintained by hand: refresh only the generated shell blocks.
        cur = dest.read_text(encoding='utf-8')
        for a, b in (('<!--hx-head-->', '<!--/hx-head-->'), ('<!--hx-bar-->', '<!--/hx-bar-->'), ('<!--hx-sources-->', '<!--/hx-sources-->'), ('<!--hx-foot-->', '<!--/hx-foot-->')):
            if a in cur and a in es:
                cur = cur[:cur.index(a)] + es[es.index(a):es.index(b) + len(b)] + cur[cur.index(b) + len(b):]
        es = cur
    dest.write_text(es, encoding='utf-8')


def redirect(src, dst):
    for lang in ('en', 'es'):
        url = url_of(dst, lang)
        d = ROOT / ('es' if lang == 'es' else '') / src
        d.parent.mkdir(exist_ok=True)
        d.write_text('<!doctype html><html lang="%s"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
                     '<title>HELIOS</title><meta name="robots" content="noindex,follow"><link rel="canonical" href="%s">'
                     '<meta http-equiv="refresh" content="0;url=%s"></head><body style="background:#0b111b;color:#e9eef5;font:16px system-ui;padding:24px">'
                     '<p><a style="color:#cfb27a" href="%s">%s</a></p></body></html>\n' % (lang, url, url, url, url), encoding='utf-8')


def retired_traffic():
    page = ('<!doctype html><html lang="%s"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,follow">'
            '%s<title>%s | HELIOS</title><link rel="stylesheet" href="academic.css?v=2.3"></head><body><main style="max-width:760px;margin:4rem auto;padding:24px"><h1>%s</h1><p>%s</p>'
            '<p><a href="%s">HELIOS</a> · <a href="%s">%s</a></p></main></body></html>\n')
    (ROOT / 'traffic.html').write_text(page % ('en', '', 'Retired instrument', 'Retired instrument', 'HELIOS focuses on position astronomy and the historical sky. The air and maritime traffic tools have been retired.', './', 'anexo.html', 'Annex · Earth and spaceflight'))
    (ROOT / 'es' / 'traffic.html').write_text(page % ('es', '<base href="../">', 'Instrumento retirado', 'Instrumento retirado', 'HELIOS se centra en la astronomía de posición y el cielo histórico. Se retiraron las herramientas de tráfico aéreo y marítimo.', 'es/', 'es/anexo.html', 'Anexo · Tierra y vuelos espaciales'))


def sitemap():
    rows, urls = [], []
    for q in P.values():
        if not q['index']:
            continue
        pri = 1.0 if q['slug'] == 'index.html' else (0.9 if q['sec'] in ('planetario', 'historico', 'sistema-solar') else (0.6 if q['sec'] == 'anexo' else 0.7))
        en, es = url_of(q['slug'], 'en'), url_of(q['slug'], 'es')
        alt = (f'<xhtml:link rel="alternate" hreflang="en" href="{en}"/><xhtml:link rel="alternate" hreflang="es" href="{es}"/>'
               f'<xhtml:link rel="alternate" hreflang="x-default" href="{en}"/>')
        for loc, pr in ((en, pri), (es, pri - 0.1)):
            rows.append(f"  <url><loc>{loc}</loc><lastmod>{q['lastmod']}</lastmod><priority>{pr:.1f}</priority>{alt}</url>")
            urls.append(loc)
    # Standalone static module (not in the registry): Cosmic Nucleogenesis.
    for extra, pr in (('nucleogenesis/', 0.8), ('nucleogenesis/stellar-chronology', 0.6)):
        rows.append(f'  <url><loc>{BASE}{extra}</loc><lastmod>{RELEASE_DATE}</lastmod><priority>{pr:.1f}</priority></url>')
        urls.append(BASE + extra)
    (ROOT / 'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" '
                                      'xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' + '\n'.join(rows) + '\n</urlset>\n')
    (ROOT / 'urls.txt').write_text('\n'.join(urls) + '\n')
    return rows


def main_sitemap(rows):
    f = ROOT.parent / 'sitemap.xml'
    s = f.read_text()
    s = re.sub(r'  <url><loc>[^<]*/helios/[^<]*</loc>.*?</url>\n?', '', s)
    if 'xmlns:xhtml' not in s:
        s = s.replace('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"', 'xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml"', 1)
    # HELIOS lives on its own domain (helios-sky.org) with its own sitemap. Listing the
    # GitHub Pages copies here would submit URLs whose canonical points elsewhere.
    f.write_text(s)


def main():
    missing = [f.name for f in ROOT.glob('*.html') if f.name not in P and f.name not in REDIRECTS and f.name not in ('og-card.html', 'og-card-es.html')]
    if missing:
        print('Not registered (skipped):', missing)
    (ROOT / 'es').mkdir(exist_ok=True)
    for slug, p in P.items():
        f = ROOT / slug
        if f.exists():
            apply(f, p)
        else:
            print('Missing file:', slug)
    for a, b in REDIRECTS.items():
        retired_traffic() if a == 'traffic.html' else redirect(a, b)
    from build_directory import write_index
    write_index()
    rows = sitemap()
    main_sitemap(rows)
    print('sitemap:', len(rows), 'URL')


if __name__ == '__main__':
    main()
