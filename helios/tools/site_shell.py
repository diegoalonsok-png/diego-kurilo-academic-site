#!/usr/bin/env python3
"""HELIOS · aplica el marco común a todas las páginas (idempotente).

  - <head>: lengua, título, descripción, canónica, Open Graph, Twitter, JSON-LD.
  - cabecera única con tres entradas (Planetario, Sistema solar, Cielo histórico),
    accesos secundarios (Método, Autor) y anexo separado (Tierra y vuelos espaciales).
  - castellano en todo el texto estático (sustituye los textos alternativos).
  - apartado «Fuentes, método y límites» y pie común.
  - sitemap.xml y urls.txt.
Uso:  python3 helios/tools/site_shell.py
"""
import html, json, re, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from site_registry import (P, REFS, SECTIONS, MINOR, ANNEX, BASE, VERSION, RELEASE_DATE, AUTHOR, ORCID,
                           OG_IMAGE, REDIRECTS)

ROOT = Path(__file__).resolve().parents[1]
VOID = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'}
esc = lambda s: html.escape(s, quote=True)


def match_close(s, start, tag):
    """Index just past the element that opens at s[start] (balanced on `tag`)."""
    pat = re.compile(r'<(/?)%s\b[^>]*>' % tag, re.I)
    depth = 0
    for m in pat.finditer(s, start):
        depth += -1 if m.group(1) else 1
        if depth == 0:
            return m.end()
    return -1


def strip_block(s, start_marker, end_marker):
    return re.sub(re.escape(start_marker) + r'.*?' + re.escape(end_marker), '', s, flags=re.S)


# ------------------------------------------------------------------ head
def head_block(p):
    url = BASE + ('' if p['slug'] == 'index.html' else p['slug'])
    title, desc = p['title'], p['desc']
    robots = 'index,follow,max-image-preview:large' if p['index'] else 'noindex,follow'
    sec = dict((k, v) for k, v, _ in SECTIONS)
    crumbs = [{'@type': 'ListItem', 'position': 1, 'name': 'HELIOS', 'item': BASE}]
    if p['sec'] in sec:
        crumbs.append({'@type': 'ListItem', 'position': 2, 'name': sec[p['sec']], 'item': BASE + '#' + p['sec']})
    if p['slug'] != 'index.html':
        crumbs.append({'@type': 'ListItem', 'position': len(crumbs) + 1, 'name': p['menu'], 'item': url})
    ld = [{'@context': 'https://schema.org', '@type': 'WebPage', '@id': url + '#page', 'url': url, 'name': title,
           'description': desc, 'inLanguage': 'es', 'dateModified': RELEASE_DATE,
           'isPartOf': {'@type': 'WebSite', '@id': BASE + '#site', 'name': 'HELIOS', 'url': BASE},
           'author': {'@type': 'Person', 'name': AUTHOR, 'sameAs': [ORCID]},
           'version': VERSION, 'license': 'https://creativecommons.org/licenses/by/4.0/'},
          {'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': crumbs}]
    if p['slug'] == 'index.html':
        ld.append({'@context': 'https://schema.org', '@type': 'WebApplication', '@id': BASE + '#app', 'url': BASE,
                   'name': 'HELIOS', 'alternateName': 'HELIOS · Laboratorio de astronomía computacional',
                   'applicationCategory': 'EducationalApplication', 'operatingSystem': 'Navegador web',
                   'inLanguage': 'es', 'softwareVersion': VERSION, 'isAccessibleForFree': True,
                   'author': {'@type': 'Person', 'name': AUTHOR, 'sameAs': [ORCID]}})
    alt = esc(title)
    return ('<!--hx-head-->'
            f'<title>{esc(title)}</title><meta name="description" content="{esc(desc)}">'
            f'<link rel="canonical" href="{url}"><meta name="robots" content="{robots}">'
            f'<meta name="author" content="{AUTHOR}"><meta name="theme-color" content="#0b111b">'
            f'<meta property="og:type" content="website"><meta property="og:site_name" content="HELIOS">'
            f'<meta property="og:locale" content="es_ES"><meta property="og:title" content="{esc(title)}">'
            f'<meta property="og:description" content="{esc(desc)}"><meta property="og:url" content="{url}">'
            f'<meta property="og:image" content="{OG_IMAGE}"><meta property="og:image:width" content="1200">'
            f'<meta property="og:image:height" content="630"><meta property="og:image:alt" content="{alt}">'
            f'<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{esc(title)}">'
            f'<meta name="twitter:description" content="{esc(desc)}"><meta name="twitter:image" content="{OG_IMAGE}">'
            f'<meta name="twitter:image:alt" content="{alt}">'
            f'<link rel="icon" type="image/svg+xml" href="helios-icon.svg?v=3"><link rel="stylesheet" href="helios-shell.css?v={VERSION}">'
            f'<script src="helios-lang.js?v={VERSION}"></script>'
            f'<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>'
            '<!--/hx-head-->')


