# Pomodoro

A pomodoro timer with your own YouTube videos.

- **Focus:** your video plays large and centred, over a softly blurred cozy room.
- **Break:** the blur lifts and the video glides into the laptop on the coffee table. The fire crackles, and the dog stirs in its sleep. On a long break it sits up and wags; it lies back down when the break ends. Click the dog to pet it.
- **Timer:** a Dynamic Island style bar at the top. Hover the bar to see the time, click it to open the full timer and the video list. Breaks start by themselves after a focus session; focus waits for you (both can be changed under Settings > Timer). A session that ended while the page was closed is counted quietly and the next one waits.
- **Videos:** one list of YouTube videos and playlists. Paste a link (full URL, short link or id) in the island or under Settings > Videos; a link with `list=` in it adds the whole playlist. Everything plays in order and keeps playing through your breaks.
- **Room:** in light appearance it follows your real time of day; in dark it is always evening, with the lamp on and the fire glowing. Either way it shows your local weather (set a city under Settings > Room; data from Open-Meteo). Appearance follows your system or your choice.

Everything works with clicks and hover; there are no keyboard shortcuts. Settings and the video list are stored in your browser (localStorage).

Plain HTML, CSS and JS (native ES modules), no build step and no web fonts. Serve the folder (for example `python3 -m http.server`) and open it, or use GitHub Pages.

The painted experiment with drawn scenes, the coding desk theme and the walking dog lives on the `experiment-painted` branch.
