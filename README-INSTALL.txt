SAMMOHANA – Itihasa Yatra required update files

Upload the 8 operational files in this ZIP to the ROOT of your existing GitHub repository, replacing matching files. Keep all unrelated Word Quest, MindSprint, dashboard and other assets unchanged.

index.html is included because it must load itihasa-quiz-banks.js BEFORE itihasa-yatra.js. If you have made other manual edits to index.html since this base version, preserve those edits and add this script tag before the Itihasa runtime script:
<script src="itihasa-quiz-banks.js"></script>

This package includes the existing 50 Itihasa missions, bilingual quiz bank and visual assets/integration. It does not include the additional proposed gameplay modes as new mechanics.
