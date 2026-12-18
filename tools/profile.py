# Builds profile.json + images. Usage: D2KEY=<key> D2MID=<id> python3 -I profile.py
import sys,os;sys.path.insert(0,os.path.dirname(__file__));from manifest import L
import json,os,urllib.request,io,datetime,math
from PIL import Image
K=os.environ['D2KEY'];MID=os.environ['D2MID'];MT=os.environ.get('D2MTYPE','2')
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')+'/';S=OUT+'.cache/'
os.makedirs(OUT+'img/p',exist_ok=True)
def api(p):
  q=urllib.request.Request('https://www.bungie.net/Platform'+p,headers={'X-API-Key':K})
  r=json.load(urllib.request.urlopen(q));assert r['ErrorCode']==1,r.get('Message');return r['Response']
def fetch(u):return Image.open(io.BytesIO(urllib.request.urlopen('https://www.bungie.net'+u).read()))
def img(u,f,size,fmt='JPEG'):
  if not u:return None
  if not os.path.exists(OUT+f):
    im=fetch(u);im=im.convert('RGBA' if fmt=='PNG' else 'RGB');im.thumbnail(size);im.save(OUT+f,fmt,quality=78)
  return f
I=L('DestinyInventoryItemDefinition');PN=L('DestinyPresentationNodeDefinition');RD=L('DestinyRecordDefinition')
RA=L('DestinyRaceDefinition');CL=L('DestinyClassDefinition');CO=L('DestinyCollectibleDefinition');BK=L('DestinyInventoryBucketDefinition')
R=api('/Destiny2/%s/Profile/%s/?components=100,200,205,800,900'%(MT,MID))
p=R['profile']['data'];pr=R['profileRecords']['data']
recs=dict(pr['records'])
for c in R['characterRecords']['data'].values():
  for k,v in c['records'].items():recs.setdefault(k,v)
CLS={0:'Titan',1:'Hunter',2:'Warlock'}
def title(h):
  t=(RD.get(str(h),{}).get('titleInfo') or {}).get('titlesByGender',{});return t.get('Male') or t.get('Female')
# characters
chars=[]
eq=R['characterEquipment']['data']
SLOTS=['Kinetic Weapons','Energy Weapons','Power Weapons','Helmet','Gauntlets','Chest Armor','Leg Armor','Class Armor','Ghost','Subclass']
for cid,c in sorted(R['characters']['data'].items(),key=lambda x:x[1]['dateLastPlayed'],reverse=True):
  gear=[]
  for it in eq.get(cid,{}).get('items',[]):
    d=I.get(str(it['itemHash']),{});b=BK.get(str(it.get('bucketHash')),{}).get('displayProperties',{}).get('name','')
    if b not in SLOTS:continue
    gear.append({'s':b,'n':d.get('displayProperties',{}).get('name',''),'t':d.get('itemTypeDisplayName',''),'r':d.get('inventory',{}).get('tierTypeName',''),
      'h':it['itemHash'],'img':img(d.get('displayProperties',{}).get('icon'),'img/p/g%d.jpg'%it['itemHash'],(96,96))})
  gear.sort(key=lambda g:SLOTS.index(g['s']))
  chars.append({'c':CLS.get(c['classType'],''),'race':RA.get(str(c['raceHash']),{}).get('genderedRaceNamesByGenderHash',{}).get(str(c.get('genderHash')),'') or RA.get(str(c['raceHash']),{}).get('displayProperties',{}).get('name',''),
    'pl':c['light'],'min':int(c['minutesPlayedTotal']),'last':c['dateLastPlayed'],'title':title(c.get('titleRecordHash')) if c.get('titleRecordHash') else None,
    'em':img(c.get('emblemBackgroundPath'),'img/p/e%s.jpg'%cid[-6:],(474,96)),'gear':gear})
# seals
seals=[]
def walk(n):
  for ch in n['children']['presentationNodes']:
    cn=PN[str(ch['presentationNodeHash'])]
    if cn.get('completionRecordHash'):
      cr=str(cn['completionRecordHash']);st=recs.get(cr,{})
      obj=(st.get('objectives') or [{}])[0];prog=obj.get('progress');tot=obj.get('completionValue')
      if tot is None:
        kids=cn['children']['records'];tot=len(kids);prog=sum(1 for x in kids if not (recs.get(str(x['recordHash']),{}).get('state',4)&4))
      done=not (st.get('state',4)&4)
      gt=(RD.get(cr,{}).get('titleInfo') or {}).get('gildingTrackingRecordHash')
      gild=None
      if gt and str(gt) in recs:gild=recs[str(gt)].get('completedCount',0)
      seals.append({'n':cn['displayProperties']['name'],'t':title(cr),'p':min(prog or 0,tot or 0),'tot':tot or 0,'done':done,'gild':gild,
        'd':cn['displayProperties'].get('description',''),'img':img(cn['displayProperties'].get('icon'),'img/p/s%d.png'%cn['hash'],(96,96),'PNG')})
    elif cn['children']['presentationNodes']:walk(cn)
walk(PN[str(pr['recordSealsRootNodeHash'])])
# exotic collections
pc=R['profileCollectibles']['data']['collectibles'];cc=[v['collectibles'] for v in R['characterCollectibles']['data'].values()]
col=[];seen=set()
for h,cd in CO.items():
  it=I.get(str(cd.get('itemHash')),{})
  if it.get('inventory',{}).get('tierTypeName')!='Exotic' or it.get('itemType') not in(2,3) or it.get('redacted'):continue
  n=it['displayProperties'].get('name')
  sts=[x[h]['state'] for x in [pc]+cc if h in x]
  if not sts or all(s&4 for s in sts):continue
  own=any(not(s&1) for s in sts)
  k=(n,it.get('classType'))
  if k in seen:continue
  seen.add(k)
  col.append({'n':n,'k':'Weapon' if it['itemType']==3 else CLS.get(it.get('classType'),'Armor'),'t':it.get('itemTypeDisplayName',''),'own':own,'h':it['hash'],
    'src':cd.get('sourceString',''),'ic':it['displayProperties'].get('icon')})
col.sort(key=lambda x:(x['k'],x['n']))
# sprite for collection icons (64px, 20 per row)
C=20;rows=math.ceil(len(col)/C);sh=Image.new('RGB',(C*64,rows*64),(26,31,44))
for i,x in enumerate(col):
  f=S+'raw/col/%d.jpg'%x['h'];os.makedirs(S+'raw/col',exist_ok=True)
  if not os.path.exists(f) and x['ic']:fetch(x['ic']).convert('RGB').save(f)
  if os.path.exists(f):sh.paste(Image.open(f).resize((64,64)),((i%C)*64,(i//C)*64))
  x['i']=i;del x['ic']
sh.save(OUT+'img/p/col.webp',quality=82)
out={'name':p['userInfo'].get('bungieGlobalDisplayName','')+'#'+str(p['userInfo'].get('bungieGlobalDisplayNameCode','')).zfill(4),
 'rank':p.get('currentGuardianRank'),'score':pr.get('activeScore'),'lscore':pr.get('lifetimeScore'),'last':p.get('dateLastPlayed'),
 'chars':chars,'seals':seals,'col':col,'cs':[C,rows],'updated':datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')}
json.dump(out,open(OUT+'profile.json','w'),separators=(',',':'),ensure_ascii=False)
print(out['name'],out['rank'],out['score'],[(c['c'],c['pl'],c['title'],len(c['gear'])) for c in chars])
print('seals',len(seals),'done',[s['t'] for s in seals if s['done']])
from collections import Counter;print('col',len(col),Counter((x['k'],x['own']) for x in col))
