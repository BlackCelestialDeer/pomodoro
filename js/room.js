import{$,RW,RH,cv,cx,setCx,rm,T,R,disc,ell,poly,mx,css,cl,ss,glow,rng}from'./core.js';
import{S,st,save}from'./state.js';
/* ===== room: time of day, weather, painted room and dog ===== */
const SQUAD=[[530,606],[842,604],[847,810],[522,810]]; // laptop screen quad (room coords)
const SGLASS=[1320,503,98,100]; // stove glass
const WIN=[114,57,370,400]; // window area behind the transparent glass of room.webp
const DOG={x:1045,b:724,sc:1.48};

/* --- light and weather targets --- */
const SUNT=[[8.7,16.8],[8.0,17.7],[7.0,18.6],[6.9,20.5],[5.9,21.3],[5.3,22.0],[5.6,21.9],[6.4,21.0],[7.3,19.9],[8.1,18.7],[8.0,17.0],[8.7,16.5]]; // offline sunrise/sunset per month
function lightTarget(){const d=new Date(),h=d.getHours()+d.getMinutes()/60,[r,s]=st.city&&st.wxd?[st.wxd.rise,st.wxd.set]:SUNT[d.getMonth()];
  const bump=(c,w)=>Math.max(0,1-Math.abs(h-c)/w);return{sun:ss(r-.75,r+1,h)*(1-ss(s-1,s+.75,h)),gold:Math.max(bump(r+.25,1.2),bump(s-.15,1.2)),p:(h-r)/(s-r)}}
const WMO=c=>c===0?[.05,0,0,0,'Clear']:c===1?[.25,0,0,0,'Mostly clear']:c===2?[.5,0,0,0,'Partly cloudy']:c===3?[.9,0,0,0,'Overcast']:c===45||c===48?[.8,0,0,.85,'Fog']
  :c>=51&&c<=57?[.85,.3,0,.1,'Drizzle']:c===61||c===80?[.9,.5,0,0,'Light rain']:c===63||c===81?[.95,.75,0,0,'Rain']:c===65||c===66||c===67||c===82?[1,1,0,0,'Heavy rain']
  :c>=71&&c<=77||c===85||c===86?[.9,0,c===75||c===86?1:c===71||c===85?.5:.75,0,'Snow']:c>=95?[1,1,0,0,'Thunderstorm']:[.5,0,0,0,'Cloudy'];
function wTarget(){const v=st.wxd&&st.city?WMO(st.wxd.code):[.25,0,0,0];return{cloud:v[0],rain:v[1],snow:v[2],fog:v[3]}}
const mq=matchMedia('(prefers-color-scheme: dark)');
const effDark=()=>S.roomLight==='dark'||(S.roomLight!=='light'&&mq.matches);
let L={sun:1,gold:0,p:.5},W={cloud:.25,rain:0,snow:0,fog:0},DK=0,LTc=L,ltAt=0;
function initLight(){L=LTc=lightTarget();W=wTarget();DK=effDark()?1:0}
/* Ease light, weather and dark toward their targets; returns true while the dark fade is still moving. */
function stepLight(dt,now){if(now-ltAt>1000){ltAt=now;LTc=lightTarget()}
  const k=rm?1:Math.min(1,dt*.6);L={sun:L.sun+(LTc.sun-L.sun)*k,gold:L.gold+(LTc.gold-L.gold)*k,p:LTc.p};
  const wt=wTarget(),kw=rm?1:Math.min(1,dt*.35);for(const key in W)W[key]+=(wt[key]-W[key])*kw;
  const dkT=effDark()?1:0,moving=Math.abs(dkT-DK)>.003;DK+=(dkT-DK)*(rm?1:Math.min(1,dt*2.2));return moving} // ~1.5 s fade

