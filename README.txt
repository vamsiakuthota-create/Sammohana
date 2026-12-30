SAMMOHANA dashboard update

Upload/replace these five files in the ROOT of your existing Sammohana GitHub repository:
1. sammohana-royal-arcade.css
2. sammohana-royal-courtyard.svg
3. word-quest-hero.svg
4. itihasa-yatra-hero.svg
5. mindsprint-hero.svg

Keep index.html and all JavaScript files unchanged. Your index.html already loads
sammohana-royal-arcade.css and references the four SVG assets by these names.
This refresh changes the dashboard presentation/art only; it does not change game
logic, launch button IDs, or saved-progress keys.

After committing, open the site with a cache-busting query, for example:
https://vamsiakuthota-create.github.io/Sammohana/?refresh=royal2
If the browser still shows old assets, clear the site cache or open in a private tab.
