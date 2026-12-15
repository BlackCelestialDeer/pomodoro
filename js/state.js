/* ===== state ===== */
const LBL={focus:'Focus',short:'Short break',long:'Long break'};
const AC={focus:'#ffb36b',short:'#79d6c4',long:'#c9b4ff'};
const MOOD={focus:'#ffa552',short:'#3fd2c0'};
const DEF={focus:25,short:5,long:15,every:4,autoBreak:true,autoFocus:false,sound:true,vol:.7,mv:.6,notify:false,muted:false,dogName:'',peek:true,roomLight:'system',look:'old'};
const TIPS={short:['Stand up and stretch','Refill your water','Look out of the window for a bit','Roll your shoulders, unclench your jaw','Take five slow breaths'],long:['Go for a short walk','Grab a snack and some water','Step away from the screen','Get some fresh air']};
let S={...DEF},theme='room',mode='focus',running=false,endAt=0,remain=DEF.focus*6e4,done=0,today={d:'',n:0,m:0},links={room:'',code:''},tip='',to=0;
let city=null,wxd=null,wov='live',sov='auto',tov='auto';
const dkey=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const dur=m=>S[m]*6e4;
const left=()=>running?Math.max(0,endAt-Date.now()):remain;
const fmt=s=>String(s/60|0).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
const fm=m=>m<60?m+' min':(m/60|0)+'h '+(m%60)+'m';
function roll(){const k=dkey();if(today.d!==k)today={d:k,n:0,m:0}}
function save(){try{localStorage.setItem('lofi-pomo',JSON.stringify({S,theme,mode,running,endAt,remain,done,today,links,tip,city,wxd,wov,sov,tov,picks,titles}))}catch(e){}}

/* ===== sound & notifications ===== */
let ac;
function audio(){try{if(!ac)ac=new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()}catch(e){}}
function bell(f,t){for(const[m,g,d]of[[1,1,2.4],[2.76,.22,1],[5.4,.07,.6]]){const o=ac.createOscillator(),v=ac.createGain();o.type='sine';o.frequency.value=f*m;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.2*g*S.vol,t+.008);v.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(v).connect(ac.destination);o.start(t);o.stop(t+d+.05)}}
function chime(kind,force){if((!S.sound&&!force)||!ac)return;const t=ac.currentTime+.02,seq=kind==='break'?[[659.25,0],[987.77,.2]]:kind==='long'?[[659.25,0],[830.6,.16],[987.77,.32],[1318.5,.5]]:[[783.99,0],[1046.5,.17],[1318.5,.34]];for(const[f,d]of seq)bell(f,t+d)}
function notif(t,b){try{if(S.notify&&document.hidden&&'Notification'in window&&Notification.permission==='granted')new Notification(t,{body:b,silent:true})}catch(e){}}

