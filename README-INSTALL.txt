SAMMOHANA — clickability fix

The previous CSS hid .sam-card-content with display:none. The original launch buttons
were inside that hidden container, so they could not be tapped. This update changes the
wrappers to display:contents and puts the original game buttons into large transparent
touch zones over each gateway. The existing app.js, itihasa-yatra.js and mindsprint.js
launch handlers are preserved.

Upload:
1. Replace root sammohana-royal-arcade.css with the included CSS.
2. Keep sammohana-reference-lobby.png in the repository root (add included copy only if missing).
3. Leave index.html, game scripts and game data unchanged.
4. Open https://vamsiakuthota-create.github.io/Sammohana/?v=touchfix-2

ZIP integrity checked. Not deployed or live-device tested from this session.
