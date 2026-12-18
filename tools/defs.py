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
json.dump({'seals':seals,'col':col},open(OUT+'defs.json','w'),separators=(',',':'),ensure_ascii=False)
print('seals',len(seals),'col',len(col))