HEAD_PATTERNS = [r'<title>.*?</title>', r'<meta\s+name="description"[^>]*>', r'<link\s+rel="canonical"[^>]*>',
                 r'<link\s+rel="alternate"\s+hreflang[^>]*>', r'<meta\s+property="og:[^"]*"[^>]*>',
                 r'<meta\s+name="twitter:[^"]*"[^>]*>', r'<meta\s+name="robots"[^>]*>', r'<meta\s+name="theme-color"[^>]*>',
                 r'<link\s+rel="icon"[^>]*>', r'<script type="application/ld\+json">.*?</script>', r'<meta\s+name="author"[^>]*>']


def fix_head(s, p):
    s = strip_block(s, '<!--hx-head-->', '<!--/hx-head-->')
    i, j = s.find('<head'), s.find('</head>')
    head = s[i:j]
    for pat in HEAD_PATTERNS:
        head = re.sub(pat, '', head, flags=re.S | re.I)
    m = re.search(r'<meta name="viewport"[^>]*>', head)
    pos = m.end() if m else head.find('>') + 1
    head = head[:pos] + head_block(p) + head[pos:]
    s = s[:i] + head + s[j:]
    s = re.sub(r'<html[^>]*>', '<html lang="es">', s, count=1)
    return s


# ------------------------------------------------------------------ cabecera
def nav_html(p):
    out = ['<!--hx-bar--><a class="hx-skip" href="#hx-main">Ir al contenido</a>',
           '<header class="hx-bar" id="hx-bar"><a class="hx-brand" href="./" aria-label="HELIOS, inicio">'
           '<img src="helios-icon.svg?v=3" alt="" width="30" height="30"><span><b>HELIOS</b>'
           '<small>Laboratorio de astronomía computacional</small></span></a>'
           '<button class="hx-toggle" type="button" aria-expanded="false" aria-controls="hx-nav" '
           'onclick="var b=document.getElementById(\'hx-bar\');var o=b.classList.toggle(\'hx-open\');this.setAttribute(\'aria-expanded\',o)">'
           'Menú</button><nav class="hx-nav" id="hx-nav" aria-label="Secciones de HELIOS">']
    for key, label, blurb in SECTIONS:
        items = [q for q in P.values() if q['sec'] == key and q['in_menu']]
        cur = ' class="hx-current"' if p['sec'] == key else ''
        out.append(f'<details{cur}><summary>{label}</summary><div class="hx-menu"><p>{blurb}</p>')
        for q in items:
            ac = ' aria-current="page"' if q['slug'] == p['slug'] else ''
            out.append(f'<a href="{q["slug"]}"{ac}>{q["menu"]}</a>')
        out.append('</div></details>')
    met = [q for q in P.values() if q['sec'] == 'metodo' and q['in_menu']]
    cur = ' class="hx-current"' if p['sec'] == 'metodo' else ''
    out.append(f'<details{cur}><summary class="hx-minor">Método</summary><div class="hx-menu"><p>Cómo se calcula, se valida y se cita.</p>')
    for q in met:
        ac = ' aria-current="page"' if q['slug'] == p['slug'] else ''
        out.append(f'<a href="{q["slug"]}"{ac}>{q["menu"]}</a>')
    out.append('</div></details>')
    ac = ' aria-current="page"' if p['slug'] == 'autor.html' else ''
    out.append(f'<a class="hx-minor" href="autor.html"{ac}>Autor y cita</a>')
    ac = ' aria-current="page"' if p['sec'] == 'anexo' else ''
    out.append(f'<a class="hx-minor" href="anexo.html"{ac}>Anexo</a>')
    out.append('</nav></header>')
    # migas
    if p['slug'] != 'index.html':
        secname = dict((k, v) for k, v, _ in SECTIONS).get(p['sec']) or {'metodo': 'Método', 'anexo': 'Anexo · Tierra y vuelos espaciales'}.get(p['sec'])
        out.append('<nav class="hx-crumbs" aria-label="Ruta"><ol><li><a href="./">HELIOS</a></li>')
        if secname and p['slug'] != 'anexo.html':
            href = 'anexo.html' if p['sec'] == 'anexo' else ('methodology.html' if p['sec'] == 'metodo' else './#' + p['sec'])
            out.append(f'<li><a href="{href}">{secname}</a></li>')
        out.append(f'<li><span aria-current="page">{p["menu"]}</span></li></ol></nav>')
    if p['dev']:
        out.append(f'<p class="hx-dev" role="note">{p["dev"]}</p>')
    out.append('<!--/hx-bar-->')
    return ''.join(out)


