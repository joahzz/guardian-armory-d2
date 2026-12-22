# Rebuilds weapons.json and the weapon/perk image sheets when Bungie's game data changes.
import sys,os,json,re,urllib.request,urllib.error,concurrent.futures as cf
sys.path.insert(0,os.path.dirname(__file__))
import manifest,sources,champs
from manifest import L
from PIL import Image
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')+'/';O=ROOT+'img/'
R=os.environ.get('D2RAW') or ROOT+'.cache/raw/'
J=ROOT+'weapons.json';old=json.load(open(J)) if os.path.exists(J) else {}
ver=os.environ.get('D2VER') or manifest.api('/Destiny2/Manifest/')['version']
if old.get('v')==ver and not os.environ.get('D2FORCE'):print('weapons up to date',ver);sys.exit(0)
I=L('DestinyInventoryItemDefinition');P=L('DestinyPlugSetDefinition');DT=L('DestinyDamageTypeDefinition')
SP=L('DestinySandboxPerkDefinition');S=L('DestinyStatDefinition');G=L('DestinyStatGroupDefinition');CO=L('DestinyCollectibleDefinition')
SN=['Rounds Per Minute','Draw Time','Charge Time','Impact','Blast Radius','Velocity','Range','Shield Duration','Guard Resistance','Charge Rate','Guard Endurance','Swing Speed','Accuracy','Stability','Handling','Reload Speed','Aim Assistance','Zoom','Airborne Effectiveness','Ammo Generation','Recoil Direction','Magazine','Ammo Capacity']
def si(h):
  n=S.get(str(h),{}).get('displayProperties',{}).get('name','')
  return SN.index(n) if n in SN else -1
PERKS=4241085061; INTR=3956125808
def nm(h): return I.get(str(h),{}).get('displayProperties',{}).get('name','')
clean=lambda x:re.sub(r'^Source:\s*','',re.sub(r'\s+',' ',x or '').strip())
bad=lambda x:not x or x.startswith('Random Perks')
SRCN={}
for c in CO.values():
  x=clean(c.get('sourceString'))
  if not bad(x):SRCN.setdefault(c['displayProperties'].get('name'),x)
def src(d):
  x=clean(CO.get(str(d.get('collectibleHash')),{}).get('sourceString'))
  return SRCN.get(d['displayProperties']['name'],'') if bad(x) else x
best={};hascol=set()
for d in I.values():
  if d.get('itemType')!=3 or d.get('redacted'): continue
  n=d.get('displayProperties',{}).get('name')
  t=d.get('inventory',{}).get('tierTypeName')
  if not n or t not in('Legendary','Exotic'): continue
  if 3109687656 in d.get('itemCategoryHashes',[]): continue  # dummies
  s=d.get('sockets')
  if not s: continue
  if d.get('collectibleHash'):hascol.add(n)
  k=n
  if k not in best or d.get('index',0)>best[k].get('index',0): best[k]=d
# newest copy of each weapon, even if only an older copy is in Collections (reprised raid weapons etc.)
best={k:v for k,v in best.items() if k in hascol}
perks={}
def addp(h):
  p=I.get(str(h))
  if not p: return None
  dn=p['displayProperties']
  if str(h) not in perks:
    desc=dn.get('description','')
    m=[[si(x['statTypeHash']),x['value']] for x in p.get('investmentStats',[]) if not x.get('isConditionallyActive') and si(x['statTypeHash'])>=0 and x['value']]
    perks[str(h)]=[dn['name'],re.sub(r'\s+',' ',desc)[:400],p.get('itemTypeDisplayName',''),m]
  return str(h)
out=[]
def stats(d):
  st=d.get('stats',{});g=G.get(str(st.get('statGroupHash')),{})
  r=[]
  for x in g.get('scaledStats',[]):
    i=si(x['statHash']);v=st.get('stats',{}).get(str(x['statHash']),{}).get('value')
    if i>=0 and v is not None: r.append([i,v])
  return r
