"""Narrow display-only corrections layered on the exact previously reviewed Unit 6 renderer."""
from pathlib import Path
from hashlib import sha256
import sys
PIN="6aba0141f6e8d5e4377ae72ba7f4db98b4e067fc562aaff4ce5e3189bd4fbfc5"
src=Path(sys.argv[1]).read_bytes()
assert sha256(src).hexdigest()==PIN,"Unexpected prior Unit 6 variant renderer"
s=src.decode()
def change(old,new):
    global s
    assert s.count(old)==1,old
    s=s.replace(old,new)
change("  const p = (x,unit) => '('+v(x,unit)+')';",
"""  const p = (x,unit) => '('+v(x,unit)+')';
  // Keep extra digits only in the cancellation operands; no solver rounding changes.
  const pressureOperand = x => String(Number(x.toPrecision(12)));""")
change("""        'Apply each absolute reference separately: p_A,abs = '+p(x.pa,'kPa')+' + '+p(x.refA,'kPa')+' = '+v(A,'kPa absolute')+'; p_B,abs = '+p(x.pb,'kPa')+' + '+p(x.refB,'kPa')+' = '+v(B,'kPa absolute')+'.',
        'Form A minus B before converting: Δp = ['+p(A,'kPa')+' − '+p(B,'kPa')+']'+kpaToPa+' ≈ '+v(d,'Pa')+'.',""",
"""        'Apply each absolute reference separately: p_A,abs = ('+pressureOperand(x.pa)+' + '+pressureOperand(x.refA)+') kPa ≈ '+pressureOperand(A)+' kPa absolute; p_B,abs = ('+pressureOperand(x.pb)+' + '+pressureOperand(x.refB)+') kPa ≈ '+pressureOperand(B)+' kPa absolute.',
        'Subtract before rounding: Δp = [('+pressureOperand(A)+' kPa) − ('+pressureOperand(B)+' kPa)]'+kpaToPa+' ≈ '+v(d,'Pa')+'. The result table rounds the individual pressures for display.',""")
change("  function graphPanel(graph, id) {","  function graphPanel(graph, id, key) {")
change("""    art.append(tick(left,174,number(xmin),'start'),tick(right,174,number(xmax),'end'),
      tick(left-5,top+5,number(ymax),'end'),tick(left-5,bottom,number(ymin),'end'));""",
"""    const lowTick=key==='equal-pressure-head' && ymin>0 && ymin<=2e-7 ? '≈ 0' : number(ymin);
    art.append(tick(left,174,number(xmin),'start'),tick(right,174,number(xmax),'end'),
      tick(left-5,top+5,number(ymax),'end'),tick(left-5,bottom,lowTick,'end'));""")
change("el('h3','Graph'),graphPanel(answer.graph,id));","el('h3','Graph'),graphPanel(answer.graph,id,key));")
Path('unit6-models.precision.js').write_text(s,encoding='utf-8')
