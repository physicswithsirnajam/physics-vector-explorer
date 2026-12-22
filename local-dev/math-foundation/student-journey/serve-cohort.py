"""Run the excluded, read-only portal preview on loopback. No real accounts or write routes."""
import argparse
from hashlib import sha256
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import io
import json
import mimetypes
import re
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
        if u.scheme or u.netloc or not (u.path.startswith(('/portal/','/numerical-laboratory/')) or u.path in ('/build-your-physics-test.html','/assessment-blueprint/','/student-guide.html')):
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
        desk=known_url('/portal/',u['landingHref'])
        lab=known_url('/portal/',r['href'])
        resources=[{'label':'Learning Desk','href':desk},{'label':'Numerical Laboratory','href':lab}]
        seen={desk,lab}
        if u.get('simulationCount',0)>0 and u.get('simulationHref'):
            sim=known_url('/portal/',u['simulationHref'])
            resources.append({'label':'Unit simulations','href':sim})
            seen.add(sim)
        if max(u.get('questionBankCount') or 0,u.get('partialTestBuilderMcqCount') or 0)>0:
            practice=known_url('/portal/',u.get('practiceHref') or u.get('partialTestBuilderHref') or f'../build-your-physics-test.html?unit={n}')
            resources.append({'label':'Provisional MCQ practice (ungraded)','href':practice})
            seen.add(practice)
        for rid in u['resourceIds']:
            item=entries.get(rid,{})
            if (item.get('public') is not True or item.get('external') is not False
                or not rid.startswith(f'unit{n}-')
                or any(part in rid for part in ('audit','worked-key','teacher','-key'))):
                continue
            try:
                href=known_url('/portal/',item['href'])
            except ValueError:
                continue  # Catalogue metadata alone does not prove availability in this preview.
            if href not in seen:
                seen.add(href)
                resources.append({'label':item['title'],'href':href})
        extra=[(u.get('learningPreviewHref'),'Ungraded study preview')]
        if u.get('directYouTubeCount',0) or u.get('legacyVideoPageCount',0):
            extra.append((u.get('originalReferenceHref'),'Source references and concept videos'))
        extra.extend((item.get('href'),item['title']) for item in u.get('additionalLearningPreviews',[])
                     if item.get('access')=='public-unscored-study-teacher-review')
        extra.extend((item.get('href'),item['title']) for item in u.get('previewResources',[])
                     if item.get('access')=='public-link' and item.get('external') is not True
                     and item.get('public') is not False)
        if n==8:
            extra.append(('./exam-quick-access.html#unit8-unscored-study-preview','Four independent ungraded self-check sets'))
        for raw,label in extra:
            if not raw: continue
            try: href=known_url('/portal/',raw)
            except ValueError: continue
            if href not in seen:
                seen.add(href)
                resources.append({'label':label,'href':href})
        units[f'Unit {n}']={'n':n,'title':u['title'],'href':lab,'resources':resources,'items':[]}
    if len(records)!=112 or len({r['id'] for r in records})!=112 or len(units)!=10:
        raise ValueError('Unexpected catalogue scope for Run14.')
    for r in records:
        units[r['unit']]['items'].append({
            'id':r['id'],'title':r['title'],'topic':r['topic'],
            'href':known_url('/',r.get('route') or f'numerical-laboratory/interface/#{r["id"]}'),
            'supplementary': 'supplement' in str(r['source'].get('alignment','') or r['source'].get('assessment','')).lower() or 'supplement' in str(r.get('practiceScope','')).lower()
        })
    planned=[u['unit'] for u in grade['units'] if f"Unit {u['unit']}" not in units]
    overview=[{'label':label,'href':known_url('/',raw)} for label,raw in (
        ('Exam Quick Access','/portal/exam-quick-access.html'),
        ('FBISE assessment blueprint','/assessment-blueprint/'),
        ('Textbook resource finder','/portal/textbook-resource-finder.html'),
        ('Current portal Student Guide','/student-guide.html'),
    ) if raw in exact or (raw.endswith('/') and raw+'index.html' in exact)]
    return ('globalThis.PsnV1LabIndex='+json.dumps(list(units.values()),ensure_ascii=True)+';\n'
            +'globalThis.PsnV1PlannedUnits='+json.dumps(planned)+';\n'
            +'globalThis.PsnV1NavOverview='+json.dumps(overview,ensure_ascii=True)+';\n').encode()
def later_review_files(exact, *, names=None):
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
        if names is not None and file not in names: continue
        route='/portal/'+file
        raw=exact[route]
        if sha256(raw).hexdigest()!=entry['pageSHA256']: raise ValueError('Private overlay original did not match its pin.')
        implicit=entry.get('implicitHead') is True
        marker=b'<main>' if entry.get('implicitMain') is True else b'</style>' if implicit else b'</head>'
        if raw.count(marker)!=1: raise ValueError('Unexpected private overlay markup anchor.')
        at=raw.index(marker)+(len(marker) if implicit else 0)
        expected=raw[:at]+include+raw[at:]
        verified[route]=expected
    verified['/portal/psn-private-later-shell.css']=(adapter/'shell.css').read_bytes()
    verified['/portal/psn-private-later-shell.js']=('globalThis.PsnPrivateLaterLab='+json.dumps(routes,ensure_ascii=False)+';\n'+(adapter/'shell.js').read_text()).encode()
    return verified

def mount_later_review(exact, root, *, omit_routes=()):
    verified=later_review_files(exact)
    for route,payload in verified.items():
        if (root/route.lstrip('/')).read_bytes()!=payload:
            raise ValueError('Private overlay does not match the source-pinned presentation: '+route)
    exact.update({route:payload for route,payload in verified.items() if route not in omit_routes})

UNIT7_CLASSIC_NAMES=frozenset(f'unit-07-lab-{n}.html' for n in ('pedestal','pr01','pr02','axial-stress','simple-shear'))
UNIT7_CLASSIC_ROUTES=frozenset('/portal/'+n for n in UNIT7_CLASSIC_NAMES)

def mount_unit7_classic(exact):
    """Compose the reviewed Unit 7 presentation without an external overlay ZIP."""
    folder=HERE.parent/'workbench-next/unit7-classic'
    changes=later_review_files(exact,names=UNIT7_CLASSIC_NAMES)
    for route in changes.keys()-UNIT7_CLASSIC_ROUTES:
        if route in exact and exact[route]!=changes[route]:
            raise ValueError('Existing Unit 7 generic presentation asset does not match.')
    tags=(b'<link rel="stylesheet" href="/_psn-v1-unit7-classic.css">'
          b'<script src="/shared/sitewide-science-print-v112.js?v=112" defer></script>'
          b'<script src="/_psn-v1-unit7-classic.js" defer></script>')
    for route in UNIT7_CLASSIC_ROUTES:
        raw=changes[route]
        pedestal=route.endswith('pedestal.html')
        anchor=b'const z=LabUnit7Pedestal.solve(raw);' if pedestal else b'const o=PSNUnit7Review.solve(c,values);'
        payload=b'{id:"pedestal",values:raw,rows:[],reaction:z.reaction}' if pedestal else b'{id:c.id,values,rows:o.rows}'
        presentation=b'<h1>' if pedestal else b'<p class="unit-context">'
        if raw.count(anchor)!=1 or raw.count(presentation)!=1:
            raise ValueError('Unexpected Unit 7 classic render boundary: '+route)
        changes[route]=raw.replace(anchor,anchor+b'document.documentElement.dataset.psnU7Worked=JSON.stringify('+payload+b');',1).replace(presentation,tags+presentation,1)
    for name,pin in {
        'classic.css':'b688a4aaa8e1a6bfd543cc787b7b1389d2e9715959a9bede7356aff5e4f69dfa',
        'classic.js':'84d9cdc269b9e00b7d684d80547a52cb14a06c76a0777eca73432a147774bd39',
    }.items():
        route='/_psn-v1-unit7-'+name
        data=(folder/name).read_bytes()
        if route in exact or sha256(data).hexdigest()!=pin:
            raise ValueError('Unit 7 classic presentation asset mismatch: '+name)
        changes[route]=data
    exact.update(changes)

def mount_context_navigation(exact, source):
    # The signed Run 14 predecessor is checked before the local candidate is
    # applied. Preserve each composed page's existing discoveries and content.
    topics=tuple(f'unit-06-topic-6{i}-study-v95b{i}.html' for i in range(1,8))
    changes={}
    early_desks=tuple(f'unit-0{i}.html' for i in range(1,6))
    later_desks=('unit-07-learning-desk-v320.html','unit-08-learning-desk-v320.html','unit-09-learning-desk-v387.html')
    for file in ('simulations.html','unit-06-learning-desk-v95a.html','textbook-resource-finder.html',
                 'slo-study-finder.html','descriptive-answer-finder.html','exam-quick-access.html',*early_desks,*topics,*later_desks):
        url='/portal/'+file
        original=exact[url]
        waves=file==later_desks[-1]
        old=b'navigation.js?v=387" defer' if waves else b'navigation.js?v=68" defer'
        if original.count(old)!=1:
            raise ValueError('Context navigation version anchor mismatch: '+url)
        css_markers=(b'navigation.css"',) if waves else (b'navigation.css?v=58"',b'navigation.css?v=69"')
        old_css=[x for x in css_markers if x in original]
        if len(old_css)!=1 or original.count(old_css[0])!=1:
            raise ValueError('Context stylesheet anchor mismatch: '+url)
        changes[url]=original.replace(old,b'navigation.js?v=71" data-psn-study-navigation defer',1).replace(
            old_css[0],b'navigation.css?v=20261220-workspace"',1)
    for file,pin in {
        'unit-10-learning-desk.html':'ed593cc64b302c58f699d4acbd185ddc36918935b2aefac1871b158371f781ee',
        'unit-10-numerical-laboratory.html':'b5a285a1e1e38fbf7b4531f6f1580c95ec0a634c34c45c1f8b06bded24c47cc7',
    }.items():
        route='/portal/'+file
        original=exact[route]
        if sha256(original).hexdigest()!=pin or original.count(b'</head>')!=1:
            raise ValueError('Unit 10 contextual navigation predecessor mismatch.')
        tags=(b'<link rel="stylesheet" href="../shared/navigation.css?v=20261220-workspace">'
              b'<script src="../shared/navigation.js?v=71" data-psn-study-navigation defer></script>')
        changes[route]=original.replace(b'</head>',tags+b'</head>',1)
    # Only these two shared assets are eligible for this optional preview.
    for asset in ('navigation.js','navigation.css'):
        changes['/shared/'+asset]=(source/'shared'/asset).read_bytes()
    exact.update(changes)

