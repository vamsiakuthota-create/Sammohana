SAMMOHANA — game scrolling fix

I inspected the current repository CSS and game view markup. The root cause was the
global rule `html,body { height:100%; overflow:hidden }` in sammohana-royal-arcade.css.
That rule was needed to lock the dashboard artwork to the viewport, but it also blocked
the longer Word Quest, Itihasa Yatra and MindSprint screens from scrolling.

This replacement keeps the dashboard locked, but restores normal vertical page scrolling
whenever any of the three game views is active. No game JavaScript, game data, HTML,
button handlers or saved progress is changed.

UPLOAD
1. Replace the repository-root sammohana-royal-arcade.css with the included file.
2. Keep the existing sammohana-reference-lobby.png in the repository root.
   This ZIP does not include or replace the artwork.
3. Do not replace index.html or any game .js files.
4. Reload the site with:
   https://vamsiakuthota-create.github.io/Sammohana/?v=game-scroll-fix

ZIP integrity checked. The fix is based on the current GitHub source, but has not been
deployed or live-device tested from this session.
