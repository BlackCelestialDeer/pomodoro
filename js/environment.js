/* ===== time, season, weather ===== */
const SUNT=[[8.7,16.8],[8.0,17.7],[7.0,18.6],[6.9,20.5],[5.9,21.3],[5.3,22.0],[5.6,21.9],[6.4,21.0],[7.3,19.9],[8.1,18.7],[8.0,17.0],[8.7,16.5]];
const TOV={morning:{sun:.6,gold:.85,p:.06},day:{sun:1,gold:0,p:.45},evening:{sun:.3,gold:1,p:.97},night:{sun:0,gold:0,p:1.2}};
const ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)};
function lightTarget(){if(tov!=='auto')return TOV[tov];const d=new Date(),h=d.getHours()+d.getMinutes()/60,[r,s]=city&&wxd?[wxd.rise,wxd.set]:SUNT[d.getMonth()];
  const bump=(c,w)=>Math.max(0,1-Math.abs(h-c)/w);return{sun:ss(r-.75,r+1,h)*(1-ss(s-1,s+.75,h)),gold:Math.max(bump(r+.25,1.2),bump(s-.15,1.2)),p:(h-r)/(s-r)}}
const season=()=>{if(sov!=='auto')return sov;const m=new Date().getMonth();return m===11||m<2?'winter':m<5?'spring':m<8?'summer':'autumn'};
const WMO=c=>c===0?[.05,0,0,0,'Clear']:c===1?[.25,0,0,0,'Mostly clear']:c===2?[.5,0,0,0,'Partly cloudy']:c===3?[.9,0,0,0,'Overcast']:c===45||c===48?[.8,0,0,.85,'Fog']
  :c>=51&&c<=57?[.85,.3,0,.1,'Drizzle']:c===61||c===80?[.9,.5,0,0,'Light rain']:c===63||c===81?[.95,.75,0,0,'Rain']:c===65||c===66||c===67||c===82?[1,1,0,0,'Heavy rain']
  :c>=71&&c<=77||c===85||c===86?[.9,0,c===75||c===86?1:c===71||c===85?.5:.75,0,'Snow']:c>=95?[1,1,0,0,'Thunderstorm']:[.5,0,0,0,'Cloudy'];
const PRE={clear:[.05,0,0,0],clouds:[.88,0,0,0],rain:[.95,.75,0,0],snow:[.9,0,.8,0],fog:[.8,0,0,.85]};
function wTarget(){const v=wov!=='live'?PRE[wov]:wxd&&city?WMO(wxd.code):[.25,0,0,0];return{cloud:v[0],rain:v[1],snow:v[2],fog:v[3]}}
let L={sun:1,gold:0,p:.5},W={cloud:.25,rain:0,snow:0,fog:0},mood=hx('#ffad5c');

/* ===== sky & window view ===== */
let skyBot=[200,220,240];
function sky(x,y,w,h){const s=L.sun,g=L.gold*(1-W.cloud*.6),c=W.cloud;
  let top=mx('#0b1330','#4f9be0',s),bot=mx('#283059','#cfe9ff',s);top=mx(top,'#46508f',g*.45);bot=mx(bot,'#ffab78',g*.85);
  top=mx(top,mx('#181d2a','#8f9aae',s),c*.85);bot=mx(bot,mx('#2c3244','#c6ccd6',s),c*.85);
  skyBot=bot;const gr=cx.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,css(top));gr.addColorStop(1,css(bot));cx.fillStyle=gr;cx.fillRect(x,y,w,h)}
function bodies(x,y,w,h){const s=L.sun,c=W.cloud,na=(1-s)*(1-c);
  if(na>.02){cx.fillStyle='#fff';for(const st of STARS){cx.globalAlpha=na*(.4+.4*Math.sin(T*1.7+st[2]));cx.fillRect(x+st[0]*w,y+st[1]*h*.55,.5,.5)}
    const mx2=x+w*.72,my=y+h*.2,mr=Math.max(3,w*.035),ma=cl(1-s*2)*(1-c*.85);cx.globalAlpha=1;glow(mx2,my,mr*5,'rgba(255,236,190,.9)',ma*.45);cx.globalAlpha=ma*.16;disc(mx2,my,mr,'#f6eed6');cx.globalAlpha=ma;cx.fillStyle='#f6eed6';cx.beginPath();cx.arc(mx2,my,mr,-Math.PI/2,Math.PI/2);cx.ellipse(mx2,my,mr*.42,mr,0,Math.PI/2,-Math.PI/2,true);cx.fill();cx.globalAlpha=1}
  const sa=s*(1-c*.9);if(sa>.02){const p=cl(L.p,-.1,1.1),sx=x+w*(.12+.76*p),sy=y+h*(.62-.48*Math.sin(Math.PI*cl(p)));glow(sx,sy,w*.4,css(mx('#fff3d6','#ffb070',L.gold)),sa*.6);cx.globalAlpha=sa;disc(sx,sy,Math.max(3.5,w*.04),css(mx('#fff8e4','#ffd2a0',L.gold)));cx.globalAlpha=1}}