for d in best.values():
  s=d['sockets']; E=s['socketEntries']
  cats={c['socketCategoryHash']:c['socketIndexes'] for c in s.get('socketCategories',[])}
  frame=''
  for i in cats.get(INTR,[]):
    frame=nm(E[i].get('singleInitialItemHash'))
  cols=[]
  for i in cats.get(PERKS,[]):
    e=E[i]
    ps=e.get('randomizedPlugSetHash') or e.get('reusablePlugSetHash')
    hs=[]
    if ps and str(ps) in P:
      hs=[x['plugItemHash'] for x in P[str(ps)]['reusablePlugItems'] if x.get('currentlyCanRoll',True)]
    elif e.get('singleInitialItemHash'):
      hs=[e['singleInitialItemHash']]
    # origin traits often sit in the socket's own list, not in a plug set
    extra=[e.get('singleInitialItemHash')]+[x['plugItemHash'] for x in e.get('reusablePlugItems',[])]
    if any('Origin' in I.get(str(h),{}).get('itemTypeDisplayName','') for h in hs+extra):
      hs=hs+[h for h in extra if h and h not in hs]
    seen={};col=[]
    for h in hs:
      p=I.get(str(h))
      if not p or not p['displayProperties'].get('name'): continue
      pc=p.get('plug',{}).get('plugCategoryIdentifier','')
      if 'tracker' in pc or 'shader' in pc or 'masterwork' in pc: continue
      tn=p.get('itemTypeDisplayName','')
      name=p['displayProperties']['name']
      if name in seen or name.startswith('Empty '): continue
      if tn.startswith('Enhanced'): continue
      seen[name]=1; col.append(addp(h))
    # Bungie's shared barrel/magazine sets also list shotgun-only perks (Full Choke, Rifled Barrel,
    # Assault Mag...) on every weapon; they can't roll on anything but shotguns, so drop them there.
    if d.get('itemTypeDisplayName')!='Shotgun':
      col=[q for q in col if not (perks[q][2] in('Barrel','Magazine') and re.search(r'shotgun|pellet|spread',perks[q][1],re.I))]
    if col: cols.append(col)
  out.append({'h':d['hash'],'n':d['displayProperties']['name'],'t':d.get('itemTypeDisplayName',''),
   'r':1 if d['inventory']['tierTypeName']=='Exotic' else 0,
   'e':DT.get(str(d.get('defaultDamageTypeHash')),{}).get('displayProperties',{}).get('name',''),
   'a':d.get('equippingBlock',{}).get('ammoType',0),'f':frame,'p':cols,
   's':stats(d),
   'x':re.sub(r'\s+',' ',d.get('flavorText',''))[:240],
   'o':src(d)})
out.sort(key=lambda w:w['n'])
# where to get it today
now=sources.build({w['n'] for w in out},L('DestinyVendorDefinition'),I,P)
for w in out:
  w['o']=now(w['h'],w['n'],w['o'])
  b=champs.champ(I[str(w['h'])],w['f'],I,SP)
  if b:w['b']=b  # champion it stuns
# origin traits: gather them from the current copy of a weapon and any newer one (newer copies can roll extra ones, e.g. Accelerated Assault)
isO=lambda h:'Origin' in I.get(str(h),{}).get('itemTypeDisplayName','') and 'Enhanced' not in I.get(str(h),{}).get('itemTypeDisplayName','')
ORG={}
for d in I.values():
  if d.get('itemType')!=3 or not d.get('sockets'):continue
  n=d.get('displayProperties',{}).get('name')
  if n not in best or d.get('index',0)<best[n].get('index',0):continue  # only this copy or newer ones
  for e in d['sockets']['socketEntries']:
    ps=e.get('randomizedPlugSetHash') or e.get('reusablePlugSetHash')
    hs=[e.get('singleInitialItemHash')]+[x['plugItemHash'] for x in e.get('reusablePlugItems',[])]+[x['plugItemHash'] for x in P.get(str(ps),{}).get('reusablePlugItems',[])]
    for h in hs:
      if h and isO(h):
        l=ORG.setdefault(n,[])
        if h not in l:l.append(h)
for w in out:
  extra=ORG.get(w['n'],[])
  if not extra:continue
  oc=next((c for c in w['p'] if any('Origin' in perks[p][2] for p in c)),None)
  if oc is None:oc=[];w['p'].append(oc)
  have={perks[p][0] for p in oc}
  for h in extra:
    nm_=nm(h)
    if nm_ and nm_ not in have:oc.append(addp(h));have.add(nm_)
# images
for s in('icon','shot','perk'):os.makedirs(R+s,exist_ok=True)
jobs=[]
# art: newest copy first, then older copies if the newest has none
copies={}
for d in I.values():
  if d.get('itemType')==3:copies.setdefault(d.get('displayProperties',{}).get('name'),[]).append(d)
