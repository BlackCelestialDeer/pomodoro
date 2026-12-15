/* ===== props ===== */
function steam(x,y){for(let i=0;i<5;i++){const k=(T*5+i*3.6)%18;cx.globalAlpha=.28*(1-k/18);disc(x+Math.sin(k*.45+T+i)*1.6,y-k,.6,'#f4f0ff')}cx.globalAlpha=1}
function mug(x,b,c='#e9e4dc'){rr(x,b-9,8,9,1,c);line([[x+8,b-7.5],[x+10.2,b-7],[x+10.2,b-3.5],[x+8,b-3]],c,1.3);R(x+1,b-9,6,1.4,'#4a2e22');steam(x+4,b-11)}
function plantTall(x,b){rr(x-6,b-13,12,13,2.5,'#e8e3dc');R(x-6,b-13,12,1.2,'#f6f2ec');line([[x,b-13],[x-1,b-40]],'#5a4a3a',.8);
  const lv=[[-1,-40,-.4],[4,-36,.7],[-5,-33,-.9],[5,-29,.9],[-5,-25,-.8],[3,-22,.6],[-2,-45,-.1]];lv.forEach((l,i)=>ell(x+l[0],b+l[1],3.4,5.4,i%2?'#3f6e44':'#4f8250',l[2]+Math.sin(T*.6+i)*.04))}
const DC={F:'#e9cd99',D:'#d3ae72',L:'#f7e9c9',N:'#3b2519',E:'#24160f'};
function fluff(x,y,rx,ry,c,n,sd){ell(x,y,rx,ry,c);for(let i=0;i<n;i++){const a=Math.PI*(1.05+.9*i/(n-1)),r=Math.min(rx,ry)*(.36+.1*Math.sin(i*2.3+sd));disc(x+Math.cos(a)*rx*.9,y+Math.sin(a)*ry*.9,r,c)}}
function curls(x,y,rx,ry,sd){cx.save();cx.globalAlpha=.45;cx.strokeStyle=DC.D;cx.lineWidth=.35;for(let i=0;i<8;i++){const a=i*2.4+sd,k=.25+.6*((i*.37+sd*.13)%1);cx.beginPath();cx.arc(x+Math.cos(a)*rx*k,y+Math.sin(a)*ry*k,.8,0,4.5);cx.stroke()}cx.restore()}
function ear(x,y,len,perk){cx.save();cx.translate(x,y);cx.rotate(.25-perk*.55);ell(0,len*.45,2.6,len*.55,DC.D);for(let i=0;i<4;i++)disc(Math.sin(i*1.7)*1.1,len*(.2+i*.22),1.5,DC.D);cx.restore()}
function head(eyes,perk){fluff(0,0,6.6,6.2,DC.F,8,1);fluff(-.5,-5,4.4,2.8,DC.F,6,2);fluff(-5.8,2.4,4.2,3.4,DC.L,6,3);
  disc(-9.4,1,1.25,DC.N);disc(-9.8,.6,.35,'rgba(255,255,255,.35)');line([[-8.6,3.6],[-6.6,4.2]],DC.D,.4);
  if(eyes==='closed')line([[-4.3,-1.2],[-2.2,-.9]],DC.E,.55);else{disc(-3.2,-1.4,1.05,DC.E);disc(-3.5,-1.8,.35,'rgba(255,255,255,.7)')}
  ear(2.6,-1,10-perk*3.5,perk);curls(0,-1,5,4.5,4)}
function acc(x,y){const sea=season();
  if(sea==='winter'){rr(x-4.5,y-1.6,9,3.2,1.5,'#b8323a');for(let i=0;i<3;i++)R(x-3.5+i*3,y-1.6,1,3.2,'#f1e4d0');rr(x+1,y,2.6,6,1,'#b8323a');R(x+1,y+3.5,2.6,1,'#f1e4d0')}
  else if(sea==='summer')poly([[x-4.2,y-1],[x+4.2,y-1],[x+.6,y+4.5]],'#3f7cc4');
  else if(sea==='autumn'){poly([[x-4.2,y-1],[x+4.2,y-1],[x+.6,y+4.5]],'#d0892f');line([[x-2.5,y],[x+2,y+3]],'#a8641c',.4)}
  else{rr(x-4,y-1,8,1.6,.8,'#e85d75');for(let i=0;i<5;i++)ell(x+2+Math.cos(i*1.26)*1.2,y+.8+Math.sin(i*1.26)*1.2,.8,.5,'#fff0f4',i*1.26);disc(x+2,y+.8,.5,'#ffd166')}}
