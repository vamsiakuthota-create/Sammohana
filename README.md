# SAMMOHANA — Play • Learn • Discover

A single-repository, GitHub Pages-ready gaming platform containing three distinct games:

1. **Word Quest** — the existing 365-level vocabulary puzzle game (preserved from the latest Crazy Play World build).
2. **Itihasa Yatra** — bilingual Ramayana and Mahabharata missions: chronology, character matching and hidden-clue exploration.
3. **MindSprint** — bilingual knowledge arcade with Speed Rush, Brain Battle, Map Master, Sequence Master and Final Boss.

## Upload to GitHub

1. Download and extract the ZIP.
2. Upload **the contents of the extracted folder** to the root of your `sammohana` repository.
3. Replace the existing `index.html`, `app.js`, `styles.css`, `word-quest.js`, and `word-quest-data.js` with the included versions.
4. Make sure the `assets/` folder and the new JavaScript/CSS files are uploaded with their folder structure intact.
5. Commit the changes.
6. In GitHub, open **Settings → Pages** and confirm the site is published from the intended branch and root folder.

No build step, package installation, server-side code or external API is required. The Google Fonts link is optional; system font fallbacks are included.

## Included files

- `index.html` — Sammohana launcher and all game views.
- `styles.css` — retained Word Quest styling.
- `app.js` — retained player profile, XP, coins, rewards, settings and local save logic.
- `word-quest.js`, `word-quest-data.js` — retained 365-level Word Quest engine and content.
- `itihasa-yatra.js` — new bilingual mythology missions.
- `mindsprint.js` — new bilingual knowledge arcade.
- `sammohana.js`, `sammohana.css` — platform integration and visual design.
- `assets/` — original bundled SVG game artwork and favicon.
- `validate-levels.js` — Word Quest data validator.

## Progress and language

- Word Quest continues using its existing `CK_WQ_APP_STATE_V2` local-storage key, so existing Word Quest progress in the same browser is retained.
- Itihasa Yatra and MindSprint each have their own language setting and progress storage.
- Game progress is stored locally in the browser/device. It does not sync between devices and there is no online leaderboard or account backend yet.
- The first run can migrate the basic Akshara Quest XP and sound preference if those older `aq_*` browser keys exist.

## Current playable scope

### Itihasa Yatra
- Ramayana: Forest Trail, Symbols of the Epic, Ashoka Vatika Clues.
- Mahabharata: Road to Kurukshetra, Heroes & Their Marks, Chariot of Wisdom.
- Story note reminds players that regional and textual traditions may differ.

### MindSprint
- Speed Rush — timed rapid-fire questions.
- Brain Battle — five-question knowledge round.
- Map Master — five Indian geography questions.
- Sequence Master — chronological ordering.
- Final Boss — mixed-subject challenge.
- Question explanations include a reference family/source note. The current question bank is a starter set and should be expanded and periodically reviewed before being marketed as formal exam preparation.

## Validation performed

- JavaScript syntax checks (`node --check`) for all application scripts.
- Word Quest validator: 8 chapters, 6 modes, 365 levels, 60-word bank; 0 errors and 0 warnings.
- The app is plain HTML/CSS/JavaScript and designed for GitHub Pages.

## Important

The new platform intentionally launches only Word Quest, Itihasa Yatra and MindSprint. Crazy Kitchen is not linked from this Sammohana dashboard. Its old files are not needed for this build.
