"""Exact-input R1 presentation fixes; no activation or publication authority."""
import hashlib
import json

def swap(s,old,new):
 if s.count(old)!=1:raise ValueError(old[:160])
 return s.replace(old,new)
interface='numerical-laboratory/interface/interface.js'
def view(s):
 anchor="function selectActivity(item, focus = false)"
 d={
 'lab-phys11-u02-ex02':'Instantaneous power · force–velocity orientation',
 'lab-phys11-u02-as02':'Signed scalar projections · vector orientation',
 'lab-phys11-u02-as03':'Cross-product magnitude · vector orientation',
 'lab-phys11-u02-np03':'Dot and cross-product magnitudes · vector orientation',
 'lab-phys11-u03-original-alt12':'Launch speed · selected vs original',
 'lab-phys11-u03-original-alt13':'Horizontal distance · selected vs original',
 'lab-phys11-u03-original-alt14':'Slowing time (trial one) · selected vs original',
 'lab-phys11-u03-original-alt15':'Drop height · selected vs original',
 'lab-phys11-u03-original-alt17':'Glider A lab-frame velocity (trial A) · signed values in table',
 'lab-phys11-u03-original-alt18':'Acceleration · selected vs original',
 'lab-phys11-u04-original-alt18':'Theatre spotlight · angular sweep versus arc length',
 'lab-phys11-u04-original-alt19':'Rolling workshop cart · stopping distance',
 'lab-phys11-u04-original-alt20':'Ceramic-wheel slowdown · revolutions until stop',
 'lab-phys11-u04-original-alt23':'Braking a uniform disk · stopping time',
 'lab-phys11-u04-original-alt24':'Unequal calibration loads · angular acceleration',
 'lab-phys11-u04-original-alt25':'Paint platform · radial acceleration',
 'lab-phys11-u05-original-alt02':'Stopping distance · selected vs original',
 }
 s=swap(s,anchor,'const lessonPlotLabels=Object.freeze('+json.dumps(d,ensure_ascii=False)+');\n\n'+anchor)
 return swap(s,"'plot-title': extension ? extension.title : method ? (method.dimensional ? 'Dimensional exponent table' : 'Powers-of-ten comparison') : batch ? batch[2] : model.plot,", "'plot-title': lessonPlotLabels[item.id] ?? (extension ? extension.title : method ? (method.dimensional ? 'Dimensional exponent table' : 'Powers-of-ten comparison') : batch ? batch[2] : model.plot),")
def vectors(s):
 s=swap(s,"    text('plot-value', comparison);","""    const relationReadouts={
      'vector-power':v=>'P = '+f(v.dot)+' W',
      'vector-projections':v=>'A onto B: '+show(v.aOnB)+' '+operandUnit('ax')+' · B onto A: '+show(v.bOnA)+' '+operandUnit('bx'),
      'vector-cross-magnitude':v=>'|A×B| = '+f(v.crossMagnitude)+' '+productUnit('a','b'),
      'vector-product-magnitudes':v=>'|A·B| = '+f(Math.abs(v.dot))+' · |A×B| = '+f(v.crossMagnitude)+' '+productUnit('a','b')
    };
    const relation=relationReadouts[item.model];
    text('plot-value', relation ? relation(value) : comparison);""")
 return swap(s,"    text('legend', 'The table compares the selected calculation with the original values.');", "    text('legend', relation ? 'The orientation sketch has no quantity axis. See the calculated values above and in the numerical table.' : 'The table compares the selected calculation with the original values.');")
def motion(s):
 needle="""        views.plot([], [[1,Math.abs(value),'nominal'],[2,Math.abs(originalValue),'reference']], [0,4,ceiling],
          '1: calculation · 2: original', 'Magnitude (' + unit + ')',
          label + ' magnitude in ' + unit + '. Signed numerical results are in the adjacent table.');"""
 return swap(s,needle,needle.replace("'Magnitude (' + unit + ')'","label + ' magnitude (' + unit + ')'"))
def rotation(s):
 s=swap(s,"text(100,184,'Lighthouse pointer',12,ink,'middle');","text(100,184,item.id==='lab-phys11-u04-original-alt18'?'Theatre spotlight':'Lighthouse pointer',12,ink,'middle');")
 s=swap(s,"text(100,184,'Rotor',12,ink,'middle');","text(100,184,Object.hasOwn(p,'r')?'Rolling cart wheel':Object.hasOwn(p,'elapsed')?'Ceramic wheel':'Rotor',12,ink,'middle');")
 s=swap(s,"      const input=item.inputs[0], [name,value,unit]=current.results[0];",
   """      const plotRow=({'lab-phys11-u04-original-alt18':1,'lab-phys11-u04-original-alt19':4,
        'lab-phys11-u04-original-alt20':2,'lab-phys11-u04-original-alt24':1})[item.id] ?? 0;
      const input=item.inputs[0], [name,value,unit]=current.results[plotRow];""")
 s=swap(s,"const previous=original.results[0][1];","const previous=original.results[plotRow][1];")
 return swap(s,"calculate({...current.inputs,[input.id]:x}).results[0][1]","calculate({...current.inputs,[input.id]:x}).results[plotRow][1]")
