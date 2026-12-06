from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import os
from urllib.parse import urlsplit

HOST = os.environ.get("PREVIEW_HOST", "127.0.0.1")
PORT = 8080

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / "dist"
HEADERS_FILE = DIST / "_headers"
ERROR_PAGE = DIST / "404.html"

if not (DIST / "index.html").is_file():
    raise SystemExit(
        "Production build missing. Run npm run build first."
    )

if not HEADERS_FILE.is_file():
    raise SystemExit(
        "Security headers missing. Run npm run build first."
    )

if not ERROR_PAGE.is_file():
    raise SystemExit(
        "Custom 404 page missing. Run npm run build first."
    )

security_headers = []

for line in HEADERS_FILE.read_text(
    encoding="utf-8"
).splitlines():
    if line.startswith("  ") and ":" in line:
        name, value = line.strip().split(":", 1)
        security_headers.append(
            (name.strip(), value.strip())
        )


class SecurePreviewHandler(SimpleHTTPRequestHandler):

    def __init__(self, *args, **kwargs):
        super().__init__(
            *args,
            directory=str(DIST),
            **kwargs
        )

    def end_headers(self):
        for name, value in security_headers:
            self.send_header(name, value)

        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def send_head(self):
        # Cloudflare's header configuration is not a public asset.
        path = Path(self.translate_path(self.path))

        if path.resolve() == HEADERS_FILE.resolve():
            self.send_error(404)
            return None

        return super().send_head()

    def list_directory(self, path):
        # Prevent directory listings.
        self.send_error(404)
        return None

    def send_error(self, code, message=None, explain=None):
        if code == 404:
            content = ERROR_PAGE.read_bytes()

            self.send_response(404)
            self.send_header(
                "Content-Type",
                "text/html; charset=utf-8"
            )
            self.send_header(
                "Content-Length",
                str(len(content))
            )
            self.end_headers()

            if self.command != "HEAD":
                self.wfile.write(content)

            return

        super().send_error(code, message, explain)


server = ThreadingHTTPServer(
    (HOST, PORT),
    SecurePreviewHandler
)

print("=" * 55)
print("SYAKER // SECURE PRODUCTION PREVIEW")
print("=" * 55)
print(f"URL: http://{HOST}:{PORT}")
print(f"Directory: {DIST}")
print(f"Security headers loaded: {len(security_headers)}")
print("Custom 404 handling: ENABLED")
print("Directory listing: DISABLED")
print("Press Ctrl+C to stop the server.")
print("=" * 55)

try:
    server.serve_forever()
except KeyboardInterrupt:
    print("\nSecure preview stopped.")
finally:
    server.server_close()
