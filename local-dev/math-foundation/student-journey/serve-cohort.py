"""Run the excluded, read-only portal preview on loopback. No real accounts or write routes."""
import argparse
from hashlib import sha256
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import io
import json
import mimetypes
from pathlib import Path
import tarfile
from urllib.parse import unquote, urlsplit, urljoin
import webbrowser
from zipfile import ZipFile

HERE=Path(__file__).resolve().parent
PREFIX='/local-dev/math-foundation/student-journey/'
SCRIPTS={'index.template','journey.css','catalogue-fixture.js','catalogue-bridge.js','portal-cohort.js',
         'v1-mobile-nav.js','v1-lab-catalogue.js','v1-challenges.js','journey-ui.js','learning-rules.js','transfer-session.js','revision-plan.js'}
EXPECTED='0897c414e38fc6c9c1a048c603ec4a99b4c3550c9af68b7107e6389c78894693'
LOGO='/assets/branding/physics-with-sir-najam-logo.png'
ORIGINAL='/portal/unit-08-lab-pv-paths.html'
def load(packet, preview=None):
    if packet.suffix=='.tar':raw=packet.read_bytes()
    else:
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
def catalogue_script(exact):
    catalogue=json.loads(exact['/portal/learning-catalog.json'])
    grade,= [g for g in catalogue['grades'] if g['grade']==11]
    entries={r['id']:r for r in catalogue['resources']}
    records,_=json.JSONDecoder().raw_decode(
        exact['/numerical-laboratory/interface/approved-activities.js'].decode().split(' = ',1)[1])
    units={}
    def known_url(base,raw):
        u=urlsplit(urljoin(base,raw))
        if u.scheme or u.netloc or not u.path.startswith(('/portal/','/numerical-laboratory/')):
            raise ValueError('Unexpected laboratory destination.')
        lookup=u.path+'index.html' if u.path.endswith('/') else u.path
        if lookup not in exact:
            raise ValueError('Catalogue destination absent from Run14.')
        return u.geturl()
    for u in grade['units']:
        n=u['unit']
        if (key:=f'numerical-lab-unit{n}') not in u['resourceIds']:
            continue
        r=entries[key]
        if r['public'] is not True or r['external'] is not False:
            raise ValueError('Unexpected laboratory visibility.')
        units[f'Unit {n}']={'n':n,'title':u['title'],'href':known_url('/portal/',r['href']),'items':[]}
    if len(records)!=112 or len({r['id'] for r in records})!=112 or len(units)!=10:
        raise ValueError('Unexpected catalogue scope for Run14.')
    for r in records:
        units[r['unit']]['items'].append({
            'id':r['id'],'title':r['title'],'topic':r['topic'],
            'href':known_url('/',r.get('route') or f'numerical-laboratory/interface/#{r["id"]}'),
            'supplementary': 'supplement' in str(r['source'].get('alignment','') or r['source'].get('assessment','')).lower() or 'supplement' in str(r.get('practiceScope','')).lower()
        })
    return ('globalThis.PsnV1LabIndex='+json.dumps(list(units.values()),ensure_ascii=True)+';\n').encode()