function tail(x,y,rot){cx.save();cx.translate(x,y);cx.rotate(rot);fluff(5,0,6,2.8,DC.F,4,7);cx.restore()}
function dLie(eyes,lift,br,thump){tail(14,-4,thump?Math.sin(T*14)*.5:Math.sin(T*.8)*.15);
  fluff(2,-6-br/2,14,6.4+br,DC.F,11,4);fluff(10,-6,6.6,5.8,DC.F,6,5);curls(2,-6,12,4,1);fluff(-11,-1.9,5.4,2.1,DC.L,5,6);acc(-8,-7.5);
  cx.save();cx.translate(-14,-7-lift*5);cx.rotate(lift?-.12:.12);head(eyes,lift);cx.restore()}
function dSit(eyes,tilt,wag,hop){cx.translate(0,hop);tail(8,-5,-.9+wag*.15);
  fluff(5,-5,6.8,5.2,DC.F,6,5);fluff(0,-11,7.6,10.4,DC.F,10,4);fluff(-3,-12,4,6.4,DC.L,6,8);curls(0,-11,6,8,2);
  rr(-6.8,-10,3.4,10,1.5,DC.F);rr(-2.4,-10,3.4,10,1.5,DC.F);fluff(-5,-.9,2.6,1.4,DC.L,3,1);fluff(-.6,-.9,2.6,1.4,DC.L,3,2);acc(-2.5,-17.5);
  cx.save();cx.translate(-2,-24);cx.rotate(tilt);head(eyes,0);cx.restore()}
function dStand(eyes,walk,down,wag){const ph=T*9;
  for(const[lx,o]of[[-9,1],[7,-1]])rr(lx+(walk?Math.sin(ph+o)*1.8:0)-1.6,-9,3.2,9,1.4,DC.D);
  tail(11,-14,-1+wag*.15);fluff(0,-12,13,6.6,DC.F,11,4);curls(0,-12,11,4,3);
  for(const[lx,o]of[[-6,-1],[9,1]])rr(lx+(walk?Math.sin(ph+o)*1.8:0)-1.7,-9,3.4,9,1.4,DC.F);acc(-9,-15);
  cx.save();cx.translate(-13,down?-9:-20);cx.rotate(down?.55:-.05);head(eyes,0);cx.restore()}
function dBow(){tail(11,-17,-1.2+Math.sin(T*12)*.15);rr(7,-12,3.4,12,1.4,DC.F);rr(10.5,-12,3.4,12,1.4,DC.D);
  cx.save();cx.translate(1,-9);cx.rotate(-.45);fluff(0,0,11,6,DC.F,10,4);curls(0,0,9,4,5);cx.restore();fluff(-13,-1.4,7,1.8,DC.L,5,6);acc(-9,-6);
  cx.save();cx.translate(-14,-7);head('open',0);cx.restore()}
