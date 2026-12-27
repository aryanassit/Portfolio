"""Dependency-free structural checks for the portfolio (run from any directory)."""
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
        self.blank_links = []
        self.buttons = []
        self.main_count = 0
        self.meta = set()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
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
        if tag == "a" and attrs.get("target") == "_blank":
            self.blank_links.append(set(attrs.get("rel", "").split()))
        if tag == "button":
            self.buttons.append(attrs)

def main():
    parser = PortfolioParser()
    parser.feed((ROOT / "index.html").read_text(encoding="utf-8"))
    errors = []
    if parser.headings != 1 or parser.main_count != 1:
        errors.append("Expected exactly one H1 and one main landmark.")
    for identifier, count in parser.ids.items():
        if count != 1:
            errors.append(f"Duplicate ID: {identifier}")
    for url in parser.urls:
        target = urlsplit(url)
        if target.scheme or target.netloc:
            continue
        if not target.path:
            if target.fragment and target.fragment not in parser.ids:
                errors.append(f"Missing anchor: {url}")
            continue
        resolved = (ROOT / unquote(target.path)).resolve()
        if not resolved.is_relative_to(ROOT) or not resolved.is_file():
            errors.append(f"Missing local asset: {url}")
    if any("noopener" not in rel for rel in parser.blank_links):
        errors.append("An external new-tab link is missing noopener.")
    for button in parser.buttons:
        if button.get("type") != "button":
            errors.append("An interactive button is missing type=button.")
        if "data-t" in button and button.get("aria-pressed") not in {"true", "false"}:
            errors.append("A project workflow button is missing aria-pressed.")
    if not {"description", "viewport", "og:title"}.issubset(parser.meta):
        errors.append("Required page metadata is missing.")
    if errors:
        raise SystemExit("\n".join(errors))
    print(f"Portfolio checks passed: {len(parser.ids)} unique IDs, {len(parser.urls)} references, {len(parser.buttons)} buttons.")

if __name__ == "__main__":
    main()
