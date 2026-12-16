import{$,$$,rm,cl,esc}from'./core.js';
import{LBL,AC,S,st,vids,dur,left,fmt,fm,roll,save,dkey,audio,chime}from'./state.js';
import{effDark,fetchWx,wxText,drawRoom,markRoomDirty,startFade}from'./room.js';
import{nudgeVideo,listHTML,renderLists,bindList}from'./video.js';
import{tv,glide,lapGlow}from'./stage.js';
/* ===== timer =====
   Wall-clock based: st.endAt while running, st.remain while paused; left() derives the rest.
   Every change ends in afterChange(), which repaints and saves. */
let completionTimer = 0;
const AWAY_MS = 120000; // a session that ended more than 2 minutes ago ended while you were away

function scheduleCompletion() {
  clearTimeout(completionTimer);
  const wait = Math.max(0, st.endAt - Date.now()) + 30;
  completionTimer = setTimeout(checkTimer, wait);
}

function checkTimer() {
  if (!st.running || left() > 0) return;
  const overdue = Date.now() - st.endAt > AWAY_MS;
  completeSession(overdue ? 'away' : 'end');
}

function startTimer(byHand) {
  audio();
  clearDotsIfNewDay();
  if (st.remain <= 0) st.remain = dur(st.mode);
  st.endAt = Date.now() + st.remain;
  st.running = true;
  scheduleCompletion();
  if (byHand && st.mode === 'focus') nudgeVideo();
  afterChange();
}

function pauseTimer() {
  st.remain = left();
  st.running = false;
  clearTimeout(completionTimer);
  afterChange();
}

function toggleTimer() {
  if (st.running) pauseTimer();
  else startTimer(true);
}

/* The first press puts the session back to full time; a press when it already is also clears the dots. */
function resetTimer() {
  const alreadyFull = !st.running && st.remain === dur(st.mode);
  if (alreadyFull) st.done = 0;
  st.running = false;
  clearTimeout(completionTimer);
  st.remain = dur(st.mode);
  afterChange();
}

/* The dots belong to one day: st.today.d is the day of the last finished focus session. */
function clearDotsIfNewDay() {
  if (st.done > 0 && st.today.d !== dkey()) st.done = 0;
}

function setMode(mode) {
  const untouched = mode === st.mode && !st.running && st.remain === dur(mode);
  if (untouched) return;
  st.mode = mode;
  st.running = false;
  clearTimeout(completionTimer);
  st.remain = dur(mode);
  if (mode === 'focus' && st.done >= S.every) st.done = 0;
  afterChange();
}

function afterChange() {
  paint();
  save();
}

/* how: 'end' (on time), 'away' (overdue: no chime, no auto start) or 'skip'.
   A finished focus session fills a dot and counts in today's stats; a skipped one does neither and goes to a
   short break, unless the dots are already full. A break (finished or skipped) goes to focus. */
function completeSession(how) {
  const from = st.mode;
  let next;
  if (from === 'focus') {
    clearDotsIfNewDay();
    if (how !== 'skip') {
      roll();
      st.today.n++;
      st.today.m += S.focus;
      st.done = Math.min(st.done + 1, S.every);
    }
    next = st.done >= S.every ? 'long' : 'short';
  } else {
    if (from === 'long') st.done = 0;
    next = 'focus';
  }
  st.mode = next;
  st.remain = dur(next);
  st.running = false;
  clearTimeout(completionTimer);

  if (how === 'end') {
    const sound = next === 'long' ? 'long' : next === 'short' ? 'break' : 'focus';
    chime(sound);
  }
  announce(how === 'end' && from === 'focus' && next === 'long');

  const autoStart = next === 'focus' ? S.autoFocus : S.autoBreak;
  if (how !== 'away' && autoStart) startTimer(false);
  else afterChange();
}

