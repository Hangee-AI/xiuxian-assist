#!/usr/bin/env python3
"""R-23 A2 · 最小静态服务（支持 Range，供浏览器播放 intro-a/b.mp4 与录屏取证）。"""
import mimetypes
import re
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


def make_handler(dist_dir: Path):
    class Handler(BaseHTTPRequestHandler):
        def log_message(self, *args):
            pass

        def do_GET(self):
            rel = self.path.split('?')[0].split('#')[0]
            if rel == '/' or rel == '':
                rel = '/index.html'
            from urllib.parse import unquote
            rel = unquote(rel)
            abs_path = (dist_dir / rel.lstrip('/')).resolve()
            try:
                abs_path.relative_to(dist_dir.resolve())
            except ValueError:
                self.send_response(403)
                self.end_headers()
                return
            if not abs_path.is_file():
                self.send_response(404)
                self.end_headers()
                return
            ctype = mimetypes.guess_type(str(abs_path))[0] or 'application/octet-stream'
            if abs_path.suffix == '.webp':
                ctype = 'image/webp'
            size = abs_path.stat().st_size
            rng = self.headers.get('Range')
            if rng:
                m = re.match(r'bytes=(\d*)-(\d*)', rng)
                if m:
                    start = int(m.group(1)) if m.group(1) else 0
                    end = int(m.group(2)) if m.group(2) else size - 1
                    end = min(end, size - 1)
                    if start > end or start >= size:
                        self.send_response(416)
                        self.send_header('Content-Range', f'bytes */{size}')
                        self.end_headers()
                        return
                    length = end - start + 1
                    self.send_response(206)
                    self.send_header('Content-Type', ctype)
                    self.send_header('Content-Length', str(length))
                    self.send_header('Content-Range', f'bytes {start}-{end}/{size}')
                    self.send_header('Accept-Ranges', 'bytes')
                    self.end_headers()
                    with open(abs_path, 'rb') as f:
                        f.seek(start)
                        self.wfile.write(f.read(length))
                    return
            self.send_response(200)
            self.send_header('Content-Type', ctype)
            self.send_header('Content-Length', str(size))
            self.send_header('Accept-Ranges', 'bytes')
            self.send_header('Cache-Control', 'no-store')
            self.end_headers()
            with open(abs_path, 'rb') as f:
                while True:
                    chunk = f.read(64 * 1024)
                    if not chunk:
                        break
                    self.wfile.write(chunk)

    return Handler


def start_server(dist_dir: Path):
    srv = ThreadingHTTPServer(('127.0.0.1', 0), make_handler(dist_dir))
    port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, f'http://127.0.0.1:{port}'
