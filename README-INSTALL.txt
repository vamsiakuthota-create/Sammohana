SAMMOHANA — game scrolling fix V2

The previous fix restored body scrolling, but the mobile browser is still not scrolling
the game content reliably. This version makes the active game screen itself the scroll
container (fixed to the phone viewport with overflow-y:auto and touch-action:pan-y).
The dashboard remains locked to its artwork and the game header stays sticky.

Applies to:
- Word Quest (#view-word)
- Itihasa Yatra (#view-itihasa)
- MindSprint (#view-mind)

Upload:
1. Replace repository-root sammohana-royal-arcade.css with this file.
2. Keep the existing sammohana-reference-lobby.png and all other files unchanged.
3. Do not replace index.html or any game JavaScript/data files.
4. Reload:
   https://vamsiakuthota-create.github.io/Sammohana/?v=game-scroll-v2

This ZIP contains only the CSS and instructions. Archive integrity was checked.
It has not been deployed or live-tested from this session.
