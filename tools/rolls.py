# Builds rolls.json: the community's recommended PvE and PvP rolls per weapon,
# from the DIM wish list "voltron" (github.com/48klocs/dim-wish-list-sources).
# Rolls are ranked by the experts' picks: a curator's first choice counts more than their
# alternatives, and lists marked as god rolls count double. Ties go to the more common traits.
import sys,os,json,re,urllib.request,collections,itertools
sys.path.insert(0,os.path.dirname(__file__))
from manifest import L
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')+'/'
URL='https://raw.githubusercontent.com/48klocs/dim-wish-list-sources/master/voltron.txt'
src=os.environ.get('D2WISH')
txt=open(src,encoding='utf-8').read() if src else urllib.request.urlopen(URL).read().decode('utf-8')
I=L('DestinyInventoryItemDefinition')
D=json.load(open(ROOT+'weapons.json'));W=D['w'];P=D['p']
byhash={w['h']:w for w in W}  # recommendations for the copy the site shows...
byname={}
for w in W:byname.setdefault(w['n'],w)
def site(h):  # ...or, for older/reissued versions, the site's weapon with the same name (perks are matched by name)
  return byhash.get(h) or byname.get(nm(h))
nm=lambda h:I.get(str(h),{}).get('displayProperties',{}).get('name','')
def kind(w,i):
  t=' '.join(P[p][2] for p in w['p'][i])
  return 'o' if 'Origin' in t else 't' if 'Trait' in t else 'b'
# perk lookup per weapon: perk name -> (column, perk hash)
look={}
def cols(w):
  if w['h'] not in look:
    m={}
    for i,c in enumerate(w['p']):
      for p in c:m.setdefault(P[p][0],(i,p))
    look[w['h']]=m
  return look[w['h']]
# blocks[(weapon hash, mode, block id)] = list of perk sets
blocks=collections.defaultdict(list);note='';bid=0;bnote={}
def mode(s):
  t=re.search(r'\|tags:([^\s|]*)',s)
  if t:
    tg=t.group(1).lower();ms={m for m in('pve','pvp') if m in tg}
    if ms:return ms
  pa=re.search(r'\(([^)]*)\)',s[:220])  # e.g. "Constructed by X (PvE PvE-Boss M+KB)"
  if pa:
    ms={m for m in('pve','pvp') if re.search(r'\b'+m,pa.group(1),re.I)}
    if ms:return ms
  ms={m for m in('pve','pvp') if re.search(r'\b'+m+r'\b',s[:200],re.I)}
  if len(ms)==2 and re.search(r'\b(not|no|avoid|bad)\b[^.]{0,20}\bpv[ep]\b',s[:300],re.I):
    ms={m for m in ms if not re.search(r'\b(not|no|avoid|bad)\b[^.]{0,20}\b'+m+r'\b',s[:300],re.I)}
  return ms
for line in txt.splitlines():
  if line.startswith('//notes:') or line.startswith('title:'):note=line;bid+=1;continue
  if not line.startswith('dimwishlist:item='):continue
  m=re.match(r'dimwishlist:item=(\d+)&perks=([\d,]+)(?:#notes:(.*))?',line)
  if not m:continue
  w=site(int(m.group(1)))
  if not w:continue
  ms=mode(m.group(3) or note)
  if m.group(3) and m.group(3)!=note:note=m.group(3);bid+=1
  cm=cols(w);got={}
  for h in m.group(2).split(','):
    x=cm.get(nm(h))
    if x:got[x[0]]=x[1]
  bnote[bid]=note
  for md in ms:blocks[(w['h'],md,bid)].append(got)
out={}
wmap={w['h']:w for w in W}
agg=collections.defaultdict(lambda:{'score':collections.Counter(),'src':collections.Counter(),'tp':collections.Counter(),'per':collections.defaultdict(collections.Counter)})
for (wh,md,b),sets in blocks.items():
  w=wmap[wh];tc=[i for i in range(len(w['p'])) if kind(w,i)=='t']
  if len(tc)<2:continue
  a,c=tc[-2],tc[-1];order=[];per=collections.defaultdict(set)
  nt=bnote.get(b,'').lower();bw=(2 if 'god' in nt else 1)*(1.5 if 'first-choice' in nt or 'first choice' in nt else .7 if re.search(r'second.choice|budget|alternative',nt) else 1)
  for s in sets:
    if a in s and c in s and (s[a],s[c]) not in order:order.append((s[a],s[c]))
  g=agg[(wh,md)]
  for s in sets:  # barrels/mags: count only alongside the exact trait pair they were listed with
    if a in s and c in s:
      for i,p in s.items():
        if i not in(a,c):g['per'][(s[a],s[c])][(i,p)]+=bw
  for rank,pr in enumerate(order):
    g['score'][pr]+=bw*(1.0 if rank==0 else 0.6 if rank<3 else 0.3);g['src'][pr]+=1
  for t in {pr[0] for pr in order}|{pr[1] for pr in order}:g['tp'][t]+=bw
for (wh,md),g in agg.items():
  w=wmap[wh];tc=[i for i in range(len(w['p'])) if kind(w,i)=='t'];a,c=tc[-2],tc[-1]
  rolls=[]
  best=sorted(g['score'],key=lambda pr:(-g['score'][pr],-(g['tp'][pr[0]]+g['tp'][pr[1]])))[:3]
  for (pa,pc) in best:
    n=g['src'][(pa,pc)]
    roll=[None]*len(w['p']);roll[a]=pa;roll[c]=pc
    for i in range(len(w['p'])):
      if roll[i] is None and kind(w,i)=='b':
        bb=[(k,v) for k,v in g['per'][(pa,pc)].items() if k[0]==i]
        if bb:roll[i]=max(bb,key=lambda kv:kv[1])[0][1]
    rolls.append([md,roll,n])
  out.setdefault(str(wh),[]).extend(rolls)
json.dump(out,open(ROOT+'rolls.json','w'),separators=(',',':'))
# perk popularity: share of curators' roll lists (any mode) that include each perk
pp=collections.defaultdict(collections.Counter);nb=collections.Counter();seen=set()
for (wh,md,b),sets in blocks.items():
  if (wh,b) in seen:continue
  seen.add((wh,b));nb[wh]+=1
  for q in {q for st in sets for q in st.values()}:pp[wh][q]+=1
pop={str(wh):{q:round(100*n/nb[wh]) for q,n in c.items() if nb[wh]>=3 and 100*n/nb[wh]>=5} for wh,c in pp.items()}
pop={k:v for k,v in pop.items() if v}
json.dump(pop,open(ROOT+'perkpop.json','w'),separators=(',',':'))
print(len(pop),'weapons with perk popularity')
print(len(out),'weapons with recommended rolls')