/* --- weather fetch (Open-Meteo) --- */
let wxErr=false;
async function fetchWx(){if(!st.city)return;try{const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${st.city.lat}&longitude=${st.city.lon}&current=temperature_2m,weather_code&daily=sunrise,sunset&timezone=auto&forecast_days=1`);if(!r.ok)throw 0;const j=await r.json();
  const hr=s=>{const t=String(s).split('T')[1].split(':');return +t[0]+(+t[1])/60};st.wxd={code:+j.current.weather_code,temp:Math.round(j.current.temperature_2m),rise:hr(j.daily.sunrise[0]),set:hr(j.daily.sunset[0]),at:Date.now()};wxErr=false;save()}catch(e){wxErr=true}
  roomDirty=true;dispatchEvent(new Event('weather-changed'))}
const wxStale=()=>st.city&&(!st.wxd||Date.now()-st.wxd.at>30*6e4);
const wxText=()=>st.wxd?`${st.wxd.temp}°, ${WMO(st.wxd.code)[4].toLowerCase()}`:wxErr?'Unavailable':'Loading';

/* --- sky seen through the window (drawn in a 92.5×100 unit space) --- */
const rs=rng(3),STARS=Array.from({length:60},()=>[rs(),rs(),rs()*6]);
const rc=rng(11),CLOUDS=Array.from({length:6},()=>{const n=4+(rc()*3|0),wd=26+rc()*22;return{u:rc()*1.5,v:.06+rc()*.4,s:.004+rc()*.006,p:Array.from({length:n},(_,i)=>{const t=n>1?i/(n-1):.5;return[(t-.5)*wd,-(3+Math.sin(t*Math.PI)*7+rc()*3),5+Math.sin(t*Math.PI)*6+rc()*3]})}});
const DROPS=Array.from({length:380},()=>({x:Math.random(),y:Math.random(),s:.9+Math.random()*.8,l:3+Math.random()*5,n:Math.random()<.25}));
const SNOW=Array.from({length:220},()=>({x:Math.random(),y:Math.random(),s:.07+Math.random()*.1,r:.3+Math.random()*.55,p:Math.random()*6}));
const GLASS=Array.from({length:18},()=>({u:Math.random(),v:Math.random(),s:.02+Math.random()*.06,p:Math.random()*6}));
function sky(x,y,w,h){const s=L.sun,g=L.gold*(1-W.cloud*.6),c=W.cloud;
  let top=mx('#0b1330','#4f9be0',s),bot=mx('#283059','#cfe9ff',s);top=mx(top,'#46508f',g*.45);bot=mx(bot,'#ffab78',g*.85);
  top=mx(top,mx('#181d2a','#8f9aae',s),c*.85);bot=mx(bot,mx('#2c3244','#c6ccd6',s),c*.85);
  const gr=cx.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,css(top));gr.addColorStop(1,css(bot));cx.fillStyle=gr;cx.fillRect(x,y,w,h)}
function bodies(x,y,w,h){const s=L.sun,c=W.cloud,na=(1-s)*(1-c);
  if(na>.02){cx.fillStyle='#fff';for(const st of STARS){cx.globalAlpha=na*(.4+.4*Math.sin(T*1.7+st[2]));cx.fillRect(x+st[0]*w,y+st[1]*h*.55,.5,.5)}
    const mx2=x+w*.72,my=y+h*.2,mr=Math.max(3,w*.035),ma=cl(1-s*2)*(1-c*.85);cx.globalAlpha=1;glow(mx2,my,mr*5,'rgba(255,236,190,.9)',ma*.45);cx.globalAlpha=ma*.16;disc(mx2,my,mr,'#f6eed6');cx.globalAlpha=ma;cx.fillStyle='#f6eed6';cx.beginPath();cx.arc(mx2,my,mr,-Math.PI/2,Math.PI/2);cx.ellipse(mx2,my,mr*.42,mr,0,Math.PI/2,-Math.PI/2,true);cx.fill();cx.globalAlpha=1}
  const sa=s*(1-c*.9);if(sa>.02){const p=cl(L.p,-.1,1.1),sx=x+w*(.12+.76*p),sy=y+h*(.62-.48*Math.sin(Math.PI*cl(p)));glow(sx,sy,w*.4,css(mx('#fff3d6','#ffb070',L.gold)),sa*.6);cx.globalAlpha=sa;disc(sx,sy,Math.max(3.5,w*.04),css(mx('#fff8e4','#ffd2a0',L.gold)));cx.globalAlpha=1}}
function clouds(x,y,w,h){const c=W.cloud,al=cl(c*1.05+.1);if(al<.03)return;const k=w/200,s=L.sun,dk=mx(mx('#262c40','#c3cad6',s),'#d9a090',L.gold*.35),lt=mx(mx('#3a4158','#f4f6fa',s),'#ffd2b0',L.gold*.5);
  for(const c2 of CLOUDS){const u=((c2.u+T*c2.s*(.5+c))%1.5)-.25,px=x+u*w,py=y+c2.v*h*.6,sc=k*(.75+c*.5);cx.save();cx.beginPath();cx.rect(px-70*sc,py-40*sc,140*sc,41.2*sc);cx.clip();
    for(const[col,off,f]of[[dk,0,1],[lt,-1.8,.8]])for(const p of c2.p){const qx=px+p[0]*sc,qy=py+(p[1]+off)*sc,r=p[2]*sc*f,g=cx.createRadialGradient(qx,qy,0,qx,qy,r);g.addColorStop(0,css(col,al));g.addColorStop(.62,css(col,al));g.addColorStop(1,css(col,0));cx.fillStyle=g;cx.fillRect(qx-r,qy-r,r*2,r*2)}cx.restore()}}
function precip(x,y,w,h){const s=L.sun;
  const n=DROPS.length*W.rain|0;if(n){const col=mx('#c4d2f5','#ffffff',s);for(const near of[false,true]){cx.strokeStyle=css(col,near?.55:.28);cx.lineWidth=near?.45:.3;cx.beginPath();for(let i=0;i<n;i++){const d=DROPS[i];if(d.n!==near)continue;const len=d.l*(near?1.25:.7),yy=y+d.y*h-6,xx=x+((((d.x-d.y*.18*h/w)%1)+1)%1)*w;cx.moveTo(xx,yy);cx.lineTo(xx-len*.2,yy+len)}cx.stroke()}}
  const m=SNOW.length*W.snow|0;for(let i=0;i<m;i++){const f=SNOW[i];cx.globalAlpha=.9;disc(x+(f.x+Math.sin(T*.8+f.p)*.02)*w,y+f.y*h,f.r*w/100,'#eef3ff')}cx.globalAlpha=1;
  if(W.fog>.02){cx.fillStyle=css(mx('#3a4052','#d7dbe2',s),W.fog*.7);cx.fillRect(x,y+h*.25,w,h*.75);cx.fillStyle=css(mx('#3a4052','#d7dbe2',s),W.fog*.35);cx.fillRect(x,y,w,h*.25)}
  if(W.rain>.08)for(const g of GLASS){cx.globalAlpha=W.rain*.14;R(x+g.u*w,y+g.v*h-7,.5,7,'#d4e2ff');cx.globalAlpha=W.rain*.6;R(x+g.u*w,y+g.v*h,.5,1.2,'#d4e2ff')}cx.globalAlpha=1}
function stepParticles(dt){for(const d of DROPS){d.y+=d.s*dt*(d.n?1.5:1);if(d.y>1.05){d.y-=1.1;d.x=Math.random()}}
  for(const s of SNOW){s.y+=s.s*dt;if(s.y>1.02){s.y=-.02;s.x=Math.random()}}
  for(const g of GLASS){g.v+=g.s*dt*(Math.sin(T*.8+g.p)>.3?3:.3);if(g.v>1.05){g.v=-.05;g.u=Math.random()}}}

/* --- images --- */
const IMG={},ok=i=>i&&i.complete&&i.naturalWidth;
{const ld=(k,s)=>{const i=new Image();i.src=s;IMG[k]=i};ld('room','assets/room.webp');ld('bed','assets/bedfront.png');ld('fg','assets/fg.webp');ld('d_sit','assets/d_sit.png');ld('d_lie','assets/d_lie.png');for(let i=0;i<6;i++)ld('fire'+i,`assets/fire${i}.jpg`)}

/* --- dog ---
   Strips: d_lie (8 frames: 0 sitting, 1-4 lying head up, 5 eyes closing, 6 head on paws, 7 curled asleep),
   d_sit (6 frame sit wag loop). Both strips have their paw line at y=115. */
const DS={lie:8,sit:6},PAW=115;
const dog={base:'sleep',seq:[],st:0,stir:10,wag:0,pet:0,hearts:[],lm:null};
const lieSeq=(a,b,fps=8)=>{const r=[];for(let f=a;a<b?f<=b:f>=b;f+=a<b?1:-1)r.push(['lie',f,1/fps]);return r};
function dogMode(m,instant){const want=m==='long'?'sit':'sleep';dog.lm=m;if(want===dog.base&&!dog.seq.length)return;
  dog.seq=[];if(instant||rm){dog.base=want;return}
  if(want==='sit')dog.seq=[...lieSeq(7,0),['set','sit']];else dog.seq=[...lieSeq(0,7),['set','sleep']];dog.st=0}
function dogStep(dt){if(dog.lm!==st.mode)dogMode(st.mode,dog.lm===null);
  if(dog.wag>0)dog.wag-=dt;if(dog.pet>0)dog.pet-=dt;
  for(const h of dog.hearts)h.t+=dt;dog.hearts=dog.hearts.filter(h=>h.t<1.6);
  if(dog.seq.length){dog.st+=dt;while(dog.seq.length){const s=dog.seq[0];if(s[0]==='set'){dog.base=s[1];dog.seq.shift();dog.st=0;continue}if(dog.st<s[2])break;dog.st-=s[2];dog.seq.shift()}return}
  if(dog.base==='sleep'&&st.mode==='short'){dog.stir-=dt;if(dog.stir<=0){dog.stir=8+Math.random()*6;dog.st=0;
    dog.seq=Math.random()<.3?[['lie',5,.25],['lie',4,1],['lie',5,.2],['lie',6,.25]]:[['lie',6,.6]]}}}
function petDog(p){dog.pet=1.6;for(let i=0;i<3;i++)dog.hearts.push({x:p[0]+(Math.random()-.5)*40,y:p[1]-16,t:-i*.18,s:4+Math.random()*2});
  if(dog.seq.length)return;if(dog.base==='sleep'){dog.st=0;dog.seq=[['lie',6,.15],['lie',5,.15],['lie',4,1.2],['lie',5,.15],['lie',6,.15]]}else dog.wag=2}
const dogBox=()=>[DOG.x-110,DOG.b-150,DOG.x+110,DOG.b+10];
function dogFrame(){if(dog.seq.length&&dog.seq[0][0]!=='set')return[dog.seq[0][0],dog.seq[0][1]];
  return dog.base==='sit'?['sit',Math.floor(T*(dog.wag>0?12:6))]:['lie',7]}
function drawDog(){const[row,i]=dogFrame(),im=IMG['d_'+row];if(!ok(im))return;const n=DS[row],sw=im.naturalWidth/n,sh=im.naturalHeight,sc=DOG.sc,w=sw*sc,h=sh*sc;
  const asleep=row==='lie'&&i>=6;cx.save();cx.translate(DOG.x,DOG.b-3*sc);ell(0,1*sc,w*.3,7,'rgba(0,0,0,.2)');
  if(asleep)cx.scale(1,1+Math.sin(T*1.4)*.015);cx.drawImage(im,(((i%n)+n)%n)*sw,0,sw,sh,-w/2,-PAW*sc,w,h);cx.restore();
  if(asleep&&dog.base==='sleep'&&!dog.seq.length&&dog.pet<=0)zz(DOG.x-34,DOG.b-58)}
function zz(x,y){cx.save();cx.fillStyle='rgba(255,255,255,.75)';for(let i=0;i<3;i++){const k=(T*.45+i/3)%1;cx.globalAlpha=(1-k)*.7*Math.min(1,k*5);cx.font=`600 ${(2.6+k*2.4)*4}px -apple-system,BlinkMacSystemFont,system-ui,sans-serif`;cx.fillText('z',x+k*28,y-k*52)}cx.restore()}
function hearts(){for(const h of dog.hearts){if(h.t<0)continue;const a=1-h.t/1.6,y=h.y-h.t*56,x=h.x+Math.sin(h.t*4)*6,s=h.s*1.4;cx.globalAlpha=a;disc(x-s*.5,y,s*.6,'#ff6f91');disc(x+s*.5,y,s*.6,'#ff6f91');poly([[x-s*1.05,y+.2*s],[x+s*1.05,y+.2*s],[x,y+s*1.3]],'#ff6f91');cx.globalAlpha=1}}

/* --- painted room pipeline --- */
/* The room is drawn at full size on #room for breaks, and at 1/8 on #roomlo (stretched and lightly blurred by CSS) during focus.
   Each target has its own offscreen layer for the ambient tint. */
const LS=.125,cvx=cv.getContext('2d'),lo=$('#roomlo');lo.width=RW*LS;lo.height=RH*LS;
const mkLayer=sc=>{const c=document.createElement('canvas');c.width=RW*sc;c.height=RH*sc;return{c,x:c.getContext('2d'),sc}};
const TGT={full:{x:cvx,l:mkLayer(1),sc:1},lo:{x:lo.getContext('2d'),l:mkLayer(LS),sc:LS}};
let tg=TGT.full,lapLight=0,roomDirty=true,fadeUntil=0;
const markRoomDirty=()=>{roomDirty=true};
const takeDirty=()=>{const d=roomDirty;roomDirty=false;return d};
/* Focus <-> break: both canvases are drawn for the 700 ms cross-fade. */
const startFade=()=>{fadeUntil=performance.now()+750;roomDirty=true};
/* Dark appearance is always evening: while drawing, the light fades to night with DK (sun and sunrise/sunset glow off).
   lap: how much the video lights the room from the laptop (0 when it isn't playing there). */
function drawRoom(small,lap=0){tg=small?TGT.lo:TGT.full;lapLight=lap;setCx(tg.x);const Lr=L;L={sun:L.sun*(1-DK),gold:L.gold*(1-DK),p:L.p};try{paintRoom()}finally{L=Lr;setCx(cvx)}}
function ambCol(){const s=L.sun;let a=mx('#3f3b5a','#ffffff',s);a=mx(a,'#ffd0a8',L.gold*.45);a=mx(a,'#c4c8d4',W.cloud*s*.45);return mx(a,'#8a7c98',DK)} // dark: about 54%, warm purple-blue
function paintRoom(){const room=IMG.room;const sc=tg.sc,lay=tg.l;cx.setTransform(sc,0,0,sc,0,0);cx.globalAlpha=1;cx.globalCompositeOperation='source-over';
  if(!ok(room)){R(0,0,RW,RH,'#2a1d18');return}
  // 1. sky and weather in the window area
  cx.save();cx.translate(WIN[0],WIN[1]);cx.scale(4,4);const vw=92.5,vh=100;cx.beginPath();cx.rect(0,0,vw,vh);cx.clip();sky(0,0,vw,vh);bodies(0,0,vw,vh);clouds(0,0,vw,vh);precip(0,0,vw,vh);cx.restore();
  // 2. offscreen layer: room, dog, bed front, fg occlusion, hearts; tinted by ambient light and cut to the room's alpha
  const main=cx;setCx(lay.x);cx.setTransform(sc,0,0,sc,0,0);cx.globalCompositeOperation='source-over';cx.globalAlpha=1;cx.clearRect(0,0,RW,RH);cx.drawImage(room,0,0);
  drawDog();if(ok(IMG.bed))cx.drawImage(IMG.bed,915,712);if(ok(IMG.fg))cx.drawImage(IMG.fg,0,590);hearts();
  cx.globalCompositeOperation='multiply';cx.fillStyle=css(ambCol());cx.fillRect(0,0,RW,RH);cx.globalCompositeOperation='destination-in';cx.drawImage(room,0,0);cx.globalCompositeOperation='source-over';
  setCx(main);cx.drawImage(lay.c,0,0,RW,RH);
  // 3. laptop screen (the video lands on top of it), fire, glows
  poly(SQUAD,'#08080a');
  const fr=IMG['fire'+((T*7|0)%6)];if(ok(fr)){cx.save();cx.beginPath();cx.roundRect(SGLASS[0],SGLASS[1],SGLASS[2],SGLASS[3],[34,34,3,3]);cx.clip();cx.globalCompositeOperation='lighter';const s2=.36;cx.drawImage(fr,1369-140*s2,578-235*s2,280*s2,290*s2);cx.restore()}
  const night=Math.max(1-L.sun,DK),fl=.85+.15*Math.sin(T*9)*Math.sin(T*3.3);
  const fd=1+.45*DK;glow(1369,560,90,'rgba(255,150,70,1)',.35*fl*fd);glow(1369,600,480,'rgba(255,140,60,1)',(.1+.3*night)*fl*fd);glow(1330,720,260,'rgba(255,150,80,1)',(.08+.2*night)*fl*fd);
  const la=Math.max(cl((.72-L.sun)*1.5),DK);if(la>0){ell(1042,333,22,4,css([255,232,184],la));glow(1042,345,300,'rgba(255,190,120,1)',la*.45);glow(1010,700,240,'rgba(255,190,120,1)',la*.25)}
  glow(300,470,320,'rgba(120,150,255,1)',(1-L.sun)*(1-W.cloud*.5)*.12);
  glow(685,707,340,'rgba(170,195,255,1)',(.1+.22*night)*(1+.6*DK)*lapLight)}

export{SQUAD,lo,mq,effDark,fetchWx,wxStale,wxText,dogBox,petDog,dogStep,stepParticles,drawRoom,markRoomDirty,takeDirty,startFade,initLight,stepLight};
export{fadeUntil};
