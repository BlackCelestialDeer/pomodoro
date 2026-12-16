/* ===== bindings ===== */
$('#cplay').onclick=e=>{e.stopPropagation();toggle()};$('#go').onclick=()=>toggle();$('#reset').onclick=reset;$('#skip').onclick=()=>complete('skip');
$('#gear').onclick=()=>openSheet();
$('#fs').onclick=()=>{try{const d=document;if(d.fullscreenElement)d.exitFullscreen();else{const p=d.documentElement.requestFullscreen();p&&p.catch&&p.catch(()=>{})}}catch(e){}};
$('#tabs').onclick=e=>{const b=e.target.closest('button');if(b)setMode(b.dataset.m)};
$('#addfirst').onclick=e=>{e.stopPropagation();opened=true;evalIsland();setTimeout(()=>{const i=$('#pick .vadd input');i&&i.focus()},350)};
$('#pick').innerHTML=listHTML();bindList($('#pick'));
// outside click closes the open island or the settings sheet
document.addEventListener('pointerdown',e=>{if(!sh.hidden){if(!sh.contains(e.target))closeSheet();return}if(ist==='open'&&!isl.contains(e.target))closeIsland()});
// a click into the YouTube iframe never reaches the document; the window losing focus to it does
addEventListener('blur',()=>setTimeout(()=>{const a=document.activeElement;if(a&&a.tagName==='IFRAME'){if(!sh.hidden)closeSheet();else if(ist==='open')closeIsland()}},0));
// petting: click the dog in the room
const toRoom=e=>[(e.clientX-cox)/cs,(e.clientY-coy)/cs];
const onDog=e=>{const p=toRoom(e),b=dogBox();return p[0]>=b[0]&&p[0]<=b[2]&&p[1]>=b[1]&&p[1]<=b[3]};
$('#stage').addEventListener('pointerdown',e=>{if(!sh.hidden||ist==='open')return;if(onDog(e))petDog(toRoom(e))});
$('#stage').addEventListener('pointermove',e=>{$('#stage').style.cursor=onDog(e)?'pointer':''});
mq.addEventListener&&mq.addEventListener('change',paint);
// the transform follows a resize at once; resizing the player box and re-measuring wait until it settles
let rsT=0;addEventListener('resize',()=>{layout();clearTimeout(rsT);rsT=setTimeout(()=>{sizeTV();pills();if(ist==='open')setIsland('open')},150)});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&wxStale())fetchWx()});
setInterval(()=>{check();evalIsland();if(document.hidden)ui()},500);
setInterval(()=>{if(wxStale())fetchWx()},6e4);

/* ===== boot ===== */
load();
if(running){if(endAt<=Date.now())check();else arm()}
L=lightTarget();W=wTarget();DK=effDark()?1:0;
sizeTV();layout();glide(mode==='focus'?0:1,true);paint();evalIsland();
if(vids.length){loadAPI();vids.forEach(fetchTitle)}if(wxStale())fetchWx();

/* ===== frame loop ===== */
let last=performance.now(),lt=0,LTc=L,lastDraw=0;
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;if(!rm)T+=dt;
  if(now-lt>1000){lt=now;LTc=lightTarget()}
  const k=rm?1:Math.min(1,dt*.6);L={sun:L.sun+(LTc.sun-L.sun)*k,gold:L.gold+(LTc.gold-L.gold)*k,p:LTc.p};
  const wt=wTarget(),kw=rm?1:Math.min(1,dt*.35);for(const key in W)W[key]+=(wt[key]-W[key])*kw;
  DK+=((effDark()?1:0)-DK)*(rm?1:Math.min(1,dt*.7));
  stepGlide(now);dogStep(dt);if(!rm)stepParticles(dt);
  // the room is heavily blurred during focus: redraw it at ~12 fps there, every frame otherwise
  const focusRest=mode==='focus'&&!glideAnim&&glideK===0&&!dog.seq.length&&!dog.hearts.length;
  if(!focusRest||now-lastDraw>80){lastDraw=now;drawRoom()}
  ui();requestAnimationFrame(frame)}
requestAnimationFrame(frame);
