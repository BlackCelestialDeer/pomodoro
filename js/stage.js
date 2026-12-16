import{$,RW,RH,cv,rm,cl,ss,ease,homog}from'./core.js';
import{SQUAD,lo,markRoomDirty}from'./room.js';
import{player,playerReady,isPlaying}from'./video.js';
/* ===== stage: room cover crop, video frame and the focus <-> laptop glide ===== */
const tv=$('#tv');
const KEEP=[500,1430]; // room x span (laptop, cushion, stove) kept visible when it fits
const GLIDE=900;       // ms
let cs=1,cox=0,coy=0;  // room cover scale and offset (screen px)
const tvclip=$('#tvclip'),CLIPPAD=90; // the clip starts this far outside the frame, so its shadow isn't cut
let qFrame=null,qLap=null,qScr=null,glideK=0,glideTo=0,glideAnim=null;
let TW=960,TH=540;     // player box size: the focus frame's size, so focus is a plain translation (scale 1)

function cover(){const w=innerWidth,h=innerHeight,s=Math.max(w/RW,h/RH),minX=w-RW*s;let ox;
  if((KEEP[1]-KEEP[0])*s<=w)ox=cl(minX/2,w-KEEP[1]*s,-KEEP[0]*s);  // centred, nudged so the span stays in view
  else ox=-(KEEP[0]-20)*s;                                          // too narrow: keep the laptop and as much to its right as fits
  cs=s;cox=cl(ox,minX,0);coy=(h-RH*s)/2}
/* 16:9 focus frame: as large as fits in the space below the compact island (bottom at 14+46 px, then a 24 px gap)
   with at least 24 px at the sides and bottom, centred in that space. */
const FTOP=84,FPAD=24;
function frameRect(){const w=innerWidth,h=innerHeight,m=Math.max(FPAD,Math.min(w,h)*.045),ah=h-FTOP-FPAD;
  let fw=w-2*m,fh=fw*9/16;if(fh>ah){fh=ah;fw=fh*16/9}fw=Math.round(fw);fh=Math.round(fh);return[Math.round((w-fw)/2),Math.round(FTOP+(ah-fh)/2),fw,fh]}
const rectQ=([x,y,w,h])=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
const lerp=(a,b,t)=>a+(b-a)*t,lerpP=(p,q,t)=>[lerp(p[0],q[0],t),lerp(p[1],q[1],t)];
/* The laptop screen quad in screen px (qScr), and the smallest 16:9 quad that covers it (qLap): the video lands as qLap,
   clipped to qScr, so it fills the screen with no black band. */
function lapQuad(){const Q=qScr=SQUAD.map(([x,y])=>[cox+x*cs,coy+y*cs]),wq=(Math.hypot(Q[1][0]-Q[0][0],Q[1][1]-Q[0][1])+Math.hypot(Q[2][0]-Q[3][0],Q[2][1]-Q[3][1]))/2,hq=(Math.hypot(Q[3][0]-Q[0][0],Q[3][1]-Q[0][1])+Math.hypot(Q[2][0]-Q[1][0],Q[2][1]-Q[1][1]))/2;
  let u=0,v=0;if(wq*9/16<hq)u=(1-hq*16/9/wq)/2;else v=(1-wq*9/16/hq)/2;
  const at=(a,b)=>lerpP(lerpP(Q[0],Q[1],a),lerpP(Q[3],Q[2],a),b);return[at(u,v),at(1-u,v),at(1-u,1-v),at(u,1-v)]}
/* Resize the player box to the focus frame. Only its size changes: the iframe stays where it is in the DOM (never reloaded). */
function sizeTV(){const[,,w,h]=frameRect();if(w===TW&&h===TH)return;TW=w;TH=h;tv.style.width=w+'px';tv.style.height=h+'px';
  if(playerReady&&player.setSize)try{player.setSize(w,h)}catch(e){}applyGlide()}
function layout(){cover();cv.style.cssText=lo.style.cssText=`width:${RW*cs}px;height:${RH*cs}px;left:${cox}px;top:${coy}px`;markRoomDirty();qFrame=rectQ(frameRect());qLap=lapQuad();applyGlide()}
function applyGlide(){if(!qFrame)return;const q=qFrame.map((p,i)=>lerpP(p,qLap[i],glideK)),w=Math.hypot(q[1][0]-q[0][0],q[1][1]-q[0][1]),k=TW/w,f=1-ss(.55,1,glideK);
  tv.style.transform=homog(TW,TH,q);
  // the clip goes from around the frame (k=0: none) to the laptop screen, while the box goes from the frame to the cover quad
  if(glideK<=0)tvclip.style.clipPath='';else{const P=CLIPPAD,F=qFrame.map(([x,y],i)=>[x+(i===1||i===2?P:-P),y+(i>1?P:-P)]);tvclip.style.clipPath='polygon('+F.map((p,i)=>lerpP(p,qScr[i],glideK).map(n=>n.toFixed(1)+'px').join(' ')).join(',')+')'}
  tv.style.setProperty('--k',k);tv.style.setProperty('--f',f)}
/* Glide toward 0 (focus frame) or 1 (laptop). Animated in JS: each corner is interpolated, then mapped with homog(). */
function glide(to,instant){glideTo=to;if(instant||rm){glideAnim=null;glideK=to;applyGlide();return}
  if(glideK===to){glideAnim=null;return}glideAnim={t0:performance.now(),from:glideK,d:GLIDE*Math.abs(to-glideK)}}
function stepGlide(now){if(!glideAnim)return;const a=glideAnim,p=a.d?cl((now-a.t0)/a.d):1;glideK=lerp(a.from,glideTo,ease(p));applyGlide();if(p>=1){glideK=glideTo;glideAnim=null}}
/* How much the video lights the room from the laptop: only while it plays there. */
const lapGlow=()=>isPlaying()?glideK:0;

export{tv,cs,cox,coy,sizeTV,layout,glide,stepGlide,lapGlow};
