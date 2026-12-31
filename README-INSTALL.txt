SAMMOHANA — REFERENCE DASHBOARD PATCH

This patch locks the main dashboard to the exact supplied reference-screen composition.
It does not replace Word Quest, Itihasa Yatra, MindSprint, their scripts, or saved progress.

1. Copy these three files into the SAME GitHub Pages folder as index.html:
   - sammohana-reference-dashboard.png
   - sammohana-reference-dashboard.css
   - sammohana-reference-dashboard.js

2. In index.html, add this line AFTER the existing sammohana-royal-arcade.css link:
   <link rel="stylesheet" href="sammohana-reference-dashboard.css">

3. Add this script AFTER the existing game scripts and dashboard click-handler script,
   immediately before </body>:
   <script src="sammohana-reference-dashboard.js"></script>

4. Commit/upload the changed index.html and the three patch files.

The visible artwork is the supplied reference screenshot. Transparent tap zones route the
three portals and five bottom-nav items to the existing working controls. The reference
image's displayed sample level/currency figures are artwork, not live counters.

If your current index.html has changed substantially, do not replace it with an older copy;
only add the two lines above and upload the three patch files.
