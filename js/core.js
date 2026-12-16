/* ===== core: DOM, canvas and drawing helpers ===== */
const $=s=>document.querySelector(s),$$=s=>document.querySelectorAll(s);
const RW=1536,RH=1024; // painted room size (room coordinates)
const cv=$('#room');cv.width=RW;cv.height=RH;
let cx=cv.getContext('2d'); // the context the drawing helpers draw into (room.js switches it per target)
const setCx=c=>{cx=c};
const rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
try{if(navigator.userAgentData&&navigator.userAgentData.brands.some(b=>/Chromium/.test(b.brand)))document.documentElement.classList.add('refract')}catch(e){}
let T=0; // animation clock in seconds
const tick=dt=>{T+=dt};

const R=(x,y,w,h,c)=>{if(c)cx.fillStyle=c;cx.fillRect(x,y,w,h)};
const disc=(x,y,r,c)=>{cx.fillStyle=c;cx.beginPath();cx.arc(x,y,Math.max(.01,r),0,7);cx.fill()};
const ell=(x,y,a,b,c,t=0)=>{cx.fillStyle=c;cx.beginPath();cx.ellipse(x,y,Math.max(.01,a),Math.max(.01,b),t,0,7);cx.fill()};
const poly=(p,c)=>{cx.fillStyle=c;cx.beginPath();p.forEach((q,i)=>i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]));cx.closePath();cx.fill()};
const HX={},hx=h=>typeof h!=='string'?h:(HX[h]||(HX[h]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))));
const mx=(a,b,t)=>{a=hx(a);b=hx(b);return a.map((v,i)=>v+(b[i]-v)*t)};
const css=(a,al=1)=>{a=hx(a);return`rgba(${a.map(Math.round)},${al})`};
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)};
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2; // ease in out
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function glow(x,y,r,col,a){if(a<=.005)return;cx.save();cx.globalCompositeOperation='lighter';cx.globalAlpha=Math.min(1,a);const g=cx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');cx.fillStyle=g;cx.fillRect(x-r,y-r,r*2,r*2);cx.restore()}
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

/* Projective transform mapping a w×h rectangle onto quad q ([tl,tr,br,bl] in px), as a CSS matrix3d. */
function homog(w,h,q){const src=[[0,0],[w,0],[w,h],[0,h]],A=[],b=[];for(let i=0;i<4;i++){const[x,y]=src[i],[X,Y]=q[i];A.push([x,y,1,0,0,0,-x*X,-y*X]);b.push(X);A.push([0,0,0,x,y,1,-x*Y,-y*Y]);b.push(Y)}
  for(let c=0;c<8;c++){let p=c;for(let k=c+1;k<8;k++)if(Math.abs(A[k][c])>Math.abs(A[p][c]))p=k;[A[c],A[p]]=[A[p],A[c]];[b[c],b[p]]=[b[p],b[c]];for(let k=0;k<8;k++)if(k!==c){const f=A[k][c]/A[c][c];for(let j=c;j<8;j++)A[k][j]-=f*A[c][j];b[k]-=f*b[c]}}
  const m=b.map((v,i)=>v/A[i][i]);return`matrix3d(${m[0]},${m[3]},0,${m[6]},${m[1]},${m[4]},0,${m[7]},0,0,1,0,${m[2]},${m[5]},0,1)`}

export{$,$$,RW,RH,cv,cx,setCx,rm,T,tick,R,disc,ell,poly,hx,mx,css,cl,ss,ease,esc,glow,rng,homog};
