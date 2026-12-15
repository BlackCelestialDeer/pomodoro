/* ===== timer ===== */
function arm(){clearTimeout(to);to=setTimeout(check,Math.max(0,endAt-Date.now())+30)}
function check(){if(running&&left()<=0)complete(true)}
function start(){audio();if(remain<=0)remain=dur(mode);endAt=Date.now()+remain;running=true;arm();after()}
function pause(){remain=left();running=false;clearTimeout(to);after()}
const toggle=()=>running?pause():start();
function reset(){running=false;clearTimeout(to);remain=dur(mode);after()}
function setMode(m){if(m===mode&&!running&&remain===dur(m))return;mode=m;running=false;clearTimeout(to);remain=dur(m);if(m==='focus'&&done>=S.every)done=0;if(m!=='focus')tip=TIPS[m][Math.random()*TIPS[m].length|0];after()}
function after(){man=null;paint();sync();save()}
function complete(snd,skip){let next,auto;const from=mode;
  if(mode==='focus'){if(!skip){roll();today.n++;today.m+=S.focus}done=Math.min(done+1,S.every);next=done>=S.every?'long':'short';auto=S.autoBreak}
  else{if(mode==='long')done=0;next='focus';auto=S.autoFocus}
  mode=next;remain=dur(mode);running=false;clearTimeout(to);if(next!=='focus')tip=TIPS[next][Math.random()*TIPS[next].length|0];
  if(snd){chime(next==='long'?'long':next==='short'?'break':'focus');notif(next==='focus'?'Back to focus':LBL[next],next==='focus'?'Break is over':tip)}
  announce(!skip&&from==='focus'&&next==='long');if(auto)start();else after()}

/* ===== island ===== */
const isl=$('#island');let ist='compact',hov=false,closeT=0,lastMove=Date.now(),lastTxt='',lastMode='';
function setIsland(s){if(s==='open')isl.style.setProperty('--oh',$('#full').scrollHeight+'px');if(ist===s)return;ist=s;isl.dataset.s=s;document.body.dataset.is=s;if(s==='open')requestAnimationFrame(pills)}
let opened=false;
function evalIsland(){if(!$('#sheet').hidden)return;if(opened)return setIsland('open');setIsland(running&&!hov?'mini':'compact')}
const hot=$('#hot');
for(const el of[isl,hot]){el.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){clearTimeout(closeT);hov=true;evalIsland()}});
  el.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){clearTimeout(closeT);closeT=setTimeout(()=>{if(isl.matches(':hover')||hot.matches(':hover'))return;hov=false;opened=false;evalIsland()},opened?700:350)}})}
hot.addEventListener('click',()=>{opened=true;evalIsland()});
isl.addEventListener('pointermove',e=>{const r=isl.getBoundingClientRect();isl.style.setProperty('--mx',(e.clientX-r.left)+'px');isl.style.setProperty('--my',(e.clientY-r.top)+'px')});
isl.addEventListener('click',e=>{if(ist!=='open'&&!e.target.closest('button')){opened=true;evalIsland()}});
function pill(sel){const b=$(sel+' [aria-pressed=true]'),p=$(sel+' .pill');if(b&&b.offsetWidth){p.style.left=b.offsetLeft+'px';p.style.width=b.offsetWidth+'px'}}
const pills=()=>{pill('#tabs');pill('#themes');pill('#look')};
function setDigits(txt){const el=$('#dig');if(el.children.length!==txt.length){el.innerHTML=[...txt].map(c=>`<span class="d${c===':'?' c':''}"><i>${c}</i></span>`).join('');return}
  [...txt].forEach((c,i)=>{const sp=el.children[i],o=sp.lastElementChild;if(o.textContent===c)return;if(rm){o.textContent=c;return}o.className='out';const n=document.createElement('i');n.className='in';n.textContent=c;sp.appendChild(n);setTimeout(()=>o.remove(),420)})}