/* ===== island: mini bar -> compact on hover of the bar -> open on click ===== */
const isl=$('#island'),hot=$('#hot');let ist='compact',hov=false,opened=false,closeT=0,lastTxt='',lastMode='';
function setIsland(s){if(s==='open')isl.style.setProperty('--oh',$('#full').scrollHeight+'px');if(ist===s)return;ist=s;isl.dataset.s=s;document.body.dataset.is=s;if(s==='open')requestAnimationFrame(pills)}
function evalIsland(){if(!sh.hidden)return;if(opened)return setIsland('open');setIsland(st.running&&!hov?'mini':'compact')}
const closeIsland=()=>{if(!opened&&!hov)return;opened=false;hov=false;evalIsland()};
for(const el of[isl,hot]){el.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){clearTimeout(closeT);hov=true;evalIsland()}});
  el.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&!opened){clearTimeout(closeT);closeT=setTimeout(()=>{if(isl.matches(':hover')||hot.matches(':hover'))return;hov=false;evalIsland()},350)}})}
const openIsland=()=>{opened=true;evalIsland()};
hot.addEventListener('click',openIsland);
isl.addEventListener('click',e=>{if(ist!=='open'&&!e.target.closest('button')){opened=true;evalIsland()}});
isl.addEventListener('pointermove',e=>{const r=isl.getBoundingClientRect();isl.style.setProperty('--mx',(e.clientX-r.left)+'px');isl.style.setProperty('--my',(e.clientY-r.top)+'px')});
function pill(sel){const b=$(sel+' [aria-pressed=true]'),p=$(sel+' .pill');if(b&&p&&b.offsetWidth){p.style.left=b.offsetLeft+'px';p.style.width=b.offsetWidth+'px'}}
const pills=()=>{pill('#tabs');$$('.sheet .seg').forEach(s=>{const b=s.querySelector('[aria-pressed=true]'),p=s.querySelector('.pill');if(b&&p){p.style.left=b.offsetLeft+'px';p.style.width=b.offsetWidth+'px'}})};
function setDigits(txt){const el=$('#dig');if(el.children.length!==txt.length){el.innerHTML=[...txt].map(c=>`<span class="d${c===':'?' c':''}"><i>${c}</i></span>`).join('');return}
  [...txt].forEach((c,i)=>{const sp=el.children[i],o=sp.lastElementChild;if(o.textContent===c)return;if(rm){o.textContent=c;return}o.className='out';const n=document.createElement('i');n.className='in';n.textContent=c;sp.appendChild(n);setTimeout(()=>o.remove(),420)})}
function announce(celebrate){isl.classList.remove('pop');void isl.offsetWidth;isl.classList.add('pop');setTimeout(()=>isl.classList.remove('pop'),950);
  if(celebrate&&!rm){isl.classList.add('shim');setTimeout(()=>isl.classList.remove('shim'),3200)}}

/* ===== paint ===== */
function paintStat(){const own=st.today.d===dkey(),n=own?st.today.n:0,m=own?st.today.m:0,w=st.city?`${st.city.name} ${st.wxd?wxText().toLowerCase():''}`.trim():'';
  $('#stat').textContent=(w?w+'  ·  ':'')+(n?`Today: ${n} session${n>1?'s':''}, ${fm(m)}`:'No sessions yet today')}
