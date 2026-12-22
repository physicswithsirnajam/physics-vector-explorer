"""Serve the verified synthetic V1 fixture through a read-only loopback origin."""
import argparse
from hashlib import sha256
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import mimetypes
from pathlib import Path, PurePosixPath
from urllib.parse import unquote, urlsplit
import webbrowser
from zipfile import ZipFile

ROOT=Path(__file__).resolve().parent
PIN="__SITE_ARCHIVE_SHA256__"

def load():
    site=ROOT/'site.zip'
    if sha256(site.read_bytes()).hexdigest()!=PIN:raise ValueError('Preview archive SHA-256 mismatch.')
    with ZipFile(site) as z:
        names=z.namelist()
        if len(names)!=len(set(names)):raise ValueError('Duplicate site paths.')
        if any(not n or PurePosixPath(n).is_absolute() or '..' in PurePosixPath(n).parts or '\\' in n for n in names):
            raise ValueError('Malformed site path.')
        if sum(x.file_size for x in z.infolist())>45_000_000:raise ValueError('Unexpected expanded preview scope.')
        expected=json.loads(z.read('SITE-INVENTORY.json'))
        if set(expected)!=(set(names)-{'SITE-INVENTORY.json'}):raise ValueError('Unexpected site inventory.')
        data={n:z.read(n) for n in expected}
        if any(sha256(b).hexdigest()!=expected[n] for n,b in data.items()):raise ValueError('Site file mismatch.')
    return data

def main():
    arg=argparse.ArgumentParser(description=__doc__)
    arg.add_argument('--check',action='store_true',help='Verify bytes without starting the preview.')
    arg.add_argument('--open',action='store_true',help='Open the standard review entry point.')
    arg.add_argument('--port',type=int,default=0)
    options=arg.parse_args()
    data=load()
    print(f'Verified {len(data)} synthetic review assets (not a deployable release).',flush=True)
    if options.check:return
    class Review(BaseHTTPRequestHandler):
        def log_message(self,*_): pass
        def do_GET(self):
            if self.headers.get('Host')!=f'127.0.0.1:{self.server.server_port}':
                self.send_error(400);return
            p=urlsplit(self.path)
            if p.scheme or p.netloc:
                self.send_error(400);return
            path=unquote(p.path)
            if path=='/':
                self.send_response(302);self.send_header('Location','/portal/');self.end_headers();return
            key=path.removeprefix('/')+('index.html' if path.endswith('/') else '')
            if key not in data:self.send_error(404);return
            content=data[key]
            mimetype=mimetypes.guess_type(key)[0] or 'application/octet-stream'
            if key.endswith(('.mjs','.js')):mimetype='text/javascript'
            self.send_response(200)
            self.send_header('Content-Type',mimetype)
            self.send_header('Content-Length',str(len(content)))
            self.send_header('Cache-Control','no-store')
            self.send_header('X-Content-Type-Options','nosniff')
            self.send_header('Referrer-Policy','no-referrer')
            self.send_header('Content-Security-Policy',"default-src 'none'; img-src 'self' data:; font-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; connect-src 'self'; frame-src 'none'; form-action 'none'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'")
            self.end_headers();self.wfile.write(content)
    with ThreadingHTTPServer(('127.0.0.1',options.port),Review) as s:
        url=f'http://127.0.0.1:{s.server_port}/portal/'
        print(f'{url}\nClose this window or press Ctrl+C to stop.',flush=True)
        if options.open:webbrowser.open(url,new=2)
        try:s.serve_forever()
        except KeyboardInterrupt:pass

if __name__=='__main__':main()
