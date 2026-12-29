"""Only serve the two self-contained pages on the loopback interface."""
import sys
from qa.version import game_file
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

page = Path(__file__).resolve().parent/'dist'/game_file
review = page.with_name('十堰一中·逐项对照.html')

class Viewer(BaseHTTPRequestHandler):
    companion = review

    def do_HEAD(self):
        self.serve(False)

    def do_GET(self):
        self.serve(True)

    def serve(self, body):
        path = urlsplit(self.path).path
        if path == '/favicon.ico':
            self.send_response(204)
            self.end_headers()
            return
        selected = {'/': page, '/index.html': page, '/compare': self.companion, '/compare/': self.companion}.get(path)
        if selected is None or not selected.is_file():
            self.send_error(404)
            return
        with selected.open('rb') as f:
            content = f.read()
        self.send_response(200)
        self.send_header('Content-Type', 'text/html; charset=utf-8')
        self.send_header('Content-Length', str(len(content)))
        self.send_header('Cache-Control', 'no-cache')
        self.send_header('X-Content-Type-Options','nosniff')
        self.send_header('Referrer-Policy', 'no-referrer')
        self.end_headers()
        if body:
            try:
                self.wfile.write(content)
            except (BrokenPipeError,ConnectionError):
                pass

if __name__ == '__main__':
    if not page.is_file():
        raise SystemExit('请先运行 node build.mjs')
    with ThreadingHTTPServer(('127.0.0.1', int(sys.argv[1]) if len(sys.argv)>1 else 8741), Viewer) as httpd:
        print('http://127.0.0.1:%s/'%httpd.server_port,flush=True)
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            pass
