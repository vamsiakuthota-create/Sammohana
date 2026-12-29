# Akshara Quest — 3-in-1 Bilingual Game Bundle (EN / TE)

A lightweight, mobile-first HTML5 game hub combining:
1. **Akshara Quest** (Word building with English & Telugu hints)
2. **Mythology Arena** (Interactive Timeline Ordering + Character-to-Relic Matching)
3. **Competitive Blitz** (Rapid-fire True / False with Rival Boss HP bar & combos)

## How to Run Locally
Because `app.js` loads `data/game-data.json` via `fetch()`, run a quick local server instead of opening `index.html` via `file://`:
- Using Python: `python -m http.server 8000`
- Then open `http://localhost:8000`

## Deploying to GitHub Pages
Upload all files inside this folder (`index.html`, `styles.css`, `app.js`, and `data/game-data.json`) to your GitHub repository root and enable **GitHub Pages**.
