{
/* never run inside someone else's page, so nobody can trick a player into tapping buttons here */
if(top!==self){document.body.innerHTML='<p><a target="_blank" rel="noopener" href="https://joahzz.github.io/guardian-armory-d2/">Open Guardian Armory</a></p>';throw new Error('framed')}
const $=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const EL={Kinetic:'#d8dbe2',Arc:'#79d1f7',Solar:'#f5953a',Void:'#b47cf0',Stasis:'#5b8cff',Strand:'#3fe08e'};
const AMMO={1:'Primary',2:'Special',3:'Heavy'};
const AB={2:'SPEC',3:'HVY'};
const eli=e=>EL[e]?`<img class="el" src="img/e/${e}.png" alt="${e}" title="${e}">`:'';
const ty=p=>(P[p]||[])[2]||'';
const COLN=(w,i)=>{const t=ty(w.p[i]?.[0]);if(/origin/i.test(t))return 'Origin';if(/trait/i.test(t)){let k=0;for(let j=0;j<=i;j++){const u=ty(w.p[j]?.[0]);if(/trait/i.test(u)&&!/origin/i.test(u))k++}return 'Perk '+k}return t||'Perk'};

/* sprites: weapon icons 96px in 10x10 sheets, perk icons 48px in one sheet */
const icn=w=>`background-image:url(img/i${w.i/100|0}.webp?b=${BLD});background-size:1000% 1000%;background-position:${(w.i%100)%10/9*100}% ${((w.i%100)/10|0)/9*100}%`;
const pic=p=>{const q=P[p];if(!q||q[4]==null)return'';const[C,R]=PC;return `<span class="pi" style="background-image:url(img/p.webp?b=${BLD});background-size:${C*100}% ${R*100}%;background-position:${C>1?q[4]%C/(C-1)*100:0}% ${R>1?(q[4]/C|0)/(R-1)*100:0}%"></span>`};
var PL={};
const pq=p=>P[p]||(PL[p]?[PL[p][0],PL[p][3]||'',PL[p][2],[]]:null);
const pI=p=>pic(p)||(PL[p]?.[1]?`<img class="pi" src="https://www.bungie.net${PL[p][1]}" alt="" loading="lazy" decoding="async">`:'');
const shot=w=>w.g?`background-image:url(img/g/${w.g[0]}.jpg?b=${BLD});background-size:200% 200%;background-position:${w.g[1]%2*100}% ${(w.g[1]/2|0)*100}%`:'';
const ammoI=a=>{const c={1:'#f2f4f7',2:'#7be08a',3:'#c48cff'}[a]||'#fff',n=a||1;return `<svg class="am" viewBox="0 0 18 16" aria-hidden="true">${Array.from({length:n},(_,k)=>`<path d="M${2+k*5} 15V6l2-4 2 4v9Z" fill="${c}"/>`).join('')}</svg>`};
var WMS=[],BLD=0;const wmI=w=>w&&w.wm!=null&&WMS[w.wm]?`<img class="wm" src="img/wm/${WMS[w.wm]}" alt="" aria-hidden="true">`:'';
const NUM=new Set([0,1,2,20,21,22]);

let cmp=null,OWN=null;let SN=[],PC=[30,1],W=[],P={},byHash={},saved=[],db=null,uid=null,shown=72,cur=null,pick={},focusP=null,hold={},where='';
try{localStorage.removeItem('ga-theme')}catch(e){}
const st={q:'',type:'',sort:'n',el:'',ammo:'',rar:''};
const toast=m=>{const t=$('toast');t.textContent=m;t.classList.remove('act');t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),1800)};
document.addEventListener('error',e=>{if(e.target.matches?.('.seal img'))e.target.style.visibility='hidden'},true);
const toastAct=(m,l,fn)=>{const t=$('toast');t.innerHTML=`<span>${esc(m)}</span><button type="button">${esc(l)}</button>`;t.classList.add('on','act');t.querySelector('button').onclick=()=>{t.classList.remove('on','act');clearTimeout(toast.h);fn()};clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on','act'),5000)};

/* ---- storage: private per-person db, else this browser ---- */
const LS='d2v-saved';
const lsLoad=()=>{try{return JSON.parse(localStorage.getItem(LS)||'[]')}catch(e){return[]}};
const lsSave=()=>{try{localStorage.setItem(LS,JSON.stringify(saved));localStorage.setItem(LS+'-del',JSON.stringify(DEL))}catch(e){}};
let DEL={};try{DEL=JSON.parse(localStorage.getItem('d2v-saved-del')||'{}')}catch(e){}
/* synced extras: lo = loadouts, tg = item tags, wk = weekly ticks, ck = own checklist rows */
let GX={lo:[],tg:{},wk:{},ck:[],nt:{},pf:{},pn:{}};try{Object.assign(GX,JSON.parse(localStorage.getItem('ga-x')||'{}'))}catch(e){}
const gxSave=()=>{try{localStorage.setItem('ga-x',JSON.stringify(GX))}catch(e){}};
function gxMerge(a,b,del){const byId=(x,y)=>{const m={};for(const r of [...(x||[]),...(y||[])])if(r&&r.id&&!del[r.id]&&(!m[r.id]||(r.t||0)>(m[r.id].t||0)))m[r.id]=r;return Object.values(m).sort((p,q)=>(p.t0||p.t||0)-(q.t0||q.t||0))};
  const map=(x,y)=>{const m={...(x||{})};for(const[k,v]of Object.entries(y||{}))if(!m[k]||(v.t||0)>(m[k].t||0))m[k]=v;return m};
  return {lo:byId(a.lo,b.lo),tg:map(a.tg,b.tg),wk:map(a.wk,b.wk),ck:byId(a.ck,b.ck),nt:map(a.nt,b.nt),pf:map(a.pf,b.pf),pn:map(a.pn,b.pn)}}
function gxSet(){pfS=null;gxSave();pushRolls();drawFav()}
function drawFav(){const el=$('favr');if(!el)return;const l=(LV.items||[]).filter(x=>WB.includes(x.b)&&GX.tg[x.id]?.v==='fav');
  const k=l.map(x=>x.id).join();if(drawFav.k===k)return;drawFav.k=k;
  el.innerHTML=l.length?`<div class="favr"><span>♥ Your favourites</span><div class="vscr frw">${l.map(x=>`<button class="fvi${x.x?' x':''}" data-own="${x.id}" title="${esc(x.n)}">${x.ic?`<img src="${BN+x.ic}" alt="" loading="lazy">`:''}<small>${esc(x.n)}</small></button>`).join('')}</div></div>`:''}
function local(){db=null;try{navigator.storage?.persist?.()}catch(e){}saved=lsLoad();where=window.D2_SYNC_URL?'this browser until you sign in with Bungie, then they show on every device you sign in on':'this browser only';drawSaved()}
async function initDb(){
  try{
    const c=window.claude;if(!c?.use)return local();
    const [d,u]=await Promise.all([c.use('db'),c.use('user')]);
    if(!d||!u)return local();
    uid=await u.id();if(!uid)return local();
    db=d;
    let got=false;const tm=setTimeout(()=>{if(!got)local()},10000);
    db.collection('data/users/'+uid).onSnapshot(s=>{got=true;clearTimeout(tm);saved=s.docs.map(x=>({id:x.id,...x.data()})).sort((a,b)=>(b.t||0)-(a.t||0));where='your Claude account, so they show up on any device';drawSaved();if(cur)drawSheet()},()=>{clearTimeout(tm);local()});
  }catch(e){local()}
}
async function addRoll(r){
  if(db){try{await db.collection('data/users/'+uid).doc(r.id).set(r);return}catch(e){toast('Could not save to your account, saved in this browser');db=null}}
  saved.unshift(r);lsSave();drawSaved();pushRolls();
}
async function delRoll(id){
  if(db){try{await db.collection('data/users/'+uid).doc(id).delete();return}catch(e){}}
  saved=saved.filter(r=>r.id!==id);DEL[id]=Date.now();lsSave();drawSaved();pushRolls();
}

/* ---- list ---- */
function chips(){
  const g=(k,v,l,dot)=>`<button class="chip" data-k="${k}" data-v="${v}" aria-pressed="${st[k]===v}">${dot?eli(l):''}${l}</button>`;
  const ic=(k,v,l,h)=>`<button class="chip ico" data-k="${k}" data-v="${v}" aria-pressed="${st[k]===v}" aria-label="${l}" title="${l}">${h}</button>`;
  $('chips').innerHTML=`<div class="seg r1">${g('rar','1','Exotic')+g('rar','0','Legendary')+g('rar','c','Craftable')}</div><div class="seg r2">${Object.keys(AMMO).map(a=>ic('ammo',a,AMMO[a],ammoI(+a)+'<span>'+AMMO[a]+'</span>')).join('')}</div><div class="seg r3">${Object.keys(EL).map(e=>ic('el',e,e,eli(e))).join('')}</div>`;
}
function filtered(){
  const q=st.q.trim().toLowerCase();
  let r=W.filter(w=>(!st.type||w.t===st.type)&&(!st.el||w.e===st.el)&&(!st.ammo||w.a==st.ammo)&&(st.rar===''||(st.rar==='c'?w.c===1:w.r==st.rar))&&(!q||w.q.includes(q)));
  if(st.sort==='t')r=r.slice().sort((a,b)=>a.t.localeCompare(b.t)||a.n.localeCompare(b.n));
  return r;
}
let GLO=null;
function drawGlo(){const el=$('pglo');if(!el)return;const q=st.q.trim().toLowerCase();if(q.length<3||!W.length){el.innerHTML='';return}
  if(!GLO){GLO={};for(const w of W){const seen=new Set();for(const c of w.p)for(const p of c){const x=P[p];if(!x||seen.has(x[0]))continue;seen.add(x[0]);const g=GLO[x[0]]=GLO[x[0]]||{h:p,t:x[2],d:x[1],n:0};g.n++;if(!g.d&&x[1])g.d=x[1]}}}
  const ks=Object.keys(GLO).filter(k=>k.toLowerCase().includes(q)).sort((a,b)=>(a.toLowerCase()===q?-1:0)-(b.toLowerCase()===q?-1:0)||(a.toLowerCase().startsWith(q)?-1:0)-(b.toLowerCase().startsWith(q)?-1:0)||GLO[b].n-GLO[a].n).slice(0,3);
  el.innerHTML=ks.map(k=>{const g=GLO[k];return `<div class="glo">${pI(g.h)||''}<div><div class="tl"><b>${esc(k)}</b><small>${esc(g.t||'Perk')} · on ${g.n} weapon${g.n===1?'':'s'}</small></div><p>${esc(g.d||'')}</p></div></div>`}).join('')}
function drawList(){
  const r=filtered();drawGlo();
  $('count').textContent=r.length+' weapon'+(r.length===1?'':'s');
  const sv=new Set(saved.map(s=>s.w));
  $('list').innerHTML=r.slice(0,shown).map(w=>`<button class="t${w.r?' x':''}${w.c===1?' cr':''}" data-h="${w.h}" aria-label="${esc(w.n)}, ${esc(w.t)}"><span class="ic" style="${icn(w)};--ec:${EL[w.e]||'#7b4fa8'}"><i class="sh"></i>${wmI(w)}${AB[w.a]?`<em>${AB[w.a]}</em>`:''}${eli(w.e)}${sv.has(w.h)?'<span class="sv">★</span>':''}${hasFavW(w)?'<span class="pfm" title="Can roll a favourite perk">◆</span>':''}</span><h3>${esc(w.n)}</h3><small>${esc(w.t)}</small></button>`).join('')||'<div class="empty">No weapons match. Try fewer filters.</div>';
  $('more').hidden=r.length<=shown;
}

/* ---- inspect ---- */
function openOwn(x){
  const w=byHash[x.h]||W.find(y=>y.n===x.n);if(!w)return toast('No details for this one yet');
  open(w.h);OWN=x;pick={};w.p.forEach((c,i)=>{const s=x.sk?.find(s=>c.includes(s.e));if(s)pick[i]=s.e});drawSheet();$('pn').scrollTop=0}
function open(h){
  const w=byHash[h];if(!w)return;
  cur=w;OWN=null;pick=hold.pick&&hold.cur==h?hold.pick:{};focusP=null;hold={};
  drawSheet();$('sheet').classList.add('on');$('pn').scrollTop=0;
  setTimeout(()=>$('cls')?.focus(),0);
}
{const pn=$('pn');let x0=0,y0=0,t0=0,dx=0,mode=0;
  pn.addEventListener('touchstart',e=>{if(e.touches.length!==1)return;const t=e.touches[0];x0=t.clientX;y0=t.clientY;t0=Date.now();dx=0;mode=0;
    for(let el=e.target;el&&el!==pn;el=el.parentElement)if(el.scrollWidth>el.clientWidth+2&&/(auto|scroll)/.test(getComputedStyle(el).overflowX)){mode=-1;break}},{passive:true});
  pn.addEventListener('touchmove',e=>{if(mode<0)return;const t=e.touches[0],ddx=t.clientX-x0,ddy=t.clientY-y0;
    if(!mode){if(Math.abs(ddx)<10&&Math.abs(ddy)<10)return;mode=ddx>0&&ddx>Math.abs(ddy)*1.4?1:-1;if(mode<0)return;pn.style.transition='none'}
    dx=Math.max(0,ddx);pn.style.transform=`translate3d(${dx}px,0,0)`},{passive:true});
  const end=()=>{if(mode!==1){mode=0;return}mode=0;const v=dx/Math.max(1,Date.now()-t0);pn.style.transition='transform .18s ease-out';
    if(dx>90||v>.6){pn.style.transform='translate3d(100%,0,0)';setTimeout(()=>{close();pn.style.transition='';pn.style.transform=''},170)}else{pn.style.transform='';setTimeout(()=>pn.style.transition='',190)}};
  pn.addEventListener('touchend',end);pn.addEventListener('touchcancel',end)}
function close(){cur=null;OWN=null;$('sheet').classList.remove('on');if(close.dirty){close.dirty=0;drawList()}}
const SHORT={'Rounds Per Minute':'RPM','Airborne Effectiveness':'Airborne','Ammo Generation':'Ammo Gen'};
function statsHtml(w,fresh){
  if(!w.s?.length)return'';
  const add={};Object.values(pick).forEach(p=>(P[p]?.[3]||[]).forEach(([i,v])=>add[i]=(add[i]||0)+v));
  return `<div class="sec stats${fresh?' fresh':''}" id="stats"><h4>Stats</h4>${w.s.map(([i,v])=>{const n=SHORT[SN[i]]||SN[i];
    if(NUM.has(i))return `<div class="sr"><span>${esc(n)}</span><span></span><span class="v">${v}</span></div>`;
    const d=add[i]||0,t=Math.max(0,Math.min(100,v+d)),lo=Math.min(v,t);
    return `<div class="sr"><span>${esc(n)}</span><span class="b"><i style="width:${lo}%"></i>${d>0?`<i class="up" style="width:${t-v}%"></i>`:d<0?`<i class="dn" style="width:${v-t}%"></i>`:''}</span><span class="v${d>0?' up':d<0?' dn':''}">${t}</span></div>`}).join('')}
  <small>${OWN?'Your perks are included (green and red); masterwork and mods aren\'t.':'Base stats. Green and red show the change from the perks you\'ve picked; masterwork and mods aren\'t included.'}</small></div>`}
/* perk hover card (mouse only) */
const tip=document.createElement('div');tip.id='ptip';tip.setAttribute('role','tooltip');document.body.append(tip);
function tipShow(b){const q=pq(b.dataset.p);if(!q)return;
  const mods=(q[3]||[]).map(([i,v])=>`<span class="${v>0?'up':'dn'}">${v>0?'+':''}${v} ${esc(SHORT[SN[i]]||SN[i])}</span>`).join('');
  tip.innerHTML=`<div class="th">${pI(b.dataset.p)}<span><b>${esc(q[0])}</b><small>${esc(q[2])}</small></span></div>${q[1]?`<p>${esc(q[1])}</p>`:''}${mods?`<div class="tm">${mods}</div>`:''}`;
  tip.classList.remove('on');tip.style.left='0px';tip.style.top='0px';tip.style.display='block';
  const r=b.getBoundingClientRect(),w=tip.offsetWidth,hh=tip.offsetHeight;
  let x=r.left+r.width/2-w/2;x=Math.max(8,Math.min(x,innerWidth-w-8));
  let y=r.top-hh-10;if(y<8)y=r.bottom+10;
  tip.style.left=x+'px';tip.style.top=y+'px';void tip.offsetWidth;tip.classList.add('on')}
function tipHide(){tip.classList.remove('on');tip.style.display='none'}
document.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;const b=e.target.closest('.pk,.rpk');if(b&&b!==tipShow.cur){tipShow.cur=b;tipShow(b)}else if(!b&&tipShow.cur){tipShow.cur=null;tipHide()}});
addEventListener('scroll',tipHide,true);document.addEventListener('pointerdown',()=>{tipShow.cur=null;tipHide()});
/* community recommended rolls (DIM wish list) */
let RR=null,rrP=null,rrM='pve';
const loadRR=()=>rrP=rrP||fetch('rolls.json',{cache:'no-cache'}).then(r=>r.json()).then(d=>{RR=d;if(cur)drawSheet()}).catch(()=>{rrP=null});
function rollsHtml(w){
  if(!RR){loadRR();return ''}
  const all=RR[w.h]||[];if(!all.length)return '';
  const ms=['pve','pvp'].filter(m=>all.some(r=>r[0]===m));if(!ms.includes(rrM))rrM=ms[0];
  const rs=all.filter(r=>r[0]===rrM),top=rs[0]?.[2]||1,uc=[...new Set(rs.flatMap(r=>r[1].map((p,i)=>p?i:-1)))].filter(i=>i>=0).sort((a,b)=>a-b);
  return `<div class="sec rr" id="rr"><h4>Popular rolls</h4>
  ${ms.length>1?`<div class="seg rrm">${ms.map(m=>`<button class="chip" data-rm="${m}" aria-pressed="${rrM===m}">${m==='pve'?'PvE':'PvP'}</button>`).join('')}</div>`:`<div class="rrone">${rrM==='pve'?'PvE':'PvP'}</div>`}
  <div class="rrhd"><span></span><span class="rp" style="--n:${uc.length}">${uc.map(i=>`<span>${esc(COLN(w,i))}</span>`).join('')}</span><span></span></div>
  ${rs.map((r,k)=>{const on=r[1].every((p,i)=>!p||pick[i]===p);return `<button class="rrow${on?' on':''}" data-rr="${k}"><span class="rk">${k+1}</span><span class="rp" style="--n:${uc.length}">${uc.map(i=>{const p=r[1][i];return p?`<span class="rpk" data-p="${p}">${pic(p)}<em>${esc((P[p]||[])[0])}</em></span>`:'<span class="rpk"></span>'}).join('')}</span><span class="rn"><i style="width:${Math.round(r[2]/top*100)}%"></i><b>${r[2]}</b> pick${r[2]===1?'':'s'}</span></button>`}).join('')}
  <p class="rrnote">From the community god-roll list DIM uses. Tap a roll to select its perks.</p></div>`;
}
function infoHtml(){
  const p=focusP;
  if(!p)return `<div class="info" id="info"><small>${OWN?'Tap a perk to see what it does.':'Tap a perk to add it to your roll. On PC, hover a perk to see what it does.'}</small></div>`;
  const q=pq(p)||[];
  const fv=favS().has(q[0]);
  return `<div class="info" id="info"><span class="ib">${pI(p)}</span><span><b>${esc(q[0])}</b><small>${esc(q[2])}</small><p>${esc(q[1])}</p><button class="pfb" data-pf="${esc(q[0])}" aria-pressed="${fv}">${fv?'◆ Favourite perk':'◇ Add to favourite perks'}</button></span></div>`;
}
function pickedHtml(){
  const ks=Object.keys(pick).sort();
  return `<div class="picked" id="picked">${ks.map(k=>`<span>${pic(pick[k])}${esc((P[pick[k]]||[])[0])}</span>`).join('')}</div>`;
}
let PPOP=null,ppP=null;const loadPop=()=>ppP=ppP||fetch('perkpop.json',{cache:'no-cache'}).then(r=>r.json()).then(d=>{PPOP=d;if(cur&&!OWN)drawSheet()}).catch(()=>{ppP=null});
const ppB=(w,p)=>{const v=PPOP?.[w.h]?.[p];return v?`<i class="pp${v>=40?' hi':''}" title="${v}% of community roll lists include this perk">${v}%</i>`:''};
const bnm=n=>n.replace(/\s*\((Adept|Harrowed|Timelost)\)$/,'');
function simHtml(w){if(w.r||!w.f)return '';const own=new Set(LV.items.map(x=>bnm(x.n))),seen=new Set([bnm(w.n)]),l=[];
  for(const y of W)if(!y.r&&y.t===w.t&&y.f===w.f&&y.e===w.e&&y.a===w.a&&!seen.has(bnm(y.n))){seen.add(bnm(y.n));l.push(y)}
  if(!l.length)return '';l.sort((a,b)=>own.has(bnm(b.n))-own.has(bnm(a.n))||a.n.localeCompare(b.n));
  return `<div class="sec sim"><h4>Similar weapons</h4><div class="simr">${l.slice(0,15).map(y=>`<button data-sim="${y.h}" class="${own.has(bnm(y.n))?'own':''}"><span class="ic" style="${icn(y)}"></span>${own.has(bnm(y.n))?'<i>✓</i>':''}<small>${esc(y.n)}</small></button>`).join('')}</div><p class="note">Same type, frame and element.${signed()&&LV.items.length?' ✓ = you own it.':''}</p></div>`}
/* champion it stuns; for the few Bungie hasn't listed, use the value on your own copy if there is one */
const CHN=[,'Barrier','Overload','Unstoppable'];
function chI(w){const b=w.b||OWN?.bt||LV.items.find(x=>x.bt&&x.n===w.n)?.bt;return CHN[b]?`<img class="el chb" src="img/b/${b}.png" alt="${CHN[b]}" title="Stuns ${CHN[b]} Champions">`:''}
function drawSheet(){
  const w=cur;if(!w)return;if(!PPOP)loadPop();
  const mine=saved.filter(s=>s.w===w.h),inSaved=new Set(mine.flatMap(s=>s.p)),note=$('rn')?.value||'';
  const sv=Object.fromEntries(w.s||[]),key=[[0,'RPM'],[1,'Draw time'],[2,'Charge time'],[21,'Magazine'],[3,'Impact'],[6,'Range']].filter(([i])=>sv[i]!=null).slice(0,4);
  $('pn').innerHTML=`<div class="wp${w.r?' x':''}" style="--ec:${EL[w.e]||'#b47cf0'}"><div class="bgb" style="${shot(w)}"></div>
  <div class="hero2"><i class="shotl" style="${shot(w)}"></i><button class="close" id="cls" aria-label="Close">×</button>
  <div class="hcap"><div class="rar">${w.r?'Exotic':'Legendary'} <i></i> ${esc(w.t)}</div><h2 id="dn">${esc(w.n)}</h2>
  <div class="hchips"><span>${eli(w.e)}${esc(w.e)}</span><span>${ammoI(w.a)}${AMMO[w.a]||''}</span>${w.f?`<span class="fr">${chI(w)}${esc(w.f)}</span>`:''}${w.c===1?`<span class="crf">Craftable</span>`:''}</div></div>
  <span class="ic big" style="${icn(w)}">${wmI(w)}</span></div>
  ${w.x?`<blockquote class="lore2">${esc(w.x)}</blockquote>`:''}
  ${w.o?`<div class="wsrc"><span>How to get it</span>${w.o.split('\n').map(x=>`<b>${esc(x)}</b>`).join('')}${/Classic Collector/.test(w.o)?'<small class="ccn">You need to own the season or expansion it came from.</small>':''}</div>`:''}${w.c?`<div class="wsrc${w.c===1?' cr':''}"><span>${w.c===1?'Craftable':'Not craftable'}</span><b>${w.c===1?'Unlock its pattern by extracting it from red-border (Deepsight) copies, then craft it at the Enclave.':'This version only drops with random rolls. An older version of it was craftable.'}</b></div>`:''}
  ${statsHtml(w,1)}${cmpHtml(w)}
  ${OWN?ownHtml(w):`<div class="sec"><h4>Perks</h4>
  <div class="pgrid">${w.p.map((c,i)=>`<div class="pc"><h5>${esc(COLN(w,i))}</h5>${c.map(p=>`<button class="pk${inSaved.has(p)?' saved':''}${favS().has(P[p]?.[0])?' fv':''}" data-c="${i}" data-p="${p}" aria-pressed="${pick[i]===p}" aria-label="${esc((P[p]||[])[0])}">${pic(p)||`<span class="nm">${esc((P[p]||[''])[0].slice(0,3))}</span>`}${ppB(w,p)}</button>`).join('')}</div>`).join('')}</div>${PPOP?.[w.h]?'<p class="note ppn">% = how many community roll lists pick that perk for this weapon.</p>':''}
  ${infoHtml()}${pickedHtml()}
  ${mine.length?`<p class="note">You have ${mine.length} saved roll${mine.length>1?'s':''} for this weapon. Their perks have a gold dot.</p>`:''}</div>`}
  ${rollsHtml(w)}${simHtml(w)}
  <p class="lkb"><button class="ghost" id="cmpb">${cmp?(cmp.h===w.h?'Stop comparing':'Compare with a different weapon'):'Compare with another weapon'}</button><a class="lk" href="https://www.light.gg/db/items/${w.h}/" target="_blank" rel="noopener">Open on light.gg ↗</a></p></div>
  ${OWN?'':`<div class="act"><input id="rn" placeholder="Note, e.g. PvE add clear roll" aria-label="Note for this roll" value="${esc(note)}"><button class="ghost" id="clr">Clear</button><button class="go" id="sv">Save roll</button></div>`}`;
  upd();
}
function ownHtml(w){const x=OWN,m=rmatch(x),cols=x.sk||[];
  return `<div class="sec own"><h4>Your copy</h4><div class="ownm">${x.pl?`<span>✦ ${x.pl}</span>`:''}${x.mw?'<span class="mwt">Masterworked</span>':''}${x.cr?`<span class="crt">Crafted${x.lv!=null?', level '+x.lv:''}</span>`:''}${x.kc!=null?`<span>${x.kc.toLocaleString()} kills</span>`:''}<span>${x.eq?'Equipped on ':'On '}${esc(locN(x.loc))}</span>${x.lk?'<span>🔒 Locked</span>':''}</div>${grHtml(x)}${noteOf(x)?`<p class="ownnote">✎ ${esc(noteOf(x))}</p>`:''}
  ${m?`<div class="vgood">★ Has the main perks of popular ${[m.pve?'PvE roll #'+m.pve:'',m.pvp?'PvP roll #'+m.pvp:''].filter(Boolean).join(' and ')}</div>`:''}
  <div class="pgrid">${cols.map(s=>`<div class="pc"><h5>${esc((pq(s.e)[2]||'').replace(/^Enhanced /,''))}</h5>${[s.e,...s.o.filter(o=>o!==s.e)].map(q=>`<button class="pk${q===s.e?'':' off'}${favS().has(pq(q)[0])?' fv':''}" data-p="${q}" data-own="1" aria-pressed="${q===s.e}" aria-label="${esc(pq(q)[0])}">${pI(q)||`<span class="nm">${esc(pq(q)[0].slice(0,3))}</span>`}</button>`).join('')}</div>`).join('')||'<p class="note">Bungie didn\'t send the perks for this one.</p>'}</div>
  ${infoHtml()}<p class="note">Gold perks are the ones active on your weapon; faded ones you can switch to in game. Tap a perk to see what it does.</p></div>`}
function cmpHtml(w){if(!cmp)return'';
  if(cmp.h===w.h)return `<div class="sec cmp"><h4>Compare</h4><p class="note">Now open another weapon to compare it with this one.</p></div>`;
  const a=Object.fromEntries(w.s||[]),b=Object.fromEntries(cmp.s||[]),ks=[...new Set([...(w.s||[]),...(cmp.s||[])].map(s=>s[0]))];
  return `<div class="sec cmp"><h4>Compared with ${esc(cmp.n)}<button class="lnk" id="cmpx">✕ Stop</button></h4><div class="cmpt"><div class="cr hd"><span></span><b>This</b><b>${esc(cmp.n)}</b></div>
  ${ks.map(i=>{const x=a[i],y=b[i],lowBetter=i===1||i===2,bt=(p,q)=>i!==0&&p!=null&&q!=null&&p!==q&&(lowBetter?p<q:p>q);
    return `<div class="cr"><span>${esc(SHORT[SN[i]]||SN[i])}</span><b class="${bt(x,y)?'up':bt(y,x)?'dn':''}">${x??'–'}</b><b class="${bt(y,x)?'up':bt(x,y)?'dn':''}">${y??'–'}</b></div>`}).join('')}</div>
  <p class="note">${esc(w.t)} vs ${esc(cmp.t)}. Base stats; green is better.</p></div>`}
