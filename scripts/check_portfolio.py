"""Dependency-free structural checks for every public portfolio page."""
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, unquote

ROOT = Path(__file__).resolve().parents[1]

class PortfolioParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.ids = Counter()
        self.urls = []
        self.headings = 0
        self.main_count = 0
        self.blank_links = []
        self.buttons = []
        self.meta = set()
        self.downloads = []
        self.lang = ""
        self.in_title = False
        self.title = ""
        self.first_link = None
        self.links = []
        self.architecture_captions = []
        self.project_actions = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "html":
            self.lang = attrs.get("lang", "")
        if tag == "title":
            self.in_title = True
        if attrs.get("id"):
            self.ids[attrs["id"]] += 1
        if tag == "h1":
            self.headings += 1
        if tag == "main":
            self.main_count += 1
        if tag == "meta":
            self.meta.add(attrs.get("name") or attrs.get("property"))
        if tag in {"a", "link", "script", "img"}:
            for key in ("href", "src"):
                if attrs.get(key):
                    self.urls.append(attrs[key])
        if tag == "figure" and "architecture-map" in attrs.get("class", "").split():
            self.architecture_captions.append(attrs.get("aria-labelledby"))
        if tag == "a":
            self.links.append(attrs)
            if attrs.get("aria-label", "").endswith(" case study"):
                self.project_actions.append(attrs)
            if self.first_link is None:
                self.first_link = attrs.get("href")
            if "download" in attrs:
                self.downloads.append(attrs.get("href", ""))
            if attrs.get("target") == "_blank":
                self.blank_links.append(set(attrs.get("rel", "").split()))
        if tag == "button":
            self.buttons.append(attrs)

    def handle_endtag(self, tag):
        if tag == "title":
            self.in_title = False

    def handle_data(self, data):
        if self.in_title:
            self.title += data

def main():
    pages = sorted([ROOT / "index.html", *ROOT.glob("projects/*.html")])
    parsers = {}
    errors = []
    for page in pages:
        parser = PortfolioParser()
        parser.feed(page.read_text(encoding="utf-8"))
        parsers[page.resolve()] = parser
    titles = Counter(parser.title.strip() for parser in parsers.values())
    for page, parser in parsers.items():
        name = page.relative_to(ROOT)
        def fail(message):
            errors.append(f"{name}: {message}")
        if parser.headings != 1 or parser.main_count != 1:
            fail("Expected exactly one H1 and one main landmark.")
        if not parser.title.strip() or titles[parser.title.strip()] != 1:
            fail("Missing or duplicate page title.")
        if not parser.lang or parser.first_link != "#main":
            fail("Expected a language attribute and skip link as the first link.")
        for identifier, count in parser.ids.items():
            if count != 1:
                fail(f"Duplicate ID: {identifier}")
        for url in parser.urls:
            target = urlsplit(url)
            if target.scheme or target.netloc:
                continue
            if target.path:
                resolved = (page.parent / unquote(target.path)).resolve()
            else:
                resolved = page
            if not resolved.is_relative_to(ROOT) or not resolved.is_file():
                fail(f"Missing or out-of-root local reference: {url}")
                continue
            if target.fragment and resolved.suffix.lower() == ".html":
                destination = parsers.get(resolved)
                if destination is None or unquote(target.fragment) not in destination.ids:
                    fail(f"Missing HTML anchor: {url}")
        if any(not {"noopener", "noreferrer"}.issubset(rel) for rel in parser.blank_links):
            fail("A new-tab link is missing noopener or noreferrer.")
        for button in parser.buttons:
            if button.get("type") != "button":
                fail("An interactive button is missing type=button.")
            if "data-t" in button and button.get("aria-pressed") not in {"true", "false"}:
                fail("A project workflow button is missing aria-pressed.")
        if not {"description", "viewport", "og:title"}.issubset(parser.meta):
            fail("Required page metadata is missing.")
        if not (parser.downloads or any(url.startswith("mailto:") and "Resume%20request" in url for url in parser.urls)):
            fail("No résumé contact or download link.")
        for link in parser.downloads:
            target = urlsplit(link)
            resolved = (page.parent / unquote(target.path)).resolve()
            if target.scheme or target.netloc or not resolved.is_relative_to(ROOT):
                fail(f"Download must be a local file: {link}")
            elif not resolved.is_file() or resolved.suffix.lower() != ".pdf":
                fail(f"Missing PDF for download: {link}")
            elif not resolved.read_bytes().startswith(b"%PDF-"):
                fail(f"Download is not a readable PDF file: {link}")
    # Case studies must remain reachable, navigable and consistently linked.
    home = parsers[(ROOT / "index.html").resolve()]
    cases = {"mockstar", "neurotrade", "fintrack"}
    expected_case_paths = {f"projects/{slug}.html" for slug in cases}
    actual_case_paths = {link.get("href") for link in home.project_actions}
    action_labels = [link["aria-label"] for link in home.project_actions]
    if actual_case_paths != expected_case_paths or len(action_labels) != len(set(action_labels)):
        errors.append("Homepage: expected distinct action names for all featured case studies.")
    for slug in sorted(cases):
        path = (ROOT / "projects" / f"{slug}.html").resolve()
        parser = parsers.get(path)
        if parser is None:
            errors.append(f"Missing featured case study: {slug}")
            continue
        if len(parser.architecture_captions) != 1 or any(not caption or caption not in parser.ids for caption in parser.architecture_captions):
            errors.append(f"{slug}: architecture figure needs a valid visible caption.")
        actual = {link.get("href") for link in parser.links}
        expected = {f"{other}.html" for other in cases - {slug}}
        if not expected.issubset(actual) or "../index.html#projects" not in actual:
            errors.append(f"{slug}: missing a direct related-project or return link.")
    neuro = parsers.get((ROOT / "projects" / "neurotrade.html").resolve())
    for parser in (home, neuro):
        if parser is None or "https://www.neurotradeai.tech/" not in parser.urls:
            errors.append("Expected the current NeuroTrade demo URL.")
    if errors:
        raise SystemExit("\n".join(errors))
    print(f"Portfolio checks passed: {len(pages)} HTML pages, {sum(len(p.ids) for p in parsers.values())} IDs, {sum(len(p.urls) for p in parsers.values())} references; cross-page anchors and any local PDF downloads verified.")

if __name__ == "__main__":
    main()
