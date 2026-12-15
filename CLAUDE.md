# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

A lofi pomodoro timer drawn on a `<canvas>`, with a Dynamic Island style timer UI. No build step, no dependencies, no package manager, no tests, no linter.

- `index.html`: markup only; links the CSS and loads the JS.
- `css/`: `base.css` (page, canvas, in-scene TV/video controls, glass), `island.css` (Look switch, timer island, break card), `settings.css` (settings sheet), `light.css` (all `body.light` overrides for the light room, loaded last). Plain CSS with native nesting (no preprocessor): component states and context variants live inside the component's block, always written with an explicit `&`. When nesting, keep each block's parent a single selector so specificity is unchanged (a selector-list parent turns `&` into `:is(...)`, which takes the highest specificity in the list).
- `js/`: plain (non-module) scripts loaded in order by `index.html`: `core.js` (canvas setup, drawing helpers, world data) → `environment.js` (time of day, season, weather targets, window view) → `props.js` (props, procedural dog, seasonal decor) → `scenes.js` (layouts, `room()`/`code()`, New-look `imgRoom()`) → `state.js` (state, settings defaults, persistence, sound) → `services.js` (weather fetch, YouTube) → `ui.js` (timer, island, paint, settings pages) → `main.js` (event bindings, boot, `frame()` loop).

All scripts share one global scope: top-level `let`/`const`/functions in one file are visible in the others. So load order only matters for code that *runs* at load time (top-level statements); calls inside functions can reach anything. New top-level names must not clash with `window` properties (that's why the screen-drawing function is `drawScreen`, not `screen`). Boot code that calls into everything must stay in `main.js`, the last script.

`assets/` holds images used only by the "New" look of the Cozy room theme (painted room, foreground, fire frames, dog sprite sheets).

## Running

Serve the folder over HTTP rather than opening the file directly (the YouTube iframe API and asset loading behave better with a real origin):

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. To check a change visually, use Playwright (preinstalled) against that server and screenshot.

External services called at runtime: Open-Meteo forecast and geocoding APIs (weather and city search), YouTube oEmbed (video titles) and the YouTube IFrame API, Google Fonts (Inter).

## Code style

The JS is written in a dense, minified-by-hand style: short identifiers, many statements per line, arrow helpers. Match that style when editing; don't reformat or "prettify" surrounding code. Section markers like `/* ===== boot ===== */` separate areas.

Key short helpers: `$`/`$$` (querySelector/All), `R` (fillRect), `rr` (rounded rect), `ell`, `disc`, `poly`, `line`, `glow` (additive radial light), `mx` (mix two colours), `hx`/`css` (hex to RGB array and back), `cl` (clamp), `rng(seed)` (deterministic PRNG for procedural skylines).

## Architecture

**Rendering loop.** `frame()` (in `js/main.js`) runs every animation frame. It eases global scene state toward targets, steps particles and the dog, then draws either `imgRoom()` (image-based "New" look) or `SCN[theme].f()` (`room()` or `code()`, fully procedural pixel-art drawing), then updates the DOM via `ui()`. `T` is the global animation clock; `rm` is reduced-motion (snaps easing and stops `T`).

**Eased global state** (all 0..1 and interpolated each frame):
- `L` light: `{sun, gold, p}` from `lightTarget()` — real local time vs sunrise/sunset (from weather data, or the `SUNT` monthly table), or a manual override `tov` via `TOV`.
- `W` weather: `{cloud, rain, snow, fog}` from `wTarget()` — live WMO code via `WMO()`, or a preset override `wov` via `PRE`.
- `DK` dark room (curtains/blinds closed), `mood` (accent light colour per timer mode, `MOOD`), `PK` (dog peeking in during breaks), `ctrlA`.
- `season()` drives seasonal decor (`deskSeason`, `shelfSeason`, tree/lights in winter).

**Window view.** `view()` composes `sky → bodies → clouds → skyline → precip` inside a clip; skylines are procedurally generated once per key and cached in `CITY`.

**Layouts.** The procedural scenes are drawn in a small logical space (`P`×`Q`, scaled by `K=4`). `pickLay()` picks `wide`/`square`/`tall` from the window aspect ratio using `LAYS`, setting offsets `OX/OY`; `G(g)`/`GE()` push/pop a translate+scale group. The "New" look switches to layout `img` with a fixed 1536×1024 canvas. `place()` also positions the YouTube iframe (`#tv`) over the in-scene screen; for the slanted laptop screen in the New look it uses a homography (`homog`, `SQUAD`).

**Two looks.** `S.look` is `'old'` (procedural) or `'new'` (images in `assets/`, only for the `room` theme), toggled by the `#look` buttons. New-look dog animation uses sprite sheets with frame counts in `DS` and frame lookup `dfr()`.

**Dog.** State object `D`, behaviour state machine `PH` (per timer mode: phases with pose, duration and next phase), advanced in `dogStep(dt)`, drawn by `drawDog()` (procedural) or `drawDogImg()` (sprites). Clicking the dog calls `pet()` (hearts, counter).

**Timer.** Wall-clock based: `endAt` timestamp while running, `remain` ms while paused; `left()` derives time remaining. `start/pause/reset/setMode/complete` mutate state then call `after()` → `paint()` + `sync()` (video play/pause) + `save()`. `arm()` sets a timeout for completion; a 500 ms interval also calls `check()` so background tabs still complete. `complete()` handles auto-advance (`S.autoBreak`, `S.autoFocus`), long break every `S.every` sessions, chimes (Web Audio, synthesized bells in `bell`/`chime`) and notifications.

**Video.** Per-theme YouTube link lists (`links`), current pick per theme (`picks`), cached titles (`titles`). The IFrame API is loaded lazily (`loadAPI`/`mount`); `should()` decides whether the video plays (during focus), `sync()` enforces it, `nextVid()` advances in list order.

**UI.** The island (`#island`, variable `isl`) has states `compact`/`mini`/`open` (`setIsland`, `evalIsland`). Settings is a sheet (`#sheet`) rendered from the `PAGES` table by `renderPage()`, opened/closed with `openSheet`/`closeSheet`.

**Persistence.** Everything is saved to `localStorage` under the single key `lofi-pomo` by `save()` and restored in the boot block in `js/main.js`. Settings live in `S`, merged over defaults `DEF` — when adding a setting, add its default to `DEF`; when adding other persisted state, add it to both `save()` and the boot restore.
