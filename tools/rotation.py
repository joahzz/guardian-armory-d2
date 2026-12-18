# Builds rotation.json + images. Usage: D2KEY=<key> python3 -I rotation.py
import sys,os;sys.path.insert(0,os.path.dirname(__file__));from manifest import L
import json,os,urllib.request,io,datetime
from PIL import Image
K=os.environ['D2KEY'];OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')+'/'
def api(p):
  q=urllib.request.Request('https://www.bungie.net/Platform'+p,headers={'X-API-Key':K})
  r=json.load(urllib.request.urlopen(q));assert r['ErrorCode']==1,r.get('Message');return r['Response']
def img(u,f,size,fmt='JPEG'):
  if os.path.exists(OUT+f):return f
  b=urllib.request.urlopen('https://www.bungie.net'+u).read();im=Image.open(io.BytesIO(b))
  im=im.convert('RGB');im.thumbnail(size);im.save(OUT+f,fmt,quality=72);return f
A=L('DestinyActivityDefinition');O=L('DestinyObjectiveDefinition');M=L('DestinyMilestoneDefinition')
I=L('DestinyInventoryItemDefinition');V=L('DestinyVendorDefinition')
ms=api('/Destiny2/Milestones/')
raids=[];end=None;start=None
for h,m in ms.items():
  md=M.get(h,{})
  acts=m.get('activities',[])
  if not acts:continue
  a0=A.get(str(acts[0]['activityHash']),{})
  if a0.get('activityTypeHash')!=2043403989 and 'raid' not in (a0.get('pgcrImage') or ''):continue
  end=end or m.get('endDate');start=start or m.get('startDate')
  name=md.get('displayProperties',{}).get('name') or a0['displayProperties']['name'].split(':')[0]
  modes=[A[str(a['activityHash'])]['displayProperties']['name'].split(': ')[-1] if ':' in A[str(a['activityHash'])]['displayProperties']['name'] else 'Standard' for a in acts]
  feat=any(O.get(str(c),{}).get('displayProperties',{}).get('name')=='Weekly Raid Challenge' for a in acts for c in a.get('challengeObjectiveHashes',[]))
  pg=a0.get('pgcrImage')
  raids.append({'n':name,'f':feat,'m':modes,'d':a0['displayProperties'].get('description',''),
    'img':img(pg,'img/r/%s.jpg'%h,(720,400)) if pg else None,'o':m.get('order',0)})
raids.sort(key=lambda r:(not r['f'],r['n']))
pv=api('/Destiny2/Vendors/?components=400,402')
xur=None
for vh,v in pv['vendors']['data'].items():
  if V.get(vh,{}).get('displayProperties',{}).get('name')!='Xûr':continue
  items=[]
  for s in pv['sales']['data'][vh]['saleItems'].values():
    it=I.get(str(s['itemHash']),{});c=s.get('costs',[])
    if not c or not it.get('displayProperties',{}).get('name'):continue
    ic=it['displayProperties'].get('icon')
    items.append({'n':it['displayProperties']['name'],'t':it.get('itemTypeDisplayName',''),'r':it.get('inventory',{}).get('tierTypeName',''),
      'c':[[I.get(str(x['itemHash']),{}).get('displayProperties',{}).get('name',''),x['quantity']] for x in c],
      'img':img(ic,'img/r/x%d.jpg'%s['itemHash'],(96,96)) if ic else None,'h':s['itemHash']})
  xur={'n':'Xûr','sub':V[vh]['displayProperties'].get('subtitle',''),'next':v.get('nextRefreshDate'),'items':items}
# ---- dungeons + nightfall from the player's available activities ----
import re
MO=L('DestinyActivityModifierDefinition')
prof=api('/Destiny2/%s/Profile/%s/?components=204'%(os.environ.get('D2MTYPE','2'),os.environ['D2MID']))
av={}
for c in prof['characterActivities']['data'].values():
  for a in c['availableActivities']: av.setdefault(a['activityHash'],a)
def clean(t):
  t=t.split('\n')[0];t=re.sub(r'\{var:\d+\}%?\s*','',t);t=re.sub(r'\[[^\]]+\]\s*','',t).strip();return t[:1].upper()+t[1:]
