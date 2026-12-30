SAMMOHANA ROYAL COURTYARD V2
================================

This package contains a replacement dashboard stylesheet only.

Install:
1. Open the Sammohana GitHub repository.
2. Replace the root file: sammohana-royal-arcade.css
3. Do NOT replace index.html, app.js, sammohana.js, word-quest.js,
   itihasa-yatra.js, mindsprint.js, or word-quest-data.js.
4. Keep the existing root assets:
   - sammohana-royal-courtyard.svg
   - word-quest-hero.svg
   - itihasa-yatra-hero.svg
   - mindsprint-hero.svg
5. Commit the CSS replacement.
6. Refresh the site with a cache-busting query, for example:
   https://vamsiakuthota-create.github.io/Sammohana/?v=royal2

What this changes:
- Three portal-style game gateways in one row, with Word Quest emphasized.
- Royal courtyard background and gold/blue/violet portal treatments.
- Compact header HUD and bottom five-action navigation.
- Mobile sizing rules and reduced-motion support.

What this deliberately preserves:
- Existing HTML and every game launch button ID.
- Existing scripts, game views, and localStorage progress keys.
- Existing bottom navigation action mapping.

Validation:
- CSS file is packaged as UTF-8 plain text.
- The existing repository HTML was inspected to confirm the selectors and
  game button IDs used by this stylesheet.
- This environment cannot render the live page in an Android browser, so
  visual appearance still needs a quick device check after upload.