def mount_unit6_linked_worksheets(exact):
    # Allow only the previously approved public bytes as input. This is an
    # opt-in loopback review composition, not a deployment or an access grant.
    route='/portal/unit-06-numerical-laboratory.html'
    model='/numerical-laboratory/interface/unit6-models.js'
    if sha256(exact[route]).hexdigest()!='838b761b5ded1cc3228822b96d2445677bed19d6cb30f0ab149a2da5c4521e0a':
        raise ValueError('Unit 6 linked worksheet page differs from the signed predecessor.')
    if sha256(exact[model]).hexdigest()!='f4571570cf5d408457a5eeee6c170cbe7059fc44b01992ca4ddb691ac4c9e1ac':
        raise ValueError('Unit 6 worksheet runtime differs from the signed predecessor.')
    folder=HERE.parent/'workbench-next/unit6-linked-methods'
    runtime=(folder/'unit6-models.variants.js').read_bytes()
    if sha256(runtime).hexdigest()!='c8df4298639b09fb59badf9396460b56fd21c737e9ad3706db498589546fe3c6':
        raise ValueError('Unit 6 candidate worksheet runtime was not reviewed.')
    include='/private-review/unit6-linked-methods/'
    reviewed_assets={
        'variant-layout.css':'5cfe2f0e8ffa2000fb81a73178a019fe90d52fa3e91419098eca900a01828be5',
        'variant-layout.js':'73dd49675efa7c9a0c4fcf0f0276f50e6d70e66062a71f091a07c53074dce589',
    }
    assets={include+f:(folder/f).read_bytes() for f in reviewed_assets}
    if any(sha256(assets[include+f]).hexdigest()!=pin for f,pin in reviewed_assets.items()):
        raise ValueError('Unit 6 worksheet presentation asset was not reviewed.')
    page=exact[route]
    if any(key in exact for key in assets) or page.count(b'</head>')!=1 or page.count(b'</main></body></html>')!=1:
        raise ValueError('Ambiguous linked worksheet overlay.')
    link=b'<link rel="stylesheet" href="../private-review/unit6-linked-methods/variant-layout.css">'
    script=b'<script src="../private-review/unit6-linked-methods/variant-layout.js" defer></script>'
    exact[route]=page.replace(b'</head>',link+b'</head>',1).replace(b'</main></body></html>',script+b'</main></body></html>',1)
    exact[model]=runtime
    exact.update(assets)

def mount_unit45_worksheets(exact):
    """One composed private canonical workbench for the reviewed Unit 2–5 cohorts."""
    interface='/numerical-laboratory/interface/index.html'
    predecessors={
        '/numerical-laboratory/vectors.js':'e6ca2eb05004fad95902b388b34aae47bd65e6937409013815bac3513413b133',
        interface:'e984d6ca90fbe61d4fded9998c94c21a88c673ef1fb82f440f2a5fd8b4dae136',
        '/numerical-laboratory/interface/approved-activities.js':'66c81d111e9bb8041c268d555e4f7445f0e381a25104b27a6607ad01af4cffc1',
        '/numerical-laboratory/rotation-practice.js':'d6ebfe92d2a4033a5f263506262aacc840e5afe45a47ef68b2ea0336d4edaaf8',
        '/numerical-laboratory/motion-formulas.js':'1f6379d416a4f8a100b0ed8cd69d77330f5824624088d3a71893df74f1998733',
        '/numerical-laboratory/motion-review.js':'70a6eb24eb0bec3b593570606bb0b0af15a3b6717e57049db38c97196124dd92',
    }
    if any(sha256(exact[route]).hexdigest()!=pin for route,pin in predecessors.items()):
        raise ValueError('Unit 2–5 composition requires the signed, unchanged predecessor.')
    folder=HERE.parent/'workbench-next/approved-cohorts'
    selection={
        '/numerical-laboratory/vectors.js':('unit2-vectors.js', '9e36ca6ccde9dea968cb205d7c081d29a3b98e17093410c94528ae6923fb2dc4'),
        '/numerical-laboratory/rotation-practice.js':('unit4-rotation-practice.js','6e004ca41933e9b57c2e47bcac6791f96a54fc3b239e37488a34e69ab2a19c90'),
        '/numerical-laboratory/motion-formulas.js':('unit5-motion-formulas.js','99a30338a7957f196bd05a4351637ad0d3f8a6834b028e2e87ac2b845ca35afe'),
        '/numerical-laboratory/motion-review.js':('unit5-motion-review.js','6cc495530726f4cd1b91f415e4c411bea66619092b626888660082219f18b063'),
    }
    layout={
        'unit2-layout.js':'661e1f313856bce5acb8289c3039bc161026aed1870f5985ac3c4dab0b3c1883',
        'unit2-layout.css':'81c571b49be6ac61efe69fe4f8ab4fa287f3f7a9088134de2efb907e0ad3bb70',
        'unit4-layout.css':'00dc8358d5327eeb05695c57fe4403db502c0d40324fff2cf1adb3f709a78411',
        'unit4-layout.js':'1c05ddc6733e91530c8c5ed7e2194c3a95805156189a105ba094062201a8e4b4',
        'unit5-layout.css':'724abe28023e86fb1bbe41bb25c71f6831d0b0ae4196bd3a8a4abbc8d2d88350',
        'unit5-layout.js':'0c8460509be47aa25e0f847e94a49830e3bdafef0a8e692ce83a5b700b16306c',
    }
    stamp='/private-review/approved-cohorts/'
    if any(stamp+name in exact for name in layout):
        raise ValueError('Private worksheet asset collision.')
    selection.update({stamp+name:(name,pin) for name,pin in layout.items()})
    payloads={route:(folder/name).read_bytes() for route,(name,_) in selection.items()}
    if any(sha256(payloads[route]).hexdigest()!=pin for route,(_,pin) in selection.items()):
        raise ValueError('Unit 2–5 worksheet overlay differs from reviewed bytes.')
    page=exact[interface]
    marker=b'<html lang="en">'
    if page.count(marker)!=1 or page.count(b'</head>')!=1:
        raise ValueError('Unexpected canonical workbench document.')
    tags=[b'<link rel="stylesheet" href="/_psn-v1-a4.css">',b'<script src="/_psn-v1-a4.js" defer></script>']
    for name in layout:
        route=stamp+name
        tags.append((f'<link rel="stylesheet" href="{route}">' if name.endswith('.css')
                     else f'<script src="{route}" defer></script>').encode())
    payloads[interface]=page.replace(marker,b'<html lang="en" data-psn-private-enrolled-grade="11">',1).replace(b'</head>',b''.join(tags)+b'</head>',1)
    exact.update(payloads)

UNIT9_WAVE_ROUTES={
    '/portal/unit-09-lab-string-and-timing.html':(
        'd6f5a967a61eed30fbe5c81b426e53a90a0649fcf591b70df8dfabfb6651bea4',
        '5140c89ab17098912fd91698d79ca6874579cc6631a61bef9760eff2aae60675'),
    '/portal/unit-09-lab-wave-receiver.html':(
        '4ce49ab1877d73173997f66b681ec3c4a3a3b90a1698b3ca449d5b9895e7fc69',
        'd3f62a9c9f4f5ae3b54b316450a31bc2645a1e585efcc05ae3c71b4fd2393ed1'),
    '/portal/unit-09-lab-radial-doppler.html':(
        'f0a2bb0a353c3054f02b74880c548b1615b0a1c77d83acf9ff35e97203971342',
        '31e436844368a4670b9c64c701d17d50cf1f190b210b5fb26fd761c3a878bc19'),
}

def mount_unit9_final(exact):
    """Reviewed Unit 9 paths and motion-free variants; signed solvers unchanged."""
    folder=HERE.parent/'workbench-next/unit9-final'
    pins=json.loads((folder/'PINS.json').read_text())
    expected={'/portal/unit-09-lab-air-column.html','/portal/unit-09-lab-beats-and-analyzer.html'}
    if set(pins['sources'])!=expected or set(pins['assets'])!={'/_u9-final/final.css','/_u9-final/final.js'}:
        raise ValueError('Unexpected Unit 9 final scope.')
    if any(sha256(exact[route]).hexdigest()!=pin for route,pin in pins['unchanged'].items()):
        raise ValueError('Unit 9 immutable workbench source mismatch.')
    change={}
    for route,pin in pins['sources'].items():
        raw=exact[route]
        replacement=(folder/(Path(route).stem+'.template')).read_bytes()
        if sha256(raw).hexdigest()!=pin['before'] or sha256(replacement).hexdigest()!=pin['after']:
            raise ValueError('Unit 9 final route pin mismatch: '+route)
        if route.endswith('air-column.html') and raw.split(b'<script>',1)[1].split(b'</script>',1)[0]!=replacement.split(b'<script>',1)[1].split(b'</script>',1)[0]:
            raise ValueError('Unit 9 air column signed inline engine changed.')
        change[route]=replacement
    for route,pin in pins['assets'].items():
        asset=(folder/Path(route).name).read_bytes()
        if route in exact or sha256(asset).hexdigest()!=pin:
            raise ValueError('Unexpected Unit 9 final presentation asset: '+route)
        change[route]=asset
    exact.update(change)

def mount_unit9_waves(exact):
    """Use the audited review-only Waves routes, never the production origin."""
    folder=HERE.parent/'workbench-next/unit9-waves'
    changes={}
    for route,(before,after) in UNIT9_WAVE_ROUTES.items():
        data=(folder/Path(route).name).read_bytes()
        if sha256(exact[route]).hexdigest()!=before or sha256(data).hexdigest()!=after:
            raise ValueError('Unit 9 Waves source or reviewed candidate fingerprint mismatch.')
        changes[route]=data
    assets={
        'v1.css':'92363348b529c3a70dbd1001ccd92ea8da31f942f20181c90d355d96a5342219',
        'v1.js':'08c10add41765935dfb8ac979d5f4567e09fe0bb2942a8e816ff1a2dd7b64085',
    }
    for name,pin in assets.items():
        route='/_u9/'+name
        data=(folder/name).read_bytes()
        if route in exact or sha256(data).hexdigest()!=pin:
            raise ValueError('Unit 9 Waves reviewed presentation asset mismatch.')
        changes[route]=data
    exact.update(changes)

