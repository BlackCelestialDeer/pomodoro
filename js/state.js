/* ===== state ===== */
const LBL={focus:'Focus',short:'Short break',long:'Long break'};
const AC={focus:'#ffb36b',short:'#79d6c4',long:'#c9b4ff'};
const DEF={focus:25,short:5,long:15,every:4,auto:true,vol:.7,roomLight:'system'};
const KEY='lofi-pomo';
let S={...DEF},mode='focus',running=false,endAt=0,remain=DEF.focus*6e4,done=0,today={d:'',n:0,m:0},to=0;
let vids=[],cur=null,titles={}; // video list (YouTube ids), current id, cached titles
let city=null,wxd=null;
const dkey=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const dur=m=>S[m]*6e4;
const left=()=>running?Math.max(0,endAt-Date.now()):remain;
const fmt=s=>String(s/60|0).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
const fm=m=>m<60?m+' min':(m/60|0)+'h '+(m%60)+'m';
function roll(){const k=dkey();if(today.d!==k)today={d:k,n:0,m:0}}
function save(){try{localStorage.setItem(KEY,JSON.stringify({v:2,S,mode,running,endAt,remain,done,today,vids,cur,titles,city,wxd}))}catch(e){}}

/* YouTube id from a full URL, a short link or a bare id; null if it isn't one. */
const ytId=u=>{u=String(u).trim();if(!u)return null;if(/^[\w-]{11}$/.test(u))return u;try{const x=new URL(u.includes('://')?u:'https://'+u);if(!/(^|\.)(youtube\.com|youtube-nocookie\.com|youtu\.be)$/.test(x.hostname))return null;
  if(x.hostname.endsWith('youtu.be')){const p=x.pathname.slice(1,12);return/^[\w-]{11}$/.test(p)?p:null}const v=x.searchParams.get('v');if(v&&/^[\w-]{11}/.test(v))return v.slice(0,11);const m=x.pathname.match(/\/(embed|live|shorts|v)\/([\w-]{11})/);return m?m[2]:null}catch(e){return null}};

function load(){let o;try{o=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}if(!o)return;
  const s=o.S||{};S={...DEF};for(const k of['focus','short','long','every','vol','roomLight'])if(k in s)S[k]=s[k];
  S.auto='auto'in s?!!s.auto:'autoBreak'in s?!!s.autoBreak:DEF.auto;if(!['system','light','dark'].includes(S.roomLight))S.roomLight='system';
  if(o.mode in LBL)mode=o.mode;running=!!o.running;endAt=+o.endAt||0;remain=+o.remain||dur(mode);done=Math.min(+o.done||0,S.every);today=o.today||today;
  titles=o.titles||{};city=o.city||null;wxd=o.wxd||null;
  if(Array.isArray(o.vids))vids=o.vids.filter(id=>ytId(id)===id);
  else{const l=o.links||{},all=[l.room,l.code].join('\n').split(/\s+/).map(ytId).filter(Boolean);vids=[...new Set(all)]} // migrate per-theme lists
  cur=vids.includes(o.cur)?o.cur:o.picks&&vids.includes(o.picks.room)?o.picks.room:vids[0]||null}

/* ===== sound ===== */
let ac;
function audio(){try{if(!ac)ac=new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()}catch(e){}}
function bell(f,t){for(const[m,g,d]of[[1,1,2.4],[2.76,.22,1],[5.4,.07,.6]]){const o=ac.createOscillator(),v=ac.createGain();o.type='sine';o.frequency.value=f*m;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.2*g*S.vol,t+.008);v.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(v).connect(ac.destination);o.start(t);o.stop(t+d+.05)}}
function chime(kind){if(!ac||S.vol<=0)return;const t=ac.currentTime+.02,seq=kind==='break'?[[659.25,0],[987.77,.2]]:kind==='long'?[[659.25,0],[830.6,.16],[987.77,.32],[1318.5,.5]]:[[783.99,0],[1046.5,.17],[1318.5,.34]];for(const[f,d]of seq)bell(f,t+d)}
