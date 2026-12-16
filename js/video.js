/* ===== video: one YouTube player, one list =====
   The player is created once and never moved in the DOM or paused by the app;
   stage.js only changes its size and CSS transform. List entries are video ids or 'list:<playlist id>'.
   Whenever the list, the current entry or the playing state changes, this module dispatches
   'vids-changed' on window; ui.js redraws the lists and re-measures the island. */
import {$, $$, esc} from './core.js';
import {st, vids, titles, save, ytEntry} from './state.js';

export let player = null;
export let playerReady = false;
let playerState = -1;
let errorsInARow = 0;
let playlistVideoTitle = ''; // title of the video playing inside the current playlist (never stored as the playlist's title)

const changed = () => dispatchEvent(new Event('vids-changed'));

export const isPlaying = () => playerReady && playerState === 1;
export const isPlaylist = entry => entry.startsWith('list:');
const playlistId = entry => entry.slice(5);

function entryTitle(entry) {
  if (titles[entry]) return titles[entry];
  const kind = isPlaylist(entry) ? 'Playlist ' : 'Video ';
  return kind + (vids.indexOf(entry) + 1);
}

/* ----- player ----- */

export function loadAPI() {
  if (window.YT && YT.Player) {
    createPlayer();
    return;
  }
  if ($('#ytapi')) return;
  window.onYouTubeIframeAPIReady = createPlayer;
  const script = document.createElement('script');
  script.id = 'ytapi';
  script.src = 'https://www.youtube.com/iframe_api';
  document.head.appendChild(script);
}

function createPlayer() {
  if (player || !st.cur) return;
  const box = $('#tv');
  const playerVars = {controls: 1, playsinline: 1, rel: 0, iv_load_policy: 3, modestbranding: 1};
  const options = {width: box.clientWidth, height: box.clientHeight, playerVars};
  if (isPlaylist(st.cur)) {
    playerVars.listType = 'playlist';
    playerVars.list = playlistId(st.cur);
  } else {
    options.videoId = st.cur;
  }
  options.events = {onReady: onPlayerReady, onStateChange: onPlayerState, onError: onPlayerError};
  player = new YT.Player('yt', options);
}

function onPlayerReady() {
  playerReady = true;
  changed();
}

function onPlayerError() {
  if (playlistHasMore()) {
    try {
      player.nextVideo();
    } catch (e) {}
    return;
  }
  errorsInARow++;
  if (errorsInARow <= vids.length) playNext();
}

function onPlayerState(event) {
  playerState = event.data;
  if (event.data === 1) {
    errorsInARow = 0;
    rememberTitle();
  }
  // a video ended: inside a playlist the player moves on by itself; otherwise go to the next entry
  if (event.data === 0 && !playlistHasMore()) playNext();
  changed();
}

function rememberTitle() {
  let title = '';
  try {
    title = player.getVideoData().title;
  } catch (e) {}
  if (!title) return;
  if (isPlaylist(st.cur)) {
    playlistVideoTitle = title;
  } else if (titles[st.cur] !== title) {
    titles[st.cur] = title;
    save();
  }
}

/* Inside a playlist with videos still to come, the player advances by itself. */
function playlistHasMore() {
  if (!st.cur || !isPlaylist(st.cur) || !playerReady) return false;
  try {
    const list = player.getPlaylist();
    const index = player.getPlaylistIndex();
    return !!list && index >= 0 && index < list.length - 1;
  } catch (e) {
    return false;
  }
}

/* Load (and play) or cue an entry in the existing player. */
function showEntry(entry, play) {
  playlistVideoTitle = '';
  if (isPlaylist(entry)) {
    const options = {list: playlistId(entry), listType: 'playlist', index: 0};
    if (play) player.loadPlaylist(options);
    else player.cuePlaylist(options);
  } else if (play) {
    player.loadVideoById(entry);
  } else {
    player.cueVideoById(entry);
  }
}

function play(entry) {
  st.cur = entry;
  save();
  if (!player) {
    loadAPI();
    return;
  }
  if (playerReady) showEntry(entry, true);
  changed();
}

function playNext() {
  if (!vids.length) return;
  const index = vids.indexOf(st.cur);
  play(vids[(index + 1) % vids.length]);
}

/* Starting a focus session by hand also starts the video if nothing is playing. Never pauses. */
export function nudgeVideo() {
  if (!playerReady || !st.cur) return;
  try {
    const state = player.getPlayerState();
    const playingOrBuffering = state === 1 || state === 3;
    if (!playingOrBuffering) player.playVideo();
  } catch (e) {}
}