def mount_unit10_voltage(exact):
    """Only the exact reviewed Charge Survey presentation and signed models."""
    folder=HERE.parent/'workbench-next/unit10-voltage'
    pins=json.loads((folder/'pins.json').read_text(encoding='utf-8'))
    for name,digest in pins['unchangedModels'].items():
        if sha256(exact['/portal/'+name]).hexdigest()!=digest:
            raise ValueError('Unit 10 signed engine fingerprint mismatch: '+name)
    changes={}
    for name,pin in pins['sources'].items():
        route='/portal/'+name
        data=(folder/('voltage.template' if name.endswith('.html') else name)).read_bytes()
        if sha256(exact[route]).hexdigest()!=pin['before'] or sha256(data).hexdigest()!=pin['after']:
            raise ValueError('Unit 10 Charge Survey source or reviewed candidate mismatch: '+name)
        changes[route]=data
    for name,pin in {
        'voltage-v1.css':'0b23ba4d647a487b2904e032f6fdfe416322aa66a50593dca83ba0d66d3fcdf2',
        'voltage-v1.js':'3dc581c04a80f5580198e0e3c8415c1722eb5a6844c1306c4b875b6eae377ab3',
    }.items():
        route='/_u10/'+name
        data=(folder/name).read_bytes()
        if route in exact or sha256(data).hexdigest()!=pin:
            raise ValueError('Unit 10 reviewed presentation asset mismatch: '+name)
        changes[route]=data
    exact.update(changes)

UNIT10_FORCE_UNIFORM_ROUTES={'/portal/unit-10-lab-force.html','/portal/unit-10-lab-uniform.html'}

def mount_unit10_forces(exact, *, with_voltage=False):
    folder=HERE.parent/'workbench-next/unit10-force-uniform'
    pins=json.loads((folder/'pins.json').read_text(encoding='utf-8'))
    for name,digest in pins['unchangedModels'].items():
        if sha256(exact['/portal/'+name]).hexdigest()!=digest:
            raise ValueError('Unit 10 signed engine fingerprint mismatch: '+name)
    changes={}
    for name,pin in pins['sources'].items():
        route='/portal/'+name
        template=name.removeprefix('unit-10-lab-').removesuffix('.html')+'.template'
        data=(folder/(template if name.endswith('.html') else name)).read_bytes()
        if sha256(data).hexdigest()!=pin['after']:
            raise ValueError('Unit 10 reviewed force/uniform presentation fingerprint mismatch: '+name)
        if name=='u10-lab-view.mjs' and with_voltage:
            current=exact[route]
            voltage_pin='4f8931b2168389223076e67572cd44b0adf436a7a1d736fa0c73fed7be437faa'
            force_scope=b"if(explore&&!['force','uniform'].includes(labId))"
            if sha256(current).hexdigest()!=voltage_pin or data.count(force_scope)!=1:
                raise ValueError('Unit 10 shared view does not match the two reviewed parents.')
            # Only the three presentation routes expose worked steps in Explore.
            data=data.replace(force_scope,b"if(explore&&!['force','uniform','voltage'].includes(labId))",1)
            if data.replace(b"['force','uniform','voltage']",b"['force','uniform']",1)!=(folder/name).read_bytes():
                raise ValueError('Unexpected change outside the reviewed shared view scope.')
        elif sha256(exact[route]).hexdigest()!=pin['before']:
            raise ValueError('Unit 10 force/uniform predecessor mismatch: '+name)
        changes[route]=data
    for name,pin in {'staged.css':'fb8874af1f73f79b7acc0290b574e7de5f0a4c46f915bc48fb668a5306ef321a','staged.js':'61d5ccfeffbc2a7123e875319ae703c348f7cb232328282eb9d38cfc27f90060'}.items():
        route='/_u10/'+name
        asset=(folder/name).read_bytes()
        if route in exact or sha256(asset).hexdigest()!=pin:
            raise ValueError('Unit 10 force/uniform stylesheet or script mismatch: '+name)
        changes[route]=asset
    exact.update(changes)

def mount_retained_technical_cohorts(exact):
    """Bring reviewed Unit 1, 6, 7 and 8 views onto the one canonical fixture."""
    wb=HERE.parent/'workbench-next'
    native={
        '/portal/unit-07-lab-stress-energy.html':'d6856058df1172f083bbd0eb622bf2a22caaee7a38dd26d050714c517460c150',
        '/portal/unit-07-lab-two-wires.html':'230ac99b81c8795890bd33fd55f45187d84186f491fdae3d70619c0603292679',
    }
    manifest={
        '/_psn-v1-unit7-native.css':('unit7-native-layout/layout.css','f9f3a42a769cb77786e5a967c0fcb162897c87da6afa1f51ec58d9f98f97d790'),
        '/_psn-v1-unit7-native.js':('unit7-native-layout/layout.js','9f37354d5b97b3649e45e2b1279c6cabe5c66032f059f4c01464e8cecea0ec86'),
        '/_psn-v1-unit8-worked.css':('unit8-worked/worked.css','f31b026ff333b51152b5536789268b30af15dcaf202511fecebc11ff9242e517'),
        '/_psn-v1-unit8-worked.js':('unit8-worked/worked.js','d24393f73117f5b6f26e73afbd2b9a8bff82cee1e5da7abb19bd6e4236e29638'),
        '/_psn-v1-a4.css':('a4-print/worksheet.css','6c28a5433e411a353adb986ba9894372f8e726746a6db5451d2aa45db952486b'),
        '/_psn-v1-a4.js':('a4-print/worksheet.js','4e7228a658228af25c3520dfc13cc7f8b9ad68bc68b66e3614c06aef4a8e079b'),
    }
    changes={}
    def checked(name,pin):
        data=(wb/name).read_bytes()
        if sha256(data).hexdigest()!=pin:
            raise ValueError('Retained reviewed asset fingerprint mismatch: '+name)
        return data
    for route,(name,pin) in manifest.items():
        if route in exact:
            raise ValueError('Duplicate retained review asset: '+route)
        changes[route]=checked(name,pin)
    for route,pin in native.items():
        raw=exact[route]
        if sha256(raw).hexdigest()!=pin or raw.count(b'</head>')!=1:
            raise ValueError('Unit 7 native scope fingerprint mismatch: '+route)
        tags=b'<link rel="stylesheet" href="/_psn-v1-unit7-native.css"><script src="/_psn-v1-unit7-native.js" defer></script>'
        changes[route]=raw.replace(b'</head>',tags+b'</head>',1)
    thermo={'unit-08-lab-gas-energy.html','unit-08-lab-thermal-cycles.html'}
    classic=later_review_files(exact,names=thermo)
    for route,data in classic.items():
        if route.endswith(('psn-private-later-shell.js','psn-private-later-shell.css')):
            if route in exact and exact[route]!=data:
                raise ValueError('Shared review shell does not match: '+route)
            changes[route]=data
            continue
        gas=route.endswith('gas-energy.html')
        boundary=(b"$('results').innerHTML=c.outputs(s,r);$('relation').textContent=c.relation(s);" if gas
                  else b'renderSetup(a,r);renderGraph(a,r);worked(a,r);')
        payload=(b'JSON.stringify({mode:active,s,r})' if gas else b'JSON.stringify({mode:variant||mode,s:a,r})')
        anchor=b'</head>' if b'</head>' in data else b'<main>'
        if data.count(boundary)!=1 or data.count(anchor)!=1:
            raise ValueError('Unexpected Unit 8 reviewed output boundary: '+route)
        tags=(b'<script src="/shared/sitewide-science-print-v112.js?v=112" defer></script>'
              b'<link rel="stylesheet" href="/_psn-v1-a4.css">'
              b'<script src="/_psn-v1-a4.js" defer></script>'
              b'<link rel="stylesheet" href="/_psn-v1-unit8-worked.css">'
              b'<script src="/_psn-v1-unit8-worked.js" defer></script>')
        changes[route]=data.replace(boundary,boundary+b'document.documentElement.dataset.psnWorked='+payload+b';',1).replace(anchor,tags+anchor,1)
    pv=exact[ORIGINAL]
    if sha256(pv).hexdigest()!='5ddc5b2b854dbdd54e53081ace7cc44d3fa23e4f23edf301f969042f8c1ac47f' or pv.count(b'<main>')!=1 or pv.count(b'</script>')!=1:
        raise ValueError('P–V predecessor does not match.')
    style=checked('unit8-pv/cohort.css','31f1c5ce42105e42cc3b8d434238b2015d6df324dc07b98c11fcea70f06befdb')
    js=checked('unit8-pv/cohort.js','1f11f90563b3897d04ea5586b642168699699051059418113601031b7e9cc265')
    pv=pv.replace(b'<main>',b'<style>'+style+b'</style><main>',1).replace(b'</script>',b'</script><script>'+js+b'</script>',1)
    if sha256(pv).hexdigest()!='9dfa4fc0d3420031180c4cff5413a22f25f23bb3defc3f7e3534d4ddaaee60cc':
        raise ValueError('Expected the exact historically reviewed P–V presentation.')
    changes[ORIGINAL]=pv
    exact.update(changes)

def mount_unit10_radial(exact):
    """Apply the distinct radial review on the known combined Unit 10 view."""
    folder=HERE.parent/'workbench-next/unit10-radial'
    pins={
        '/portal/unit-10-lab-radial.html':('radial.template','48ed782018c73758272a75f14ef2d292db382686ad64099745f0e6efedaa464d','3a14dde4fc6a0dd7eba09447737868962ab4e03264294e5251b83891d668ffb8'),
        '/portal/u10-lab-view.mjs':('u10-lab-view.mjs','200a420395ebfa450937b0ce3efa9892df642d19a52a719100954deb622a53d2','5eca2b5084101d8efcf787fa846d01298138f214c49c0681bddbe48f18fca703'),
        '/portal/u10-worked-voltage.mjs':('u10-worked-voltage.mjs','1724d735e88d876e11a1dce0d80d05ae260bc659016a11098fa79546bd25692d','c10ff12de743338fd2e747a7dc6f67e1e24f7882108d1c5d9731b5fa700586f4'),
        '/_u10/radial-v1.css':('radial-v1.css',None,'0b23ba4d647a487b2904e032f6fdfe416322aa66a50593dca83ba0d66d3fcdf2'),
        '/_u10/radial-v1.js':('radial-v1.js',None,'fdb86f96cf9df781882a9eac8ba3710e2906408b04c3c5fb2be18bed42623d34'),
    }
    changes={}
    for route,(name,before,after) in pins.items():
        original=exact.get(route)
        candidate=(folder/name).read_bytes()
        prior=sha256(original).hexdigest() if original is not None else None
        if prior!=before or sha256(candidate).hexdigest()!=after:
            raise ValueError('Unit 10 radial exact presentation mismatch: '+route)
        changes[route]=candidate
    exact.update(changes)