for n in copies:copies[n].sort(key=lambda d:-d.get('index',0))
def art(w,k):
  out_=[]
  for d in [I[str(w['h'])]]+copies.get(w['n'],[]):
    v=d['displayProperties'].get('icon') if k=='icon' else d.get('screenshot')
    if v and 'missing_icon' not in v and v not in out_:out_.append(v)
  return out_
for w in out:
  ic=art(w,'icon');sh=art(w,'shot')
  if ic:jobs.append((ic,R+'icon/%d.jpg'%w['h']))
  if sh:jobs.append((sh,R+'shot/%d.jpg'%w['h']))
for h in perks:
  ic=I[h]['displayProperties'].get('icon')
  if ic:jobs.append((ic,R+'perk/%s.png'%h))
def get(j):
  us,f=j
  if isinstance(us,str):us=[us]
  if os.path.exists(f) and os.path.getsize(f)>0:return 0
  for u in us:
    for a in range(3):
      try:urllib.request.urlretrieve('https://www.bungie.net'+u,f);return 0
      except urllib.error.HTTPError as e:
        if e.code==404:break
      except Exception:pass
  return 1
with cf.ThreadPoolExecutor(16) as ex:fails=sum(ex.map(get,jobs))
print(len(jobs),'images',fails,'failed')
for k in range(0,len(out),100):
  sh=Image.new('RGB',(960,960),(20,20,24))
  for j,w in enumerate(out[k:k+100]):
    f=R+'icon/%d.jpg'%w['h']
    if os.path.exists(f):sh.paste(Image.open(f).convert('RGB').resize((96,96)),((j%10)*96,(j//10)*96))
  sh.save(O+'i%d.webp'%(k//100),quality=80)
for i,w in enumerate(out):w['i']=i
os.makedirs(O+'g',exist_ok=True)
for f in os.listdir(O+'g'):os.remove(O+'g/'+f)
withshot=[w for w in out if os.path.exists(R+'shot/%d.jpg'%w['h'])]
for k in range(0,len(withshot),4):
  sh=Image.new('RGB',(1600,900),(20,20,24))
  for j,w in enumerate(withshot[k:k+4]):
    sh.paste(Image.open(R+'shot/%d.jpg'%w['h']).convert('RGB').resize((800,450)),((j%2)*800,(j//2)*450));w['g']=[k//4,j]
  sh.save(O+'g/%d.jpg'%(k//4),quality=70,optimize=True)
ks=list(perks);C=30;rows=(len(ks)+C-1)//C
sh=Image.new('RGBA',(C*48,rows*48),(0,0,0,0))
for i,h in enumerate(ks):
  f=R+'perk/%s.png'%h
  if os.path.exists(f):sh.paste(Image.open(f).convert('RGBA').resize((48,48)),((i%C)*48,(i//C)*48))
  perks[h].append(i)
sh.save(O+'p.webp',quality=85)
# craftable: 1 = this version, 2 = an older version of it
outs=set(v['crafting']['outputItemHash'] for v in I.values() if v.get('crafting',{}).get('outputItemHash'))
cnames={I.get(str(h),{}).get('displayProperties',{}).get('name') for h in outs}
for w in out:
  if w['h'] in outs:w['c']=1
  elif w['n'] in cnames:w['c']=2
# season watermarks (the little emblem in the icon's corner)
os.makedirs(O+'wm',exist_ok=True);WM=[]
for w in out:
  u=I[str(w['h'])].get('iconWatermark')
  if not u:continue
  f=u.rsplit('/',1)[-1]
  if f not in WM:
    WM.append(f)
    if not os.path.exists(O+'wm/'+f):
      try:urllib.request.urlretrieve('https://www.bungie.net'+u,O+'wm/'+f)
      except Exception:pass
  w['wm']=WM.index(f)
# older copies of the same weapon point to the copy shown (keeps saved rolls working after a reprise)
AL={}
for w in out:
  for d in copies.get(w['n'],[]):
    if d['hash']!=w['h']:AL[str(d['hash'])]=w['h']
import time
json.dump({'w':out,'p':perks,'sn':SN,'pc':[C,rows],'wm':WM,'al':AL,'b':int(time.time()),'v':ver},open(J,'w'),separators=(',',':'))
print(len(out),'weapons',len(perks),'perks')
