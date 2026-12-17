import http.server, socketserver, os, urllib.parse
ROOT='/workspace/xiuxian-assist'
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self,*a,**k): super().__init__(*a,directory=ROOT,**k)
    def do_GET(self):
        p=urllib.parse.urlparse(self.path).path
        if p in ('/scenes.html','/scenes.html/'):
            html=open(os.path.join(ROOT,'scenes.html'),encoding='utf8').read()
            html=html.replace('src="./scenes.js?v=20261124"','src="/src/scenes.js"')
            if 'scenes-mobile-fix.css' not in html:
                html=html.replace('</head>','  <link rel="stylesheet" href="/src/scenes-mobile-fix.css">\n</head>')
            self.send_response(200); self.send_header('Content-Type','text/html; charset=utf-8'); self.send_header('Content-Length',str(len(html.encode()))); self.end_headers(); self.wfile.write(html.encode()); return
        if p.startswith('/assets/'):
            self.path='/public'+self.path
            return super().do_GET()
        return super().do_GET()
    def log_message(self,*a): pass
socketserver.TCPServer.allow_reuse_address=True
with socketserver.TCPServer(('127.0.0.1',8765),H) as httpd:
    httpd.serve_forever()
