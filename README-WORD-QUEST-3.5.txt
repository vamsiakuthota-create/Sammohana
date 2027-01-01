SAMMOHANA WORD QUEST 3.5 — FINAL HERO SPACING FIX

This is a tiny follow-up to Word Quest 3.4. It addresses the two visual issues noticed on the phone screenshot.

CHANGES
- Adds a gentle idle animation to the fox companion.
- Adds a soft glow pulse to Continue Adventure.
- Adds subtle press/hover feedback to game tiles and secondary controls.
- Improves keyboard focus visibility and touch target feedback.
- Adds top breathing room so the hero panel border is fully visible below the header.
- Moves the fox to the lower-right corner and reserves clear space so it no longer overlaps Continue Adventure.
- Keeps the Continue button as the primary action.
- Respects the device's Reduce Motion accessibility setting.

FILES IN THIS PATCH
- word-quest.js
- wq-crossword-card.webp
- wq-hunter-card.webp
- wq-sentence-card.webp
- wq-daily-card.webp

INSTALL
1. Back up the current five files.
2. Extract this ZIP.
3. Upload/replace these five files in the same repository folder as index.html.
4. Keep all other SAMMOHANA files unchanged.
5. Commit, then hard-refresh the site on your phone.

FUNCTIONALITY
The existing click handlers for Continue Adventure, the four game tiles, Adventure Map, Rewards, Themes, More Tools, Word Notebook and Photo Detective are retained. This patch changes presentation and touch feedback, not puzzle rules or saved-progress keys.

TEST ON DEVICE
Tap each game tile and secondary shortcut, expand More Tools, verify Continue Adventure resumes the expected level, and check a narrow phone viewport. Static checks cannot replace live browser/device testing.