function zz(pg){cx.fillStyle='rgba(255,255,255,.75)';for(let i=0;i<3;i++){const k=(T*.45+i/3)%1;cx.globalAlpha=(1-k)*.7*Math.min(1,k*5);cx.font=`600 ${(2.6+k*2.4)*(1+pg*.5)}px Inter,sans-serif`;cx.fillText('z',-18+k*7,-16-k*13)}cx.globalAlpha=1}
function leashFloor(x,b){cx.strokeStyle='#c0392b';cx.lineWidth=.9;cx.beginPath();cx.ellipse(x,b-1.2,4,1.2,0,0,7);cx.stroke();line([[x+4,b-1.2],[x+12,b-.8],[x+16,b-1.4]],'#c0392b',.9);rr(x+15,b-2.2,2.2,1.6,.5,'#8a8f9e')}
const D={x:92,b:162,f:-1,pose:'sleep',ph:'',hold:0,carry:false,leash:false,pet:0,pets:0,hearts:[],lm:''};
const PH={short:{stretch:[null,'stretch',2.6,'sit'],sit:[null,'sit',12,'window'],window:['win','look',18,'bowl'],bowl:['drink','drink',6,'home'],home:['home','sit',14,'window']},
  long:{stretch:[null,'stretch',2.6,'fetch'],fetch:['fetch','walk',2.2,'bring'],bring:['bring','sit',.8,'wait'],wait:['bring','sitL',14,'lwin'],lwin:['win','look',14,'wait']}};
function dogStep(dt){
  if(D.lm!==mode){if(mode!=='focus')D.pets=0;D.lm=mode;D.ph=mode==='focus'?'':'stretch';D.hold=0;if(mode==='focus'){D.carry=false;D.leash=false}}
  if(D.pet>0)D.pet-=dt;
  let tx,pose;
  const sp=SP();if(mode==='focus'){tx=sp.home;pose=running&&left()<=6e4?'lift':!running&&remain<dur('focus')?'peek':'sleep'}
  else{const ph=PH[mode][D.ph]||PH[mode].stretch;tx=ph[0]==null?D.x:sp[ph[0]];pose=ph[1]}
  const dx=tx-D.x;
  if(Math.abs(dx)>.6*(sp.v||1)&&!rm){const mv=Math.min(Math.abs(dx),24*dt*(sp.v||1));D.x+=Math.sign(dx)*mv;D.wp=(D.wp||0)+mv;D.f=Math.sign(dx);D.pose='walk'}
  else{if(rm)D.x=tx;D.f=-1;D.pose=pose;
    if(mode!=='focus'){const ph=PH[mode][D.ph];if(ph){D.hold+=dt;if(D.hold>=ph[2]){D.hold=0;if(D.ph==='fetch')D.carry=true;if(D.ph==='bring'){D.carry=false;D.leash=true}D.ph=ph[3]}}}}
  D.st=D.pose==='sleep'?(D.st||0)+dt:0;
  D.b=lay==='img'?(Math.abs(D.x-sp.home)<60?724:748):Math.abs(D.x-sp.home)<22?162:163.5;
  for(const h of D.hearts)h.t+=dt;D.hearts=D.hearts.filter(h=>h.t<1.6)}
function drawDog(){cx.save();cx.translate(D.x,D.b);if(D.f>0)cx.scale(-1,1);const pg=mode==='focus'&&running?1-left()/dur('focus'):0,happy=D.pet>0;
  ell(0,0,D.pose==='sleep'||D.pose==='lift'||D.pose==='peek'?0:14,1.6,'rgba(0,0,0,.18)');
  switch(D.pose){
    case'sleep':dLie(happy?'open':'closed',happy?1:0,Math.sin(T*(1.5-pg*.7))*(.35+pg*.15),happy);if(!happy)zz(pg);break;
    case'lift':dLie('open',1,Math.sin(T*1.5)*.3,happy);break;
    case'peek':dLie('one',0,Math.sin(T*1.3)*.3,happy);break;
    case'sit':case'sitL':dSit(T%4>.16?'open':'closed',Math.sin(T*.7)*.09,Math.sin(T*(happy||D.pose==='sitL'?17:11)),D.pose==='sitL'?-Math.abs(Math.sin(T*4.6))*2:0);break;
    case'look':dSit('open',-.35+Math.sin(T*.5)*.05,Math.sin(T*5)*.5,0);break;
    case'stretch':dBow();break;
    case'drink':dStand('closed',false,true,Math.sin(T*6)*.4);break;
    default:dStand('open',true,false,Math.sin(T*12));if(D.carry)line([[-19,-15],[-21,-8],[-17,-4],[-14,-9]],'#c0392b',.9)}
  cx.restore()}
