SAMMOHANA - ITIHASA YATRA QUIZ PATCH

Files:
- itihasa-yatra.js: adds a separate 10-question quiz flow to each existing mission.
- itihasa-quiz.css: styles the quiz panel and answer feedback.
- index.html: adds the quiz stylesheet link. All existing game script references remain in place.

Install:
1. Back up your current three files.
2. Replace the existing itihasa-yatra.js with this version.
3. Upload itihasa-quiz.css beside index.html.
4. Replace index.html with this version (the only change is the added stylesheet link).
5. Hard-refresh the site after GitHub Pages finishes publishing.

Important content note:
The quiz currently creates 25 question variants per mission from that mission's existing event, character-association, or clue data. It selects 10 per attempt and records the best score separately in localStorage under sammohana_itihasa_quiz_v1. This is a functional first quiz integration, not 1,250 individually researched/editorially authored questions. It does not mark a mission complete or change existing mission progress.
