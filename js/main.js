import{$,rm,tick}from'./core.js';
import{st,vids,load}from'./state.js';
import{mq,wxStale,fetchWx,dogBox,petDog,dogStep,stepParticles,drawRoom,markRoomDirty,takeDirty,initLight,stepLight,fadeUntil}from'./room.js';
import{loadAPI,fetchTitle,listHTML,bindList}from'./video.js';
import{cs,cox,coy,sizeTV,layout,glide,stepGlide,lapGlow}from'./stage.js';
import{clearDotsIfNewDay,checkTimer,scheduleCompletion,toggleTimer,resetTimer,setMode,completeSession,isl,ist,openIsland,setIsland,evalIsland,closeIsland,pills,paint,ui,sh,openSheet,closeSheet}from'./ui.js';
/* ===== bindings ===== */
$('#cplay').onclick=e=>{e.stopPropagation();toggleTimer()};$('#go').onclick=()=>toggleTimer();$('#reset').onclick=resetTimer;$('#skip').onclick=()=>completeSession('skip');
$('#gear').onclick=()=>openSheet();
$('#fs').onclick=()=>{try{const d=document;if(d.fullscreenElement)d.exitFullscreen();else{const p=d.documentElement.requestFullscreen();p&&p.catch&&p.catch(()=>{})}}catch(e){}};
$('#tabs').onclick=e=>{const b=e.target.closest('button');if(b)setMode(b.dataset.m)};
$('#addfirst').onclick=e=>{e.stopPropagation();openIsland();setTimeout(()=>{const i=$('#pick .vadd input');i&&i.focus()},350)};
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
document.addEventListener('visibilitychange',()=>{if(document.hidden)return;markRoomDirty();loop();if(wxStale())fetchWx()});
setInterval(()=>{checkTimer();if(document.hidden){ui();return}evalIsland()},500);
setInterval(()=>{if(wxStale())fetchWx()},6e4);

/* ===== boot ===== */
load();clearDotsIfNewDay();
if(st.running){if(st.endAt<=Date.now())checkTimer();else scheduleCompletion()}
initLight();
sizeTV();layout();glide(st.mode==='focus'?0:1,true);paint();evalIsland();
if(vids.length){loadAPI();vids.forEach(fetchTitle)}if(wxStale())fetchWx();

/* ===== frame loop =====
   Breaks: the full room at up to 30 fps. Focus at rest: only the small blurred room, every 2 s or when something changed
   (roomDirty: resize, mode, weather; or the light easing). During the 700 ms cross-fade both are drawn. Nothing runs while hidden. */
let last=performance.now(),lastFull=0,lastLo=0,looping=false;
function frame(now){if(document.hidden){looping=false;return}
  const dt=Math.min(.05,(now-last)/1000);last=now;if(!rm)tick(dt);
  const dkMoving=stepLight(dt,now);
  stepGlide(now);dogStep(dt);if(!rm)stepParticles(dt);
  const fading=now<fadeUntil,full=st.mode!=='focus'||fading,small=st.mode==='focus'||fading,dirty=takeDirty();
  if(full&&now-lastFull>=30){lastFull=now;drawRoom(false,lapGlow())}
  if(small&&(dirty||fading||(dkMoving&&now-lastLo>=30)||now-lastLo>=2000)){lastLo=now;drawRoom(true)}
  ui();requestAnimationFrame(frame)}
function loop(){if(looping||document.hidden)return;looping=true;last=performance.now();requestAnimationFrame(frame)}
loop();