function clouds(x,y,w,h){const c=W.cloud,al=cl(c*1.05+.1);if(al<.03)return;const k=w/200,s=L.sun,dk=mx(mx('#262c40','#c3cad6',s),'#d9a090',L.gold*.35),lt=mx(mx('#3a4158','#f4f6fa',s),'#ffd2b0',L.gold*.5);
  for(const c2 of CLOUDS){const u=((c2.u+T*c2.s*(.5+c))%1.5)-.25,px=x+u*w,py=y+c2.v*h*.6,sc=k*(.75+c*.5);cx.save();cx.beginPath();cx.rect(px-70*sc,py-40*sc,140*sc,41.2*sc);cx.clip();
    for(const[col,off,f]of[[dk,0,1],[lt,-1.8,.8]])for(const p of c2.p){const qx=px+p[0]*sc,qy=py+(p[1]+off)*sc,r=p[2]*sc*f,g=cx.createRadialGradient(qx,qy,0,qx,qy,r);g.addColorStop(0,css(col,al));g.addColorStop(.62,css(col,al));g.addColorStop(1,css(col,0));cx.fillStyle=g;cx.fillRect(qx-r,qy-r,r*2,r*2)}cx.restore()}}
function skyline(key,x,y,w,h){const C=CITY[key]||(CITY[key]=gen(key.length*97+w,w,h)),s=L.sun;
  for(const Lr of [C.back,C.front]){const back=Lr===C.back;for(const b of Lr){let col=mx(b.n,b.d,s);if(back)col=mx(col,skyBot,.4);const top=y+h-b.h,bx=x+b.x;R(bx,top,b.w,b.h+1,css(col));R(bx,top,b.w,.8,'rgba(0,0,0,.12)');
    if(!back&&b.t){const tc=css(mx(col,[0,0,0],.18));R(bx+b.w*.25,top-3.2,4,2.6,tc);R(bx+b.w*.25+.4,top-.6,.4,.6,tc);R(bx+b.w*.25+3.2,top-.6,.4,.6,tc)}
    if(!back&&b.a){line([[bx+b.w*.7,top],[bx+b.w*.7,top-5]],css(mx(col,[0,0,0],.25)),.35);if(s<.5){cx.globalAlpha=(1-s*2)*(.5+.5*Math.sin(T*2+b.x));disc(bx+b.w*.7,top-5,.45,'#ff5a4a');cx.globalAlpha=1}}
    for(const q of b.win){const lit=(1-s)*q[3]*(back?.5:1);if(lit>.03&&Math.sin(T*.15+q[2])>-.92){cx.globalAlpha=lit;R(bx+q[0],top+q[1],1,1,q[4]?'#ffd48a':'#9fd0ff')}else if(s>.3){cx.globalAlpha=s*.45;R(bx+q[0],top+q[1],1,1,'#86a8c4')}}cx.globalAlpha=1}}
  for(const t of C.trees)disc(x+t[0],y+h-t[1]*.4,t[1],css(mx(t[2]?'#1c2a22':'#203026',t[2]?'#5d8a4e':'#76a35e',s)))}
function precip(x,y,w,h){const s=L.sun;
  const n=DROPS.length*W.rain|0;if(n){const col=mx('#c4d2f5','#ffffff',s);for(const near of[false,true]){cx.strokeStyle=css(col,near?.55:.28);cx.lineWidth=near?.45:.3;cx.beginPath();for(let i=0;i<n;i++){const d=DROPS[i];if(d.n!==near)continue;const len=d.l*(near?1.25:.7),yy=y+d.y*h-6,xx=x+((((d.x-d.y*.18*h/w)%1)+1)%1)*w;cx.moveTo(xx,yy);cx.lineTo(xx-len*.2,yy+len)}cx.stroke()}}
  const m=SNOW.length*W.snow|0;for(let i=0;i<m;i++){const f=SNOW[i];cx.globalAlpha=.9;disc(x+(f.x+Math.sin(T*.8+f.p)*.02)*w,y+f.y*h,f.r*w/100,'#eef3ff')}cx.globalAlpha=1;
  if(W.fog>.02){cx.fillStyle=css(mx('#3a4052','#d7dbe2',s),W.fog*.7);cx.fillRect(x,y+h*.25,w,h*.75);cx.fillStyle=css(mx('#3a4052','#d7dbe2',s),W.fog*.35);cx.fillRect(x,y,w,h*.25)}
  if(W.rain>.08)for(const g of GLASS){cx.globalAlpha=W.rain*.14;R(x+g.u*w,y+g.v*h-7,.5,7,'#d4e2ff');cx.globalAlpha=W.rain*.6;R(x+g.u*w,y+g.v*h,.5,1.2,'#d4e2ff')}cx.globalAlpha=1}
function view(x,y,w,h,key){cx.save();cx.beginPath();cx.rect(x,y,w,h);cx.clip();sky(x,y,w,h);bodies(x,y,w,h);clouds(x,y,w,h);skyline(key,x,y,w,h);precip(x,y,w,h);cx.restore()}
function ambient(hole){const s=L.sun;let a=mx('#3f3b5a','#ffffff',s);a=mx(a,'#ffd0a8',L.gold*.45);a=mx(a,'#c4c8d4',W.cloud*s*.45);a=mx(a,'#5a5472',DK*.42);
  cx.save();cx.globalCompositeOperation='multiply';cx.fillStyle=css(a);cx.beginPath();cx.rect(0,0,P,Q);cx.rect(hole[0],hole[1],hole[2],hole[3]);cx.fill('evenodd');cx.restore()}
function spill(x,w,y0,dx){const a=L.sun*(1-W.cloud*.75)*.2;if(a<.01)return;cx.save();cx.globalCompositeOperation='lighter';cx.globalAlpha=a;poly([[x,y0],[x+w,y0],[x+w+dx,Q],[x+dx,Q]],css(mx('#fff4dc','#ffc690',L.gold)));cx.restore()}

