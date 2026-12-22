# Which champion each weapon stuns: 1 Barrier, 2 Overload, 3 Unstoppable (same numbers as Bungie's breakerType).
# Bungie's "Anti-Champion 2.0" list, update 9.7.0. Specific frames first, then the general frame.
# Frames and exotics neither the list nor the game text names get nothing: don't guess them.
# Rocket-assisted sidearms and pulses are called Micro-Missile Frame in the game data; Shot Package calls itself an Aggressive frame.
import re
B,O,U=1,2,3
SPEC=[('Auto Rifle','Support',O),('Linear Fusion Rifle','Adaptive Burst',B),('Grenade Launcher','Area Denial',O),('Grenade Launcher','Double Fire',U),('Grenade Launcher','Micro-Missile',U),('Grenade Launcher','Compressed Wave',U),('Grenade Launcher','Wave',U),('Hand Cannon','Heavy Burst',U),('Hand Cannon','Spread Shot',O),('Submachine Gun','Aggressive Burst',U),('Pulse Rifle','Aggressive Burst',U),('Pulse Rifle','Heavy Burst',U),('Pulse Rifle','Legacy PR-55',B),('Pulse Rifle','Micro-Missile',U),('Sidearm','Micro-Missile',U),('Shotgun','Shot Package',U),('Sniper Rifle','Disruption',B),('Sword','Caster',B),('Sword','Vortex',O),('Sword','Wave',U),('','Dynamic Heat',O),('','Balanced Heat',O)]
GEN=[('Aggressive',U),('High-Impact',U),('Precision',B),('Adaptive',B),('Lightweight',O),('Rapid-Fire',O)]
NAMED={'Barrow-Dyad':O,"Izanagi's Burden":B,'Trinity Ghoul':O,'Xenophage':U,'Parasite':B,'Jötunn':U}
WORD={'barrier':B,'overload':O,'unstoppable':U}
def champ(d,frame,I,SP):
  """-> champion number, 0 if not known"""
  n=d['displayProperties']['name'];ex=d.get('inventory',{}).get('tierType')==6
  if ex:
    if n in NAMED:return NAMED[n]
    for e in d.get('sockets',{}).get('socketEntries',[]):
      x=I.get(str(e.get('singleInitialItemHash')),{})
      t=x.get('displayProperties',{}).get('description','')+' '+' '.join(SP.get(str(k['perkHash']),{}).get('displayProperties',{}).get('description','') for k in x.get('perks',[]))
      for m in re.finditer(r'[Ss]trong against\s*([^.]*?)\s*[Cc]hampions',t):
        for k,v in WORD.items():
          if k in m[1].lower():return v
    return d.get('breakerType') or 0
  t=d.get('itemTypeDisplayName','')
  for ty,f,v in SPEC:
    if (not ty or ty==t) and frame.lower().startswith(f.lower()):return v
  for f,v in GEN:
    if re.match(re.escape(f)+r' (Frame|Glaive|Longbow)$',frame):return v
  return 0