let PK=0;
function peekDog(x,k){if(PK<.02)return;const sc=1.7*Math.max(.8,k/.75*.75+.25);cx.save();cx.translate(x,Q+6+34*(1-PK));cx.scale(sc,sc);fluff(0,-6,8,9,DC.F,8,4);curls(0,-6,6,6,2);acc(-2,-12.5);cx.save();cx.translate(-1,-17);cx.rotate(-.12+Math.sin(T*.8)*.08);head(T%4>.16||D.pet>0?'open':'closed',D.pet>0?1:0);cx.restore();cx.restore();
  const py=Q+1-9*PK;fluff(x-16,py,4,2.4,DC.L,4,1);fluff(x-5,py+.5,4,2.4,DC.L,4,2)}
function hearts(){for(const h of D.hearts){if(h.t<0)continue;const a=1-h.t/1.6,y=h.y-h.t*14,x=h.x+Math.sin(h.t*4)*1.5,s=h.s*1.4;cx.globalAlpha=a;disc(x-s*.5,y,s*.6,'#ff6f91');disc(x+s*.5,y,s*.6,'#ff6f91');poly([[x-s*1.05,y+.2*s],[x+s*1.05,y+.2*s],[x,y+s*1.3]],'#ff6f91');cx.globalAlpha=1}}
function codeLines(x,y,w,h,lh){cx.save();cx.beginPath();cx.rect(x,y,w,h);cx.clip();R(x,y,w,h,'#0d1322');R(x,y,w*.16,h,'#0a0f1c');const tot=LINES.length*lh,off=(T*lh*.7)%tot;
  for(let i=0;i<LINES.length;i++){let ly=y+3+i*lh-off;if(ly<y-lh)ly+=tot;if(ly>y+h)continue;R(x+w*.04,ly,w*.06,lh*.38,'#26304a');let sx=x+w*.2+LINES[i].ind*lh/5;for(const s of LINES[i].s){R(sx,ly,s[0]*lh/5,lh*.38,s[1]);sx+=(s[0]+2)*lh/5}}
  if((T*1.6|0)%2)R(x+w*.48,y+h*.62,.6,lh*.6,'#c0caf5');cx.restore()}
function game(x,y,w,h){cx.save();cx.beginPath();cx.rect(x,y,w,h);cx.clip();const g=cx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#1b1140');g.addColorStop(1,'#4a2a7a');cx.fillStyle=g;cx.fillRect(x,y,w,h);
  disc(x+w*.78,y+h*.26,h*.13,'#ff9ec7');glow(x+w*.78,y+h*.26,h*.4,'rgba(255,120,190,1)',.35);
  for(let L2=0;L2<2;L2++){const sp=(T*(6+L2*10))%(w*.5),c=L2?'#3b2a72':'#2b1f5a';for(let i=-1;i<4;i++){const bx=x+i*w*.5-sp,hh=h*(.28+L2*.1);poly([[bx,y+h*.78],[bx+w*.25,y+h*.78-hh],[bx+w*.5,y+h*.78]],c)}}
  R(x,y+h*.78,w,h*.22,'#1a1238');const gs=(T*30)%10;for(let i=-1;i<w/10+1;i++)R(x+i*10-gs,y+h*.78,5,1,'#7b5cff');
  const hx2=x+w*.28,jy=y+h*.78-Math.abs(Math.sin(T*2.6))*h*.28;rr(hx2-3.5,jy-8,7,8,1.5,'#ffd166');R(hx2+.5,jy-6,1.4,1.4,'#1b1140');
  for(let i=0;i<5;i++){const cxp=x+((i*w*.27-T*22)%(w*1.35)+w*1.35)%(w*1.35)-w*.1,cy=y+h*(.42+Math.sin(i*1.7)*.08);disc(cxp,cy,1.8,'#ffd166');glow(cxp,cy,5,'rgba(255,209,102,1)',.3)}
  const ex=x+((w*.9-T*16)%(w*1.2)+w*1.2)%(w*1.2)-w*.1;poly([[ex,y+h*.78],[ex+5,y+h*.78-7],[ex+10,y+h*.78]],'#ef476f');
  for(let i=0;i<3;i++)disc(x+5+i*5,y+5,1.6,'#ef476f');rr(x+w-34,y+3.5,30,3,1.5,'rgba(255,255,255,.2)');rr(x+w-34,y+3.5,30*(.4+.3*Math.sin(T*.5)+.3),3,1.5,'#06d6a0');cx.restore()}