function upd(){if(OWN)return;const n=Object.keys(pick).length;const b=$('sv');if(b){b.disabled=!n;b.textContent=n?`Save roll (${n})`:'Pick perks'}}
$('pn').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='cls')return close();
  if(b.dataset.sim)return open(+b.dataset.sim);
  if(b.id==='cmpb'||b.id==='cmpx'){if(b.id==='cmpx'||cmp?.h===cur.h)cmp=null;else{cmp=cur;toast('Now open another weapon to compare')}drawSheet();return}
  if(b.id==='clr'){pick={};focusP=null;drawSheet();return}
  if(b.id==='sv'){
    const w=cur,ps=Object.keys(pick).sort().map(k=>pick[k]);if(!ps.length)return;
    addRoll({id:'r'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),w:w.h,n:w.n,p:ps,note:$('rn').value.slice(0,200),t:Date.now()});
    pick={};focusP=null;$('rn').value='';toast('Roll saved');drawSheet();return;
  }
  if(b.dataset.rm){rrM=b.dataset.rm;$('rr').outerHTML=rollsHtml(cur);return}
  if(b.dataset.rr!=null){const r=(RR[cur.h]||[]).filter(x=>x[0]===rrM)[+b.dataset.rr];if(!r)return;pick={};r[1].forEach((p,i)=>{if(p)pick[i]=p});focusP=r[1].filter(Boolean).pop()||null;drawSheet();
    document.querySelectorAll('#pn .pk[aria-pressed=true]').forEach((x,i)=>{x.classList.add('pop');setTimeout(()=>x.classList.remove('pop'),600+i*40)});toast('Roll selected');return}
  if(b.dataset.pf!=null){const n=b.dataset.pf,on=!favS().has(n);GX.pf[n]={v:on?1:0,t:Date.now()};gxSet();$('info').outerHTML=infoHtml();document.querySelectorAll('#pn .pk').forEach(x=>x.classList.toggle('fv',favS().has(pq(x.dataset.p)?.[0])));toast(on?'Added to favourite perks':'Removed from favourite perks');return}
  if(b.dataset.own){focusP=b.dataset.p;$('info').outerHTML=infoHtml();return}
  if(OWN&&b.dataset.rr!=null)return;
  if(b.classList.contains('pk')){
    const c=+b.dataset.c,p=b.dataset.p;
    if(pick[c]===p){delete pick[c];focusP=p}else{pick[c]=p;focusP=p}
    b.parentNode.querySelectorAll('.pk').forEach(x=>x.setAttribute('aria-pressed',pick[c]===x.dataset.p));
    b.classList.remove('pop','unpop');void b.offsetWidth;b.classList.add(pick[c]===p?'pop':'unpop');clearTimeout(b._pt);b._pt=setTimeout(()=>b.classList.remove('pop','unpop'),600);
    $('stats')&&($('stats').outerHTML=statsHtml(cur));
    $('info').outerHTML=infoHtml();$('picked').outerHTML=pickedHtml();
    upd();
  }
});
$('bk').addEventListener('click',close);$('bk').addEventListener('wheel',e=>e.preventDefault(),{passive:false});
addEventListener('keydown',e=>{if(e.key==='Escape'&&cur)close()});
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const tg=e.target,typing=/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName)||tg.isContentEditable;
  if(e.key==='Escape'&&typing){tg.blur();return}if(typing)return;
  if(e.key==='Escape'&&$('picker').classList.contains('on')){$('picker').classList.remove('on');return}
  if(e.key==='/'){const q=location.hash==='#vault'?$('vq'):$('q');if(q){e.preventDefault();if(location.hash==='#vault'||!location.hash||location.hash==='#weapons'){q.focus();q.select()}else{location.hash='#weapons';setTimeout(()=>$('q').focus(),50)}}return}
  const go={w:'#weapons',s:'#saved',e:'#pve',p:'#pvp',g:'#guardian',v:'#vault',t:'#triumphs',c:'#collections'}[e.key.toLowerCase()];
  if(go&&!cur){location.hash=go;return}
  if(e.key==='?'){toast('Keys: / search · Esc close · W weapons · S saved · E PvE · P PvP · G guardian · V vault · T triumphs · C collections')}});

/* ---- saved ---- */
/* closest owned copy of a saved roll: {x, miss:[perk names]} or null if the weapon isn't owned */
function rollHave(s){const w=byHash[s.w];let b=null;for(const x of LV.items){if(!x.pk||!(x.h==s.w||x.n===(w?.n||s.n)))continue;const miss=(s.p||[]).map(q=>P[q]?.[0]).filter(n=>n&&!x.pk.has(n));if(!b||miss.length<b.miss.length)b={x,miss};if(!miss.length)break}return b}
function haveHtml(s){const w=byHash[s.w],src=w?.o?`<small>How to get it: ${esc(w.o.split('\n').join('. Or: '))}</small>`:'';if(!signed()||!LV.items.length)return src?`<div class="rhv">${src}</div>`:'';const o=rollHave(s);
  if(o&&!o.miss.length)return `<div class="rhv ok"><b>✓ You have this roll</b><small>${o.x.eq?'Equipped on ':'On '}${esc(locN(o.x.loc))}</small></div>`;
  return `<div class="rhv">${o?`<b>Closest copy is missing ${o.miss.map(esc).join(', ')}</b>`:"<b>You don't own this weapon yet</b>"}${src}</div>`}
function drawSaved(only){
  $('nsaved').textContent=saved.length;
  const hv=signed()&&LV.items.length?saved.filter(s=>{const o=rollHave(s);return o&&!o.miss.length}).length:null;
  $('snote').textContent=(hv!=null&&saved.length?`You have ${hv} of ${saved.length} saved roll${saved.length>1?'s':''}. `:'')+(where?'Saved rolls are stored in '+where+'.':'');
  const card=s=>{const w=byHash[s.w];return `<div class="roll${w?.r?' x':''}"><div class="shot"><i style="${w?shot(w):''}"></i></div><div class="in"><div class="hd">${w?`<span class="ic" style="${icn(w)}">${wmI(w)}</span>`:''}<div><h3>${esc(s.n)}</h3><small>${esc(w?.t||'')}${w?.e?' · '+esc(w.e):''} · ${new Date(s.t).toLocaleDateString(undefined,{month:'short',day:'numeric'})}</small></div></div>
  <div class="spk" style="--n:${Math.min(5,(s.p||[]).length)}">${(s.p||[]).map(p=>{const i=w?w.p.findIndex(c=>c.includes(p)):-1;return `<div title="${esc((P[p]||[])[1]||'')}"><span class="spi">${pic(p)}</span><b>${esc((P[p]||['Unknown perk'])[0])}</b>${i>=0?`<em>${esc(COLN(w,i))}</em>`:''}</div>`}).join('')}</div>${s.note?`<p>${esc(s.note)}</p>`:''}${haveHtml(s)}
  <div class="btns"><button class="ghost" data-o="${esc(s.w)}">Open</button><button class="ghost" data-d="${esc(s.id)}">Delete</button></div></div></div>`};
  const none='<div class="empty">No saved rolls yet. Open a weapon, tap the perks you want and press Save roll.</div>';
  if(drawSaved.g!=='o'||!saved.length){$('slist').classList.remove('grp');$('slist').innerHTML=saved.map(card).join('')||none}
  else{const feat=ROT?[...ROT.raids,...(ROT.dungeons||[])].filter(x=>x.f).map(x=>x.n.toLowerCase()):[];const by={};
    for(const s of saved){const o=(byHash[s.w]?.o||'Other').split('\n')[0].replace('. Attune to it for more drops','');(by[o]=by[o]||[]).push(s)}
    const isF=o=>feat.some(f=>o.toLowerCase().includes(f));
    $('slist').classList.add('grp');
    $('slist').innerHTML=Object.entries(by).sort((a,b)=>isF(b[0])-isF(a[0])||b[1].length-a[1].length).map(([o,ss])=>`<div class="fgrp"><h3 class="fgh"><span>${esc(o)}</span>${isF(o)?'<em>Featured this week</em>':''}<b>${ss.length} roll${ss.length>1?'s':''}</b></h3><div class="rolls">${ss.map(card).join('')}</div></div>`).join('')}
  if(only===1)return;if(W.length&&!cur)drawList();else close.dirty=1;
}
$('sgrp').addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;drawSaved.g=b.dataset.g;$('sgrp').querySelectorAll('.chip').forEach(x=>x.setAttribute('aria-pressed',x===b));drawSaved()});
$('slist').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.o)open(+b.dataset.o);if(b.dataset.d){delRoll(b.dataset.d);toast('Roll deleted')}});

/* ---- routing & controls ---- */
function route(){
  const v={'#guardian':'guardian','#triumphs':'triumphs','#collections':'collections','#saved':'saved','#pve':'rotation','#activities':'rotation','#rotation':'rotation','#pvp':'crucible','#crucible':'crucible','#vault':'vault'}[location.hash]||'weapons';
  const ORD=['weapons','saved','rotation','crucible','guardian','vault','triumphs','collections'];
  for(const k of ORD){$('v-'+k).hidden=v!==k;$('t-'+k).toggleAttribute('aria-current',v===k)}
  const sec=$('v-'+v);
  if(route.prev&&route.prev!==v){sec.classList.remove('go-l','go-r');void sec.offsetWidth;const dir=ORD.indexOf(v)>ORD.indexOf(route.prev)?'r':'l';sec.classList.add('go-'+dir);const sw=$('sweep');sw.className='';void sw.offsetWidth;sw.className='s'+dir;const nt=document.querySelector('header').offsetHeight;if(scrollY>nt)scrollTo({top:nt})}
  if(v!=='guardian')$('gdn').style.minHeight='';route.prev=v;moveInd();
  $('t-'+v)?.scrollIntoView({block:'nearest',inline:'center',behavior:'auto'});route.ready=1;
  if(v==='rotation'||v==='crucible')loadRot();
  if(v==='guardian'||v==='triumphs'||v==='collections')setTimeout(loadProf,0);
  if(v==='vault')setTimeout(()=>loadLive(),0);
}
function moveInd(){const a=document.querySelector('nav a[aria-current]'),i=$('ind');if(!a||!i)return;i.style.width=a.offsetWidth-16+'px';i.style.transform=`translateX(${a.offsetLeft+8}px)`}
addEventListener('resize',moveInd);document.fonts?.ready.then(moveInd);
addEventListener('hashchange',route);route();
$('q').addEventListener('input',e=>{st.q=e.target.value;shown=72;clearTimeout(drawList.qt);drawList.qt=setTimeout(()=>{drawList();drawQh()},120);clearTimeout(drawQh.t);drawQh.t=setTimeout(()=>qhAdd('ga-qh',st.q,filtered().length),1500)});
const qhGet=k=>{try{return JSON.parse(localStorage.getItem(k)||'[]')}catch(e){return[]}};
function qhAdd(k,q,n){q=q.trim();if(q.length<3||!n)return;const l=[q,...qhGet(k).filter(x=>x.toLowerCase()!==q.toLowerCase())].slice(0,6);try{localStorage.setItem(k,JSON.stringify(l))}catch(e){}if(k==='ga-qh')drawQh()}
const qhHtml=(k,id)=>{const l=qhGet(k);return l.length?`<div class="qh" id="${id}"><span>Recent</span>${l.map(q=>`<button class="chip" data-q="${esc(q)}">${esc(q)}</button>`).join('')}<button class="lnk" data-qclr="${k}">clear</button></div>`:''};
function drawQh(){const el=$('qh');if(el)el.outerHTML=st.q?'<div class="qh" id="qh"></div>':(qhHtml('ga-qh','qh')||'<div class="qh" id="qh"></div>')}
document.addEventListener('click',e=>{const b=e.target.closest('#qh [data-q]');if(b){st.q=$('q').value=b.dataset.q;shown=72;drawList();drawQh();return}
  const v=e.target.closest('#vqh [data-q]');if(v){vF.q=v.dataset.q;drawVault();return}
  const c=e.target.closest('[data-qclr]');if(c){try{localStorage.removeItem(c.dataset.qclr)}catch(e){}c.dataset.qclr==='ga-qh'?drawQh():drawVault()}});
$('type').addEventListener('change',e=>{st.type=e.target.value;shown=72;drawList()});
$('sort').addEventListener('change',e=>{st.sort=e.target.value;drawList()});
/* custom dropdowns */
function ddSync(){document.querySelectorAll('.dd').forEach(b=>{const s=$(b.dataset.for);if(s)b.firstChild.textContent=(b.classList.contains('vsd')?'Sort: ':'')+(s.selectedOptions[0]?.textContent||'')})}
function ddOpen(b){const sel=$(b.dataset.for),cnt={};if(sel.id==='type')W.forEach(w=>cnt[w.t]=(cnt[w.t]||0)+1);
  const pk=$('picker');pk.innerHTML=`<div class="pbk"></div><div class="psh" role="dialog" aria-label="${esc(sel.getAttribute('aria-label'))}"><div class="phd"><b>${esc(sel.getAttribute('aria-label'))}</b><button class="px" aria-label="Close">×</button></div><div class="pls">${[...sel.options].map(o=>`<button data-v="${esc(o.value)}" aria-pressed="${o.selected}"><span>${esc(o.textContent)}</span>${sel.id==='type'?`<em>${o.value?cnt[o.value]||0:W.length}</em>`:''}</button>`).join('')}</div></div>`;
  pk.dataset.for=sel.id;pk.classList.add('on');pk.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'center'});}
function ddClose(){$('picker').classList.remove('on')}
document.addEventListener('click',e=>{const b=e.target.closest('.dd');if(b)ddOpen(b)});
$('picker').addEventListener('click',e=>{if(e.target.closest('.pbk,.px'))return ddClose();if($('picker').dataset.for==='vault')return;const o=e.target.closest('.pls button');if(!o)return;const sel=$($('picker').dataset.for);sel.value=o.dataset.v;sel.dispatchEvent(new Event('change',{bubbles:true}));ddSync();ddClose()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&$('picker').classList.contains('on'))ddClose()});
ddSync();
$('chips').addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;const k=b.dataset.k,v=b.dataset.v;st[k]=st[k]===v?'':v;shown=72;chips();drawList()});
$('more').addEventListener('click',()=>{shown+=72;drawList()});
$('list').addEventListener('click',e=>{const b=e.target.closest('.t');if(b)open(+b.dataset.h)});
const preShot=e=>{const b=e.target.closest?.('.t');const w=b&&byHash[b.dataset.h];if(!w?.g||preShot.s===w.g[0])return;preShot.s=w.g[0];const i=new Image();i.src=`img/g/${w.g[0]}.jpg?b=${BLD}`;i.decode?.().catch(()=>{})};
$('list').addEventListener('pointerdown',preShot,{passive:true});$('list').addEventListener('pointerover',preShot,{passive:true});

window.claude?.hot?.snapshot?.(()=>({st,cur:cur?.h||null,pick}));