export async function fetchTitle(entry) {
  if (titles[entry]) return;
  const page = isPlaylist(entry)
    ? 'https://www.youtube.com/playlist?list=' + playlistId(entry)
    : 'https://www.youtube.com/watch?v=' + entry;
  try {
    const response = await fetch('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent(page));
    if (!response.ok) return;
    const data = await response.json();
    if (!data.title) return;
    titles[entry] = data.title;
    save();
    changed();
  } catch (e) {}
}

/* ----- list ----- */

/* Returns an error message, or '' when the entry was added. */
function addVideo(text) {
  const entry = ytEntry(text);
  if (!entry) return 'That doesn’t look like a YouTube video or playlist link';
  if (vids.includes(entry)) return `That ${isPlaylist(entry) ? 'playlist' : 'video'} is already in your list`;
  vids.push(entry);
  fetchTitle(entry);
  if (!st.cur) play(entry);
  else save();
  changed();
  return '';
}

function removeVideo(entry) {
  const index = vids.indexOf(entry);
  if (index < 0) return;
  vids.splice(index, 1);
  delete titles[entry];
  if (entry === st.cur) {
    st.cur = vids.length ? vids[index % vids.length] : null;
    if (st.cur && playerReady) {
      showEntry(st.cur, isPlaying());
    } else if (!st.cur && playerReady) {
      try {
        player.stopVideo();
      } catch (e) {}
    }
  }
  save();
  changed();
}

/* The list with add and remove, rendered into the island picker and the Videos settings page. */
const REMOVE_ICON = '<svg viewBox="0 0 24 24"><path d="M7 7l10 10M17 7L7 17"/></svg>';

function itemHTML(entry) {
  const current = entry === st.cur;
  const classes = 'vi' + (current ? ' on' : '') + (current && isPlaying() ? ' playing' : '');
  const title = esc(entryTitle(entry));
  const nowPlaying = current && playlistVideoTitle ? ' · ' + esc(playlistVideoTitle) : '';
  const sub = isPlaylist(entry) ? `<small>Playlist${nowPlaying}</small>` : '';
  return `<div class="${classes}">`
    + `<button class="vp" data-play="${entry}" aria-current="${current}"><span class="eq"><i></i><i></i><i></i></span><span class="vt">${title}${sub}</span></button>`
    + `<button class="vx" data-rm="${entry}" aria-label="Remove ${title}">${REMOVE_ICON}</button>`
    + '</div>';
}

function itemsHTML() {
  if (!vids.length) return '<p class="vnone">No videos yet. Add one below.</p>';
  return vids.map(itemHTML).join('');
}

export function listHTML() {
  return `<div class="vlist">${itemsHTML()}</div>`
    + '<form class="vadd" novalidate><input name="v" placeholder="YouTube video or playlist link" autocomplete="off" spellcheck="false" aria-label="YouTube video or playlist link"><button class="vab">Add</button></form>'
    + '<p class="vmsg" aria-live="polite"></p>';
}

/* Re-render only the items, so a half-typed link in the add field survives. */
export function renderLists() {
  const html = itemsHTML();
  for (const list of $$('.vlist')) {
    if (list.dataset.h !== html) {
      list.innerHTML = html;
      list.dataset.h = html;
    }
    showMoreCue(list);
  }
}

/* Fade the bottom edge while there is more of the list to scroll to (the scrollbar itself is hidden). */
function showMoreCue(list) {
  const more = list.scrollTop + list.clientHeight < list.scrollHeight - 2;
  list.classList.toggle('more', more);
}

function showMessage(form, text) {
  const message = form.nextElementSibling;
  message.textContent = text;
  message.classList.add('on');
  form.classList.remove('shake');
  void form.offsetWidth; // restart the shake animation
  form.classList.add('shake');
}

export function bindList(root) {
  root.addEventListener('scroll', event => {
    const target = event.target;
    if (target.classList && target.classList.contains('vlist')) showMoreCue(target);
  }, true);

  root.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.play) play(button.dataset.play);
    else if (button.dataset.rm) removeVideo(button.dataset.rm);
  });

  root.addEventListener('submit', event => {
    const form = event.target.closest('.vadd');
    if (!form) return;
    event.preventDefault();
    const input = form.querySelector('input');
    const error = addVideo(input.value);
    if (error) {
      showMessage(form, error);
    } else {
      input.value = '';
      form.nextElementSibling.classList.remove('on');
    }
    changed();
  });

  root.addEventListener('input', event => {
    const form = event.target.closest('.vadd');
    if (!form) return;
    const message = form.nextElementSibling;
    if (!message.classList.contains('on')) return;
    message.classList.remove('on');
    changed();
  });
}