function idleTV(x,y,w,h){const g=cx.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,'#283a5c');g.addColorStop(1,'#c97a7e');cx.fillStyle=g;cx.fillRect(x,y,w,h);cx.save();cx.beginPath();cx.rect(x,y,w,h);cx.clip();
  glow(x+w*(.5+.3*Math.sin(T*.3)),y+h*(.45+.2*Math.cos(T*.25)),h*.9,'rgba(255,230,210,.9)',.14);ell(x+w*.5,y+h*1.05,w*.7,h*.32,'rgba(20,24,40,.35)');cx.restore();cx.fillStyle=`rgba(10,8,20,${(1-L.sun)*.6})`;cx.fillRect(x,y,w,h)}
function drawScreen(idleFn){const[x,y,w,h]=SCN[theme].scr;if(theme==='code'&&mode!=='focus')game(x,y,w,h);else if(vidOn())R(x,y,w,h,'#000');else idleFn(x,y,w,h)}
function screenGlow(){const[x,y,w,h]=SCN[theme].scr,brk=theme==='code'&&mode!=='focus';const col=brk?'rgba(150,110,255,1)':vidOn()?(yState===1?'rgba(170,195,255,1)':'rgba(110,120,150,1)'):theme==='code'?'rgba(90,140,255,1)':'rgba(220,150,170,1)';glow(x+w/2,y+h/2,w*1.15,col,.12+(1-L.sun)*.22)}
function moodWash(x,y,rx,a){const m=css(mood);glow(x,y,rx,m,a*(.4+.5*(1-L.sun)))}

/* ===== seasonal ===== */
function candles(x,b){for(const[dx,hh]of[[0,10],[6,7],[11,12]]){rr(x+dx,b-hh,4.5,hh,1,'#f3ead8');R(x+dx+2.1,b-hh-1.4,.4,1.4,'#3a2a1a')}}
function candleLight(x,b){for(const[dx,hh]of[[0,10],[6,7],[11,12]]){const f=Math.sin(T*9+dx)*.25;ell(x+dx+2.25,b-hh-2.6+f*.3,.9,1.7,'#ffd27a');glow(x+dx+2.25,b-hh-2.5,9,'rgba(255,180,90,1)',.35)}}
function vaseFlowers(x,b,kind){rr(x-4,b-12,8,12,3,kind==='autumn'?'#cdb89a':'#e9e4dc');
  if(kind==='spring'){const C=['#e85d75','#ffb547','#f48fb1','#e85d75','#ffd166'];C.forEach((c,i)=>{const a=-.6+i*.3,tx=x+Math.sin(a)*8,ty=b-24+Math.abs(a)*4;line([[x,b-11],[tx,ty]],'#5f9a55',.7);ell(tx,ty-1.4,1.7,2.4,c,a);})}
  else if(kind==='summer'){[[-6,-24],[0,-28],[6,-23]].forEach(([dx,dy],i)=>{line([[x,b-11],[x+dx,b+dy]],'#5f9a55',.8);for(let k=0;k<10;k++){const a=k/10*6.28;ell(x+dx+Math.cos(a)*2.6,b+dy+Math.sin(a)*2.6,1.3,.6,'#ffc83d',a)}disc(x+dx,b+dy,1.8,'#6b4422')})}
  else if(kind==='autumn'){[[-5,-30,-.2],[0,-34,0],[5,-29,.2]].forEach(([dx,dy,a])=>{line([[x,b-11],[x+dx,b+dy+6]],'#a38a6a',.6);ell(x+dx,b+dy+1,1.8,6,'#e8d7b8',a)})}}
