SAMMOHANA – Itihasa Yatra: 15-question bilingual mission quiz update

UPLOAD
Replace these files in the SAME repository folder where the current Itihasa Yatra files live:
- itihasa-yatra.js
- itihasa-world-art.css
- itihasa-ramayana-art.webp
- itihasa-mahabharata-art.webp
- itihasa-journey-map.webp
- itihasa-quiz-banks.js

Keep the existing index.html and other game files. If index.html already loads itihasa-quiz-banks.js and itihasa-yatra.js, do not add duplicate script tags. Keep the quiz-bank script before the Itihasa Yatra script for compatibility with the older bank data.

WHAT CHANGED
- Every one of the 50 existing missions (25 Ramayana + 25 Mahabharata) now creates a 15-question bilingual English/Telugu quiz from that mission's own events, character associations, or scene clues.
- Each quiz has 5 beginner, 5 intermediate and 5 advanced questions, shuffled for replay.
- Each answer explanation is bilingual and contains at least two sentences.
- The previous generic quiz-bank questions are no longer used by the quiz flow; the questions are generated from the actual mission activity content in itihasa-yatra.js.
- Existing mission IDs, Kanda/Parva grouping, artwork, activity gameplay, completion keys and player progress storage are preserved.

AFTER UPLOAD
1. Commit all six files to GitHub.
2. Wait for GitHub Pages to publish, then hard-refresh the site (or open it in a private tab).
3. Open Itihasa Yatra and test one quiz in each epic, then try missions from different Kandas and Parvas.
4. Switch between English and Telugu and verify the question, options and explanation language.

CONTENT NOTE
The questions are grounded in the story events, pairs and clues already defined by each mission. The epic traditions can differ across regional and textual recensions; the existing in-game story note remains applicable.
