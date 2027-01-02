SAMMOHANA – ITIHASA YATRA
Mahabharata: 45 missions across all 18 Parvas

WHAT IS INCLUDED
- Updated itihasa-yatra.js
- 45 Mahabharata missions (25 existing mission IDs retained; 20 new missions added)
- All 18 Parvas represented in canonical order
- Bilingual English/Telugu activity content
- 15 generated MCQ questions per mission, with 5 beginner, 5 intermediate and 5 advanced questions
- Four distinct answer choices per question and bilingual explanations
- Quiz distractors are selected from the same activity family to reduce unrelated choices
- Existing Ramayana missions and the Itihasa Yatra interface are retained

HOW TO UPDATE YOUR GITHUB REPOSITORY
1. Download and extract this ZIP.
2. Open your existing SAMMOHANA repository.
3. Replace only the existing itihasa-yatra.js with the file from this ZIP.
4. Do not replace index.html, CSS, artwork, or other files for this update.
5. Commit the change and wait for GitHub Pages to publish.
6. Open the site in a private/incognito tab or hard-refresh it to avoid a cached JavaScript file.

WHAT TO TEST ON THE LIVE SITE
- Open Mahabharata and confirm all 18 numbered Parva tabs appear in order.
- Check the mission count in each Parva and confirm the 45 total.
- Open one timeline, one match, and one discover mission.
- Start quizzes in early, middle and later Parvas.
- Switch English/Telugu and verify question, options and explanation text.
- Confirm existing completion/progress is still present.
- Recheck Ramayana mission screens and progress after replacing the shared JS file.

COMPATIBILITY
- Existing Mahabharata IDs maha-order, maha-match, maha-find and maha-extra-01 through maha-extra-22 are preserved.
- 20 new Mahabharata mission IDs are added.
- Existing Ramayana 35 missions and their IDs are preserved.
- Progress keys remain:
  sammohana_itihasa_v1
  sammohana_itihasa_quiz_v1
- Replace only itihasa-yatra.js.

CONTENT NOTE
The mission map follows the standard 18-Parva sequence. The epic exists in multiple recensions and regional retellings; this build uses commonly narrated episodes and labels tradition-dependent details where relevant. A final human editorial review against the edition/tradition selected for publication is still recommended.