function pumpkins(x,b){[[0,4.5,'#e07a2e'],[8,3.4,'#f0a04b']].forEach(([dx,r,c])=>{ell(x+dx,b-r*.8,r*1.25,r*.85,c);line([[x+dx,b-r*1.6],[x+dx+.6,b-r*2.1]],'#5a4a2a',.7)})}
function tree(x,b){rr(x-4,b-6,8,6,1,'#c9b8a4');for(let i=0;i<4;i++){const t=b-42+i*8,wd=4+i*3.4;poly([[x,t],[x-wd,t+12],[x+wd,t+12]],i%2?'#2f5a3a':'#356340')}}
const LC=['#ffcf6a','#ff8a7a','#8ad4ff','#b6ff9a'];
function treeLights(x,b){for(let i=0;i<12;i++){const ly=b-38+i*2.6,lx=x+Math.sin(i*2.4)*(2+i*.9),on=.5+.5*Math.sin(T*1.6+i*1.3);disc(lx,ly,.75,LC[i%4]);glow(lx,ly,5,LC[i%4],.22*on)}poly([[x,b-45],[x-1.6,b-41],[x+1.6,b-41]],'#ffd76a');glow(x,b-43,7,'rgba(255,215,106,1)',.3)}
function stringLights(x,y,w){line([[x,y],[x+w*.25,y+3],[x+w*.5,y+1],[x+w*.75,y+3.5],[x+w,y]],'rgba(40,36,30,.6)',.4);for(let i=0;i<=14;i++){const u=i/14,ly=y+Math.sin(u*Math.PI*4)*1.4+1.8,lx=x+u*w,on=.65+.35*Math.sin(T*1.4+i*1.9);disc(lx,ly,.8,'#ffd99a');glow(lx,ly,6,'rgba(255,190,110,1)',.25*on)}}

function shelfSeason(x,b){const sea=season();cx.save();cx.translate(x,b);cx.scale(.55,.55);if(sea==='winter'){rr(-4,-12,8,12,3,'#e9e4dc');line([[0,-12],[-3,-24]],'#5a3a2a',.8);line([[0,-12],[3,-22]],'#5a3a2a',.8);disc(-3,-24,1.6,'#c0392b');disc(3,-22,1.6,'#c0392b');disc(1,-18,1.3,'#c0392b')}else vaseFlowers(0,0,sea);cx.restore()}
function deskSeason(x,b){const sea=season();if(sea==='winter'){rr(x-3,b-9,6,9,1,'#f3ead8');R(x-.2,b-10.4,.4,1.4,'#3a2a1a')}else if(sea==='autumn')pumpkins(x-4,b);else if(sea==='spring'){rr(x-3,b-6,6,6,1.5,'#e3ddd4');for(let i=0;i<3;i++){line([[x,b-6],[x-2+i*2,b-12]],'#5f9a55',.6);ell(x-2+i*2,b-13,1.3,1.8,['#e85d75','#ffd166','#f48fb1'][i])}}else{rr(x-3,b-7,6,7,1.5,'#d9a06a');disc(x,b-9,2.6,'#6fa860');for(let i=0;i<4;i++)ell(x-1.6+i*1.1,b-11.4,.5,1.2,'#e9f5d8')}}
function deskSeasonLight(x,b){if(season()==='winter'){const f=Math.sin(T*9)*.25;ell(x,b-12+f*.3,.9,1.7,'#ffd27a');glow(x,b-12,12,'rgba(255,180,90,1)',.4)}}
function shelfLights(){if(season()!=='winter')return;line([[16,45],[29,47.5],[42,45.6],[55,47.8],[68,45]],'rgba(40,36,30,.6)',.35);for(let i=0;i<=8;i++){const u=i/8,lx=16+u*52,ly=45+Math.abs(Math.sin(u*Math.PI*4))*2.4+.6,on=.65+.35*Math.sin(T*1.4+i*1.9);disc(lx,ly,.7,'#ffd99a');glow(lx,ly,5,'rgba(255,190,110,1)',.25*on)}}