function paint(){const b=document.body;b.classList.toggle('light',!effDark());b.style.setProperty('--ac',AC[st.mode]);const brk=st.mode!=='focus';if(brk!==b.classList.contains('break')){startFade();drawRoom(!brk,lapGlow())}b.classList.toggle('break',brk);markRoomDirty();isl.classList.toggle('running',st.running);
  $$('#tabs button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.m===st.mode));pills();
  if(lastMode!==st.mode){const c=$('#clab');c.textContent=LBL[st.mode];if(lastMode){c.classList.remove('swap');void c.offsetWidth;c.classList.add('swap')}lastMode=st.mode}
  const dots=$('#dots');if(dots.children.length!==S.every)dots.innerHTML='<i></i>'.repeat(S.every);[...dots.children].forEach((d,i)=>{d.className=(i<st.done?'on':'')+(st.mode==='focus'&&i===st.done&&st.running?' cur':'')});
  glide(st.mode==='focus'?0:1);paintStat();paintVid();lastTxt='';ui()}
function paintVid(){tv.classList.toggle('empty',!vids.length);renderLists();if(ist==='open')setIsland('open')}
function ui(){const ms=left(),sec=Math.ceil(ms/1000),txt=fmt(sec);if(txt!==lastTxt){$('#ctime').textContent=txt;setDigits(txt);lastTxt=txt;document.title=st.running?txt+' · '+LBL[st.mode]:'Pomodoro'}
  $('#fill').style.width=cl(1-ms/dur(st.mode))*100+'%';isl.classList.toggle('last',st.running&&sec<=60)}

/* ===== settings ===== */
const sh=$('#sheet');let curPage='root';
const STEPS=[['focus','Focus','min',1,120],['short','Short break','min',1,30],['long','Long break','min',1,60],['every','Long break every','sessions',2,8]];
const ICON={chev:'<svg class="chev" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',back:'<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',minus:'<svg viewBox="0 0 24 24"><path d="M6 12h12"/></svg>',plus:'<svg viewBox="0 0 24 24"><path d="M6 12h12M12 6v12"/></svg>'};
const nav=([p,l,v])=>`<button class="row" data-p="${p}"><span>${l}</span><span class="v">${esc(v)}</span>${ICON.chev}</button>`;
const segs=(name,opts,val)=>`<div class="seg"><i class="pill"></i>${opts.map(([v,l])=>`<button data-c="${name}" data-v="${v}" aria-pressed="${v===val}">${l}</button>`).join('')}</div>`;
const LIGHT=[['system','System'],['light','Light'],['dark','Dark']];
const PAGES={
  root:{t:'Settings',h:()=>`<div class="grp">${[['timer','Timer',`${S.focus} / ${S.short} / ${S.long} min`],['videos','Videos',vids.length?vids.length+' in list':'None'],['sound','Sound',S.vol>0?Math.round(S.vol*100)+'%':'Off'],['room','Room',st.city?st.city.name:'Your clock']].map(nav).join('')}</div>`},
  timer:{t:'Timer',h:()=>`<div class="grp">${STEPS.map(([k,l,u])=>`<div class="row"><span>${l}</span><div class="step"><button data-k="${k}" data-d="-1" aria-label="Decrease ${l}">${ICON.minus}</button><output id="o-${k}">${S[k]} <small>${u}</small></output><button data-k="${k}" data-d="1" aria-label="Increase ${l}">${ICON.plus}</button></div></div>`).join('')}</div>
    <div class="grp"><label class="row"><span>Start breaks automatically</span><input type="checkbox" class="sw" data-tg="autoBreak"${S.autoBreak?' checked':''}></label><label class="row"><span>Start focus automatically</span><input type="checkbox" class="sw" data-tg="autoFocus"${S.autoFocus?' checked':''}></label></div>`},
  videos:{t:'Videos',h:()=>`<div class="grp vgrp">${listHTML()}</div><p class="note">Videos and playlists play in list order and keep playing through your breaks. Paste a playlist link (or any link with list= in it) to add the whole playlist.</p>`},
  sound:{t:'Sound',h:()=>`<div class="grp"><div class="row"><span>Chime volume</span><input type="range" data-r="vol" min="0" max="1" step=".05" value="${S.vol}" aria-label="Chime volume"></div></div><p class="note">The chime plays when a session ends. Set it to zero to turn it off.</p>`},
  room:{t:'Room',h:()=>`<div class="lbl">Weather</div><div class="grp"><form class="srch" id="wsf"><input id="wq" placeholder="Search for a city" autocomplete="off" aria-label="City"><button class="pbtn">Search</button></form><div id="wres"></div>
    ${st.city?`<div class="row"><span>${esc(st.city.name)}<small class="sub">${esc(st.city.region)}</small></span><span class="v">${esc(wxText())}</span><button class="tbtn" data-a="nocity">Remove</button></div>`:''}</div>
    <div class="lbl">Appearance</div><div class="grp pad">${segs('rl',LIGHT,S.roomLight)}</div>
    <p class="note">Live weather and sunrise times from Open-Meteo, refreshed every 30 minutes. Without a city the room follows your clock. In dark appearance the room is always evening.</p>`}};
function renderPage(p,dir){const h1=sh.offsetHeight;curPage=p;const pg=PAGES[p];
  sh.innerHTML=`<div class="ph">${p==='root'?'':`<button class="back" data-p="root" aria-label="Back to settings">${ICON.back}Settings</button>`}<h2 tabindex="-1">${pg.t}</h2><button class="done" data-a="close">Done</button></div><div class="pg${dir>0?' inR':dir<0?' inL':''}">${pg.h()}</div>`;
  requestAnimationFrame(pills);
  if(dir&&!rm){const h2=sh.scrollHeight;sh.style.height=h1+'px';void sh.offsetHeight;sh.style.height=Math.min(h2,innerHeight-28)+'px';setTimeout(()=>sh.style.height='',460)}}
let fromIsl=false; // settings was opened from the open island: Done returns there
function openSheet(p='root'){fromIsl=ist==='open';sh.classList.remove('closing');sh.hidden=false;document.body.classList.add('sheet-open');hov=false;opened=false;renderPage(p,0);sh.querySelector('h2').focus({preventScroll:true})}
/* back: return to the open island (Done); otherwise (outside click) dismiss both. */
function closeSheet(back){if(sh.hidden||sh.classList.contains('closing'))return;opened=!!back&&fromIsl;sh.classList.add('closing');curPage='';const refocus=sh.contains(document.activeElement)||document.activeElement===document.body;
  setTimeout(()=>{sh.hidden=true;sh.classList.remove('closing');document.body.classList.remove('sheet-open');evalIsland();paint();if(refocus)$('#gear').focus({preventScroll:true})},rm?0:270)}
sh.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.closest('.vgrp'))return;
  if(b.dataset.p){renderPage(b.dataset.p,b.dataset.p==='root'?-1:1);return}
  if(b.dataset.k){const[k,,u,lo,hi]=STEPS.find(s=>s[0]===b.dataset.k),d=+b.dataset.d,big=k!=='every'&&(d>0?S[k]>=10:S[k]>10),full=!st.running&&k===st.mode&&st.remain===dur(k);
    S[k]=Math.min(hi,Math.max(lo,S[k]+d*(big?5:1)));if(full)st.remain=dur(st.mode);if(k==='every')st.done=Math.min(st.done,S.every);
    const o=$('#o-'+k);o.innerHTML=`${S[k]} <small>${u}</small>`;o.classList.remove('bump');void o.offsetWidth;o.classList.add('bump');paint();save();return}
  if(b.dataset.c==='rl'){S.roomLight=b.dataset.v;b.parentNode.querySelectorAll('button').forEach(c=>c.setAttribute('aria-pressed',c===b));pills();paint();save();return}
  if(b.dataset.city){st.city=JSON.parse(b.dataset.city);st.wxd=null;save();renderPage('room',0);fetchWx();return}
  const a=b.dataset.a;if(a==='close')closeSheet(true);else if(a==='nocity'){st.city=null;st.wxd=null;save();renderPage('room',0);paintStat()}});