def stubs(s):
    """Elementos inertes para scripts heredados que buscaban el antiguo selector de lengua."""
    old = re.search(r'<!--hx-stub-->(.*?)<!--/hx-stub-->', s, re.S)
    kept = re.findall(r'id="([^"]+)"', old.group(1)) if old else []
    s = strip_block(s, '<!--hx-stub-->', '<!--/hx-stub-->')
    ids = [i for i in dict.fromkeys(['lang', 'es', 'en', 'language'] + kept + REMOVED_IDS) if not re.search(r'id="%s"' % re.escape(i), s)]
    if not ids:
        return s
    tags = ''.join(f'<a id="{i}"></a>' for i in ids)
    hl = '' if 'helios-languages' in s else '<span hreflang="es"></span><span hreflang="en"></span>'
    stub = f'<!--hx-stub--><div class="helios-languages" hidden aria-hidden="true">{tags}{hl}</div><!--/hx-stub-->'
    j = s.find('<!--/hx-bar-->') + len('<!--/hx-bar-->')
    return s[:j] + stub + s[j:]


REMOVED_IDS = []


def remove_old_mast(s):
    """Quita la cabecera heredada (div/header .helios-mast, o header+nav de CHRONOS)."""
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
    m = re.compile(r'\s*<header>').match(s, b)
    if m:
        e = match_close(s, s.find('<header', b), 'header')
        s = s[:s.find('<header', b)] + s[e:]
        n = re.compile(r'\s*<nav>').match(s, b)
        if n:
            ns = s.find('<nav', b)
            s = s[:ns] + s[match_close(s, ns, 'nav'):]
        return s
    m = re.compile(r'\s*<main>\s*<nav>').match(s, b)  # radio.html
    if m:
        ns = s.find('<nav', b)
        s = s[:ns] + s[match_close(s, ns, 'nav'):]
    return s


def add_main_id(s):
    if 'id="hx-main"' in s:
        return s
    m = re.search(r'<main\b([^>]*)>', s)
    if m and 'id=' not in m.group(1):
        return s[:m.start()] + '<main id="hx-main"' + m.group(1) + '>' + s[m.end():]
    m = re.search(r'<!--/hx-bar-->', s)
    if m:
        return s[:m.end()] + '<span id="hx-main"></span>' + s[m.end():]
    return s


# ------------------------------------------------------------------ lengua
def spanish_static(s):
    """Sustituye el contenido de los elementos con data-es por su versión en castellano."""
    pat = re.compile(r'<([a-zA-Z][a-zA-Z0-9]*)\b([^>]*?)\sdata-es="([^"]*)"([^>]*)>')
    out, pos = [], 0
    for m in pat.finditer(s):
        if m.start() < pos:
            continue
        tag = m.group(1).lower()
        if tag in VOID or tag in ('script', 'style', 'option') and False:
            continue
        end = match_close(s, m.start(), tag)
        if end < 0:
            continue
        close = s.rfind('</', m.start(), end)
        inner = s[m.end():close]
        if '<script' in inner.lower():
            continue
        out.append(s[pos:m.end()])
        out.append(m.group(3))
        out.append(s[close:end])
        pos = end
    out.append(s[pos:])
    return ''.join(out)


