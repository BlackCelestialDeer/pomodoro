/* ===== bindings ===== */
const toL=e=>{const s=Math.max(innerWidth/P,innerHeight/Q),ox=(innerWidth-P*s)/2,oy=(innerHeight-Q*s)/2;return[(e.clientX-ox)/s,(e.clientY-oy)/s]};
const dogBox=()=>{if(lay==='img')return[D.x-90,D.b-150,D.x+90,D.b+6];if(theme==='room'||LY().under){const g=LY().F,a=tr(g,D.x-24,D.b-30),b=tr(g,D.x+24,D.b+2);return[a[0],a[1],b[0],b[1]]}if(PK<.5)return null;const x=LY().peek+OX;return[x-28,Q-46,x+26,Q]};
const inBox=(p,b)=>!!b&&p[0]>=b[0]&&p[0]<=b[2]&&p[1]>=b[1]&&p[1]<=b[3];
function pet(p){if(lay==='img')p=[p[0]/4,p[1]/4];else if(theme==='room'||LY().under){const g=LY().F;p=[(p[0]-g[0]-OX)/g[2],(p[1]-g[1]-OY)/g[2]]}D.pet=2.2;D.pets++;for(let i=0;i<3;i++)D.hearts.push({x:p[0]+(Math.random()-.5)*10,y:p[1]-4,t:-i*.18,s:.8+Math.random()*.5});if(D.pets===3&&mode!=='focus')paint()}
$('#stage').addEventListener('pointerdown',e=>{if(!sh.hidden||ist==='open'||e.target.closest('#tv'))return;const p=toL(e);if(inBox(p,dogBox()))pet(p)});
$('#stage').addEventListener('pointermove',e=>{$('#stage').style.cursor=inBox(toL(e),dogBox())?'pointer':''});
$('#cplay').onclick=e=>{e.stopPropagation();toggle()};$('#go').onclick=toggle;$('#reset').onclick=reset;$('#skip').onclick=()=>complete(false,true);
$('#gear').onclick=()=>openSheet();
$('#fs').onclick=()=>{try{const d=document;if(d.fullscreenElement)d.exitFullscreen();else{const p=d.documentElement.requestFullscreen();p&&p.catch&&p.catch(()=>{})}}catch(e){}};
$('#tabs').onclick=e=>{const b=e.target.closest('button');if(b)setMode(b.dataset.m)};
const mq=matchMedia('(prefers-color-scheme: dark)');mq.addEventListener&&mq.addEventListener('change',paint);
const effDark=()=>S.roomLight==='dark'||(S.roomLight!=='light'&&mq.matches);
const vToggle=()=>{if(!yReady||!curId)return;man=!(yState===1||yState===3);sync()};
$('#vplay').onclick=e=>{e.stopPropagation();vToggle()};$('#shade').onclick=e=>{e.stopPropagation();vToggle()};
$('#vmute').onclick=e=>{e.stopPropagation();S.muted=!S.muted;vol();paintVid();save()};
$('#vnext').onclick=e=>{e.stopPropagation();nextVid()};
$('#vbar').onclick=e=>{e.stopPropagation();if(!yReady)return;try{const d=player.getDuration(),r=$('#vbar').getBoundingClientRect();if(d)player.seekTo(cl((e.clientX-r.left)/r.width)*d,true)}catch(x){}};
let tvT=0;$('#tv').addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'){$('#tv').classList.add('touch');clearTimeout(tvT);tvT=setTimeout(()=>$('#tv').classList.remove('touch'),3500)}});
const mmss=t=>{t=Math.floor(t);const h=t/3600|0,m=(t%3600)/60|0,s2=String(t%60).padStart(2,'0');return h?h+':'+String(m).padStart(2,'0')+':'+s2:m+':'+s2};
let vtk=0;function vtick(now){if(!vidOn()||!yReady||now-vtk<250)return;vtk=now;try{const d=player.getDuration()||0,c=player.getCurrentTime()||0,vd=player.getVideoData&&player.getVideoData(),live=!d||(vd&&vd.isLive);$('#tv').classList.toggle('live',!!live);if(!live){$('#vfill').style.width=cl(c/d)*100+'%';$('#vtime').textContent=mmss(c)+' / '+mmss(d)}}catch(x){}}
$('#look').onclick=e=>{const b=e.target.closest('button');if(!b||b.dataset.l===S.look)return;S.look=b.dataset.l;place();paint();save()};
$('#themes').onclick=e=>{const b=e.target.closest('button');if(!b||b.dataset.t===theme)return;theme=b.dataset.t;curId=null;lopen=false;man=null;shown=false;yState=-1;place();queue();paint();save()};
$('#vl').onclick=e=>{const b=e.target.closest('.vi');if(b)playId(b.dataset.id)};
$('#np').onclick=e=>{const b=e.target.closest('button');if(!b){if(hasV()&&(e.target.closest('.t')||e.target.closest('.chev2'))){lopen=!lopen;paintVid();renderList()}return}if(b.id==='nextv')nextVid();else if(b.id==='mute'){S.muted=!S.muted;vol();paintVid();save()}else if(b.id==='addv')openSheet('videos')};
addEventListener('resize',()=>{place();pills()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&wxStale())fetchWx()});
setInterval(()=>{check();evalIsland();if(document.hidden)ui()},500);
setInterval(()=>{if(wxStale())fetchWx()},6e4);