def mods(a):
  out=[];seen=set()
  for m in a.get('modifierHashes',[]):
    md=MO.get(str(m),{}).get('displayProperties',{});n=md.get('name')
    if not n or n.endswith('Modifiers') or 'Boosts' in n: continue
    d=clean(md.get('description',''));k=(n,d[:40])
    if k in seen or any(x['n']==n and n in('Champion Foes','Shielded Foes') for x in out): continue
    seen.add(k);out.append({'n':n,'d':d,'img':img(md['icon'],'img/r/m%d.png'%m,(48,48),'PNG') if md.get('icon') else None})
  return out
dung={};nf=None
for h,a in av.items():
  ad=A.get(str(h),{});nm=ad.get('displayProperties',{}).get('name','')
  if ad.get('activityTypeHash')==608898761:
    base=nm.split(':')[0];mode=nm.split(': ')[1] if ': ' in nm else 'Standard'
    feat=any(O.get(str(x['objective']['objectiveHash']),{}).get('displayProperties',{}).get('name')=='Weekly Dungeon Challenge' for x in a.get('challenges',[]))
    d=dung.setdefault(base,{'n':base,'f':False,'m':[],'d':'','img':None})
    d['f']=d['f'] or feat;d['m'].append(mode)
    if not d['img'] and ad.get('pgcrImage') and 'placeholder' not in ad['pgcrImage']:d['img']=img(ad['pgcrImage'],'img/r/d%d.jpg'%h,(720,400))
    if not d['d']:d['d']=ad.get('originalDisplayProperties',{}).get('description') or ''
  if nm.startswith('Nightfall: '):
    nf=nf or {'n':ad['displayProperties'].get('description',''),'img':img(ad['pgcrImage'],'img/r/nf.jpg',(720,400)) if ad.get('pgcrImage') else None,'tiers':[]}
    nf['tiers'].append({'n':nm.split(': ')[1],'pl':a.get('recommendedLight'),'mods':mods(a)})
order=['Normal','Standard','Advanced','Expert','Master','Grandmaster']
for d in dung.values():d['m']=sorted(set(d['m']),key=lambda x:order.index(x) if x in order else 9)
if nf:nf['tiers'].sort(key=lambda t:order.index(t['n']) if t['n'] in order else 9)
dl=sorted(dung.values(),key=lambda d:(not d['f'],d['n']))
T=L('DestinyActivityTypeDefinition')
SKIP=('Scoring Enabled','Training Weights','Quitter','Notswap','Matchmaking','Rules','Multiplier')
cru={}
for h,a in av.items():
  ad=A.get(str(h),{});mt=ad.get('activityModeTypes') or []
  tn=T.get(str(ad.get('activityTypeHash')),{}).get('displayProperties',{}).get('name','')
  if 5 not in mt or tn not in('The Crucible','Iron Banner','Trials of Osiris') or 'Private' in ad['displayProperties'].get('name',''): continue
  mode=(ad.get('originalDisplayProperties') or ad['displayProperties']).get('name','').split(':')[0]
  ev=tn!='The Crucible';key=tn if ev else mode
  g=cru.setdefault(key,{'n':key,'ev':ev,'m':[],'d':'','img':None,'x':[]})
  g['m'].append(mode)
  if not g['d']:
    t=re.sub(r'\s+',' ',ad['displayProperties'].get('description',''))
    if ev and '—' in t:t=t[:t.index('—')].strip().strip('"').strip()
    g['d']=t
  pg=ad.get('pgcrImage')
  if not g['img'] and pg and 'placeholder' not in pg:g['img']=img(pg,'img/r/c%d.jpg'%h,(720,400))
  for m in a.get('modifierHashes',[]):
    n=MO.get(str(m),{}).get('displayProperties',{}).get('name','')
    if n and not any(k in n for k in SKIP) and not n.startswith(key) and n not in g['x']:g['x'].append(n)
tl=cru.pop('Trials of Osiris',None)
tdef=A['2723561970']
trials={'live':bool(tl),'m':tl['m'] if tl else [],'d':re.sub(r'\s+',' ',tdef['displayProperties'].get('description','')),
  'img':img('/img/destiny_content/pgcr/trials.jpg','img/r/trials.jpg',(720,400)),'x':tl['x'] if tl else []}
cl=sorted(cru.values(),key=lambda g:(not g['ev'],g['n']))
for g in cl:g['m']=sorted(set(g['m']))
out={'start':start,'end':end,'raids':raids,'dungeons':dl,'nightfall':nf,'crucible':cl,'trials':trials,'xur':xur,'updated':datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')}
json.dump(out,open(OUT+'rotation.json','w'),separators=(',',':'),ensure_ascii=False)
print(json.dumps(trials,ensure_ascii=False))
