SAMMOHANA ROYAL ARCADE DASHBOARD UPDATE

This package contains the updated dashboard integration files:
- index.html (provided as sammohana-royal-index.html)
- sammohana-royal-arcade.css
- sammohana-royal-courtyard.svg

UPLOAD
1. Extract the ZIP.
2. Upload all three files to the ROOT of the existing Sammohana GitHub repository.
3. Rename sammohana-royal-index.html to index.html and replace the existing root index.html.
4. Keep the CSS and SVG filenames exactly as provided.
5. Do NOT delete or replace styles.css, sammohana.css, app.js, word-quest.js, word-quest-data.js, itihasa-yatra.js, mindsprint.js, or other game assets.
6. Commit the changes and refresh the GitHub Pages site. If the old view remains, hard-refresh or clear the browser cache.

The new index loads the new royal arcade stylesheet after the existing stylesheets. Existing game view markup, game launch button IDs, script references, and progress-related application code are retained. The new bottom lobby shortcuts forward to the existing app controls: Daily Quest -> daily challenge, Leaderboard -> achievements, Rewards -> daily reward, Progress -> profile/progress, Settings -> settings.

This is a visual dashboard update, not a backend or gameplay update. The reference image is used as the design target; the courtyard SVG is original supporting artwork. Verify the live site on mobile after upload.
