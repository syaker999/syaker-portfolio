from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import gzip
import io
import os
from urllib.parse import urlsplit

HOST = os.environ.get("PREVIEW_HOST", "127.0.0.1")
PORT = 8080
ENABLE_GZIP = os.environ.get("PREVIEW_GZIP", "0") == "1"
ENABLE_HTTP11 = os.environ.get("PREVIEW_HTTP11", "0") == "1"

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

    protocol_version = "HTTP/1.1" if ENABLE_HTTP11 else "HTTP/1.0"

    COMPRESSIBLE_SUFFIXES = {
        ".html",
        ".css",
        ".js",
        ".mjs",
        ".json",
        ".svg",
        ".xml",
        ".txt",
        ".webmanifest",
    }

    def accepts_gzip(self):
        if not ENABLE_GZIP:
            return False

        encodings = {}

        for entry in self.headers.get("Accept-Encoding", "").split(","):
            parts = entry.strip().lower().split(";")
            encoding = parts[0].strip()
            quality = 1.0

            for parameter in parts[1:]:
                key, separator, value = parameter.strip().partition("=")

                if separator and key.strip() == "q":
                    try:
                        quality = float(value.strip())
                    except ValueError:
                        quality = 0.0

            if encoding:
                encodings[encoding] = (
                    quality if 0.0 <= quality <= 1.0 else 0.0
                )

        return encodings.get(
            "gzip",
            encodings.get("*", 0.0)
        ) > 0.0

    def encode_content(self, content):
        if self.accepts_gzip() and len(content) >= 256:
            compressed = gzip.compress(
                content,
                compresslevel=6,
                mtime=0
            )

            if len(compressed) < len(content):
                return compressed, "gzip"

        return content, None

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

        if ENABLE_GZIP:
            self.send_header("Vary", "Accept-Encoding")
        super().end_headers()

    def send_head(self):
        # Cloudflare's header configuration is not a public asset.
        path = Path(self.translate_path(self.path))

        if path.resolve() == HEADERS_FILE.resolve():
            self.send_error(404)
            return None

        if ENABLE_GZIP:
            candidate = path

            if path.is_dir():
                request_path = urlsplit(self.path).path

                if not request_path.endswith("/"):
                    return super().send_head()

                candidate = path / "index.html"

            if (
                candidate.is_file()
                and candidate.suffix.lower()
                in self.COMPRESSIBLE_SUFFIXES
            ):
                try:
                    content = candidate.read_bytes()
                except OSError:
                    self.send_error(404)
                    return None

                content, encoding = self.encode_content(content)

                self.send_response(200)
                self.send_header(
                    "Content-Type",
                    self.guess_type(str(candidate))
                )
                self.send_header(
                    "Content-Length",
                    str(len(content))
                )

                if encoding:
                    self.send_header("Content-Encoding", encoding)

                self.end_headers()

                return io.BytesIO(content)

        return super().send_head()

    def list_directory(self, path):
        # Prevent directory listings.
        self.send_error(404)
        return None

    def send_error(self, code, message=None, explain=None):
        if code == 404:
            content = ERROR_PAGE.read_bytes()
            content, encoding = self.encode_content(content)

            self.send_response(404)
            self.send_header(
                "Content-Type",
                "text/html; charset=utf-8"
            )
            self.send_header(
                "Content-Length",
                str(len(content))
            )
            if encoding:
                self.send_header("Content-Encoding", encoding)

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
print(f"Gzip compression: {'ENABLED' if ENABLE_GZIP else 'DISABLED'}")
print(f"HTTP protocol: {SecurePreviewHandler.protocol_version}")
print("Press Ctrl+C to stop the server.")
print("=" * 55)

try:
    server.serve_forever()
except KeyboardInterrupt:
    print("\nSecure preview stopped.")
finally:
    server.server_close()