bindList(sh);
sh.addEventListener('submit',async e=>{if(e.target.id!=='wsf')return;e.preventDefault();const q=$('#wq').value.trim(),res=$('#wres');if(!q)return;res.innerHTML='<div class="msg">Searching</div>';
  try{const r=await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=5&language=en&format=json`);const j=await r.json();const list=(j.results||[]);
    res.innerHTML=list.length?list.map(x=>{const region=[x.admin1,x.country].filter(Boolean).join(', ');return`<button class="res" data-city="${esc(JSON.stringify({name:x.name,region,lat:x.latitude,lon:x.longitude}))}">${esc(x.name)}<small>${esc(region)}</small></button>`}).join(''):'<div class="msg">No places found</div>'}
  catch(x){res.innerHTML='<div class="msg">Search is unavailable right now</div>'}});
sh.addEventListener('change',e=>{const t=e.target;if(t.dataset.tg){S[t.dataset.tg]=t.checked;save()}if(t.dataset.r==='vol'){audio();chime('focus')}});
sh.addEventListener('input',e=>{const t=e.target;if(t.dataset.r){S[t.dataset.r]=+t.value;save()}});

/* ===== events from earlier modules ===== */
addEventListener('vids-changed',paintVid);
addEventListener('weather-changed',()=>{paintStat();if(curPage==='room')renderPage('room',0)});

export{clearDotsIfNewDay,checkTimer,scheduleCompletion,toggleTimer,resetTimer,setMode,completeSession,isl,ist,openIsland,setIsland,evalIsland,closeIsland,pills,paint,ui,sh,openSheet,closeSheet};
