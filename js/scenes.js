/* ===== scenes ===== */
const WIN={room:[20,18,98,90],code:[214,16,88,70]};
const LAYS={
  img:{P:1536,Q:1024,room:{sp:{home:1045,win:440,drink:1190,fetch:-260,bring:1215,leash:1150,v:5}},code:{}},
  wide:{P:320,Q:180,room:{W:[0,0,1],T:[0,0,1],F:[0,0,1],Lp:[0,0,1],fy:146,plant:166,pump:150,bowl:22,sp:{home:92,win:56,drink:36,fetch:-30,bring:78,leash:58}},code:{W:[0,0,1],S:[0,0,1],A:[0,0,1],K:[0,0,1],peek:292,print:1}},
  square:{P:240,Q:213,room:{W:[4,4,.9],T:[-27,53.4,.86],F:[0,33,1],Lp:[-19,33,1],fy:179,plant:10,pump:150,bowl:30,sp:{home:92,win:62,drink:44,fetch:-30,bring:80,leash:60}},code:{W:[52,4,.6],S:[-1,17,.7],A:[37.4,18,.7],K:[17,32.5,.72],print:1,under:1,floor:183,F:[46.4,75.4,.8],sp:{home:92,win:92,drink:92,fetch:-110,bring:112,leash:72}}},
  tall:{P:180,Q:320,room:{W:[-17,-12,1.45],T:[-218,100,1.28],F:[-20,141,1],Lp:null,fy:287,plant:175,pump:150,bowl:30,sp:{home:92,win:58,drink:44,fetch:-40,bring:80,leash:60}},code:{W:[-245,-6.8,1.3],S:[1,97,.7],A:[61.2,109.6,.6],K:[8,143,.55],print:1,under:1,floor:262,F:[20.6,176.6,.7],sp:{home:92,win:92,drink:92,fetch:-110,bring:112,leash:72}}}};
let lay='wide',OX=0,OY=0;const LY=()=>LAYS[lay][theme],SP=()=>(LY().under&&LY().sp)||LAYS[lay].room.sp;
const G=g=>{cx.save();cx.translate(g[0]+OX,g[1]+OY);cx.scale(g[2],g[2])},GE=()=>cx.restore();
const tr=(g,x,y)=>[g[0]+OX+x*g[2],g[1]+OY+y*g[2]];
let DK=0;
function curtainGap(){const[WX,,WW]=WIN.room,cw=14+DK*WW*.42;return[Math.max(WX,WX-16+cw),Math.min(WX+WW,WX+WW+16-cw),cw]}
function heavyCurtains(){const[WX,WY,WW,WH]=WIN.room,cw=14+DK*WW*.42,y0=8,h=138;
  for(const side of[0,1]){const x0=side?WX+WW+16-cw:WX-16;R(x0,y0,cw,h,'#1f1e23');for(let i=1.5;i<cw-1;i+=3.2)R(x0+i,y0,1.2,h,'rgba(255,255,255,.045)');R(x0,y0,cw,1.2,'rgba(255,255,255,.06)');R(x0,y0+h-2,cw,2,'rgba(0,0,0,.12)')}
  R(WX-20,y0-2,WW+40,1.6,'#2b2b30')}