def mount_later_review(exact, root):
    adapter=HERE.parent/'workbench-next/later-lab-shell'
    routes=json.loads((adapter/'routes.json').read_text())
    allowed={'unit-09-lab-air-column.html',
             'unit-10-lab-force.html',
             'unit-07-lab-pedestal.html',
             'unit-07-lab-pr01.html',
             'unit-07-lab-pr02.html',
             'unit-07-lab-axial-stress.html',
             'unit-07-lab-simple-shear.html',
             'unit-08-lab-gas-energy.html',
             'unit-08-lab-thermal-cycles.html',
             'unit-09-lab-radial-doppler.html',
             'unit-09-lab-string-and-timing.html',
             'unit-09-lab-wave-receiver.html',
             'unit-10-lab-voltage.html',
             'unit-10-lab-radial.html',
             'unit-10-lab-uniform.html'}
    if set(routes)!=allowed: raise ValueError('Private preview route allowlist was not reviewed.')
    include=b'<link rel="stylesheet" href="psn-private-later-shell.css"><script src="psn-private-later-shell.js" defer></script>'
    verified={}
    for file,entry in routes.items():
        route='/portal/'+file
        raw=exact[route]
        if sha256(raw).hexdigest()!=entry['pageSHA256']: raise ValueError('Private overlay original did not match its pin.')
        implicit=entry.get('implicitHead') is True
        marker=b'<main>' if entry.get('implicitMain') is True else b'</style>' if implicit else b'</head>'
        if raw.count(marker)!=1: raise ValueError('Unexpected private overlay markup anchor.')
        at=raw.index(marker)+(len(marker) if implicit else 0)
        expected=raw[:at]+include+raw[at:]
        if (root/'portal'/file).read_bytes()!=expected: raise ValueError('Private overlay changed more than the reviewed includes.')
        verified[route]=expected
    verified['/portal/psn-private-later-shell.css']=(adapter/'shell.css').read_bytes()
    verified['/portal/psn-private-later-shell.js']=('globalThis.PsnPrivateLaterLab='+json.dumps(routes,ensure_ascii=False)+';\n'+(adapter/'shell.js').read_text()).encode()
    for name in ('psn-private-later-shell.css','psn-private-later-shell.js'):
        if (root/'portal'/name).read_bytes()!=verified['/portal/'+name]: raise ValueError('Private overlay tool bytes did not match reviewed source.')
    exact.update(verified)

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('run14_owner_zip',type=Path);p.add_argument('--pv-preview',type=Path);p.add_argument('--mounted-review',type=Path);p.add_argument('--port',type=int,default=0);p.add_argument('--open',action='store_true')
    a=p.parse_args()
    exact=load(a.run14_owner_zip,a.pv_preview)
    catalogue=catalogue_script(exact)
    if a.mounted_review: mount_later_review(exact,a.mounted_review)
    u6=HERE.parent/'workbench-next/unit6-pr03'
    worksheet=HERE.parent/'workbench-next/a4-print'
    late_a4={'/portal/unit-08-lab-gas-energy.html','/portal/unit-08-lab-thermal-cycles.html'}
    worksheet_tags=(b'<link rel="stylesheet" href="/_psn-v1-a4.css">'
                    b'<script src="/_psn-v1-a4.js" defer></script>')
    late_tags=(b'<script src="/shared/sitewide-science-print-v112.js?v=112" defer></script>'
               +worksheet_tags)
    class Review(BaseHTTPRequestHandler):
        def log_message(self,*args): pass
        def do_GET(self):
            parsed=urlsplit(self.path)
            target=unquote(parsed.path)
            if target=='/':self.send_response(302);self.send_header('Location',PREFIX+'index.html');self.end_headers();return
            if target=='/_psn-v1-a4.css':
                data=(worksheet/'worksheet.css').read_bytes()
            elif target=='/_psn-v1-a4.js':
                data=(worksheet/'worksheet.js').read_bytes()
            elif target=='/_psn-v1-unit6.js':
                data=b'document.documentElement.dataset.psnPrivateEnrolledGrade="11";\n'+(u6/'placement.js').read_bytes()
            elif target=='/_psn-v1-unit6.css':
                data=(u6/'placement.css').read_bytes()
            elif target==PREFIX+'v1-lab-index-data.js':
                data=catalogue
            elif target.startswith(PREFIX):
                part=target.removeprefix(PREFIX)
                name='index.template' if part=='index.html' else part
                data=(HERE/name).read_bytes() if name in SCRIPTS else None
            else:
                data=exact.get(target+'index.html' if target.endswith('/') else target)
                if data is not None and target=='/numerical-laboratory/interface/' and parsed.query=='v1fixture=unit6':
                    # Public Run14 exercise, mounted as presentation-only inside a local synthetic reviewer.
                    data=data.replace(b'</head>',b'<link rel="stylesheet" href="/_psn-v1-unit6.css"><script src="/_psn-v1-unit6.js" defer></script></head>',1)
                if data is not None and a.mounted_review:
                    if target=='/numerical-laboratory/interface/':
                        data=data.replace(b'</head>',worksheet_tags+b'</head>',1)
                    elif target in late_a4:
                        anchor=b'</head>' if b'</head>' in data else b'<main>'
                        data=data.replace(anchor,late_tags+anchor,1)
            if data is None:self.send_error(404);return
            self.send_response(200)
            self.send_header('Content-Type',mimetypes.guess_type(target+'index.html' if target.endswith('/') else target)[0] or 'application/octet-stream')
            self.send_header('Content-Length',len(data))
            self.send_header('Cache-Control','no-store')
            self.send_header('Referrer-Policy','no-referrer')
            self.send_header('Content-Security-Policy',"default-src 'none'; img-src 'self' data:; font-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; connect-src 'self'; frame-src 'none'; form-action 'none'; object-src 'none'; base-uri 'none'")
            self.end_headers()
            self.wfile.write(data)
    with ThreadingHTTPServer(('127.0.0.1',a.port),Review) as server:
        url=f'http://127.0.0.1:{server.server_port}{PREFIX}index.html'
        print(url,flush=True)
        if a.open:webbrowser.open(url,new=2)
        server.serve_forever()
if __name__=='__main__':main()
