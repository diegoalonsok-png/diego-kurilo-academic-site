"""Build the Search Console property sitemap from the public academic catalogue."""
from pathlib import Path
from xml.etree import ElementTree as ET
root = Path(__file__).resolve().parents[1]
scope = "https://diegoalonsok-png.github.io/diego-kurilo-academic-site/helios/"
ns = "{http://www.sitemaps.org/schemas/sitemap/0.9}"
ET.register_namespace("", ns[1:-1])
ET.register_namespace("xhtml", "http://www.w3.org/1999/xhtml")
urls = ET.Element(ns + "urlset")
seen = set()
for row in ET.parse(root / "sitemap.xml").getroot().findall(ns + "url"):
    url = row.findtext(ns + "loc", "")
    if not url.startswith(scope):
        continue
    path = url[len(scope):]
    if not path or path.endswith("/"):
        path += "index.html"
    if not (root / "helios" / path).is_file() or url in seen or "?" in url or "#" in url:
        raise ValueError(url)
    seen.add(url)
    urls.append(row)
if scope not in seen:
    raise ValueError("Missing HELIOS home page")
ET.indent(urls, space="  ")
output = ET.tostring(urls, encoding="utf-8", xml_declaration=True)
(root / "helios/sitemap.xml").write_bytes(output + b"\n")
print(f"HELIOS sitemap contains {len(seen)} URLs")
# Standard UTF-8 text format for crawlers that cannot retrieve the XML feed.
(root / "helios/urls.txt").write_text("\n".join(sorted(seen)) + "\n", encoding="utf-8")