def mount_unit3_collisions(exact):
    folder=HERE.parent/'workbench-next/unit3-collisions'
    route='/numerical-laboratory/motion-review.js'
    interface='/numerical-laboratory/interface/index.html'
    prior=exact[route]
    if sha256(prior).hexdigest()!='6cc495530726f4cd1b91f415e4c411bea66619092b626888660082219f18b063':
        raise ValueError('Expected the previous independent motion cohort.')
    start=prior.index(b'  function collision(')
    end=prior.index(b'  function brake(',start)
    patch=(folder/'collision.js').read_bytes()
    joined=prior[:start]+patch+prior[end:]
    if sha256(joined).hexdigest()!='598650283599381e3a3a9e8442a9267e15c2f8eb62f6399754125b8112d10bb3':
        raise ValueError('Exact scoped collision edit does not match.')
    assets={'projector.css':'5b868b8f5de154f03e34bf5bc6f2aaf6301771e8cedbcb5b79e23e741e21a766',
            'projector.js':'c01cd344cc952d498bc6a54486a107c5a566c8a537bb2bf75feeffd9a07a1c6c'}
    prefix='/private-review/unit3-collisions/'
    changes={route:joined}
    for name,pin in assets.items():
        data=(folder/name).read_bytes()
        if prefix+name in exact or sha256(data).hexdigest()!=pin:
            raise ValueError('Collision presentation asset mismatch.')
        changes[prefix+name]=data
    page=exact[interface]
    if page.count(b'</head>')!=1 or b'/_psn-v1-a4.js' not in page:
        raise ValueError('Expected the approved private shared interface.')
    tags=(b'<link rel="stylesheet" href="/private-review/unit3-collisions/projector.css">'
          b'<script src="/private-review/unit3-collisions/projector.js" defer></script>')
    changes[interface]=page.replace(b'</head>',tags+b'</head>',1)
    exact.update(changes)

def mount_unit3_projectiles(exact):
    """Add five projectile records without a second projector owner."""
    folder=HERE.parent/'workbench-next/unit3-projectiles'
    key='/numerical-laboratory/motion-review.js'
    original=exact[key]
    prior='598650283599381e3a3a9e8442a9267e15c2f8eb62f6399754125b8112d10bb3'
    if sha256(original).hexdigest()!=prior:
        raise ValueError('Expected the exact earlier canonical motion cohort.')
    joined=original
    for beginning,ending,name in (
        (b'  function projectile(',b'  function collision(','equal.js'),
        (b'  function angleRow(',b'  function cliffRow(','angle.js'),
        (b'  function cliffRow(',b'  const additional','cliff.js'),
    ):
        first=joined.index(beginning)
        last=joined.index(ending,first)
        patch=(folder/name).read_bytes()
        # Keep the original inter-function separator without a blank EOF in the fragment.
        joined=joined[:first]+patch+(b'\n' if name in {'angle.js','cliff.js'} else b'')+joined[last:]
    if sha256(joined).hexdigest()!='1dce93ee8a9767275c46d44a89fb85f257f4f05c29acd0130fbe72de2df6571a':
        raise ValueError('Projectile presentation does not match the exact composition.')
    script='/private-review/unit3-collisions/projector.js'
    data=exact[script]
    marker=b"['04','05','11']"
    if sha256(data).hexdigest()!='c01cd344cc952d498bc6a54486a107c5a566c8a537bb2bf75feeffd9a07a1c6c' or data.count(marker)!=1:
        raise ValueError('Canonical projector owner no longer matches.')
    exact.update({key:joined,script:data.replace(marker,b"['03','04','05','07','09','10','11','16']",1)})

def mount_unit2_products(exact):
    folder=HERE.parent/'workbench-next/unit2-products'
    route='/numerical-laboratory/vectors.js'
    vectors=(folder/'unit2-vectors.js').read_bytes()
    stylesheet=(folder/'products-layout.css').read_bytes()
    url='/private-review/unit2-products/layout.css'
    shared='/numerical-laboratory/interface/index.html'
    page=exact[shared]
    if (sha256(exact[route]).hexdigest()!='9e36ca6ccde9dea968cb205d7c081d29a3b98e17093410c94528ae6923fb2dc4'
        or sha256(vectors).hexdigest()!='5ad20f7610a824ec1b89eb51bf2f5c120f16ebf1e0d96c740a2eb877f95c17b9'
        or sha256(stylesheet).hexdigest()!='9fd2bab60b803ac82bd0326877a0a277b8bc2605fd6d5eb98f7b2a3c7af8bfe6'
        or url in exact or page.count(b'</head>')!=1):
        raise ValueError('Expected the exact two Unit 2 presentation cohorts.')
    exact.update({route:vectors,url:stylesheet,shared:page.replace(
        b'</head>',b'<link rel="stylesheet" href="/private-review/unit2-products/layout.css"></head>',1)})

def mount_compact_lab_entries(exact):
    """Extend the private compact drawer to all ten catalogue lab entries."""
    workbench='/numerical-laboratory/interface/index.html'
    old=b'navigation.js?v=nav1" data-psn-unit="1" data-psn-compact-embed defer'
    script=exact['/shared/navigation.js']
    anchor=b"const chosen=script.dataset.psnUnit || new URLSearchParams(location.search).get('unit');"
    if exact[workbench].count(old)!=1 or script.count(anchor)!=1:
        raise ValueError('Unexpected shared private drawer context or interface marker.')
    changes={workbench:exact[workbench].replace(old,
        b'navigation.js?v=71" data-psn-unit="" data-psn-default-unit="1" data-psn-study-navigation data-psn-compact-embed defer',1),
        '/shared/navigation.js':script.replace(anchor,
        b"const chosen=script.dataset.psnUnit || new URLSearchParams(location.search).get('unit') || script.dataset.psnDefaultUnit;",1)}
    exact_pins={
        7:'73bb31e279c84e95a7f9f0380ac37ee73490f3c1d4e25c81a614482db63be6a9',
        8:'9f1fa20cc673354c7660d5431570a4cb8c982c1f71d3205e2a14c48d6c6349e7',
        9:'c778328de83601144c6e3d017a83b2358b7fd381b9b5c6e676dd0d9685acb4c6',
    }
    tags=(b'<link rel="stylesheet" href="../shared/navigation.css?v=20261220-workspace">'
          b'<script src="../shared/navigation.js?v=71" data-psn-study-navigation defer></script>')
    reflow=b'<style>@media screen and (max-width:480px){main{min-width:0;overflow-wrap:anywhere}main :is(header,article,li,a){min-width:0;overflow-wrap:anywhere}}</style>'
    for unit in range(6,10):
        route=f'/portal/unit-0{unit}-numerical-laboratory.html'
        page=exact[route]
        if unit==6:
            anchor=b'</head>'
            loader=b'sitewide-science-print-v112.js" defer'
            if page.count(loader)!=1 or b'private-review/unit6-linked-methods/' not in page:
                raise ValueError('Expected the linked Unit 6 view and its single print/science layer.')
            page=page.replace(loader,b'sitewide-science-print-v112.js" data-psn-science-print-loader="v112" defer',1)
        else:
            anchor=b'<main>'
            if sha256(page).hexdigest()!=exact_pins[unit]:
                raise ValueError('Exact unit Lab landing page changed.')
        if page.count(anchor)!=1 or b'shared/navigation.js' in page:
            raise ValueError('Unexpected compact Lab landing anchor.')
        changes[route]=page.replace(anchor,tags+reflow+anchor,1)
    exact.update(changes)

def gravity_display_patch(original, updates):
    derived=original.decode('utf-8')
    for name,fields in updates.items():
        first=derived.index('    '+name+': worked(')
        last=derived.index('    }),',first)
        section=derived[first:last]
        for field,value in fields.items():
            start=section.index('        '+field+':')
            end=section.index('\n',start)
            section=section[:start]+'        '+field+': '+value+','+section[end:]
        derived=derived[:first]+section+derived[last:]
    anchors={
        '        const largest = Math.max(1, Math.abs(value), Math.abs(originalValue));':
            '''        const improved=/^lab-phys11-u03-original-alt(?:12|13|15)$/.test(item.id);
        const magnitude=Math.max(Math.abs(value),Math.abs(originalValue));
        const largest = improved ? magnitude || 1 : Math.max(1,magnitude);''',
        '        const ceiling = 4 * tick * Math.ceil(largest / (4 * tick));':
            '''        const ceiling = 4 * tick * Math.ceil(largest / (4 * tick));
        if(improved){
          const text=item.model==='drop'
            ? (inputs.t===0?'Displacement and velocity are zero at release. At positive elapsed time displacement and velocity are downward.':item.interpretation)
            : item.model==='jump'&&inputs.h===0?'Zero peak height gives no positive-duration jump.':item.interpretation;
          byId('interpretation').textContent=text;
        }''',
        "          label + ' magnitude in ' + unit + '. Signed numerical results are in the adjacent table.');":
            '''          improved?'Current '+label+' '+format(value)+' '+unit+', original '+format(originalValue)+' '+unit+'. The table retains signed results.':
          label + ' magnitude in ' + unit + '. Signed numerical results are in the adjacent table.');''',
    }
    for old,new in anchors.items():
        if derived.count(old)!=1:
            raise ValueError('Unexpected gravity output boundary.')
        derived=derived.replace(old,new,1)
    return derived.encode('utf-8')

def mount_unit3_gravity(exact):
    folder=HERE.parent/'workbench-next/unit3-gravity'
    key='/numerical-laboratory/motion-review.js'
    data=(folder/'presentation.json').read_bytes()
    source=exact[key]
    if (sha256(source).hexdigest()!='1dce93ee8a9767275c46d44a89fb85f257f4f05c29acd0130fbe72de2df6571a'
        or sha256(data).hexdigest()!='f51a1968590fba441414dbac6f4f40cfff937fa25f322c0390ba67441734731c'):
        raise ValueError('Gravity display parents changed.')
    joined=gravity_display_patch(source,json.loads(data))
    if sha256(joined).hexdigest()!='52512923b488d73f46ae409257f22d90cd1d69e5fe30f5e8ce83e008ce2ccdb6':
        raise ValueError('Gravity display composition differs from the reviewed candidate.')
    route='/private-review/unit3-collisions/projector.js'
    marker=b"['03','04','05','07','09','10','11','16']"
    panel=exact[route]
    if panel.count(marker)!=1:
        raise ValueError('Expected one canonical Unit 3 projector controller.')
    exact.update({key:joined,route:panel.replace(marker,b"['03','04','05','07','09','10','11','12','13','15','16']",1)})

