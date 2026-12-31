SAMMOHANA — reference-image dashboard build

This package uses the exact dashboard reference image supplied in the conversation as
the visual canvas. The game launch areas and bottom navigation are transparent clickable
hotspots connected to the existing button IDs in index.html. The existing game views,
scripts, game data, and localStorage progress are not replaced.

UPLOAD
1. In the Sammohana repository root, replace sammohana-royal-arcade.css with the file here.
2. Upload sammohana-reference-lobby.png to the same repository root.
3. Keep index.html, styles.css, sammohana.css, app.js, word-quest.js,
   itihasa-yatra.js, mindsprint.js and all game data files unchanged.
4. Commit both files together.
5. Open:
   https://vamsiakuthota-create.github.io/Sammohana/?v=reference-lobby

NOTE
The dashboard artwork is a flattened reference image; the visible text/artwork is part
of that image. Clickable game launch zones and bottom navigation are transparent overlays.
The supplied source reference has a portrait composition, so this build fills the phone
viewport to preserve the full artwork. It has not been deployed to GitHub from this session.