def links(s):
    s = re.sub(r'href="(?:\./|index\.html)\?lang=(?:es|en)"', 'href="planetario.html"', s)
    s = re.sub(r'href="index\.html([?#][^"]*)?"', lambda m: 'href="planetario.html' + (m.group(1) or '') + '"', s)
    s = re.sub(r'(href="[a-z0-9-]+\.html)\?lang=(?:es|en)(&amp;)?', lambda m: m.group(1) + ('?' if m.group(2) else ''), s)
    s = re.sub(r'(href="[a-z0-9-]+\.html)\?lang=(?:es|en)(#[^"]*)?"', lambda m: m.group(1) + (m.group(2) or '') + '"', s)
    s = s.replace('href="planetario-virtual.html"', 'href="planetario.html"')
    s = re.sub(r'<div class="helios-languages">.*?</div>', '', s, flags=re.S)
    s = re.sub(r'<a[^>]*href="\?lang=es"[^>]*>ES</a>\s*<a[^>]*href="\?lang=en"[^>]*>EN</a>', '', s)
    s = re.sub(r'<a[^>]*href="\?lang=en"[^>]*>[^<]*</a>', '', s)
    s = re.sub(r'<a[^>]*href="\?lang=es"[^>]*>[^<]*</a>', '', s)
    return s


# ------------------------------------------------------------------ fuentes y pie
def sources_html(p):
    if not p['sources'] or (not p['refs'] and not p['method']):
        return ''
    out = ['<!--hx-sources--><section class="hx-sources" id="fuentes" aria-labelledby="hx-fuentes-t">',
           '<h2 id="hx-fuentes-t">Fuentes, método y límites</h2>']
    if p['method']:
        out.append('<h3>Método</h3><p>' + p['method'] + '</p>')
    if p['note']:
        out.append('<h3>Límites</h3><p>' + re.sub(r'^Límites:\s*', '', p['note']) + '</p>')
    if p['refs']:
        out.append('<h3>Bibliografía y datos</h3><ol>')
        out.extend('<li>' + REFS[k] + '</li>' for k in p['refs'])
        out.append('</ol>')
    url = BASE + ('' if p['slug'] == 'index.html' else p['slug'])
    out.append('<h3>Cómo citar este módulo</h3><p class="hx-cite">Kurilo, Diego. 2026. «' + esc(p['menu']) +
               f'». En <i>HELIOS: laboratorio de astronomía computacional</i>, versión {VERSION}. {url} '
               f'(consultado el …). Véase <a href="autor.html#cita">Autor y cita</a> para el DOI de la versión.</p>')
    out.append('</section><!--/hx-sources-->')
    return ''.join(out)


def footer_html():
    cols = []
    for key, label, _ in SECTIONS:
        items = [q for q in P.values() if q['sec'] == key and q['in_menu']]
        cols.append(f'<div><h2>{label}</h2>' + ''.join(f'<a href="{q["slug"]}">{q["menu"]}</a>' for q in items) + '</div>')
    met = [q for q in P.values() if q['sec'] == 'metodo' and q['in_menu']]
    cols.append('<div><h2>Método</h2>' + ''.join(f'<a href="{q["slug"]}">{q["menu"]}</a>' for q in met) +
                '<a href="autor.html">Autor, versión y cita</a><a href="anexo.html">Anexo · Tierra y vuelos espaciales</a></div>')
    return ('<!--hx-foot--><footer class="hx-foot"><div class="hx-cols">' + ''.join(cols) + '</div>'
            f'<p class="hx-legal">HELIOS {VERSION} ({RELEASE_DATE}) · Diego Kurilo, arquitecto con orientación en urbanismo · '
            f'<a style="display:inline" href="{ORCID}">ORCID 0009-0004-3527-1588</a> · Textos bajo CC BY 4.0; código según el repositorio · '
            '<a style="display:inline" href="https://github.com/diegoalonsok-png/diego-kurilo-academic-site/tree/main/helios">Código fuente</a> · Sin publicidad ni rastreadores.</p></footer><!--/hx-foot-->')


