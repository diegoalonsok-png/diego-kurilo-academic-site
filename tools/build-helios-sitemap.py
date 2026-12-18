"""Check the HELIOS sitemap (helios-sky.org) and rewrite urls.txt from it.

HELIOS is published on its own domain, so its sitemap lives in helios/sitemap.xml and
is no longer derived from the GitHub Pages catalogue (sitemap.xml at the repository
root), which lists only the academic site itself.  For every <loc> this script checks
that the page exists in helios/, is indexable, and declares that same URL as canonical;
every hreflang alternate must also be listed.
"""
import re
from pathlib import Path
from xml.etree import ElementTree as ET

root = Path(__file__).resolve().parents[1]
public = "https://helios-sky.org/"
ns = "{http://www.sitemaps.org/schemas/sitemap/0.9}"
xhtml = "{http://www.w3.org/1999/xhtml}"


def page_file(url):
    path = url[len(public):]
    if not path or path.endswith("/"):
        path += "index"
    candidate = root / "helios" / (path + ".html")
    return candidate if candidate.is_file() else root / "helios" / path / "index.html"


rows = ET.parse(root / "helios/sitemap.xml").getroot().findall(ns + "url")
locs = [row.findtext(ns + "loc", "") for row in rows]
errors = []
if len(set(locs)) != len(locs):
    errors.append("duplicate <loc> entries")
for row, url in zip(rows, locs):
    if not url.startswith(public) or url.endswith(".html") or "?" in url or "#" in url:
        errors.append(f"{url}: not a final helios-sky.org URL")
        continue
    f = page_file(url)
    if not f.is_file():
        errors.append(f"{url}: no page in helios/")
        continue
    head = f.read_text(encoding="utf-8")[:20000]
    if re.search(r'<meta name="robots" content="noindex', head):
        errors.append(f"{url}: page is noindex")
    canonical = re.search(r'<link rel="canonical" href="([^"]+)"', head)
    if not canonical or canonical.group(1) != url:
        errors.append(f"{url}: canonical is {canonical.group(1) if canonical else 'missing'}")
    for alt in row.findall(xhtml + "link"):
        if alt.get("href") not in locs:
            errors.append(f"{url}: alternate {alt.get('href')} is not listed")
if public not in locs:
    errors.append("missing HELIOS home page")
if errors:
    raise SystemExit("\n".join(errors))
(root / "helios/urls.txt").write_text("\n".join(sorted(locs)) + "\n", encoding="utf-8")
print(f"HELIOS sitemap checked: {len(locs)} URLs")
