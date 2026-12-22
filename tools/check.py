# Stops a bad daily update from reaching the site: every data file must be valid and not suddenly much smaller.
import json,os,subprocess,sys
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')+'/'
size=lambda x:sum(len(v) for v in x.values() if isinstance(v,(list,dict))) if isinstance(x,dict) else len(x)
bad=[]
for f in('weapons.json','rolls.json','perkpop.json','rotation.json','defs.json','mods.json','extra.json'):
  try:new=json.load(open(ROOT+f,encoding='utf-8'))
  except Exception as e:bad.append(f'{f}: {e}');continue
  old=subprocess.run(['git','show','HEAD:'+f],cwd=ROOT,capture_output=True)
  a,b=size(json.loads(old.stdout)) if old.returncode==0 else 0,size(new)
  if not b or (f!='rotation.json' and b<a*.8):bad.append(f'{f}: shrank from {a} to {b}')
  print(f,a,'->',b)
if bad:sys.exit('Not publishing:\n'+'\n'.join(bad))
