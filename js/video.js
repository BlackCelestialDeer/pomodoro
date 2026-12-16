/* ===== video: one YouTube player, one list =====
   The player is created once and never moved in the DOM or paused by the app;
   stage.js only changes its CSS transform. List entries are video ids or 'list:<playlist id>'. */
const VW=960,VH=540; // fixed base size of the player element (16:9)
let player=null,yReady=false,yState=-1,errs=0,nowT=''; // nowT: title of the video playing inside the current playlist
const vPlaying=()=>yReady&&yState===1;
const isList=e=>e.startsWith('list:'),lid=e=>e.slice(5);
const vTitle=e=>titles[e]||(isList(e)?'Playlist ':'Video ')+(vids.indexOf(e)+1);

function loadAPI(){if(window.YT&&YT.Player)return mount();if($('#ytapi'))return;window.onYouTubeIframeAPIReady=mount;const s=document.createElement('script');s.id='ytapi';s.src='https://www.youtube.com/iframe_api';document.head.appendChild(s)}
function mount(){if(player||!cur)return;const pv={controls:1,playsinline:1,rel:0,iv_load_policy:3,modestbranding:1};
  if(isList(cur)){pv.listType='playlist';pv.list=lid(cur)}
  player=new YT.Player('yt',{width:VW,height:VH,...(isList(cur)?{}:{videoId:cur}),playerVars:pv,
    events:{onReady:()=>{yReady=true;paintVid()},onStateChange:onY,onError:()=>{if(listMore()){try{player.nextVideo()}catch(x){}return}if(++errs<=vids.length)nextVid()}}})}
/* Load (and play) or cue an entry in the existing player. */
function show(e,play){nowT='';if(isList(e)){const o={list:lid(e),listType:'playlist',index:0};play?player.loadPlaylist(o):player.cuePlaylist(o)}else play?player.loadVideoById(e):player.cueVideoById(e)}
/* Inside a playlist with videos still to come, the player moves on by itself. */
const listMore=()=>{if(!cur||!isList(cur)||!yReady)return false;try{const pl=player.getPlaylist(),i=player.getPlaylistIndex();return!!pl&&i>=0&&i<pl.length-1}catch(e){return false}};
function onY(e){yState=e.data;if(e.data===1){errs=0;try{const t=player.getVideoData().title;if(t){if(isList(cur))nowT=t;else if(titles[cur]!==t){titles[cur]=t;save()}}}catch(x){}}
  if(e.data===0&&!listMore())nextVid();paintVid()}
function playId(e){cur=e;save();if(!player)return loadAPI();if(yReady)show(e,true);paintVid()}
function nextVid(){if(!vids.length)return;const i=vids.indexOf(cur);playId(vids[(i+1)%vids.length])}
/* Starting a focus session by hand also starts the video if nothing is playing. Never pauses. */
function nudgeVideo(){if(!yReady||!cur)return;try{const st=player.getPlayerState();if(st!==1&&st!==3)player.playVideo()}catch(e){}}
async function fetchTitle(e){if(titles[e])return;const u=isList(e)?'https://www.youtube.com/playlist?list='+lid(e):'https://www.youtube.com/watch?v='+e;
  try{const r=await fetch('https://www.youtube.com/oembed?format=json&url='+encodeURIComponent(u));if(!r.ok)return;const j=await r.json();if(j.title){titles[e]=j.title;save();paintVid()}}catch(x){}}

function addVideo(text){const e=ytEntry(text);if(!e)return'That doesn’t look like a YouTube video or playlist link';if(vids.includes(e))return`That ${isList(e)?'playlist':'video'} is already in your list`;
  vids.push(e);fetchTitle(e);if(!cur)playId(e);else save();paintVid();return''}
function removeVideo(e){const i=vids.indexOf(e);if(i<0)return;vids.splice(i,1);
  if(e===cur){cur=vids.length?vids[i%vids.length]:null;if(cur){if(yReady)show(cur,vPlaying())}else if(yReady){try{player.stopVideo()}catch(x){}}}
  save();paintVid()}

/* The list with add/remove, rendered into the island picker and the Videos settings page. */
const XI='<svg viewBox="0 0 24 24"><path d="M7 7l10 10M17 7L7 17"/></svg>';
const itemsHTML=()=>vids.map(id=>`<div class="vi${id===cur?' on':''}${id===cur&&vPlaying()?' playing':''}"><button class="vp" data-play="${id}" aria-current="${id===cur}"><span class="eq"><i></i><i></i><i></i></span><span class="vt">${esc(vTitle(id))}${isList(id)?`<small>Playlist${id===cur&&nowT?' · '+esc(nowT):''}</small>`:''}</span></button><button class="vx" data-rm="${id}" aria-label="Remove ${esc(vTitle(id))}">${XI}</button></div>`).join('')||'<p class="vnone">No videos yet. Add one below.</p>';
const listHTML=()=>`<div class="vlist">${itemsHTML()}</div><form class="vadd" novalidate><input name="v" placeholder="YouTube video or playlist link" autocomplete="off" spellcheck="false" aria-label="YouTube video or playlist link"><button class="vab">Add</button></form><p class="vmsg" aria-live="polite"></p>`;
/* Re-render only the items, so a half-typed link in the add field survives. */
function renderLists(){const h=itemsHTML();$$('.vlist').forEach(l=>{if(l.dataset.h!==h){l.innerHTML=h;l.dataset.h=h}moreCue(l)})}
/* Fade the bottom edge while there is more of the list to scroll to (the scrollbar itself is hidden). */
const moreCue=l=>l.classList.toggle('more',l.scrollTop+l.clientHeight<l.scrollHeight-2);
function bindList(root){
  root.addEventListener('scroll',e=>{if(e.target.classList&&e.target.classList.contains('vlist'))moreCue(e.target)},true);
  root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.play){playId(b.dataset.play);return}if(b.dataset.rm){removeVideo(b.dataset.rm)}});
  root.addEventListener('submit',e=>{const f=e.target.closest('.vadd');if(!f)return;e.preventDefault();const inp=f.querySelector('input'),msg=f.nextElementSibling,err=addVideo(inp.value);
    if(err){msg.textContent=err;msg.classList.add('on');f.classList.remove('shake');void f.offsetWidth;f.classList.add('shake')}else{inp.value='';msg.classList.remove('on')}if(ist==='open')setIsland('open')});
  root.addEventListener('input',e=>{if(e.target.closest('.vadd')){const m=e.target.closest('.vadd').nextElementSibling;if(m.classList.contains('on')){m.classList.remove('on');if(ist==='open')setIsland('open')}}})}
