/* ===== weather fetch ===== */
let wxErr=false;
async function fetchWx(){if(!city)return;try{const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current=temperature_2m,weather_code&daily=sunrise,sunset&timezone=auto&forecast_days=1`);if(!r.ok)throw 0;const j=await r.json();
  const hr=s=>{const t=String(s).split('T')[1].split(':');return +t[0]+(+t[1])/60};wxd={code:+j.current.weather_code,temp:Math.round(j.current.temperature_2m),rise:hr(j.daily.sunrise[0]),set:hr(j.daily.sunset[0]),at:Date.now()};wxErr=false;save()}catch(e){wxErr=true}
  paintStat();if(curPage==='weather'||curPage==='root')renderPage(curPage,0)}
const wxStale=()=>city&&(!wxd||Date.now()-wxd.at>30*6e4);
const wxLine=()=>{if(!city)return'';const w=wxd?`${wxd.temp}°, ${WMO(wxd.code)[4].toLowerCase()}`:wxErr?'weather unavailable':'loading weather';return`${city.name} ${w}`};

/* ===== YouTube ===== */
let player=null,yReady=false,curId=null,shown=false,yState=-1,vTitle='',errs=0,picks={},titles={},lopen=false;
const ytId=u=>{u=u.trim();if(!u)return null;if(/^[\w-]{11}$/.test(u))return u;try{const x=new URL(u.includes('://')?u:'https://'+u);if(x.hostname.endsWith('youtu.be'))return x.pathname.slice(1,12)||null;const v=x.searchParams.get('v');if(v)return v.slice(0,11);const m=x.pathname.match(/\/(embed|live|shorts|v)\/([\w-]{11})/);return m?m[2]:null}catch(e){return null}};
const ids=t=>[...new Set((links[t]||'').split(/\s+/).map(ytId).filter(Boolean))];
const hasV=()=>ids(theme).length>0;
const vidOn=()=>!!curId&&hasV()&&!(theme==='code'&&mode!=='focus');
let man=null;
const should=()=>hasV()&&!(theme==='code'&&mode!=='focus')&&(man!==null?man:running&&mode==='focus');
function pick(){const all=ids(theme);if(!all.length)return null;return all.includes(picks[theme])?picks[theme]:all[0]}
function after1(){const all=ids(theme),i=all.indexOf(curId);return all[(i+1)%all.length]}
function playId(id){if(!yReady){picks[theme]=id;save();return queue()}picks[theme]=id;curId=id;save();cueOrLoad();renderList()}
async function fetchTitle(id){if(titles[id])return;try{const r=await fetch('https://www.youtube.com/oembed?format=json&url='+encodeURIComponent('https://www.youtube.com/watch?v='+id));if(!r.ok)return;const j=await r.json();if(j.title){titles[id]=j.title;save();renderList();paintVid()}}catch(e){}}
function loadAPI(){if(window.YT&&YT.Player)return mount();if($('#ytapi'))return;window.onYouTubeIframeAPIReady=mount;const s=document.createElement('script');s.id='ytapi';s.src='https://www.youtube.com/iframe_api';document.head.appendChild(s)}
function mount(){if(player)return;player=new YT.Player('yt',{width:640,height:360,playerVars:{controls:0,disablekb:1,fs:0,iv_load_policy:3,modestbranding:1,playsinline:1,rel:0},events:{onReady:()=>{yReady=true;vol();place();queue()},onStateChange:onY,onError:()=>{if(++errs<=ids(theme).length+1)nextVid()}}})}
function vol(){if(!yReady)return;try{player.setVolume(Math.round(S.mv*100));S.muted?player.mute():player.unMute()}catch(e){}}
function cueOrLoad(){shown=false;vTitle=titles[curId]||'';yState=-1;if(should())player.loadVideoById(curId);else player.cueVideoById(curId);paintVid()}
function queue(){if(!hasV()){curId=null;shown=false;try{yReady&&player.pauseVideo()}catch(e){}paintVid();return}if(!player)return loadAPI();if(!yReady)return;errs=0;curId=pick();cueOrLoad()}
function nextVid(){if(!hasV()||!yReady)return;curId=after1();picks[theme]=curId;save();cueOrLoad();renderList()}
function sync(){if(!yReady||!curId||!hasV())return paintVid();try{const st=player.getPlayerState();if(should()){if(st!==1&&st!==3)player.playVideo()}else if(st===1||st===3)player.pauseVideo()}catch(e){}paintVid()}
function onY(e){yState=e.data;if(e.data===1){shown=true;errs=0;if(!should())player.pauseVideo()}if(e.data===1||e.data===5){try{vTitle=player.getVideoData().title||vTitle;if(vTitle&&curId&&titles[curId]!==vTitle){titles[curId]=vTitle;save();renderList()}}catch(x){}}if(e.data===0)nextVid();paintVid()}
function pickLay(){if(S.look==='new'&&theme==='room'){loadNew();OX=0;OY=0;if(lay!=='img'||P!==1536||Q!==1024){lay='img';D.x=SP().home;P=1536;Q=1024;cv.width=1536;cv.height=1024;cx.setTransform(1,0,0,1,0,0)}return}if(lay==='img'){P=0;lay='';D.x=92}const a=innerWidth/innerHeight,n=a>=1.45?'wide':a>=.8?'square':'tall',P0=LAYS[n].P,Q0=LAYS[n].Q;lay=n;let p=P0,q=Q0;if(a>P0/Q0)p=Q0*a;else q=P0/a;p=Math.round(p*4)/4;q=Math.round(q*4)/4;OX=(p-P0)/2;OY=(q-Q0)*.5;if(p!==P||q!==Q){P=p;Q=q;cv.width=Math.round(P*K);cv.height=Math.round(Q*K);cx.setTransform(K,0,0,K,0,0)}}
function homog(w,h,q){const src=[[0,0],[w,0],[w,h],[0,h]],A=[],b=[];for(let i=0;i<4;i++){const[x,y]=src[i],[X,Y]=q[i];A.push([x,y,1,0,0,0,-x*X,-y*X]);b.push(X);A.push([0,0,0,x,y,1,-x*Y,-y*Y]);b.push(Y)}
  for(let c=0;c<8;c++){let p=c;for(let k=c+1;k<8;k++)if(Math.abs(A[k][c])>Math.abs(A[p][c]))p=k;[A[c],A[p]]=[A[p],A[c]];[b[c],b[p]]=[b[p],b[c]];for(let k=0;k<8;k++)if(k!==c){const f=A[k][c]/A[c][c];for(let j=c;j<8;j++)A[k][j]-=f*A[c][j];b[k]-=f*b[c]}}
  const m=b.map((v,i)=>v/A[i][i]);return`matrix3d(${m[0]},${m[3]},0,${m[6]},${m[1]},${m[4]},0,${m[7]},0,0,1,0,${m[2]},${m[5]},0,1)`}
function place(){pickLay();if(lay==='img'){const s=Math.max(innerWidth/P,innerHeight/Q),ox=(innerWidth-P*s)/2,oy=(innerHeight-Q*s)/2,q=SQUAD.map(([x,y])=>[ox+x*s,oy+y*s]),W0=Math.round(Math.hypot(q[1][0]-q[0][0],q[1][1]-q[0][1])),H0=Math.round(W0*204/314),tv=$('#tv');
    tv.style.cssText=`left:0;top:0;width:${W0}px;height:${H0}px;border-radius:0;transform-origin:0 0;transform:${homog(W0,H0,q)}`;const f=$('#yt');if(f){const k=Math.max(W0/640,H0/360)*1.2;f.style.transform=`translate(${(W0-640*k)/2}px,${(H0-360*k)/2}px) scale(${k})`}return}
const g=lay==='img'?[0,0,1]:LY()[SCN[theme].g],s0=lay==='img'?IMGSCR:SCN[theme].scr,sc=[g[0]+OX+s0[0]*g[2],g[1]+OY+s0[1]*g[2],s0[2]*g[2],s0[3]*g[2]],s=Math.max(innerWidth/P,innerHeight/Q),ox=(innerWidth-P*s)/2,oy=(innerHeight-Q*s)/2,tv=$('#tv');
  tv.style.cssText=`left:${ox+sc[0]*s}px;top:${oy+sc[1]*s}px;width:${sc[2]*s}px;height:${sc[3]*s}px;border-radius:${SCN[theme].r*g[2]*s}px`;const f=$('#yt');if(f)f.style.transform=`scale(${sc[2]*s/640},${sc[3]*s/360})`}