function room(){
  const sea=season(),[WX,WY,WW,WH]=WIN.room,S2='#2b2b30',ly=LY(),sp=SP();
  R(0,0,P,Q,'#ddd4c8');R(0,0,P,6,'rgba(0,0,0,.04)');
  G(ly.T);R(178,-600,600,746,'#b8664c');{const pg=cx.createLinearGradient(178,0,320,0);pg.addColorStop(0,'rgba(0,0,0,.07)');pg.addColorStop(.06,'rgba(0,0,0,0)');cx.fillStyle=pg;cx.fillRect(178,-600,600,746)}GE();
  G(ly.W);view(WX,WY,WW,WH,'room');
  R(WX-2,WY-2,WW+4,2,S2);R(WX-2,WY+WH,WW+4,1.5,S2);R(WX-2,WY-2,2,WH+3.5,S2);R(WX+WW,WY-2,2,WH+3.5,S2);R(WX+WW/2-.8,WY,1.6,WH,S2);R(WX,WY+WH*.6,WW,1.3,S2);
  R(14,WY+WH+1.5,110,4.5,'#f2ede6');R(14,WY+WH+6,110,1.4,'rgba(0,0,0,.12)');
  cx.globalAlpha=.7;R(2,9,16,137,'#efe7dc');for(let i=3;i<16;i+=4)R(2+i,9,1.4,137,'#e2d8ca');R(121,9,14,137,'#efe7dc');for(let i=2;i<14;i+=4)R(121+i,9,1.4,137,'#e2d8ca');cx.globalAlpha=1;
  heavyCurtains();GE();
  const fy=ly.fy+OY;R(0,fy-2,P,2,'#f2ede6');R(0,fy,P,Q-fy,'#c9a27a');cx.globalAlpha=.22;for(let y=fy+6;y<Q;y+=6.5)R(0,y,P,.45,'#7a5438');cx.globalAlpha=1;
  {const fg=cx.createLinearGradient(0,fy,0,fy+28);fg.addColorStop(0,'rgba(60,35,20,.22)');fg.addColorStop(1,'rgba(60,35,20,0)');cx.fillStyle=fg;cx.fillRect(0,fy,P,28)}
  G(ly.T);ell(243,146.6,68,2.4,'rgba(0,0,0,.16)');R(184,146,2,3,S2);R(300,146,2,3,S2);rr(180,124,126,22,2,'#b07a4c');R(180,124,126,1.6,'#c69062');for(let x=184;x<304;x+=3)R(x,128,.8,16,'rgba(0,0,0,.07)');
  rr(196,49.5,96,55.75,1.8,'rgba(0,0,0,.25)');rr(195,48,96,55.75,1.8,'#141416');
  rr(212,118,62,5,2.5,'#1f1f22');for(let i=0;i<28;i++)R(215+i*2,119.6,.6,1.8,'#2c2c30');
  if(sea==='winter')candles(186,124);else vaseFlowers(190,124,sea);
  rr(286,113,8,11,3.5,'#e3ddd4');rr(295,117,7,7,3,'#9aa59a');GE();
  G(ly.F);const h0=sp.home;ell(h0,167,64,10,'#e9dfd0');ell(h0,167,56,8,'#e0d3c0');
  ell(ly.plant,146.4,9,1.5,'rgba(0,0,0,.16)');if(sea==='winter')tree(ly.plant,146);else plantTall(ly.plant,146);if(sea==='autumn')pumpkins(ly.pump,146);
  const bw=ly.bowl;ell(bw,163.6,7,1.5,'rgba(0,0,0,.16)');rr(bw-6.5,159.5,13,4,2,'#8796ad');ell(bw,159.9,5.2,1,'#a9d0f0');GE();
  if(ly.Lp){G(ly.Lp);ell(140.7,147,9,1.6,'rgba(0,0,0,.18)');R(140,40,1.4,106.5,S2);ell(140.7,146.5,8,1.8,S2);cx.strokeStyle=S2;cx.lineWidth=1.2;cx.beginPath();cx.moveTo(140.7,41);cx.quadraticCurveTo(140,26,118,50);cx.stroke();cx.fillStyle=S2;cx.beginPath();cx.arc(116,56,7,Math.PI,0);cx.fill();GE()}
  G(ly.F);ell(h0,167,33,3,'rgba(0,0,0,.2)');ell(h0,165,31,7.5,'#9b7f6b');ell(h0,163.5,27,6,'#b89a82');ell(h0,163,22,4.4,'#c8ad96');
  if(D.leash)leashFloor(sp.leash,165.5);drawDog();GE();
  const[g0,g1]=curtainGap(),wa=tr(ly.W,g0,WY),wb=tr(ly.W,g1,WY+WH);
  ambient([wa[0],wa[1],wb[0]-wa[0],wb[1]-wa[1]]);
  G(ly.T);drawScreen(idleTV);GE();
  const sl=tr(ly.W,g0+8*(1-DK),0)[0],sr=tr(ly.W,g1-8*(1-DK),0)[0];if(sr>sl)spill(sl,sr-sl,fy,40*ly.W[2]);
  G(ly.W);glow((g0+g1)/2,WY+WH,(g1-g0)*.8,'rgba(120,150,255,1)',(1-L.sun)*(1-W.cloud*.5)*.14);GE();
  const la=Math.max(cl((.72-L.sun)*1.5),DK*.85);
  if(la>0){if(ly.Lp){G(ly.Lp);ell(116,56.5,5,1,'#ffe8b8');glow(116,60,90,'rgba(255,186,110,1)',la*.45);GE()}G(ly.F);glow(h0+6,160,42,'rgba(255,186,110,1)',la*.38);GE()}
  G(ly.T);moodWash(243,76,92,.55+DK*.25);glow(243,124,70,css(mood),.25+.25*Math.max(1-L.sun,DK));screenGlow();
  if(yState===1&&vidOn()){disc(272,120.5,.55,'#9dffb4');glow(272,120.5,3,'rgba(157,255,180,1)',.4)}
  if(sea==='winter')candleLight(186,124);GE();
  if(sea==='winter'){G(ly.F);treeLights(ly.plant,146);GE();G(ly.W);cx.save();cx.beginPath();cx.rect(g0,WY-3,g1-g0,WH);cx.clip();stringLights(WX+2,WY+1,WW-4);cx.restore();GE()}
  G(ly.F);hearts();GE();
}
function code(){
  const[WX,WY,WW,WH]=WIN.code,brk=mode!=='focus',ly=LY(),S2='#2b2b30',bh=WH*.6*DK;
  R(0,0,P,Q,'#3d4b61');
  G(ly.W);view(WX,WY,WW,WH,'code');R(WX-2,WY-2,WW+4,2,S2);R(WX-2,WY+WH,WW+4,1.5,S2);R(WX-2,WY-2,2,WH+3.5,S2);R(WX+WW,WY-2,2,WH+3.5,S2);R(WX+WW/2-.8,WY,1.6,WH,S2);R(208,WY+WH+1.5,100,4,'#f2ede6');
  if(bh>.3){R(WX,WY,WW,bh,'#ece5d9');for(let y=WY+3;y<WY+bh-1;y+=3)R(WX,y,WW,.35,'rgba(0,0,0,.06)');R(WX-1,WY+bh-1.6,WW+2,1.6,'#cfc6b8');disc(WX+WW/2,WY+bh+1.6,.8,'#cfc6b8')}
  R(WX-4,WY-4,WW+8,2.4,'#e8e1d6');GE();
  G(ly.S);R(16,44,72,2.2,S2);[[20,10,'#4a6a8a'],[23.5,12,'#c97a5a'],[27,9,'#e3d6b8'],[30.5,11,'#3f5a4a']].forEach(b=>R(b[0],44-b[1],3,b[1],b[2]));shelfSeason(44,44);rr(54,37,9,7,1.5,'#e8e3dc');disc(58.5,34,3.4,'#4f8250');disc(55.5,32.5,2.6,'#3f6e44');disc(61.5,32,2.6,'#5a8f58');
  GE();if(ly.print){G(ly.A);rr(98,4,40,21,1,'#f6f2ec');rr(100,6,36,17,.5,'#2e3a5c');disc(126,11,3.2,'#e88a6a');poly([[100,23],[114,13],[127,23]],'#4a5a8a');GE()}
  const fy=ly.K[1]+OY+121.5*ly.K[2];
  if(ly.under){const ay=ly.K[1]+OY+158*ly.K[2],fl=ly.floor+OY,L0=tr(ly.K,22,0)[0],L1=tr(ly.K,294,0)[0];
    R(0,fl-2,P,2,'#2c384a');R(0,fl,P,Q-fl,'#5a4434');cx.globalAlpha=.25;for(let y=fl+6;y<Q;y+=6.5)R(0,y,P,.45,'#2a1c14');cx.globalAlpha=1;
    G(ly.F);const h0=SP().home;ell(h0,166,30,3,'rgba(0,0,0,.25)');ell(h0,164.5,28,7,'#46546e');ell(h0,163,24,5.4,'#5a6884');ell(h0,162.6,19,4,'#6b7997');if(D.leash)leashFloor(SP().leash,165.5);drawDog();GE();
    const dg=cx.createLinearGradient(0,fy,0,ay);dg.addColorStop(0,'#c08a5a');dg.addColorStop(1,'#a2703f');cx.fillStyle=dg;cx.fillRect(L0-4,fy,L1-L0+12,ay-fy);R(L0-4,fy,L1-L0+12,.8,'#d39c6a');R(L0-4,ay,L1-L0+12,3.2,'#7a4e30');R(L0-4,ay+3.2,L1-L0+12,.8,'rgba(0,0,0,.25)');R(L0,ay+3,3.4,fl-ay-3,'#6a4428');R(L1+4.6,ay+3,3.4,fl-ay-3,'#6a4428');ell(L0+1.7,fl,4,1,'rgba(0,0,0,.25)');ell(L1+6.3,fl,4,1,'rgba(0,0,0,.25)')}
  else{const dg=cx.createLinearGradient(0,fy,0,Q);dg.addColorStop(0,'#c08a5a');dg.addColorStop(1,'#8f5e3a');cx.fillStyle=dg;cx.fillRect(0,fy,P,Q-fy);R(0,fy,P,.8,'#d39c6a');cx.globalAlpha=.12;for(let i=0;i<12;i++){const y=fy+4+i*i*.75;if(y<Q)R(0,y,P,.4,'#5a3a22')}cx.globalAlpha=1}
  G(ly.K);
  ell(140,122,19,1.3,'rgba(0,0,0,.18)');line([[150,105],[156,114],[166,121.5]],'#1b1b1f',.55);R(136,104,8,18,S2);rr(124,119.5,32,2.5,1,S2);rr(72,28,136,78,2.5,'#111114');
  ell(58,121.8,10,1.3,'rgba(0,0,0,.18)');ell(222,121.8,10,1.3,'rgba(0,0,0,.18)');ell(301,121.8,6.5,1.1,'rgba(0,0,0,.16)');ell(32,121.8,7,1.2,'rgba(0,0,0,.16)');R(31.4,99,1.2,22.5,S2);ell(32,121.6,5,1,S2);cx.strokeStyle='#1e1e22';cx.lineWidth=1.6;cx.beginPath();cx.arc(32,100.5,6.6,Math.PI*1.02,Math.PI*1.98);cx.stroke();rr(24,99,4.4,9,2,'#1e1e22');rr(35.6,99,4.4,9,2,'#1e1e22');rr(50,96,16,25.5,2,'#2a2a2e');disc(58,103,2.4,'#18181b');disc(58,112.5,5,'#18181b');disc(58,112.5,3.6,'#232327');rr(214,96,16,25.5,2,'#2a2a2e');disc(222,103,2.4,'#18181b');disc(222,112.5,5,'#18181b');disc(222,112.5,3.6,'#232327');
  rr(92,133,118,16,3.5,'#3b3e47');R(94,133,114,.6,'rgba(255,255,255,.07)');ell(151,149.5,58,1.6,'rgba(0,0,0,.12)');rr(100,137,80,8,2,'#2d2d33');for(let r=0;r<3;r++)for(let i=0;i<17;i++)R(102.5+i*4.4+r*1.2,138.4+r*2.1,3.6,1.3,'#3c3c44');ell(196,142,5,1.2,'rgba(0,0,0,.15)');rr(192,135.5,8,6,3,'#2d2d33');R(195.6,136.5,.6,2,'#45454d');
  ell(80,146.3,6,1.2,'rgba(0,0,0,.16)');mug(76,146);deskSeason(54,150);
  const ca=ctrlA;if(ca>.02){cx.globalAlpha=ca;cx.save();cx.translate(244,142-(1-ca)*5);cx.scale(1.4,1.4);ell(-8,2,5,3.6,'#2b2d36',-.3);ell(8,2,5,3.6,'#2b2d36',.3);rr(-9,-2.5,18,6,3,'#2b2d36');R(-7,-.3,3,.9,'#8a8f9e');R(-6,-1.3,.9,3,'#8a8f9e');disc(6,-1,.9,'#ef476f');disc(8,.5,.9,'#06d6a0');disc(4,.5,.9,'#118ab2');disc(6,2,.9,'#ffd166');disc(-2,2,1.3,'#1a1b22');disc(2,2,1.3,'#1a1b22');cx.restore();cx.globalAlpha=1}
  ell(282,121.5,6,1.3,S2);line([[282,121],[288,105],[276,99]],S2,1.1);poly([[271,95],[281,95],[283,101],[269,101]],S2);
  rr(296,111,10,10.5,2,'#e8e3dc');disc(301,108,3.4,'#4f8250');disc(298,106,2.6,'#3f6e44');disc(304,105.5,2.6,'#5a8f58');GE();
  if(!ly.under)peekDog(ly.peek+OX,ly.K[2]);
  const wa=tr(ly.W,WX,WY+bh),wb=tr(ly.W,WX+WW,WY+WH);ambient([wa[0],wa[1],wb[0]-wa[0],wb[1]-wa[1]]);
  G(ly.K);drawScreen((x,y,w,h)=>codeLines(x,y,w,h,5));GE();
  G(ly.W);glow(WX+WW/2,WY+WH,WW*.7,'rgba(120,150,255,1)',(1-L.sun)*(1-W.cloud*.5)*.14*(1-DK*.6));GE();
  G(ly.K);moodWash(140,66,110,.6+DK*.25);glow(140,125,90,css(mood),.2+.2*Math.max(1-L.sun,DK));
  screenGlow();
  const la=Math.max(cl((.72-L.sun)*1.5),DK*.85);if(la>0){ell(276,101,6,.9,'#ffe8b8');glow(276,104,60,'rgba(255,190,120,1)',la*.45);glow(276,124,30,'rgba(255,190,120,1)',la*.3)}
  deskSeasonLight(54,150);if(yState===1&&vidOn()&&!brk){disc(58,119,.5,'#9dffb4');disc(222,119,.5,'#9dffb4')}GE();
  G(ly.S);shelfLights();GE();if(ly.under){G(ly.F);hearts();GE()}else hearts();
}
/* ===== painted room (New look) ===== */
const SQUAD=[[530,606],[842,604],[847,810],[522,810]];
const IMG={},IMGSCR=[527,619.5,317,178.3],IMGSCRF=[527,607,317,203],SGLASS=[1320,503,98,100];
const lcv=document.createElement('canvas');lcv.width=1536;lcv.height=1024;const lctx=lcv.getContext('2d');
function loadNew(){if(IMG.room)return;const L2=(k,s)=>{const i=new Image();i.src=s;IMG[k]=i};L2('room','assets/room.webp');L2('bed','assets/bedfront.png');L2('fg','assets/fg.webp');['walk','sitdown','sit','lie','stand'].forEach(k=>L2('d_'+k,`assets/d_${k}.png`));for(let i=0;i<6;i++)L2('fire'+i,`assets/fire${i}.jpg`)}
const ok=i=>i&&i.complete&&i.naturalWidth;
function ambCol(){const s=L.sun;let a=mx('#3f3b5a','#ffffff',s);a=mx(a,'#ffd0a8',L.gold*.45);a=mx(a,'#c4c8d4',W.cloud*s*.45);return mx(a,'#5a5472',DK*.42)}
const DS={walk:10,sitdown:5,sit:6,lie:8,stand:6};
function dfr(row,i){const im=IMG['d_'+row];if(!ok(im))return null;const n=DS[row],w=im.naturalWidth/n;return[im,((i%n)+n)%n*w,w,im.naturalHeight]}
const DGRP={walk:'W',drink:'W',sit:'S',sitL:'S',look:'S',sleep:'L',lift:'L',peek:'L',stretch:'L'};let dTr={g:'L',from:'L',t:-9};
function drawDogImg(){const happy=D.pet>0;let f;
  const g=DGRP[D.pose]||'W';if(g!==dTr.g){dTr={g,from:dTr.g,t:T}}const tt=T-dTr.t,sd=Math.floor(tt*12);
  if(dTr.from==='W'&&g!=='W'&&sd<5)f=dfr('sitdown',sd);
  else if(dTr.from==='L'&&g==='W'&&sd<5)f=dfr('sitdown',4-sd);
  else if(dTr.from==='S'&&g==='W'&&sd<5)f=dfr('sitdown',4-sd);
  else switch(D.pose){
    case'sleep':f=happy?dfr('lie',3):dfr('lie',Math.min(7,1+Math.floor(Math.max(0,tt-.4)*2.5)));break;
    case'lift':f=dfr('lie',3);break;
    case'peek':f=dfr('lie',4);break;
    case'stretch':f=dfr('lie',Math.max(0,7-Math.floor(D.hold*3)));break;
    case'sit':case'sitL':f=dfr('sit',Math.floor(T*(happy||D.pose==='sitL'?12:6)));break;
    case'look':f=dfr('sit',happy?Math.floor(T*12):0);break;
    case'drink':f=dfr('stand',Math.floor(T*(happy?12:6)));break;
    default:f=dfr('walk',Math.floor((D.wp||0)/13))}
  if(!f)return;const[im,sx,sw,sh]=f,sc=1.48,w=sw*sc,h=sh*sc;let bob=0;if(D.pose==='sitL')bob=-Math.abs(Math.sin(T*4.6))*8;
  cx.save();cx.translate(D.x,D.b+bob+2*sc);if(D.f>0)cx.scale(-1,1);ell(0,-4*sc,w*.3,7,'rgba(0,0,0,.2)');if(D.pose==='sleep')cx.scale(1,1+Math.sin(T*1.4)*.015);
  cx.drawImage(im,sx,0,sw,sh,-w/2,-h,w,h);if(D.carry&&D.pose==='walk')line([[-w*.36,-h*.55],[-w*.42,-h*.3],[-w*.32,-h*.12],[-w*.26,-h*.4]],'#c0392b',3);cx.restore();
  if(D.pose==='sleep'&&!happy&&(D.st||0)>3.2){cx.save();cx.scale(4,4);cx.translate(D.x/4-6,D.b/4-16);zz(mode==='focus'&&running?1-left()/dur('focus'):0);cx.restore()}}
