const $=s=>document.querySelector(s),$$=s=>document.querySelectorAll(s);
let P=320,Q=180;const K=4;
const cv=$('#scene');let cx=cv.getContext('2d');cv.width=P*K;cv.height=Q*K;cx.setTransform(K,0,0,K,0,0);
const rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
try{if(navigator.userAgentData&&navigator.userAgentData.brands.some(b=>/Chromium/.test(b.brand)))document.documentElement.classList.add('refract')}catch(e){}
let T=0;

/* ===== helpers ===== */
const R=(x,y,w,h,c)=>{if(c)cx.fillStyle=c;cx.fillRect(x,y,w,h)};
const rr=(x,y,w,h,r,c)=>{cx.fillStyle=c;cx.beginPath();cx.roundRect(x,y,w,h,r);cx.fill()};
const disc=(x,y,r,c)=>{cx.fillStyle=c;cx.beginPath();cx.arc(x,y,Math.max(.01,r),0,7);cx.fill()};
const ell=(x,y,a,b,c,t=0)=>{cx.fillStyle=c;cx.beginPath();cx.ellipse(x,y,Math.max(.01,a),Math.max(.01,b),t,0,7);cx.fill()};
const poly=(p,c)=>{cx.fillStyle=c;cx.beginPath();p.forEach((q,i)=>i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]));cx.closePath();cx.fill()};
const line=(p,c,w)=>{cx.strokeStyle=c;cx.lineWidth=w;cx.lineCap='round';cx.lineJoin='round';cx.beginPath();p.forEach((q,i)=>i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]));cx.stroke()};
const HX={};const hx=h=>typeof h!=='string'?h:(HX[h]||(HX[h]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))));
const mx=(a,b,t)=>{a=hx(a);b=hx(b);return a.map((v,i)=>v+(b[i]-v)*t)};
const css=(a,al=1)=>{a=hx(a);return`rgba(${a.map(Math.round)},${al})`};
const mix=(a,b,t,al)=>css(mx(a,b,t),al);
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
function glow(x,y,r,col,a){if(a<=.005)return;cx.save();cx.globalCompositeOperation='lighter';cx.globalAlpha=Math.min(1,a);const g=cx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');cx.fillStyle=g;cx.fillRect(x-r,y-r,r*2,r*2);cx.restore()}
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

/* ===== world data ===== */
const rs=rng(3),STARS=Array.from({length:60},()=>[rs(),rs(),rs()*6]);
const rc=rng(11),CLOUDS=Array.from({length:6},()=>{const n=4+(rc()*3|0),wd=26+rc()*22;return{u:rc()*1.5,v:.06+rc()*.4,s:.004+rc()*.006,p:Array.from({length:n},(_,i)=>{const t=n>1?i/(n-1):.5;return[(t-.5)*wd,-(3+Math.sin(t*Math.PI)*7+rc()*3),5+Math.sin(t*Math.PI)*6+rc()*3]})}});
const DROPS=Array.from({length:380},()=>({x:Math.random(),y:Math.random(),s:.9+Math.random()*.8,l:3+Math.random()*5,n:Math.random()<.25}));
const SNOW=Array.from({length:220},()=>({x:Math.random(),y:Math.random(),s:.07+Math.random()*.1,r:.3+Math.random()*.55,p:Math.random()*6}));
const GLASS=Array.from({length:18},()=>({u:Math.random(),v:Math.random(),s:.02+Math.random()*.06,p:Math.random()*6}));
const PAL=['#7aa2f7','#9ece6a','#e0af68','#bb9af7','#7dcfff','#c0caf5','#f7768e'];
const rl=rng(7),LINES=Array.from({length:64},()=>({ind:(rl()*4|0)*5,s:rl()<.12?[]:Array.from({length:1+rl()*4|0},()=>[3+rl()*14|0,PAL[rl()*PAL.length|0]])}));
const CITY={};
function gen(seed,w,h){const r=rng(seed),mk=(hf,day,night,lit)=>{const B=[];let x=-4;while(x<w){const bw=8+r()*15|0,bh=h*(hf+r()*.4)|0,W=[];for(let y=4;y<bh-2;y+=4)for(let q=2;q<bw-2;q+=3)if(r()<lit)W.push([q,y,r()*6,.45+r()*.5,r()<.8]);const i=r()*day.length|0;B.push({x,w:bw,h:bh,d:day[i],n:night[i%night.length],win:W,t:r()<.3,a:r()<.22});x+=bw+(r()*3|0)}return B};
  return{back:mk(.38,['#b3bfd0','#bcc6d6'],['#232a44'],.12),front:mk(.15,['#d4b39b','#dfc5ae','#c9a48a','#e6d4c0'],['#141828','#191d30','#171b2c','#12162a'],.32),trees:(()=>{const T2=[];let x=0;while(x<w){const r2=2.4+r()*3;T2.push([x+r2,r2,r()<.5]);x+=r2*1.4+r()*5}return T2})()}}

