from pathlib import Path
def adapt(runtime):
 text=runtime.decode()
 diffs=[
 ("          }else labels(['r = '+f(p.r)+' m','τ = '", "          }else if(item.id==='lab-phys11-u04-original-alt23'&&p.speed===0)labels(['r = '+f(p.r)+' m','Already at rest','No braking interval']);\n          else labels(['r = '+f(p.r)+' m','τ = '"),
 ("if((p.torque??p.tau??p.force)>0)arrow", "if((p.torque??p.tau??p.force)>0&&!(item.id==='lab-phys11-u04-original-alt23'&&p.speed===0))arrow"),
 (":'A uniform disk rotates about its central axis. When nonzero, the arrow marks net torque and angular acceleration along the chosen axis, not a tangential force.';",":item.id==='lab-phys11-u04-original-alt23'&&p.speed===0?'The disk begins at rest. There is no modeled braking interval and no active torque or acceleration arrow.':'A uniform disk rotates about its central axis. When nonzero, the arrow marks net torque and angular acceleration along the chosen axis, not a tangential force.';"),
 ]
 for prior,new in diffs:
  assert text.count(prior)==1
  text=text.replace(prior,new,1)
 return text.encode()
