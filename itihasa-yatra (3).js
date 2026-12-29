(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const STORE_KEY = 'sammohana_itihasa_v1';
  const LANG_KEY = 'sammohana_itihasa_lang';

  const UI = {
    en: {
      eyebrow: 'CHOOSE AN EPIC',
      chapters: 'Journey Chapters',
      missions: 'Missions',
      completed: 'Completed',
      start: 'Start mission',
      replay: 'Replay mission',
      backToMissions: '← Back to missions',
      hint: 'Hint',
      showHint: 'Show hint',
      note: 'Tradition note',
      explanation: 'Explanation',
      checkOrder: 'Check order',
      reset: 'Reset',
      orderPrompt: 'Tap the events in chronological order from earliest to latest.',
      orderWin: 'Well done! You arranged the sequence accurately.',
      orderWrong: 'Not quite that order yet. Try again or reset.',
      matchPrompt: 'Select an item on the left, then tap its matching association on the right.',
      matchWin: 'All pairs matched! Journey milestone unlocked.',
      matchWrong: 'Those two do not match. Try another pair.',
      discoverPrompt: 'Tap each clue below to inspect and collect it.',
      discoverWin: 'All clues collected!',
      wisdomWin: 'Wise choice! Milestone completed.',
      wisdomWrong: 'Not quite. Reflect on the hint and try again.',
      earned: '+40 XP · +15 Coins',
      missionDone: 'Mission Complete',
      emptyData: 'Could not load ITIHASA_DATA. Make sure itihasa-data.js is loaded before itihasa-yatra.js.',
      chapterEmptyTitle: 'No missions in this chapter yet',
      chapterEmptyBody: 'This stop on the journey is still being charted. Pick another chapter or return to all missions.',
      showAllMissions: 'Show all missions'
    },
    te: {
      eyebrow: 'ఇతిహాసాన్ని ఎంచుకోండి',
      chapters: 'యాత్రా అధ్యాయాలు',
      missions: 'మిషన్లు',
      completed: 'పూర్తయింది',
      start: 'ప్రారంభించండి',
      replay: 'మళ్లీ ఆడండి',
      backToMissions: '← మిషన్లకు తిరిగి వెళ్ళండి',
      hint: 'సూచన',
      showHint: 'సూచన చూపండి',
      note: 'సంప్రదాయ గమనిక',
      explanation: 'వివరణ',
      checkOrder: 'క్రమాన్ని తనిఖీ చేయండి',
      reset: 'రీసెట్',
      orderPrompt: 'సంఘటనలను మొదటినుంచి చివరి వరకు క్రమంలో తాకండి.',
      orderWin: 'అద్భుతం! మీరు సరైన క్రమంలో అమర్చారు.',
      orderWrong: 'ఈ క్రమం సరైంది కాదు. మళ్లీ ప్రయత్నించండి.',
      matchPrompt: 'ఎడమ వైపు ఒక అంశాన్ని ఎంచుకుని, కుడి వైపు దానికి సరైన జతను తాకండి.',
      matchWin: 'అన్ని జతలు సరిపోయాయి! మైలురాయి పూర్తయింది.',
      matchWrong: 'ఆ రెండూ సరిపోలలేదు. మరో జత ప్రయత్నించండి.',
      discoverPrompt: 'ప్రతి ఆధారాన్ని తాకి సేకరించండి.',
      discoverWin: 'అన్ని ఆధారాలు సేకరించబడ్డాయి!',
      wisdomWin: 'వివేకవంతమైన ఎంపిక! మిషన్ పూర్తయింది.',
      wisdomWrong: 'సరైంది కాదు. సూచనను చదివి మళ్లీ ప్రయత్నించండి.',
      earned: '+40 XP · +15 నాణేలు',
      missionDone: 'మిషన్ పూర్తయింది',
      emptyData: 'ITIHASA_DATA లోడ్ కాలేదు. itihasa-yatra.js కంటే ముందు itihasa-data.js ను index.html లో లోడ్ చేయండి.',
      chapterEmptyTitle: 'ఈ అధ్యాయంలో ఇంకా మిషన్లు లేవు',
      chapterEmptyBody: 'ఈ యాత్రా ఘట్టం త్వరలో సిద్ధమవుతుంది. వేరే అధ్యాయాన్ని ఎంచుకోండి లేదా అన్ని మిషన్లకు వెళ్లండి.',
      showAllMissions: 'అన్ని మిషన్లను చూపండి'
    }
  };

  let lang = localStorage.getItem(LANG_KEY) || localStorage.getItem('aq_lang') || 'en';
  let store = loadStore();
  let currentEpicId = 'ram';
  let activeMission = null;
  let activeChapterFilter = 'all';

  let timelineOrder = [];
  let matchSelectedA = null;
  let matchedPairs = [];
  let foundClues = [];
  let wisdomDone = false;
  let hintOpen = false;

  function loadStore() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
      return Object.assign({ done: [] }, raw, { done: Array.isArray(raw.done) ? raw.done : [] });
    } catch (_) {
      return { done: [] };
    }
  }

  function saveStore() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (_) {}
    updateHub();
  }

  function getData() {
    return window.ITIHASA_DATA || { CHAPTERS: {}, EPICS: [] };
  }

  function tx(k) {
    return (UI[lang] && UI[lang][k]) || UI.en[k] || k;
  }

  function val(obj) {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    return obj[lang] || obj.en || '';
  }

  function totalMissions() {
    const epics = getData().EPICS || [];
    return epics.reduce((sum, e) => sum + ((e.missions && e.missions.length) || 0), 0);
  }

  function updateHub() {
    const total = totalMissions() || 12;
    const doneCount = store.done.length;
    const label = $('itihasa-progress-label');
    const bar = $('itihasa-progress-bar');
    if (label) label.textContent = `${doneCount} / ${total} missions`;
    if (bar) bar.style.width = `${Math.min(100, Math.round((doneCount / total) * 100))}%`;
  }

  function shuffle(arr) {
    return [...arr].sort(() => Math.random() - 0.5);
  }

  function setLang(nextLang) {
    lang = nextLang;
    try { localStorage.setItem(LANG_KEY, lang); } catch (_) {}
    const enBtn = $('it-lang-en');
    const teBtn = $('it-lang-te');
    if (enBtn) enBtn.classList.toggle('active', lang === 'en');
    if (teBtn) teBtn.classList.toggle('active', lang === 'te');
    renderEpicSelect();
    if (activeMission) renderActiveMission();
    else renderMissionList();
  }

  function renderEpicSelect() {
    const host = $('itihasa-epic-select');
    if (!host) return;
    const epics = getData().EPICS || [];
    if (!epics.length) {
      host.innerHTML = `<div class="mind-panel"><p>${tx('emptyData')}</p></div>`;
      return;
    }
    host.innerHTML = epics.map((epic) => {
      const doneInEpic = (epic.missions || []).filter((m) => store.done.includes(m.id)).length;
      const totalInEpic = (epic.missions || []).length;
      const isActive = epic.id === currentEpicId;
      return `
        <button class="epic-card ${isActive ? 'active' : ''}" data-epic="${epic.id}" type="button">
          <div class="epic-glyph">${epic.glyph || '✦'}</div>
          <div class="epic-info">
            <span class="sam-kicker">${doneInEpic} / ${totalInEpic} ${tx('completed')}</span>
            <h3>${val(epic.title)}</h3>
            <p>${val(epic.desc)}</p>
          </div>
        </button>
      `;
    }).join('');

    host.querySelectorAll('[data-epic]').forEach((btn) => {
      btn.onclick = () => {
        currentEpicId = btn.dataset.epic;
        activeMission = null;
        activeChapterFilter = 'all';
        renderEpicSelect();
        renderMissionList();
      };
    });
  }

  function renderMissionList() {
    const host = $('itihasa-mission-area');
    if (!host) return;
    const data = getData();
    const epic = (data.EPICS || []).find((e) => e.id === currentEpicId);
    if (!epic) {
      host.innerHTML = `<div class="mind-panel"><p>${tx('emptyData')}</p></div>`;
      return;
    }

    const chapters = (data.CHAPTERS && data.CHAPTERS[currentEpicId]) || [];
    const allMissions = epic.missions || [];
    const chapterHtml = chapters.length ? `
      <div class="it-chapters-strip" style="margin-bottom:14px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
        <span class="chip" style="opacity:0.85;">${tx('chapters')}:</span>
        <button class="chip ${activeChapterFilter === 'all' ? 'active' : ''}" data-chapter-filter="all" type="button" style="cursor:pointer;border:${activeChapterFilter === 'all' ? '1px solid #fbbf24' : '1px solid rgba(251,191,36,0.45)'};">${lang === 'en' ? 'All' : 'అన్నీ'} · ${allMissions.length}</button>
        ${chapters.map((c) => {
          const count = allMissions.filter((m) => m.chapter === c.id).length;
          const selected = activeChapterFilter === c.id;
          return `<button class="chip ${selected ? 'active' : ''}" data-chapter-filter="${c.id}" type="button" style="cursor:pointer;border:${selected ? '1px solid #fbbf24' : (count > 0 ? '1px solid rgba(251,191,36,0.45)' : '1px solid rgba(255,255,255,0.18)')};">${c.order}. ${val(c.title)}${count > 0 ? ` · ${count}` : ''}</button>`;
        }).join('')}
      </div>
    ` : '';

    const filteredMissions = allMissions.filter((m) => activeChapterFilter === 'all' || m.chapter === activeChapterFilter);
    const activeChapterObj = chapters.find((c) => c.id === activeChapterFilter);

    const contentHtml = filteredMissions.length ? `
      <div class="mission-grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px;">
        ${filteredMissions.map((m) => {
          const isDone = store.done.includes(m.id);
          const chap = chapters.find((c) => c.id === m.chapter);
          return `
            <article class="mission-card ${isDone ? 'done' : ''}" style="display:flex;flex-direction:column;justify-content:space-between;gap:10px;padding:16px;border-radius:18px;border:1px solid rgba(255,255,255,0.14);background:rgba(15,24,46,0.88);">
              <div>
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;">
                  <span class="chip">${m.icon || '✦'} ${m.category || ''}</span>
                  ${isDone ? `<span class="chip" style="color:#34d399;border-color:rgba(52,211,153,0.4);">✓ ${tx('completed')}</span>` : (chap ? `<span class="chip">${val(chap.title)}</span>` : '')}
                </div>
                <h3 style="margin:6px 0 4px;">${val(m.title)}</h3>
                <p style="margin:0;opacity:0.85;font-size:0.92rem;">${val(m.desc)}</p>
              </div>
              <button class="btn-gold" data-open-mission="${m.id}" type="button" style="align-self:flex-start;">
                ${isDone ? tx('replay') : tx('start')} →
              </button>
            </article>
          `;
        }).join('')}
      </div>
    ` : `
      <section class="mind-panel" style="text-align:center;padding:28px 20px;border:1px dashed rgba(251,191,36,0.35);background:rgba(15,24,46,0.72);">
        <div style="font-size:1.8rem;margin-bottom:8px;" aria-hidden="true">🪷</div>
        <h3 style="margin:0 0 6px;">${activeChapterObj ? `${activeChapterObj.order}. ${val(activeChapterObj.title)} — ` : ''}${tx('chapterEmptyTitle')}</h3>
        <p style="margin:0 auto 16px;max-width:460px;opacity:0.84;">${tx('chapterEmptyBody')}</p>
        <button class="btn-gold" id="it-empty-reset" type="button">${tx('showAllMissions')}</button>
      </section>
    `;

    host.innerHTML = `${chapterHtml}${contentHtml}`;

    host.querySelectorAll('[data-chapter-filter]').forEach((btn) => {
      btn.onclick = () => {
        activeChapterFilter = btn.dataset.chapterFilter;
        renderMissionList();
      };
    });

    const emptyResetBtn = $('it-empty-reset');
    if (emptyResetBtn) {
      emptyResetBtn.onclick = () => {
        activeChapterFilter = 'all';
        renderMissionList();
      };
    }

    host.querySelectorAll('[data-open-mission]').forEach((btn) => {
      btn.onclick = () => {
        const mission = allMissions.find((m) => m.id === btn.dataset.openMission);
        if (mission) openMission(mission);
      };
    });
  }

  function openMission(mission) {
    activeMission = mission;
    timelineOrder = [];
    matchSelectedA = null;
    matchedPairs = [];
    foundClues = [];
    wisdomDone = false;
    hintOpen = false;
    renderActiveMission();
  }

  function award() {
    if (!activeMission) return;
    const firstTime = !store.done.includes(activeMission.id);
    if (firstTime) {
      store.done.push(activeMission.id);
      saveStore();
    }
    if (window.APP_STATE) {
      window.APP_STATE.xp += 40;
      window.APP_STATE.coins += 15;
      if (window.saveAppState) window.saveAppState();
      if (window.refreshDashboard) window.refreshDashboard();
    }
    if (typeof window.recordSammohanaActivity === 'function') {
      window.recordSammohanaActivity({
        game: 'itihasaYatra',
        id: activeMission.id,
        xp: 40,
        coins: 15,
        score: 100
      });
    }
    if (window.playSfx) window.playSfx('ok');
    if (window.launchConfetti) window.launchConfetti();
  }

  function renderMetaExtras(m) {
    return `
      <div style="margin-top:14px;display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
        ${m.hint ? `<button class="btn-ghost" id="it-hint-toggle" type="button">💡 ${tx('showHint')}</button>` : ''}
      </div>
      ${hintOpen && m.hint ? `<div class="challenge-feedback" style="margin-top:10px;"><strong>${tx('hint')}:</strong> ${val(m.hint)}</div>` : ''}
      ${m.traditionNote ? `<p style="margin-top:10px;font-size:0.82rem;opacity:0.72;"><strong>${tx('note')}:</strong> ${val(m.traditionNote)}</p>` : ''}
    `;
  }

  function renderActiveMission() {
    const host = $('itihasa-mission-area');
    if (!host || !activeMission) return;
    const m = activeMission;

    let bodyHtml = '';
    if (m.type === 'timeline') {
      const shuffled = shuffle(m.events || []);
      bodyHtml = `
        <p>${tx('orderPrompt')}</p>
        <div class="mind-options" id="it-timeline-opts">
          ${shuffled.map((ev) => {
            const pos = timelineOrder.indexOf(ev.id);
            const selected = pos !== -1;
            return `<button class="mind-option ${selected ? 'correct' : ''}" data-ev="${ev.id}" ${selected ? 'disabled' : ''} type="button">${selected ? (pos + 1) + '. ' : ''}${val(ev)}</button>`;
          }).join('')}
        </div>
        <div class="challenge-feedback" id="it-feedback"></div>
        <div style="margin-top:12px;display:flex;gap:10px;">
          <button class="btn-ghost" id="it-reset" type="button">${tx('reset')}</button>
        </div>
      `;
    } else if (m.type === 'match') {
      const pairs = m.pairs || [];
      const rightShuffled = shuffle(pairs.map((p, idx) => ({ idx, text: val(p.b) })));
      bodyHtml = `
        <p>${tx('matchPrompt')}</p>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${pairs.map((p, idx) => {
              const done = matchedPairs.includes(idx);
              const sel = matchSelectedA === idx;
              return `<button class="mind-option ${done ? 'correct' : (sel ? 'active' : '')}" data-match-a="${idx}" ${done ? 'disabled' : ''} type="button">${val(p.a)}</button>`;
            }).join('')}
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${rightShuffled.map((r) => {
              const done = matchedPairs.includes(r.idx);
              return `<button class="mind-option ${done ? 'correct' : ''}" data-match-b="${r.idx}" ${done ? 'disabled' : ''} type="button">${r.text}</button>`;
            }).join('')}
          </div>
        </div>
        <div class="challenge-feedback" id="it-feedback"></div>
      `;
    } else if (m.type === 'discover') {
      const clues = m.clues || [];
      bodyHtml = `
        <p>${tx('discoverPrompt')}</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;">
          ${clues.map((c) => {
            const found = foundClues.includes(c.id);
            return `
              <button class="mind-option ${found ? 'correct' : ''}" data-clue="${c.id}" type="button" style="text-align:left;">
                <strong>${found ? '✓ ' : '🔍 '}${val(c)}</strong>
                <div style="font-size:0.82rem;opacity:0.82;margin-top:4px;">${found ? val(c.hint) : (lang === 'en' ? 'Tap to inspect' : 'పరిశీలించడానికి తాకండి')}</div>
              </button>
            `;
          }).join('')}
        </div>
        <div class="challenge-feedback" id="it-feedback">${foundClues.length} / ${clues.length}</div>
      `;
    } else if (m.type === 'wisdom') {
      const opts = m.options || [];
      bodyHtml = `
        <div class="question">${val(m.prompt)}</div>
        <div class="mind-options">
          ${opts.map((o, idx) => `<button class="mind-option ${wisdomDone && idx === m.answerIndex ? 'correct' : ''}" data-wisdom="${idx}" ${wisdomDone ? 'disabled' : ''} type="button">${val(o)}</button>`).join('')}
        </div>
        <div class="challenge-feedback" id="it-feedback">${wisdomDone ? `${tx('wisdomWin')} ${val(m.explanation)} (${tx('earned')})` : ''}</div>
      `;
    }

    host.innerHTML = `
      <section class="mind-panel">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
          <button class="btn-ghost" id="it-back-missions" type="button">${tx('backToMissions')}</button>
          <span class="chip">${m.icon || '✦'} ${m.category || ''}</span>
        </div>
        <h2>${val(m.title)}</h2>
        <p>${val(m.desc)}</p>
        ${bodyHtml}
        ${renderMetaExtras(m)}
      </section>
    `;

    $('it-back-missions').onclick = () => { activeMission = null; renderMissionList(); };
    const hintBtn = $('it-hint-toggle');
    if (hintBtn) hintBtn.onclick = () => { hintOpen = !hintOpen; renderActiveMission(); };

    if (m.type === 'timeline') {
      const resetBtn = $('it-reset');
      if (resetBtn) resetBtn.onclick = () => { timelineOrder = []; renderActiveMission(); };
      host.querySelectorAll('[data-ev]').forEach((btn) => {
        btn.onclick = () => {
          const id = Number(btn.dataset.ev);
          const expected = (m.events || [])[timelineOrder.length];
          const fb = $('it-feedback');
          if (expected && id === expected.id) {
            timelineOrder.push(id);
            btn.disabled = true;
            btn.classList.add('correct');
            btn.textContent = `${timelineOrder.length}. ${val(expected)}`;
            if (timelineOrder.length === (m.events || []).length) {
              if (fb) fb.textContent = `${tx('orderWin')} ${val(m.explanation)} (${tx('earned')})`;
              award();
            }
          } else {
            if (fb) fb.textContent = tx('orderWrong');
            btn.classList.add('wrong');
            if (window.playSfx) window.playSfx('bad');
            setTimeout(() => btn.classList.remove('wrong'), 350);
          }
        };
      });
    } else if (m.type === 'match') {
      host.querySelectorAll('[data-match-a]').forEach((btn) => {
        btn.onclick = () => {
          matchSelectedA = Number(btn.dataset.matchA);
          host.querySelectorAll('[data-match-a]').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
        };
      });
      host.querySelectorAll('[data-match-b]').forEach((btn) => {
        btn.onclick = () => {
          const bIdx = Number(btn.dataset.matchB);
          const fb = $('it-feedback');
          if (matchSelectedA === null) return;
          if (matchSelectedA === bIdx) {
            matchedPairs.push(bIdx);
            matchSelectedA = null;
            if (matchedPairs.length === (m.pairs || []).length) {
              renderActiveMission();
              const fb2 = $('it-feedback');
              if (fb2) fb2.textContent = `${tx('matchWin')} ${val(m.explanation)} (${tx('earned')})`;
              award();
            } else {
              renderActiveMission();
            }
          } else {
            if (fb) fb.textContent = tx('matchWrong');
            btn.classList.add('wrong');
            if (window.playSfx) window.playSfx('bad');
            setTimeout(() => btn.classList.remove('wrong'), 350);
          }
        };
      });
    } else if (m.type === 'discover') {
      host.querySelectorAll('[data-clue]').forEach((btn) => {
        btn.onclick = () => {
          const cid = btn.dataset.clue;
          if (!foundClues.includes(cid)) foundClues.push(cid);
          const allFound = foundClues.length === (m.clues || []).length;
          renderActiveMission();
          if (allFound) {
            const fb2 = $('it-feedback');
            if (fb2) fb2.textContent = `${tx('discoverWin')} ${val(m.explanation)} (${tx('earned')})`;
            award();
          }
        };
      });
    } else if (m.type === 'wisdom') {
      host.querySelectorAll('[data-wisdom]').forEach((btn) => {
        btn.onclick = () => {
          const idx = Number(btn.dataset.wisdom);
          const fb = $('it-feedback');
          if (idx === m.answerIndex) {
            wisdomDone = true;
            btn.classList.add('correct');
            host.querySelectorAll('[data-wisdom]').forEach((b) => { b.disabled = true; });
            if (fb) fb.textContent = `${tx('wisdomWin')} ${val(m.explanation)} (${tx('earned')})`;
            award();
          } else {
            btn.classList.add('wrong');
            if (fb) fb.textContent = tx('wisdomWrong');
            if (window.playSfx) window.playSfx('bad');
            setTimeout(() => btn.classList.remove('wrong'), 350);
          }
        };
      });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const enBtn = $('it-lang-en');
    const teBtn = $('it-lang-te');
    if (enBtn) enBtn.onclick = () => setLang('en');
    if (teBtn) teBtn.onclick = () => setLang('te');

    const playBtn = $('btn-play-itihasa');
    if (playBtn) {
      playBtn.onclick = () => {
        if (typeof window.samShowView === 'function') window.samShowView('view-itihasa');
        else {
          document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
          const view = $('view-itihasa');
          if (view) view.classList.add('active');
        }
        activeMission = null;
        activeChapterFilter = 'all';
        renderEpicSelect();
        renderMissionList();
      };
    }

    setLang(lang);
    updateHub();
  });
})();