/* ---- rotation ---- */
var ROT=null,rotP=null;
const fmtD=d=>new Date(d).toLocaleDateString(undefined,{month:'short',day:'numeric'});
const left=d=>{let s=Math.max(0,(new Date(d)-Date.now())/1000|0);const dd=s/86400|0,h=s%86400/3600|0,m=s%3600/60|0;return dd?`${dd}d ${h}h`:`${h}h ${m}m`};
function loadRot(){
  rotP=rotP||fetch('rotation.json',{cache:'no-cache'}).then(r=>r.json()).then(d=>{ROT=d;drawCheck();JSON.stringify(d).replace(/"img":"([^"]+)"/g,(_,u)=>{new Image().src=u});drawRot();drawCru();$('rst').innerHTML=`Reset <b>${left(d.end)}</b>`;hsub()}).catch(()=>{rotP=null;$('rot').innerHTML=$('cru').innerHTML='<div class="empty">Could not load the rotation. Reload the page to try again.</div>'});
}
let nfT=0;
function nfBody(){const t=ROT?.nightfall?.tiers?.[nfT];if(!t)return'';return `<div class="pl">Recommended power <b>${esc(t.pl)}</b></div><div class="mods">${t.mods.map(m=>`<div class="mod">${m.img?`<img src="${encodeURI(m.img)}" alt="">`:''}<span><b>${esc(m.n)}</b><small>${esc(m.d)}</small></span></div>`).join('')}</div>`}
function rcard(x){return `<div class="rc" style="${x.img?`background-image:url(${encodeURI(x.img)})`:'background-image:linear-gradient(135deg,#3a1d1d,#121212 70%)'}"><div class="in"><h3>${esc(x.n)}</h3>${x.d?`<p>${esc(x.d.replace(/^"|"$/g,''))}</p>`:''}<div class="bd">${x.f?'<span class="ch">Weekly challenge</span>':''}${x.ev?'<span class="ch">Live event</span>':''}${x.m.map(m=>`<span>${esc(m)}</span>`).join('')}</div></div></div>`}
let XV=null,xvP=null;
async function xurCheck(){if(xvP||!signed()||!LV.chars.length||!ROT?.xur)return;
  xvP=(async()=>{try{const r=await bapi(`/Destiny2/${LV.mt}/Profile/${LV.mid}/Character/${LV.chars[0].id}/Vendors/2190858386/?components=402,305,310`);
    const sales=r.sales?.data||{},sk=r.itemComponents?.sockets?.data||{},rp=r.itemComponents?.reusablePlugs?.data||{},v={};
    if(!RR)await loadRR();
    for(const[k,s]of Object.entries(sales)){const names=new Set();for(const q of sk[k]?.sockets||[])if(q.plugHash)names.add(pq(String(q.plugHash))?.[0]);for(const a of Object.values(rp[k]?.plugs||{}))for(const q of a)names.add(pq(String(q.plugItemHash))?.[0]);
      names.delete(undefined);const n=DEF?.[s.itemHash]?.[0]||byHash[s.itemHash]?.n||'';v[s.itemHash]=rmatch({h:s.itemHash,n,pk:names})}
    XV=v}catch(e){XV={}}drawRot()})()}
function xurItems(x,byN){if(signed()&&!XV&&LV.chars.length)setTimeout(xurCheck,0);const own=new Set(LV.items.map(y=>y.n));return x.items.map(i=>{const w=byN[i.n],m=XV?.[i.h],o=own.has(i.n);return `<button class="xi${i.r==='Exotic'?'':' l'}"${w?` data-h="${w.h}"`:' disabled style="cursor:default"'}>${i.img?`<img src="${encodeURI(i.img)}" alt="">`:''}<span><b>${esc(i.n)}</b><small>${esc(i.t||i.r)}</small>${o||m?`<span class="xtg">${o?'<em class="own">✓ You have it</em>':''}${m?`<em class="gr">★ Popular ${m.pve?'PvE':'PvP'} roll</em>`:''}</span>`:''}</span><span class="cost">${i.c.map(c=>`${c[1]}<small>${esc(c[0])}</small>`).join('')}</span></button>`}).join('')}
let NEWS=null,newsP=null;
function loadNews(){if(newsP)return newsP;try{const c=JSON.parse(sessionStorage.getItem('ga-news2')||'null');if(c&&Date.now()-c.t<18e5){NEWS=c.l;drawNews();return newsP=Promise.resolve()}}catch(e){}
  newsP=Promise.all([bapi('/Content/Rss/NewsArticles/0/?categoryfilter=destiny'),bapi('/Content/Rss/NewsArticles/0/')]).then(([a,b])=>{const seen=new Set();NEWS=[...(a.NewsArticles||[]),...(b.NewsArticles||[]).filter(x=>/destiny/i.test(x.Title))].filter(x=>!seen.has(x.Link)&&seen.add(x.Link)).sort((p,q)=>new Date(q.PubDate)-new Date(p.PubDate)).slice(0,6).map(a=>({t:a.Title,u:a.Link,d:a.PubDate,s:a.Description,i:a.ImagePath||a.OptionalMobileImagePath||''}));try{sessionStorage.setItem('ga-news2',JSON.stringify({t:Date.now(),l:NEWS}))}catch(e){}drawNews()}).catch(()=>{NEWS=[];drawNews()});return newsP}
function drawNews(){const el=$('news');if(!el)return;if(!NEWS){if(LV.key&&location.hash==='#pve')loadNews();el.innerHTML='';return}if(!NEWS.length){el.innerHTML='';return}
  const url=u=>/^https?:/.test(u)?u:BN+u;
  el.innerHTML=`<h3 class="sgh">Bungie news</h3><div class="nws">${NEWS.map(a=>`<a class="nw" href="${esc(url(a.u))}" target="_blank" rel="noopener">${a.i?`<img src="${esc(url(a.i))}" alt="" loading="lazy">`:''}<span><b>${esc(a.t)}</b><small>${new Date(a.d).toLocaleDateString(undefined,{month:'short',day:'numeric'})}${a.s?' · '+esc(a.s):''}</small></span></a>`).join('')}</div>`}
function lootSrc(o){const cc=(o||'').match(/→ ([^→\n]+) → Customize → turn on Classic Collector/);if(cc)return [cc[1],'m'];o=(o||'').split('\n').find(x=>/raid|dungeon/i.test(x));if(!o)return null;const q=o.match(/"([^"]+?)\.?"/);let n=q?q[1]:o.replace(/^(Acquired from the raid|Found in the)\s*/i,'').replace(/\s*(raid lair|raid|dungeon)\.?$/i,'').trim();return [n,/dungeon/i.test(o)?'d':'r']}
function drawLoot(){const el=$('loot');if(!el||!W.length)return;const g={};for(const w of W){const s=lootSrc(w.o);if(!s)continue;const o=g[s[0]]=g[s[0]]||{k:s[1],w:[]};const bn=w.n.replace(/\s*\((Adept|Harrowed|Timelost)\)$/,'');if(!o.w.some(y=>y.n.replace(/\s*\((Adept|Harrowed|Timelost)\)$/,'')===bn))o.w.push(w)}
  const ks=Object.keys(g).sort((a,b)=>g[a].k.localeCompare(g[b].k)*-1||a.localeCompare(b));if(!ks.length){el.innerHTML='';return}
  el.innerHTML=`<h3 class="sgh">Loot tables</h3><p class="note">Tap one to see the weapons it drops. For exotic missions, go to Portal → Pinnacle Ops → the mission → Customize and turn on Classic Collector first.${signed()?' ✓ marks the ones you have.':''}</p>${ks.map(k=>`<details class="lt" data-lt="${esc(k)}"><summary><b>${esc(k)}</b><small>${{r:'Raid',m:'Exotic mission',d:'Dungeon'}[g[k].k]} · ${g[k].w.length} weapons</small></summary><div class="ltb"></div></details>`).join('')}`;
  drawLoot.g=g}
document.addEventListener('toggle',e=>{const d=e.target;if(!d.matches?.('details.lt')||!d.open)return;const o=drawLoot.g?.[d.dataset.lt];if(!o)return;const own=new Set(LV.items.map(x=>x.n.replace(/\s*\((Adept|Harrowed|Timelost)\)$/,'')));
  d.querySelector('.ltb').innerHTML=o.w.map(w=>`<button class="lti${own.has(w.n.replace(/\s*\((Adept|Harrowed|Timelost)\)$/,''))?' own':''}" data-h="${w.h}"><span class="ic" style="${icn(w)}"></span><span><b>${esc(w.n)}</b><small>${esc(w.t)}</small></span>${own.has(w.n.replace(/\s*\((Adept|Harrowed|Timelost)\)$/,''))?'<i>✓</i>':''}</button>`).join('')},true);
$('favr').addEventListener('click',e=>{const b=e.target.closest('[data-own]');if(!b)return;const x=LV.items.find(y=>y.id===b.dataset.own);if(x)openOwn(x)});
$('loot').addEventListener('click',e=>{const b=e.target.closest('.lti[data-h]');if(b)open(+b.dataset.h)});
function drawRot(){
  const d=ROT;if(!d)return;
  const f=d.raids.filter(x=>x.f),o=d.raids.filter(x=>!x.f),x=d.xur,dg=d.dungeons||[],fd=dg.filter(x=>x.f),od=dg.filter(x=>!x.f),nf=d.nightfall,cr=d.crucible||[],ce=cr.filter(g=>g.ev),cn=cr.filter(g=>!g.ev);
  const byN={};W.forEach(w=>byN[w.n]=w);
  let wsum='';try{if(Date.now()-new Date(d.start)<2*864e5&&localStorage.getItem('ga-wsum')!==d.start){const xa=new Date(new Date(d.start).getTime()+3*864e5);
    wsum=`<div class="wsum"><div class="wsh"><b>New this week</b><button class="lnk" id="wsx">Dismiss</button></div><ul>${f.length?`<li>Featured raid${f.length>1?'s':''}: <b>${f.map(x=>esc(x.n)).join(', ')}</b></li>`:''}${fd.length?`<li>Featured dungeon${fd.length>1?'s':''}: <b>${fd.map(x=>esc(x.n)).join(', ')}</b></li>`:''}${nf?`<li>Nightfall: <b>${esc(nf.n)}</b></li>`:''}${ce.length?`<li>PvP: <b>${ce.map(g=>esc(g.n)).join(', ')}</b></li>`:''}<li>Xûr arrives <b>${xa.toLocaleString(undefined,{weekday:'long',hour:'numeric',minute:'2-digit'})}</b></li></ul></div>`}}catch(e){}
  $('rot').innerHTML=`${wsum}<div class="rot-hd"><h2>Week of ${fmtD(d.start)}</h2><div class="cd" id="cd">Reset in ${left(d.end)}<small>${new Date(d.end).toLocaleString(undefined,{weekday:'long',hour:'numeric',minute:'2-digit'})}</small></div></div>
  <h3 class="rsec">Featured raids</h3><div class="feat">${f.map(rcard).join('')||'<div class="empty">No featured raids listed this week.</div>'}</div>
  ${fd.length?`<h3 class="rsec">Featured dungeons</h3><div class="feat">${fd.map(rcard).join('')}</div>`:''}
  ${nf?`<h3 class="rsec">Nightfall</h3><div class="nf">${rcard({n:nf.n,img:nf.img,m:[],d:''})}<div class="tabs" id="nft">${nf.tiers.map((t,i)=>`<button data-i="${i}" aria-pressed="${i===nfT}">${esc(t.n)}</button>`).join('')}</div><div id="nfb">${nfBody()}</div></div>`:''}
  ${x?(()=>{const arr=new Date(new Date(d.start).getTime()+3*864e5),now=Date.now(),here=now>=arr&&now<new Date(d.end),fresh=new Date(d.updated)>=arr,when=arr.toLocaleString(undefined,{weekday:'long',hour:'numeric',minute:'2-digit'});
   return here&&fresh?`<h3 class="rsec">${esc(x.n)}</h3><p class="note" style="margin:-4px 0 12px">${esc(x.sub)} · here until the weekly reset</p><div class="xur">${xurItems(x,byN)}</div>`
   :`<h3 class="rsec">${esc(x.n)}</h3><div class="xaway"><b>${here?'Xûr has arrived':'Xûr is away'}</b><span>${here?'His inventory shows here after the next data refresh.':`He arrives ${esc(when)} and stays until the weekly reset.`}</span></div>`})():''}
  <h3 class="rsec">All other raids</h3><div class="others">${o.map(rcard).join('')}</div>
  ${od.length?`<h3 class="rsec">All other dungeons</h3><div class="others">${od.map(rcard).join('')}</div>`:''}
  <p class="note">From Bungie's live data, last updated ${new Date(d.updated).toLocaleString()}.</p>`;
}
function drawCru(){
  const d=ROT;if(!d)return;const t=d.trials,cr=d.crucible||[],ce=cr.filter(g=>g.ev),cn=cr.filter(g=>!g.ev);
  let prep='';if(signed()&&LV.items.length){if(!RR&&!rrP)loadRR().then(()=>RR&&drawCru());
    const best=LV.items.filter(x=>WB.includes(x.b)&&rmatch(x)?.pvp).sort((a,b)=>rmatch(a).pvp-rmatch(b).pvp||b.pl-a.pl).slice(0,12);
    const live=t?.live?'Trials of Osiris is live':ce.length?ce.map(g=>g.n).join(' and ')+' is live':'';
    prep=`<h3 class="rsec">${live?esc(live)+': your best PvP rolls':'Your best PvP rolls'}</h3><div class="pvpb">${best.map(x=>{const r=rmatch(x).pvp;return `<button class="pvr" data-pv="${x.id}">${x.ic?`<img src="${BN+x.ic}" alt="" loading="lazy">`:'<span></span>'}<span><b>${esc(x.n)}</b><small>${esc(x.t)} · ${esc(locN(x.loc))}</small></span><em>PvP roll #${r}</em></button>`}).join('')||'<p class="note">None of your weapons match a popular PvP roll yet.</p>'}</div>`}
  $('cru').innerHTML=`<div class="rot-hd"><h2>PvP</h2><div class="cd">Week of ${fmtD(d.start)}<small>Resets ${new Date(d.end).toLocaleString(undefined,{weekday:'long',hour:'numeric',minute:'2-digit'})}</small></div></div>
  <h3 class="rsec">This week</h3><div class="feat wk">${ce.map(g=>rcard({n:g.n,img:g.img,d:g.d,f:0,ev:1,m:g.m})).join('')}
  ${t?`<div class="trials${t.live?'':' off'}"><div class="rc" style="background-image:url(${encodeURI(t.img)})"><div class="in"><h3>Trials of Osiris</h3><p>${esc(t.d)}</p><div class="bd">${t.live?'<span class="ch">Live now</span>'+t.m.map(m=>`<span>${esc(m)}</span>`).join(''):'<span class="no">Not live right now</span>'}</div>${t.live?'':'<small class="tn">Trials runs from the Friday reset until the weekly reset on the weekends it is scheduled. This card shows Live now once a refresh picks it up.</small>'}</div></div></div>`:''}</div>
  <h3 class="rsec">Playlists</h3><div class="others">${cn.map(g=>rcard({n:g.n,img:g.img,d:g.d,f:0,m:g.x})).join('')||'<div class="empty">No Crucible playlists listed this week.</div>'}</div>
  <p class="note">The Crucible playlists Bungie lists as available this week, last updated ${new Date(d.updated).toLocaleString()}.</p>${prep}`;
}
/* ---- weekly checklist: ticks reset each weekly reset ---- */
function chkRows(){const d=ROT;if(!d)return[];const r=[];
  for(const x of d.raids.filter(x=>x.f))r.push(['raid:'+x.n,x.n,'Featured raid']);
  for(const x of (d.dungeons||[]).filter(x=>x.f))r.push(['dgn:'+x.n,x.n,'Featured dungeon']);
  if(d.nightfall)r.push(['nf',d.nightfall.n,'Nightfall']);
  for(const c of GX.ck)r.push(['ck:'+c.id,c.n,'Your own',c.id]);return r}
function drawCheck(){const el=$('chk');if(!el||!ROT)return;const wk=ROT.start,rows=chkRows();
  const cols=LV.chars.length?LV.chars.map(c=>[c.id,c.c]):[['me','Done']];
  const on=(k,c)=>GX.wk[wk+'|'+k+'|'+c]?.v===1;
  const done=rows.reduce((a,[k])=>a+cols.filter(([c])=>on(k,c)).length,0),all=rows.length*cols.length;
  el.innerHTML=`<div class="chk"><div class="chh"><h3 class="rsec">This week's checklist</h3><span>${done}/${all}</span></div>
  <div class="cht" style="--n:${cols.length}"><div class="chr hd"><span></span>${cols.map(([,n])=>`<b>${esc(n)}</b>`).join('')}</div>
  ${rows.map(([k,n,s,id])=>`<div class="chr"><span><b>${esc(n)}</b><small>${esc(s)}${id?` · <button class="lnk" data-ckdel="${id}">remove</button>`:''}</small></span>${cols.map(([c,cn])=>`<button class="tick" data-k="${esc(k)}" data-c="${c}" aria-pressed="${on(k,c)}" aria-label="${esc(n)} done on ${esc(cn)}"></button>`).join('')}</div>`).join('')}</div>
  <form class="chadd" id="chadd"><input id="ckn" maxlength="40" placeholder="Add your own, e.g. Weekly bounties" aria-label="Add a checklist item" autocomplete="off"><button class="ghost">Add</button></form>
  <small class="note">Ticks clear at the weekly reset.${LV.chars.length?'':' Sign in to tick per character.'}</small></div>`}
$('chk').addEventListener('click',e=>{const b=e.target.closest('.tick');
  if(b){const wk=ROT.start,k=wk+'|'+b.dataset.k+'|'+b.dataset.c,v=GX.wk[k]?.v===1?0:1;for(const x in GX.wk)if(!x.startsWith(wk+'|'))delete GX.wk[x];GX.wk[k]={v,t:Date.now()};gxSet();b.setAttribute('aria-pressed',v===1);b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop');drawCheck.t=setTimeout(drawCheck,350);return}
  const d=e.target.closest('[data-ckdel]');if(d){GX.ck=GX.ck.filter(c=>c.id!==d.dataset.ckdel);DEL[d.dataset.ckdel]=Date.now();lsSave();gxSet();drawCheck()}});
$('chk').addEventListener('submit',e=>{e.preventDefault();const n=$('ckn').value.trim().slice(0,40);if(!n)return;const now=Date.now();GX.ck.push({id:'C'+now.toString(36),n,t:now,t0:now});gxSet();drawCheck();$('ckn').focus()});
$('cru').addEventListener('click',e=>{const b=e.target.closest('[data-pv]');if(!b)return;const x=LV.items.find(y=>y.id===b.dataset.pv);if(x)openOwn(x)});
$('rot').addEventListener('click',e=>{const sx=e.target.closest('#wsx');if(sx){try{localStorage.setItem('ga-wsum',ROT.start)}catch(e){}return drawRot()}const t=e.target.closest('#nft button');if(t){nfT=+t.dataset.i;$('nft').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===t));$('nfb').innerHTML=nfBody();return}const b=e.target.closest('.xi[data-h]');if(b)open(+b.dataset.h)});
setInterval(()=>{if(!ROT)return;if($('cd'))$('cd').firstChild.textContent='Reset in '+left(ROT.end);$('rst').innerHTML='Reset <b>'+left(ROT.end)+'</b>'},30000);

/* ---- guardian, triumphs, collections ---- */
var gT='gear',HIST={},CLR=null,clrP=null,ADN={},PMD={};
const dur=s=>{s=Math.round(s||0);const hh=s/3600|0,m=s%3600/60|0;return hh?`${hh}h ${m}m`:`${m}m ${s%60}s`};
const actN=hh=>ADN[hh]||(DF?.act?.[hh]?.[0])||'';
async function defOf(kind,hh,store){if(store[hh])return store[hh];try{const r=await bapi(`/Destiny2/Manifest/${kind}/${hh}/`);store[hh]=r.displayProperties?.name?{n:r.displayProperties.name,ic:r.displayProperties.icon||''}:{n:'',ic:''}}catch(e){store[hh]={n:'',ic:''}}return store[hh]}
async function loadHist(c){if(HIST[c.id])return;HIST[c.id]='…';
  try{const r=await bapi(`/Destiny2/${LV.mt}/Account/${LV.mid}/Character/${c.id}/Stats/Activities/?count=15&mode=0`);const acts=r.activities||[];
    const need=[...new Set(acts.flatMap(a=>[a.activityDetails.referenceId,a.activityDetails.directorActivityHash]))].filter(x=>x&&!ADN[x]);
    await Promise.all(need.map(async x=>{const d=await defOf('DestinyActivityDefinition',x,{});ADN[x]=d.n}));
    try{localStorage.setItem('ga-adn',JSON.stringify(ADN))}catch(e){}
    HIST[c.id]=acts}catch(e){HIST[c.id]={err:e.message}}drawProf()}
try{ADN=JSON.parse(localStorage.getItem('ga-adn')||'{}')}catch(e){}
async function loadClr(){if(clrP)return clrP;clrP=(async()=>{try{const by={};
  for(const c of LV.chars){const r=await bapi(`/Destiny2/${LV.mt}/Account/${LV.mid}/Character/${c.id}/Stats/AggregateActivityStats/`);
    for(const a of r.activities||[]){const d=DF?.act?.[a.activityHash];if(!d)continue;const v=a.values||{},n=v.activityCompletions?.basic?.value||0,f=v.fastestCompletionMsForActivity?.basic?.value||0;
      const o=by[d[0]]=by[d[0]]||{n:d[0],k:d[1],c:0,f:0};o.c+=n;if(f&&(!o.f||f<o.f))o.f=f}}
  CLR=Object.values(by).filter(x=>x.c>0).sort((a,b)=>b.c-a.c)}catch(e){CLR={err:e.message}}drawProf()})();return clrP}
function gTabs(){return `<div class="seg full gtabs vscr">${[['gear','Gear'],['top','Top weapons'],['rec','Records'],['hist','History'],['ppl','Played with'],['clr','Clears'],['drops','Recent drops'],['craft','Crafted'],['play','Play time'],['mat','Materials'],['pm','Postmaster'],['ars','Arsenal'],['clan','Clan']].map(([k,l])=>`<button class="chip" data-gt="${k}" aria-pressed="${gT===k}">${l}</button>`).join('')}</div>`}
function gBody(c,i){
  if(gT==='top'){if(!TOPW){if(!topP)setTimeout(loadTop,0);return '<div class="empty">Counting your weapon kills…</div>'}if(TOPW.err)return `<p class="verr">${esc(TOPW.err)}</p>`;
    const by={};for(const[hh,v]of Object.entries(TOPW.all)){const n=byHash[hh]?.n||DEF?.[hh]?.[0];if(!n)continue;const o=by[n]=by[n]||{n,hh,k:0,p:0,s:0,t:0};if(v.k>o.s)o.hh=hh;o.s+=v.k;o.p+=v.p}
    for(const x of LV.items)if(WB.includes(x.b)&&x.kc>0){const o=by[x.n]=by[x.n]||{n:x.n,hh:x.h,k:0,p:null,s:0,t:0};o.t+=x.kc}
    /* Bungie's lifetime stats miss kills the weapon's own tracker has, and the tracker misses older kills: use the higher one */
    for(const o of Object.values(by))o.k=Math.max(o.s,o.t);
    const l=Object.values(by).sort((a,b)=>b.k-a.k).slice(0,20),mx=l[0]?.k||1,ic=hh=>DEF?.[hh]?.[1];
    return `<div class="hist">${l.map((x,k)=>{const w=byHash[x.hh]||W.find(y=>y.n===x.n);return `<${w?'button':'div'} class="twr"${w?` data-th="${w.h}"`:''}><i class="twn">${k+1}</i>${ic(x.hh)?`<img src="${BN+ic(x.hh)}" alt="" loading="lazy">`:'<span class="twi"></span>'}<span class="twt"><b>${esc(x.n)}</b><span class="twb"><i style="width:${x.k/mx*100}%"></i></span><small>${x.k.toLocaleString()} kills${x.p!=null&&x.s?` · ${Math.round(x.p/x.s*100)}% precision`:''}</small></span></${w?'button':'div'}>`}).join('')||'<div class="empty">No weapon kills found.</div>'}<p class="note">All characters, PvE and PvP. Kills come from the trackers on the copies you still have. For exotics, Bungie's lifetime count is used when it's higher. Bungie doesn't share kills from legendaries you've deleted.</p></div>`}
  return gBody2(c,i)}
function pvpHtml(){if(!PVPS){if(!pvpP&&/^#(pvp|crucible)$/.test(location.hash))setTimeout(loadPvp,0);return '<div class="empty">Loading your last matches…</div>'}if(PVPS.err)return `<p class="verr">${esc(PVPS.err)}</p>`;{
    const m=PVPS.m;if(!m.length)return '<div class="empty">No recent PvP matches.</div>';
    const w=m.filter(x=>x.win).length,K=m.reduce((a,x)=>a+x.k,0),D=m.reduce((a,x)=>a+x.d,0),kd=D?K/D:K,mx=Math.max(3,...m.map(x=>x.kd));
    return `<div class="hist"><div class="arsk"><span><b>${Math.round(w/m.length*100)}%</b>win rate</span><span><b>${kd.toFixed(2)}</b>K/D</span><span><b>${(K/m.length).toFixed(1)}</b>kills/match</span><span><b>${m.length}</b>matches</span></div>
    <div class="kdc" role="img" aria-label="K/D per match, oldest to newest">${m.slice().reverse().map(x=>`<i class="${x.win?'w':'l'}" style="height:${Math.max(3,x.kd/mx*100)}%" title="${esc(x.n)}: K/D ${x.kd.toFixed(2)}, ${x.win?'win':'loss'}"></i>`).join('')}<u style="bottom:${100/mx}%"></u></div>
    <p class="note kdl"><span><i class="w"></i>Win</span><span><i class="l"></i>Loss</span><span>Line = 1.0 K/D · oldest → newest</span></p>
    ${m.slice(0,8).map(x=>`<div class="hr tap" role="button" tabindex="0" data-pgcr="${x.id||''}" data-pn="${esc(x.n)}"><div><b>${esc(x.n)}</b><small>${ago(x.t)}</small></div><div class="hv">${x.win?'<b class="win">Victory</b>':'<b class="loss">Defeat</b>'}<small>${x.k} kills · ${x.d} deaths · K/D ${x.kd.toFixed(2)}</small></div></div>`).join('')}<p class="note">Your last ${m.length} PvP matches on all characters.</p></div>`}}
const PMN={10:'Control',12:'Clash',19:'Iron Banner',25:'Mayhem',31:'Supremacy',37:'Survival',38:'Countdown',48:'Rumble',49:'Doubles',59:'Showdown',60:'Lockdown',61:'Scorched',62:'Team Scorched',65:'Breakthrough',67:'Salvage',68:'Clash',71:'Clash',72:'Clash',73:'Control',74:'Control',80:'Elimination',81:'Momentum',84:'Trials of Osiris',88:'Rift',89:'Zone Control',90:'Iron Banner',91:'Iron Banner',92:'Relic'};
let MAPS=null,mapP=null,mapV='map';
async function loadMaps(){if(mapP)return mapP;drawPvps.w=1;mapP=(async()=>{try{const map={},mode={};let n=0;const add=(o,k,win,a)=>{const e=o[k]=o[k]||{n:0,w:0,k:0,d:0};e.n++;e.w+=win;e.k+=a.kills?.basic?.value||0;e.d+=a.deaths?.basic?.value||0};
  const [,...rs]=await Promise.all([loadEx(),...LV.chars.map(c=>bapi(`/Destiny2/${LV.mt}/Account/${LV.mid}/Character/${c.id}/Stats/Activities/?count=250&mode=5`))]);
  for(const r of rs)for(const a of r.activities||[]){const d=a.activityDetails,v=a.values||{},s=v.standing?.basic?.value;if(d.isPrivate||s==null)continue;n++;const win=s===0?1:0,ms=d.modes||[d.mode];
    const mn=ms.map(q=>PMN[q]).filter(Boolean),mp=EX.maps[d.referenceId];if(mp)add(map,mp,win,v);add(mode,ms.includes(84)?PMN[84]:ms.some(q=>[19,90,91].includes(q))?'Iron Banner':mn[mn.length-1]||'Other',win,v)}
  MAPS={map,mode,n}}catch(e){MAPS={err:e.message};mapP=null}drawPvps.w=0;drawPvps()})();return mapP}
function mapHtml(){if(!MAPS)return drawPvps.w?'<div class="empty">Going through your matches…</div>':'<button class="ghost mpb" data-maps>Show my best maps</button>';if(MAPS.err)return `<p class="verr">${esc(MAPS.err)}</p><button class="ghost mpb" data-maps>Try again</button>`;
  const l=Object.entries(MAPS[mapV]).map(([n,o])=>({n,m:o.n,w:o.w,k:o.k,d:o.d,r:o.w/o.n})).sort((a,b)=>(b.m>=3)-(a.m>=3)||b.r-a.r||b.m-a.m);
  return `<h3 class="sgh">Best ${mapV==='map'?'maps':'modes'}</h3><div class="seg full" id="mpt">${[['map','Maps'],['mode','Modes']].map(([k,t])=>`<button class="chip" data-mpv="${k}" aria-pressed="${mapV===k}">${t}</button>`).join('')}</div><div class="hist">${l.map(x=>`<div class="hr${x.m<3?' few':''}"><div><b>${esc(x.n)}</b><span class="mbar"><i style="width:${Math.round(x.r*100)}%"></i></span></div><div class="hv"><b class="${x.r>=.5?'win':'loss'}">${Math.round(x.r*100)}% wins</b><small>${x.w} of ${x.m} · K/D ${(x.d?x.k/x.d:x.k).toFixed(2)}</small></div></div>`).join('')||'<div class="empty">No PvP matches found.</div>'}<p class="note">Your last ${MAPS.n.toLocaleString()} PvP matches, best win rate first. Anything played fewer than 3 times is at the end.</p></div>`}
function drawPvps(){const el=$('pvps');if(!el)return;if(!signed()||!LV.chars.length){el.innerHTML='';return}el.innerHTML=`<h3 class="sgh">Your PvP stats</h3><div class="pvpb">${pvpHtml()}</div>${mapHtml()}`}
let PPL=null,pplP=null;
async function loadPpl(){if(pplP)return pplP;pplP=(async()=>{try{let ch={};try{ch=JSON.parse(localStorage.getItem('ga-ppl')||'{}')}catch(e){}
  const rs=await Promise.all(LV.chars.map(c=>bapi(`/Destiny2/${LV.mt}/Account/${LV.mid}/Character/${c.id}/Stats/Activities/?count=50&mode=0`))),ids=new Set(LV.chars.map(c=>c.id));
  const acts=rs.flatMap(r=>r.activities||[]).filter(a=>a.activityDetails?.instanceId&&!(a.activityDetails.modes||[]).includes(6)&&a.values?.playerCount?.basic?.value!==1).sort((a,b)=>new Date(b.period)-new Date(a.period)).slice(0,40),todo=acts.filter(a=>!ch[a.activityDetails.instanceId]);let done=0,bad=0;
  await Promise.all(Array.from({length:4},async()=>{for(let a;a=todo.shift();){const id=a.activityDetails.instanceId;try{const r=await pgcr(id),me=(r.entries||[]).find(e=>ids.has(e.characterId)||e.player?.destinyUserInfo?.membershipId===LV.mid),tm=e=>e?.values?.team?.basic?.value,pvp=(r.teams||[]).length>1,seen=new Set();
      if(me)ch[id]={t:a.period,p:pvp?1:0,w:(pvp?me.standing===0:me.values?.completed?.basic?.value===1&&me.values?.completionReason?.basic?.value===0)?1:0,l:(r.entries||[]).flatMap(e=>{const u=e.player?.destinyUserInfo;if(e===me||!u?.membershipId||u.membershipId===LV.mid||seen.has(u.membershipId))return [];seen.add(u.membershipId);return [[u.membershipId,u.bungieGlobalDisplayName||u.displayName||'Guardian',u.bungieGlobalDisplayName?u.bungieGlobalDisplayNameCode||0:0,!pvp||tm(e)===tm(me)?1:0]]})}}catch(e){bad++}
      done++;const el=$('pplp');if(el)el.textContent=`Checking match ${done}…`}}));
  if(bad&&bad===done&&!acts.some(a=>ch[a.activityDetails.instanceId]))throw new Error('Could not reach Bungie for your match reports. Try again later.');
  const keep={},by={};let n=0;for(const a of acts){const id=a.activityDetails.instanceId,m=ch[id];if(!m)continue;keep[id]=m;n++;for(const[i,nm,cd,tg]of m.l){const o=by[i]=by[i]||{n:nm,c:cd,w:0,a:0,g:0,t:m.t};if(tg){o.g++;o.w+=m.w}else o.a++}}
  try{localStorage.setItem('ga-ppl',JSON.stringify(keep))}catch(e){}PPL={n,l:Object.values(by).filter(o=>o.g+o.a>1).sort((a,b)=>b.g-a.g||b.a-a.a).slice(0,40)}}catch(e){PPL={err:e.message}}drawProf()})();return pplP}
function pplHtml(){if(!PPL){if(!pplP)setTimeout(loadPpl,0);return '<div class="empty" id="pplp">Looking through your last matches…</div>'}if(PPL.err)return `<p class="verr">${esc(PPL.err)}</p>`;
  return `<div class="hist">${PPL.l.map(o=>`<div class="hr${o.c?' tap" role="button" tabindex="0" data-pl="'+esc(o.n+'#'+String(o.c).padStart(4,'0')):''}"><div><b>${esc(o.n)}</b><small>Last played ${ago(o.t)}${o.a?` · against you ${o.a}×`:''}</small></div><div class="hv"><b>${o.g?o.g+'× together':o.a+'× against'}</b>${o.g?`<small>${Math.round(o.w/o.g*100)}% won or finished</small>`:''}</div></div>`).join('')||'<div class="empty">Nobody showed up more than once lately.</div>'}<p class="note">People you met more than once in your last ${PPL.n} activities. Tap someone to look them up.</p></div>`}
let REC=null,recP=null;
async function loadRec(){if(recP)return recP;recP=(async()=>{try{const r=await bapi(`/Destiny2/${LV.mt}/Account/${LV.mid}/Stats/?groups=General`);const m=r.mergedAllCharacters?.results||{};REC={e:m.allPvE?.allTime||{},p:m.allPvP?.allTime||{}}}catch(e){REC={err:e.message}}drawProf()})();return recP}
function gBody2(c,i){
  if(gT==='ppl')return i===gSel?pplHtml():'';
  if(gT==='rec'){if(!REC){if(!recP)setTimeout(loadRec,0);return '<div class="empty">Finding your records…</div>'}if(REC.err)return `<p class="verr">${esc(REC.err)}</p>`;
    const F=[['bestSingleGameKills','Most kills in one activity'],['longestKillSpree','Longest kill streak'],['mostPrecisionKills','Most precision kills in one activity'],['longestKillDistance','Longest kill (metres)'],['longestSingleLife','Longest life'],['bestWeaponType','Best weapon type'],['kills','Total kills'],['precisionKills','Total precision kills'],['killsDeathsRatio','K/D'],['activitiesCleared','Activities cleared'],['activitiesWon','Matches won'],['resurrectionsPerformed','Revives'],['orbsDropped','Orbs made']];
    const v=(o,k)=>{const b=o[k]?.basic;if(!b||(!b.value&&k!=='bestWeaponType'))return '–';return ['bestWeaponType','longestSingleLife','killsDeathsRatio'].includes(k)?String(b.displayValue||'–').replace(/([a-z])([A-Z])/g,'$1 $2'):Math.round(b.value).toLocaleString()};
    return `<div class="hist"><div class="rct"><span></span><b>PvE</b><b>PvP</b>${F.map(([k,l])=>[l,v(REC.e,k),v(REC.p,k)]).filter(r=>r[1]!=='–'||r[2]!=='–').map(r=>`<span>${r[0]}</span><b class="n">${esc(r[1])}</b><b class="n">${esc(r[2])}</b>`).join('')}</div><p class="note">All time, on every character, from Bungie's stats.</p></div>`}
  if(gT==='drops'){let dr=[];try{dr=JSON.parse(localStorage.getItem('ga-drops')||'[]')}catch(e){}
    return `<div class="hist">${dr.map(d=>{const x=LV.items.find(y=>y.id===d.id),m=x&&rmatch(x);return `<${x?'button':'div'} class="twr${x?'':' gone'}"${x?` data-own="${x.id}"`:''}>${d.ic?`<img src="${BN+d.ic}" alt="" loading="lazy">`:'<span class="twi"></span>'}<span class="twt"><b>${esc(d.n)}</b><small>${esc(d.t)} · ${new Date(d.at).toLocaleDateString(undefined,{month:'short',day:'numeric'})}${m?` · ★ ${m.pve?'PvE #'+m.pve:'PvP #'+m.pvp}`:''}${x?'':Object.values(LV.pm||{}).some(l=>l.some(q=>q.id===d.id))?' · in postmaster':' · gone'}</small></span></${x?'button':'div'}>`}).join('')||'<div class="empty">No new drops yet. Weapons you get from now on show up here.</div>'}<p class="note">Your last 30 new weapons, noticed each time the site loads your gear. Kept on this device.</p></div>`}
  if(gT==='craft'){const l=LV.items.filter(x=>x.cr&&x.lv!=null).sort((a,b)=>b.lv-a.lv||(b.kc||0)-(a.kc||0));
    return `<div class="hist">${l.map(x=>{const nx=Math.floor(x.lv/10)*10+10,pc=(x.lv%10)/10*100;return `<button class="twr" data-own="${x.id}">${x.ic?`<img src="${BN+x.ic}" alt="" loading="lazy">`:'<span class="twi"></span>'}<span class="twt"><b>${esc(x.n)}</b><span class="twb"><i style="width:${pc}%"></i></span><small>Level ${x.lv} · ${nx-x.lv} to level ${nx}${x.kc!=null?' · '+x.kc.toLocaleString()+' kills':''}</small></span></button>`}).join('')||'<div class="empty">No crafted weapons found.</div>'}<p class="note">Highest level first. Levels go up as you get kills with the weapon.</p></div>`}
  if(gT==='play'){if(!PLAY){if(!playP)setTimeout(loadPlay,0);return '<div class="empty">Adding up your play time…</div>'}if(PLAY.err)return `<p class="verr">${esc(PLAY.err)}</p>`;
    const cats=Object.entries(PLAY.cat).sort((a,b)=>b[1]-a[1]),mx=cats[0]?.[1]||1,dm=Math.max(1,...PLAY.days),tt=PLAY.days.reduce((a,b)=>a+b,0);
    return `<div class="hist"><div class="arsk"><span><b>${hrs((PRO?.chars||[]).reduce((a,c)=>a+c.min,0))}</b>hours total</span><span><b>${(tt/3600).toFixed(1)}</b>hours, 14 days</span><span><b>${PLAY.n}</b>activities</span><span><b>${dur(PLAY.tot/Math.max(1,PLAY.n))}</b>average</span></div>
    <h4 class="hh">Last 14 days</h4><div class="kdc pt">${PLAY.days.map((s,i)=>`<i style="height:${Math.max(2,s/dm*100)}%" title="${new Date(Date.now()-(13-i)*864e5).toLocaleDateString(undefined,{weekday:'short',day:'numeric'})}: ${dur(s)}"></i>`).join('')}</div><p class="note kdl"><span>2 weeks ago</span><span style="margin-left:auto">Today</span></p>
    <h4 class="hh">What you play</h4>${cats.map(([k,s])=>`<div class="twr"><span class="twt"><b>${esc(k)}</b><span class="twb"><i style="width:${s/mx*100}%"></i></span><small>${dur(s)} · ${Math.round(s/PLAY.tot*100)}%</small></span></div>`).join('')}
    <p class="note">From your last ${PLAY.n} activities on all characters.</p></div>`}
  if(gT==='mat'){const R=LV.raw;if(!R)return '<div class="empty">Loading…</div>';const q={},cur=new Set();
    for(const it of R.profileCurrencies?.data?.items||[]){q[it.itemHash]=(q[it.itemHash]||0)+(it.quantity||0);cur.add(it.itemHash)}
    for(const it of R.profileInventory?.data?.items||[])if(MATB.includes(it.bucketHash))q[it.itemHash]=(q[it.itemHash]||0)+(it.quantity||1);
    const qc={};for(const it of R.characterInventories?.data?.[c.id]?.items||[])if(MATB.includes(it.bucketHash))qc[it.itemHash]=(qc[it.itemHash]||0)+(it.quantity||1);
    // Synthweave and Synthcord belong to one class each; the shared list can't be trusted for them, so ask for each character's own amounts
    if(SYL.r!==R){if(!SYL.p){SYL.p=bapi(`/Destiny2/${LV.mt}/Profile/${LV.mid}/?components=600`).then(r=>r.characterCurrencyLookups?.data||{},()=>({})).then(d=>{SYL.r=R;SYL.d=d;SYL.p=null;drawProf()})}if(!SYL.r)return '<div class="empty">Loading…</div>'}
    const SY=[[4238733045,3855200273],[4019412287,3107195131],[1498161294,3552107018]],SA=SY.flat().map(String),sw=String(SY[c.cls]?.[0]),qs={};
    for(const h of SY[c.cls]||[]){const v=SYL.d[c.id]?.itemQuantities,n=v?.[h]??qc[h]??q[h]??(v&&String(h)===sw?0:null);if(n!=null&&(n>0||String(h)===sw))qs[h]=n}
    const hs=Object.keys(q).filter(x=>q[x]>0&&!SA.includes(x)),miss=[...new Set([...hs,...Object.keys(qc),...Object.keys(qs)])].filter(x=>!MATD[x]);
    if(miss.length&&!gBody.mL){gBody.mL=1;Promise.all(miss.map(x=>defOf('DestinyInventoryItemDefinition',x,MATD))).then(()=>{gBody.mL=0;try{localStorage.setItem('ga-md',JSON.stringify(MATD))}catch(e){}drawProf()});return '<div class="empty">Loading material names…</div>'}
    const row=(x,_,src=q)=>`<div class="mti">${MATD[x]?.ic?`<img src="${BN+MATD[x].ic}" alt="" loading="lazy">`:'<span></span>'}<span>${esc(MATD[x]?.n||'Item')}</span><b>${src[x].toLocaleString()}</b></div>`;
    const own=Object.keys(qs).filter(x=>MATD[x]?.n),cc=Object.keys(qc).filter(x=>MATD[x]?.n&&qc[x]>0&&!SA.includes(x));
    const cs=hs.filter(x=>cur.has(+x)&&MATD[x]?.n).sort((a,b)=>q[b]-q[a]),ms=hs.filter(x=>!cur.has(+x)&&MATD[x]?.n).sort((a,b)=>MATD[a].n.localeCompare(MATD[b].n));
    return `<div class="hist">${own.length||cc.length?`<h4 class="hh">${esc(c.c)} only</h4><div class="mtg">${own.map(x=>row(x,0,qs)).join('')}${cc.map(x=>row(x,0,qc)).join('')}</div>`:''}<h4 class="hh">Currencies</h4><div class="mtg">${cs.map(x=>row(x)).join('')||'<p class="note">None.</p>'}</div><h4 class="hh">Materials</h4><div class="mtg">${ms.map(x=>row(x)).join('')||'<p class="note">None.</p>'}</div><p class="note">Currencies and materials are shared by all your characters. Synthweave is different for each class (Strap for Hunter, Plate for Titan, Bolt for Warlock), so each character shows only its own.</p></div>`}
  if(gT==='hist'){const H=HIST[c.id];if(!H){if(i===gSel)setTimeout(()=>loadHist(c),0);return '<div class="empty">Loading recent activity…</div>'}
    if(H==='…')return '<div class="empty">Loading recent activity…</div>';if(H.err)return `<p class="verr">${esc(H.err)}</p>`;
    return `<div class="hist">${H.map(a=>{const v=a.values||{},g=k=>v[k]?.basic?.value,ref=a.activityDetails.referenceId,dir=a.activityDetails.directorActivityHash,nm=(actN(ref)||actN(dir)||'Activity').split(':')[0],sub=actN(dir)&&actN(dir)!==nm?actN(dir):'',pvp=g('standing')!=null&&[5,10,12,15,19,25,31,37,38,48,59,60,61,62,65,68,69,70,71,72,73,74,80,81,84,89,90,91].some(m=>(a.activityDetails.modes||[]).includes(m));
      const res=pvp?(g('standing')===0?'<b class="win">Victory</b>':'<b class="loss">Defeat</b>'):(g('completed')===1&&g('completionReason')===0?'<b class="win">Completed</b>':'<b class="dim">Not finished</b>');
      return `<div class="hr tap" role="button" tabindex="0" data-pgcr="${a.activityDetails.instanceId||''}" data-pn="${esc(nm)}"><div><b>${esc(nm)}</b><small>${esc(sub)}${sub?' · ':''}${ago(a.period)} · ${dur(g('activityDurationSeconds'))}</small></div><div class="hv">${res}<small>${g('kills')??0} kills · K/D ${(g('killsDeathsRatio')??0).toFixed(2)}</small></div></div>`}).join('')||'<div class="empty">No recent activity.</div>'}</div>`}
  if(gT==='clr'&&!WKC&&!wkP&&i===gSel)setTimeout(loadWk,0);
  if(gT==='clr'){if(!CLR){if(i===gSel)setTimeout(loadClr,0);return '<div class="empty">Counting your clears…</div>'}if(CLR.err)return `<p class="verr">${esc(CLR.err)}</p>`;
    const row=x=>`<div class="hr"><div><b>${esc(x.n)}</b><small>${x.f?'Fastest '+dur(x.f/1000):''}</small></div><div class="hv"><b class="cl">${x.c.toLocaleString()}</b><small>clear${x.c===1?'':'s'}</small></div></div>`;
    const rs=CLR.filter(x=>x.k==='r'),ds=CLR.filter(x=>x.k==='d');
    const wk=!WKC?'<p class="note">Checking this week…</p>':WKC.err?'':(()=>{const names=[...new Set([...(ROT?.raids||[]).map(x=>x.n),...(ROT?.dungeons||[]).map(x=>x.n),...Object.keys(WKC.d)])];
      return `<h4 class="hh">This week</h4><div class="wkt" style="--nc:${LV.chars.length}"><div class="wkr wkh"><span></span>${LV.chars.map(c=>`<b>${esc(c.c)}</b>`).join('')}</div>${names.map(n=>`<div class="wkr"><span>${esc(n)}</span>${LV.chars.map(c=>WKC.d[n]?.has(c.id)?'<i class="y">✓</i>':'<i>–</i>').join('')}</div>`).join('')}</div><p class="note">✓ = cleared since the weekly reset on that character.</p>`})();
    return `<div class="hist">${wk}<h4 class="hh">Raids · ${rs.reduce((a,x)=>a+x.c,0)}</h4>${rs.map(row).join('')||'<p class="note">No raid clears yet.</p>'}<h4 class="hh">Dungeons · ${ds.reduce((a,x)=>a+x.c,0)}</h4>${ds.map(row).join('')||'<p class="note">No dungeon clears yet.</p>'}<p class="note">All characters together.</p></div>`}
  if(gT==='pm'){const L=LV.pm?.[c.id]||[];
    const miss=L.filter(x=>!DEF?.[x.h]&&!PMD[x.h]);if(miss.length&&i===gSel&&!gBody.pmL){gBody.pmL=1;Promise.all(miss.map(x=>defOf('DestinyInventoryItemDefinition',x.h,PMD))).then(()=>{gBody.pmL=0;drawProf()})}
    const nm=x=>DEF?.[x.h]?.[0]||PMD[x.h]?.n||'Item',ic=x=>DEF?.[x.h]?.[1]||PMD[x.h]?.ic||'';
    return `<div class="pm"><div class="pmh"><b>${L.length} / 21</b>${L.length>=18?'<span class="verr">Almost full: new drops will be lost</span>':''}${L.length?`<button class="go" data-pmall="${c.id}"${LV.op?' disabled':''}>Pull all</button>`:''}</div>
    ${L.map((x,k)=>`<div class="pmi">${ic(x)?`<img src="${BN+ic(x)}" alt="" loading="lazy">`:'<span></span>'}<span><b>${esc(nm(x))}</b>${x.q>1?`<small>×${x.q}</small>`:''}</span><button class="ghost" data-pm="${k}" data-pc="${c.id}"${LV.op?' disabled':''}>Pull</button></div>`).join('')||'<div class="empty">Postmaster is empty.</div>'}</div>`}
  if(gT==='ars'){const ws=LV.items.filter(x=>WB.includes(x.b)),ty={};for(const x of ws){const o=ty[x.t]=ty[x.t]||{n:0,e:{}};o.n++;const e=DMG[x.e];if(e)o.e[e]=(o.e[e]||0)+1}
    const E=Object.keys(EL);return `<div class="hist ars"><div class="arsk"><span><b>${ws.length}</b>weapons</span><span><b>${ws.filter(x=>x.x).length}</b>exotic</span><span><b>${ws.filter(x=>x.cr).length}</b>crafted</span><span><b>${ws.filter(x=>x.mw).length}</b>masterworked</span></div>
    ${Object.entries(ty).sort((a,b)=>b[1].n-a[1].n).map(([t,o])=>`<div class="hr"><div><b>${esc(t)}</b><small>${o.n} owned${E.filter(e=>!o.e[e]).length?' · missing '+E.filter(e=>!o.e[e]).join(', '):''}</small></div><div class="are">${E.map(e=>`<span class="${o.e[e]?'':'no'}" title="${e}: ${o.e[e]||0}">${eli(e)}<i>${o.e[e]||''}</i></span>`).join('')}</div></div>`).join('')||'<p class="note">No weapons found.</p>'}<p class="note">Every weapon on all characters and in the vault.</p></div>`}
  if(gT==='clan'){if(!CLAN){if(!clanP)setTimeout(loadClan,0);return '<div class="empty">Loading your clan…</div>'}if(CLAN.err)return `<p class="verr">${esc(CLAN.err)}</p>`;if(CLAN.none)return '<div class="empty">You\'re not in a clan.</div>';
    const on=CLAN.m.filter(x=>x.on),off=CLAN.m.filter(x=>!x.on);
    return `<div class="hist"><div class="clh"><b>${esc(CLAN.n)}</b><span><i class="dot"></i>${on.length} online · ${CLAN.m.length} members</span></div>${[...on,...off].map(x=>`<div class="hr"><div><b>${x.on?'<i class="dot"></i>':''}${esc(x.n)}</b><small>${x.on?'Online now':x.last?'Last seen '+ago(x.last*1000):''}</small></div><div class="hv"><small>${x.r}</small></div></div>`).join('')}</div>`}
  return ''}
let CLAN=null,clanP=null,TOPW=null,topP=null,topF='all',PVPS=null,pvpP=null,MATD={};var SYL={r:null,d:{},p:null};const MATB=[3865314626,1469714392];
try{MATD=JSON.parse(localStorage.getItem('ga-md')||'{}')}catch(e){}
let PLAY=null,playP=null,WKC=null,wkP=null;
async function loadWk(){if(wkP)return wkP;wkP=(async()=>{try{const st=ROT?.start?new Date(ROT.start):(()=>{const d=new Date();d.setUTCHours(17,0,0,0);while(d.getUTCDay()!==2||d>new Date())d.setUTCDate(d.getUTCDate()-1);return d})(),d={};
  await Promise.all(LV.chars.flatMap(c=>[4,82].map(async m=>{const r=await bapi(`/Destiny2/${LV.mt}/Account/${LV.mid}/Character/${c.id}/Stats/Activities/?count=25&mode=${m}`);
    for(const a of r.activities||[]){if(new Date(a.period)<st)continue;const v=a.values||{};if(v.completed?.basic?.value!==1||v.completionReason?.basic?.value!==0)continue;
      const n=DF?.act?.[a.activityDetails.directorActivityHash]?.[0]||DF?.act?.[a.activityDetails.referenceId]?.[0];if(n)(d[n]=d[n]||new Set()).add(c.id)}})));
  WKC={d}}catch(e){WKC={err:e.message}}drawProf()})();return wkP}
async function loadPlay(){if(playP)return playP;playP=(async()=>{try{const acts=[];
  await Promise.all(LV.chars.map(async c=>{const r=await bapi(`/Destiny2/${LV.mt}/Account/${LV.mid}/Character/${c.id}/Stats/Activities/?count=100&mode=0`);acts.push(...(r.activities||[]))}));
  const CAT=[[4,'Raids'],[82,'Dungeons'],[5,'PvP'],[63,'Gambit'],[46,'Nightfalls'],[18,'Strikes'],[2,'Story'],[6,'Patrol']];
  const cat={},days=Array(14).fill(0),now=new Date();now.setHours(24,0,0,0);let tot=0;
  for(const a of acts){const s=a.values?.activityDurationSeconds?.basic?.value||0,ms=a.activityDetails?.modes||[a.activityDetails?.mode];const k=(CAT.find(([m])=>ms.includes(m))||[0,'Other'])[1];
    cat[k]=(cat[k]||0)+s;tot+=s;const d=Math.floor((now-new Date(a.period))/864e5);if(d>=0&&d<14)days[13-d]+=s}
  PLAY={cat,days,tot,n:acts.length}}catch(e){PLAY={err:e.message}}drawProf()})();return playP}
async function loadTop(){if(topP)return topP;topP=(async()=>{try{const all={},by={};
  /* deleted characters' kills still count */
  const gone=await bapi(`/Destiny2/${LV.mt}/Account/${LV.mid}/Stats/?groups=General`).then(r=>(r.characters||[]).filter(c=>c.deleted&&!LV.chars.some(y=>y.id===c.characterId)).map(c=>({id:c.characterId,del:1})),()=>[]);
  await Promise.all([...LV.chars,...gone].map(async c=>{let r;try{r=await bapi(`/Destiny2/${LV.mt}/Account/${LV.mid}/Character/${c.id}/Stats/UniqueWeapons/`)}catch(e){if(c.del)return;throw e}const o=by[c.id]={};
    for(const w of r.weapons||[]){const k=w.values?.uniqueWeaponKills?.basic?.value||0,pr=w.values?.uniqueWeaponPrecisionKills?.basic?.value||0;if(!k)continue;o[w.referenceId]={k,p:pr};const a=all[w.referenceId]=all[w.referenceId]||{k:0,p:0};a.k+=k;a.p+=pr}}));
  TOPW={all,by}}catch(e){TOPW={err:e.message}}drawProf()})();return topP}
async function loadPvp(){if(pvpP)return pvpP;pvpP=(async()=>{try{const m=[];
  await Promise.all(LV.chars.map(async c=>{const r=await bapi(`/Destiny2/${LV.mt}/Account/${LV.mid}/Character/${c.id}/Stats/Activities/?count=25&mode=5`);
    for(const a of r.activities||[]){const v=a.values||{},g=k=>v[k]?.basic?.value||0;m.push({t:a.period,id:a.activityDetails.instanceId,n:actN(a.activityDetails.directorActivityHash)||'',dh:a.activityDetails.directorActivityHash,win:g('standing')===0,k:g('kills'),d:g('deaths'),kd:g('deaths')?g('kills')/g('deaths'):g('kills')})}}));
  const l=m.sort((a,b)=>new Date(b.t)-new Date(a.t)).slice(0,25);const need=[...new Set(l.filter(x=>!x.n&&x.dh).map(x=>x.dh))];
  await Promise.all(need.map(async x=>{const d=await defOf('DestinyActivityDefinition',x,{});ADN[x]=d.n}));l.forEach(x=>{x.n=x.n||actN(x.dh)||'Crucible'});
  try{localStorage.setItem('ga-adn',JSON.stringify(ADN))}catch(e){}PVPS={m:l}}catch(e){PVPS={err:e.message}}drawPvps()})();return pvpP}
/* max power: best gear per slot, at most one exotic weapon and one exotic armor piece */
function maxPow(c){if(!LV.items.length)return null;const ok=x=>x.cl===3||x.cl===c.cls;
  const grp=bs=>{const per=bs.map(b=>LV.items.filter(x=>x.b===b&&ok(x)&&x.pl).sort((p,q)=>q.pl-p.pl));if(per.some(a=>!a.length))return null;
    const leg=per.map(a=>a.find(x=>!x.x)),opts=[];if(leg.every(Boolean))opts.push(leg);
    per.forEach((a,i)=>{const e=a.find(x=>x.x);if(!e)return;const s=leg.map((y,j)=>j===i?e:y);if(s.every(Boolean))opts.push(s)});
    return opts.sort((p,q)=>q.reduce((a,x)=>a+x.pl,0)-p.reduce((a,x)=>a+x.pl,0))[0]||null};
  const w=grp(WB),a=grp(AB2);if(!w||!a)return null;const set=[...w,...a],now=[...WB,...AB2].map(b=>LV.items.find(x=>x.loc===c.id&&x.eq&&x.b===b));
  const avg=l=>Math.floor(l.reduce((s,x)=>s+(x?.pl||0),0)/8),low=set.reduce((m,x)=>x.pl<m.pl?x:m,set[0]);
  return {pl:avg(set),cur:avg(now),ids:set.map(x=>x.id),low,diff:set.filter(x=>!(x.loc===c.id&&x.eq)).length}}
let MODS=null,modP=null,SMO=false;
const loadMods=()=>modP=modP||fetch('mods.json',{cache:'no-cache'}).then(r=>r.json()).then(d=>{MODS=d;drawGdn()}).catch(()=>{modP=null;SMO=false;toast('Could not load the mod list');drawGdn()});
function smHtml(c){if(!LV.raw||!c.gear)return '';const btn=`<button class="ghost smb" data-smo aria-expanded="${SMO}">${SMO?'Hide':'Show'} subclass and mods</button>`;if(!SMO)return btn;if(!MODS){loadMods();return btn+'<div class="empty">Loading…</div>'}
  const sk=LV.raw.itemComponents?.sockets?.data||{},pl=g=>(sk[g.id]?.sockets||[]).filter(s=>s.plugHash&&s.isEnabled!==false&&MODS[s.plugHash]).map(s=>MODS[s.plugHash]);
  const chip=m=>`<span class="smc">${m[1]?`<img src="${BN+m[1]}" alt="" loading="lazy">`:''}<span>${esc(m[0])}<small>${esc(m[2])}</small></span></span>`,sub=c.gear.find(g=>g.s==='Subclass'),sp=sub?pl(sub):[];
  const ORD=['Super','Aspect','Fragment','Grenade','Melee','Class ability','Jump'];sp.sort((a,b)=>ORD.indexOf(a[2])-ORD.indexOf(b[2]));
  const ar=['Helmet','Gauntlets','Chest Armor','Leg Armor','Class Armor'].map(s=>{const g=c.gear.find(x=>x.s===s),m=g?pl(g).filter(x=>x[2]==='Mod'):[];return m.length?`<h5>${esc(g.n)}</h5><div class="smg">${m.map(chip).join('')}</div>`:''}).join('');
  return `${btn}<div class="sm">${sub?`<h4 class="hh">${esc(sub.n)}</h4><div class="smg">${sp.map(chip).join('')||'<p class="note">Bungie didn\'t send the abilities.</p>'}</div>`:''}<h4 class="hh">Armor mods</h4>${ar||'<p class="note">No mods on this armor.</p>'}</div>`}
function mpHtml(c){const m=maxPow(c);if(!m)return '';const at=m.cur>=m.pl;
  return `<div class="mpf"><div><span>Max power</span><b>✦${m.pl}</b><small>${at?'You\'re at max power.':`${m.pl-m.cur} higher than what you have on`}${m.low.pl<m.pl?`<br>Lowest: ${esc(SLOT[m.low.b]||'')} ✦${m.low.pl}`:''}</small></div>${at?'':`<button class="ghost" data-mpeq="${m.ids.join(',')}" data-mpc="${c.id}"${LV.op?' disabled':''}>${LV.op==='b'?'Equipping…':'Equip'}</button>`}</div>`}
function pinHtml(){const ps=(PRO?.seals||[]).filter(s=>GX.pn[s.cr]?.v);if(!ps.length)return '';
  return `<div class="pins"><h4 class="hh">Pinned triumphs</h4>${ps.map(s=>{const pc=s.tot?Math.round(s.p/s.tot*100):0;return `<div class="pin1">${s.img?`<img src="${encodeURI(s.img)}" alt="" loading="lazy">`:''}<div><div class="tl"><b>${esc(s.t||s.n)}</b><span>${s.done?'✓ Earned':`${s.p}/${s.tot}`}</span></div><div class="pb"><i style="width:${s.done?100:pc}%"></i></div></div><button class="lnk" data-unpin="${s.cr}" aria-label="Unpin">×</button></div>`}).join('')}</div>`}
async function loadClan(){if(clanP)return clanP;clanP=(async()=>{try{const g=await bapi(`/GroupV2/User/${LV.mt}/${LV.mid}/0/1/`);const gr=g.results?.[0]?.group;if(!gr){CLAN={none:1};return}
  const m=await bapi(`/GroupV2/${gr.groupId}/Members/?currentpage=1`);const RK={1:'Beginner',2:'Member',3:'Admin',4:'Acting founder',5:'Founder'};
  CLAN={n:gr.name,m:(m.results||[]).map(x=>{const u=x.destinyUserInfo||{};return{n:u.bungieGlobalDisplayName||u.displayName||'Guardian',on:!!x.isOnline,last:+x.lastOnlineStatusChange||0,r:RK[x.memberType]||''}}).sort((a,b)=>b.on-a.on||b.last-a.last)}}catch(e){CLAN={err:e.message}}drawProf()})();return clanP}
async function pull(c,list){if(LV.op)return;LV.op='pm';drawProf();let ok=0;
  for(const x of list){try{await bapi('/Destiny2/Actions/Items/PullFromPostmaster/',{itemReferenceHash:x.h,stackSize:x.q,itemId:x.id,characterId:c,membershipType:LV.mt});ok++}catch(e){toast(e.message);break}}
  LV.op=null;if(ok)toast(`Pulled ${ok} item${ok>1?'s':''}`);await loadLive(true)}
var PRO=null,proP=null,gSel=-1,triF='all',colF={k:'',miss:true};
function hsub(){const p=PRO,r=ROT,c=p?.chars?.slice().sort((a,b)=>b.pl-a.pl)[0];const parts=[];
  if(p){const[n,cd]=String(p.name).split('#');parts.push(`<span class="nm">${esc(n)}${cd?`<small>#${esc(cd)}</small>`:''}</span>`)}
  if(c)parts.push(`<span><b>✦${esc(c.pl)}</b> ${esc(c.c)}</span>`);
  if(r)parts.push(`<span class="live"><i></i>Reset <b>${left(r.end)}</b></span>`);
  $('hsub').innerHTML=parts.join('<em>◆</em>')}
var DF=null;
function loadProf(){
  proP=proP||fetch('defs.json',{cache:'no-cache'}).then(r=>r.json()).then(d=>{DF=d}).catch(()=>{proP=null});
  drawProf();return proP;
}
function signCard(id,t,txt){const busy=signed()&&(LV.busy||!LV.err);
  $(id).innerHTML=busy?`<div class="empty">${esc(LV.msg||'Loading from Bungie…')}</div>`:`<div class="vcard"><h2>${t}</h2><p>${txt}</p>${LV.err&&signed()?`<p class="verr">${esc(LV.err)}</p>`:''}${LV.key?'<button class="vbtn" data-signin>Sign in with Bungie</button>':'<a class="vbtn" href="#vault">Set up sign-in</a>'}</div>`}
document.addEventListener('click',e=>{if(e.target.closest('[data-signin]'))signIn()});
const hrs=m=>Math.round(m/60).toLocaleString();
const ago=d=>{const x=(Date.now()-new Date(d))/864e5|0;return x<1?'today':x===1?'yesterday':x+' days ago'};
function drawProf(){drawGdn();drawTri();drawCol()}
function drawGdn(){
  const d=PRO;if(!d)return signCard('gdn','Guardian','Sign in with Bungie to see your characters and the gear they have on.');const byN={};W.forEach(w=>byN[w.n]=w);
  const G=$('gdn'),gsl=[...G.querySelectorAll('.gtabs')].map(x=>x.scrollLeft),gy=scrollY;
  const gh=`<div class="gh"><h2>${esc(d.name)}</h2><div class="kpis"><div class="kpi"><b>${esc(d.rank??'–')}</b><span>Guardian rank</span></div><div class="kpi"><b>${Number(d.score||0).toLocaleString()}</b><span>Triumph score</span></div><div class="kpi"><b>${hrs(d.chars.reduce((a,c)=>a+c.min,0))}</b><span>Hours played</span></div></div></div>
  ${gSel<0?(gSel=d.chars.reduce((m,c,i,a)=>c.pl>a[m].pl?i:m,0),''):''}${pinHtml()}<form class="plk" id="plkf"><input id="plkq" type="search" placeholder="Look up a player, e.g. Name#1234" autocomplete="off" aria-label="Look up a player by Bungie name"><button class="ghost" type="submit">Look up</button></form><div class="csel" role="tablist">${d.chars.map((c,i)=>`<button role="tab" data-ci="${i}" aria-selected="${i===gSel}"><b>${esc(c.c)}</b><span>✦${esc(c.pl)}</span></button>`).join('')}</div>
  <div class="chars">${d.chars.map((c,i)=>`<div class="ch${i===gSel?' on top':''}"><div class="em" style="${c.em?`background-image:url(${encodeURI(c.em)})`:''}"><div class="who"><b>${esc(c.c)}</b>${c.title?`<span>${esc(c.title)}</span>`:''}</div><div class="pl">${esc(c.pl)}</div></div>
  <div class="meta"><span>${esc(c.race)}</span><i>·</i><span><b>${hrs(c.min)}</b> hour${hrs(c.min)==='1'?'':'s'}</span><i>·</i><span>${ago(c.last)}</span></div>
  ${i===gSel||1?gTabs():''}${gT!=='gear'?gBody(c,i):''}<div class="gear"${gT!=='gear'?' hidden':''}>${[['Kinetic Weapons','Energy Weapons','Power Weapons','Ghost','Subclass'],['Helmet','Gauntlets','Chest Armor','Leg Armor','Class Armor']].map(col=>`<div class="gcol">${col.map(sl=>{const g=c.gear.find(x=>x.s===sl);if(!g)return'<div class="gi"></div>';const w=byN[g.n];return `<${w?'button':'div'} class="gi${g.r==='Exotic'?' x':''}${g.mw?' mw':''}"${w?` data-h="${w.h}" data-id="${g.id||''}"`:''}>${g.img?`<span class="gim"><img src="${encodeURI(g.img)}" alt="">${g.wm?`<img class="wm" src="${encodeURI(g.wm)}" alt="">`:''}</span>`:''}<span><b>${esc(g.n)}</b><small>${esc(g.t||g.s)}</small>${g.sk?.length?`<span class="gpk">${g.sk.map(s=>`<i title="${esc(pq(s.e)[0])}">${pI(s.e)}</i>`).join('')}</span>`:''}</span></${w?'button':'div'}>`}).join('')}</div>`).join('')}</div>${gT==='gear'?smHtml(c)+mpHtml(c):''}</div>`).join('')}</div>
  <p class="note">Live from Bungie, updated ${new Date(d.updated).toLocaleTimeString()}. Tap a weapon to open it.</p>`;
  if(gh===drawGdn.last&&G.querySelector('.csel'))return;drawGdn.last=gh;
  if(G.offsetHeight)G.style.minHeight=G.offsetHeight+'px';G.innerHTML=gh;if(scrollY!==gy)scrollTo(0,gy);
  $('gdn').querySelectorAll('.gtabs').forEach((x,i)=>{if(gsl[i])x.scrollLeft=gsl[i];const on=x.querySelector('[aria-pressed=true]');if(on&&(on.offsetLeft<x.scrollLeft||on.offsetLeft+on.offsetWidth>x.scrollLeft+x.clientWidth))x.scrollLeft=on.offsetLeft-12});
}
function nearHtml(){if(!LV.raw)return '<div class="empty">Loading…</div>';if(!EX){loadEx().then(()=>{if(triF==='near')drawTri()}).catch(e=>toast(e.message));return '<div class="empty">Finding your closest triumphs…</div>'}
  if(nearHtml.r!==LV.raw){nearHtml.r=LV.raw;const recs={...(LV.raw.profileRecords?.data?.records||{})},l=[];let cl=0;for(const c of Object.values(LV.raw.characterRecords?.data||{}))for(const k in c.records)if(!(k in recs))recs[k]=c.records[k];
    for(const k in EX.tri){const r=recs[k];if(!r||r.state&1||r.state&24)continue;if(!(r.state&4)){cl++;continue}const io=r.intervalObjectives,os=io?.length?[io[io.length-1]]:r.objectives||[];if(!os.length)continue;let p=0;for(const o of os)p+=o.completionValue?Math.min(1,(o.progress||0)/o.completionValue):0;p/=os.length;if(p>0)l.push({n:EX.tri[k][0],d:EX.tri[k][1],p,os})}
    l.sort((a,b)=>b.p-a.p);nearHtml.v={l:l.slice(0,40),n:l.length,cl}}
  const {l,n,cl}=nearHtml.v;return `${cl?`<p class="note nrc"><b>${cl}</b> finished triumph${cl===1?' is':'s are'} waiting to be claimed in game.</p>`:''}<div class="seals">${l.map(x=>{const o=x.os.length===1?x.os[0]:null,pc=Math.min(99,Math.floor(x.p*100));return `<div class="seal"><div class="tx"><div class="tl"><b>${esc(x.n)}</b><span class="n">${o?`${(o.progress||0).toLocaleString()}/${o.completionValue.toLocaleString()}`:`${x.os.filter(q=>q.complete).length}/${x.os.length} steps`}</span></div><small>${esc(x.d)}</small><div class="pb"><i style="width:${pc}%"></i></div></div></div>`}).join('')||'<div class="empty">No triumphs in progress.</div>'}</div>${n>l.length?`<p class="note">The ${l.length} closest of ${n} in progress.</p>`:''}`}
function drawTri(){
  const d=PRO;if(!d)return signCard('tri','Triumphs','Sign in with Bungie to see your seals and how close you are to each title.');const ss=d.seals.slice().sort((a,b)=>(b.done-a.done)||(b.p/(b.tot||1))-(a.p/(a.tot||1)));
  const done=ss.filter(x=>x.done).length;
  const show=ss.filter(x=>triF==='all'||(triF==='done'?x.done:!x.done));
  $('tri').innerHTML=`<div class="gh"><h2>Triumphs</h2><div class="kpis"><div class="kpi"><b>${done}<small style="font-size:16px;color:var(--mute)"> / ${ss.length}</small></b><span>Seals earned</span></div><div class="kpi"><b>${Number(d.score||0).toLocaleString()}</b><span>Active score</span></div><div class="kpi"><b>${Number(d.lscore||0).toLocaleString()}</b><span>Lifetime score</span></div></div></div>
  <div class="seg full" id="trif">${[['all','All seals'],['prog','In progress'],['done','Earned'],['near','Almost done']].map(([k,l])=>`<button class="chip" data-f="${k}" aria-pressed="${triF===k}">${l}</button>`).join('')}</div>
  ${triF==='near'?nearHtml():(()=>{const row=x=>{const pc=x.tot?Math.round(x.p/x.tot*100):0;const where=x.n&&x.n!==(x.t||x.n)?x.n:'';
    const sub=x.done?[where,x.gild?`<span class="gd">Gilded ×${x.gild}</span>`:''].filter(Boolean).join(' · '):[where,`${pc}%`].filter(Boolean).join(' · ');
    return `<div class="seal${x.done?' done':''}">${x.img?`<img src="${encodeURI(x.img)}" alt="" loading="lazy">`:''}<div class="tx"><div class="tl"><b>${esc(x.t||x.n)}</b><span class="n">${x.done?'✓ Earned':`${x.p}/${x.tot}`}</span>${x.done?'':`<button class="spin" data-pin="${x.cr}" aria-pressed="${!!GX.pn[x.cr]?.v}" aria-label="Pin to Guardian">${GX.pn[x.cr]?.v?'Pinned':'Pin'}</button>`}</div><small>${sub.replace(/<(?!\/?span)/g,'&lt;')||(x.done?'Complete':'')}</small><div class="pb"><i style="width:${x.done?100:pc}%"></i></div></div></div>`};
    if(!show.length)return '<div class="empty">Nothing here yet.</div>';
    if(triF!=='all')return `<div class="seals">${show.map(row).join('')}</div>`;
    const e=show.filter(x=>x.done),g=show.filter(x=>!x.done);
    return (e.length?`<h3 class="sgh">Earned<span>${e.length}</span></h3><div class="seals">${e.map(row).join('')}</div>`:'')+(g.length?`<h3 class="sgh">In progress<span>${g.length}</span></h3><div class="seals">${g.map(row).join('')}</div>`:'')})()}
  <p class="note">Sorted by how close each ${triF==='near'?'triumph':'seal'} is to done. Updated ${new Date(d.updated).toLocaleTimeString()}.</p>`;
}
function drawCol(){
  const d=PRO;if(!d)return signCard('col','Exotic collection','Sign in with Bungie to see which exotics you have and which you are missing.');
  const ks=['Weapon','Titan','Hunter','Warlock'];
  const stat=k=>{const a=d.col.filter(x=>!k||x.k===k);return[a.filter(x=>x.own).length,a.length]};
  const show=d.col.filter(x=>(!colF.k||x.k===colF.k)&&(!colF.miss||!x.own));
  const byN={};W.forEach(w=>byN[w.n]=w);
  const ic=x=>x.ic?`background-image:url(${BN+x.ic});background-size:cover`:'';
  $('col').innerHTML=`<div class="gh"><h2>Exotic collection</h2></div>
  <div id="colf"><div class="seg full">${['',...ks].map(k=>`<button class="chip" data-k="${k}" aria-pressed="${colF.k===k}">${k?(k==='Weapon'?'Weapons':k):'All'}</button>`).join('')}</div><button class="chip tog" data-m="1" aria-pressed="${colF.miss}"><i></i>Missing only</button></div>
  <div class="colsum">${['',...ks].map(k=>{const[a,b]=stat(k);return `<div class="cs"><span>${k?(k==='Weapon'?'Weapons':k+' armor'):'All exotics'}</span><b>${a}<small> / ${b}</small></b><div class="pb"><i style="width:${b?a/b*100:0}%"></i></div></div>`}).join('')}</div>
  <div class="count">${show.length} exotic${show.length===1?'':'s'}</div>
  <div class="clist">${show.map(x=>{const w=x.k==='Weapon'&&byN[x.n];return `<${w?'button':'div'} class="ci${x.own?' own':''}"${w?` data-h="${w.h}"`:''}><span class="ic" style="${ic(x)}"></span><span class="tx"><span class="tl"><b>${esc(x.n)}</b><span class="st">${x.own?'✓ Collected':'Missing'}</span></span><small>${esc(x.t)}${x.k!=='Weapon'?' · '+esc(x.k):''}</small><p>${esc((x.src||'').replace(/^Source:\s*/,''))||'&nbsp;'}</p></span></${w?'button':'div'}>`}).join('')||'<div class="empty">You have every exotic in this group.</div>'}</div>
  <p class="note">From your collections on Bungie, updated ${new Date(d.updated).toLocaleTimeString()}.</p>`;
}
$('gdn').addEventListener('click',e=>{
  const gt=e.target.closest('[data-gt]');if(gt){gT=gt.dataset.gt;if(gT==='pm'||gT==='mat')loadLive(true);return drawProf()}
  if(e.target.closest('[data-smo]')){SMO=!SMO;return drawGdn()}
  const th=e.target.closest('[data-th]');if(th)return open(+th.dataset.th);
  const ow=e.target.closest('[data-own]');if(ow){const x=LV.items.find(y=>y.id===ow.dataset.own);if(x)openOwn(x);return}
  if(e.target.closest('#plkf button'))return;
  const up=e.target.closest('[data-unpin]');if(up){GX.pn[up.dataset.unpin]={v:0,t:Date.now()};gxSet();return drawProf()}
  const mp=e.target.closest('[data-mpeq]');if(mp){const c=chr(mp.dataset.mpc);if(c)eqIds(mp.dataset.mpeq.split(','),c).then(()=>drawProf());drawProf();return}
  const pa=e.target.closest('[data-pmall]');if(pa)return pull(pa.dataset.pmall,LV.pm[pa.dataset.pmall]||[]);
  const pb=e.target.closest('[data-pm]');if(pb){const x=(LV.pm[pb.dataset.pc]||[])[+pb.dataset.pm];if(x)pull(pb.dataset.pc,[x]);return}const t=e.target.closest('.csel button');if(t){gSel=+t.dataset.ci;$('gdn').querySelectorAll('.csel button').forEach(x=>x.setAttribute('aria-selected',x===t));$('gdn').querySelectorAll('.chars .ch').forEach((x,i)=>{x.classList.toggle('on',i===gSel)});if(gT==='hist')drawProf();return}const b=e.target.closest('.gi[data-h]');if(!b)return;const x=b.dataset.id&&LV.items.find(y=>y.id===b.dataset.id);x?openOwn(x):open(+b.dataset.h)});
$('gdn').addEventListener('submit',e=>{if(e.target.id!=='plkf')return;e.preventDefault();lookUp($('plkq').value)});
document.addEventListener('click',e=>{const b=e.target.closest('[data-pgcr]');if(b&&b.dataset.pgcr)matchInfo(b.dataset.pgcr,b.dataset.pn)});
document.addEventListener('click',e=>{const m=e.target.closest('[data-pl]');if(m)return lookUp(m.dataset.pl);if(e.target.closest('[data-maps]')){MAPS=null;loadMaps();return drawPvps()}const v=e.target.closest('[data-mpv]');if(v){mapV=v.dataset.mpv;drawPvps()}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset?.pl)lookUp(e.target.dataset.pl);if(e.key==='Enter'&&e.target.dataset?.pgcr)matchInfo(e.target.dataset.pgcr,e.target.dataset.pn)});
const PGC={};
async function pgcr(id){if(PGC[id])return PGC[id];const q=await fetch(`https://stats.bungie.net/Platform/Destiny2/Stats/PostGameCarnageReport/${id}/`,{headers:{'X-API-Key':LV.key}}),j=await q.json();if(j.ErrorCode!==1)throw new Error(j.Message||'Bungie has no report for this one.');return j.Response}
async function matchInfo(id,name){const pk=$('picker');pk.dataset.for='pgcr';pk.dataset.id=id;
  pk.innerHTML=`<div class="pbk"></div><div class="psh" role="dialog" aria-label="Match details"><div class="phd"><b>${esc(name||'Match')}</b><button class="px" aria-label="Close">×</button></div><div id="pgb"><div class="empty">Loading the report…</div></div></div>`;pk.classList.add('on');
  let out;try{const r=PGC[id]=await pgcr(id);
    const g=(e,k)=>e.values?.[k]?.basic?.value||0,nmW=hh=>byHash[hh]?.n||DEF?.[hh]?.[0]||'';
    const es=(r.entries||[]).slice().sort((a,b)=>g(b,'kills')-g(a,'kills')),pvp=(r.teams||[]).length>1,by={};for(const e of es){const t=pvp?g(e,'team'):0;(by[t]=by[t]||[]).push(e)}
    const row=e=>{const u=e.player?.destinyUserInfo||{},me=String(u.membershipId)===String(LV.mid),ws=(e.extended?.weapons||[]).map(w=>[nmW(w.referenceId),w.values?.uniqueWeaponKills?.basic?.value||0]).filter(w=>w[0]&&w[1]).sort((a,b)=>b[1]-a[1]).slice(0,3);
      return `<div class="pgr${me?' me':''}"><div><b>${esc(u.bungieGlobalDisplayName||u.displayName||'Guardian')}</b><small>${esc(e.player?.characterClass||'')}${e.player?.lightLevel?' · ✦'+e.player.lightLevel:''}${!pvp&&g(e,'completed')!==1?' · left early':''}</small>${ws.length?`<small class="pgw">${ws.map(w=>`${esc(w[0])} ${w[1]}`).join(' · ')}</small>`:''}</div><span><b>${g(e,'kills')}</b>kills</span><span><b>${g(e,'deaths')}</b>deaths</span><span><b>${(g(e,'deaths')?g(e,'kills')/g(e,'deaths'):g(e,'kills')).toFixed(2)}</b>K/D</span></div>`};
    const win=l=>l[0]?.standing===0;
    out=`<div class="pgs">${new Date(r.period).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})} · ${dur(g(es[0]||{},'activityDurationSeconds'))}${pvp?'':` · ${es.reduce((a,e)=>a+g(e,'kills'),0).toLocaleString()} kills together`}</div>${Object.values(by).sort((a,b)=>win(b)-win(a)).map(l=>`${pvp?`<h4 class="hh ${win(l)?'win':'loss'}">${win(l)?'Victory':'Defeat'}</h4>`:''}${l.slice(0,30).map(row).join('')}`).join('')||'<div class="empty">Nobody in this report.</div>'}`
  }catch(e){out=`<p class="verr">${esc(e instanceof TypeError?'Could not reach Bungie for this report. Try again.':e.message)}</p>`}
  if(pk.dataset.for==='pgcr'&&pk.dataset.id===id&&$('pgb'))$('pgb').innerHTML=out}
async function lookUp(q){const m=String(q).trim().match(/^(.+)#(\d{1,4})$/);if(!m)return toast('Use the full name with the number, like Name#1234');
  const pk=$('picker');pk.dataset.for='plk';pk.innerHTML=`<div class="pbk"></div><div class="psh" role="dialog" aria-label="Player"><div class="phd"><b>${esc(m[1])}#${esc(m[2])}</b><button class="px" aria-label="Close">×</button></div><div class="empty">Looking them up…</div></div>`;pk.classList.add('on');
  const body=h=>{const s=pk.querySelector('.psh');if(s&&pk.dataset.for==='plk')s.innerHTML=s.querySelector('.phd').outerHTML+h};
  try{const r=await bapi('/Destiny2/SearchDestinyPlayerByBungieName/-1/',{displayName:m[1].trim(),displayNameCode:+m[2]});
    const u=(r||[]).find(x=>!x.crossSaveOverride||x.crossSaveOverride===x.membershipType)||r?.[0];if(!u)return body('<div class="empty">No player with that name.</div>');
    const [D,P2]=await Promise.all([defs(),bapi(`/Destiny2/${u.membershipType}/Profile/${u.membershipId}/?components=100,200,205`)]);
    const ch=Object.values(P2.characters?.data||{}).sort((a,b)=>new Date(b.dateLastPlayed)-new Date(a.dateLastPlayed));
    let clr={r:0,d:0};try{await Promise.all(ch.map(async c=>{const a=await bapi(`/Destiny2/${u.membershipType}/Account/${u.membershipId}/Character/${c.characterId}/Stats/AggregateActivityStats/`);
      for(const x of a.activities||[]){const k=DF?.act?.[x.activityHash];if(k)clr[k[1]]+=x.values?.activityCompletions?.basic?.value||0}}))}catch(e){clr=null}
    const eq=P2.characterEquipment?.data||{};
    body(`${clr?`<div class="arsk pl2"><span><b>${clr.r}</b>raid clears</span><span><b>${clr.d}</b>dungeon clears</span><span><b>${hrs(ch.reduce((a,c)=>a+(+c.minutesPlayedTotal||0),0))}</b>hours</span></div>`:''}
      ${ch.map(c=>`<div class="plc"><div class="em" style="${c.emblemBackgroundPath?`background-image:url(${BN+c.emblemBackgroundPath})`:''}"><b>${CLS[c.classType]||''}</b><span>✦${c.light}</span></div>
      <div class="plg">${(eq[c.characterId]?.items||[]).filter(it=>WB.includes(it.bucketHash)||AB2.includes(it.bucketHash)).map(it=>{const d=D[it.itemHash];return d?`<span class="${d[3]===6?'x':''}" title="${esc(d[0])}">${d[1]?`<img src="${BN+d[1]}" alt="" loading="lazy">`:''}<small>${esc(d[0])}</small></span>`:''}).join('')}</div></div>`).join('')||'<div class="empty">Their profile is private.</div>'}`)
  }catch(e){body(`<p class="verr">${esc(e.message)}</p>`)}}
$('tri').addEventListener('click',e=>{const b=e.target.closest('#trif .chip');if(b){triF=b.dataset.f;drawTri();return}
  const pn=e.target.closest('[data-pin]');if(pn){const k=pn.dataset.pin,v=GX.pn[k]?.v?0:1;GX.pn[k]={v,t:Date.now()};gxSet();toast(v?'Pinned to the Guardian page':'Unpinned');drawTri();drawGdn()}});
$('col').addEventListener('click',e=>{const b=e.target.closest('#colf .chip');if(b){if(b.dataset.m)colF.miss=!colF.miss;else colF.k=b.dataset.k;drawCol();return}const w=e.target.closest('.ci[data-h]');if(w)open(+w.dataset.h)});

/* ---- live: Bungie sign-in, vault, move + equip ---- */
const BN='https://www.bungie.net',CID='57641',KK='ga-key',TK='ga-tok';
const SLOT={1498876634:'Kinetic Weapons',2465295065:'Energy Weapons',953998645:'Power Weapons',3448274439:'Helmet',3551918588:'Gauntlets',14239492:'Chest Armor',20886954:'Leg Armor',1585787867:'Class Armor',4023194814:'Ghost',3284755031:'Subclass'};
const VAULT=138197802,WB=[1498876634,2465295065,953998645],AB2=[3448274439,3551918588,14239492,20886954,1585787867];
const CLS={0:'Titan',1:'Hunter',2:'Warlock'},RACE={0:'Human',1:'Awoken',2:'Exo'};
const LV={key:'',tok:null,mt:0,mid:'',chars:[],items:[],busy:false,err:'',at:0,op:null};
let DEF=null,vF={loc:'',kind:'w',q:'',f:'',sort:'pl',el:'',am:'',sn:''};
const DMG={1:'Kinetic',2:'Arc',3:'Solar',4:'Void',6:'Stasis',7:'Strand'};
const amOf=x=>(byHash[x.h]||W.find(w=>w.n===x.n))?.a||0;
/* armor stats (Armor 3.0 names) */
const AST=[[2996146975,'Weapons'],[392767087,'Health'],[1943323491,'Class'],[1735777505,'Grenade'],[144602215,'Super'],[4244567218,'Melee']];
const TAGS=[['fav','♥','Favourite'],['keep','✓','Keep'],['junk','✕','Junk']];
const tagOf=x=>GX.tg[x.id]?.v||'';
const noteOf=x=>GX.nt?.[x.id]?.v||'';
let pfS=null;const favS=()=>pfS||(pfS=new Set(Object.entries(GX.pf||{}).filter(([,v])=>v.v===1).map(([k])=>k)));
const hasFavW=w=>{const f=favS();return f.size&&w.p.some(c=>c.some(p=>f.has(P[p]?.[0])))};
const hasFavX=x=>{const f=favS();return f.size&&x.pk&&[...f].some(n=>x.pk.has(n))};
async function setLock(x){if(LV.op)return;const st=!x.lk,cid=x.loc!=='v'?x.loc:LV.chars[0]?.id;
  try{await bapi('/Destiny2/Actions/Items/SetLockState/',{state:st,itemId:x.id,characterId:cid,membershipType:LV.mt});x.lk=st;toast(st?'Locked':'Unlocked');vSheet(x);const tl=document.querySelector(`#vlt .vt[data-id="${x.id}"]`);if(tl&&drawVault.tile)tl.outerHTML=drawVault.tile(x)}catch(e){toast(e.message)}}
const tot=x=>x.st?Object.values(x.st).reduce((a,b)=>a+b,0):0;
/* does an owned weapon have the traits of a popular roll? best rank per mode */
function rmatch(x){if(!x.pk||!RR)return null;if(x._rr===RR)return x._rm;x._rr=RR;return x._rm=rmatch0(x)}
function smatch(x){if(!x.pk||!saved.length)return false;if(x._sr===saved)return x._sm;x._sr=saved;const w=byHash[x.h]||W.find(y=>y.n===x.n);
  return x._sm=saved.some(r=>(r.w==x.h||(w&&r.w==w.h)||r.n===x.n)&&r.p?.length&&r.p.every(q=>x.pk.has(P[q]?.[0])))}
function rnear(x){if(!x.pk||!RR||rmatch(x))return null;if(x._nr===RR)return x._nm;x._nr=RR;
  const rs=RR[x.h]||RR[(byHash[x.h]||W.find(w=>w.n===x.n))?.h];let best=null;if(rs){const rank={pve:0,pvp:0};
  for(const r of rs){const m=r[0];rank[m]++;let need=r[1].filter(p=>p&&/trait/i.test(P[p]?.[2]||'')&&!/origin/i.test(P[p]?.[2]||''));if(need.length<2)continue;
    const miss=need.filter(p=>!x.pk.has(P[p]?.[0]));if(miss.length===1&&(!best||rank[m]<best.r||(rank[m]===best.r&&m==='pve'&&best.m!=='pve')))best={m,r:rank[m],miss:P[miss[0]][0]}}}
  return x._nm=best}
function rmatch0(x){const rs=RR[x.h]||RR[(byHash[x.h]||W.find(w=>w.n===x.n))?.h];if(!rs)return null;const out={};const rank={pve:0,pvp:0};
  for(const r of rs){const m=r[0];rank[m]++;if(out[m])continue;let need=r[1].filter(p=>p&&/trait/i.test(P[p]?.[2]||'')&&!/origin/i.test(P[p]?.[2]||''));if(!need.length)need=r[1].filter(Boolean);
    if(need.length&&need.every(p=>x.pk.has(P[p]?.[0])))out[m]=rank[m]}
  return out.pve||out.pvp?out:null}
try{LV.key=window.D2_API_KEY||localStorage.getItem(KK)||'';LV.tok=JSON.parse(localStorage.getItem(TK)||'null')}catch(e){}
if(LV.tok&&LV.tok.exp<Date.now()+60e3&&!(LV.tok.rt&&LV.tok.rexp>Date.now()+60e3))LV.tok=null;
/* tokens: with a client secret (Confidential app) Bungie also gives a refresh token, so sign-in lasts ~90 days */
async function tokReq(params){
  let j=null;
  // The sync server holds the app's client secret, which gives ~90-day sign-ins. Without it, fall back to a 1-hour sign-in.
  if(window.D2_SYNC_URL){try{const r=await fetch(window.D2_SYNC_URL+'/token',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(params.code?{code:params.code}:{refresh_token:params.refresh_token})});
    const x=await r.json().catch(()=>null);if(x?.access_token)j=x}catch(e){}}
  if(!j){params.client_id=CID;const r=await fetch(BN+'/Platform/App/OAuth/Token/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded','X-API-Key':LV.key},body:new URLSearchParams(params)});j=await r.json()}if(!j.access_token)throw new Error(j.error_description||'no token');
  LV.tok={at:j.access_token,exp:Date.now()+(j.expires_in||3600)*1000,rt:j.refresh_token||null,rexp:j.refresh_token?Date.now()+(j.refresh_expires_in||7776000)*1000:0};
  try{localStorage.setItem(TK,JSON.stringify(LV.tok))}catch(e){}
}
let refP=null;
async function fresh(force){
  const t=LV.tok;if(!t||(!force&&t.exp>Date.now()+60e3))return;
  if(!t.rt||t.rexp<Date.now()){signOut(true);throw new Error('Your sign-in ran out. Sign in again.')}
  refP=refP||tokReq({grant_type:'refresh_token',refresh_token:t.rt}).finally(()=>{refP=null});
  try{await refP}catch(e){signOut(true);throw new Error('Your sign-in ran out. Sign in again.')}
}
const signed=()=>!!(LV.key&&LV.tok);
const chr=id=>LV.chars.find(c=>c.id===id);
const locN=l=>l==='v'?'Vault':chr(l)?.c||'';
function signOut(quiet){if(window.D2_SYNC_URL)where='this browser until you sign in with Bungie, then they show on every device you sign in on';LV.tok=null;LV.items=[];LV.chars=[];LV.mid='';LV.raw=null;PRO=null;gSel=-1;setTimeout(()=>{drawProf();hsub()});try{localStorage.removeItem(TK)}catch(e){}if(!quiet)toast('Signed out');drawVault()}
const ERR={1671:'Go to orbit or a social space to equip.',1641:'You can only equip one exotic weapon and one exotic armor piece.',1623:'No room on that character for this slot.',1642:'No room in the vault.',1634:'That item can\'t be moved.',36:'Bungie is busy. Wait a few seconds and try again.',51:'Bungie is busy. Wait a few seconds and try again.'};
async function bapi(path,body,again){
  if(LV.tok)await fresh();
  const h={'X-API-Key':LV.key};if(LV.tok)h.Authorization='Bearer '+LV.tok.at;if(body)h['Content-Type']='application/json';
  let r;try{r=await fetch(BN+'/Platform'+path,{method:body?'POST':'GET',headers:h,body:body?JSON.stringify(body):undefined})}catch(e){throw new Error('Could not reach Bungie. Check the API key and the app\'s Origin Header.')}
  let j;try{j=await r.json()}catch(e){throw new Error('Bungie did not answer ('+r.status+').')}
  if((r.status===401||j.ErrorCode===99||j.ErrorCode===2111)&&LV.tok?.rt&&!again){await fresh(true);return bapi(path,body,1)}
  if(r.status===401||j.ErrorCode===99||j.ErrorCode===2111){signOut(true);throw new Error('Your sign-in ran out. Sign in again.')}
  if(j.ErrorCode!==1){const e=new Error(ERR[j.ErrorCode]||j.Message||'Bungie error');e.code=j.ErrorCode;throw e}
  return j.Response;
}
function signIn(){const s=[...crypto.getRandomValues(new Uint32Array(2))].join('');sessionStorage.setItem('ga-st',s);location.href=BN+'/en/OAuth/Authorize?client_id='+CID+'&response_type=code&state='+s}
async function finishAuth(){
  const u=new URL(location.href),code=u.searchParams.get('code'),s=u.searchParams.get('state');if(!code)return;
  history.replaceState(null,'',u.pathname+'#vault');
  if(!s||s!==sessionStorage.getItem('ga-st')){toast('Sign-in failed. Try again.');return}
  sessionStorage.removeItem('ga-st');
  try{
    await tokReq({grant_type:'authorization_code',code});toast('Signed in');
  }catch(e){LV.err='Sign-in failed. Check the app\'s OAuth client type, client secret and redirect URL on bungie.net.'}
}
/* item names + icons: Bungie's item list, kept on this device after the first download */
const idb=(mode,f)=>new Promise((res,rej)=>{const o=indexedDB.open('ga',1);o.onupgradeneeded=()=>o.result.createObjectStore('kv');o.onerror=()=>rej(o.error);
  o.onsuccess=()=>{const t=o.result.transaction('kv',mode),q=f(t.objectStore('kv'));t.oncomplete=()=>{res(q?.result);o.result.close()};t.onerror=()=>rej(t.error)}});
async function defs(){
  if(DEF)return DEF;
  const m=await bapi('/Destiny2/Manifest/');const path=m.jsonWorldComponentContentPaths.en.DestinyInventoryItemLiteDefinition;
  let c=null;try{c=await idb('readonly',s=>s.get('items'))}catch(e){}
  if(c&&c.v===path+'|4'){PL=c.pl||{};return DEF=c.d}
  LV.msg='Downloading Bungie\'s item list (first time only)…';drawVault();
  const res=await fetch(BN+path);const rd=res.body.getReader();const parts=[];let got=0;
  for(;;){const {done,value}=await rd.read();if(done)break;parts.push(value);got+=value.length;LV.msg=`Downloading Bungie's item list (first time only)… ${got/1048576|0} MB`;const p=$('vmsg');if(p)p.textContent=LV.msg}
  const raw=JSON.parse(new TextDecoder().decode(await new Blob(parts).arrayBuffer()));parts.length=0;
  const d={},pl={},NOPL=new Set(['Weapon Ornament','Intrinsic','Tier 2 Engram','Weapon Mod']);
  for(const h in raw){const x=raw[h],b=x.inventory?.bucketTypeHash;
    if(x.itemCategoryHashes?.includes(610365472)&&!NOPL.has(x.itemTypeDisplayName)&&x.displayProperties?.name){pl[h]=[x.displayProperties.name,x.displayProperties.icon||'',x.itemTypeDisplayName||'',(x.displayProperties.description||'').slice(0,300)];continue}
    if(!SLOT[b])continue;
    d[h]=[x.displayProperties?.name||'',x.displayProperties?.icon||'',x.itemTypeDisplayName||'',x.inventory.tierType,b,x.classType,x.defaultDamageType||0,x.iconWatermark||'',x.quality?.displayVersionWatermarkIcons||[]]}
  try{await idb('readwrite',s=>s.put({v:path+'|4',d,pl},'items'))}catch(e){}
  LV.msg='';PL=pl;return DEF=d;
}
async function loadLive(force,quiet){
  if(!signed()||LV.busy)return drawVault();
  if(!force&&LV.items.length&&Date.now()-LV.at<60e3)return drawVault();
  LV.busy=true;if(!quiet){LV.err='';drawVault();drawProf()}
  try{
    if(!LV.mid){const m=await bapi('/User/GetMembershipsForCurrentUser/');const ms=m.destinyMemberships||[];
      const p=ms.find(x=>x.membershipId===m.primaryMembershipId)||ms.find(x=>!x.crossSaveOverride||x.crossSaveOverride===x.membershipType)||ms[0];
      if(!p)throw new Error('No Destiny 2 account on this Bungie login.');LV.mt=p.membershipType;LV.mid=p.membershipId}
    const [D,R]=await Promise.all([defs(),bapi(`/Destiny2/${LV.mt}/Profile/${LV.mid}/?components=100,102,103,200,201,205,206,300,304,305,309,310,800,900`)]);
    if(quiet&&LV.op){LV.busy=false;return}
    await build(R,D);LV.err='';
  }catch(e){if(quiet){LV.busy=false;return}LV.err=e.message}
  LV.busy=false;LV.msg='';drawVault();drawProf();
}
async function build(R,D){
  const ic=R.itemComponents||{},inst=ic.instances?.data||{},sts=ic.stats?.data||{},sks=ic.sockets?.data||{},rps=ic.reusablePlugs?.data||{};
  const socks=id=>{const out=[],rp=rps[id]?.plugs||{};(sks[id]?.sockets||[]).forEach((k,i)=>{const e=k.plugHash&&String(k.plugHash);if(!e||!pq(e)||k.isVisible===false)return;
    const o=[...new Set((rp[i]||[]).map(q=>String(q.plugItemHash)).filter(q=>pq(q)))];out.push({e,o:o.length>1?o:[]})});return out};
  const perks=id=>{const s=new Set();for(const k of sks[id]?.sockets||[])if(k.plugHash)s.add(String(k.plugHash));for(const a of Object.values(rps[id]?.plugs||{}))for(const q of a)s.add(String(q.plugItemHash));return s};
  const plo=ic.plugObjectives?.data||{},KILLO=new Set([73837075,90275515,2579044636]),PVPO=new Set([74070459,2439952408,1501870536]);
  /* kills = Kill Tracker + Crucible Tracker: neither includes the other, whichever one is showing on the weapon */
  const objs=id=>{let ek=null,pk=null,lv=null;
    for(const os of Object.values(plo[id]?.objectivesPerPlug||{}))for(const o of os){const v=o.progress||0;if(o.objectiveHash===3077315735)lv=v;else if(KILLO.has(o.objectiveHash))ek=Math.max(ek||0,v);else if(PVPO.has(o.objectiveHash))pk=Math.max(pk||0,v)}
    return{kc:ek==null&&pk==null?null:(ek||0)+(pk||0),lv}};
  const astat=id=>{const o=sts[id]?.stats;if(!o)return null;const r={};for(const[hh]of AST)r[hh]=o[hh]?.value||0;return r};
  const mk=(it,loc,eq)=>{const d=D[it.itemHash];if(!d||!it.itemInstanceId)return null;const i=inst[it.itemInstanceId]||{},ob=WB.includes(d[4])?objs(it.itemInstanceId):{};
    return {id:it.itemInstanceId,h:it.itemHash,n:d[0],ic:d[1],t:d[2],x:d[3]===6,b:d[4],cl:d[5],e:d[6],wm:(d[8]||[])[it.versionNumber]||d[7]||'',pl:i.primaryStat?.value||0,bt:i.breakerType||0,loc,eq,mw:!!(it.state&4),cr:!!(it.state&8),lk:!!(it.state&1),kc:ob.kc,lv:ob.lv,pk:WB.includes(d[4])?new Set([...perks(it.itemInstanceId)].map(q=>pq(q)?.[0]).filter(Boolean)):null,sk:WB.includes(d[4])?socks(it.itemInstanceId):null,st:AB2.includes(d[4])?astat(it.itemInstanceId):null}};
  LV.chars=Object.values(R.characters?.data||{}).sort((a,b)=>new Date(b.dateLastPlayed)-new Date(a.dateLastPlayed)).map(c=>({id:c.characterId,c:CLS[c.classType],cls:c.classType,pl:c.light,race:RACE[c.raceType],min:+c.minutesPlayedTotal,last:c.dateLastPlayed,em:c.emblemBackgroundPath?BN+c.emblemBackgroundPath:null,th:c.titleRecordHash}));
  const items=[];const add=x=>x&&items.push(x);
  for(const it of R.profileInventory?.data?.items||[])if(it.bucketHash===VAULT)add(mk(it,'v',false));
  for(const [cid,inv] of Object.entries(R.characterInventories?.data||{}))for(const it of inv.items)if(SLOT[it.bucketHash])add(mk(it,cid,false));
  for(const [cid,inv] of Object.entries(R.characterEquipment?.data||{}))for(const it of inv.items)if(SLOT[it.bucketHash])add(mk(it,cid,true));
  for(const x of items){x.q=(x.n+' '+x.t+' '+(x.pk?[...x.pk].join(' '):'')).toLowerCase();const nt=GX.nt?.[x.id]?.v;if(nt)x.q+=' \u0001'+nt.toLowerCase()}
  {let seen=null;try{const s=localStorage.getItem('ga-seen');if(s)seen=new Set(JSON.parse(s))}catch(e){}
   const pmW=[];for(const inv of Object.values(R.characterInventories?.data||{}))for(const it of inv.items)if(it.bucketHash===215593132){const x=mk(it,'pm',false);if(x&&WB.includes(x.b))pmW.push(x)}
   const all=[...items.filter(x=>WB.includes(x.b)),...pmW];
   LV.nw=seen?all.filter(x=>!seen.has(x.id)):[];
   if(seen){const nw=LV.nw;if(nw.length){let dr=[];try{dr=JSON.parse(localStorage.getItem('ga-drops')||'[]')}catch(e){}
     const now=Date.now();dr=[...nw.filter(x=>!dr.some(d=>d.id===x.id)).map(x=>({id:x.id,h:x.h,n:x.n,t:x.t,ic:x.ic,at:now})),...dr].slice(0,30);try{localStorage.setItem('ga-drops',JSON.stringify(dr))}catch(e){}}}
   if(seen)LV.fresh=[...(LV.fresh||[]).filter(x=>all.some(y=>y.id===x.id)),...all.filter(x=>!seen.has(x.id)&&!(LV.fresh||[]).some(y=>y.id===x.id))];else LV.fresh=[];
   try{localStorage.setItem('ga-seen',JSON.stringify(all.map(x=>x.id)))}catch(e){}}
  LV.pm={};for(const [cid,inv] of Object.entries(R.characterInventories?.data||{}))LV.pm[cid]=inv.items.filter(it=>it.bucketHash===215593132).map(it=>({h:it.itemHash,id:it.itemInstanceId||'0',q:it.quantity||1}));
  LV.vn=(R.profileInventory?.data?.items||[]).filter(it=>it.bucketHash===VAULT).length;
  LV.items=items;LV.at=Date.now();LV.raw=R;await proP;applyLive();
}
/* the Guardian tab shows live gear once signed in */
function applyLive(){
  const R=LV.raw;if(!R||!LV.chars.length){PRO=null;drawProf();hsub();return}
  const p=R.profile?.data||{},pr=R.profileRecords?.data||{};
  const recs={...(pr.records||{})};for(const c of Object.values(R.characterRecords?.data||{}))for(const k in c.records)if(!(k in recs))recs[k]=c.records[k];
  const seals=(DF?.seals||[]).map(s=>{const st=recs[s.cr]||{},o=(st.objectives||[])[0]||{};let pg=o.progress,tot=o.completionValue;
    if(tot==null){tot=s.kids.length;pg=s.kids.filter(k=>!((recs[k]?.state??4)&4)).length}
    return {cr:s.cr,n:s.n,t:s.t,d:s.d,img:s.ic?BN+s.ic:null,p:Math.min(pg||0,tot||0),tot:tot||0,done:!((st.state??4)&4),gild:s.gt&&recs[s.gt]?recs[s.gt].completedCount||0:null}});
  const pc=R.profileCollectibles?.data?.collectibles||{},cc=Object.values(R.characterCollectibles?.data||{}).map(x=>x.collectibles||{}),seen=new Set(),col=[];
  for(const x of DF?.col||[]){const sts=[pc,...cc].filter(o=>o[x.h]).map(o=>o[x.h].state);if(!sts.length||sts.every(s=>s&4))continue;const k=x.n+'|'+x.k;if(seen.has(k))continue;seen.add(k);col.push({...x,own:sts.some(s=>!(s&1))})}
  const ttl=h=>DF?.seals.find(s=>s.cr==h)?.t||null,u=p.userInfo||{};
  PRO={name:(u.bungieGlobalDisplayName||u.displayName||'Guardian')+(u.bungieGlobalDisplayNameCode?'#'+String(u.bungieGlobalDisplayNameCode).padStart(4,'0'):''),
    rank:p.currentGuardianRank,score:pr.activeScore,lscore:pr.lifetimeScore,seals,col,live:1,updated:new Date(LV.at).toISOString(),
    chars:LV.chars.map(c=>({...c,title:ttl(c.th),gear:LV.items.filter(x=>x.loc===c.id&&x.eq).map(x=>({id:x.id,s:SLOT[x.b],sk:x.sk,n:x.n,t:x.t,r:x.x?'Exotic':'Legendary',mw:x.mw,wm:x.wm?BN+x.wm:null,h:x.h,img:x.ic?BN+x.ic:null}))}))};
  if(gSel>=PRO.chars.length)gSel=-1;drawFav();if(saved.length)drawSaved(1);drawProf();hsub();drawCheck();if(ROT){drawRot();drawCru()}drawPvps();
}
/* ---- saved rolls sync: kept on the player's Bungie account via the sync server ---- */
let syncT=null,syncing=null;
async function syncReq(method,body){
  await fresh();const r=await fetch(window.D2_SYNC_URL+'/rolls',{method,headers:{Authorization:'Bearer '+LV.tok.at,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});
  if(!r.ok)throw new Error('sync '+r.status);return r.json()}
async function syncRolls(){
  if(!window.D2_SYNC_URL||!signed()||syncing)return syncing;
  syncing=(async()=>{try{
    const rm=await syncReq('GET');const del={...(rm.del||{})};for(const[k,t]of Object.entries(DEL))if(!del[k]||del[k]<t)del[k]=t;
    const by={};for(const r of [...(rm.rolls||[]),...saved])if(r&&r.id&&!del[r.id])by[r.id]=r;
    const m=Object.values(by).sort((a,b)=>(b.t||0)-(a.t||0)),gx=gxMerge(rm.x||{},GX,del),rx=rm.x||{};
    const changed=JSON.stringify(m)!==JSON.stringify(rm.rolls||[])||Object.keys(del).length!==Object.keys(rm.del||{}).length||JSON.stringify(gx)!==JSON.stringify({lo:rx.lo||[],tg:rx.tg||{},wk:rx.wk||{},ck:rx.ck||[],nt:rx.nt||{},pf:rx.pf||{},pn:rx.pn||{}});
    saved=m;DEL=del;GX=gx;pfS=null;gxSave();drawVault();drawCheck();where='your Bungie account, so they show on every device you sign in on';lsSave();drawSaved();if(cur)drawSheet();
    if(changed)await syncReq('PUT',{rolls:saved,del:DEL,x:GX});
  }catch(e){}finally{syncing=null}})();return syncing}
function pushRolls(){if(!window.D2_SYNC_URL||!signed())return;clearTimeout(syncT);syncT=setTimeout(()=>{syncReq('PUT',{rolls:saved,del:DEL,x:GX}).catch(()=>toast('Saved here, but could not sync. It will try again.'))},500)}
/* removes everything the site keeps about this player: the synced copy first, then this browser */
async function delAll(){
  if(!confirm('Delete your saved rolls, loadouts, tags, notes and settings, and sign out? This can\'t be undone. Your Destiny gear is not touched.'))return;
  clearTimeout(syncT);try{await syncing}catch(e){}
  if(window.D2_SYNC_URL&&signed())try{await syncReq('PUT',{rolls:[],del:{},x:{}})}catch(e){return toast('Could not delete your synced data. Nothing was deleted. Try again.')}
  LV.tok=null;for(const s of [localStorage,sessionStorage])for(const k of Object.keys(s))if(/^(ga-|d2v-)/.test(k))s.removeItem(k);
  try{indexedDB.deleteDatabase('ga')}catch(e){}
  location.reload()}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')syncRolls()});
/* ---- moving gear ---- */
const tx=(x,toVault,cid)=>bapi('/Destiny2/Actions/Items/TransferItem/',{itemReferenceHash:x.h,stackSize:1,transferToVault:toVault,itemId:x.id,characterId:cid,membershipType:LV.mt});
async function equip(x){await bapi('/Destiny2/Actions/Items/EquipItem/',{itemId:x.id,characterId:x.loc,membershipType:LV.mt});LV.items.forEach(y=>{if(y.loc===x.loc&&y.b===x.b)y.eq=false});x.eq=true}
async function unequip(x){
  const c=chr(x.loc);const alt=LV.items.filter(y=>y.loc===x.loc&&!y.eq&&y.b===x.b&&(y.cl===3||y.cl===c.cls)).sort((a,b)=>(a.x-b.x)||(b.pl-a.pl))[0];
  if(!alt)throw new Error(`It's equipped and ${c.c} has nothing else for that slot. Move another one to ${c.c} first.`);
  await equip(alt);
}
async function move(x,to){
  if(x.loc===to)return;
  if(x.eq)await unequip(x);
  if(x.loc!=='v'){await tx(x,true,x.loc);x.loc='v'}
  if(to!=='v'){await tx(x,false,to);x.loc=to}
}
async function act(x,kind,to){
  if(LV.op)return;LV.op=x.id;drawVault();
  try{
    const pl=x.loc,pe=x.eq,pc=pe?LV.items.find(y=>y.loc===pl&&y.eq&&y.b===x.b&&y!==x):null;
    if(kind==='eq'){await move(x,to);await equip(x)}else await move(x,to);
    const un=pl==='pm'?null:()=>act(x,pe?'eq':'mv',pl);
    (un?(s=>toastAct(s,'Undo',un)):toast)(kind==='eq'?`Equipped on ${locN(to)}`:`Moved to ${locN(to)}`)
  }catch(e){toast(e.message);if(e.code)setTimeout(()=>loadLive(true),800)}
  LV.op=null;drawVault();applyLive();
}

/* ---- vault view ---- */
const snOf=x=>{if(x._sn!=null)return x._sn;if(!DF?.wms)return 0;return x._sn=(x.wm&&DF.wms[x.wm.split('/').pop().split('.')[0]])||0};
const snName=n=>{const s=DF?.sns?.[n]||'';return 'S'+n+(s?' · '+s.replace(/^(Season|Episode)(: | of the | of )/,''):'')};
function drawVault(){
  const el=$('vlt');if(!el)return;
  if(!LV.key){el.innerHTML=`<div class="vcard"><h2>Vault</h2><p>See your vault and move or equip gear between your characters, right from here.</p>
    <label class="vk"><span>Bungie API key</span><input id="vkey" type="password" autocomplete="off" spellcheck="false" placeholder="Paste your API key"></label>
    <button class="vbtn" id="vsave">Save key</button><p class="note">Get it on bungie.net → Settings → Developer → your app. It's kept on this device only, never sent anywhere but Bungie.</p></div>`;return}
  if(!LV.tok){el.innerHTML=`<div class="vcard"><h2>Vault</h2><p>Sign in with your Bungie account to see your vault and move or equip gear.</p>
    ${LV.err?`<p class="verr">${esc(LV.err)}</p>`:''}<button class="vbtn" id="vin">Sign in with Bungie</button><p class="note">${window.D2_API_KEY?'':'<button class="lnk" id="vkeyx">Change API key</button>'}</p></div>`;return}
  if(!LV.items.length){el.innerHTML=LV.err?`<div class="vcard"><h2>Vault</h2><p class="verr">${esc(LV.err)}</p><button class="vbtn" id="vre">Try again</button> <button class="lnk" id="vout">Sign out</button></div>`:`<div class="empty" id="vmsg">${esc(LV.msg||'Loading your vault…')}</div>`;return}
  if((!RR||!PPOP)&&!drawVault.w){drawVault.w=1;const a=!!RR,b=!!PPOP;Promise.all([loadRR(),loadPop()]).then(()=>{drawVault.w=0;if((RR&&!a)||(PPOP&&!b))drawVault()})}
  const LOM=drawVault.lo=loMap();
  const q=vF.q.trim().toLowerCase(),bs=vF.kind==='w'?WB:AB2,isW=vF.kind==='w';
  if((vF.f==='good'||vF.f==='pf'||vF.f==='near')&&!isW)vF.f='';if(vF.f==='weak'&&isW)vF.f='';
  const all=LV.items.filter(x=>bs.includes(x.b));
  const nc={};all.forEach(x=>nc[x.n]=(nc[x.n]||0)+1);drawVault.nc=nc;const sf=q?sParse(q,isW):[];
  const weak=new Set();if(!isW){const g={};for(const x of all)if(x.st&&!x.x)(g[x.b+'|'+x.cl]=g[x.b+'|'+x.cl]||[]).push(x);
    for(const l of Object.values(g)){if(l.length<2)continue;const best=Math.max(...l.map(tot));for(const x of l)if(tot(x)<best*.85&&!x.eq&&!LOM.has(x.id)&&!['fav','keep'].includes(tagOf(x)))weak.add(x.id)}}
  const fOk=x=>!vF.f||(vF.f==='weak'?weak.has(x.id):vF.f==='dup'?nc[x.n]>1:vF.f==='good'?!!(rmatch(x)||smatch(x)):vF.f==='near'?!!rnear(x):vF.f==='pf'?hasFavX(x):tagOf(x)===vF.f);
  const snOk=x=>!vF.sn||snOf(x)==vF.sn;
  let kset=null,kjunk=[];if(vF.f==='dup'){kset=new Set();const gr={};for(const x of all)if(nc[x.n]>1)(gr[x.n]=gr[x.n]||[]).push(x);
    const ks=x=>isW?[rmatch(x)||smatch(x)?1:0,x.cr?(x.lv||0)+1:0,x.mw?1:0,x.pl,x.kc||0]:[tot(x),x.mw?1:0,x.pl];
    for(const g of Object.values(gr)){const s=g.map(x=>[ks(x),x]).sort((a,b)=>{for(let i=0;i<a[0].length;i++)if(a[0][i]!==b[0][i])return b[0][i]-a[0][i];return 0});
      kset.add(s[0][1].id);for(const[,x]of s.slice(1)){const tg=tagOf(x);if(!x.lk&&!x.eq&&!LOM.has(x.id)&&tg!=='fav'&&tg!=='keep'&&tg!=='junk')kjunk.push(x)}}}
  const show=all.filter(x=>(!vF.loc||x.loc===vF.loc)&&fOk(x)&&snOk(x)&&(!q||sOk(x,q,sf))&&(!vF.el||DMG[x.e]===vF.el)&&(!vF.am||amOf(x)==vF.am));
  if(isW&&!['pl','new','name','gr'].includes(vF.sort))vF.sort='pl';
  const sk=vF.sort,sv=x=>sk==='tot'?tot(x):sk==='pl'||sk==='new'||sk==='name'||isW?x.pl:(x.st?.[sk]||0);
  const cnt=l=>all.filter(x=>x.loc===l).length;
  const vn=LV.vn??LV.items.filter(x=>x.loc==='v').length,VMAX=DF?.vmax||700;
  const tile=x=>{const m=isW&&rmatch(x),tg=TAGS.find(t=>t[0]===tagOf(x));return `<button class="vt${SEL.has(x.id)?' sel':''}${x.x?' x':''}${x.eq?' eq':''}${x.mw?' mw':''}${drawVault.sh?'':' shn'}${LV.op===x.id?' busy':''}" data-id="${x.id}"><span class="ic">${x.ic?`<img src="${BN+x.ic}" alt="" loading="lazy" decoding="async">`:''}${x.wm?`<img class="wm" src="${BN+x.wm}" alt="" loading="lazy" decoding="async">`:''}<span class="bdg">${m?`<i class="gr" title="Matches a popular roll">★</i>`:''}${isW&&smatch(x)?'<i class="sr" title="Matches your saved roll">⚑</i>':''}${!isW&&weak.has(x.id)?'<i class="wk" title="Low stats for this slot">▼</i>':''}${kset&&kset.has(x.id)?'<i class="kp" title="Best copy: keep this one">KEEP</i>':''}${tg?`<i class="tg ${tg[0]}" title="${tg[2]}">${tg[1]}</i>`:''}${drawVault.lo?.has(x.id)?'<i class="ld" title="Used in a loadout">▣</i>':''}${noteOf(x)?'<i class="nt" title="Has a note">✎</i>':''}${isW&&hasFavX(x)?'<i class="pf" title="Has a favourite perk">◆</i>':''}${x.lk?'<i class="lk" title="Locked">🔒</i>':''}</span><em>${esc(x.loc==='v'?'V':locN(x.loc)[0])}</em>${x.pl?`<b>${x.pl}</b>`:''}${x.cr&&x.lv!=null?`<u class="lvb">Lv ${x.lv}</u>`:''}</span><h3>${esc(x.n)}</h3>${isW&&x.sk?`<span class="vtp">${grI(x)}${x.sk.filter(s=>/trait/i.test(pq(s.e)[2])&&!/origin/i.test(pq(s.e)[2])).slice(-2).map(s=>pI(s.e)).join('')}</span>`:''}${isW&&vF.f==='near'&&rnear(x)?`<small class="ts nr">needs ${esc(rnear(x).miss)}</small>`:''}${!isW&&x.st?`<small class="ts">${sk==='pl'||sk==='tot'||sk==='new'||sk==='name'?'Total '+tot(x):esc(AST.find(a=>a[0]==sk)[1])+' '+(x.st[sk]||0)}</small>`:''}</button>`};
  drawVault.tile=tile;if(!drawVault.sh)setTimeout(()=>drawVault.sh=1,50);
  const kindSeg=`<div class="seg vscr" id="vkind">${[['w','Weapons'],['a','Armor'],['t','Best'],['s','Sets'],['l','Loadouts'],['b','Builder'],['i','Infuse']].map(([k,l])=>`<button class="chip" data-k="${k}" aria-pressed="${vF.kind===k}">${l}</button>`).join('')}</div>`;
  el.classList.toggle('vmin',!!vF.min&&(isW||vF.kind==='a'));
  if(vF.kind==='t'||vF.kind==='s'){drawVault.last='';el.innerHTML=`<div class="gh"><h2>${vF.kind==='t'?'Best weapons':'Armor sets'}</h2></div><div class="bar vbar">${kindSeg}</div>${vF.kind==='t'?bestHtml():setsHtml()}`;return}
  if(vF.kind==='i'){el.innerHTML=`<div class="gh"><h2>Infuse</h2></div><div class="bar vbar">${kindSeg}</div>${infHtml()}`;return}
  if(vF.kind==='b'){el.innerHTML=`<div class="gh"><h2>Armor builder</h2></div><div class="bar vbar">${kindSeg}</div>${bldHtml()}`;ddSync();return}
  if(vF.kind==='l'){el.innerHTML=`<div class="gh"><h2>Loadouts</h2></div><div class="bar vbar">${kindSeg}</div>${rndHtml()}${loHtml()}<p class="note">A loadout keeps a character's equipped weapons and armor. Equip moves each piece to that character and puts it on, so do it in orbit or a social space. <button class="lnk" id="vre">Refresh</button></p>`;return}
  const flt=[['','All'],...(isW?[['good','★ Good rolls'],['near','◐ Almost'],['pf','◆ Fav perks']]:[['weak','▼ Weak']]),['dup','Duplicates'],...TAGS.map(t=>[t[0],t[1]+' '+t[2]])];
  const junkOut=LV.items.filter(x=>tagOf(x)==='junk'&&x.loc!=='v'&&!x.eq);
  const junk=LV.items.filter(x=>tagOf(x)==='junk').length,dupx=Object.values(LV.items.reduce((m,x)=>(WB.includes(x.b)||AB2.includes(x.b))?(m[x.n]=(m[x.n]||0)+1,m):m,{})).reduce((a,n)=>a+n-1,0);
  const hot=(LV.fresh||[]).filter(x=>rmatch(x)||smatch(x));
  const alert=hot.length&&isW?`<div class="galert"><b>★ New drop${hot.length>1?'s':''} with a great roll</b>${hot.map(x=>{const m=rmatch(x)||{},s=smatch(x);return `<button class="ga" data-ga="${x.id}">${x.ic?`<img src="${BN+x.ic}" alt="">`:''}<span><b>${esc(x.n)}</b><small>${s?'⚑ Your saved roll':''}${s&&(m.pve||m.pvp)?' · ':''}${m.pve?'PvE #'+m.pve:''}${m.pve&&m.pvp?' · ':''}${m.pvp?'PvP #'+m.pvp:''}${x.loc==='pm'?' · in your postmaster':''}</small></span></button>`}).join('')}<button class="lnk" id="gax">Dismiss</button></div>`:'';
  const space=`<div class="vspace${vn>=VMAX-20?' full':''}"><div class="vsh"><b>Vault space</b><span>${vn} / ${VMAX}</span></div><div class="vsb"><i style="width:${Math.min(100,vn/VMAX*100)}%"></i></div>
   <div class="vsc">${VMAX-vn<=0?'Your vault is full.':`${VMAX-vn} free.`}${junk||dupx?' To clear space:':''}${junk?` <button class="lnk" data-clean="junk">${junk} tagged junk</button>`:''}${junk&&dupx?' ·':''}${dupx?` <button class="lnk" data-clean="dup">${dupx} extra cop${dupx===1?'y':'ies'}</button>`:''}</div>${(()=>{const rows=LV.chars.map(c=>{const n={};for(const x of LV.items)if(x.loc===c.id&&!x.eq&&(WB.includes(x.b)||AB2.includes(x.b)))n[x.b]=(n[x.b]||0)+1;
     const hi=[...WB,...AB2].filter(b=>(n[b]||0)>=8);return `<div class="csp"><b>${esc(c.c)}</b>${hi.length?hi.map(b=>`<span class="${n[b]>=9?'full':''}">${esc(SLOT[b].replace(' Weapons',''))} ${n[b]}/9</span>`).join(''):'<span class="ok">Room in every slot</span>'}${Object.keys(n).length?`<button class="lnk" data-room="${c.id}"${LV.op?' disabled':''}>Make room</button>`:''}</div>`}).join('');return `<div class="csps">${rows}</div>`})()}${junkOut.length?`<button class="ghost jk" id="junkmv"${LV.op?' disabled':''}>Move ${junkOut.length} junk item${junkOut.length>1?'s':''} to the vault</button>`:''}</div>`;
  const on=[vF.f,vF.el,vF.am,vF.sn,vF.loc,vF.tap].filter(Boolean).length;
  const vh=`<div class="gh"><div class="vttl"><h2>Vault</h2><button class="ghost" id="vhid" aria-expanded="${!vF.min}"><span>Hide top</span><span>Show top${on?` · ${on} on`:''}</span></button></div><div class="kpis"><div class="kpi"><b>${vn}</b><span>In vault</span></div>${LV.chars.map(c=>`<div class="kpi"><b>✦${c.pl}</b><span>${esc(c.c)}</span></div>`).join('')}</div></div>
  <div class="bar vbar"><div class="srch"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><input id="vq" type="search" placeholder="${isW?'e.g. solar hand cannon with frenzy':'e.g. unlocked exotic helmet'}" aria-label="Search your gear or perks" autocomplete="off" value="${esc(vF.q)}"></div>
  ${kindSeg}</div>
  ${!vF.q?qhHtml('ga-vq','vqh'):''}${sf.length?`<p class="note vsm">Showing: <b>${sf.map(k=>esc(k.l)).join('</b> · <b>')}</b></p>`:''}
  <div class="seg full vscr" id="vflt">${flt.map(([k,l])=>`<button class="chip" data-f="${k}" aria-pressed="${vF.f===k}">${esc(l)}</button>`).join('')}</div>
  ${`<select id="vsort" aria-label="Sort by" hidden>${(isW?[['pl','Power'],['gr','Roll grade'],['new','Newest first'],['name','Name']]:[['pl','Power'],['new','Newest first'],['tot','Total stats'],...AST.map(a=>[a[0],a[1]])]).map(([k,l])=>`<option value="${k}"${String(vF.sort)===String(k)?' selected':''}>${l}</option>`).join('')}</select><button type="button" class="dd vsd" data-for="vsort" aria-haspopup="dialog"><span></span><svg viewBox="0 0 12 8" width="12" height="8"><path d="M1 1l5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button>`}
  ${vF.f==='dup'?`<p class="note">Copies of the same item, side by side. KEEP marks the best copy (good roll, crafted level, masterwork, then power${isW?'':'; for armor, total stats'}). Locked and ♥/✓ tagged copies are never marked junk.</p>${kjunk.length?`<button class="ghost jk" data-kjunk="${kjunk.map(x=>x.id).join(',')}">Tag ${kjunk.length} extra cop${kjunk.length===1?'y':'ies'} as junk</button>`:''}`:''}${vF.f==='weak'?'<p class="note">Armor with total stats 15% or more below your best non-exotic piece for the same slot and class. Equipped and ♥/✓ tagged pieces are skipped.</p>':''}${vF.f==='near'?'<p class="note">Weapons one perk away from a popular roll. The perk they need is under each one: look for another copy with it.</p>':''}${vF.f==='good'?'<p class="note">Weapons with the main perks of a popular PvE or PvP roll (★), or all the perks of one of your saved rolls (⚑).</p>'+(lockable().length?`<button class="ghost jk" id="lockall"${LV.op?' disabled':''}>🔒 Lock all ${lockable().length} unlocked good rolls</button>`:''):''}
  ${isW?`<div class="seg full vel" id="vel">${Object.keys(EL).map(e=>`<button class="chip" data-el="${e}" aria-pressed="${vF.el===e}" aria-label="${e}">${eli(e)}</button>`).join('')}${Object.keys(AMMO).map(a=>`<button class="chip" data-am="${a}" aria-pressed="${vF.am===a}" aria-label="${AMMO[a]}">${ammoI(+a)}</button>`).join('')}</div>`:''}
  ${(()=>{const ss=[...new Set(all.map(snOf))].filter(Boolean).sort((a,b)=>b-a);if(!ss.length)return '';if(vF.sn&&!ss.includes(+vF.sn))vF.sn='';
    return `<div class="vsnr"><span>Season</span><select id="vsn" aria-label="Season" hidden><option value="">All seasons</option>${ss.map(n=>`<option value="${n}"${vF.sn==n?' selected':''}>${esc(snName(n))}</option>`).join('')}</select><button type="button" class="dd" data-for="vsn" aria-haspopup="dialog"><span></span><svg viewBox="0 0 12 8" width="12" height="8"><path d="M1 1l5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button></div>`})()}
  <div class="vopt"><button class="chip" id="vlive" aria-pressed="${LIVE}">${LIVE?'<i class="dot"></i>':''}Live${LIVE?' on':''}</button>${isW?`<button class="chip" id="vgrp" aria-pressed="${!!vF.grp}">By type</button>`:''}<button class="chip vcmp" id="vcmp" aria-pressed="${!!vF.cmp}" title="Smaller tiles">Compact</button></div>
  <div class="vtap"><span>Tap to</span><div class="seg" id="vtap"><button class="chip" data-tp="" aria-pressed="${!vF.tap}">Menu</button><button class="chip" data-tp="send" aria-pressed="${vF.tap==='send'}">To ${esc(LV.chars[0]?.c||'main')}</button><button class="chip" data-tp="sel" aria-pressed="${vF.tap==='sel'}">Select</button></div></div>
  <div class="seg full" id="vloc">${[['','All'],...LV.chars.map(c=>[c.id,c.c]),['v','Vault']].map(([k,l])=>`<button class="chip" data-l="${k}" aria-pressed="${vF.loc===k}">${esc(l)}<em>${k?cnt(k):all.length}</em></button>`).join('')}</div>
  ${LV.err?`<p class="verr">${esc(LV.err)}</p>`:''}${alert}${space}
  ${(isW&&vF.grp?[...new Set(show.map(x=>x.t))].sort():bs).map(b=>{const byT=isW&&vF.grp,a=show.filter(x=>byT?x.t===b:x.b===b).sort(vF.f==='dup'?(p,q)=>p.n.localeCompare(q.n)||(!!rmatch(q))-(!!rmatch(p))||q.pl-p.pl:sk==='new'?(p,q)=>q.id.length-p.id.length||(q.id>p.id?1:q.id<p.id?-1:0):sk==='gr'?(p,q)=>(grade(q)?.v??-1)-(grade(p)?.v??-1)||q.pl-p.pl:sk==='name'?(p,q)=>p.n.localeCompare(q.n)||q.pl-p.pl:(p,q)=>(q.eq-p.eq)||(p.loc==='v')-(q.loc==='v')||sv(q)-sv(p)||q.pl-p.pl);return a.length?`<div class="vs"><h3>${byT?esc(b)+(/s$/.test(b)?'':'s'):SLOT[b]}<span>${a.length}</span></h3><div class="vg">${a.map(tile).join('')}</div></div>`:''}).join('')||'<div class="empty">Nothing matches.</div>'}
  <p class="note">Tap an item to move or equip it. Equipping only works in orbit, the Tower or another social space. Updated ${new Date(LV.at).toLocaleTimeString()}. <button class="lnk" id="vre">Refresh</button> · <button class="lnk" id="vout">Sign out</button> · <button class="lnk" id="vdel">Delete my data</button></p>`;
  el.classList.toggle('cmp',!!vF.cmp);
  if(vh===drawVault.last&&el.querySelector('#vflt'))return drawSel();drawVault.last=vh;el.innerHTML=vh;drawSel();
  ddSync();
  if(document.activeElement?.id!=='vq'&&drawVault.fq){drawVault.fq=0;const i=$('vq');i.focus();i.setSelectionRange(i.value.length,i.value.length)}
}
function vSheet(x){
  const w=byHash[x.h]||W.find(y=>y.n===x.n);
  const ok=c=>x.cl===3||x.cl===c.cls;
  const opts=[];
  for(const c of LV.chars)if(ok(c)&&!(x.loc===c.id&&x.eq))opts.push(['eq',c.id,`Equip on ${c.c}`]);
  for(const c of LV.chars)if(x.loc!==c.id)opts.push(['mv',c.id,`Move to ${c.c}`]);
  if(x.loc!=='v')opts.push(['mv','v','Move to Vault']);
  if(w)opts.push(['open',w.h,'See perks & stats']);
  const m=rmatch(x),tg=tagOf(x);
  const perkH=x.sk?.length?`<div class="vpk">${x.sk.map(s=>`<div class="vpc">${[s.e,...s.o.filter(o=>o!==s.e)].map((q,j)=>`<span class="${j?'alt':'on'}" title="${esc(pq(q)[0])}">${pI(q)||esc(pq(q)[0].slice(0,3))}</span>`).join('')}<small>${esc(pq(s.e)[0])}</small></div>`).join('')}</div>`:'';
  const inL=loMap().get(x.id);
  const extra=`${perkH}${grHtml(x)}${inL?`<div class="vgood ldn">▣ Used in your loadout “${esc(inL)}”</div>`:''}${rnear(x)?`<div class="vgood nr">◐ One perk from popular ${rnear(x).m==='pve'?'PvE':'PvP'} roll #${rnear(x).r}: needs ${esc(rnear(x).miss)}</div>`:''}${smatch(x)?'<div class="vgood">⚑ Matches one of your saved rolls</div>':''}${m?`<div class="vgood">★ Has the main perks of popular ${[m.pve?'PvE roll #'+m.pve:'',m.pvp?'PvP roll #'+m.pvp:''].filter(Boolean).join(' and ')}</div>`:''}
   ${x.st?`<div class="vst">${AST.map(([hh,n])=>`<div class="sr"><span>${n}</span><span class="b"><i style="width:${Math.min(100,(x.st[hh]||0)/45*100)}%"></i></span><span class="v">${x.st[hh]||0}</span></div>`).join('')}<div class="sr tt"><span>Total</span><span></span><span class="v">${tot(x)}</span></div></div>`:''}
   <div class="vtags">${TAGS.map(([k,i,l])=>`<button data-tag="${k}" aria-pressed="${tg===k}">${i} ${l}</button>`).join('')}<button data-lock="1" aria-pressed="${x.lk}">${x.lk?'🔒 Locked':'🔓 Lock'}</button></div>
   <div class="vnote"><textarea id="vnt" maxlength="300" rows="2" placeholder="Your note, e.g. keep for raids">${esc(noteOf(x))}</textarea><button class="ghost" data-note="1">Save note</button></div>`;
  const pk=$('picker');pk.dataset.for='vault';pk.dataset.id=x.id;
  pk.innerHTML=`<div class="pbk"></div><div class="psh" role="dialog" aria-label="${esc(x.n)}"><div class="phd"><b>${esc(x.n)}</b><button class="px" aria-label="Close">×</button></div>
  <div class="vsub">${esc(x.t)}${x.pl?' · ✦'+x.pl:''}${x.mw?' · Masterworked':''}${x.cr&&x.lv!=null?' · Crafted, level '+x.lv:''}${x.kc!=null?' · '+x.kc.toLocaleString()+' kills':''} · ${x.eq?'Equipped on ':'On '}${esc(locN(x.loc))}</div>
  ${extra}<div class="pls">${opts.map(([k,v,l])=>`<button data-act="${k}" data-to="${v}"><span>${l}</span></button>`).join('')}</div></div>`;
  pk.classList.add('on');
}
$('picker').addEventListener('click',e=>{const pk=$('picker');if(pk.dataset.for!=='vault')return;
  const lb=e.target.closest('[data-lock]');if(lb){const x=LV.items.find(y=>y.id===pk.dataset.id);if(x)setLock(x);return}
  const nb=e.target.closest('[data-note]');if(nb){const x=LV.items.find(y=>y.id===pk.dataset.id);if(!x)return;const v=$('vnt').value.trim().slice(0,300);GX.nt[x.id]={v,t:Date.now()};x.q=x.q.replace(/ \u0001.*$/,'')+(v?' \u0001'+v.toLowerCase():'');gxSet();toast(v?'Note saved':'Note removed');const tl=document.querySelector(`#vlt .vt[data-id="${x.id}"]`);if(tl&&drawVault.tile)tl.outerHTML=drawVault.tile(x);return}
  const tb=e.target.closest('[data-tag]');if(tb){const x=LV.items.find(y=>y.id===pk.dataset.id);if(!x)return;const v=tagOf(x)===tb.dataset.tag?'':tb.dataset.tag;if(v==='junk'){const l=loMap().get(x.id);if(l&&!confirm(`${x.n} is used in your loadout “${l}”. Tag it as junk anyway?`))return}GX.tg[x.id]={v,t:Date.now()};gxSet();vSheet(x);if((vF.f&&vF.f!=='good'&&vF.f!=='dup')||v==='junk'||tb.dataset.tag==='junk')drawVault();else{const tl=document.querySelector(`#vlt .vt[data-id="${x.id}"]`);if(tl)tl.outerHTML=drawVault.tile(x)}return}
  const o=e.target.closest('[data-act]');if(!o)return;
  const x=LV.items.find(y=>y.id===pk.dataset.id);ddClose();if(!x)return;
  if(o.dataset.act==='open')return openOwn(x);act(x,o.dataset.act,o.dataset.to)});
$('vlt').addEventListener('click',e=>{const t=e.target;
  if(t.closest('#vsave')){const k=$('vkey').value.trim();if(!/^[0-9a-f]{32}$/i.test(k))return toast('That doesn\'t look like an API key');LV.key=k;try{localStorage.setItem(KK,k)}catch(e){}LV.err='';return drawVault()}
  if(t.closest('#vin'))return signIn();
  if(t.closest('#vkeyx')){LV.key='';try{localStorage.removeItem(KK)}catch(e){}return drawVault()}
  if(t.closest('#vout'))return signOut();
  if(t.closest('#vdel'))return delAll();
  if(t.closest('#vre'))return loadLive(true);
  const k=t.closest('#vkind .chip');if(k){vF.kind=k.dataset.k;return drawVault()}
  const f=t.closest('#vflt .chip');if(f){vF.f=f.dataset.f;return drawVault()}
  const ve=t.closest('#vel .chip');if(ve){if(ve.dataset.el!=null)vF.el=vF.el===ve.dataset.el?'':ve.dataset.el;else vF.am=vF.am===ve.dataset.am?'':ve.dataset.am;return drawVault()}
  if(t.closest('#junkmv'))return junkMove();
  if(t.closest('#gax')){LV.fresh=[];return drawVault()}
  const ga=t.closest('[data-ga]');if(ga){const x=LV.items.find(y=>y.id===ga.dataset.ga);if(x)openOwn(x);else{vF.kind='w';gT='pm';location.hash='#guardian'}return}
  const io=t.closest('[data-ifo]');if(io){const x=LV.items.find(y=>y.id===io.dataset.ifo);if(x)vSheet(x);return}
  const bc=t.closest('[data-bc]');if(bc){BF.c=bc.dataset.bc;return drawVault()}
  const bd=t.closest('[data-bmd]');if(bd){BF.m=bd.dataset.bmd;goalSave();return drawVault()}
  if(t.closest('[data-bgc]')){const c=chr(BF.c);if(c)delete BF.g[c.cls];goalSave();return drawVault()}
  const bx=t.closest('[data-bx]');if(bx){BF.ex=bx.dataset.bx;return drawVault()}
  const be=t.closest('[data-beq]');if(be)return eqIds(be.dataset.beq.split(','),chr(BF.c));
  const bv=t.closest('[data-bsv]');if(bv){const c=chr(BF.c);const n=(prompt('Name this loadout',c.c+' armor set')||'').trim().slice(0,40);if(!n)return;const now=Date.now();
    const wps=LV.items.filter(x=>x.loc===c.id&&x.eq&&WB.includes(x.b)).map(x=>x.id);GX.lo.push({id:'L'+now.toString(36),n,c:c.cls,items:[...wps,...bv.dataset.bsv.split(',')],t:now,t0:now});gxSet();toast('Saved as loadout');return}
  const kj=t.closest('[data-kjunk]');if(kj){const now=Date.now();kj.dataset.kjunk.split(',').forEach(id=>GX.tg[id]={v:'junk',t:now});gxSet();toast('Tagged as junk. Use the junk button to move them to the vault.');return drawVault()}
  const cl=t.closest('[data-clean]');if(cl){vF.kind='w';vF.loc='v';vF.f=cl.dataset.clean;return drawVault()}
  const ig=t.closest('[data-igl]');if(ig)return iglEquip(ig.dataset.igc,+ig.dataset.igl);
  const rn=t.closest('[data-rnd]');if(rn)return rndRoll(rn.dataset.rnd);
  const re=t.closest('[data-rnde]');if(re){const c=chr(re.dataset.rnde);RND.c=c.id;return eqIds(RND.ids,c)}
  const mr=t.closest('[data-room]');if(mr)return makeRoom(mr.dataset.room);
  if(t.closest('#lockall'))return lockAll();
  const ls=t.closest('[data-losave]');if(ls)return loSave(ls.dataset.losave);
  const le=t.closest('[data-loeq]');if(le)return loEquip(le.dataset.loeq);
  const ld=t.closest('[data-lodel]');if(ld){const lo=GX.lo.find(l=>l.id===ld.dataset.lodel);if(lo&&confirm(`Delete the loadout "${lo.n}"?`)){GX.lo=GX.lo.filter(l=>l!==lo);DEL[lo.id]=Date.now();lsSave();gxSet();drawVault()}return}
  const l=t.closest('#vloc .chip');if(l){vF.loc=l.dataset.l;return drawVault()}
  if(t.closest('#vgrp')){vF.grp=!vF.grp;try{localStorage.setItem('ga-grp',vF.grp?'1':'0')}catch(e){}return drawVault()}
  if(t.closest('#vlive')){LIVE=!LIVE;try{localStorage.setItem('ga-live',LIVE?'1':'0')}catch(e){}toast(LIVE?'Live mode on: checks for new gear every minute while the site is open':'Live mode off');lvAt=0;drawVault();return liveTick()}
  const bm=t.closest('[data-bwm]');if(bm){BW.m=bm.dataset.bwm;return drawVault()}
  const bw=t.closest('[data-bwe]');if(bw)return eqIds(bw.dataset.ids.split(','),chr(bw.dataset.bwe));
  const sc=t.closest('[data-stc]');if(sc){ST.c=sc.dataset.stc;return drawVault()}
  const hb=t.closest('#vhid');if(hb){vF.min=!vF.min;try{localStorage.setItem('ga-vmin',vF.min?'1':'0')}catch(e){}el0().classList.toggle('vmin',vF.min);hb.setAttribute('aria-expanded',!vF.min);return}
  if(t.closest('#vcmp')){vF.cmp=!vF.cmp;try{localStorage.setItem('ga-cmp',vF.cmp?'1':'0')}catch(e){}el0().classList.toggle('cmp',vF.cmp);t.closest('#vcmp').setAttribute('aria-pressed',vF.cmp);return}
  const tp=t.closest('#vtap .chip');if(tp){vF.tap=tp.dataset.tp;if(vF.tap!=='sel')SEL.clear();return drawVault()}
  const v=t.closest('.vt');if(v&&!LV.op){const x=LV.items.find(y=>y.id===v.dataset.id);if(!x)return;if(vF.tap==='sel'){SEL.has(x.id)?SEL.delete(x.id):SEL.add(x.id);v.classList.toggle('sel',SEL.has(x.id));drawVault.last='';return drawSel()}if(vF.tap==='send'){const m=LV.chars[0];if(!m)return;const to=x.loc===m.id?'v':m.id;if(to!=='v'&&!(x.cl===3||x.cl===m.cls))return toast(`${m.c} can't use that`);return act(x,'mv',to)}vSheet(x)}});
$('vlt').addEventListener('change',e=>{if(e.target.dataset.bg){const c=chr(BF.c);if(!c)return;const g=BF.g[c.cls]=BF.g[c.cls]||{};if(e.target.value)g[e.target.dataset.bg]=+e.target.value;else delete g[e.target.dataset.bg];goalSave();return drawVault()}if(e.target.id==='vsn'){vF.sn=e.target.value;drawVault()}if(e.target.id==='vsort'){vF.sort=e.target.value;drawVault()}if(e.target.id==='bs1'){BF.s1=e.target.value;drawVault()}if(e.target.id==='bs2'){BF.s2=e.target.value;drawVault()}});
var SEL=new Set();try{vF.min=localStorage.getItem('ga-vmin')==='1';vF.cmp=localStorage.getItem('ga-cmp')==='1';vF.grp=localStorage.getItem('ga-grp')==='1'}catch(e){}
function drawSel(){let b=$('selbar');const on=vF.tap==='sel'&&location.hash==='#vault'&&LV.items.length;
  if(!on){if(b)b.remove();return}if(!b){b=document.createElement('div');b.id='selbar';b.className='selbar';document.body.append(b);
    b.addEventListener('click',e=>{const m=e.target.closest('[data-smv]');if(m)return selMove(m.dataset.smv);if(e.target.closest('[data-sclr]')){SEL.clear();drawVault.last='';drawVault()}if(e.target.closest('[data-sx]')){vF.tap='';SEL.clear();drawVault()}})}
  const n=[...SEL].filter(id=>LV.items.some(y=>y.id===id)).length;
  b.innerHTML=`<div class="sbh"><b>${n} selected</b>${n?'<button class="lnk" data-sclr>Clear</button>':''}<button class="lnk" data-sx>Done</button></div>${n?`<div class="sbb">${[...LV.chars.map(c=>[c.id,c.c]),['v','Vault']].map(([k,l])=>`<button class="ghost" data-smv="${k}"${LV.op?' disabled':''}>${LV.op==='sel'?'Moving…':'To '+esc(l)}</button>`).join('')}</div>`:'<small>Tap items to select them.</small>'}`}
window.addEventListener('hashchange',()=>{drawSel();if(location.hash==='#pve'&&!NEWS)drawNews();if(/^#(pvp|crucible)$/.test(location.hash))drawPvps()});
const el0=()=>$('vlt');
async function selMove(to){if(LV.op)return;const l=[...SEL].map(id=>LV.items.find(y=>y.id===id)).filter(x=>x&&x.loc!==to);if(!l.length)return toast('Already there');
  LV.op='sel';drawSel();let n=0;for(const x of l){try{await move(x,to);n++}catch(e){toast(x.n+': '+e.message);break}}
  LV.op=null;SEL.clear();drawVault.last='';toast(`Moved ${n} item${n===1?'':'s'} to ${locN(to)}`);drawVault()}
/* one request at a time, so Bungie doesn't throttle; the vault is only redrawn at the end */
async function runAll(op,list,fn,word){LV.op=op;drawVault();let n=0,err='';for(const x of list){toast(`${word} ${n+1} of ${list.length}…`);try{await fn(x);n++}catch(e){err=e.message;break}}LV.op=null;return{n,err}}
async function makeRoom(cid){if(LV.op)return;const c=chr(cid),l=LV.items.filter(x=>x.loc===cid&&!x.eq&&(WB.includes(x.b)||AB2.includes(x.b)));if(!l.length)return toast('Nothing to move');
  const free=(DF?.vmax||700)-(LV.vn||0);if(free<l.length)return toast(`Only ${free} free vault slots, but ${l.length} items to move`);
  if(!confirm(`Move ${l.length} item${l.length>1?'s':''} ${c.c} isn't wearing to the vault?`))return;
  const r=await runAll('room',l,x=>move(x,'v'),'Moving');LV.vn=(LV.vn||0)+r.n;toast(r.err||`Moved ${r.n} item${r.n===1?'':'s'} to the vault`);drawVault()}
async function lockAll(){if(LV.op||!LV.chars.length)return;const l=lockable();if(!l.length)return;
  if(!confirm(`Lock ${l.length} good-roll weapon${l.length>1?'s':''}?`))return;
  const r=await runAll('lock',l,async x=>{await bapi('/Destiny2/Actions/Items/SetLockState/',{state:true,itemId:x.id,characterId:x.loc!=='v'?x.loc:LV.chars[0].id,membershipType:LV.mt});x.lk=true},'Locking');
  toast(r.err||`Locked ${r.n} weapon${r.n===1?'':'s'}`);drawVault()}
const lockable=()=>LV.items.filter(x=>WB.includes(x.b)&&!x.lk&&(rmatch(x)||smatch(x)));
async function junkMove(){if(LV.op)return;const l=LV.items.filter(x=>tagOf(x)==='junk'&&x.loc!=='v'&&!x.eq);LV.op='junk';drawVault();let n=0;
  for(const x of l){try{await move(x,'v');n++}catch(e){toast(e.message);break}}LV.op=null;toast(`Moved ${n} junk item${n===1?'':'s'} to the vault`);drawVault()}
/* ---- infuse helper: gear you use that a higher-power item in the same slot could power up ---- */
function infHtml(){const keep=x=>x.eq||x.x||['fav','keep'].includes(tagOf(x))||(WB.includes(x.b)&&(rmatch(x)||smatch(x)));const lom=loMap(),prot=x=>keep(x)||x.lk||lom.has(x.id);
  const rows=[];for(const b of [...WB,...AB2]){const its=LV.items.filter(x=>x.b===b&&x.pl);
    for(const t of its.filter(keep)){const fuel=its.filter(f=>f!==t&&f.pl>t.pl&&(WB.includes(b)||f.cl===t.cl||f.cl===3)).sort((p,q)=>(prot(p)-prot(q))||(tagOf(q)==='junk')-(tagOf(p)==='junk')||q.pl-p.pl)[0];
      if(fuel)rows.push({t,f:fuel,g:fuel.pl-t.pl})}}
  rows.sort((a,b)=>b.g-a.g);
  const it=x=>`<span class="ifi${x.x?' x':''}">${x.ic?`<img src="${BN+x.ic}" alt="" loading="lazy">`:''}<span><b>${esc(x.n)}</b><small>✦${x.pl} · ${esc(x.loc==='v'?'Vault':locN(x.loc))}${prot(x)&&x!==undefined&&!keep(x)?(x.lk?' · locked':' · in a loadout'):''}</small></span></span>`;
  return `${rows.slice(0,40).map(r=>`<button class="ifr" data-ifo="${r.t.id}">${it(r.t)}<span class="ifa">+${r.g}<i>←</i></span>${it(r.f)}</button>`).join('')||'<div class="empty">Nothing to infuse: your gear is already at its best power.</div>'}
  <p class="note">Left: gear you use (equipped, exotic, ♥/✓ tagged or a good roll). Right: a higher-power item in the same slot you could feed into it, picking junk-tagged and unlocked items first. Infusing destroys the item on the right and costs materials, so check before you do it in game.</p>`}
/* ---- armor builder: best armor set for the stats you care about ---- */
let BF={c:'',s1:'',s2:'',ex:'any',m:'top',g:{}};try{const g=JSON.parse(localStorage.getItem('ga-goal')||'null');if(g){BF.g=g.g||{};BF.m=g.m||'top'}}catch(e){}
/* stat goals. per: items per slot [{x (exotic), v:[one number per goal], t: total stats}]; goals: targets; ex: any/none/only.
   Goes slot by slot, keeping the most promising partial sets. Returns up to 3 sets, least missing first, then most total stats. */
function goalPick(per,goals,ex,width){const n=goals.length,K=per.length;
  const pr=per.map(l=>l.filter(a=>ex!=='none'||!a.x).filter((a,i,L)=>!L.some((b,j)=>j!==i&&b.x===a.x&&b.t>=a.t&&b.v.every((q,k)=>q>=a.v[k])&&(j<i||b.t>a.t||b.v.some((q,k)=>q>a.v[k])))));
  if(pr.some(l=>!l.length))return [];
  let beam=[{v:goals.map(()=>0),t:0,x:0,l:[]}];
  for(let s=0;s<K;s++){const nx=[],f=(s+1)/K;for(const b of beam)for(const a of pr[s]){if(a.x&&b.x)continue;if(ex==='only'&&s===K-1&&!a.x&&!b.x)continue;let m=0;const v=new Array(n);for(let k=0;k<n;k++){v[k]=b.v[k]+a.v[k];const d=goals[k]*f-v[k];if(d>0)m+=d}nx.push({v,t:b.t+a.t,x:b.x||a.x?1:0,p:b,a,m})}
    nx.sort((p,q)=>p.m-q.m||q.t-p.t);
    // keep room for sets both with and without an exotic
    let kp=nx;if(s<K-1&&nx.length>width){const e=nx.filter(o=>o.x).slice(0,width>>1),g=nx.filter(o=>!o.x).slice(0,width-e.length);kp=[...e,...g]}else if(s===K-1)kp=nx.slice(0,400);
    beam=kp.map(o=>({v:o.v,t:o.t,x:o.x,m:o.m,l:[...o.p.l,o.a]}))}
  const out=[];for(const min of[2,1])for(const b of beam){if(out.length===3)break;if(!out.includes(b)&&out.every(o=>o.l.filter((a,i)=>a!==b.l[i]).length>=min))out.push(b)}
  return out.sort((p,q)=>p.m-q.m||q.t-p.t)}
const goalsOf=c=>AST.filter(([hh])=>+BF.g[c.cls]?.[hh]).map(([hh])=>[hh,+BF.g[c.cls][hh]]);
function goalSets(c){const gs=goalsOf(c),key=c.id+'|'+BF.ex+'|'+gs.join();if(goalSets.k===key&&goalSets.i===LV.items)return goalSets.v;goalSets.k=key;goalSets.i=LV.items;
  const per=AB2.map(b=>LV.items.filter(x=>x.b===b&&x.st&&(x.cl===c.cls||x.cl===3)).map(x=>({x:!!x.x,v:gs.map(([hh])=>x.st[hh]||0),t:tot(x),it:x})));
  return goalSets.v=gs.length?goalPick(per,gs.map(g=>g[1]),BF.ex,500).map(o=>o.l.map(a=>a.it)):[]}
const goalSave=()=>{try{localStorage.setItem('ga-goal',JSON.stringify({g:BF.g,m:BF.m}))}catch(e){}};
function bldSets(){const c=LV.chars.find(x=>x.id===BF.c)||LV.chars[0];if(!c)return{c:null,sets:[]};BF.c=c.id;if(BF.m==='goal')return{c,sets:goalSets(c)};
  const w={};AST.forEach(([hh])=>w[hh]=.15);if(BF.s1)w[BF.s1]=3;if(BF.s2)w[BF.s2]=Math.max(w[BF.s2],1.6);
  const sc=x=>AST.reduce((a,[hh])=>a+(x.st?.[hh]||0)*w[hh],0);
  const per=AB2.map(b=>LV.items.filter(x=>x.b===b&&x.st&&(x.cl===c.cls||x.cl===3)).sort((p,q)=>sc(q)-sc(p)));
  const best=(arr,ex)=>arr.filter(x=>x.x===ex)[0];
  const sets=[];
  if(BF.ex!=='only'){const s=per.map(a=>best(a,false));if(s.every(Boolean))sets.push(s)}
  if(BF.ex!=='none')per.forEach((a,i)=>{const e=best(a,true);if(!e)return;const s=per.map((b,j)=>j===i?e:best(b,false));if(s.every(Boolean))sets.push(s)});
  const tot=s=>s.reduce((a,x)=>a+sc(x),0);
  // a second-best legendary set for variety
  if(BF.ex!=='only'&&sets.length<3){const alt=per.map(a=>a.filter(x=>!x.x)[1]||a.filter(x=>!x.x)[0]);if(alt.every(Boolean))sets.push(alt)}
  const seen=new Set();return{c,sets:sets.sort((a,b)=>tot(b)-tot(a)).filter(s=>{const k=s.map(x=>x.id).join();if(seen.has(k))return false;seen.add(k);return true}).slice(0,3)}}
function bldHtml(){const {c,sets}=bldSets();if(!c)return '<div class="empty">No characters found.</div>';const gm=BF.m==='goal',G=gm?Object.fromEntries(goalsOf(c)):{},hasG=Object.keys(G).length>0;
  const short=t=>Object.keys(G).reduce((a,k)=>a+Math.max(0,G[k]-t[k]),0),sum=s=>{const t={};AST.forEach(([hh])=>t[hh]=s.reduce((a,x)=>a+(x.st?.[hh]||0),0));return t};
  const opt=(id,v,lab)=>`<select id="${id}" aria-label="${lab}" hidden><option value="">${id==='bs1'?'Pick a stat':'None'}</option>${AST.map(([hh,n])=>`<option value="${hh}"${String(v)===String(hh)?' selected':''}>${n}</option>`).join('')}</select><button type="button" class="dd" data-for="${id}" aria-haspopup="dialog"><span></span><svg viewBox="0 0 12 8" width="12" height="8"><path d="M1 1l5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button>`;
  return `<div class="seg full" id="bch">${LV.chars.map(x=>`<button class="chip" data-bc="${x.id}" aria-pressed="${x.id===c.id}">${esc(x.c)}</button>`).join('')}</div>
  <div class="seg full" id="bmd">${[['top','Best stats'],['goal','Stat goals']].map(([k,l])=>`<button class="chip" data-bmd="${k}" aria-pressed="${BF.m===k}">${l}</button>`).join('')}</div>
  ${gm?`<div class="bopts bgo">${AST.map(([hh,n])=>`<label class="${G[hh]?'set':''}"><span>${n}</span><select id="bg${hh}" data-bg="${hh}" aria-label="${n} goal" hidden><option value="">Any</option>${Array.from({length:20},(_,i)=>(i+1)*10).map(v=>`<option value="${v}"${G[hh]===v?' selected':''}>${v}+</option>`).join('')}</select><button type="button" class="dd" data-for="bg${hh}" aria-haspopup="dialog"><span></span><svg viewBox="0 0 12 8" width="12" height="8"><path d="M1 1l5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button></label>`).join('')}</div>`:`<div class="bopts"><label><span>Most important</span>${opt('bs1',BF.s1,'Most important stat')}</label><label><span>Second</span>${opt('bs2',BF.s2,'Second stat')}</label></div>`}
  <div class="seg full" id="bex">${[['any','Any exotic'],['none','No exotic'],['only','Must have exotic']].map(([k,l])=>`<button class="chip" data-bx="${k}" aria-pressed="${BF.ex===k}">${l}</button>`).join('')}</div>
  ${gm&&hasG?`${sets.length&&short(sum(sets[0]))?'<p class="note">No set reached all your goals. These are the closest ones found.</p>':''}<button class="lnk bgc" data-bgc>Clear goals</button>`:''}
  ${sets.map((s,k)=>{const t=sum(s),sh=short(t);return `<div class="bset"><div class="bsh"><b>Set ${k+1}</b>${gm?`<em class="${sh?'':'ok'}">${sh?sh+' points short':'✓ All goals met'}</em>`:''}<span>Total ${Object.values(t).reduce((a,b)=>a+b,0)}</span></div>
    <div class="loi">${s.map(x=>`<span class="${x.x?'x':''}${x.mw?' mw':''}" title="${esc(x.n)}">${x.ic?`<img src="${BN+x.ic}" alt="" loading="lazy">`:''}</span>`).join('')}</div>
    <div class="bst">${AST.map(([hh,n])=>`<span class="${gm?(G[hh]?(t[hh]>=G[hh]?'met':'miss'):''):String(hh)===String(BF.s1)||String(hh)===String(BF.s2)?'hi':''}"><small>${n}</small><b>${t[hh]}${G[hh]?`<i>${t[hh]>=G[hh]?'✓':'−'+(G[hh]-t[hh])}</i>`:''}</b></span>`).join('')}</div>
    <div class="lob"><button class="go" data-beq="${s.map(x=>x.id).join(',')}"${LV.op?' disabled':''}>Equip on ${esc(c.c)}</button><button class="ghost" data-bsv="${s.map(x=>x.id).join(',')}">Save as loadout</button></div></div>`}).join('')||`<div class="empty">${gm&&!hasG?'Set a goal for at least one stat.':'Not enough armor for this character.'}</div>`}
  <p class="note">Uses your armor's current stats (masterwork and mods included). ${gm?'Bonuses from your subclass, like fragments, are not counted. Goals are saved for each class.':'Pick the stat you care about most; the set with the highest of it wins, then the second stat.'}</p>`}
async function eqIds(ids,c){if(LV.op)return;const its=ids.map(i=>LV.items.find(y=>y.id===i)).filter(Boolean);LV.op='b';drawVault();let bad=0;
  try{for(const x of its){if(x.loc===c.id)continue;try{await move(x,c.id)}catch(e){bad++;toast(x.n+': '+e.message)}}
    const r=await bapi('/Destiny2/Actions/Items/EquipItems/',{itemIds:its.filter(x=>x.loc===c.id).map(x=>x.id),characterId:c.id,membershipType:LV.mt});
    bad+=(r?.equipResults||[]).filter(q=>q.equipStatus!==1).length;toast(bad?`Equipped, but ${bad} item${bad>1?'s':''} didn't work`:`Equipped on ${c.c}`)}catch(e){toast(e.message)}
  LV.op=null;await loadLive(true)}
/* extra.json: triumph names, armor sets and PvP maps, fetched the first time a page needs it */
let EX=null,exP=null;const loadEx=()=>exP=exP||fetch('extra.json',{cache:'no-cache'}).then(r=>r.json()).then(d=>EX=d).catch(e=>{exP=null;throw new Error('Could not load the list. Try again.')});
/* ---- roll grade: how often the community picks this copy's perks, next to the best pick in each column ---- */
const GRT=[['S',.88],['A',.72],['B',.5],['C',.3],['D',0]];
function grade(x){if(!PPOP||!x.pk||x.x)return null;if(x._gp===PPOP&&x._gr===RR)return x._g;x._gp=PPOP;x._gr=RR;x._g=null;
  const w=byHash[x.h]||W.find(y=>y.n===x.n),po=w&&PPOP[w.h];if(!po)return null;let s=0,t=0,tr=0;const cs=[];
  w.p.forEach((c,i)=>{const k=ty(c[0]);if(/origin/i.test(k)||c.length<2)return;let m=0,b=0,bp='',mp='';for(const q of c){const v=po[q]||0,n=P[q]?.[0];if(v>m){m=v;mp=n}if(v>b&&x.pk.has(n)){b=v;bp=n}}if(!m)return;
    const g=/trait/i.test(k)?.4:.1;if(g===.4)tr++;s+=g*b/m;t+=g;cs.push({c:COLN(w,i),b,bp,m,mp})});
  if(tr<2)return null;const v=s/t,m=rmatch(x);let g=GRT.find(q=>v>=q[1])[0];if(m){if((m.pve===1||m.pvp===1)&&v>=.6)g='S';else if(g>'A'&&g!=='S')g='A'}
  return x._g={g,v,cs}}
const grI=x=>{const g=grade(x);return g?`<i class="rgd g${g.g}" title="Roll grade ${g.g}">${g.g}</i>`:''};
function grHtml(x){const g=grade(x);if(!g)return '';return `<div class="grb">${grI(x)}<div><b>Roll grade ${g.g}</b><small>${g.cs.map(c=>`${esc(c.c)}: ${c.bp?`${esc(c.bp)} ${c.b}%`:'no popular perk'}${c.b<c.m?` (top pick ${esc(c.mp)} ${c.m}%)`:' ✓'}`).join(' · ')}</small></div></div>`}
/* ---- items used by a loadout, on this site or in the game: id -> loadout name ---- */
function loMap(){const m=new Map();for(const cid in LV.raw?.characterLoadouts?.data||{})(LV.raw.characterLoadouts.data[cid].loadouts||[]).forEach(l=>(l.items||[]).forEach(q=>{if(q.itemInstanceId&&q.itemInstanceId!=='0')m.set(q.itemInstanceId,(DF?.ld?.n?.[l.nameHash]||'Loadout')+' (in game)')}));
  for(const l of GX.lo||[])for(const i of l.items||[])m.set(i,l.n);return m}
/* ---- smart search ---- */
const TYW=[['Linear Fusion Rifle','linear fusions?(?: rifles?)?|linears?|lfrs?'],['Hand Cannon','hand ?cannons?|hcs?'],['Auto Rifle','auto ?rifles?|autos?|ars?'],['Pulse Rifle','pulse ?rifles?|pulses?'],['Scout Rifle','scout ?rifles?|scouts?'],['Sniper Rifle','sniper ?rifles?|snipers?'],['Trace Rifle','trace ?rifles?|traces?'],['Fusion Rifle','fusion ?rifles?|fusions?'],['Submachine Gun','sub ?-?machine ?guns?|smgs?'],['Machine Gun','machine ?guns?|lmgs?|hmgs?'],['Rocket Launcher','rocket ?launchers?|rockets?'],['Grenade Launcher','grenade ?launchers?|gls?'],['Combat Bow','combat ?bows?|bows?'],['Shotgun','shotguns?|shotties'],['Sidearm','side ?arms?'],['Sword','swords?'],['Glaive','glaives?']];
const SRL=(()=>{const l=[],a=(re,lab,fn,k)=>l.push({re:new RegExp('(?:\\b(not|no|non|without)[ -]+)?\\b(?:'+re+')(?=$|[^a-z0-9])','i'),lab,fn,k});
  a('(?:good|god|great)[ -]?rolls?','good rolls',()=>x=>!!(rmatch(x)||smatch(x)),'w');a('grade ([sabcd])|([sabcd])[ -](?:grade|tier|rolls?)',m=>'grade '+(m[2]||m[3]).toUpperCase(),m=>x=>grade(x)?.g===(m[2]||m[3]).toUpperCase(),'w');
  a('(?:over|above|at least) (\\d{2,4})',m=>'power '+m[2]+' or more',m=>x=>x.pl>=+m[2]);a('(?:under|below) (\\d{2,4})',m=>'power under '+m[2],m=>x=>x.pl<+m[2]);
  a('unlocked','unlocked',()=>x=>!x.lk);a('locked','locked',()=>x=>x.lk);a('crafted|shaped','crafted',()=>x=>x.cr,'w');a('master ?worked|masterworks?|mw','masterworked',()=>x=>x.mw);
  a('exotics?','exotic',()=>x=>x.x);a('legendary|legendaries','legendary',()=>x=>!x.x);a('dupes?|duplicates?','duplicates',()=>x=>drawVault.nc?.[x.n]>1);a('junk','junk',()=>x=>tagOf(x)==='junk');a('fav(?:ou?rite)?s?','favourite',()=>x=>tagOf(x)==='fav');a('untagged','untagged',()=>x=>!tagOf(x));
  a('(?:in|from) (?:a |my )?loadouts?','in a loadout',()=>x=>drawVault.lo?.has(x.id));a('equipped','equipped',()=>x=>x.eq);a('(?:in|from) (?:the |my )?vault','in the vault',()=>x=>x.loc==='v');
  a('(?:on|from) (?:the |my )?(titan|hunter|warlock)',m=>'on '+m[2][0].toUpperCase()+m[2].slice(1).toLowerCase(),m=>x=>locN(x.loc).toLowerCase()===m[2].toLowerCase());
  ['Titan','Hunter','Warlock'].forEach((n,i)=>a(n+'s?',n,()=>x=>x.cl===i,'a'));
  for(const e of Object.keys(EL))a(e,e,()=>x=>DMG[x.e]===e,'w');for(const k in AMMO)a(AMMO[k]+'(?: ammo)?',AMMO[k]+' ammo',()=>x=>amOf(x)==k,'w');
  for(const[t,r]of TYW)a(r,t,()=>x=>x.t===t,'w');return l})();
const SSTOP=new Set('with,and,the,a,an,my,that,has,have,is,are,gun,guns,weapon,weapons,armor,armour,in,on,of,for,roll,rolls,perk,perks,all,show,me,or'.split(','));
function sParse(q,isW){const key=q+(isW?'w':'a');if(sParse.k===key)return sParse.v;let s=' '+q+' ';const f=[];
  for(const r of SRL){if(r.k&&r.k!==(isW?'w':'a'))continue;const m=s.match(r.re);if(!m)continue;const t=r.fn(m),neg=!!m[1];f.push({l:(neg?'not ':'')+(typeof r.lab==='function'?r.lab(m):r.lab),t:neg?x=>!t(x):t});s=s.slice(0,m.index)+' '+s.slice(m.index+m[0].length)}
  if(f.length){let neg=false;for(const w of s.split(/[\s,]+/)){if(!w)continue;if(/^(not|no|without)$/.test(w)){neg=true;continue}if(SSTOP.has(w))continue;const n=neg;neg=false;f.push({l:(n?'not ':'')+'“'+w+'”',t:x=>(' '+x.q).includes(' '+w)!==n})}}
  sParse.k=key;return sParse.v=f}
function sOk(x,q,f){if(!f.length)return x.q.includes(q);if(f.every(k=>k.t(x)))return true;const i=(' '+x.n.toLowerCase()).indexOf(' '+q);if(i>=0)return true;return /\s/.test(q)&&!!x.pk&&[...x.pk].some(k=>k.toLowerCase()===q)}
/* ---- best weapons you own, per slot ---- */
let BW={m:'pve',c:''};
function bwScore(x,m){if(x._bw!==RR){x._bw=RR;x._bs={}}if(m in x._bs)return x._bs[m];const rs=RR?.[x.h]||RR?.[(byHash[x.h]||W.find(w=>w.n===x.n))?.h];let b=null,rk=0;
  if(rs&&x.pk)for(const r of rs){if(r[0]!==m)continue;rk++;const tr=[],ot=[];for(const p of r[1])if(p&&!/origin/i.test(P[p]?.[2]||''))(/trait/i.test(P[p]?.[2]||'')?tr:ot).push(P[p]?.[0]);if(tr.length<2)continue;
    const miss=tr.filter(n=>!x.pk.has(n)),o=ot.length?ot.filter(n=>x.pk.has(n)).length/ot.length:.5,v=(.8*(1-miss.length/tr.length)+.2*o)*(1-.05*(rk-1));if(!b||v>b.v)b={v,rk,miss,n:r[2]||0}}
  return x._bs[m]=b}
function bestHtml(){if(!RR)return '<div class="empty">Loading the community rolls…</div>';const c=chr(BW.c)||LV.chars[0];if(!c)return '<div class="empty">No characters found.</div>';BW.c=c.id;const top=[];
  const secs=WB.map(b=>{const seen=new Set(),l=LV.items.filter(x=>x.b===b&&tagOf(x)!=='junk').map(x=>({x,s:bwScore(x,BW.m)})).filter(o=>o.s&&o.s.miss.length<2).sort((p,q)=>q.s.v-p.s.v||q.s.n-p.s.n||q.x.pl-p.x.pl).filter(o=>!seen.has(o.x.n)&&seen.add(o.x.n)).slice(0,5);if(l[0])top.push(l[0].x.id);
    return `<div class="vs"><h3>${SLOT[b]}</h3>${l.map(({x,s})=>`<button class="bwr" data-ifo="${x.id}">${x.ic?`<img src="${BN+x.ic}" alt="" loading="lazy">`:''}<span><b>${esc(x.n)}</b><small>${esc(x.t)} · ${x.eq?'equipped on ':''}${esc(locN(x.loc))}</small><small class="${s.miss.length?'nr':'ok'}">${s.miss.length?'Needs '+esc(s.miss[0])+' for':'★ Matches'} ${BW.m==='pve'?'PvE':'PvP'} roll #${s.rk}</small></span>${grI(x)}</button>`).join('')||'<p class="note">Nothing you own here is close to a popular roll yet.</p>'}</div>`}).join('');
  return `<div class="seg full" id="bwm">${[['pve','PvE'],['pvp','PvP']].map(([k,l])=>`<button class="chip" data-bwm="${k}" aria-pressed="${BW.m===k}">${l}</button>`).join('')}</div>
  ${top.length?`<div class="lob bwe">${LV.chars.map(k=>`<button class="ghost" data-bwe="${k.id}" data-ids="${top.join(',')}"${LV.op?' disabled':''}>${LV.op==='b'?'Equipping…':`Equip top ${top.length} on ${esc(k.c)}`}</button>`).join('')}</div>`:''}${secs}
  <p class="note">Ranked by how close your copy is to the community's most recommended rolls. Exotics and junk-tagged weapons are left out.</p>`}
/* ---- armor sets ---- */
let ST={c:''};
function setsHtml(){if(!EX){loadEx().then(()=>drawVault()).catch(e=>toast(e.message));return '<div class="empty">Loading armor sets…</div>'}const c=chr(ST.c)||LV.chars[0];if(!c)return '<div class="empty">No characters found.</div>';
  if(!EX.sx){EX.sx={};EX.sets.forEach((s,i)=>s[1].forEach(q=>EX.sx[q]=i))}const by={};
  for(const x of LV.items){const i=EX.sx[x.h];if(i==null||x.cl!==c.cls||!AB2.includes(x.b))continue;const o=by[i]=by[i]||{};if(!o[x.b]||tot(x)>tot(o[x.b]))o[x.b]=x}
  const l=Object.entries(by).sort((a,b)=>Object.keys(b[1]).length-Object.keys(a[1]).length||EX.sets[a[0]][0].localeCompare(EX.sets[b[0]][0])),SN=['Helmet','Arms','Chest','Legs','Class item'];
  return `<div class="seg full" id="stc">${LV.chars.map(x=>`<button class="chip" data-stc="${x.id}" aria-pressed="${x.id===c.id}">${esc(x.c)}</button>`).join('')}</div>
  ${l.map(([i,o])=>{const s=EX.sets[i],n=Object.keys(o).length,miss=AB2.map((b,k)=>o[b]?'':SN[k]).filter(Boolean);return `<div class="bset ast"><div class="bsh"><b>${esc(s[0])}</b><span class="${n===5?'ok':''}">${n===5?'✓ Complete':n+' / 5'}</span></div><div class="asp">${AB2.map((b,k)=>o[b]?`<button data-ifo="${o[b].id}" title="${esc(o[b].n)}" class="${o[b].mw?'mw':''}">${o[b].ic?`<img src="${BN+o[b].ic}" alt="${esc(o[b].n)}" loading="lazy">`:''}</button>`:`<span class="no" title="Missing">${SN[k]}</span>`).join('')}</div>${miss.length?`<small class="nr">Missing: ${miss.join(', ')}</small>`:''}${s[2].map(p=>`<p class="${n>=p[0]?'on':''}"><b>${p[0]} pieces: ${esc(p[1])}</b> ${esc(p[2])}</p>`).join('')}</div>`}).join('')||`<div class="empty">No armor set pieces for your ${esc(c.c)} yet.</div>`}
  <p class="note">Shows your copy with the most stats for each slot. Gold bonuses are ones you have enough pieces for. Older armor doesn't belong to a set.</p>`}
/* ---- live mode: a small check every minute, a full reload only when something changed ---- */
var LIVE=false,lvB=0,lvAt=0;try{LIVE=localStorage.getItem('ga-live')==='1'}catch(e){}
function lvSig(R){const o=[],a=(k,l)=>{for(const i of l||[])if(i.itemInstanceId)o.push(k+i.itemInstanceId+':'+(i.state||0)+(i.bucketHash===215593132?'p':''))};a('v',R.profileInventory?.data?.items);for(const c in R.characterInventories?.data||{})a(c+'i',R.characterInventories.data[c].items);for(const c in R.characterEquipment?.data||{})a(c+'e',R.characterEquipment.data[c].items);return o.sort().join()}
const lvIdle=()=>!document.hidden&&!LV.op&&!LV.busy&&!$('picker').classList.contains('on')&&!/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName||'')&&vF.tap!=='sel';
async function liveTick(){if(!LIVE||lvB||!signed()||!LV.mid||!LV.raw||!lvIdle()||Date.now()-lvAt<45e3)return;lvB=1;lvAt=Date.now();
  try{const r=await bapi(`/Destiny2/${LV.mt}/Profile/${LV.mid}/?components=102,201,205`);if(lvSig(r)!==lvSig(LV.raw)&&LIVE&&lvIdle()){await loadLive(true,1);const n=LV.nw||[];LV.nw=[];
    if(n.length){const good=n.filter(x=>rmatch(x)||smatch(x)),x=good[0]||n[0],g=grade(x);toastAct(good.length?`★ Great roll: ${x.n}`:n.length>1?`${n.length} new weapons`:`New: ${x.n}${g?', grade '+g.g:''}`,'See',()=>{const y=LV.items.find(k=>k.id===x.id);if(y)openOwn(y);else{gT='pm';location.hash='#guardian';drawGdn()}})}}}catch(e){}lvB=0}
setInterval(liveTick,60e3);document.addEventListener('visibilitychange',()=>{if(!document.hidden)liveTick()});
/* ---- loadouts ---- */
function iglHtml(c){const ls=(LV.raw?.characterLoadouts?.data?.[c.id]?.loadouts||[]).map((l,i)=>({l,i,its:(l.items||[]).filter(q=>q.itemInstanceId&&q.itemInstanceId!=='0').map(q=>LV.items.find(y=>y.id===q.itemInstanceId)||null)})).filter(o=>o.its.length);
  if(!ls.length)return '';const D=DF?.ld||{};
  return `<div class="igl"><h4 class="hh">Saved in Destiny</h4>${ls.map(({l,i,its})=>{const ic=D.i?.[l.iconHash],co=D.c?.[l.colorHash],g=its.filter(y=>y&&(WB.includes(y.b)||AB2.includes(y.b))),miss=its.filter(y=>!y).length;
    return `<div class="iglr"><span class="igi" style="${co?`background-image:url(${BN+co})`:''}">${ic?`<img src="${BN+ic}" alt="" loading="lazy">`:''}</span><div><b>${esc(D.n?.[l.nameHash]||'Loadout')} <small>slot ${i+1}${miss?` · ${miss} missing`:''}</small></b><div class="loi">${g.map(y=>`<span class="${y.x?'x':''}" title="${esc(y.n)}">${y.ic?`<img src="${BN+y.ic}" alt="" loading="lazy">`:''}</span>`).join('')}</div></div><button class="ghost" data-igl="${i}" data-igc="${c.id}"${LV.op?' disabled':''}>${LV.op==='ig'+c.id+i?'Equipping…':'Equip'}</button></div>`}).join('')}</div>${GX.lo.some(l=>l.c===c.cls)?'<h4 class="hh">Saved on this site</h4>':''}`}
async function iglEquip(cid,i){if(LV.op)return;const c=chr(cid);LV.op='ig'+cid+i;drawVault();
  try{await bapi('/Destiny2/Actions/Loadouts/EquipLoadout/',{loadoutIndex:i,characterId:cid,membershipType:LV.mt});toast('Loadout equipped on '+c.c)}catch(e){toast(e.message)}
  LV.op=null;await loadLive(true)}
/* random weapons for a challenge run */
let RND={c:'',ids:[]};
function rndRoll(cid){const pick=a=>a[Math.random()*a.length|0],per=WB.map(b=>LV.items.filter(x=>x.b===b&&tagOf(x)!=='junk'));if(per.some(a=>!a.length))return toast('You need a weapon for every slot');
  const s=per.map(a=>pick(a));const ex=s.map((x,i)=>x.x?i:-1).filter(i=>i>=0),keep=ex.length?pick(ex):-1;
  for(const i of ex)if(i!==keep){const l=per[i].filter(x=>!x.x);if(!l.length)return rndRoll.n>20?toast('Try again'):(rndRoll.n=(rndRoll.n||0)+1,rndRoll(cid));s[i]=pick(l)}
  rndRoll.n=0;RND={c:cid,ids:s.map(x=>x.id)};drawVault()}
function rndHtml(){const its=RND.ids.map(id=>LV.items.find(y=>y.id===id)).filter(Boolean),c=chr(RND.c)||LV.chars[0];if(!c)return '';
  return `<div class="lchar rnd"><div class="lch"><b>Random weapons</b><button class="ghost" data-rnd="${c.id}">${its.length?'Roll again':'Roll'}</button></div>
  ${its.length?`<div class="rndw">${its.map(x=>`<span class="${x.x?'x':''}">${x.ic?`<img src="${BN+x.ic}" alt="">`:''}<b>${esc(x.n)}</b><small>${esc(x.t)}</small></span>`).join('')}</div><div class="lob">${LV.chars.map(k=>`<button class="ghost" data-rnde="${k.id}"${LV.op?' disabled':''}>${LV.op==='b'?'Equipping…':'Equip on '+esc(k.c)}</button>`).join('')}</div>`:'<p class="note">Picks three random weapons you own (never junk-tagged ones, and at most one exotic). Nothing is equipped until you say so.</p>'}</div>`}
function loHtml(){
  if(!LV.chars.length)return '<div class="empty">No characters found.</div>';
  return LV.chars.map(c=>{const los=GX.lo.filter(l=>l.c===c.cls);
    return `<div class="lchar"><div class="lch"><b>${esc(c.c)}</b><span>✦${c.pl}</span><button class="ghost" data-losave="${c.id}">Save current gear</button></div>
    ${iglHtml(c)}
    ${los.map(l=>{const its=l.items.map(id=>LV.items.find(y=>y.id===id));const miss=its.filter(y=>!y).length;
      return `<div class="lo"><div class="loh"><b>${esc(l.n)}</b><small>${its.length-miss} item${its.length-miss===1?'':'s'}${miss?` · ${miss} missing`:''}</small></div><div class="loi">${its.map(y=>y?`<span class="${y.x?'x':''}${y.mw?' mw':''}" title="${esc(y.n)}">${y.ic?`<img src="${BN+y.ic}" alt="" loading="lazy">`:''}</span>`:'<span class="gone"></span>').join('')}</div>
      <div class="lob"><button class="go" data-loeq="${l.id}"${LV.op?' disabled':''}>${LV.op===l.id?'Equipping…':'Equip on '+esc(c.c)}</button><button class="ghost" data-lodel="${l.id}">Delete</button></div></div>`}).join('')||'<p class="note">No loadouts yet. Put on the gear you want in game, refresh, then tap Save current gear.</p>'}</div>`}).join('')}
function loSave(cid){const c=chr(cid);if(!c)return;const its=LV.items.filter(x=>x.loc===cid&&x.eq&&(WB.includes(x.b)||AB2.includes(x.b)));
  if(!its.length)return toast('Nothing equipped on '+c.c);
  const n=(prompt('Name this loadout',`${c.c} loadout ${GX.lo.filter(l=>l.c===c.cls).length+1}`)||'').trim().slice(0,40);if(!n)return;
  const now=Date.now();GX.lo.push({id:'L'+now.toString(36)+Math.random().toString(36).slice(2,6),n,c:c.cls,items:its.map(x=>x.id),t:now,t0:now});gxSet();toast('Loadout saved');drawVault()}
async function loEquip(id){
  const l=GX.lo.find(x=>x.id===id);if(!l||LV.op)return;const c=LV.chars.find(x=>x.cls===l.c);if(!c)return;
  const its=l.items.map(i=>LV.items.find(y=>y.id===i)).filter(Boolean);if(!its.length)return toast('None of these items were found');
  LV.op=id;drawVault();let bad=0;
  try{
    for(const x of its){if(x.loc===c.id)continue;try{await move(x,c.id)}catch(e){bad++;toast(x.n+': '+e.message)}}
    const ids=its.filter(x=>x.loc===c.id).map(x=>x.id);
    const r=await bapi('/Destiny2/Actions/Items/EquipItems/',{itemIds:ids,characterId:c.id,membershipType:LV.mt});
    const fail=(r?.equipResults||[]).filter(q=>q.equipStatus!==1).length;bad+=fail;
    toast(bad?`Equipped, but ${bad} item${bad>1?'s':''} didn't work`:`Loadout equipped on ${c.c}`);
  }catch(e){toast(e.message)}
  LV.op=null;await loadLive(true);
}
$('vlt').addEventListener('input',e=>{if(e.target.id==='vq'){vF.q=e.target.value;clearTimeout(drawVault.qt);drawVault.qt=setTimeout(()=>{drawVault.fq=1;drawVault()},180);clearTimeout(drawVault.ht);drawVault.ht=setTimeout(()=>qhAdd('ga-vq',vF.q,1),1500)}});

/* ---- load ---- */
async function load(){
  try{
    const res=await fetch('weapons.json',{cache:'no-cache'});const rd=res.body.getReader();const parts=[];let got=0;
    for(;;){const {done,value}=await rd.read();if(done)break;parts.push(value);got+=value.length;$('load').textContent=`Loading weapons… ${(got/1024|0)} KB`}
    const d=JSON.parse(new TextDecoder().decode(await new Blob(parts).arrayBuffer()));
    P=d.p;W=d.w;SN=d.sn;PC=d.pc;WMS=d.wm||[];BLD=d.b||0;
    W.forEach(w=>{byHash[w.h]=w;w.q=(w.n+' '+w.t+' '+w.f+' '+(w.o||'')+' '+w.p.flat().map(p=>(P[p]||[])[0]).join(' ')).toLowerCase()});
    for(const [o,n] of Object.entries(d.al||{}))if(byHash[n]&&!byHash[o])byHash[o]=byHash[n];
    [...new Set(W.map(w=>w.t))].sort().forEach(t=>{const o=document.createElement('option');o.value=o.textContent=t;$('type').append(o)});
    $('load').remove();
    if(hold.st){Object.assign(st,hold.st);$('q').value=st.q;$('type').value=st.type;$('sort').value=st.sort}ddSync();
    chips();drawList();drawSaved();drawLoot();drawNews();if(ROT)drawRot();if(PRO)drawProf();
    if(hold.cur)open(hold.cur);
  }catch(e){$('load').textContent='Could not load the weapon list. Reload the page to try again.'}
}
const start=async d=>{hold=d||{};load();initDb();loadRot();loadProf();await finishAuth();route();if(signed()){loadLive();syncRolls()}};
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
}
