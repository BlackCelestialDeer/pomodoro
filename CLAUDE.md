# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

A pomodoro timer with a YouTube video as the focus aid and a painted cozy room as the break screen. Deployed with GitHub Pages. No build step, no dependencies, no package manager, no tests, no linter. The earlier experiment (drawn scenes, coding desk, walking dog) is preserved on the `experiment-painted` branch.

Hard requirements from the owner: no keyboard shortcuts anywhere (everything works with clicks and hover); Apple-like polish (consistent spacing, liquid glass, subtle micro interactions); the YouTube player is never reloaded or paused by the app; no build step and no frameworks.

- `index.html`: markup only; links the CSS and loads the JS.
- `css/`: `base.css` (page, room canvas blur, video frame, glass), `island.css` (timer island, video picker), `settings.css` (settings sheet), `light.css` (all `body.light` overrides, loaded last). Plain CSS with native nesting: component states and context variants live inside the component's block, always with an explicit `&`. Keep each nested block's parent a single selector so specificity is unchanged (a selector-list parent turns `&` into `:is(...)`, which takes the highest specificity in the list).
- `js/`: plain (non-module) scripts loaded in order: `core.js` (DOM/canvas setup, drawing helpers, `homog`) → `state.js` (state, settings defaults, persistence and migration, `ytEntry` link parser, chimes) → `room.js` (time of day, weather, window sky, painted room pipeline, dog) → `video.js` (YouTube player, video list) → `stage.js` (cover crop, video frame, glide) → `ui.js` (timer, island, settings) → `main.js` (bindings, boot, frame loop).

All scripts share one global scope: top-level `let`/`const`/functions in one file are visible in the others. Load order only matters for code that *runs* at load time; calls inside functions can reach anything. New top-level names must not clash with `window` properties (e.g. don't name a function `screen`, `open`, `close`, `top`). Boot code stays in `main.js`, the last script.

`assets/`: `room.webp` (window glass transparent), `bedfront.png`, `fg.webp` (occlusion layer), `fire0..5.jpg`, dog strips `d_lie.png` and `d_sit.png`. `d_walk.png`, `d_sitdown.png`, `d_stand.png` are kept but not loaded.

## Running

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. To check a change visually, use Playwright (preinstalled) against that server and screenshot at 1600×900, 1080×960 (the owner's main use: top half of a vertical monitor) and 900×1400. YouTube and Open-Meteo can be blocked in a sandbox: test the video placement by putting a placeholder inside `#yt`; live playback has to be checked on GitHub Pages.

## Code style

The JS is compact: short identifiers, several statements per line, arrow helpers. Match it when editing; don't reformat surrounding code. Section markers like `/* ===== timer ===== */` separate areas.

Helpers: `$`/`$$`, `R` (fillRect), `disc`, `ell`, `poly`, `glow` (additive radial light), `mx` (mix two colours), `hx`/`css` (hex to RGB array and back), `cl` (clamp), `ss` (smoothstep), `ease` (ease in out), `esc` (HTML escape), `rng(seed)`.

## Architecture

**Coordinates.** The room is drawn on a 1536×1024 canvas (`RW`×`RH`, room coordinates). `stage.js` `cover()` scales it to cover the window (`cs`, `cox`, `coy`), choosing the horizontal offset so room x 500–1430 (laptop, cushion, stove) stays visible when it fits; when it doesn't, the laptop and as much as possible to its right. Screen point = `cox + x*cs`, `coy + y*cs`.

**Video and glide.** `#tv` is a fixed 960×540 box holding the YouTube iframe. It is only ever placed by a CSS `matrix3d` from `homog(960,540,quad)` and never moved in the DOM (that would reload the iframe). `qFrame` is the centred 16:9 focus frame, `qLap` the largest 16:9 area inside the laptop screen quad `SQUAD`. `glide()` animates `glideK` 0↔1 in JS (corners interpolated each frame, ease in out, 900 ms); CSS vars `--k` (screen px → box px) and `--f` (frame fade) scale the corner radius, rim and shadow. Don't put a CSS transition on the transform: `matrix3d` interpolates badly.

**Focus vs break.** `paint()` sets `body.break` (CSS lifts the canvas blur over 700 ms) and calls `glide()`. The app never pauses the video; `nudgeVideo()` only starts it when the user starts a focus session by hand. A video ending or erroring plays the next one (wrapping).

**Video list.** `vids` holds entries: an 11-char video id, or `list:<playlist id>` for a YouTube playlist (`isList`, `lid`). `ytEntry()` turns pasted text into an entry: a link with `list=` adds the playlist, except a Mix (`RD…`) next to a video id, which adds the video. Playlists use `loadPlaylist`/`cuePlaylist` (or `listType`/`list` at player creation); inside a playlist the player advances by itself (`listMore()`), and only the end of its last video moves to the next entry. `nowT` is the title of the video playing inside the current playlist; it is never stored as the playlist's title.

**Room pipeline** (`drawRoom`): sky and weather in the window area (`WIN`), then an offscreen layer with room, dog, bed front, fg occlusion and hearts, multiplied by the ambient colour (`ambCol`, from light `L`, weather `W`, dark `DK`) and cut to the room's alpha, then composited; fire frames with `lighter` clipped to `SGLASS`; glows. During focus (blurred, not animating) the loop redraws at ~12 fps.

**Light and weather.** `lightTarget()` uses sunrise/sunset from Open-Meteo for the chosen city, else the monthly `SUNT` table. `WMO()` maps weather codes to cloud/rain/snow/fog. Refreshed every 30 min. `effDark()` follows `prefers-color-scheme` or the Room setting; it also sets `body.light` for the UI.

**Dog.** `dog.base` is `sleep` or `sit`; `dog.seq` is a queue of `['lie'|'sit', frame, seconds]` steps (plus `['set', base]`) that plays before the base pose. `dogMode()` queues wake-up (lie 7→0) for a long break and lie-down (0→7) after it. Short breaks schedule a stir every 8–14 s. Both strips share a paw line at y=115 (`PAW`), so frames are drawn paw-aligned. `petDog()` adds hearts plus a head lift (asleep) or fast wag (sitting).

**Timer.** Wall-clock based: `endAt` while running, `remain` while paused, `left()` derives the rest. `start/pause/reset/setMode/complete` mutate state then call `after()` → `paint()` + `save()`. `complete()` advances focus → short/long (long every `S.every` sessions), chimes, and auto-starts the next session when `S.auto`.

**Island and settings.** The island (`#island`, `isl`) is `mini` while running, `compact` on hover of the bar (`#hot`), `open` on click; it closes on an outside click, including a click into the YouTube iframe (detected through window `blur`). The open island holds the video picker; Settings (`#sheet`, pages in `PAGES`: Timer, Videos, Sound, Room) opens from the open island (gear); its Done button returns to the open island (`fromIsl`), an outside click dismisses both. It reuses the same list markup from `video.js` (`listHTML`, `renderLists`, `bindList`). Scrollable panels (the sheet, the video list) hide their scrollbar so content width never jumps; the list fades its bottom edge (`.more`, `moreCue`) while there is more to scroll.

**Persistence.** One localStorage key, `lofi-pomo`, written by `save()`, read by `load()`. Settings live in `S`, merged over `DEF`. `load()` migrates the old format (per-theme `links`, `autoBreak`) into the single `vids` list and `S.auto`. When adding a setting, add its default to `DEF` and its key to `load()`; for other persisted state, add it to both `save()` and `load()`.
