/* ===== state ===== */
const LBL={focus:'Focus',short:'Short break',long:'Long break'};
const AC={focus:'#ffb36b',short:'#79d6c4',long:'#c9b4ff'};
const DEF={focus:25,short:5,long:15,every:4,autoBreak:true,autoFocus:false,vol:.7,roomLight:'system'};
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
function save(){try{localStorage.setItem(KEY,JSON.stringify({v:3,S,mode,running,endAt,remain,done,today,vids,cur,titles,city,wxd}))}catch(e){}}

/* List entry from a video or playlist link, a short link or a bare id: an 11-char video id or 'list:<playlist id>'; null if it isn't one.
   A link with list= adds the playlist, except a Mix (RD…) next to a video id: that adds the video. */
const LISTID=/^(PL|OL|UU|FL|RD|LL|UL|EL|TL)[\w-]{10,}$/,VIDID=/^[\w-]{11}$/;
const ytEntry=u=>{u=String(u).trim();if(!u)return null;if(u.startsWith('list:'))return LISTID.test(u.slice(5))?u:null;if(VIDID.test(u))return u;if(LISTID.test(u))return'list:'+u;
  try{const x=new URL(u.includes('://')?u:'https://'+u);if(!/(^|\.)(youtube\.com|youtube-nocookie\.com|youtu\.be)$/.test(x.hostname))return null;
  let v=null;if(x.hostname.endsWith('youtu.be'))v=x.pathname.slice(1,12);else{const q=x.searchParams.get('v'),m=x.pathname.match(/\/(embed|live|shorts|v)\/([\w-]{11})/);v=q?q.slice(0,11):m?m[2]:null}if(v&&!VIDID.test(v))v=null;
  const l=x.searchParams.get('list');if(l&&LISTID.test(l)&&!(v&&l.startsWith('RD')))return'list:'+l;return v}catch(e){return null}};

function load(){let o;try{o=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}if(!o)return;
  const s=o.S||{};S={...DEF};for(const k of['focus','short','long','every','vol','roomLight'])if(k in s)S[k]=s[k];
  if(o.v>=3){S.autoBreak=!!(s.autoBreak??DEF.autoBreak);S.autoFocus=!!(s.autoFocus??DEF.autoFocus)}
  else{S.autoBreak='auto'in s?!!s.auto:'autoBreak'in s?!!s.autoBreak:DEF.autoBreak;S.autoFocus=false} // older saves: focus no longer starts by itself after a break
  if(!['system','light','dark'].includes(S.roomLight))S.roomLight='system';
  if(o.mode in LBL)mode=o.mode;running=!!o.running;endAt=+o.endAt||0;remain=+o.remain||dur(mode);done=Math.min(+o.done||0,S.every);today=o.today||today;
  titles=o.titles||{};city=o.city||null;wxd=o.wxd||null;
  if(Array.isArray(o.vids))vids=o.vids.filter(e=>ytEntry(e)===e);
  else{const l=o.links||{},all=[l.room,l.code].join('\n').split(/\s+/).map(ytEntry).filter(Boolean);vids=[...new Set(all)]} // migrate per-theme lists
  cur=vids.includes(o.cur)?o.cur:o.picks&&vids.includes(o.picks.room)?o.picks.room:vids[0]||null}

/* ===== sound ===== */
let ac;
function audio(){try{if(!ac)ac=new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()}catch(e){}}
function bell(f,t){for(const[m,g,d]of[[1,1,2.4],[2.76,.22,1],[5.4,.07,.6]]){const o=ac.createOscillator(),v=ac.createGain();o.type='sine';o.frequency.value=f*m;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.2*g*S.vol,t+.008);v.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(v).connect(ac.destination);o.start(t);o.stop(t+d+.05)}}
function chime(kind){if(!ac||S.vol<=0)return;const t=ac.currentTime+.02,seq=kind==='break'?[[659.25,0],[987.77,.2]]:kind==='long'?[[659.25,0],[830.6,.16],[987.77,.32],[1318.5,.5]]:[[783.99,0],[1046.5,.17],[1318.5,.34]];for(const[f,d]of seq)bell(f,t+d)}
