(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const st = () => window.APP_STATE;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));

  let activeMode = 'crossword';
  let activeChapter = 1;
  let mapPage = 0;
  let cleanupFn = null;

  function clearCleanup() {
    if (typeof cleanupFn === 'function') { cleanupFn(); cleanupFn = null; }
  }

  function rewardLevel(levelObj, stars, correctCount) {
    const s = st();
    const lvl = levelObj.level;
    const prevStars = s.levelStars[lvl] || 0;
    const prevBest = s.bestScores[lvl] || 0;
    const claimed = s.levelRewardsClaimed[lvl] || { xp: 0, coins: 0 };

    s.levelStars[lvl] = Math.max(prevStars, stars);
    s.bestScores[lvl] = Math.max(prevBest, correctCount);
    if (stars > 0 && lvl === s.unlockedLevel) {
      s.unlockedLevel = Math.min(365, lvl + 1);
    }

    const targetXp = s.bestScores[lvl] * 25;
    const targetCoins = s.levelStars[lvl] * 15;
    const gainXp = Math.max(0, targetXp - claimed.xp);
    const gainCoins = Math.max(0, targetCoins - claimed.coins);
    s.levelRewardsClaimed[lvl] = { xp: Math.max(claimed.xp, targetXp), coins: Math.max(claimed.coins, targetCoins) };
    s.xp += gainXp;
    s.coins += gainCoins;

    window.playSfx('win');
    if (stars >= 2) window.launchConfetti();
    window.refreshDashboard();
    return { gainXp, gainCoins };
  }

  function openVictoryModal(levelObj, stars, correctCount, rew) {
    const word = levelObj.words[0].word;
    const isSaved = (st().favouriteWords || []).includes(word);
    const nextLevelNumber = Math.min(365, levelObj.level + 1);
    const nextLvl = window.WQ2_LEVELS[nextLevelNumber - 1];
    const hasNextLevel = levelObj.level < 365;
    window.openModal(`Level ${levelObj.level} Cleared`, `
      <div class="stat-grid">
        <div class="stat-box"><strong>${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</strong><span>Stars</span></div>
        <div class="stat-box"><strong>+${rew.gainXp}</strong><span>XP Earned</span></div>
        <div class="stat-box"><strong>+${rew.gainCoins}</strong><span>Coins</span></div>
      </div>
      <p><strong>Correct Answers:</strong> ${correctCount} • <strong>Word Learned:</strong> ${esc(word)}</p>
      <div class="explain-card">${esc(levelObj.explanation)}</div>
      <div class="action-row">
        <button id="vic-save" class="btn-ghost">${isSaved ? 'Saved in Notebook' : 'Save Word'}</button>
        <button id="vic-retry" class="btn-ghost">Replay</button>
        ${hasNextLevel ? '<button id="vic-next" class="btn-gold">Next Level</button>' : '<strong class="wq-campaign-complete">🏆 You completed all 365 levels!</strong>'}
        <button id="vic-map" class="btn-ghost">Chapter Map</button>
      </div>
    `);
    $('vic-save').onclick = () => {
      window.toggleFavouriteWord(word);
      $('vic-save').textContent = (st().favouriteWords || []).includes(word) ? 'Saved in Notebook' : 'Save Word';
    };
    $('vic-retry').onclick = () => { $('modal-close').click(); openLevel(levelObj, activeMode); };
    if (hasNextLevel && $('vic-next')) $('vic-next').onclick = () => { $('modal-close').click(); openLevel(nextLvl, recommendedModeForLevel(nextLevelNumber)); };
    $('vic-map').onclick = () => { $('modal-close').click(); renderChapterMap(); };
  }

  function openNotebookModal() {
    const s = st();
    window.openModal('Personal Vocabulary Notebook', `
      <p><strong>Saved Favourites (${s.favouriteWords.length}):</strong> ${esc(s.favouriteWords.join(', ') || 'None yet')}</p>
      <p><strong>Learned Words (${s.learnedWords.length}):</strong> ${esc(s.learnedWords.slice(-20).join(', ') || 'None yet')}</p>
      <p><strong>Wrong-Answer Review (${s.wrongReview.length}):</strong> ${esc(s.wrongReview.join(', ') || 'Clean slate')}</p>
    `);
  }

  const PRIMARY_MODE_IDS = ['crossword', 'hunter', 'sentence'];
  const BONUS_MODE_IDS = ['detective', 'categories', 'connect'];

  // Guided progression introduces one mechanic at a time. Players can still
  // switch to any mode from the in-game mode strip (Free Play).
  function recommendedModeForLevel(level) {
    if (level <= 20) return 'crossword';
    if (level <= 40) return 'hunter';
    if (level <= 60) return 'sentence';
    if (level <= 80) return 'detective';
    if (level <= 100) return 'categories';
    const rotation = ['crossword', 'hunter', 'sentence', 'detective', 'categories'];
    return rotation[(level - 101) % rotation.length];
  }

  function modeCardMarkup(mode, secondary) {
    const art = { crossword: '🧩', hunter: '🔎', sentence: '✍️', detective: '🕵️', categories: '🎯', connect: '🔤' };
    return `<button type="button" class="wq-mode-card ${secondary ? 'secondary' : ''}" data-mode="${mode.id}">
      <span class="wq-mode-icon" aria-hidden="true">${art[mode.id] || '✨'}</span>
      <span class="wq-mode-copy"><strong>${esc(mode.name)}</strong><small>${esc(mode.desc)}</small></span>
      <span class="wq-mode-arrow" aria-hidden="true">›</span>
    </button>`;
  }

  const WQ_THEMES = [
    { id: 'forest', name: 'Enchanted Forest', icon: '🌿', unlockAt: 0, desc: 'The original Word Quest world.' },
    { id: 'ocean', name: 'Ocean Realm', icon: '🌊', unlockAt: 25, desc: 'A cool, luminous ocean palette.' },
    { id: 'sunset', name: 'Sunset Kingdom', icon: '🌅', unlockAt: 75, desc: 'Warm amber and sunset tones.' },
    { id: 'cosmic', name: 'Cosmic Library', icon: '🌌', unlockAt: 150, desc: 'A deep celestial puzzle world.' }
  ];

  function completedLevelCount() {
    return Object.values(st().levelStars || {}).filter((v) => (+v || 0) > 0).length;
  }

  function unlockedWQThemes() {
    const done = completedLevelCount();
    return WQ_THEMES.filter((t) => done >= t.unlockAt);
  }

  function applyWQTheme() {
    const root = $('wq-container');
    if (!root) return;
    const s = st();
    const available = unlockedWQThemes();
    let selected = WQ_THEMES.some((t) => t.id === s.wqSelectedTheme && available.some((u) => u.id === t.id)) ? s.wqSelectedTheme : 'forest';
    s.wqSelectedTheme = selected;
    root.classList.remove('wq-theme-forest', 'wq-theme-ocean', 'wq-theme-sunset', 'wq-theme-cosmic');
    root.classList.add(`wq-theme-${selected}`);
  }

  function ensureWQEnhancementStyles() {
    if (document.getElementById('wq-preandroid-enhancement-styles')) return;
    const style = document.createElement('style');
    style.id = 'wq-preandroid-enhancement-styles';
    style.textContent = `
      .wq-player-pulse{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;margin:12px 0 16px}
      .wq-pulse-item{padding:10px 12px;border:1px solid rgba(148,163,184,.2);border-radius:15px;background:linear-gradient(145deg,rgba(18,34,59,.94),rgba(28,42,70,.92));color:#eaf2ff;min-width:0}
      .wq-pulse-item strong{display:block;font-size:1.05rem;color:#f8d978}.wq-pulse-item small{display:block;margin-top:2px;color:#b9c9df;font-size:.7rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .wq-theme-launch{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:10px 0 16px;padding:12px 14px;border:1px solid rgba(148,190,255,.22);border-radius:16px;background:rgba(12,28,52,.72);color:#f8fbff}
      .wq-theme-launch strong{display:block}.wq-theme-launch small{display:block;color:#b8c9e0;margin-top:2px}.wq-theme-launch button{flex:0 0 auto}
      .wq-theme-choice{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;margin:8px 0;padding:12px;border:1px solid rgba(148,163,184,.28);border-radius:14px;background:#172b49;color:#f8fafc;text-align:left}
      .wq-theme-choice:disabled{opacity:.52}.wq-theme-choice.active{border-color:#facc15;box-shadow:0 0 0 2px rgba(250,204,21,.16)}
      .wq-theme-choice strong,.wq-theme-choice small{display:block}.wq-theme-choice small{color:#c3d2e5;margin-top:3px}
      #wq-container.wq-theme-ocean .wq-home-hero{border-color:rgba(34,211,238,.42)}
      #wq-container.wq-theme-sunset .wq-home-hero{border-color:rgba(251,146,60,.48)}
      #wq-container.wq-theme-cosmic .wq-home-hero{border-color:rgba(167,139,250,.5)}
      #wq-container.wq-theme-ocean .wq-mode-card{border-color:rgba(34,211,238,.35)}
      #wq-container.wq-theme-sunset .wq-mode-card{border-color:rgba(251,146,60,.35)}
      #wq-container.wq-theme-cosmic .wq-mode-card{border-color:rgba(167,139,250,.4)}
      /* Word Quest 3.2: illustrated, compact quick-play screen */
      #wq-container .wq-v32-hero{position:relative;isolation:isolate;overflow:hidden;min-height:300px;padding:24px 22px;border:1px solid rgba(250,214,116,.55);border-radius:28px;background:radial-gradient(ellipse at 78% 20%,rgba(62,194,213,.35),transparent 38%),linear-gradient(125deg,#123d5b 0%,#14516a 48%,#172b53 100%);box-shadow:inset 0 0 45px rgba(3,15,35,.25),0 14px 34px rgba(0,0,0,.2);color:#fff}
      #wq-container .wq-v32-hero:before{content:"";position:absolute;z-index:-1;inset:0;background:radial-gradient(circle at 12% 15%,rgba(255,255,255,.16) 0 3px,transparent 4px),radial-gradient(circle at 82% 25%,rgba(255,226,139,.2) 0 3px,transparent 4px);background-size:48px 48px,65px 65px;opacity:.7}
      #wq-container .wq-v32-hero-copy{position:relative;z-index:2;max-width:76%}#wq-container .wq-v32-kicker{display:inline-block;padding:7px 13px;border:1px solid rgba(255,218,119,.5);border-radius:99px;color:#ffda75;font-weight:900;letter-spacing:.12em;font-size:.76rem}
      #wq-container .wq-v32-hero h2{font-size:clamp(1.65rem,5vw,2.5rem);line-height:1.08;margin:15px 0 8px;color:#fff;text-shadow:0 3px 12px #07172d}#wq-container .wq-v32-hero p{color:#d8eafa;margin:0 0 12px;font-size:.98rem}
      #wq-container .wq-v32-progress{height:11px;border-radius:99px;background:rgba(255,255,255,.2);overflow:hidden;max-width:480px}#wq-container .wq-v32-progress span{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#b9f56d,#18d6c0)}
      #wq-container .wq-v32-meta{display:flex;justify-content:space-between;gap:8px;color:#d8eaff;font-size:.82rem;font-weight:800;margin:7px 0 13px}
      #wq-container .wq-v32-play{width:100%;max-width:480px;min-height:58px;border:2px solid #ffe17a;border-radius:99px;background:linear-gradient(180deg,#ffd44f,#f59e0b);color:#17243b;font-size:1.08rem;font-weight:1000;box-shadow:0 0 0 4px rgba(255,199,55,.16),0 8px 20px rgba(0,0,0,.25)}
      #wq-container .wq-v32-fox{position:absolute;right:12px;bottom:8px;width:31%;max-width:190px;filter:drop-shadow(0 10px 12px rgba(0,0,0,.35));font-size:clamp(4rem,16vw,8rem);text-align:center;line-height:1}
      #wq-container .wq-v32-heading{text-align:center;margin:17px 0 12px;color:#fff;font-size:1.38rem;font-weight:1000;text-shadow:0 2px 8px #000;line-height:1.2}#wq-container .wq-v32-heading:before,#wq-container .wq-v32-heading:after{content:'✦';color:#a9dc85;font-size:.82em;margin:0 9px}
      #wq-container .wq-v32-games{display:grid;width:100%;max-width:760px;margin:0 auto;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:12px;row-gap:11px;align-items:stretch}
      #wq-container .wq-v32-game{position:relative;display:block;width:100%;min-width:0;aspect-ratio:1.83/1;border:2px solid rgba(255,255,255,.48);border-radius:20px;overflow:hidden;padding:0;background:#102b49;box-shadow:0 6px 15px rgba(0,0,0,.24);cursor:pointer;transition:transform .16s,filter .16s;justify-self:stretch}
      #wq-container .wq-v32-game:active{transform:scale(.97);filter:brightness(1.15)}#wq-container .wq-v32-game img{display:block;width:100%;height:100%;object-fit:contain;object-position:center}#wq-container .wq-v32-game:focus-visible{outline:3px solid #ffe17a;outline-offset:3px}
      #wq-container .wq-v32-secondary{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:11px;margin:17px 0 9px}
      #wq-container .wq-v32-secondary button{min-height:78px;border:1px solid rgba(143,181,226,.36);border-radius:20px;background:linear-gradient(155deg,#173b64,#101d37);color:#f5f8ff;font-weight:850;font-size:.82rem;padding:9px 5px;box-shadow:inset 0 1px rgba(255,255,255,.08),0 5px 12px rgba(0,0,0,.18)}
      #wq-container .wq-v32-secondary button .wq-tool-icon{display:block;font-size:1.45rem;line-height:1.2;margin-bottom:4px}
      #wq-container .wq-v32-more-toggle{display:flex;align-items:center;justify-content:space-between;width:100%;min-height:52px;margin:8px 0 10px;padding:0 16px;border:1px solid rgba(143,181,226,.28);border-radius:16px;background:rgba(17,31,55,.88);color:#eaf2ff;font-weight:850;font-size:.9rem}
      #wq-container .wq-v32-more-toggle .wq-chevron{font-size:1.2rem;color:#ffda75;transition:transform .18s}
      #wq-container .wq-v32-more-toggle[aria-expanded="true"] .wq-chevron{transform:rotate(180deg)}
      #wq-container .wq-v32-tools[hidden]{display:none!important}
      #wq-container .wq-v32-tools{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin:0 0 16px;padding:12px;border:1px solid rgba(119,163,210,.22);border-radius:18px;background:rgba(12,25,46,.72)}
      #wq-container .wq-v32-tool-link{display:flex;align-items:center;gap:10px;min-height:58px;padding:10px;border:1px solid rgba(143,181,226,.22);border-radius:14px;background:linear-gradient(145deg,#1a3455,#111d34);color:#f5f8ff;text-align:left;font-weight:800;font-size:.82rem}
      #wq-container .wq-v32-tool-link .wq-tool-icon{font-size:1.35rem;flex:0 0 auto}
      #wq-container .wq-v32-tools .wq-mode-card{min-width:0;margin:0;padding:10px;border-radius:14px;font-size:.8rem}
      #wq-container .wq-v32-streak{position:absolute;right:14px;top:14px;border:1px solid rgba(255,196,82,.6);border-radius:99px;padding:7px 11px;background:rgba(63,31,14,.72);color:#ffe5a0;font-weight:900;font-size:.82rem}
      @media(max-width:520px){#wq-container .wq-v32-hero{min-height:260px;padding:19px 15px}#wq-container .wq-v32-hero-copy{max-width:82%}#wq-container .wq-v32-fox{right:3px;bottom:10px;width:25%;font-size:4.5rem}#wq-container .wq-v32-games{column-gap:10px;row-gap:10px}#wq-container .wq-v32-game{border-radius:17px}#wq-container .wq-v32-secondary button{font-size:.72rem;min-height:68px}#wq-container .wq-v32-tools{gap:7px;padding:9px}}
      @media(max-width:370px){#wq-container .wq-v32-games{gap:8px}#wq-container .wq-v32-game{aspect-ratio:1.72/1}#wq-container .wq-v32-secondary{gap:7px}}

      .wq-map-intro{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:6px 0 14px;padding:14px 16px;border:1px solid rgba(148,190,255,.22);border-radius:18px;background:linear-gradient(135deg,rgba(22,45,82,.95),rgba(17,25,52,.96))}
      .wq-map-intro strong{display:block;font-size:1.02rem;color:#f8fbff}.wq-map-intro small{display:block;color:#b7c9e5;margin-top:3px}.wq-map-progress{min-width:118px;text-align:right;color:#f9d76b;font-weight:900;font-size:.82rem}
      .wq-map-progressbar{height:7px;width:140px;max-width:100%;background:rgba(255,255,255,.12);border-radius:99px;overflow:hidden;margin:7px 0 0 auto}.wq-map-progressbar span{display:block;height:100%;background:linear-gradient(90deg,#5eead4,#facc15);border-radius:inherit}
      .wq-level-map{position:relative;isolation:isolate;display:flex;flex-direction:column;align-items:center;gap:15px;max-width:560px;margin:0 auto;padding:20px 12px 28px;overflow:hidden;border:1px solid rgba(148,163,184,.16);border-radius:24px;background:radial-gradient(ellipse at 50% 0%,rgba(56,189,248,.15),transparent 45%),linear-gradient(180deg,#122b4b,#10243e 48%,#172d42)}
      .wq-level-map:before{content:"";position:absolute;z-index:-1;top:0;bottom:0;left:50%;width:5px;transform:translateX(-50%);background:repeating-linear-gradient(to bottom,rgba(255,255,255,.55) 0 9px,transparent 9px 18px);opacity:.35;border-radius:99px}
      .wq-map-node{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;width:72px;height:72px;flex:0 0 72px;border:3px solid rgba(255,255,255,.78);border-radius:24px 24px 28px 28px;color:#fff;background:linear-gradient(145deg,#38bdf8,#2563eb);box-shadow:0 6px 0 #173d75,0 10px 18px rgba(0,0,0,.28);font-weight:1000;cursor:pointer;transition:transform .16s,filter .16s}
      .wq-map-node:after{content:"";position:absolute;inset:5px;border:1px solid rgba(255,255,255,.28);border-radius:17px;pointer-events:none}.wq-map-node:hover:not(:disabled){filter:brightness(1.08)}
      .wq-map-node .wq-map-num{font-size:1.02rem;line-height:1.1}.wq-map-node .wq-map-stars{font-size:.68rem;letter-spacing:1px;color:#fff2a6;white-space:nowrap}
      .wq-map-node.done{background:linear-gradient(145deg,#fcd34d,#d97706);box-shadow:0 6px 0 #92400e,0 10px 18px rgba(0,0,0,.28);color:#4a2508;border-color:#fff1a8}.wq-map-node.done .wq-map-stars{color:#713f12}
      .wq-map-node.current{width:82px;height:82px;flex-basis:82px;border-radius:27px;background:linear-gradient(145deg,#5eead4,#0f9f92);box-shadow:0 0 0 7px rgba(94,234,212,.16),0 7px 0 #075e58,0 12px 24px rgba(0,0,0,.35);animation:wqCurrentPulse 2.1s ease-in-out infinite}
      .wq-map-node.locked{background:linear-gradient(145deg,#64748b,#334155);box-shadow:0 6px 0 #1e293b,0 8px 14px rgba(0,0,0,.2);border-color:rgba(203,213,225,.45);opacity:.68;cursor:not-allowed}
      .wq-map-node.boss{border-radius:50%;background:linear-gradient(145deg,#c084fc,#7c3aed);box-shadow:0 6px 0 #4c1d95,0 10px 20px rgba(0,0,0,.3)}.wq-map-node.boss.done{background:linear-gradient(145deg,#fde68a,#d97706);box-shadow:0 6px 0 #92400e}
      .wq-map-node:nth-child(6n+1){align-self:center;transform:translateX(-88px)}.wq-map-node:nth-child(6n+2){align-self:center;transform:translateX(-48px)}.wq-map-node:nth-child(6n+3){align-self:center;transform:translateX(48px)}.wq-map-node:nth-child(6n+4){align-self:center;transform:translateX(88px)}.wq-map-node:nth-child(6n+5){align-self:center;transform:translateX(48px)}.wq-map-node:nth-child(6n){align-self:center;transform:translateX(-48px)}
      .wq-map-node .wq-map-lock{font-size:1.1rem;line-height:1}.wq-map-node .wq-map-tag{font-size:.52rem;letter-spacing:.8px;text-transform:uppercase;opacity:.9}
      .wq-map-legend{display:flex;justify-content:center;gap:14px;flex-wrap:wrap;color:#cbd5e1;font-size:.72rem;margin:12px 0 0}.wq-map-legend span{display:inline-flex;align-items:center;gap:5px}.wq-map-dot{width:10px;height:10px;border-radius:50%;display:inline-block}.wq-map-dot.open{background:#2dd4bf}.wq-map-dot.done{background:#fbbf24}.wq-map-dot.locked{background:#64748b}
      @keyframes wqCurrentPulse{0%,100%{filter:brightness(1)}50%{filter:brightness(1.16)}}
      @media(max-width:420px){.wq-level-map{gap:13px;padding:17px 8px 24px}.wq-map-node{width:64px;height:64px;flex-basis:64px}.wq-map-node.current{width:74px;height:74px;flex-basis:74px}.wq-map-node:nth-child(6n+1){transform:translateX(-70px)}.wq-map-node:nth-child(6n+2){transform:translateX(-38px)}.wq-map-node:nth-child(6n+3){transform:translateX(38px)}.wq-map-node:nth-child(6n+4){transform:translateX(70px)}.wq-map-node:nth-child(6n+5){transform:translateX(38px)}.wq-map-node:nth-child(6n){transform:translateX(-38px)}.wq-map-progress{min-width:100%;text-align:left}.wq-map-progressbar{margin-left:0}}
      @media(prefers-reduced-motion:reduce){.wq-map-node.current{animation:none}.wq-map-node{transition:none}}
      /* Word Quest 3.0: storybook fantasy hub, companion and quest cards */
      .wq-hub.wq-hub-v3{grid-template-columns:minmax(0,1.08fr) minmax(170px,.92fr);min-height:290px;padding:clamp(17px,3.5vw,26px);border-color:rgba(255,221,143,.42);background:radial-gradient(ellipse at 78% 20%,rgba(255,214,116,.24),transparent 29%),radial-gradient(ellipse at 14% 100%,rgba(39,170,135,.35),transparent 40%),linear-gradient(135deg,#102b49 0%,#15506a 54%,#283a58 100%);box-shadow:0 18px 42px rgba(0,0,0,.28),inset 0 1px rgba(255,255,255,.12)}
      .wq-hub-v3:before{content:"";position:absolute;z-index:-1;inset:0;background:linear-gradient(180deg,transparent 54%,rgba(7,24,39,.38)),radial-gradient(circle at 70% 65%,rgba(255,238,171,.13) 0 2px,transparent 3px);background-size:auto,29px 29px;opacity:.8}
      .wq-hub-v3:after{height:230px;bottom:-65%;left:4%;right:-10%;background:linear-gradient(90deg,#1c806b,#427e62 55%,#ad8847);filter:blur(5px);opacity:.58}
      .wq-hub-v3 .wq-hub-copy{z-index:2}.wq-hub-v3 .wq-hub-kicker{display:inline-flex;align-items:center;gap:7px;padding:6px 10px;border:1px solid rgba(255,222,142,.25);border-radius:99px;background:rgba(8,24,43,.32);letter-spacing:1.5px}
      .wq-hub-v3 h2{font-size:clamp(1.55rem,4vw,2.25rem);text-shadow:0 3px 15px rgba(0,0,0,.25)}.wq-hub-v3 p{max-width:440px;line-height:1.45}.wq-hub-v3 .wq-progress-line{height:9px;border-radius:99px;background:rgba(255,255,255,.17);overflow:hidden}.wq-hub-v3 .wq-progress-line span{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#5eead4,#facc15);box-shadow:0 0 14px rgba(250,204,21,.42)}
      .wq-hub-v3 .wq-hub-art{min-height:220px}.wq-hub-v3 .wq-hub-portal{width:clamp(138px,23vw,205px);border-width:8px;background:radial-gradient(circle at 50% 34%,#fff5c4 0 7%,#a3e5c5 8% 22%,#348b83 23% 43%,#21476a 44% 66%,#142642 67%);box-shadow:0 0 0 10px rgba(255,220,130,.13),0 0 52px rgba(94,234,212,.38),inset 0 0 28px rgba(255,255,255,.3)}
      .wq-companion{position:absolute;z-index:3;right:3%;bottom:-2px;width:86px;height:100px;display:grid;place-items:center;font-size:4.2rem;filter:drop-shadow(0 8px 8px rgba(0,0,0,.35));animation:wqBuddyBob 3.2s ease-in-out infinite}.wq-companion-bubble{position:absolute;z-index:4;right:0;top:2px;max-width:145px;padding:8px 10px;border:1px solid rgba(255,255,255,.24);border-radius:13px 13px 3px 13px;background:rgba(8,22,39,.86);color:#fff;font-size:.68rem;line-height:1.3;box-shadow:0 6px 16px rgba(0,0,0,.2)}
      .wq-story-strip{display:flex;align-items:center;gap:11px;margin:10px 0 12px;padding:11px 13px;border:1px solid rgba(245,205,111,.23);border-radius:16px;background:linear-gradient(110deg,rgba(50,63,81,.92),rgba(24,42,62,.94));color:#f5f7ff}.wq-story-icon{flex:0 0 40px;width:40px;height:40px;display:grid;place-items:center;border-radius:13px;background:linear-gradient(145deg,#f8d77a,#c58a34);font-size:1.35rem}.wq-story-strip strong{display:block;font-size:.8rem}.wq-story-strip small{display:block;margin-top:3px;color:#c2d1e4;font-size:.7rem;line-height:1.35}
      .wq-quest-row{display:grid;grid-template-columns:1.2fr .8fr;gap:9px;margin:10px 0 4px}.wq-quest-card{display:flex;align-items:center;gap:10px;min-width:0;padding:11px;border:1px solid rgba(255,255,255,.13);border-radius:16px;background:linear-gradient(145deg,rgba(30,54,82,.96),rgba(15,30,52,.96));color:#f8fbff;text-align:left}.wq-quest-card .quest-art{font-size:1.7rem}.wq-quest-card strong{display:block;font-size:.76rem}.wq-quest-card small{display:block;margin-top:3px;color:#b8c9df;font-size:.64rem;line-height:1.25}.wq-quest-card.primary{border-color:rgba(250,204,21,.35);background:linear-gradient(120deg,rgba(102,75,29,.75),rgba(25,43,65,.98))}
      .wq-hub-v3 .wq-mode-launch{position:relative;overflow:hidden;min-height:105px;border-color:rgba(160,205,255,.28);background:linear-gradient(145deg,rgba(31,62,94,.98),rgba(15,31,55,.98));box-shadow:0 7px 18px rgba(0,0,0,.2)}.wq-hub-v3 .wq-mode-launch:after{content:"";position:absolute;width:75px;height:75px;right:-28px;bottom:-35px;border-radius:50%;background:rgba(111,211,198,.16)}.wq-hub-v3 .wq-mode-launch .emoji{font-size:1.9rem;filter:drop-shadow(0 3px 5px rgba(0,0,0,.3))}.wq-hub-v3 .wq-mode-launch b{font-size:.8rem}.wq-hub-v3 .wq-hub-footer button{border-color:rgba(159,192,232,.23);background:rgba(17,32,55,.92)}
      @keyframes wqBuddyBob{0%,100%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(-7px) rotate(3deg)}}
      @media(max-width:560px){.wq-hub.wq-hub-v3{grid-template-columns:1fr;min-height:270px;padding:16px}.wq-hub-v3 .wq-hub-art{position:absolute;right:-12px;top:58px;min-height:0;opacity:.58}.wq-hub-v3 .wq-hub-portal{width:160px}.wq-hub-v3 .wq-hub-copy p{max-width:78%}.wq-companion{right:8%;bottom:-25px;font-size:3.5rem}.wq-companion-bubble{right:4%;top:-15px;max-width:120px}.wq-quest-row{grid-template-columns:1fr 1fr;gap:7px}.wq-quest-card{padding:9px}.wq-quest-card .quest-art{font-size:1.4rem}.wq-hub-v3 .wq-mode-launch{min-height:96px}}
      @media(prefers-reduced-motion:reduce){.wq-companion{animation:none}}
      /* Word Quest 2.1: compact, app-like adventure hub */
      #wq-container.wq-compact{min-height:0;overflow:hidden}
      .wq-hub{position:relative;isolation:isolate;display:grid;grid-template-columns:minmax(0,1.15fr) minmax(190px,.85fr);gap:14px;min-height:250px;padding:clamp(16px,3vw,24px);overflow:hidden;border:1px solid rgba(157,196,255,.28);border-radius:24px;background:radial-gradient(ellipse at 78% 18%,rgba(251,191,36,.2),transparent 30%),linear-gradient(135deg,#102b4a 0%,#153d58 52%,#182c4b 100%);box-shadow:0 16px 36px rgba(0,0,0,.22)}
      .wq-hub:after{content:"";position:absolute;z-index:-1;inset:auto -8% -58% 24%;height:190px;border-radius:50%;background:linear-gradient(90deg,#176b64,#3b7d69 50%,#b07a39);filter:blur(2px);opacity:.65}
      .wq-hub-copy{align-self:center;min-width:0}.wq-hub-kicker{color:#f8d879;font-size:.72rem;font-weight:900;letter-spacing:1.8px}.wq-hub h2{margin:8px 0;font-size:clamp(1.35rem,3vw,2rem);line-height:1.12;color:#fff}.wq-hub p{margin:0 0 13px;color:#c5d8e9;font-size:.88rem}.wq-hub-art{position:relative;min-height:190px;display:grid;place-items:center}.wq-hub-portal{width:clamp(130px,20vw,190px);aspect-ratio:1;border-radius:50%;display:grid;place-items:center;border:7px solid rgba(255,232,157,.82);background:radial-gradient(circle at 50% 38%,#fef3c7 0 8%,#8bd8bd 9% 24%,#246b73 25% 44%,#182e55 45% 66%,#101c37 67%);box-shadow:0 0 0 9px rgba(250,204,21,.12),0 0 38px rgba(94,234,212,.3),inset 0 0 22px rgba(255,255,255,.22);color:#fff;font-size:2.7rem;text-shadow:0 3px 10px #10213a}.wq-hub-star{position:absolute;color:#ffe99a;font-size:1.3rem;animation:wqFloat 3s ease-in-out infinite}.wq-hub-star.one{top:12%;left:13%}.wq-hub-star.two{right:8%;top:24%;animation-delay:.8s}.wq-hub-star.three{bottom:12%;left:20%;animation-delay:1.3s}
      .wq-hub-actions{display:flex;gap:9px;flex-wrap:wrap}.wq-hub-actions button{min-height:43px}.wq-hub-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:11px 0}.wq-hub-stat{min-width:0;padding:9px 11px;border:1px solid rgba(148,190,255,.17);border-radius:14px;background:linear-gradient(145deg,rgba(18,34,59,.92),rgba(28,42,70,.86));color:#eaf2ff}.wq-hub-stat b{display:block;color:#f9d879;font-size:1rem}.wq-hub-stat small{display:block;color:#b9c9df;font-size:.68rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .wq-hub-section{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:12px 2px 8px}.wq-hub-section strong{color:#f7faff;font-size:.95rem}.wq-hub-section small{color:#9fb5d0;font-size:.72rem}
      .wq-mode-launchers{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}.wq-mode-launch{min-width:0;min-height:94px;padding:12px 8px;border:1px solid rgba(148,190,255,.22);border-radius:17px;background:linear-gradient(145deg,rgba(24,48,79,.96),rgba(17,30,55,.96));color:#f8fbff;text-align:center;box-shadow:0 5px 14px rgba(0,0,0,.16)}.wq-mode-launch:active{transform:translateY(2px)}.wq-mode-launch .emoji{display:block;font-size:1.65rem;margin-bottom:4px}.wq-mode-launch b{display:block;font-size:.78rem;line-height:1.2}.wq-mode-launch small{display:block;color:#aebfd6;font-size:.64rem;margin-top:4px}
      .wq-hub-footer{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.wq-hub-footer button{flex:1;min-width:105px;font-size:.76rem;padding:9px 10px}
      .wq-chapter-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:12px}.wq-chapter-card{position:relative;min-height:116px;padding:13px;text-align:left;border:1px solid color-mix(in srgb,var(--ch-color,#60a5fa) 50%,transparent);border-radius:18px;background:linear-gradient(145deg,rgba(25,47,77,.98),rgba(13,28,52,.98));color:#f8fbff;overflow:hidden}.wq-chapter-card:after{content:"";position:absolute;width:90px;height:90px;right:-22px;bottom:-38px;border-radius:50%;background:var(--ch-color,#60a5fa);opacity:.16}.wq-chapter-card strong,.wq-chapter-card small,.wq-chapter-card span{display:block;position:relative;z-index:1}.wq-chapter-card .chapter-emoji{font-size:1.35rem}.wq-chapter-card strong{font-size:.9rem;margin:3px 0}.wq-chapter-card small{color:#b8c9df;font-size:.68rem}.wq-chapter-card .chapter-progress{margin-top:8px;color:#f9d879;font-size:.68rem;font-weight:800}
      .wq-level-toolbar{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:10px 0}.wq-level-toolbar strong{color:#fff;font-size:.82rem}.wq-level-toolbar button{padding:8px 11px}.wq-level-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;padding:12px;border:1px solid rgba(148,163,184,.16);border-radius:20px;background:radial-gradient(ellipse at 50% 0%,rgba(56,189,248,.16),transparent 58%),linear-gradient(180deg,#122b4b,#10243e)}
      .wq-level-grid .wq-map-node{width:100%;height:auto;aspect-ratio:1;min-width:0;flex-basis:auto;border-radius:18px;transform:none!important}.wq-level-grid .wq-map-node.current{width:100%;height:auto;aspect-ratio:1}.wq-level-grid .wq-map-node .wq-map-tag{font-size:.45rem}.wq-level-grid .wq-map-node .wq-map-num{font-size:1rem}.wq-level-grid .wq-map-node .wq-map-stars{font-size:.58rem}
      .wq-map-pager{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:10px 0}.wq-map-pager span{color:#c4d4e8;font-size:.75rem}
      .wq-arena-compact .arena-top{position:relative;z-index:2}.wq-arena-compact #arena-stage{padding-bottom:12px}
      @keyframes wqFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
      @media(max-width:560px){.wq-hub{grid-template-columns:1fr;min-height:0;padding:15px}.wq-hub-art{position:absolute;right:-25px;top:30px;min-height:0;opacity:.28;pointer-events:none}.wq-hub-portal{width:155px}.wq-hub-copy{position:relative;z-index:1}.wq-hub-copy p{max-width:75%}.wq-mode-launchers{gap:7px}.wq-mode-launch{min-height:88px;padding:9px 5px}.wq-mode-launch .emoji{font-size:1.4rem}.wq-chapter-grid{gap:8px}.wq-chapter-card{min-height:108px;padding:10px}.wq-level-grid{gap:7px;padding:9px}.wq-level-grid .wq-map-node{border-width:2px;border-radius:14px}.wq-level-grid .wq-map-node .wq-map-tag{font-size:.38rem}.wq-level-grid .wq-map-node .wq-map-num{font-size:.9rem}.wq-level-grid .wq-map-node .wq-map-stars{font-size:.5rem}}
      @media(prefers-reduced-motion:reduce){.wq-hub-star{animation:none}}
      /* Word Quest 3.1: fast-play home with large illustrated-feel game tiles */
      .wq-quick-streak{display:flex;justify-content:space-between;gap:10px;margin:9px 2px 12px;color:#c9d9ee;font-size:.76rem;font-weight:800}
      .wq-mode-launchers-premium{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
      .wq-hub-v3 .wq-mode-launchers-premium .wq-mode-launch{min-height:154px;padding:13px 9px 12px;border-radius:23px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;border:2px solid rgba(255,255,255,.28);box-shadow:0 8px 0 rgba(0,0,0,.22),0 12px 24px rgba(0,0,0,.22);transition:transform .16s,filter .16s,box-shadow .16s}
      .wq-mode-launchers-premium .wq-mode-launch:active{transform:scale(.97);filter:brightness(1.12);box-shadow:0 3px 0 rgba(0,0,0,.2)}
      .wq-hub-v3 .wq-mode-launchers-premium .emoji{display:grid;place-items:center;width:78px;height:72px;margin:0 0 5px;font-size:3.35rem;line-height:1;filter:drop-shadow(0 5px 5px rgba(0,0,0,.35))}
      .wq-mode-launchers-premium .wq-mode-launch b{font-size:.92rem;text-transform:uppercase;letter-spacing:.35px}
      .wq-mode-launchers-premium .wq-mode-launch small{font-size:.7rem;color:#f1f5ff}
      .wq-mode-launchers-premium .wq-game-crossword{background:radial-gradient(circle at 50% 22%,rgba(81,190,255,.5),transparent 45%),linear-gradient(145deg,#0878cb,#063c83 75%);border-color:#43b9ff}
      .wq-mode-launchers-premium .wq-game-hunter{background:radial-gradient(circle at 50% 22%,rgba(82,230,191,.42),transparent 45%),linear-gradient(145deg,#087d70,#06453f 75%);border-color:#58e8c4}
      .wq-mode-launchers-premium .wq-game-sentence{background:radial-gradient(circle at 50% 22%,rgba(211,133,255,.45),transparent 45%),linear-gradient(145deg,#8439b9,#42146f 75%);border-color:#d18aff}
      .wq-mode-launchers-premium .wq-game-daily{background:radial-gradient(circle at 50% 22%,rgba(255,205,92,.48),transparent 45%),linear-gradient(145deg,#a85a12,#63300b 75%);border-color:#ffc04d}
      .wq-hub-footer-premium{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:13px}
      .wq-hub-footer-premium button{min-width:0;padding:11px 5px;border-radius:15px;font-size:.72rem;font-weight:800}
      .wq-hidden-tools{display:none!important}
      @media(max-width:560px){.wq-mode-launchers-premium{gap:10px}.wq-hub-v3 .wq-mode-launchers-premium .wq-mode-launch{min-height:140px}.wq-hub-v3 .wq-mode-launchers-premium .emoji{width:68px;height:64px;font-size:3rem}.wq-hub-footer-premium button{font-size:.66rem;padding:10px 3px}}

      /* Word Quest 3.6: balanced game-tile alignment, consistent spacing and uncropped artwork */
      #wq-container .wq-v32-games{box-sizing:border-box}
      #wq-container .wq-v32-game img{object-fit:contain}
      @media(max-width:380px){#wq-container .wq-v32-heading{font-size:1.22rem;margin:15px 0 10px}#wq-container .wq-v32-heading:before,#wq-container .wq-v32-heading:after{margin:0 6px}}

      /* Word Quest 3.4: final mobile polish, gentle motion and accessible touch feedback */
      @keyframes wqFoxIdle{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-5px) rotate(1.5deg)}}
      @keyframes wqPlayGlow{0%,100%{box-shadow:0 0 0 4px rgba(255,199,55,.14),0 8px 20px rgba(0,0,0,.24)}50%{box-shadow:0 0 0 6px rgba(255,199,55,.2),0 0 22px rgba(255,194,50,.34),0 8px 20px rgba(0,0,0,.24)}}
      #wq-container .wq-v32-fox{transform-origin:50% 100%;animation:wqFoxIdle 3.8s ease-in-out infinite;pointer-events:none}
      #wq-container .wq-v32-play{animation:wqPlayGlow 3.2s ease-in-out infinite;transition:transform .16s,filter .16s}
      #wq-container .wq-v32-play:active{transform:scale(.975);filter:brightness(1.08)}
      #wq-container .wq-v32-game:hover{transform:translateY(-2px);filter:brightness(1.06)}
      #wq-container .wq-v32-game:active,#wq-container .wq-v32-secondary button:active,#wq-container .wq-v32-tool-link:active,#wq-container .wq-v32-more-toggle:active{transform:scale(.975);filter:brightness(1.12)}
      #wq-container .wq-v32-secondary button,#wq-container .wq-v32-tool-link,#wq-container .wq-v32-more-toggle{cursor:pointer;transition:transform .15s,filter .15s,box-shadow .15s}
      #wq-container .wq-v32-secondary button:focus-visible,#wq-container .wq-v32-tool-link:focus-visible,#wq-container .wq-v32-more-toggle:focus-visible,#wq-container .wq-v32-play:focus-visible{outline:3px solid #ffe17a;outline-offset:3px}
      #wq-container .wq-v32-game img{user-select:none;-webkit-user-drag:none}
      @media(max-width:520px){
        #wq-container .wq-v32-hero{min-height:270px;padding:18px 14px 20px}
        #wq-container .wq-v32-hero-copy{max-width:100%;padding-right:12px}
        #wq-container .wq-v32-hero-copy p{max-width:78%;font-size:.92rem}
        #wq-container .wq-v32-play{width:calc(100% - 44px);max-width:390px;min-height:54px;font-size:clamp(.82rem,3.8vw,1.02rem);position:relative;z-index:2}
        #wq-container .wq-v32-fox{right:0;bottom:7px;width:23%;font-size:clamp(3.4rem,15vw,4.4rem);z-index:1}
        #wq-container .wq-v32-heading{margin:18px 0 12px}
        #wq-container .wq-v32-game{aspect-ratio:1.78/1}
      }
      @media(max-width:370px){#wq-container .wq-v32-hero-copy p{max-width:72%}#wq-container .wq-v32-play{width:calc(100% - 36px);font-size:.82rem}#wq-container .wq-v32-fox{width:21%}}
      /* Word Quest 3.7: final hero clearance — keep the full rounded top edge below the sticky page header */
      #wq-container .wq-v32-hero{position:relative;z-index:0;margin-top:28px;padding-top:24px;padding-bottom:28px}
      #wq-container .wq-v32-play{position:relative;z-index:2;width:calc(100% - 108px);max-width:410px}
      #wq-container .wq-v32-fox{right:9px;bottom:12px;width:clamp(64px,19vw,96px);max-width:96px;font-size:clamp(3.2rem,13vw,5rem);z-index:3}
      @media(max-width:520px){
        #wq-container .wq-v32-hero{margin-top:28px;min-height:276px;padding:19px 15px 26px}
        #wq-container .wq-v32-play{width:calc(100% - 100px);min-height:54px;font-size:clamp(.78rem,3.6vw,.98rem)}
        #wq-container .wq-v32-fox{right:7px;bottom:12px;width:clamp(62px,18vw,82px);font-size:clamp(3.1rem,12vw,4.1rem)}
      }
      @media(max-width:370px){#wq-container .wq-v32-play{width:calc(100% - 88px);font-size:.76rem}#wq-container .wq-v32-fox{width:60px;font-size:3rem;right:6px}}
      @media(prefers-reduced-motion:reduce){#wq-container .wq-v32-fox,#wq-container .wq-v32-play{animation:none}#wq-container .wq-v32-game,#wq-container .wq-v32-play,#wq-container .wq-v32-secondary button,#wq-container .wq-v32-tool-link,#wq-container .wq-v32-more-toggle{transition:none}}
    `;
    document.head.appendChild(style);
  }

  function openWQThemeModal() {
    const s = st();
    const done = completedLevelCount();
    const available = unlockedWQThemes();
    const selected = s.wqSelectedTheme || 'forest';
    window.openModal('Word Quest • World Themes', `
      <p>Unlock new worlds as you complete more levels. Your selected theme is saved on this device.</p>
      ${WQ_THEMES.map((t) => {
        const unlocked = available.some((u) => u.id === t.id);
        const active = selected === t.id && unlocked;
        return `<button type="button" class="wq-theme-choice ${active ? 'active' : ''}" data-theme="${t.id}" ${unlocked ? '' : 'disabled'}><span><strong>${t.icon} ${esc(t.name)} ${active ? '✓' : ''}</strong><small>${esc(t.desc)}</small></span><span>${unlocked ? (active ? 'Selected' : 'Use theme') : `🔒 ${t.unlockAt} levels`}</span></button>`;
      }).join('')}
      <p class="muted">Progress: ${done}/365 levels completed.</p>
    `);
    document.querySelectorAll('.wq-theme-choice:not(:disabled)').forEach((btn) => {
      btn.onclick = () => {
        s.wqSelectedTheme = btn.dataset.theme;
        window.saveAppState();
        $('modal-close').click();
        applyWQTheme();
        window.renderWQ2Home();
      };
    });
  }

  function ensureWQAdventureMapStyles() { ensureWQEnhancementStyles(); }

  window.renderWQ2Home = function () {
    clearCleanup(); ensureWQEnhancementStyles();
    const s = st(); const done = completedLevelCount();
    if (!s.wqSelectedTheme) s.wqSelectedTheme = 'forest';
    const currentLevel = Math.max(1, Math.min(365, s.unlockedLevel || 1));
    const ch = window.WQ2_CHAPTERS.find((c) => currentLevel >= c.range[0] && currentLevel <= c.range[1]) || window.WQ2_CHAPTERS[0];
    const progressPct = Math.min(100, (done / 365) * 100);
    const mainModes = PRIMARY_MODE_IDS.map((id) => window.WQ2_MODES.find((m) => m.id === id)).filter(Boolean);
    const artFiles = { crossword:'wq-crossword-card.webp', hunter:'wq-hunter-card.webp', sentence:'wq-sentence-card.webp' };
    activeChapter = ch.id; $('wq-header-title').textContent = 'Word Quest • Adventure Edition';
    $('wq-container').innerHTML = `
      <section class="wq-v32-hero">
        <span class="wq-v32-streak">🔥 ${s.streak || 1} Day Streak</span>
        <div class="wq-v32-hero-copy">
          <span class="wq-v32-kicker">✦ WORD QUEST · CHAPTER ${ch.id}</span>
          <h2>${esc(ch.name)}</h2>
          <p>Level ${currentLevel} of 365 · Your adventure awaits!</p>
          <div class="wq-v32-progress"><span style="width:${progressPct}%"></span></div>
          <div class="wq-v32-meta"><span>${progressPct.toFixed(1)}% complete</span><strong>${done}/365</strong></div>
          <button type="button" id="wq-continue" class="wq-v32-play">▶ CONTINUE ADVENTURE</button>
        </div>
        <div class="wq-v32-fox" aria-hidden="true">🦊</div>
      </section>
      <h3 class="wq-v32-heading">Choose a Game</h3>
      <section class="wq-v32-games" aria-label="Choose a game">
        ${mainModes.map((m) => `<button type="button" class="wq-v32-game" data-mode="${m.id}" aria-label="${esc(m.name)}: ${esc(m.desc)}"><img src="${artFiles[m.id]}" alt="${esc(m.name)}"></button>`).join('')}
        <button type="button" class="wq-v32-game" id="wq-daily-card" aria-label="Daily Puzzle"><img src="wq-daily-card.webp" alt="Daily Puzzle"></button>
      </section>
      <nav class="wq-v32-secondary" aria-label="Word Quest extras">
        <button type="button" id="wq-map-btn"><span class="wq-tool-icon">🗺️</span>Adventure Map</button>
        <button type="button" id="wq-badges-btn"><span class="wq-tool-icon">🏆</span>Rewards</button>
        <button type="button" id="wq-themes-btn"><span class="wq-tool-icon">🎨</span>Themes</button>
      </nav>
      <button type="button" id="wq-more-toggle" class="wq-v32-more-toggle" aria-expanded="false" aria-controls="wq-more-panel">
        <span>＋ More tools & collections</span><span class="wq-chevron" aria-hidden="true">⌄</span>
      </button>
      <section id="wq-more-panel" class="wq-v32-tools" hidden aria-label="More Word Quest tools">
        <button type="button" id="wq-nb-btn" class="wq-v32-tool-link"><span class="wq-tool-icon">📖</span><span>Word Notebook</span></button>
        <button type="button" id="wq-photo-btn" class="wq-v32-tool-link"><span class="wq-tool-icon">📸</span><span>Photo Detective</span></button>
        ${BONUS_MODE_IDS.map((id) => window.WQ2_MODES.find((m) => m.id === id)).filter(Boolean).map((m) => modeCardMarkup(m,true)).join('')}
      </section>
    `;
    applyWQTheme();
    $('wq-continue').onclick = () => openLevel(window.WQ2_LEVELS[currentLevel - 1], recommendedModeForLevel(currentLevel));
    $('wq-map-btn').onclick = renderChapterMap; $('wq-badges-btn').onclick = () => $('btn-achievements').click();
    $('wq-themes-btn').onclick = openWQThemeModal;
    $('wq-daily-card').onclick = () => window.openDailyChallengeModal && window.openDailyChallengeModal();
    $('wq-nb-btn').onclick = openNotebookModal;
    $('wq-photo-btn').onclick = () => window.openPhotoDetectiveModal && window.openPhotoDetectiveModal();
    $('wq-more-toggle').onclick = () => { const p=$('wq-more-panel'); p.hidden=!p.hidden; $('wq-more-toggle').setAttribute('aria-expanded',String(!p.hidden)); };
    $('wq-container').querySelectorAll('.wq-v32-game[data-mode]').forEach((btn) => btn.onclick = () => { activeMode=btn.dataset.mode; openLevel(window.WQ2_LEVELS[currentLevel-1],activeMode); });
    $('wq-container').querySelectorAll('.wq-secondary-modes .wq-mode-card').forEach((btn) => btn.onclick = () => { activeMode=btn.dataset.mode; openLevel(window.WQ2_LEVELS[currentLevel-1],activeMode); });
  };

  function renderMapInto(target) {
    const s = st();
    const icons = ['🌲','💎','🌊','🏛️','🐉','☁️','🔮','🌌'];
    target.innerHTML = `<div class="wq-chapter-grid">${window.WQ2_CHAPTERS.map((ch, i) => {
      const lvls = window.WQ2_LEVELS.filter((l) => l.chapter === ch.id);
      const cleared = lvls.filter((l) => (s.levelStars[l.level] || 0) > 0).length;
      const unlocked = lvls.some(l => l.level <= s.unlockedLevel);
      return `<button class="wq-chapter-card" data-ch="${ch.id}" style="--ch-color:${ch.color}" ${unlocked ? '' : 'disabled aria-disabled="true"'}><span class="chapter-emoji">${icons[i] || '✨'}</span><strong>${esc(ch.name)}</strong><small>Chapter ${ch.id} · Levels ${ch.range[0]}–${ch.range[1]}</small><span class="chapter-progress">${cleared}/${lvls.length} complete ${unlocked ? '→' : '🔒'}</span></button>`;
    }).join('')}</div>`;
    target.querySelectorAll('.wq-chapter-card').forEach((btn) => { btn.onclick = () => { mapPage = 0; renderChapterLevels(+btn.dataset.ch); }; });
  }

  function renderChapterMap() {
    clearCleanup();
    ensureWQEnhancementStyles();
    applyWQTheme();
    $('wq-header-title').textContent = 'Adventure Map • 8 Chapters';
    $('wq-container').classList.add('wq-compact');
    $('wq-container').innerHTML = `
      <div class="arena-top"><button id="map-back" class="btn-ghost">← Word Quest</button><strong>Choose a World</strong></div>
      <p class="muted">Eight illustrated worlds · 365 levels · Your journey is saved automatically.</p>
      <div id="map-body"></div>
    `;
    $('map-back').onclick = window.renderWQ2Home;
    renderMapInto($('map-body'));
  }

  function renderChapterLevels(chId) {
    clearCleanup();
    ensureWQAdventureMapStyles();
    activeChapter = chId;
    const s = st();
    const ch = window.WQ2_CHAPTERS[chId - 1];
    const lvls = window.WQ2_LEVELS.filter((l) => l.chapter === chId);
    const cleared = lvls.filter((l) => (s.levelStars[l.level] || 0) > 0).length;
    const canClaimBonus = cleared === lvls.length && !s.chapterBonusesClaimed[chId];
    const chapterUnlocked = lvls.some((l) => l.level <= s.unlockedLevel);
    const progressPct = lvls.length ? Math.round((cleared / lvls.length) * 100) : 0;
    const pageSize = 10;
    const pageCount = Math.ceil(lvls.length / pageSize);
    mapPage = Math.max(0, Math.min(mapPage, pageCount - 1));
    const visibleLevels = lvls.slice(mapPage * pageSize, (mapPage + 1) * pageSize);

    $('wq-header-title').textContent = `${ch.name} (${cleared}/${lvls.length})`;
    $('wq-container').innerHTML = `
      <div class="arena-top">
        <button id="lvl-back-map" class="btn-ghost">← Chapter Map</button>
        ${canClaimBonus ? `<button id="claim-ch-bonus" class="btn-gold">Claim +${ch.bonusCoins} Coins</button>` : `<span class="chip chip-muted">${s.chapterBonusesClaimed[chId] ? 'Bonus Claimed' : `🏆 Boss Level ${ch.range[1]}`}</span>`}
      </div>
      <div class="wq-map-intro"><div><strong>${esc(ch.name)}</strong><small>${chapterUnlocked ? 'Follow the trail. Complete a level to unlock the next.' : 'This world is waiting to be unlocked. Complete the previous chapter to enter.'}</small></div><div class="wq-map-progress">${cleared}/${lvls.length} cleared<div class="wq-map-progressbar"><span style="width:${progressPct}%"></span></div></div></div>
      <div class="wq-level-toolbar"><strong>Choose a level · ${lvls.length} adventures</strong><span>Page ${mapPage + 1} of ${pageCount}</span></div>
      <div class="wq-level-grid" aria-label="${esc(ch.name)} level selection">
        ${visibleLevels.map((l) => {
          const stars = s.levelStars[l.level] || 0;
          const unlocked = l.level <= s.unlockedLevel;
          const isCurrent = l.level === s.unlockedLevel;
          const stateClass = stars ? 'done' : isCurrent ? 'current' : 'locked';
          const tag = l.isBoss ? 'BOSS' : isCurrent ? 'NEXT' : stars ? 'CLEAR' : unlocked ? 'OPEN' : 'LOCKED';
          const starText = stars ? '★'.repeat(stars) + '☆'.repeat(3-stars) : (unlocked ? '▶' : '🔒');
          return `<button type="button" class="wq-map-node ${stateClass} ${l.isBoss ? 'boss' : ''}" data-lvl="${l.level}" ${unlocked ? '' : 'disabled'} aria-label="Level ${l.level}, ${tag}"><span class="wq-map-tag">${l.isBoss ? '👑 BOSS' : tag}</span><span class="wq-map-num">${l.level}</span><span class="wq-map-stars">${starText}</span></button>`;
        }).join('')}
      </div>
      <div class="wq-map-pager"><button id="wq-page-prev" class="btn-ghost" ${mapPage === 0 ? 'disabled' : ''}>← Previous</button><span>Levels ${visibleLevels[0]?.level || 0}–${visibleLevels[visibleLevels.length - 1]?.level || 0}</span><button id="wq-page-next" class="btn-ghost" ${mapPage >= pageCount - 1 ? 'disabled' : ''}>Next →</button></div>
      <div class="wq-map-legend"><span><i class="wq-map-dot open"></i> Ready</span><span><i class="wq-map-dot done"></i> Completed</span><span><i class="wq-map-dot locked"></i> Locked</span></div>
    `;
    $('lvl-back-map').onclick = renderChapterMap;
    $('wq-page-prev').onclick = () => { mapPage = Math.max(0, mapPage - 1); renderChapterLevels(chId); };
    $('wq-page-next').onclick = () => { mapPage = Math.min(pageCount - 1, mapPage + 1); renderChapterLevels(chId); };
    if ($('claim-ch-bonus')) {
      $('claim-ch-bonus').onclick = () => {
        s.chapterBonusesClaimed[chId] = true;
        s.coins += ch.bonusCoins;
        s.xp += 120;
        window.playSfx('win');
        window.launchConfetti();
        window.refreshDashboard();
        renderChapterLevels(chId);
      };
    }
    $('wq-container').querySelectorAll('.wq-map-node:not(:disabled)').forEach((btn) => {
      btn.onclick = () => { const level = +btn.dataset.lvl; openLevel(window.WQ2_LEVELS[level - 1], recommendedModeForLevel(level)); };
    });
    const current = $('wq-container').querySelector('.wq-map-node.current');
    if (current) current.setAttribute('aria-current', 'step');
  }

  function openLevel(levelObj, modeId) {
    clearCleanup();
    ensureWQEnhancementStyles();
    applyWQTheme();
    activeMode = modeId || levelObj.mode || 'crossword';
    const s = st();
    s.modesPlayed[activeMode] = true;
    s.modeCounts[activeMode] = (s.modeCounts[activeMode] || 0) + 1;
    window.saveAppState();

    const modeMeta = window.WQ2_MODES.find((m) => m.id === activeMode) || window.WQ2_MODES[0];
    $('wq-header-title').textContent = `Lv. ${levelObj.level} • ${modeMeta.name}`;

    $('wq-container').classList.add('wq-compact');
    $('wq-container').innerHTML = `
      <div class="arena wq-arena-${activeMode} wq-arena-compact">
        <div class="arena-scenery" aria-hidden="true"><i class="scene-sun"></i><i class="scene-cloud scene-cloud-a"></i><i class="scene-cloud scene-cloud-b"></i><i class="scene-mountain scene-mountain-a"></i><i class="scene-mountain scene-mountain-b"></i><i class="scene-hill scene-hill-a"></i><i class="scene-hill scene-hill-b"></i><i class="scene-tree scene-tree-a"></i><i class="scene-tree scene-tree-b"></i></div>
        <div class="arena-top">
          <button id="arena-back" class="btn-ghost">← Levels</button>
          <div class="mode-switcher" aria-label="Free Play: switch puzzle mode" title="Free Play: switch puzzle mode">
            ${window.WQ2_MODES.map((m) => `<button class="mode-pill ${m.id === activeMode ? 'active' : ''}" data-m="${m.id}">${m.code}</button>`).join('')}
          </div>
        </div>
        <div class="wq-mode-hint">Adventure mode recommends a puzzle for this level. Want something different? Switch modes here anytime.</div>
        <div id="arena-stage"></div>
      </div>
    `;
    $('arena-back').onclick = () => renderChapterLevels(levelObj.chapter);
    $('wq-container').querySelectorAll('.mode-pill').forEach((b) => {
      b.onclick = () => openLevel(levelObj, b.dataset.m);
    });

    const stage = $('arena-stage');
    let levelCompleted = false;
    const finishLevel = (lvl, stars, correctCount) => {
      if (levelCompleted) return;
      levelCompleted = true;
      stage.querySelectorAll('button, input').forEach((el) => { el.disabled = true; });
      const rew = rewardLevel(lvl, stars, correctCount);
      openVictoryModal(lvl, stars, correctCount, rew);
    };
    if (activeMode === 'crossword') runCrosswordQuest(stage, levelObj, finishLevel);
    else if (activeMode === 'hunter') runWordHunter(stage, levelObj, finishLevel);
    else if (activeMode === 'connect') runWordConnect(stage, levelObj, finishLevel);
    else if (activeMode === 'detective') runWordDetective(stage, levelObj, finishLevel);
    else if (activeMode === 'sentence') runSentenceMaster(stage, levelObj, finishLevel);
    else if (activeMode === 'escape') runMysteryEscape(stage, levelObj, finishLevel);
    else runWordCategories(stage, levelObj, finishLevel);
  }

  function runCrosswordQuest(stage, lvl, finishLevel) {
    // Wordscapes-inspired letter-wheel puzzle. Uses the existing level vocabulary
    // and progress/reward pipeline; no saved progress keys are changed.
    const entries = (lvl.words || []).slice(0, 2).filter((x) => x && x.word);
    if (!entries.length) {
      stage.innerHTML = '<div class="feedback-banner feedback-warn">This level has no crossword words yet.</div>';
      return;
    }
    const targets = entries.map((x) => ({ word: String(x.word).toUpperCase().replace(/[^A-Z]/g, ''), meaning: x.meaning || x.riddle || 'Use the clue to find the word.' })).filter((x) => x.word);
    const found = new Set();
    const revealed = new Set();
    const maxCounts = {};
    targets.forEach(({ word }) => {
      const counts = {};
      [...word].forEach((ch) => counts[ch] = (counts[ch] || 0) + 1);
      Object.keys(counts).forEach((ch) => maxCounts[ch] = Math.max(maxCounts[ch] || 0, counts[ch]));
    });
    let letters = Object.entries(maxCounts).flatMap(([ch, n]) => Array(n).fill(ch));
    let picked = [];
    let dragging = false;
    let suppressClickUntil = 0;
    const solvedCount = () => found.size;

    stage.innerHTML = `
      <section class="ws2-game">
        <div class="ws2-landscape">
          <div class="ws2-sun"></div><div class="ws2-cloud ws2-cloud-a"></div><div class="ws2-cloud ws2-cloud-b"></div>
          <div class="ws2-hill ws2-hill-back"></div><div class="ws2-hill ws2-hill-front"></div>
          <div class="ws2-landscape-copy"><span>WORD ADVENTURE • CHAPTER ${lvl.chapter || 1}</span><strong>Find the hidden words</strong><small>Connect letters to complete the crossword</small></div>
        </div>
        <div class="ws2-progress"><span>LEVEL ${lvl.level}</span><span id="ws2-progress-text">${solvedCount()}/${targets.length} WORDS FOUND</span></div>
        <div class="ws2-board" id="ws2-board"></div>
        <div class="ws2-clues" id="ws2-clues"></div>
        <div class="ws2-answer-wrap"><div class="ws2-answer-label">YOUR WORD</div><div class="ws2-answer" id="ws2-answer"><span class="ws2-placeholder">Tap or swipe letters below</span></div></div>
        <div class="ws2-wheel-area"><div class="ws2-wheel" id="ws2-wheel" aria-label="Letter wheel"></div></div>
        <div class="ws2-tools">
          <button type="button" class="btn-ghost" id="ws2-clear">⌫ Clear</button>
          <button type="button" class="btn-ghost" id="ws2-shuffle">⤨ Shuffle</button>
          <button type="button" class="btn-gold" id="ws2-submit">Check word</button>
          <button type="button" class="btn-ghost" id="ws2-hint">💡 Hint</button>
        </div>
        <div id="ws2-message" aria-live="polite"></div>
      </section>`;

    const board = $('ws2-board');
    const clues = $('ws2-clues');
    const answer = $('ws2-answer');
    const wheel = $('ws2-wheel');
    const message = $('ws2-message');

    targets.forEach((entry, index) => {
      const row = document.createElement('div');
      row.className = 'ws2-word-row';
      row.dataset.wordIndex = index;
      row.innerHTML = `<span class="ws2-word-number">${index + 1}</span><div class="ws2-cells"></div>`;
      const cells = row.querySelector('.ws2-cells');
      [...entry.word].forEach((ch, pos) => {
        const cell = document.createElement('span');
        cell.className = 'ws2-cell';
        cell.dataset.pos = pos;
        cell.textContent = revealed.has(`${index}:${pos}`) ? ch : '';
        cells.appendChild(cell);
      });
      board.appendChild(row);
      const clue = document.createElement('div');
      clue.className = 'ws2-clue';
      clue.innerHTML = `<span class="ws2-clue-number">${index + 1}</span><span>${esc(entry.meaning)}</span><span class="ws2-clue-length">${entry.word.length}</span>`;
      clues.appendChild(clue);
    });

    function renderAnswer() {
      answer.innerHTML = '';
      if (!picked.length) {
        answer.innerHTML = '<span class="ws2-placeholder">Tap or swipe letters below</span>';
        return;
      }
      picked.forEach((idx) => {
        const chip = document.createElement('span');
        chip.className = 'ws2-answer-letter';
        chip.textContent = letters[idx];
        answer.appendChild(chip);
      });
    }
    function renderWheel() {
      wheel.innerHTML = '';
      const count = letters.length;
      const radius = count > 8 ? 105 : 94;
      letters.forEach((ch, i) => {
        const angle = (Math.PI * 2 * i / count) - Math.PI / 2;
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'ws2-wheel-letter';
        b.textContent = ch;
        b.dataset.index = i;
        b.style.left = `calc(50% + ${Math.cos(angle) * radius}px)`;
        b.style.top = `calc(50% + ${Math.sin(angle) * radius}px)`;
        b.setAttribute('aria-label', `Letter ${ch}`);
        wheel.appendChild(b);
      });
      updateWheelSelection();
    }
    function updateWheelSelection() {
      wheel.querySelectorAll('.ws2-wheel-letter').forEach((b) => {
        const used = picked.includes(+b.dataset.index);
        b.classList.toggle('selected', used);
        b.disabled = used;
      });
      renderAnswer();
    }
    function clearPicked() { picked = []; updateWheelSelection(); }
    function addLetter(button) {
      const idx = +button.dataset.index;
      if (!picked.includes(idx)) { picked.push(idx); updateWheelSelection(); }
    }
    function completeWord(word) {
      const index = targets.findIndex((x, i) => x.word === word && !found.has(i));
      if (index < 0) return false;
      found.add(index);
      const row = board.querySelector(`[data-word-index="${index}"]`);
      row.classList.add('solved');
      row.querySelectorAll('.ws2-cell').forEach((cell, pos) => { cell.textContent = word[pos]; cell.classList.add('filled'); });
      const clue = clues.children[index];
      clue.classList.add('solved');
      $('ws2-progress-text').textContent = `${solvedCount()}/${targets.length} WORDS FOUND`;
      window.playSfx('ok');
      clearPicked();
      message.innerHTML = `<div class="feedback-banner feedback-ok">${esc(word)} — correct! ${targets.length - solvedCount()} word${targets.length - solvedCount() === 1 ? '' : 's'} remaining.</div>`;
      if (solvedCount() === targets.length) {
        window.recordVocabOutcome(targets[0].word, true);
        setTimeout(() => finishLevel(lvl, 3, targets.length), 260);
      }
      return true;
    }
    function submitWord() {
      if (!picked.length) return;
      const word = picked.map((idx) => letters[idx]).join('');
      if (completeWord(word)) return;
      const already = targets.some((x, i) => x.word === word && found.has(i));
      window.playSfx('bad');
      message.innerHTML = `<div class="feedback-banner feedback-warn">${already ? 'You already found that word.' : 'Not quite. Check the meaning and try again.'}</div>`;
      clearPicked();
    }

    wheel.addEventListener('click', (e) => {
      const b = e.target.closest('.ws2-wheel-letter');
      if (!b || Date.now() < suppressClickUntil) return;
      const idx = +b.dataset.index;
      if (!picked.includes(idx)) { picked.push(idx); updateWheelSelection(); }
    });
    wheel.addEventListener('pointerdown', (e) => {
      const b = e.target.closest('.ws2-wheel-letter');
      if (!b) return;
      dragging = true;
      wheel.setPointerCapture && wheel.setPointerCapture(e.pointerId);
      const idx = +b.dataset.index;
      if (!picked.includes(idx)) { picked.push(idx); updateWheelSelection(); }
    });
    wheel.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const el = document.elementFromPoint(e.clientX, e.clientY);
      const b = el && el.closest ? el.closest('.ws2-wheel-letter') : null;
      if (b && wheel.contains(b)) {
        const idx = +b.dataset.index;
        if (!picked.includes(idx)) { picked.push(idx); updateWheelSelection(); }
      }
    });
    const stopDrag = () => {
      if (!dragging) return;
      dragging = false;
      if (picked.length > 1) { suppressClickUntil = Date.now() + 350; submitWord(); }
    };
    wheel.addEventListener('pointerup', stopDrag);
    wheel.addEventListener('pointercancel', stopDrag);
    $('ws2-clear').onclick = clearPicked;
    $('ws2-submit').onclick = submitWord;
    $('ws2-shuffle').onclick = () => {
      letters = letters.slice().sort(() => Math.random() - 0.5);
      clearPicked(); renderWheel(); window.playSfx('click');
    };
    $('ws2-hint').onclick = () => {
      const index = targets.findIndex((x, i) => !found.has(i));
      if (index < 0) return;
      const word = targets[index].word;
      const pos = [...word].findIndex((ch, i) => !revealed.has(`${index}:${i}`));
      if (pos < 0) return;
      revealed.add(`${index}:${pos}`);
      const row = board.querySelector(`[data-word-index="${index}"]`);
      row.querySelectorAll('.ws2-cell')[pos].textContent = word[pos];
      row.querySelectorAll('.ws2-cell')[pos].classList.add('hinted');
      message.innerHTML = `<div class="feedback-banner feedback-warn">Hint revealed: letter ${pos + 1} of word ${index + 1}.</div>`;
      if ([...word].every((ch, i) => revealed.has(`${index}:${i}`))) completeWord(word);
    };
    renderWheel();
  }

  function runWordHunter(stage, lvl, finishLevel) {
    const rawTargets = [lvl.words[0].word, lvl.words[1].word];
    const targets = Array.from(new Set(rawTargets));
    const size = Math.max(10, Math.min(14, Math.max(...targets.map((w) => w.length)) + 2));
    const board = Array.from({ length: size }, () => Array.from({ length: size }, () => String.fromCharCode(65 + Math.floor(Math.random() * 26))));
    for (let i = 0; i < targets[0].length; i++) board[1][i + 1] = targets[0][i];
    if (targets[1]) {
      for (let i = 0; i < targets[1].length; i++) board[i + 1][0] = targets[1][i];
    }
    const found = new Set();

    stage.innerHTML = `
      <h3>Word Hunter</h3>
      <p>Find: <strong>${targets.map((w) => `<span data-t="${w}">${w}</span>`).join(' • ')}</strong></p>
      <div id="wh-grid" class="ws-grid" style="grid-template-columns:repeat(${size},minmax(0,1fr));max-width:440px"></div>
      <div class="action-row"><button id="wh-hint" class="btn-ghost">Hint</button></div>
      <div id="wh-msg"></div>
    `;
    const grid = $('wh-grid');
    let dragging = false, sel = [];
    const clearSel = () => { grid.querySelectorAll('.ws-cell.sel').forEach((e) => e.classList.remove('sel')); sel = []; };
    const commit = () => {
      const word = sel.map((e) => e.textContent).join('');
      const rev = word.split('').reverse().join('');
      const match = targets.find((t) => (t === word || t === rev) && !found.has(t));
      if (match) {
        found.add(match);
        sel.forEach((e) => e.classList.add('found'));
        const sp = stage.querySelector(`[data-t="${match}"]`);
        if (sp) sp.style.textDecoration = 'line-through';
        window.playSfx('ok');
        const remCount = targets.length - found.size;
        if (remCount > 0) {
          $('wh-msg').innerHTML = `<div class="feedback-banner feedback-ok">Found ${esc(match)}! ${remCount} word${remCount === 1 ? '' : 's'} left.</div>`;
        } else {
          window.recordVocabOutcome(lvl.words[0].word, true);
          $('wh-msg').innerHTML = `<div class="feedback-banner feedback-ok">All words found! Clearing level…</div>`;
          clearSel();
          setTimeout(() => finishLevel(lvl, 3, targets.length), 120);
          return;
        }
      }
      clearSel();
    };
    board.forEach((row) => row.forEach((ch) => {
      const cell = document.createElement('div');
      cell.className = 'ws-cell'; cell.textContent = ch;
      cell.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        dragging = true;
        clearSel();
        cell.classList.add('sel');
        sel.push(cell);
        try { grid.setPointerCapture(e.pointerId); } catch (_) {}
      });
      cell.addEventListener('pointerenter', () => { if (dragging && !sel.includes(cell)) { cell.classList.add('sel'); sel.push(cell); } });
      grid.appendChild(cell);
    }));
    $('wh-hint').onclick = () => {
      const rem = targets.find((t) => !found.has(t));
      if (rem) $('wh-msg').innerHTML = `<div class="feedback-banner feedback-warn">Hint: Look for a word starting with ${rem[0]} (${rem.length} letters).</div>`;
    };
    const move = (e) => {
      if (!dragging) return;
      const target = document.elementFromPoint(e.clientX, e.clientY);
      const cell = target && target.closest ? target.closest('.ws-cell') : null;
      if (cell && grid.contains(cell) && !sel.includes(cell)) {
        cell.classList.add('sel');
        sel.push(cell);
      }
    };
    const up = (e) => {
      if (dragging) {
        dragging = false;
        try { grid.releasePointerCapture(e.pointerId); } catch (_) {}
        commit();
      }
    };
    grid.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    cleanupFn = () => {
      grid.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  }

  function runWordConnect(stage, lvl, finishLevel) {
    const target = lvl.words[0].word;
    const tiles = target.split('').sort(() => Math.random() - 0.5);
    const validBank = new Set(window.WQ2_BANK.map((b) => b.word));
    let built = '', bonusCount = 0;
    const seenBonus = new Set();

    stage.innerHTML = `
      <h3>Word Connect</h3>
      <p>Clue: <strong>${esc(lvl.words[0].meaning)}</strong> (${target.length} letters). Link tiles to solve; find up to 3 bonus words for extra coins.</p>
      <div id="wc-slots" class="answer-slot"></div>
      <div id="wc-tiles" class="tile-tray"></div>
      <div class="action-row">
        <button id="wc-clear" class="btn-ghost">Clear</button>
        <button id="wc-shuffle" class="btn-ghost">Shuffle</button>
        <button id="wc-hint" class="btn-ghost">💡 Hint</button>
        <button id="wc-submit" class="btn-gold">Submit</button>
      </div>
      <div id="wc-msg"></div>
    `;
    const renderTiles = () => {
      const tray = $('wc-tiles');
      tray.innerHTML = '';
      tiles.forEach((ch) => {
        const b = document.createElement('button');
        b.className = 'tile-btn'; b.textContent = ch;
        b.onclick = () => { if (!b.classList.contains('used')) { b.classList.add('used'); built += ch; $('wc-slots').textContent = built; } };
        tray.appendChild(b);
      });
    };
    renderTiles();
    $('wc-clear').onclick = () => { built = ''; $('wc-slots').textContent = ''; $('wc-tiles').querySelectorAll('.tile-btn').forEach((b) => b.classList.remove('used')); };
    $('wc-shuffle').onclick = () => { tiles.sort(() => Math.random() - 0.5); $('wc-clear').click(); renderTiles(); };
    $('wc-hint').onclick = () => {
      const next = target[built.length] || target[0];
      $('wc-msg').innerHTML = `<div class="feedback-banner feedback-warn">Hint: The answer has ${target.length} letters and begins with ${esc(target[0])}. Next letter to try: ${esc(next)}.</div>`;
      window.playSfx('click');
    };
    $('wc-submit').onclick = () => {
      if (built === target) {
        window.recordVocabOutcome(target, true);
        finishLevel(lvl, 3, 1 + bonusCount);
      } else if (validBank.has(built) && built.length >= 3 && !seenBonus.has(built) && bonusCount < 3) {
        seenBonus.add(built);
        bonusCount++;
        st().coins += 10;
        window.saveAppState();
        window.refreshDashboard();
        window.playSfx('ok');
        $('wc-msg').innerHTML = `<div class="feedback-banner feedback-ok">Bonus word ${esc(built)} (+10 coins, ${bonusCount}/3). Keep going to solve the main ${target.length}-letter word!</div>`;
        $('wc-clear').click();
      } else {
        window.playSfx('bad');
        $('wc-msg').innerHTML = `<div class="feedback-banner feedback-warn">Not a match yet. Re-read the clue (${target.length} letters, starts with ${esc(target[0])}).</div>`;
        $('wc-clear').click();
      }
    };
  }

  function runWordDetective(stage, lvl, finishLevel) {
    const entry = lvl.words[0];
    const opts = [entry.word];
    for (let i = 1; opts.length < 4; i++) {
      const cand = window.WQ2_BANK[(lvl.level + i * 3) % window.WQ2_BANK.length].word;
      if (!opts.includes(cand)) opts.push(cand);
    }
    opts.sort();
    stage.innerHTML = `
      <h3>Word Detective</h3>
      <div class="explain-card"><strong>Case Clue:</strong> ${esc(entry.riddle)}</div>
      <div class="choice-grid">
        ${opts.map((o) => `<button class="choice-btn wd-opt" data-o="${o}">${o}</button>`).join('')}
      </div>
      <div class="action-row"><button type="button" id="wd-hint" class="btn-ghost">💡 Hint</button></div>
      <div id="wd-msg"></div>
    `;
    $('wd-hint').onclick = () => {
      $('wd-msg').innerHTML = `<div class="feedback-banner feedback-warn">Hint: The answer has ${entry.word.length} letters and starts with “${esc(entry.word[0].toUpperCase())}”. ${esc(entry.meaning || '')}</div>`;
      window.playSfx('click');
    };
    stage.querySelectorAll('.wd-opt').forEach((btn) => {
      btn.onclick = () => {
        const ok = btn.dataset.o === entry.word;
        window.recordVocabOutcome(entry.word, ok);
        if (ok) {
          btn.classList.add('correct');
          finishLevel(lvl, 3, 1);
        } else {
          btn.classList.add('wrong');
          window.playSfx('bad');
          $('wd-msg').innerHTML = `<div class="feedback-banner feedback-warn">Not quite — re-read the clue and try another tile.</div>`;
        }
      };
    });
  }

  function runSentenceMaster(stage, lvl, finishLevel) {
    const targetWords = lvl.sentence.words.slice();
    const pool = targetWords.slice().sort(() => Math.random() - 0.5);
    const chosen = [];

    stage.innerHTML = `
      <h3>Sentence Master</h3>
      <p class="muted">Clue: ${esc(lvl.sentence.clue)}</p>
      <div id="sm-ans" class="answer-slot"></div>
      <div id="sm-pool" class="tile-tray"></div>
      <div class="action-row">
        <button id="sm-clear" class="btn-ghost">Reset</button>
        <button id="sm-hint" class="btn-ghost">💡 Hint</button>
        <button id="sm-check" class="btn-gold">Verify Sentence</button>
      </div>
      <div id="sm-msg"></div>
    `;
    const render = () => {
      $('sm-ans').innerHTML = chosen.map((w, i) => `<button class="tile-btn picked" data-i="${i}">${esc(w)}</button>`).join('');
      $('sm-ans').querySelectorAll('button').forEach((b) => {
        b.onclick = () => { chosen.splice(+b.dataset.i, 1); render(); };
      });
      const used = new Set(chosen);
      $('sm-pool').innerHTML = pool.map((w) => `<button class="tile-btn ${used.has(w) ? 'used' : ''}" ${used.has(w) ? 'disabled' : ''}>${esc(w)}</button>`).join('');
      $('sm-pool').querySelectorAll('button:not([disabled])').forEach((b) => {
        b.onclick = () => { chosen.push(b.textContent); render(); };
      });
    };
    render();
    $('sm-clear').onclick = () => { chosen.length = 0; render(); };
    $('sm-hint').onclick = () => {
      const next = targetWords[chosen.length];
      $('sm-msg').innerHTML = next ? `<div class="feedback-banner feedback-warn">Hint: Your next word should be “${esc(next)}”. ${esc(lvl.sentence.clue || '')}</div>` : '<div class="feedback-banner feedback-warn">All words are placed. Check your sentence!</div>';
      window.playSfx('click');
    };
    $('sm-check').onclick = () => {
      const ok = chosen.join(' ') === targetWords.join(' ');
      window.recordVocabOutcome(lvl.words[0].word, ok);
      if (ok) {
        finishLevel(lvl, 3, targetWords.length);
      } else {
        window.playSfx('bad');
        $('sm-msg').innerHTML = `<div class="feedback-banner feedback-warn">Word order does not match yet. Tap a placed tile to remove it.</div>`;
      }
    };
  }

  function runMysteryEscape(stage, lvl, finishLevel) {
    const rooms = [
      {
        name: 'Locked Study Door',
        clue: `Inspect the brass lock: ${esc(lvl.words[0].meaning)} (${lvl.words[0].word.length} letters).`,
        hint: `Starts with ${lvl.words[0].word[0]} and ends with ${lvl.words[0].word[lvl.words[0].word.length - 1]}.`,
        answer: lvl.words[0].word.toUpperCase(),
        keyName: 'Brass Key'
      },
      {
        name: 'Cipher Vault',
        clue: `Decode the second seal: ${esc(lvl.words[1].meaning)} (${lvl.words[1].word.length} letters).`,
        hint: `Starts with ${lvl.words[1].word[0]} and has ${lvl.words[1].word.length} letters.`,
        answer: lvl.words[1].word.toUpperCase(),
        keyName: 'Master Seal'
      }
    ];
    let step = 0;
    const keys = [];

    const renderRoom = () => {
      const room = rooms[step];
      stage.innerHTML = `
        <h3>Mystery Escape • Room ${step + 1}/${rooms.length}</h3>
        <div class="explain-card">
          <strong>${esc(room.name)}:</strong> ${room.clue}
          <div class="muted" style="margin-top:6px">Collected Keys: ${keys.length ? esc(keys.join(', ')) : 'None yet'}</div>
        </div>
        <div class="action-row" style="justify-content:flex-start">
          <input id="me-input" type="text" placeholder="Type key word…" autocomplete="off" style="flex:1;min-width:180px;padding:10px 12px;border-radius:12px;border:1px solid #475569;background:#0b1224;color:#fff;text-transform:uppercase" />
          <button id="me-hint" class="btn-ghost" type="button">Hint</button>
          <button id="me-unlock" class="btn-gold" type="button">Unlock Door</button>
        </div>
        <div id="me-msg"></div>
      `;
      const inp = $('me-input');
      inp.focus();
      $('me-hint').onclick = () => {
        window.playSfx('click');
        $('me-msg').innerHTML = `<div class="feedback-banner feedback-warn">Clue: ${esc(room.hint)}</div>`;
      };
      const submit = () => {
        const guess = String(inp.value || '').trim().toUpperCase().replace(/[^A-Z]/g, '');
        if (!guess) return;
        if (guess === room.answer) {
          keys.push(room.keyName);
          window.playSfx('ok');
          step += 1;
          if (step >= rooms.length) {
            window.recordVocabOutcome(lvl.words[0].word, true);
            finishLevel(lvl, 3, rooms.length);
          } else {
            renderRoom();
            $('me-msg').innerHTML = `<div class="feedback-banner feedback-ok">Unlocked! Collected ${esc(room.keyName)}.</div>`;
          }
        } else {
          window.playSfx('bad');
          window.recordVocabOutcome(lvl.words[0].word, false);
          $('me-msg').innerHTML = `<div class="feedback-banner feedback-warn">Lock held firm. Check the clue or tap Hint.</div>`;
        }
      };
      $('me-unlock').onclick = submit;
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
    };
    renderRoom();
  }

  function runWordCategories(stage, lvl, finishLevel) {
    const set = lvl.categorySet;
    const all = [...set.leftItems, ...set.rightItems].sort(() => Math.random() - 0.5);
    let selectedWord = null;
    const buckets = { left: [], right: [] };

    stage.innerHTML = `
      <h3>Word Categories</h3>
      <p class="muted">Tap a word tile, then tap its matching category bucket.</p>
      <div id="cat-pool" class="tile-tray"></div>
      <div class="cat-columns">
        <div id="cat-left" class="cat-bucket"><h4>${esc(set.left)}</h4><div class="items"></div></div>
        <div id="cat-right" class="cat-bucket"><h4>${esc(set.right)}</h4><div class="items"></div></div>
      </div>
      <div class="action-row"><button id="cat-hint" class="btn-ghost">💡 Hint</button><button id="cat-check" class="btn-gold">Check Groups</button></div>
      <div id="cat-msg"></div>
    `;
    const render = () => {
      const placed = new Set([...buckets.left, ...buckets.right]);
      $('cat-pool').innerHTML = all.filter((w) => !placed.has(w)).map((w) => `<button class="tile-btn ${selectedWord === w ? 'picked' : ''}">${w}</button>`).join('');
      $('cat-pool').querySelectorAll('button').forEach((b) => {
        b.onclick = () => { selectedWord = b.textContent; render(); };
      });
      const renderBucket = (side, el) => {
        const list = buckets[side];
        if (!list.length) { el.innerHTML = '<span class="muted">Tap to place</span>'; return; }
        el.innerHTML = list.map((w, i) => `<button class="tile-btn picked" style="min-height:34px;height:34px;padding:0 9px;font-size:0.82rem" data-side="${side}" data-i="${i}">${w} ✕</button>`).join(' ');
        el.querySelectorAll('button').forEach((btn) => {
          btn.onclick = (e) => {
            e.stopPropagation();
            buckets[btn.dataset.side].splice(+btn.dataset.i, 1);
            render();
          };
        });
      };
      renderBucket('left', $('cat-left').querySelector('.items'));
      renderBucket('right', $('cat-right').querySelector('.items'));
    };
    const placeIn = (side) => {
      if (!selectedWord) return;
      buckets[side].push(selectedWord);
      selectedWord = null;
      render();
    };
    $('cat-left').onclick = () => placeIn('left');
    $('cat-right').onclick = () => placeIn('right');
    render();

    $('cat-hint').onclick = () => {
      const candidates = [{side:'left', words:set.leftItems}, {side:'right', words:set.rightItems}];
      const pick = candidates.flatMap(x => x.words.filter(w => !buckets[x.side].includes(w)).map(w => ({side:x.side, word:w}))) [0];
      if (pick) {
        selectedWord = null;
        if (!buckets[pick.side].includes(pick.word)) buckets[pick.side].push(pick.word);
        render();
        $('cat-msg').innerHTML = `<div class="feedback-banner feedback-warn">Hint: “${esc(pick.word)}” belongs in ${esc(pick.side === 'left' ? set.left : set.right)}.</div>`;
      } else { $('cat-msg').innerHTML = '<div class="feedback-banner feedback-warn">Both groups are filled. Check your answers!</div>'; }
      window.playSfx('click');
    };
    $('cat-check').onclick = () => {
      const leftOk = set.leftItems.every((w) => buckets.left.includes(w)) && buckets.left.length === set.leftItems.length;
      const rightOk = set.rightItems.every((w) => buckets.right.includes(w)) && buckets.right.length === set.rightItems.length;
      const ok = leftOk && rightOk;
      window.recordVocabOutcome(lvl.words[0].word, ok);
      if (ok) {
        finishLevel(lvl, 3, all.length);
      } else {
        window.playSfx('bad');
        $('cat-msg').innerHTML = `<div class="feedback-banner feedback-warn">Some words are in the wrong bucket. Resetting buckets.</div>`;
        buckets.left = []; buckets.right = []; selectedWord = null; render();
      }
    };
  }

  window.addEventListener('load', () => {
    if (window.refreshDashboard) window.refreshDashboard();
  });

  window.openPhotoDetectiveModal = function () {
    const pack = window.WQ2_PHOTO_DETECTIVE || [];
    let i = 0, score = 0;
    const renderCase = () => {
      if (!pack.length) {
        window.openModal('Photo Detective', '<p>No Photo Detective cases available right now.</p>');
        return;
      }
      const item = pack[i];
      if (!item) {
        const s = st();
        s.xp += 30 + score * 10;
        s.coins += 20 + score * 8;
        window.saveAppState();
        window.refreshDashboard();
        window.openModal('Photo Detective Complete', `<p>Solved <strong>${score}/${pack.length}</strong> curated cases.</p>`);
        return;
      }
      window.openModal(item.title, `
        <svg viewBox="0 0 260 120" style="width:100%;height:120px;border-radius:12px;display:block;margin-bottom:10px">${item.svg}</svg>
        <p>${esc(item.clue)}</p>
        <div class="choice-grid">
          ${item.options.map((o) => `<button class="choice-btn pd-opt" data-o="${esc(o)}">${esc(o)}</button>`).join('')}
        </div>
      `);
      let picked = false;
      document.querySelectorAll('.pd-opt').forEach((btn) => {
        btn.onclick = () => {
          if (picked) return;
          picked = true;
          document.querySelectorAll('.pd-opt').forEach((b) => { b.disabled = true; });
          if (btn.dataset.o === item.answer) { score += 1; window.playSfx('ok'); }
          else { window.playSfx('bad'); }
          i += 1;
          renderCase();
        };
      });
    };
    renderCase();
  };

  const prevRenderHome = window.renderWQ2Home;
  window.renderWQ2Home = function () {
    prevRenderHome();
    if ($('btn-photo-detective')) $('btn-photo-detective').onclick = window.openPhotoDetectiveModal;
  };
  document.addEventListener('click', (e) => {
    const t = e.target && e.target.closest ? e.target.closest('#btn-photo-detective') : null;
    if (t && typeof window.openPhotoDetectiveModal === 'function') {
      e.preventDefault();
      window.openPhotoDetectiveModal();
    }
  });
  if ($('btn-photo-detective')) $('btn-photo-detective').onclick = window.openPhotoDetectiveModal;

})();