def elast(s,path):
    s=swap(s,'Back to Unit 7 Numerical Laboratory</a></nav>','Back to Unit 7 Numerical Laboratory</a> · <a href="#graphs">Jump to graphs and data tables</a></nav>')
    if path == 'portal/unit-07-lab-pedestal.html':
        return swap(s,'<div id="graphs"></div>','<div id="graphs" tabindex="-1" aria-label="Graphs and data tables"></div>')
    s=swap(s,'<h1>Unit 7: Physics of Solids</h1>','<p class="unit-context">Grade XI · Unit 7: Physics of Solids</p><h1 id="title"></h1>')
    s=swap(s,'<h2 id="title"></h2>','')
    return swap(s,'<section id="graphs" aria-label','<section id="graphs" tabindex="-1" aria-label')

PINS = json.loads(r'''{
  "numerical-laboratory/interface/interface.js": {
    "privateDraft": "1973ebc6ac0ed831c94e3a17e8d4bb713b1ebdf2451a95817a8adf3278057102",
    "signedBaseline": "c2c28d96826f7799f8a5d3fce9042955f538ed1976a6239a2bbfd5c82298c6d9"
  },
  "numerical-laboratory/motion-review.js": {
    "privateDraft": "70a6eb24eb0bec3b593570606bb0b0af15a3b6717e57049db38c97196124dd92",
    "signedBaseline": "5a02fc6a943b953265934dd624e51506d768d98623ec5eec4de7e14ebe8d50c7"
  },
  "numerical-laboratory/rotation-practice.js": {
    "privateDraft": "d6ebfe92d2a4033a5f263506262aacc840e5afe45a47ef68b2ea0336d4edaaf8",
    "signedBaseline": "1d43cceeeab48270b3e5e4a9d5e374b8bdd439148c503a8fb94959e66a7ac27f"
  },
  "numerical-laboratory/vectors.js": {
    "privateDraft": "e6ca2eb05004fad95902b388b34aae47bd65e6937409013815bac3513413b133",
    "signedBaseline": "97a9801bbd18c6475f6d2026b4789afbebf4e92bcd510069fbf44e799b5ae965"
  },
  "portal/unit-07-lab-axial-stress.html": {
    "privateDraft": "4cf78393f27198a4b1c12e7802ba4ddb92d5b12afd9ad5710e099b0930e5ede0",
    "signedBaseline": "abf155d75916b39e668e44b7269fc9f3ceadc48c679d51f04e84332372144b0b"
  },
  "portal/unit-07-lab-pedestal.html": {
    "privateDraft": "50ea952da1fcb23519129a7891b03f1e507265915ec2cda592c7e43e124fda2e",
    "signedBaseline": "5f8e19c32081607ae5b30081db074c3e462356e042ff2e76d9d379d463784bc0"
  },
  "portal/unit-07-lab-pr01.html": {
    "privateDraft": "4d3cb643538b7d0144785bb32641670c9bb4b9f376f45d30c28025d606fbb47a",
    "signedBaseline": "0cbaa188142dbce0d3b4f313ae24f5cd34f918ecc9538c945a706c77ac2d94ec"
  },
  "portal/unit-07-lab-pr02.html": {
    "privateDraft": "67aef81675a94febde0eecfc1dd450b21fab1b02e87daa75cedc2f954d8e722b",
    "signedBaseline": "422fa0bb043808341f1c80ad8a17bf2b4c35a731c226e67619ba70bba9be086d"
  },
  "portal/unit-07-lab-simple-shear.html": {
    "privateDraft": "ed2a3eb57c9cc1f5042be53426531b7205fb28a8662a7e2c668c6f9facf767fd",
    "signedBaseline": "660bc2aaeae0354edba8c9731109030e41a01a10394371467aa418f10364a61e"
  },
  "portal/unit-07-lab-stress-energy.html": {
    "privateDraft": "19255baa3bffc76d8f504cd9a9537e2600e34644ad153ac6ec31a828d1863819",
    "signedBaseline": "cc208d445c0013843884ecba20b93649093e6345d52bcffbb1d150f43464579b"
  },
  "portal/unit-07-lab-two-wires.html": {
    "privateDraft": "2e696aea36285615d05416819ab52c2f00cda688a24a69548db30e769073d62c",
    "signedBaseline": "ed11d137064e4c42bc18d6c2ec7eb2d0d915da4d0fdadc685049fe5de6b8e5bb"
  }
}
''')


def apply_presentation_corrections(files):
    """Return just 11 verified replacement assets; do not mutate the input mapping.

    Call only after the existing independently verified signed predecessor checks.
    This is not a generic patch or a runtime path allowlist.
    """
    transform = {
        interface: view,
        'numerical-laboratory/vectors.js': vectors,
        'numerical-laboratory/motion-review.js': motion,
        'numerical-laboratory/rotation-practice.js': rotation,
    }
    changes = {}
    for path, pins in PINS.items():
        before = files.get(path)
        if not isinstance(before, bytes) or hashlib.sha256(before).hexdigest() != pins['signedBaseline']:
            raise ValueError('Presentation input pin mismatch: ' + path)
        source = before.decode('utf-8')
        after = (transform[path](source) if path in transform else elast(source,path)).encode('utf-8')
        if hashlib.sha256(after).hexdigest() != pins['privateDraft']:
            raise ValueError('Presentation output pin mismatch: ' + path)
        changes[path] = after
    return changes
