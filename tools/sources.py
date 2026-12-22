# Works out where each weapon can be earned today, from the game's own attunement and focusing menus.
# Bungie's collection text is often years old, so it is only used when nothing newer is listed.
import re
CC={"Presage":["Firefright","Without Remorse","Bump in the Night","Tears of Contrition","Hollow Denial","Nezarec's Whisper","Austringer","Beloved","Drang (Baroque)","CALUS Mini-Tool"],
"Vox Obscura":["Piece of Mind","Thoughtless","Explosive Personality","Recurrent Impact","Sweet Sorrow","Under Your Skin"],
"Operation: Seraph's Shield":["Judgment of Kelgorath","Retrofit Escapade","Disparity","Fire and Forget","Path of Least Resistance","Tripwire Canary","IKELOS_HC_v1.0.3","IKELOS_SG_v1.0.3","IKELOS_SMG_v1.0.3","IKELOS_SR_v1.0.3"],
"//node.ovrd.AVALON//":["Perpetualis","Raconteur","Regnant","Caretaker","Prodigal Return","Royal Executioner"],
"Starcrossed":["Appetence","Scalar Potential","Adhortative","Doomed Petitioner","Imperative","Lethophobia","Optative","Scatter Signal","Subjunctive","Supercluster"],
"Encore":["Aberrant Action","Chronophage","Corrasion","Faith-Keeper","Ill Omen","Lost Signal","Sightline Survey","Speleologist","Timeworn Wayfarer","Veiled Threat"],
"Kell's Fall":["Insurmountable","Red Tape","Sovereignty","Heretic's Fervor"]}
ATT={'Solo Ops':'Just play Solo Ops in the Portal','Fireteam Ops':'Just play Fireteam Ops in the Portal','Arena Ops':'Just play Arena Ops in the Portal','Pinnacle Ops':'Just play Pinnacle Ops in the Portal','Crucible Ops':'Just play Crucible Ops in the Portal','Gambit Ops':'Just play Gambit','Onslaught':'Just play Onslaught','Trials of Osiris':'Just play Trials of Osiris','Iron Banner':'Just play Iron Banner','Sparrow Racing League':'Just play Sparrow Racing League','Distortions':'Just play Distortions on destinations','World':'World drop, from playing almost anything'}
# weapons refreshed for a place share an origin trait that only drops there
ORIG={'Ignoble Deeds':'"Shattered Throne" Dungeon','Heretical Behavior':'"Pit of Heresy" Dungeon','Crossing Over':'"Prophecy" Dungeon','Eyes Up':'Exploring the Cosmodrome','Veteran\'s Wisdom':'Exploring the EDZ','Fail-deadly':'Exploring Nessus','Advanced Reflexes':'Exploring the Dreaming City','Winterized Gear':'Exploring Europa','Elliptical Orbit':'Pantheon'}
NPC={'Commander Zavala':'Commander Zavala','Lord Shaxx':'Lord Shaxx','The Drifter':'the Drifter','Banshee-44':'Banshee-44','Saint-14':'Saint-14','Valus Saladin':'Saladin'}
# activities, places and vendors that are gone, and old catch-all texts that no longer say anything useful
GONE=re.compile(r'Nightfall|Lakshmi|Jalaal|Hideo|Pledge to all|Black Armory|Menagerie|Mars|Titan\b|\bIo\b|Mercury|Tangled Shore|for the Spider|Leviathan|Scourge of the Past|Crown of Sorrow|Gambit Prime|Obelisk|Trials ticket|Flawless|Flashpoint|Glory Rank|Open Legendary engrams|Earn rank-up packages from|Complete (strikes|Crucible matches|Gambit matches|Iron Banner matches)|rank-up packages (in|on)|^Season |Season of |^Episode|Battlegrounds|Wrathborn|associated \w+ quest|Associated .* Quest',re.I)
def build(names,V,I,P):
  nm=lambda h:I.get(str(h),{}).get('displayProperties',{}).get('name')
  ex=lambda h:I.get(str(h),{}).get('inventory',{}).get('tierType')==6
  att={};foc={};old={};arc=set();par={};xur=set()
  for v in V.values():
    for i in v.get('itemList',[]):
      p=I.get(str(i['itemHash']),{}).get('preview',{}).get('previewVendorHash')
      if p:par.setdefault(str(p),set()).add(v['displayProperties'].get('name'))
  for h,v in V.items():
    d=v['displayProperties'];n=d.get('name') or '';t=d.get('description') or '';its=[x for x in(nm(i['itemHash']) for i in v.get('itemList',[])) if x in names]
    if t.startswith('Attune to an item') and (n.endswith(' Attunement') or 'Kepler' in t):
      w='Just play activities on Kepler' if 'Kepler' in t else ATT.get(n[:-11],n[:-11])
      for x in its:att.setdefault(x,w)
    npc=next((NPC[p] for p in par.get(h,()) if p in NPC),None)
    if npc and (n=='Weapons' or n in('Legacy Gear','Legacy Focused Decoding')):
      for x in its:(foc if n=='Weapons' else old).setdefault(x,npc)
    if n=='Strange Gear Offers':xur|=set(its)
    if d.get('subtitle')=='Exotic Archive':
      for i in v.get('itemList',[]):
        if nm(i['itemHash']) in names and i.get('itemHash'):arc.add(nm(i['itemHash']))
  cc={n:m for m,l in CC.items() for n in l}
  def place(h):
    for e in I.get(str(h),{}).get('sockets',{}).get('socketEntries',[]):
      ps=P.get(str(e.get('randomizedPlugSetHash') or e.get('reusablePlugSetHash')),{}).get('reusablePlugItems',[])
      for q in [e.get('singleInitialItemHash')]+[x['plugItemHash'] for x in ps]:
        if 'Origin' in (I.get(str(q),{}).get('itemTypeDisplayName') or '') and nm(q) in ORIG:return ORIG[nm(q)]
  def now(h,n,o):
    """-> text shown"""
    r=[]
    if n in att:r.append(att[n]+('. Attune to it for more drops'))
    pl='' if n.endswith('(Adept)') else 'The Pouka Pond on Neomuna' if n=='Epochal Integration' else place(h)
    if pl:r.append(pl)
    if n in cc:r.append(f'Portal → Pinnacle Ops → {cc[n]} → Customize → turn on Classic Collector')
    f=foc.get(n) or old.get(n)
    if f:r.append(f'Focus it at {f} in the Tower'+(', when Iron Banner is on' if f=='Saladin' else ''))
    if not r and n in arc:r.append('Exotic Archive at the Tower' if 'Exotic' in o or 'Pass' in o else 'Monument to Lost Lights at the Tower')
    if not r and n in xur and not ex(h):r.append('Xûr sometimes sells it (weekends)')
    if not r and n=='Refurbished A499':r.append('Renegades')
    if r:
      if re.search(r'"[^"]+" (Raid|Dungeon)|^Last Wish raid',o) and o not in r and 'Scourge' not in o:r.append(o)
      return '\n'.join(r)
    if ex(h):return o
    if o and GONE.search(o) or o=='Season Pass Reward' or n.endswith('(Adept)') and 'Trials' in o:return 'No current way to get it that we know of'
    return o
  return now
