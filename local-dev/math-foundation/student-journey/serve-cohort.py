"""Run the excluded, read-only portal preview on loopback. No real accounts or write routes."""
import argparse
from hashlib import sha256
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import io
import mimetypes
from pathlib import Path
import tarfile
from urllib.parse import unquote, urlsplit
from zipfile import ZipFile

HERE=Path(__file__).resolve().parent
PREFIX='/local-dev/math-foundation/student-journey/'
SCRIPTS={'index.template','journey.css','catalogue-fixture.js','catalogue-bridge.js','portal-cohort.js',
         'journey-ui.js','learning-rules.js','transfer-session.js','revision-plan.js'}
EXPECTED='0897c414e38fc6c9c1a048c603ec4a99b4c3550c9af68b7107e6389c78894693'
LOGO='/assets/branding/physics-with-sir-najam-logo.png'
ORIGINAL='/portal/unit-08-lab-pv-paths.html'
def load(packet, preview=None):
    with ZipFile(packet) as z: raw=z.read('inputs/artifact.tar')
    if sha256(raw).hexdigest()!=EXPECTED: raise ValueError('Expected the exact, previously published Run 14 Pages archive.')
    with tarfile.open(fileobj=io.BytesIO(raw),mode='r:') as ar:
        exact={'/'+m.name.removeprefix('./'):ar.extractfile(m).read() for m in ar if m.isreg()}
    if len(exact)!=459:raise ValueError('Wrong fixture scope.')
    if preview:
        old=exact[ORIGINAL].split(b'<script>',1)[1].split(b'</script>',1)[0]
        chosen=preview.read_bytes()
        if chosen.split(b'<script>',1)[1].split(b'</script>',1)[0]!=old:
            raise ValueError('Review preview changed the established model.')
        exact[ORIGINAL]=chosen
    return exact
def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('run14_owner_zip',type=Path);p.add_argument('--pv-preview',type=Path);p.add_argument('--port',type=int,default=0)
    a=p.parse_args()
    exact=load(a.run14_owner_zip,a.pv_preview)
    class Review(BaseHTTPRequestHandler):
        def log_message(self,*args): pass
        def do_GET(self):
            target=unquote(urlsplit(self.path).path)
            if target=='/':self.send_response(302);self.send_header('Location',PREFIX+'index.html');self.end_headers();return
            if target.startswith(PREFIX):
                part=target.removeprefix(PREFIX)
                name='index.template' if part=='index.html' else part
                data=(HERE/name).read_bytes() if name in SCRIPTS else None
            else:
                data=exact.get(target+'index.html' if target.endswith('/') else target)
            if data is None:self.send_error(404);return
            self.send_response(200)
            self.send_header('Content-Type',mimetypes.guess_type(target)[0] or 'application/octet-stream')
            self.send_header('Content-Length',len(data))
            self.send_header('Cache-Control','no-store')
            self.send_header('Referrer-Policy','no-referrer')
            self.send_header('Content-Security-Policy',"default-src 'none'; img-src 'self' data:; font-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; connect-src 'self'; frame-src 'none'; form-action 'none'; object-src 'none'; base-uri 'none'")
            self.end_headers()
            self.wfile.write(data)
    with ThreadingHTTPServer(('127.0.0.1',a.port),Review) as server:
        print(f'http://127.0.0.1:{server.server_port}{PREFIX}index.html',flush=True)
        server.serve_forever()
if __name__=='__main__':main()