def mount_unit3_final(exact):
    """Apply the final three reviewed presentations to the existing motion component."""
    folder=HERE.parent/'workbench-next/unit3-final'
    data_bytes=(folder/'corrections.json').read_bytes()
    style=(folder/'projector-add.css').read_bytes()
    sha=lambda b:sha256(b).hexdigest()
    if (sha(data_bytes)!='ca083af7dbd3d6f6a5e07697e184abba3aa29c992aff0e3d36a2edeaf042eb38'
        or sha(style)!='0e8d4f3c1642ec0e6d02132b23e8a5cf5c2310cb3cbdbf569a7beac511b56830'):
        raise ValueError('Unreviewed Unit 3 final presentation asset.')
    data=json.loads(data_bytes)
    key='/numerical-laboratory/motion-review.js'; original=exact[key]
    if sha(original)!='52512923b488d73f46ae409257f22d90cd1d69e5fe30f5e8ce83e008ce2ccdb6':
        raise ValueError('Unexpected prior Unit 3 motion display.')
    source=original.decode()
    for keyid,begin,end in [('recoil',"'motion-recoil-frames': {...worked","}),setup:gapSetup}"),('impulse',"'motion-impulse-rail': {...worked","}),setup:gapSetup}"),('paired',"'paired-kinematics': worked","\n    }),")]:
        i=source.index(begin);j=source.index(end,i);before=source[i:j]
        if keyid=='paired':
            p=before.index('        substitution:');q=before.index('        results:',p)
            after=before[:p]+'        substitution: '+data[keyid]['substitution']+',\n        intermediate: '+data[keyid]['intermediate']+',\n'+before[q:]
        else:
            p=before.index('substitution:');q=before.index(',results:',p)
            after=before[:p]+'substitution:'+data[keyid]['substitution']+',intermediate:'+data[keyid]['intermediate']+before[q:]
        source=source[:i]+after+source[j:]
    # Update accessible descriptions for existing points; model and graph geometry stay untouched.
    old="          improved?'Current '+label+"
    if source.count(old)!=1: raise ValueError('Unexpected Unit 3 result graph anchor.')
    source=source.replace(old,"          (improved||/^lab-phys11-u03-original-alt(?:14|17|18)$/.test(item.id))?'Current '+label+",1)
    anchor="        if(improved){"
    if source.count(anchor)!=1: raise ValueError('Unexpected Unit 3 caption anchor.')
    source=source.replace(anchor,'''        if(item.id==='lab-phys11-u03-original-alt17'){
          byId('interpretation').textContent=inputs.w===0?'There is no recoil in either trial at zero release speed. For the same positive quoted speed, trial B has smaller A recoil magnitude.':item.interpretation;
        }
        if(improved){''',1)
    caption="desc.textContent='Gliders A and B separate in opposite directions; in trial A quoted speed is lab-frame, in trial B relative to glider A. Arrow lengths illustrative.';"
    if source.count(caption)!=1:
        raise ValueError('Unexpected recoil model-description anchor.')
    source=source.replace(caption, "desc.textContent=p.w===0?'Both gliders remain at rest, with no separation in either trial at zero quoted release speed.':'Gliders A and B separate in opposite directions; in trial A quoted speed is lab-frame, in trial B relative to glider A. Arrow lengths illustrative.';", 1)
    candidate=source.encode()
    route='/private-review/unit3-collisions/projector.js'
    old=b"['03','04','05','07','09','10','11','12','13','15','16']"
    panel=exact[route]
    if panel.count(old)!=1: raise ValueError('Unexpected Unit 3 projector owner.')
    exact[route]=panel.replace(old,b"['03','04','05','07','09','10','11','12','13','14','15','16','17','18']",1)
    if sha(candidate)!='53a727022b2325b11da1b30ea2d735e99693bc03581ba4b4bf2dbf1e16dde6f5':
        raise ValueError('Final Unit 3 presentation differs from reviewed output.')
    exact[key]=candidate
    exact['/private-review/unit3-collisions/projector.css']+=style

def apply_pinned_presentation_patch(original, patch):
    """Reuse signed calculation code; replace only exact reviewed presentation anchors."""
    digest=lambda data:sha256(data).hexdigest()
    if set(patch)!={'before','after','changes'} or digest(original)!=patch['before']:
        raise ValueError('Unexpected presentation patch predecessor.')
    output=original
    for old,new in patch['changes']:
        anchor=old.encode()
        if not anchor or output.count(anchor)!=1:
            raise ValueError('Ambiguous reviewed presentation anchor.')
        output=output.replace(anchor,new.encode(),1)
    if digest(output)!=patch['after']:
        raise ValueError('Presentation output differs from exact reviewed bytes.')
    return output


def mount_unit4_kinematics(exact):
    """Mount the reviewed angular graph fixes without replacing the solver catalogue."""
    folder=HERE.parent/'workbench-next/unit4-kinematics'
    route='/numerical-laboratory/rotation-practice.js'
    runtime=apply_pinned_presentation_patch(exact[route],json.loads((folder/'presentation-patch.json').read_text()))
    style=(folder/'layout-add.css').read_bytes()
    if (
        sha256(exact[route]).hexdigest()!='6e004ca41933e9b57c2e47bcac6791f96a54fc3b239e37488a34e69ab2a19c90'
        or sha256(runtime).hexdigest()!='645238d27ac26ec8f2f9758fe8455fa52163f573a722af770bf392e20a069681'
        or sha256(style).hexdigest()!='9c5cde9c3b1de4c1146ef96086798233bd466ee119f3aab51815cab87363ad17'
    ):
        raise ValueError('Unit 4 angular practice presentation pin mismatch.')
    key='/private-review/approved-cohorts/unit4-layout.js'
    anchor=b"['01','02','03','06','07','08','09','10']"
    if exact[key].count(anchor)!=1:
        raise ValueError('Unexpected Unit 4 existing projector ownership.')
    exact[route]=runtime
    exact[key]=exact[key].replace(anchor,b"['01','02','03','04','05','06','07','08','09','10','19','20','21']",1)
    exact['/private-review/approved-cohorts/unit4-layout.css']+=style


def mount_unit4_radial(exact):
    """Apply three independent-review radial displays to the existing rotation controller."""
    folder=HERE.parent/'workbench-next/unit4-radial'
    route='/numerical-laboratory/rotation-practice.js'
    apparent=(folder/'radial-enhancement.js').read_bytes()
    stylesheet=(folder/'layout-add.css').read_bytes()
    anchor=b"      if(item.id==='lab-phys11-u04-original-alt06'){"
    prior=exact[route]
    if (sha256(prior).hexdigest()!='645238d27ac26ec8f2f9758fe8455fa52163f573a722af770bf392e20a069681'
        or sha256(apparent).hexdigest()!='a458b8baab01a53e7a5e842bf94841c073660e52b6cba8e08385497cf6a0d206'
        or sha256(stylesheet).hexdigest()!='489699e3afb688e4da58f991010a71c9cf48b7520c518774018df13808b7e25a'
        or prior.count(anchor)!=1):
        raise ValueError('Unit 4 radial review scope or prerequisite changed.')
    revised=prior.replace(anchor,apparent+anchor,1)
    if sha256(revised).hexdigest()!='2854635cc5567951331c3929230f7093d9bd395ba116b9e46df88b99c5b3466f':
        raise ValueError('Unit 4 radial display differs from its exact receipt.')
    controller='/private-review/approved-cohorts/unit4-layout.js'
    old=b"['01','02','03','04','05','06','07','08','09','10','19','20','21']"
    if exact[controller].count(old)!=1:
        raise ValueError('Unit 4 radial shared layout ownership changed.')
    exact[controller]=exact[controller].replace(old,b"['01','02','03','04','05','06','07','08','09','10','11','17','19','20','21','25']",1)
    exact['/private-review/approved-cohorts/unit4-layout.css']+=stylesheet
    curves=(folder/'curves.js').read_bytes()
    curve_css=(folder/'curves.css').read_bytes()
    if sha256(curves).hexdigest()!='10741676f15f3c8f799de4a1910798df0f7147f6cfb10e73dbb96677e5d6b832' or sha256(curve_css).hexdigest()!='06b6f2e191f9c5f72e8899e22d7197b7416daa8a0de1ebcb3a3f938ce9bea4e1' or revised.count(anchor)!=1:
        raise ValueError('Unit 4 arc and crest layer differs from exact review.')
    revised=revised.replace(anchor,curves+anchor,1)
    if sha256(revised).hexdigest()!='9581afe5fad1f794e2153c68476b8b4fb2b11118a3a3c1c892c3b7ca28e446f5':
        raise ValueError('Unit 4 arc and crest output changed.')
    old=b"['01','02','03','04','05','06','07','08','09','10','11','17','19','20','21','25']"
    if exact[controller].count(old)!=1:
        raise ValueError('Unexpected Unit 4 arc and crest controller.')
    exact[controller]=exact[controller].replace(old,b"['01','02','03','04','05','06','07','08','09','10','11','17','18','19','20','21','22','25']",1)
    exact['/private-review/approved-cohorts/unit4-layout.css']+=curve_css
    exact[route]=revised


def mount_unit4_dynamics(exact):
    """Compose the independently reviewed dynamics views; do not alter the solver."""
    from runpy import run_path
    folder=HERE.parent/'workbench-next/unit4-dynamics'
    runtime='/numerical-laboratory/rotation-practice.js'
    before=exact[runtime]
    anchor=b"      if(item.id==='lab-phys11-u04-original-alt06'){"
    fragment=(folder/'enhancement.js').read_bytes()
    setup=folder/'adapt.py'
    if (sha256(before).hexdigest()!='9581afe5fad1f794e2153c68476b8b4fb2b11118a3a3c1c892c3b7ca28e446f5'
            or sha256(fragment).hexdigest()!='572196dd4f60c3957e49ce67d3f62a4190accef61ed03252fa014ff76a1d8a0e'
            or sha256(setup.read_bytes()).hexdigest()!='9ef0f153fd2634db32a194c43c49c1b530929dc719eeafb36d796881ded29d8e'
            or before.count(anchor)!=1):
        raise ValueError('Unexpected Unit 4 dynamics predecessor or presentation.')
    reviewed=run_path(str(setup))['adapt'](before.replace(anchor,fragment+anchor,1))
    if sha256(reviewed).hexdigest()!='37eb5a4c5049db59fcf2ae78291f868371b07913653bba25f81df595273c7a9a':
        raise ValueError('Unit 4 dynamics differs from reviewed composition.')
    layout='/private-review/approved-cohorts/unit4-layout.js'
    needle=b"'11','17',"
    if exact[layout].count(needle)!=1:raise ValueError('Unexpected Unit 4 dynamics layout ownership.')
    exact[layout]=exact[layout].replace(needle,b"'11','17','12','13','14','16','23',",1)
    exact['/private-review/approved-cohorts/unit4-layout.css']+=(folder/'layout-add.css').read_bytes()
    exact[runtime]=reviewed


