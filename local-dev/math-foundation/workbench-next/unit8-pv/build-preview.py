"""Review-only shell overlay for a published Unit 8 companion; leaves engine byte-identical."""
import argparse
from hashlib import sha256
from pathlib import Path
p=argparse.ArgumentParser(description=__doc__)
p.add_argument('run14',type=Path);p.add_argument('output',type=Path)
a=p.parse_args()
src=a.run14/'portal/unit-08-lab-pv-paths.html'
raw=src.read_bytes()
assert sha256(raw).hexdigest()=='5ddc5b2b854dbdd54e53081ace7cc44d3fa23e4f23edf301f969042f8c1ac47f'
out=a.output.resolve()
assert not out.is_relative_to(a.run14.resolve()) and not out.exists()
s=raw.decode()
assert s.count('<script>')==s.count('</script>')==1
assert s.count('<main>')==1
read=lambda name:Path(__file__).with_name(name).read_text()
s=s.replace('<main>','<style>'+read('cohort.css')+'</style><main>')
s=s.replace('</script>','</script><script>'+read('cohort.js')+'</script>')
assert s.split('<script>',1)[1].split('</script>',1)[0]==raw.decode().split('<script>',1)[1].split('</script>',1)[0]
out.parent.mkdir(parents=True,exist_ok=True)
with out.open('x',encoding='utf-8',newline='\n') as f:f.write(s)