function announce(celebrate){isl.classList.remove('pop');void isl.offsetWidth;isl.classList.add('pop');setTimeout(()=>isl.classList.remove('pop'),950);
  if(celebrate&&!rm){isl.classList.add('shim');setTimeout(()=>isl.classList.remove('shim'),3200);const fx=$('#fx'),C=['#ffd98a','#c9b4ff','#ffffff','#ffb8c8'];
    fx.innerHTML=Array.from({length:30},(_,i)=>{const a=Math.random()*Math.PI,d=60+Math.random()*170;return`<span style="--s:${2+Math.random()*4}px;--c:${C[i%4]};--dx:${Math.cos(a)*d*1.6}px;--dy:${Math.sin(a)*d}px;--d:${Math.random()*.4}s"></span>`}).join('');setTimeout(()=>fx.innerHTML='',3200)}}

/* ===== paint ===== */
const ICON={next:'<svg viewBox="0 0 24 24"><path d="M6 6l8 6-8 6z"/><path d="M18 6v12"/></svg>',vol:'<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>',mute:'<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9.5l5 5M22 9.5l-5 5"/></svg>',chev:'<svg class="chev" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',back:'<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>'};
function paintStat(){const own=today.d===dkey(),n=own?today.n:0,m=own?today.m:0,w=wxLine();$('#stat').textContent=(w?w+'  ·  ':'')+(n?`Today: ${n} session${n>1?'s':''}, ${fm(m)}`:'No sessions yet today')}
function paint(){
  const b=document.body;b.classList.toggle('light',!effDark());b.style.setProperty('--ac',AC[mode]);b.classList.toggle('break',mode!=='focus');b.classList.toggle('long',mode==='long');isl.classList.toggle('running',running);
  $$('#tabs button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.m===mode));$$('#themes button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.t===theme));$$('#look button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.l===S.look));pills();
  if(lastMode!==mode){const c=$('#clab');c.textContent=LBL[mode];c.classList.remove('swap');void c.offsetWidth;c.classList.add('swap');lastMode=mode}
  const dots=$('#dots');if(dots.children.length!==S.every)dots.innerHTML='<i></i>'.repeat(S.every);[...dots.children].forEach((d,i)=>{d.className=(i<done?'on':'')+(mode==='focus'&&i===done&&running?' cur':'')});
  paintStat();
  $('#brk').classList.toggle('on',mode!=='focus');if(mode!=='focus'){const nm=S.dogName||'Your dog',walk=mode==='long'&&theme==='room';let hd=mode==='long'?(walk?'Time for a walk':done>=S.every?`Long break. ${S.every} sessions done, nice work`:'Long break'):(hasV()&&theme==='room'?'Music paused':'Short break');if(D.pets>=3)hd=`${nm} loves the attention`;$('#brkH').textContent=hd;$('#brkB').textContent=walk?`${nm} wants to go out`:tip||TIPS[mode][0]}
  paintVid();lastTxt='';ui();if(ist==='open')setIsland('open')}
function paintVid(){const tv=$('#tv');tv.classList.toggle('on',vidOn());tv.classList.toggle('paused',vidOn()&&yState!==1);tv.classList.toggle('cued',!shown);tv.classList.toggle('playing',yState===1);$('#vmute').innerHTML=S.muted?ICON.mute:ICON.vol;$('#vmute').setAttribute('aria-label',S.muted?'Unmute':'Mute');
  const np=$('#np'),hv=hasV(),pl=hv&&yState===1&&shown;np.classList.toggle('playing',pl);
  const key=hv?'v'+curId+vTitle+pl+S.muted+mode+theme+running+lopen:'e'+theme;if(np.dataset.k===key)return;np.dataset.k=key;
  np.classList.toggle('lopen',lopen&&hv);np.innerHTML=hv?`<span class="eq"><i></i><i></i><i></i><i></i></span><span class="t" role="button" tabindex="0" aria-label="Choose a video"></span><svg class="chev2" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg><button class="ib" id="mute" aria-label="${S.muted?'Unmute':'Mute'}">${S.muted?ICON.mute:ICON.vol}</button><button class="ib" id="nextv" aria-label="Next video">${ICON.next}</button>`
    :`<span class="t">Drawn screen<small>Add YouTube links to play videos here</small></span><button class="add" id="addv">Add videos</button>`;
  if(lopen)renderList();
  if(hv){const t=np.querySelector('.t');const cid=curId||pick();t.textContent=vTitle||titles[cid]||'Video '+(ids(theme).indexOf(cid)+1);const sm=document.createElement('small');sm.textContent=pl?'Playing on the '+(theme==='room'?'TV':'monitor'):mode!=='focus'?(theme==='code'?'Paused, game time':'Paused for your break'):running?'Loading':'Starts with your next focus session';t.appendChild(sm)}}
function renderList(){const vl=$('#vl');if(!lopen||!hasV()){if(!vl.hidden){vl.hidden=true;if(ist==='open')setIsland('open')}return}
  const all=ids(theme),pl=yState===1&&shown,cid=curId||pick();vl.innerHTML=all.map((id,i)=>`<button class="vi${pl&&id===cid?' playing':''}" data-id="${id}" aria-current="${id===cid}"><img alt="" loading="lazy" onerror="this.style.visibility='hidden'" src="https://i.ytimg.com/vi/${id}/mqdefault.jpg"><span>${esc(titles[id]||'Video '+(i+1))}</span><i class="eq"><i></i><i></i><i></i><i></i></i></button>`).join('');
  vl.hidden=false;all.forEach(fetchTitle);if(ist==='open')setIsland('open')}
function ui(){const ms=left(),sec=Math.ceil(ms/1000),txt=fmt(sec);if(txt!==lastTxt){$('#ctime').textContent=txt;setDigits(txt);lastTxt=txt;document.title=running?txt+' · '+LBL[mode]:'Lofi pomodoro'}
  $('#fill').style.width=Math.min(100,Math.max(0,100*(1-ms/dur(mode))))+'%';isl.classList.toggle('last',running&&sec<=60)}

/* ===== settings ===== */
const sh=$('#sheet');let curPage='root';
const STEPS=[['focus','Focus','min',1,120],['short','Short break','min',1,30],['long','Long break','min',1,60],['every','Long break every','sessions',2,8]];
const MINUS='<svg viewBox="0 0 24 24"><path d="M6 12h12"/></svg>',PLUS='<svg viewBox="0 0 24 24"><path d="M6 12h12M12 6v12"/></svg>';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cnt=t=>{const n=ids(t).length;return n?n+' video'+(n>1?'s':''):'Drawn screen'};
const tog=(k,l)=>`<label class="row"><span>${l}</span><input type="checkbox" class="sw" data-tg="${k}"${S[k]?' checked':''}></label>`;
const chips=(name,opts,val)=>`<div class="chips">${opts.map(([v,l])=>`<button class="chip" data-c="${name}" data-v="${v}" aria-pressed="${v===val}">${l}</button>`).join('')}</div>`;
const cap=s=>s[0].toUpperCase()+s.slice(1);
const PAGES={
  root:{t:'Settings',h:()=>`<div class="grp">${[['timer','Timer',`${S.focus} / ${S.short} / ${S.long} min`],['behaviour','Behaviour',S.autoBreak?'Auto breaks':'Manual'],['sound','Sound',S.sound?'Chime on':'Chime off']].map(nav).join('')}</div>
    <div class="grp">${[['dog','Dog',S.dogName||'No name yet'],['weather','Weather',city?city.name:'Not set'],['scene','Scene',sov==='auto'&&tov==='auto'?'Automatic':'Preview'],['videos','Videos',`${ids('room').length+ids('code').length} links`]].map(nav).join('')}</div>`},
  timer:{t:'Timer',h:()=>`<div class="grp">${STEPS.map(([k,l,u])=>`<div class="row"><span>${l}</span><div class="step"><button data-k="${k}" data-d="-1" aria-label="Decrease ${l}">${MINUS}</button><output id="o-${k}">${S[k]} <small>${u}</small></output><button data-k="${k}" data-d="1" aria-label="Increase ${l}">${PLUS}</button></div></div>`).join('')}</div>
    <div class="grp"><div class="row"><span>Today's count</span><button class="tbtn" data-a="today">Reset</button></div><div class="row"><span>All timer settings</span><button class="tbtn" data-a="def">Restore defaults</button></div></div>`},
  behaviour:{t:'Behaviour',h:()=>`<div class="grp">${tog('autoBreak','Start breaks automatically')}${tog('autoFocus','Start next focus automatically')}${tog('notify','Desktop notification')}</div><p class="note">Notifications only show while this tab is in the background.</p>`},
  sound:{t:'Sound',h:()=>`<div class="grp">${tog('sound','Chime when a session ends')}<div class="row"><span>Chime volume</span><input type="range" data-r="vol" min="0" max="1" step=".05" value="${S.vol}" aria-label="Chime volume"></div><div class="row"><span>Test</span><button class="tbtn" data-a="test">Play chime</button></div></div>
    <div class="grp"><div class="row"><span>Video volume</span><input type="range" data-r="mv" min="0" max="1" step=".05" value="${S.mv}" aria-label="Video volume"></div></div>`},
  weather:{t:'Weather',h:()=>`<div class="grp"><form class="srch" id="wsf"><input id="wq" placeholder="Search for a city" autocomplete="off" aria-label="City"><button class="pbtn">Search</button></form><div id="wres"></div></div>
    ${city?`<div class="grp"><div class="row"><span>${esc(city.name)}<small style="display:block;color:rgba(255,255,255,.5);font-size:12px">${esc(city.region)}</small></span><span class="v">${wxd?esc(wxd.temp+'°, '+WMO(wxd.code)[4].toLowerCase()):wxErr?'Unavailable':'Loading'}</span></div><div class="row"><span>Location</span><button class="tbtn" data-a="nocity">Remove</button></div></div>`:''}
    <div class="lbl">Show in the window</div><div class="grp">${chips('wov',[['live','Live'],['clear','Clear'],['clouds','Clouds'],['rain','Rain'],['snow','Snow'],['fog','Fog']],wov)}</div>
    <p class="note">Live weather from Open-Meteo, refreshed every 30 minutes. Sunrise and sunset for this city set the time of day.</p>`},
  dog:{t:'Dog',h:()=>`<div class="grp"><div class="row"><span>Name</span><input class="nm" data-n="1" maxlength="20" placeholder="Labradoodle" value="${esc(S.dogName)}" aria-label="Dog name"></div>${tog('peek','Peek over the coding desk in breaks')}</div><p class="note">Click or tap the dog to pet it. The name shows up in your break cards.</p>`},
  scene:{t:'Scene',h:()=>`<div class="lbl">Room light</div><div class="grp">${chips('rl',[['system','Follow system'],['light','Light'],['dark','Dark']],S.roomLight)}</div><div class="lbl">Season</div><div class="grp">${chips('sov',[['auto','Auto'],['winter','Winter'],['spring','Spring'],['summer','Summer'],['autumn','Autumn']],sov)}</div>
    <div class="lbl">Time of day</div><div class="grp">${chips('tov',[['auto','Auto'],['morning','Morning'],['day','Day'],['evening','Evening'],['night','Night']],tov)}</div><p class="note">Auto follows the date and your clock. The other options are previews.</p>`},
  videos:{t:'Videos',h:()=>`<div class="grp">${Object.entries(TH).map(([k,n])=>`<div class="vrow"><div class="vh">${n}<small id="c-${k}">${cnt(k)}</small></div><textarea data-vl="${k}" rows="3" spellcheck="false" placeholder="Paste YouTube links, one per line" aria-label="YouTube links for ${n}"></textarea></div>`).join('')}</div>
    <p class="note">A random video from the list plays during focus. Leave a list empty to keep the drawn screen.</p>`}};
function nav([p,l,v]){return`<button class="row" data-p="${p}"><span>${l}</span><span class="v">${esc(v)}</span>${ICON.chev}</button>`}
function renderPage(p,dir){const h1=sh.offsetHeight;curPage=p;const pg=PAGES[p];
  sh.innerHTML=`<div class="ph">${p==='root'?`<h2>${pg.t}</h2>`:`<button class="back" data-p="root" aria-label="Back to settings">${ICON.back}Settings</button><h2>${pg.t}</h2>`}<button class="done" data-a="close">Done</button></div><div class="pg${dir>0?' inR':dir<0?' inL':''}">${pg.h()}</div>`;
  sh.querySelectorAll('textarea[data-vl]').forEach(t=>t.value=links[t.dataset.vl]);
  if(dir&&!rm){const h2=sh.scrollHeight;sh.style.height=h1+'px';void sh.offsetHeight;sh.style.height=Math.min(h2,innerHeight-28)+'px';setTimeout(()=>sh.style.height='',460)}}
function openSheet(p='root'){sh.classList.remove('closing');sh.hidden=false;document.body.classList.add('sheet-open');hov=false;opened=false;renderPage(p,0);if(p==='videos'){const ta=sh.querySelector(`textarea[data-vl="${theme}"]`);ta&&setTimeout(()=>ta.focus(),350)}}
function closeSheet(){if(sh.hidden||sh.classList.contains('closing'))return;sh.classList.add('closing');setTimeout(()=>{sh.hidden=true;sh.classList.remove('closing');document.body.classList.remove('sheet-open');evalIsland();paint()},rm?0:270)}
document.addEventListener('pointerdown',e=>{if(!sh.hidden&&!sh.contains(e.target)){closeSheet();return}if(ist==='open'&&!isl.contains(e.target)){opened=false;hov=false;evalIsland()}});
sh.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.p){renderPage(b.dataset.p,b.dataset.p==='root'?-1:1);return}
  if(b.dataset.k){const[k,,u,lo,hi]=STEPS.find(s=>s[0]===b.dataset.k),d=+b.dataset.d,big=k!=='every'&&(d>0?S[k]>=10:S[k]>10),full=!running&&k===mode&&remain===dur(k);
    S[k]=Math.min(hi,Math.max(lo,S[k]+d*(big?5:1)));if(full)remain=dur(mode);if(k==='every')done=Math.min(done,S.every);
    const o=$('#o-'+k);o.innerHTML=`${S[k]} <small>${u}</small>`;o.classList.remove('bump');void o.offsetWidth;o.classList.add('bump');paint();save();return}
  if(b.dataset.c){const v=b.dataset.v;if(b.dataset.c==='wov')wov=v;else if(b.dataset.c==='sov')sov=v;else if(b.dataset.c==='rl'){S.roomLight=v;paint()}else tov=v;b.parentNode.querySelectorAll('.chip').forEach(c=>c.setAttribute('aria-pressed',c===b));save();return}
  if(b.dataset.city){const r=JSON.parse(b.dataset.city);city=r;wxd=null;wov='live';save();renderPage('weather',0);fetchWx();return}
  const a=b.dataset.a;if(a==='close')closeSheet();else if(a==='test'){audio();chime('focus',true)}else if(a==='today'){today={d:dkey(),n:0,m:0};save();paintStat()}
  else if(a==='def'){for(const k of['focus','short','long','every'])S[k]=DEF[k];if(!running)remain=dur(mode);done=Math.min(done,S.every);paint();save();renderPage('timer',0)}
  else if(a==='nocity'){city=null;wxd=null;save();renderPage('weather',0);paintStat()}});