def mount_unit4_assembly(exact):
    """Extend presentation only; preserve the same catalogue and assembly solver."""
    folder=HERE.parent/'workbench-next/unit4-assembly'
    pinned={'setup.js': 'a7fd9bea5d5abba8ab5799023a6f94b57225c374a05aabe7f1455b878d55c08d', 'render.js': '4e927acffbc674438ea6b58d9d4fe231cea16682b5cd1386111b38b3abc6ef9b', 'formula.js': '642489737ecf542b6c1de04198054fc3847a79332f2108b3f65f48847e266569', 'layout.css': 'e7baea6ffb9830ca7cb3e82326f89df32775c8af4d3bf81f687f0b6193f11ed6'}
    if any(sha256((folder/name).read_bytes()).hexdigest()!=digest for name,digest in pinned.items()):
        raise ValueError('Unit 4 assembly assets differ from independent review.')
    routes={
        'setup.js':('/numerical-laboratory/rotation-practice.js',b"    switch(item.model){"),
        'render.js':('/numerical-laboratory/rotation-practice.js',b"      if(item.id==='lab-phys11-u04-original-alt06'){"),
    }
    for file,(route,anchor) in routes.items():
        if exact[route].count(anchor)!=1:
            raise ValueError('Unexpected Unit 4 assembly presentation anchor')
        exact[route]=exact[route].replace(anchor,(folder/file).read_bytes()+anchor,1)
    if sha256(exact['/numerical-laboratory/rotation-practice.js']).hexdigest()!='94a8feb0f436b5d3e1aaa7cdab9fb480f6e12f1b4143cb213c029cb6ab659c39':
        raise ValueError('Unit 4 final composition differs from independent review.')
    formula='/numerical-laboratory/rotation-formulas.js'
    exact[formula]+=b'\n'+(folder/'formula.js').read_bytes()
    logic='/numerical-laboratory/interface/interface.js'
    match=b"  typeset(byId('symbol'), extension?.formula ?? method?.expression ?? (batch ? batch[0] : model.formula));"
    if exact[logic].count(match)!=1:
        raise ValueError('Unexpected Unit 4 assembly formula anchor')
    exact[logic]=exact[logic].replace(match,b"  const formula=activity.id==='lab-phys11-u04-original-alt24'?'unit4RotationUnequal':extension?.formula ?? method?.expression ?? (batch ? batch[0] : model.formula);\n  typeset(byId('symbol'),formula);",1)
    layout='/private-review/approved-cohorts/unit4-layout.js'
    anchor=b"'11','17',"
    if exact[layout].count(anchor)!=1:raise ValueError('Unexpected Unit 4 assembly projector list')
    exact[layout]=exact[layout].replace(anchor,b"'11','15','17','24',",1)
    exact['/private-review/approved-cohorts/unit4-layout.css']+=(folder/'layout.css').read_bytes()


def mount_unit5_mechanical(exact):
    """Compose the accepted Unit 5 cohort after the independent Unit 3 changes."""
    folder=HERE.parent/'workbench-next/unit5-mechanical'
    pins=json.loads((folder/'PINS.json').read_text())
    sha=lambda b:sha256(b).hexdigest()
    old={
        'motion-review.js':'53a727022b2325b11da1b30ea2d735e99693bc03581ba4b4bf2dbf1e16dde6f5',
        'motion-formulas.js':'99a30338a7957f196bd05a4351637ad0d3f8a6834b028e2e87ac2b845ca35afe',
    }
    if any(sha(exact['/numerical-laboratory/'+n])!=h for n,h in old.items()):
        raise ValueError('Unexpected Unit 5 mechanical predecessor.')
    if pins['activities']!=['lab-phys11-u05-original-alt'+n for n in ('01','02','11')]:
        raise ValueError('Unexpected Unit 5 mechanical activity scope.')
    data={'layout.css':(folder/'layout.css').read_bytes()}
    if sha(data['layout.css'])!=pins['files']['layout.css']:
        raise ValueError('Unverified Unit 5 layout asset.')
    for name in old:
        patch=json.loads((folder/name.replace('.js','-patch.json')).read_text())
        if patch['after']!=pins['files'][name]:
            raise ValueError('Unit 5 supplementary successor fingerprint mismatch.')
        data[name]=apply_pinned_presentation_patch(exact['/numerical-laboratory/'+name],patch)
    activities=pins['activities']+['lab-phys11-u05-original-alt05','lab-phys11-u05-original-alt12']
    path='/private-review/approved-cohorts/unit5-layout.js'
    layout=exact[path]
    anchors={
        b' const reviewedActivities=new Set();':b" const reviewedActivities=new Set();\n const mechanicalActivities=new Set("+json.dumps(['#'+x for x in activities]).encode()+b");",
        b'  const mode=modes.querySelector':b"  const mechanical=mechanicalActivities.has(location.hash)&&document.documentElement.dataset.psnPrivateEnrolledGrade==='11';\n  document.documentElement.classList.toggle('psn-private-u5-mechanical-next',mechanical);\n  const mode=modes.querySelector",
        b'(reviewedActivities.has(location.hash)||projectorActivities.has(location.hash));':b'(mechanical||reviewedActivities.has(location.hash)||projectorActivities.has(location.hash));',
        b"event.key==='Escape'&&projectorActivities.has(location.hash)":b"event.key==='Escape'&&(projectorActivities.has(location.hash)||mechanicalActivities.has(location.hash))",
    }
    for a,b in anchors.items():
        if layout.count(a)!=1:
            raise ValueError('Unexpected shared Unit 5 layout ownership.')
        layout=layout.replace(a,b,1)
    exact[path]=layout
    exact['/private-review/approved-cohorts/unit5-layout.css']+=data['layout.css']+(
        b'@media screen and (min-width:960px) and (min-height:680px){'
        b':root.psn-private-u5-mechanical-next body.presentation .steps div:has(>dd>#symbol){order:-2}}'
    )
    exact.update({'/numerical-laboratory/'+name:data[name] for name in old})


def mount_unit1_uncertainty(exact):
    """Use the existing centre workbench and projector coordinator for five routes."""
    folder=HERE.parent/'workbench-next/unit1-uncertainty'
    route='/numerical-laboratory/interface/uncertainty-views.js'
    css='/private-review/unit1-uncertainty/projector.css'
    data=(folder/'uncertainty-views.js').read_bytes()
    layout=(folder/'projector.css').read_bytes()
    if (sha256(exact[route]).hexdigest()!='610cb3880327787da07324feef4ae786ef98af5ac82061484e6dc50700c9dffb'
        or sha256(data).hexdigest()!='99311212ea4528a4c06f84ac9e7c41d7cce97b58cdef7e7dbd1abb5bb5053f56'
        or sha256(layout).hexdigest()!='fe036d858ae45db476d7ee0997b37022045347a6c1952bf3a42bc71f17e9e1d0' or css in exact):
        raise ValueError('Unit 1 uncertainty presentation pin changed.')
    formula_route='/numerical-laboratory/catalog.js'
    formula_source=exact[formula_route].decode()
    if sha256(exact[formula_route]).hexdigest()!='70d71aa7904b9ce256c521513c011ca0e153630cdb92b6cabbf339f57c21e2e1':
        raise ValueError('Unit 1 formula catalogue predecessor changed.')
    formula_bytes=(folder/'relative-uncertainty-formulas.json').read_bytes()
    if sha256(formula_bytes).hexdigest()!='8809db31e6779b566933cd1904e11b2ba8c3b6284d8686be35e23bff953ef182':
        raise ValueError('Unreviewed relative uncertainty notation.')
    formula_updates=json.loads(formula_bytes)
    for name,value in formula_updates.items():
        marker='"'+name+'":'
        if formula_source.count(marker)!=1:
            raise ValueError('Expected a single uncertainty template.')
        start=formula_source.index(marker)+len(marker)
        _,length=json.JSONDecoder().raw_decode(formula_source[start:])
        formula_source=formula_source[:start]+json.dumps(value,ensure_ascii=True,separators=(',',':'))+formula_source[start+length:]
    interface_logic='/numerical-laboratory/interface/interface.js'
    logic=exact[interface_logic]
    revision_call=b'LabMath.render(target, id, 1, values, mathsAsText.checked || !nativeMath);'
    if sha256(logic).hexdigest()!='1973ebc6ac0ed831c94e3a17e8d4bb713b1ebdf2451a95817a8adf3278057102' or logic.count(revision_call)!=1:
        raise ValueError('Unexpected compile-time formula revision boundary.')
    # Keep the renderer's exact revision and slot equality checks in force.
    logic=logic.replace(revision_call,
        b"const revision=(id==='uncPercentage'||id==='uncPercentageSub')?2:1;\n"
        b"  LabMath.render(target, id, revision, values, mathsAsText.checked || !nativeMath);",1)
    controller='/private-review/unit3-collisions/projector.js'
    panel=exact[controller]
    markers={
        b'  const ids=new Set(unit3);': b'''  const uncertainty = /^(?:#lab-phys11-u01-(?:ex03|ex04|as03|np03|np08))$/;
  const collision = new Set(unit3);
  const owner = () => collision.has(location.hash) ? 'unit3-collision' : uncertainty.test(location.hash) ? 'unit1-uncertainty' : null;''',
        b'const selected=ids.has(location.hash), active=selected': b'const selected=owner(), active=Boolean(selected)',
        b"document.documentElement.classList.toggle('psn-private-u3-collision',selected);":
            b"document.documentElement.classList.toggle('psn-private-u3-collision',selected==='unit3-collision');\n      document.documentElement.classList.toggle('psn-private-u1-uncertainty',selected==='unit1-uncertainty');",
        b"diagram.dataset.psnPositionOwner='unit3-collision';": b'diagram.dataset.psnPositionOwner=selected;',
        b"diagram.dataset.psnPositionOwner==='unit3-collision'": b"['unit3-collision','unit1-uncertainty'].includes(diagram.dataset.psnPositionOwner)",
        b'ids.has(location.hash)&&': b'owner()&&'
    }
    for old,new in markers.items():
        if panel.count(old)!=1:
            raise ValueError('Unexpected canonical projector owner boundary.')
        panel=panel.replace(old,new,1)
    index='/numerical-laboratory/interface/index.html'
    if exact[index].count(b'</head>')!=1:
        raise ValueError('Unexpected canonical workbench layout anchor.')
    exact.update({route:data,css:layout,controller:panel,formula_route:formula_source.encode(),interface_logic:logic,index:exact[index].replace(
        b'</head>',b'<link rel="stylesheet" href="/private-review/unit1-uncertainty/projector.css"></head>',1)})

