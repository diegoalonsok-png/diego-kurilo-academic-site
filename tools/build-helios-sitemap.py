"""Build the Search Console property sitemap from the public academic catalogue."""
from pathlib import Path
from xml.etree import ElementTree as ET
root = Path(__file__).resolve().parents[1]
scope = "https://diegoalonsok-png.github.io/diego-kurilo-academic-site/helios/"
# Public address of HELIOS: its own domain, served by the Cloudflare Worker "helios-sky".
public = "https://helios-sky.org/"
def public_url(url):
    result = url.replace(scope, public, 1)
    return result.removesuffix(".html")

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
for row in urls:
    row.find(ns + "loc").text = public_url(row.findtext(ns + "loc"))
    for alt in row.findall("{http://www.w3.org/1999/xhtml}link"):
        alt.set("href", public_url(alt.get("href")))
output = ET.tostring(urls, encoding="utf-8", xml_declaration=True)
(root / "helios/sitemap.xml").write_bytes(output + b"\n")
print(f"HELIOS sitemap contains {len(seen)} URLs")
# Standard UTF-8 text format for crawlers that cannot retrieve the XML feed.
(root / "helios/urls.txt").write_text("\n".join(sorted(public_url(u) for u in seen)) + "\n", encoding="utf-8")
