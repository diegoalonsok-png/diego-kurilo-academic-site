"""Static contract between canonical Cloudflare URLs and GitHub Pages files."""
from pathlib import Path
import json
import sys
from html.parser import HTMLParser
from urllib.parse import urlsplit
from xml.etree import ElementTree as ET
import unittest

ROOT = Path(__file__).resolve().parents[1]
BASE = "https://helios-sky.org/"
S = "{http://www.sitemaps.org/schemas/sitemap/0.9}"
X = "{http://www.w3.org/1999/xhtml}"

class Metadata(HTMLParser):
    def __init__(self):
        super().__init__()
        self.canonical = []
        self.alternates = {}
        self.og = []
        self.robots = []
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "link" and a.get("rel") == "canonical":
            self.canonical.append(a.get("href"))
        if tag == "link" and a.get("rel") == "alternate" and a.get("hreflang"):
            self.alternates[a["hreflang"]] = a.get("href")
        if tag == "meta" and a.get("property") == "og:url":
            self.og.append(a.get("content"))
        if tag == "meta" and a.get("name") == "robots":
            self.robots.append(a.get("content", ""))

class PublishedURLs(unittest.TestCase):
    def test_finder_matches_published_pages(self):
        sys.path.insert(0, str(ROOT / "tools"))
        from build_directory import build
        rows = json.loads((ROOT / "module-index.json").read_text(encoding="utf-8"))
        self.assertEqual(rows, build())
        self.assertEqual(len(rows),len({row[0] for row in rows}))
        found = set()
        for slug, area, es, en, keywords in rows:
            self.assertTrue(area and es and en and keywords)
            if slug.startswith("nucleogenesis/"):
                found.add(BASE + slug)
            else:
                rel = "" if slug == "index" else slug
                found.update((BASE + rel, BASE + "es/" + rel))
        self.assertEqual(found, set((ROOT / "urls.txt").read_text().splitlines()))

    def test_canonical_inventory_and_language_pairs(self):
        rows = ET.parse(ROOT / "sitemap.xml").getroot().findall(S + "url")
        urls = [row.findtext(S + "loc") for row in rows]
        self.assertGreater(len(urls), 0)
        self.assertEqual(len(urls), len(set(urls)))
        self.assertEqual(sorted(urls), sorted((ROOT / "urls.txt").read_text().splitlines()))
        row_by_url = dict(zip(urls, rows))
        for url, row in zip(urls, rows):
            with self.subTest(url=url):
                self.assertTrue(url.startswith(BASE))
                self.assertFalse(url.endswith(".html"))
                suffix = urlsplit(url).path.lstrip("/")
                file = ROOT / (suffix + ("index.html" if not suffix or suffix.endswith("/") else ".html"))
                self.assertTrue(file.is_file())
                metadata = Metadata()
                metadata.feed(file.read_text(encoding="utf-8"))
                self.assertEqual(metadata.canonical, [url])
                if metadata.og:
                    self.assertEqual(metadata.og, [url])
                self.assertFalse(any("noindex" in x.lower() for x in metadata.robots))
                alternatives = {a.get("hreflang"): a.get("href") for a in row.findall(X + "link")}
                if alternatives:
                    self.assertEqual(metadata.alternates, alternatives)
                    self.assertIn(url, alternatives.values())
                    for dest in alternatives.values():
                        self.assertIn(dest, row_by_url)
                        other = {a.get("hreflang"): a.get("href") for a in row_by_url[dest].findall(X + "link")}
                        self.assertEqual(other, alternatives)

if __name__ == "__main__":
    unittest.main()