sh.addEventListener('submit',async e=>{e.preventDefault();const q=$('#wq').value.trim(),res=$('#wres');if(!q)return;res.innerHTML='<div class="msg">Searching</div>';
  try{const r=await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=5&language=en&format=json`);const j=await r.json();const list=(j.results||[]);
    res.innerHTML=list.length?list.map(x=>{const region=[x.admin1,x.country].filter(Boolean).join(', ');return`<button class="res" data-city="${esc(JSON.stringify({name:x.name,region,lat:x.latitude,lon:x.longitude}))}">${esc(x.name)}<small>${esc(region)}</small></button>`}).join(''):'<div class="msg">No places found</div>'}
  catch(x){res.innerHTML='<div class="msg">Search is unavailable right now</div>'}});
sh.addEventListener('change',e=>{const k=e.target.dataset.tg;if(!k)return;S[k]=e.target.checked;
  if(k==='notify'&&S.notify){try{if(!('Notification'in window))throw 0;Notification.requestPermission().then(p=>{if(p!=='granted'){S.notify=false;e.target.checked=false;save()}})}catch(x){S.notify=false;e.target.checked=false}}save()});
let vt=0;
sh.addEventListener('input',e=>{const t=e.target;if(t.dataset.n){S.dogName=t.value.trim().slice(0,20);save();paint();return}if(t.dataset.r){S[t.dataset.r]=+t.value;if(t.dataset.r==='mv')vol();save();return}
  if(t.dataset.vl){const k=t.dataset.vl;links[k]=t.value;$('#c-'+k).textContent=cnt(k);save();clearTimeout(vt);vt=setTimeout(()=>{if(k===theme&&(!curId||!ids(theme).includes(curId)))queue();else if(hasV()&&!player)loadAPI();paintVid()},500)}});