ICON_LABELS = {'←': 'Girar a la izquierda', '→': 'Girar a la derecha', '↑': 'Girar hacia arriba', '↓': 'Girar hacia abajo',
               '−': 'Alejar o disminuir', '-': 'Alejar o disminuir', '+': 'Acercar o aumentar', '✕': 'Cerrar', '×': 'Cerrar',
               '☰': 'Abrir el menú de ajustes', '⌕': 'Buscar', '▶': 'Reproducir', '⏸': 'Pausar', '⟲': 'Restablecer'}


def icon_labels(s):
    """Da nombre accesible a los botones que solo muestran un símbolo."""
    def fix(m):
        attrs, label = m.group(1), m.group(2).strip()
        if 'aria-label' in attrs or label not in ICON_LABELS:
            return m.group(0)
        return f'<button{attrs} aria-label="{ICON_LABELS[label]}" title="{ICON_LABELS[label]}">{m.group(2)}</button>'
    return re.sub(r'<button([^>]*)>([^<]{1,3})</button>', fix, s)


def apply(path, p):
    s = path.read_text(encoding='utf-8')
    s = fix_head(s, p)
    s = strip_block(s, '<!--hx-bar-->', '<!--/hx-bar-->')
    s = strip_block(s, '<!--hx-sources-->', '<!--/hx-sources-->')
    s = strip_block(s, '<!--hx-foot-->', '<!--/hx-foot-->')
    s = spanish_static(s)
    s = links(s)
    s = icon_labels(s)
    if not p['immersive']:
        REMOVED_IDS[:] = []
        s = remove_old_mast(s)
        b = s.find('<body')
        b = s.find('>', b) + 1
        s = s[:b] + nav_html(p) + s[b:]
        s = add_main_id(s)
        j = s.rfind('</body>')
        s = s[:j] + sources_html(p) + footer_html() + s[j:]
        s = stubs(s)
    else:
        s = s.replace('href="./"', 'href="./"')
    path.write_text(s, encoding='utf-8')


def redirect(src, dst):
    url = BASE + dst
    (ROOT / src).write_text('<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
                            f'<title>HELIOS · redirección</title><meta name="robots" content="noindex,follow"><link rel="canonical" href="{url}">'
                            f'<meta http-equiv="refresh" content="0;url={dst}"></head><body style="background:#0b111b;color:#e9eef5;font:16px system-ui;padding:24px">'
                            f'<p>Este módulo se integró en <a style="color:#cfb27a" href="{dst}">{dst}</a>.</p></body></html>\n', encoding='utf-8')


def sitemap():
    rows = []
    for q in P.values():
        if not q['index']:
            continue
        loc = BASE + ('' if q['slug'] == 'index.html' else q['slug'])
        pri = '1.0' if q['slug'] == 'index.html' else ('0.9' if q['sec'] in ('planetario', 'historico', 'sistema-solar') else ('0.6' if q['sec'] == 'anexo' else '0.7'))
        rows.append(f'  <url><loc>{loc}</loc><lastmod>{RELEASE_DATE}</lastmod><priority>{pri}</priority></url>')
    (ROOT / 'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + '\n'.join(rows) + '\n</urlset>\n')
    (ROOT / 'urls.txt').write_text('\n'.join(re.search(r'<loc>(.*?)</loc>', r).group(1) for r in rows) + '\n')
    return len(rows)


def main():
    missing = [f.name for f in ROOT.glob('*.html') if f.name not in P and f.name not in REDIRECTS]
    if missing:
        print('Sin registro (se omiten):', missing)
    for slug, p in P.items():
        f = ROOT / slug
        if f.exists():
            apply(f, p)
        else:
            print('Falta archivo:', slug)
    for a, b in REDIRECTS.items():
        if a == 'traffic.html':
            (ROOT / a).write_text('<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,follow"><title>Instrumento retirado | HELIOS</title><link rel="stylesheet" href="academic.css?v=2.3"></head><body><main style="max-width:760px;margin:4rem auto;padding:24px"><h1>Instrumento retirado</h1><p>HELIOS se centra en la astronomía de posición y el cielo histórico. Las herramientas de tráfico aéreo y marítimo se retiraron.</p><p><a href="./">HELIOS</a> · <a href="anexo.html">Anexo · Tierra y vuelos espaciales</a></p></main></body></html>\n', encoding='utf-8')
            continue
        redirect(a, b)
    print('sitemap:', sitemap(), 'URL')


if __name__ == '__main__':
    main()