def mount_unit1_dimensions(exact):
    """Compose five reviewed dimensional activities without adding a projector controller."""
    folder=HERE.parent/'workbench-next/unit1-dimensions'
    route='/numerical-laboratory/interface/completion-views.js'
    prior=exact[route]
    dim=(folder/'dim.js').read_bytes()
    style=(folder/'projector.css').read_bytes()
    digest=lambda x:sha256(x).hexdigest()
    if (digest(dim)!='a67c963b4990392a91b658dd5585c2c6c34cc34cf2d59c0cb7c255108a3a8922'
        or digest(style)!='d481494be3e5be346bc73181e3ca7b1437e9e88e3db2806155d89d962c95b435'):
        raise ValueError('Unit 1 trial display differs from reviewed inputs.')
    anchor=b"      byId('graph').replaceChildren();\n    }\n    function render"
    if prior.count(anchor)!=1:
        raise ValueError('Unexpected Unit 1 completion display boundary.')
    revised=prior.replace(anchor,b"      byId('graph').replaceChildren();\n"+dim +b"    }\n    function render",1)
    if digest(revised)!='362c76cf6a64305cf1b38b2374bd899ef9fec0bce278aba21a268b3e80fd6c9f':
        raise ValueError('Unit 1 trial display composition differs from independent review.')
    controller='/private-review/unit3-collisions/projector.js'
    panel=exact[controller]
    edits={
        b"  const collision = new Set(unit3);":b"  const dims = /^#lab-phys11-u01-(?:ex02|as02|np02|np04|np05)$/;\n  const collision = new Set(unit3);",
        b"? 'unit1-uncertainty' : null":b"? 'unit1-uncertainty' : dims.test(location.hash) ? 'unit1-dimensions' : null",
        b"toggle('psn-private-u1-uncertainty',selected==='unit1-uncertainty');":b"toggle('psn-private-u1-uncertainty',selected==='unit1-uncertainty');\n      document.documentElement.classList.toggle('psn-private-u1-dimensions',selected==='unit1-dimensions');",
        b"['unit3-collision','unit1-uncertainty'].includes": b"['unit3-collision','unit1-uncertainty','unit1-dimensions'].includes",
    }
    for before,after in edits.items():
        if panel.count(before)!=1:
            raise ValueError('Unexpected Unit 1 transition ownership.')
        panel=panel.replace(before,after,1)
    page='/numerical-laboratory/interface/index.html'
    path='/private-review/unit1-dimensions/projector.css'
    if path in exact or exact[page].count(b'</head>')!=1:
        raise ValueError('Unexpected Unit 1 stylesheet boundary.')
    exact.update({route:revised,controller:panel,path:style,page:exact[page].replace(b'</head>',b'<link rel="stylesheet" href="/private-review/unit1-dimensions/projector.css"></head>',1)})


def mount_unit1_estimates(exact):
    """Layer current-input estimate explanations onto previously proven solvers."""
    folder=HERE.parent/'workbench-next/unit1-estimates'
    route='/numerical-laboratory/interface/completion-views.js'
    before=exact[route]
    estimates=(folder/'estimates.js').read_bytes()
    anchor=b"    }\n    return {render};"
    if (sha256(before).hexdigest()!='362c76cf6a64305cf1b38b2374bd899ef9fec0bce278aba21a268b3e80fd6c9f'
        or sha256(estimates).hexdigest()!='55fb66da1bf64eb132e868bf14b33237c2feab88aa8465595d5e55c03589192b'
        or before.count(anchor)!=1):
        raise ValueError('Unexpected Unit 1 estimates review boundary.')
    result=before.replace(anchor,estimates+anchor,1)
    if sha256(result).hexdigest()!='1ade7aa78798ad067f65d1c1fcf5072c4edf2249bafa0ad511e4e1dfd8cc1553':
        raise ValueError('Unit 1 estimates composition does not match independent review.')
    owner='/private-review/unit3-collisions/projector.js'
    regex=b'ex02|as02|np02|np04|np05'
    if exact[owner].count(regex)!=1:raise ValueError('Expected one shared Unit 1 projector matcher')
    exact.update({route:result,owner:exact[owner].replace(regex,regex+b'|as01|np01|np06|np07',1)})


def mount_unit2_final(exact):
    folder=HERE.parent/'workbench-next/unit2-final'
    key='/numerical-laboratory/vectors.js'
    page='/numerical-laboratory/interface/index.html'
    href='/private-review/unit2-final/layout.css'
    runtime=(folder/'unit2-vectors.js').read_bytes()
    style=(folder/'final-layout.css').read_bytes()
    if (sha256(exact[key]).hexdigest()!='5ad20f7610a824ec1b89eb51bf2f5c120f16ebf1e0d96c740a2eb877f95c17b9'
        or sha256(runtime).hexdigest()!='529af53d3057c51dd2113decdcff346adce6d39d242b879d16a9e82a520a2544'
        or sha256(style).hexdigest()!='e4678415fe0913175cbfb852b5d2383cbd47cdc9ec63004029db895ba344116f'
        or href in exact or exact[page].count(b'</head>')!=1):
        raise ValueError('Exact Unit 2 geometry workbench scope changed.')
    exact.update({key:runtime,href:style,page:exact[page].replace(
        b'</head>',b'<link rel="stylesheet" href="/private-review/unit2-final/layout.css"></head>',1)})

def mount_standalone_navigation(exact, predecessor):
    """Add the shared drawer to pinned standalone contexts, not to signed-out entry."""
    pins = json.loads((HERE/'standalone-navigation-pins.json').read_text())
    css = b'<link rel="stylesheet" href="/shared/navigation.css?v=20261220-workspace">'
    js = b'<script src="/shared/navigation.js?v=71" data-psn-study-navigation'
    old_js = re.compile(rb'(<script src="[^"]*shared/navigation\.js)\?v=[0-9.]+" defer>')
    old_css = re.compile(rb'(<link rel="stylesheet" href="[^"]*shared/navigation\.css)\?v=[0-9.]+">')
    triage = json.loads((HERE/'standalone-context-triage.json').read_text())
    for route, record in triage.items():
        if sha256(predecessor[route]).hexdigest() != record['sha256']:
            raise ValueError('Standalone navigation triage predecessor changed: '+route)
        if record['disposition'] in ('compact_existing_study_loader','learner_legacy_next','active_practice_unsaved_guard_review'):
            if route in pins or not re.fullmatch(r'/portal/unit-0[1-8]-[a-z0-9.-]+\.html', route):
                raise ValueError('Unexpected standalone source-study scope: '+route)
            pins[route] = {'kind': 'existing_navigation', 'sha256': record['sha256']}
    changes = {}
    for route, pin in pins.items():
        raw = exact[route]
        if sha256(predecessor[route]).hexdigest() != pin['sha256']:
            raise ValueError('Standalone navigation predecessor mismatch: '+route)
        if pin['kind'] == 'existing_navigation':
            if raw != predecessor[route]:
                raise ValueError('Unexpected other change on a practice or reference route: '+route)
            practice=triage.get(route,{}).get('disposition')=='active_practice_unsaved_guard_review'
            attrs=b' data-psn-marked-practice' if practice else b''
            raw, scripts = old_js.subn(rb'\1?v=71" data-psn-study-navigation'+attrs+b' defer>', raw)
            raw, sheets = old_css.subn(rb'\1?v=20261220-workspace">', raw)
            if scripts != 1 or sheets != 1:
                raise ValueError('Expected one existing navigation stylesheet and loader: '+route)
        elif pin['kind'] == 'standalone_activity':
            if b'shared/navigation.' in raw:
                raise ValueError('Unexpected navigation layer already present: '+route)
            # Standalone workbenches own their scientific/print layers; do not
            # re-run the global formatter or add a second watermark here.
            tags = css + js + b' data-psn-keep-activity-print defer></script>'
            marker = b'</head>' if b'</head>' in raw else b'</style>'
            if raw.count(marker) != 1:
                raise ValueError('Ambiguous standalone navigation mount: '+route)
            raw = raw.replace(marker, tags+marker if marker==b'</head>' else marker+tags, 1)
        else:
            raise ValueError('Unknown standalone navigation scope.')
        changes[route] = raw
    adapter = exact['/shared/navigation.js']
    quiz_guard = b"    const quiz=document.querySelector"
    if adapter.count(quiz_guard) != 1:
        raise ValueError('Unexpected unsaved practice callback.')
    adapter=adapter.replace(quiz_guard,
        b"    if(script.hasAttribute('data-psn-marked-practice') && document.querySelector('main input[type=radio]:checked, main #questionRows button.choice[aria-pressed=true]'))return true;\n"
        +quiz_guard,1)
    guard = b"  attachPrintWatermark();"
    loader = b"  if(!document.querySelector('script[data-psn-science-print-loader=\"v112\"]')){"
    if adapter.count(guard) != 1 or adapter.count(loader) != 1:
        raise ValueError('Shared standalone print ownership boundary changed.')
    changes['/shared/navigation.js'] = adapter.replace(
        guard, b"  const keepActivityPrint = script.hasAttribute('data-psn-keep-activity-print');\n"
               b"  if(!keepActivityPrint)attachPrintWatermark();", 1).replace(
        loader, loader.replace(b'if(!',b'if(!keepActivityPrint && !',1), 1)
    exact.update(changes)

def mount_public_simulation_returns(exact, baseline):
    """Standalone public resources get return links, never an enrolled drawer."""
    triage=json.loads((HERE/'standalone-context-triage.json').read_text())
    pins=json.loads((HERE/'public-simulation-return-pins.json').read_text())
    names={name for name,row in triage.items() if row['disposition']=='public_standalone_no_workspace_promotion'}
    if set(pins)!=names or len(names)!=31:
        raise ValueError('Unexpected standalone context coverage')
    html=(b'<nav class="psn-public-sim-return" aria-label="Simulation return">'
          b'<a href="/portal/simulations.html">Simulation Library</a>'
          b'<a href="/portal/">Portal entry</a></nav>')
    css=(b'<link rel="stylesheet" href="/private-review/public-sim-return.css">')
    for name,digest in pins.items():
        raw=baseline[name]
        if sha256(raw).hexdigest()!=digest or exact.get(name)!=raw:
            raise ValueError('Standalone simulation predecessor changed: '+name)
        if name=='/vector-explorer.html':continue # Existing portal return unchanged.
        for needle,insert in ((rb'</head\s*>',css),(rb'</body\s*>',html)):
            raw,n=re.subn(needle,lambda m:insert+m.group(0),raw,flags=re.I)
            if n!=1:raise ValueError('Invalid standalone return anchor: '+name)
        exact[name]=raw
    exact['/private-review/public-sim-return.css']=(HERE/'public-sim-return.css').read_bytes()


