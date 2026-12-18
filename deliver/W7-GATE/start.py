#!/usr/bin/env python3
"""灵墟 v1.0.0-rc.1 试玩包 · 本机静态服务器（只用 Python 标准库）。"""
import argparse
import functools
import http.server
import os
import threading
import webbrowser

ROOT = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.join(ROOT, "dist") if os.path.isdir(os.path.join(ROOT, "dist")) else ROOT


class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".js": "application/javascript; charset=utf-8",
        ".mjs": "application/javascript; charset=utf-8",
        ".css": "text/css; charset=utf-8",
        ".webp": "image/webp",
        ".ogg": "audio/ogg",
        ".mp3": "audio/mpeg",
        ".woff2": "font/woff2",
        ".json": "application/json; charset=utf-8",
    }

    def log_message(self, fmt, *args):
        pass


def main():
    parser = argparse.ArgumentParser(description="灵墟 v1.0.0-rc.1 试玩包本地服务器")
    parser.add_argument("--port", type=int, default=4173)
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--no-open", action="store_true")
    args = parser.parse_args()

    handler = functools.partial(Handler, directory=SITE)
    httpd = http.server.ThreadingHTTPServer((args.host, args.port), handler)
    url = f"http://{args.host}:{args.port}/"
    print(f"灵墟 v1.0.0-rc.1 试玩包：{url}")
    print("按 Ctrl+C 停止。")
    if not args.no_open:
        threading.Timer(0.6, lambda: webbrowser.open(url)).start()
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n已停止。")
    finally:
        httpd.server_close()


if __name__ == "__main__":
    main()
