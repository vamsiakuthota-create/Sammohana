SAMMOHONA — REPAIRED INTEGRATED BUILD

This ZIP is based on the latest integrated release and includes: the approved Portal Realm dashboard, Word Quest, Itihasa Yatra, MindSprint competitive exam tracks, and the Itihasa 24-hour unlock timer.

Itihasa repair:
- Restores the bilingual 20-chapter quiz bank (10 Ramayana + 10 Mahabharata; 25 questions per chapter).
- The first 10 matching mission nodes in each epic now open their own quiz directly. Quiz nodes are marked “25 QUESTION QUIZ”.
- Quiz completion writes to the shared Itihasa progress store. Returning to the map lets the existing 24-hour unlock logic start the next timer.
- Removes the detached “Open 20 Chapter Quizzes” button.
- Adds a more colourful, glossy Candy-land treatment to the zigzag map.

Install: extract every file in this ZIP into the Sammohana GitHub repository root and replace matching files. Do not upload only selected files.

Validation performed: JavaScript syntax checks, mission/quiz ID alignment, 25 questions per chapter, duplicate HTML ID scan, Word Quest level validator, and ZIP CRC integrity. Browser/live-site testing is still required; no claim of zero runtime bugs is made.