/* ===== boot ===== */
try{const o=JSON.parse(localStorage.getItem('lofi-pomo')||'null');if(o){S={...DEF,...o.S};theme=o.theme in SCN?o.theme:'room';if(o.mode in LBL)mode=o.mode;running=!!o.running;endAt=+o.endAt||0;remain=+o.remain||dur(mode);done=Math.min(+o.done||0,S.every);today=o.today||today;
  links={room:(o.links&&o.links.room)||'',code:(o.links&&o.links.code)||''};tip=o.tip||'';city=o.city||null;wxd=o.wxd||null;wov=o.wov||'live';sov=o.sov||'auto';tov=o.tov||'auto';picks=o.picks||{};titles=o.titles||{}}}catch(e){}
if(running){if(endAt<=Date.now())complete(false);else arm()}
L=lightTarget();W=wTarget();DK=effDark()?1:0;mood=hx(mode==='focus'?MOOD.focus:mode==='short'?MOOD.short:'#c48cff');ctrlA=theme==='code'&&mode!=='focus'?1:0;
place();paint();evalIsland();if(hasV())loadAPI();if(wxStale())fetchWx();
let last=performance.now(),lt=0,LTc=L;
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;if(!rm)T+=dt;
  if(now-lt>1000){lt=now;LTc=lightTarget()}
  const k=rm?1:Math.min(1,dt*.6);L={sun:L.sun+(LTc.sun-L.sun)*k,gold:L.gold+(LTc.gold-L.gold)*k,p:LTc.p};
  const wt=wTarget(),kw=rm?1:Math.min(1,dt*.35);for(const key in W)W[key]+=(wt[key]-W[key])*kw;
  const mt=mode==='focus'?MOOD.focus:mode==='short'?MOOD.short:mx('#c48cff','#ff8f7a',.5+.5*Math.sin(T*.4));
  mood=mx(mood,mt,rm?1:Math.min(1,dt*.8));ctrlA+=((mode!=='focus'?1:0)-ctrlA)*(rm?1:Math.min(1,dt*3));
  DK+=((effDark()?1:0)-DK)*(rm?1:Math.min(1,dt*.7));vtick(now);
  dogStep(dt);PK+=(((mode!=='focus'&&S.peek&&!LY().under)?1:0)-PK)*(rm?1:Math.min(1,dt*2.5));
  if(!rm)step(dt);cx.globalAlpha=1;cx.globalCompositeOperation='source-over';(lay==='img'?imgRoom:SCN[theme].f)();ui();requestAnimationFrame(frame)}
requestAnimationFrame(frame);
