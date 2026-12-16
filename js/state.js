/* ===== state ===== */
export const LBL={focus:'Focus',short:'Short break',long:'Long break'};
export const AC={focus:'#ffb36b',short:'#79d6c4',long:'#c9b4ff'};
export const DEF={focus:25,short:5,long:15,every:4,autoBreak:true,autoFocus:false,vol:.7,roomLight:'system'};
const KEY='lofi-pomo';
export const S={...DEF}; // settings (changed in place)
/* Timer and selection state, shared by the modules that read and change it. */
export const st={mode:'focus',running:false,endAt:0,remain:DEF.focus*6e4,done:0,today:{d:'',n:0,m:0},cur:null,city:null,wxd:null};
export const vids=[],titles={}; // video list (ids or 'list:<id>') and cached titles, changed in place
export const dkey=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
export const dur=m=>S[m]*6e4;
export const left=()=>st.running?Math.max(0,st.endAt-Date.now()):st.remain;
export const fmt=s=>String(s/60|0).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
export const fm=m=>m<60?m+' min':(m/60|0)+'h '+(m%60)+'m';
export function roll(){const k=dkey();if(st.today.d!==k)st.today={d:k,n:0,m:0}}
export function save(){try{localStorage.setItem(KEY,JSON.stringify({v:3,S,...st,vids,titles}))}catch(e){}}

/* List entry from a video or playlist link, a short link or a bare id: an 11-char video id or 'list:<playlist id>'; null if it isn't one.
   A link with list= adds the playlist, except a Mix (RD…) next to a video id: that adds the video. */
const LISTID=/^(PL|OL|UU|FL|RD|LL|UL|EL|TL)[\w-]{10,}$/,VIDID=/^[\w-]{11}$/;
export const ytEntry=u=>{u=String(u).trim();if(!u)return null;if(u.startsWith('list:'))return LISTID.test(u.slice(5))?u:null;if(VIDID.test(u))return u;if(LISTID.test(u))return'list:'+u;
  try{const x=new URL(u.includes('://')?u:'https://'+u);if(!/(^|\.)(youtube\.com|youtube-nocookie\.com|youtu\.be)$/.test(x.hostname))return null;
  let v=null;if(x.hostname.endsWith('youtu.be'))v=x.pathname.slice(1,12);else{const q=x.searchParams.get('v'),m=x.pathname.match(/\/(embed|live|shorts|v)\/([\w-]{11})/);v=q?q.slice(0,11):m?m[2]:null}if(v&&!VIDID.test(v))v=null;
  const l=x.searchParams.get('list');if(l&&LISTID.test(l)&&!(v&&l.startsWith('RD')))return'list:'+l;return v}catch(e){return null}};

export function load(){let o;try{o=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}if(!o)return;
  const s=o.S||{};Object.assign(S,DEF);for(const k of['focus','short','long','every','vol','roomLight'])if(k in s)S[k]=s[k];
  if(o.v>=3){S.autoBreak=!!(s.autoBreak??DEF.autoBreak);S.autoFocus=!!(s.autoFocus??DEF.autoFocus)}
  else{S.autoBreak='auto'in s?!!s.auto:'autoBreak'in s?!!s.autoBreak:DEF.autoBreak;S.autoFocus=false} // older saves: focus no longer starts by itself after a break
  if(!['system','light','dark'].includes(S.roomLight))S.roomLight='system';
  if(o.mode in LBL)st.mode=o.mode;st.running=!!o.running;st.endAt=+o.endAt||0;st.remain=+o.remain||dur(st.mode);st.done=Math.min(+o.done||0,S.every);st.today=o.today||st.today;
  Object.assign(titles,o.titles||{});st.city=o.city||null;st.wxd=o.wxd||null;
  let list;if(Array.isArray(o.vids))list=o.vids.filter(e=>ytEntry(e)===e);
  else{const l=o.links||{};list=[...new Set([l.room,l.code].join('\n').split(/\s+/).map(ytEntry).filter(Boolean))]} // migrate per-theme lists
  vids.splice(0,vids.length,...list);
  st.cur=vids.includes(o.cur)?o.cur:o.picks&&vids.includes(o.picks.room)?o.picks.room:vids[0]||null}

/* ===== sound ===== */
let ac=null;
export function audio(){try{if(!ac)ac=new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()}catch(e){}}
function bell(f,t){for(const[m,g,d]of[[1,1,2.4],[2.76,.22,1],[5.4,.07,.6]]){const o=ac.createOscillator(),v=ac.createGain();o.type='sine';o.frequency.value=f*m;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.2*g*S.vol,t+.008);v.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(v).connect(ac.destination);o.start(t);o.stop(t+d+.05)}}
export function chime(kind){if(!ac||S.vol<=0)return;const t=ac.currentTime+.02,seq=kind==='break'?[[659.25,0],[987.77,.2]]:kind==='long'?[[659.25,0],[830.6,.16],[987.77,.32],[1318.5,.5]]:[[783.99,0],[1046.5,.17],[1318.5,.34]];for(const[f,d]of seq)bell(f,t+d)}
