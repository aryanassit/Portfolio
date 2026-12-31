"""Smoke-test the static portfolio from a local HTTP server at a repository subpath."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
from urllib.request import urlopen
import shutil

ROOT = Path(__file__).resolve().parents[1]

class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

def main():
    with TemporaryDirectory(prefix="portfolio-http-") as tmp:
        public = Path(tmp) / "Portfolio"
        public.mkdir()
        shutil.copy2(ROOT / "index.html", public)
        for name in ("assets", "projects"):
            shutil.copytree(ROOT / name, public / name)
        handler = partial(QuietHandler, directory=tmp)
        with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
            thread = Thread(target=server.serve_forever, daemon=True)
            thread.start()
            try:
                base = f"http://127.0.0.1:{server.server_port}/Portfolio/"
                cases = [("", "text/html", b"Aryan Sharma"),
                         ("assets/styles.css", "text/css", b".architecture-map"),
                         ("assets/site.js", None, b"scheduleScrollUpdate"),
                         ("assets/motion.css", "text/css", b"portfolio-hero-arrive"),
                         ("assets/design.css", "text/css", b".work-visual"),
                         ("assets/flow-colors.css", "text/css", b".hero::before"),
                         ("assets/workbench.css", "text/css", b".system-map"),
                         ("assets/system-map.js", None, b"function pathPoint"),
                         ("assets/activity.js", None, b"function summarize"),
                         ("assets/motion.js", None, b"initViewportMotion"),
                         ("assets/project-filter.js", None, b"initProjectFilter"),
                         ("assets/favicon.svg", "image/svg+xml", b"<svg"),
                         ("assets/neurotrade-landing.jpg", "image/jpeg", bytes([255,216,255])) ,
                         ("assets/Aryan-Sharma-Resume.pdf", "application/pdf", b"%PDF-")]
                cases.extend((f"projects/{p.name}", "text/html", b"System architecture")
                             for p in sorted((ROOT / "projects").glob("*.html")))
                for name, content_type, marker in cases:
                    with urlopen(base + name, timeout=4) as result:
                        assert result.status == 200, name
                        if content_type:
                            assert result.headers.get_content_type() == content_type, (name, result.headers)
                        assert marker in result.read(), name
                print(f"HTTP smoke checks passed: {len(cases)} public pages/assets under /Portfolio/.")
            finally:
                server.shutdown()
                thread.join(timeout=4)

if __name__ == "__main__":
    main()