def mount_reviewed_cohorts(exact):
    """One fail-closed, private composition. Publish nothing from this path."""
    changed=exact.copy()
    mount_context_navigation(changed,HERE.parents[2])
    mount_unit45_worksheets(changed)
    mount_unit4_kinematics(changed)
    mount_unit4_radial(changed)
    mount_unit2_products(changed)
    mount_unit2_final(changed)
    mount_unit3_collisions(changed)
    mount_unit3_projectiles(changed)
    mount_unit3_gravity(changed)
    mount_unit3_final(changed)
    mount_unit5_mechanical(changed)
    mount_unit1_uncertainty(changed)
    mount_unit1_dimensions(changed)
    mount_unit1_estimates(changed)
    mount_unit4_dynamics(changed)
    mount_unit4_assembly(changed)
    mount_unit6_linked_worksheets(changed)
    mount_unit7_classic(changed)
    mount_retained_technical_cohorts(changed)
    mount_unit9_waves(changed)
    mount_unit9_final(changed)
    mount_unit10_voltage(changed)
    mount_unit10_forces(changed,with_voltage=True)
    mount_unit10_radial(changed)
    mount_compact_lab_entries(changed)
    mount_standalone_navigation(changed,exact)
    mount_public_simulation_returns(changed,exact)
    exact.update(changed)

def mount_synthetic_journey(exact, mode):
    """Local enrolment scenarios with no real provider or writable data paths."""
    if mode not in ('enrolled','unenrolled','signed-out'):
        raise ValueError('Unsupported synthetic classroom scenario.')
    portal='/portal/index.html'
    source=HERE.parents[2]/'portal'
    fixture=HERE.parent/'student-journey-portal'
    page=(source/'index.html').read_bytes()
    if sha256(exact[portal]).hexdigest()!='d2039a870284c13fa005bb19da66c99baa969cc1462a73ad27889b3436effe25':
        raise ValueError('Unexpected signed login-page predecessor.')
    if sha256(page).hexdigest()!='6b791ab467994cfcc8b89cb5f5444eaca8391e28ef6a3fb5014e02b9f8d97f6e':
        raise ValueError('Unexpected reviewed enrolled workspace template.')
    def change(old,new):
        nonlocal page
        if page.count(old)!=1:
            raise ValueError('Unexpected enrolled preview insertion point.')
        page=page.replace(old,new,1)
    change(b'<div class="action-grid" data-workspace-panel="overview">',
           b'<div data-workspace-panel="overview"><div data-psn-session-pathway="dashboard" hidden></div></div><div class="action-grid" data-workspace-panel="overview">')
    change(b'<div class="hub-grade-switch" id="hub-grade-switch"',
           b'<div data-psn-session-pathway="hub" hidden></div><div class="hub-grade-switch" id="hub-grade-switch"')
    ending=b'          <a href="#learning-hub">Find a topic to revise</a>'
    change(ending,ending+b'<div id="psn-journey-session" hidden></div>')
    change(b'<section id="revision-and-challenges"',b'<div data-psn-session-progress hidden></div><section id="revision-and-challenges"')
    change(b' New interactive challenge and recognition features are not active in this workspace.',b'')
    change(b'<main',b'<p class="psn-preview-notice" role="note">Private review: synthetic Grade XI workspace. Do not enter real student information.</p><main')
    change(b'</body>',b'<link rel="stylesheet" href="/_psn-journey/session.css"><script src="/_psn-journey/session.js" defer></script></body>')
    stub=b'/_psn-journey/synthetic-firebase.mjs'
    mounts={portal:page}
    for file,count in [('app.js',3),('academic-enrollment.js',1)]:
        key='/portal/'+file
        original=exact[key]
        # These import rewrites are exclusively on local copies and both modules
        # must already equal the authenticated predecessor; no production edits.
        if original!=(source/file).read_bytes():
            raise ValueError('Reviewed application imports changed: '+file)
        modified,n=re.subn(rb'https://www\.gstatic\.com/firebasejs/13\.1\.0/firebase-(?:app|auth|firestore)\.js',stub,original)
        if n!=count:
            raise ValueError('Unexpected synthetic import scope: '+file)
        mounts[key]=modified
    mounts['/portal/firebase-config.js']=b"export const firebaseConfig={projectId:'demo-psn-review',apiKey:'synthetic-review'};\n"
    mounts['/_psn-journey/fixture-mode.mjs']=('export const fixtureState='+json.dumps(mode)+';\n').encode()
    for name in ('session.css','session.js','synthetic-firebase.mjs'):
        mounts['/_psn-journey/'+name]=(fixture/name).read_bytes()
    exact.update(mounts)


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('run14_owner_zip',type=Path);p.add_argument('--pv-preview',type=Path);p.add_argument('--mounted-review',type=Path);p.add_argument('--port',type=int,default=0);p.add_argument('--open',action='store_true')
    p.add_argument('--context-navigation',type=Path)
    p.add_argument('--reviewed-cohorts',action='store_true')
    p.add_argument('--synthetic-journey',choices=('enrolled','unenrolled','signed-out'))
    p.add_argument('--unit6-linked-worksheets',action='store_true')
    p.add_argument('--unit7-classic-worksheets',action='store_true')
    p.add_argument('--unit9-waves-worksheets',action='store_true')
    p.add_argument('--unit10-voltage-worksheets',action='store_true')
    p.add_argument('--unit10-force-uniform-worksheets',action='store_true')
    p.add_argument('--units45-worksheets','--units345-worksheets',dest='units45_worksheets',action='store_true')
    a=p.parse_args()
    if a.reviewed_cohorts and any((a.pv_preview,a.mounted_review,a.context_navigation,a.units45_worksheets,a.unit6_linked_worksheets,a.unit7_classic_worksheets,a.unit9_waves_worksheets,a.unit10_voltage_worksheets,a.unit10_force_uniform_worksheets)):
        p.error('--reviewed-cohorts already composes the reviewed overlays; do not stack optional layers')
    exact=load(a.run14_owner_zip,a.pv_preview)
    catalogue=catalogue_script(exact)
    if a.reviewed_cohorts: mount_reviewed_cohorts(exact)
    if a.synthetic_journey:
        if not a.reviewed_cohorts: p.error('--synthetic-journey requires the canonical --reviewed-cohorts preview')
        mount_synthetic_journey(exact,a.synthetic_journey)
    if a.context_navigation: mount_context_navigation(exact,a.context_navigation)
    if a.mounted_review:
        omit=set(UNIT9_WAVE_ROUTES if a.unit9_waves_worksheets else ())
        if a.unit7_classic_worksheets: omit.update(UNIT7_CLASSIC_ROUTES)
        if a.unit10_voltage_worksheets: omit.add('/portal/unit-10-lab-voltage.html')
        if a.unit10_force_uniform_worksheets: omit.update(UNIT10_FORCE_UNIFORM_ROUTES)
        mount_later_review(exact,a.mounted_review,omit_routes=omit)
    if a.unit7_classic_worksheets: mount_unit7_classic(exact)
    if a.unit9_waves_worksheets: mount_unit9_waves(exact)
    if a.unit10_voltage_worksheets: mount_unit10_voltage(exact)
    if a.unit10_force_uniform_worksheets: mount_unit10_forces(exact,with_voltage=a.unit10_voltage_worksheets)
    if a.unit6_linked_worksheets: mount_unit6_linked_worksheets(exact)
    if a.units45_worksheets: mount_unit45_worksheets(exact)
    u6=HERE.parent/'workbench-next/unit6-pr03'
    worksheet=HERE.parent/'workbench-next/a4-print'
    u7=HERE.parent/'workbench-next/unit7-native-layout'
    u7_native={
        '/portal/unit-07-lab-stress-energy.html':'d6856058df1172f083bbd0eb622bf2a22caaee7a38dd26d050714c517460c150',
        '/portal/unit-07-lab-two-wires.html':'230ac99b81c8795890bd33fd55f45187d84186f491fdae3d70619c0603292679',
    }
    if a.mounted_review and any(sha256(exact[route]).hexdigest()!=pin for route,pin in u7_native.items()):
        raise ValueError('Native Unit 7 presentation requires the pinned Run 14 activities.')
    late_a4={'/portal/unit-08-lab-gas-energy.html','/portal/unit-08-lab-thermal-cycles.html'}
    worksheet_tags=(b'<link rel="stylesheet" href="/_psn-v1-a4.css">'
                    b'<script src="/_psn-v1-a4.js" defer></script>')
    late_tags=(b'<script src="/shared/sitewide-science-print-v112.js?v=112" defer></script>'
               +worksheet_tags)
    worked=HERE.parent/'workbench-next/unit8-worked'
    if a.mounted_review:
        # Add a presentation snapshot at an exact checked output boundary only.
        # mount_later_review verified original bytes and adapter includes above.
        for route in late_a4:
            gas=route.endswith('gas-energy.html')
            anchor=(b"$('results').innerHTML=c.outputs(s,r);$('relation').textContent=c.relation(s);" if gas
                    else b'renderSetup(a,r);renderGraph(a,r);worked(a,r);')
            payload=(b'JSON.stringify({mode:active,s,r})' if gas else b'JSON.stringify({mode:variant||mode,s:a,r})')
            raw=exact[route]
            if raw.count(anchor)!=1: raise ValueError('Unexpected Unit 8 worked-solution output boundary.')
            exact[route]=raw.replace(anchor,anchor+b'document.documentElement.dataset.psnWorked='+payload+b';',1)
    class Review(BaseHTTPRequestHandler):
        def log_message(self,*args): pass
        def do_GET(self):
            parsed=urlsplit(self.path)
            target=unquote(parsed.path)
            if target=='/':self.send_response(302);self.send_header('Location',PREFIX+'index.html');self.end_headers();return
            if a.reviewed_cohorts and target.startswith('/_psn-v1-') and target in exact:
                data=exact[target]
            elif target=='/_psn-v1-a4.css':
                data=(worksheet/'worksheet.css').read_bytes()
            elif target=='/_psn-v1-a4.js':
                data=(worksheet/'worksheet.js').read_bytes()
            elif target=='/_psn-v1-unit8-worked.js' and a.mounted_review:
                data=(worked/'worked.js').read_bytes()
            elif target=='/_psn-v1-unit8-worked.css' and a.mounted_review:
                data=(worked/'worked.css').read_bytes()
            elif target=='/_psn-v1-unit7-native.css' and a.mounted_review:
                data=(u7/'layout.css').read_bytes()
            elif target=='/_psn-v1-unit7-native.js' and a.mounted_review:
                data=(u7/'layout.js').read_bytes()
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
                    if target=='/numerical-laboratory/interface/' and not a.units45_worksheets:
                        data=data.replace(b'</head>',worksheet_tags+b'</head>',1)
                    elif target in u7_native:
                        data=data.replace(b'</head>',b'<link rel="stylesheet" href="/_psn-v1-unit7-native.css"><script src="/_psn-v1-unit7-native.js" defer></script></head>',1)
                    elif target in late_a4:
                        anchor=b'</head>' if b'</head>' in data else b'<main>'
                        data=data.replace(anchor,late_tags+b'<link rel="stylesheet" href="/_psn-v1-unit8-worked.css"><script src="/_psn-v1-unit8-worked.js" defer></script>'+anchor,1)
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
