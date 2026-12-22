# Builds defs.json: the seal list and exotic collection list (no player data).
# Progress is filled in live in the browser after Bungie sign-in.
import sys,os,json;sys.path.insert(0,os.path.dirname(__file__))
from manifest import L,api
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')+'/'
try:root=api('/Settings/')['destiny2CoreSettings']['sealsRootNodeHash']
except Exception:root=616318467
I=L('DestinyInventoryItemDefinition');PN=L('DestinyPresentationNodeDefinition');RD=L('DestinyRecordDefinition');CO=L('DestinyCollectibleDefinition')
CLS={0:'Titan',1:'Hunter',2:'Warlock'}
def title(h):
  t=(RD.get(str(h),{}).get('titleInfo') or {}).get('titlesByGender',{});return t.get('Male') or t.get('Female')
seals=[]
def walk(n):
  for ch in n['children']['presentationNodes']:
    cn=PN.get(str(ch['presentationNodeHash']))
    if not cn:continue
    if cn.get('completionRecordHash'):
      cr=cn['completionRecordHash'];dp=cn['displayProperties']
      seals.append({'n':dp['name'],'t':title(cr),'d':dp.get('description',''),'ic':dp.get('icon'),'cr':cr,
        'kids':[x['recordHash'] for x in cn['children']['records']],'gt':(RD.get(str(cr),{}).get('titleInfo') or {}).get('gildingTrackingRecordHash')})
    elif cn['children']['presentationNodes']:walk(cn)
walk(PN[str(root)])
col=[]
for h,cd in CO.items():
  it=I.get(str(cd.get('itemHash')),{})
  if it.get('inventory',{}).get('tierTypeName')!='Exotic' or it.get('itemType') not in(2,3) or it.get('redacted'):continue
  col.append({'h':int(h),'n':it['displayProperties'].get('name'),'k':'Weapon' if it['itemType']==3 else CLS.get(it.get('classType'),'Armor'),
    't':it.get('itemTypeDisplayName',''),'src':cd.get('sourceString',''),'ic':it['displayProperties'].get('icon')})
col.sort(key=lambda x:(x['k'],x['n']))
# raids and dungeons: activity hash -> [name, 'r' raid / 'd' dungeon], for clear counts
import re
A=L('DestinyActivityDefinition');act={};kind={}
for ah,a in A.items():
  ms=set(a.get('activityModeTypes') or [])|{a.get('directActivityModeType')};t=a.get('activityTypeHash')
  k='r' if (4 in ms or t==2043403989) else 'd' if (82 in ms or t==608898761) else None
  n=re.sub(r'\s*\(Epic\)$','',re.split(r':',a['displayProperties'].get('name') or '')[0].strip())
  if not k or not n or n.startswith('Featured '):continue
  if n=='Pantheon':n='The Pantheon'
  act[ah]=n;kind[n]='r' if 'r' in (k,kind.get(n)) else k
act={ah:[n,kind[n]] for ah,n in act.items()}
# seasons: watermark icon -> season number (from DIM's open data), plus season names, for the vault's season filter
wms={};sns={}
try:
  import urllib.request
  wm=json.load(urllib.request.urlopen('https://raw.githubusercontent.com/DestinyItemManager/d2-additional-info/master/output/watermark-to-season.json'))
  wms={k.rsplit('/',1)[-1].split('.')[0]:v for k,v in wm.items()}
  for sd in L('DestinySeasonDefinition').values():
    n=sd.get('seasonNumber')
    if n:sns[n]=sd['displayProperties'].get('name') or ('Red War' if n==1 else 'Season %d'%n)
except Exception as e:print('seasons skipped',e)
try:vmax=L('DestinyInventoryBucketDefinition')['138197802']['itemCount']
except Exception:vmax=0
# in-game loadout names, icons and colours
ld={}
try:
  ld={'n':{h:x['name'] for h,x in L('DestinyLoadoutNameDefinition').items() if x.get('name')},
      'i':{h:x['iconImagePath'] for h,x in L('DestinyLoadoutIconDefinition').items() if x.get('iconImagePath')},
      'c':{h:x['colorImagePath'] for h,x in L('DestinyLoadoutColorDefinition').items() if x.get('colorImagePath')}}
except Exception as e:print('loadouts skipped',e)
# mods.json: subclass abilities, aspects, fragments and armor mods -> [name, icon, kind]
KIND=[('supers','Super'),('aspects','Aspect'),('totems','Aspect'),('fragments','Fragment'),('trinkets','Fragment'),('grenades','Grenade'),('melee','Melee'),('class_abilities','Class ability'),('movement','Jump')]
mods={}
for h,x in I.items():
  pc=(x.get('plug') or {}).get('plugCategoryIdentifier','');dp=x.get('displayProperties',{});n=dp.get('name','')
  if not n or n.startswith('Empty ') or n.endswith('Socket') or 'Deprecated' in (x.get('itemTypeDisplayName') or ''):continue
  k=next((v for q,v in KIND if q in pc.split('.')),None) or ('Mod' if pc.startswith('enhancements.') else None)
  if k:mods[h]=[n,dp.get('icon',''),k]
json.dump(mods,open(OUT+'mods.json','w'),separators=(',',':'),ensure_ascii=False)
print('mods',len(mods))
# extra.json: loaded only when a page needs it. Single triumphs, armor sets and PvP map names
tri={}
try:troot=api('/Settings/')['destiny2CoreSettings']['activeTriumphsRootNodeHash']
except Exception:troot=1163735237
def twalk(h,seen=set()):
  n=PN.get(str(h))
  if not n or h in seen:return
  seen.add(h)
  for r in n['children']['records']:
    x=RD.get(str(r['recordHash']));dp=(x or {}).get('displayProperties',{})
    if x and dp.get('name') and not x.get('redacted') and 'Catalyst' not in (x.get('recordTypeName') or ''):tri[r['recordHash']]=[dp['name'],dp.get('description','')]
  for c in n['children']['presentationNodes']:twalk(c['presentationNodeHash'])
twalk(troot)
sets=[]
try:
  SP=L('DestinySandboxPerkDefinition')
  for x in L('DestinyEquipableItemSetDefinition').values():
    if not x['displayProperties'].get('name'):continue
    sp=[[q['requiredSetCount'],*(SP.get(str(q['sandboxPerkHash']),{}).get('displayProperties',{}).get(k,'') for k in('name','description'))] for q in x.get('setPerks',[])]
    sets.append([x['displayProperties']['name'],x['setItems'],sp])
except Exception as e:print('sets skipped',e)
maps={h:a['displayProperties']['name'] for h,a in A.items() if a['displayProperties'].get('name') and (5 in (a.get('activityModeTypes') or []) or a.get('directActivityModeType')==5)}
json.dump({'tri':tri,'sets':sets,'maps':maps},open(OUT+'extra.json','w'),separators=(',',':'),ensure_ascii=False)
print('triumphs',len(tri),'sets',len(sets),'maps',len(maps))
json.dump({'seals':seals,'col':col,'act':act,'wms':wms,'sns':sns,'vmax':vmax,'ld':ld},open(OUT+'defs.json','w'),separators=(',',':'),ensure_ascii=False)
print('seals',len(seals),'col',len(col),'activities',len(act))