function imgRoom(){
  const room=IMG.room;if(!ok(room)){R(0,0,P,Q,'#2a1d18');return}
  cx.save();cx.translate(114,57);cx.scale(4,4);const vw=92.5,vh=100;cx.beginPath();cx.rect(0,0,vw,vh);cx.clip();sky(0,0,vw,vh);bodies(0,0,vw,vh);clouds(0,0,vw,vh);precip(0,0,vw,vh);cx.restore();
  const main=cx;cx=lctx;cx.setTransform(1,0,0,1,0,0);cx.globalCompositeOperation='source-over';cx.globalAlpha=1;cx.clearRect(0,0,1536,1024);cx.drawImage(room,0,0);
  const sp=SP();if(D.leash){cx.save();cx.scale(4,4);leashFloor(sp.leash/4,744/4);cx.restore()}
  drawDogImg();if(Math.abs(D.x-sp.home)<60&&ok(IMG.bed))cx.drawImage(IMG.bed,915,712);if(ok(IMG.fg))cx.drawImage(IMG.fg,0,590);
  cx.save();cx.scale(4,4);hearts();cx.restore();
  cx.globalCompositeOperation='multiply';cx.fillStyle=css(ambCol());cx.fillRect(0,0,1536,1024);cx.globalCompositeOperation='destination-in';cx.drawImage(room,0,0);cx.globalCompositeOperation='source-over';
  cx=main;cx.drawImage(lcv,0,0);
  const[sx,sy,sw,sh]=IMGSCRF;poly(SQUAD,'#08080a');if(!vidOn()){cx.save();cx.beginPath();SQUAD.forEach((q,i)=>i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1]));cx.closePath();cx.clip();idleTV(520,603,330,208);cx.restore()}
  const fr=IMG['fire'+((T*7|0)%6)];if(ok(fr)){cx.save();cx.beginPath();cx.roundRect(SGLASS[0],SGLASS[1],SGLASS[2],SGLASS[3],[34,34,3,3]);cx.clip();cx.globalCompositeOperation='lighter';const s2=.36;cx.drawImage(fr,1369-140*s2,578-235*s2,280*s2,290*s2);cx.restore()}
  const fl=.85+.15*Math.sin(T*9)*Math.sin(T*3.3);glow(1369,560,90,'rgba(255,150,70,1)',.35*fl);glow(1369,600,480,'rgba(255,140,60,1)',(.1+.3*Math.max(1-L.sun,DK))*fl);glow(1330,720,260,'rgba(255,150,80,1)',(.08+.2*Math.max(1-L.sun,DK))*fl);
  const la=Math.max(cl((.72-L.sun)*1.5),DK*.85);if(la>0){ell(1042,333,22,4,css([255,232,184],la));glow(1042,345,300,'rgba(255,190,120,1)',la*.45);glow(1010,700,240,'rgba(255,190,120,1)',la*.25)}
  glow(300,470,320,'rgba(120,150,255,1)',(1-L.sun)*(1-W.cloud*.5)*.12);
  glow(760,430,560,css(mood),.06+.18*Math.max(1-L.sun,DK));
  glow(sx+sw/2,sy+sh/2,sw*1.1,vidOn()?(yState===1?'rgba(170,195,255,1)':'rgba(110,120,150,1)'):'rgba(220,150,170,1)',.1+(1-L.sun)*.22);
}
const SCN={room:{f:room,scr:[197,50,92,51.75],r:.4,g:'T'},code:{f:code,scr:[76,32,128,72],r:.6,g:'K'}};
const TH={room:'Cozy room',code:'Coding desk'};
let ctrlA=0;
function step(dt){for(const d of DROPS){d.y+=d.s*dt*(d.n?1.5:1);if(d.y>1.05){d.y-=1.1;d.x=Math.random()}}
  for(const s of SNOW){s.y+=s.s*dt;if(s.y>1.02){s.y=-.02;s.x=Math.random()}}
  for(const g of GLASS){g.v+=g.s*dt*(Math.sin(T*.8+g.p)>.3?3:.3);if(g.v>1.05){g.v=-.05;g.u=Math.random()}}}

