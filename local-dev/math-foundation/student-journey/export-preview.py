"""Optional standalone review copy. The repo source remains independently runnable."""
from pathlib import Path
from hashlib import sha256
from base64 import b64encode
import argparse
p=argparse.ArgumentParser()
root=Path(__file__).resolve().parent
p.add_argument('--logo',type=Path,default=root/'../../../assets/branding/physics-with-sir-najam-logo.png')
p.add_argument('--out',type=Path,required=True)
a=p.parse_args()
logo=a.logo.read_bytes()
assert sha256(logo).hexdigest()=='bafb88935f836e6ae8bec675cf6571445d2da3780566fae48418f3e8f8baab3a','Unexpected brand asset bytes'
text=(root/'index.template').read_text().replace("img-src 'self'; style-src 'self'; script-src 'self';","img-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline';")
text=text.replace('../../../assets/branding/physics-with-sir-najam-logo.png','data:image/png;base64,'+b64encode(logo).decode())
text=text.replace('<link rel="stylesheet" href="./journey.css">','<style>\n'+(root/'journey.css').read_text()+'</style>')
for name in ("catalogue-fixture.js","catalogue-bridge.js","revision-plan.js","transfer-session.js","v1-lab-index-data.js","v1-lab-catalogue.js"):
    text=text.replace(f'<script src="./{name}"></script>',"")
for source in ('learning-rules.js','v1-challenges.js','portal-cohort.js','journey-ui.js','v1-mobile-nav.js'):
    js=(root/source).read_text()
    assert '</script' not in js.lower()
    text=text.replace(f'<script src="./{source}"></script>','<script>\n'+js+'</script>')
with a.out.open('x',encoding='utf-8') as fd:fd.write(text)
