/* ===== video: one YouTube player, one list =====
   The player is created once and never moved in the DOM or paused by the app;
   stage.js only changes its CSS transform. */
const VW=960,VH=540; // fixed base size of the player element (16:9)
let player=null,yReady=false,yState=-1,errs=0;
const vPlaying=()=>yReady&&yState===1;
const vTitle=id=>titles[id]||'Video '+(vids.indexOf(id)+1);

function loadAPI(){if(window.YT&&YT.Player)return mount();if($('#ytapi'))return;window.onYouTubeIframeAPIReady=mount;const s=document.createElement('script');s.id='ytapi';s.src='https://www.youtube.com/iframe_api';document.head.appendChild(s)}
function mount(){if(player||!cur)return;
  player=new YT.Player('yt',{width:VW,height:VH,videoId:cur,playerVars:{controls:1,playsinline:1,rel:0,iv_load_policy:3,modestbranding:1},
    events:{onReady:()=>{yReady=true;paintVid()},onStateChange:onY,onError:()=>{if(++errs<=vids.length)nextVid()}}})}
function onY(e){yState=e.data;if(e.data===1){errs=0;try{const t=player.getVideoData().title;if(t&&titles[cur]!==t){titles[cur]=t;save()}}catch(x){}}if(e.data===0)nextVid();paintVid()}
function playId(id){cur=id;save();if(!player)return loadAPI();if(yReady)player.loadVideoById(id);paintVid()}
function nextVid(){if(!vids.length)return;const i=vids.indexOf(cur);playId(vids[(i+1)%vids.length])}
/* Starting a focus session by hand also starts the video if nothing is playing. Never pauses. */
function nudgeVideo(){if(!yReady||!cur)return;try{const st=player.getPlayerState();if(st!==1&&st!==3)player.playVideo()}catch(e){}}
async function fetchTitle(id){if(titles[id])return;try{const r=await fetch('https://www.youtube.com/oembed?format=json&url='+encodeURIComponent('https://www.youtube.com/watch?v='+id));if(!r.ok)return;const j=await r.json();if(j.title){titles[id]=j.title;save();paintVid()}}catch(e){}}

function addVideo(text){const id=ytId(text);if(!id)return'That doesn’t look like a YouTube link';if(vids.includes(id))return'That video is already in your list';
  vids.push(id);fetchTitle(id);if(!cur)playId(id);else save();paintVid();return''}
function removeVideo(id){const i=vids.indexOf(id);if(i<0)return;vids.splice(i,1);
  if(id===cur){cur=vids.length?vids[i%vids.length]:null;if(cur){if(yReady){vPlaying()?player.loadVideoById(cur):player.cueVideoById(cur)}}else if(yReady){try{player.stopVideo()}catch(e){}}}
  save();paintVid()}

/* The list with add/remove, rendered into the island picker and the Videos settings page. */
const XI='<svg viewBox="0 0 24 24"><path d="M7 7l10 10M17 7L7 17"/></svg>';
const itemsHTML=()=>vids.map(id=>`<div class="vi${id===cur?' on':''}${id===cur&&vPlaying()?' playing':''}"><button class="vp" data-play="${id}" aria-current="${id===cur}"><span class="eq"><i></i><i></i><i></i></span><span class="vt">${esc(vTitle(id))}</span></button><button class="vx" data-rm="${id}" aria-label="Remove ${esc(vTitle(id))}">${XI}</button></div>`).join('')||'<p class="vnone">No videos yet. Add one below.</p>';
const listHTML=()=>`<div class="vlist">${itemsHTML()}</div><form class="vadd" novalidate><input name="v" placeholder="YouTube link or id" autocomplete="off" spellcheck="false" aria-label="YouTube link or id"><button class="vab">Add</button></form><p class="vmsg" aria-live="polite"></p>`;
/* Re-render only the items, so a half-typed link in the add field survives. */
function renderLists(){const h=itemsHTML();$$('.vlist').forEach(l=>{if(l.dataset.h!==h){l.innerHTML=h;l.dataset.h=h}})}
function bindList(root){
  root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.play){playId(b.dataset.play);return}if(b.dataset.rm){removeVideo(b.dataset.rm)}});
  root.addEventListener('submit',e=>{const f=e.target.closest('.vadd');if(!f)return;e.preventDefault();const inp=f.querySelector('input'),msg=f.nextElementSibling,err=addVideo(inp.value);
    if(err){msg.textContent=err;msg.classList.add('on');f.classList.remove('shake');void f.offsetWidth;f.classList.add('shake')}else{inp.value='';msg.classList.remove('on')}if(ist==='open')setIsland('open')});
  root.addEventListener('input',e=>{if(e.target.closest('.vadd')){const m=e.target.closest('.vadd').nextElementSibling;if(m.classList.contains('on')){m.classList.remove('on');if(ist==='open')setIsland('open')}}})}
