document.addEventListener('DOMContentLoaded', function () {
  const b = document.getElementById('btn-daily-challenge-bottom');
  if (b) {
    b.addEventListener('click', function () {
      if (window.openDailyChallengeModal) window.openDailyChallengeModal();
    });
  }
});

// Shared 3-game progression & independent language ledger (preserves CK_WQ_APP_STATE_V2)
(function () {
  'use strict';
  const HUB_KEY = 'SAMMOHANA_HUB_V1';

  function loadHub() {
    try {
      const raw = JSON.parse(localStorage.getItem(HUB_KEY) || '{}');
      return Object.assign({
        gameXp: { wordQuest: 0, itihasaYatra: 0, mindSprint: 0 },
        gameLang: {
          wordQuest: localStorage.getItem('aq_lang') || 'en',
          itihasaYatra: localStorage.getItem('sammohana_itihasa_lang') || 'en',
          mindSprint: localStorage.getItem('sammohana_mindsprint_lang') || 'en'
        },
        dailyTriad: { date: '', wq: false, itihasa: false, mind: false, bonusClaimed: false },
        history: []
      }, raw);
    } catch (_) {
      return {
        gameXp: { wordQuest: 0, itihasaYatra: 0, mindSprint: 0 },
        gameLang: { wordQuest: 'en', itihasaYatra: 'en', mindSprint: 'en' },
        dailyTriad: { date: '', wq: false, itihasa: false, mind: false, bonusClaimed: false },
        history: []
      };
    }
  }

  window.SAM_HUB = loadHub();

  window.recordSammohanaActivity = function ({ game, id, xp = 0, coins = 0, score = 0 }) {
    const hub = window.SAM_HUB;
    const today = new Date().toISOString().slice(0, 10);
    if (hub.dailyTriad.date !== today) {
      hub.dailyTriad = { date: today, wq: false, itihasa: false, mind: false, bonusClaimed: false };
    }
    if (game === 'wordQuest') { hub.gameXp.wordQuest += xp; hub.dailyTriad.wq = true; }
    if (game === 'itihasaYatra') { hub.gameXp.itihasaYatra += xp; hub.dailyTriad.itihasa = true; }
    if (game === 'mindSprint') { hub.gameXp.mindSprint += xp; hub.dailyTriad.mind = true; }

    hub.history.unshift({ at: new Date().toISOString(), game, id, xp, coins, score });
    hub.history = hub.history.slice(0, 50);

    let bonusXp = 0;
    if (hub.dailyTriad.wq && hub.dailyTriad.itihasa && hub.dailyTriad.mind && !hub.dailyTriad.bonusClaimed) {
      hub.dailyTriad.bonusClaimed = true;
      bonusXp = 75;
      if (window.APP_STATE) {
        window.APP_STATE.xp += bonusXp;
        window.APP_STATE.coins += 40;
        window.saveAppState();
      }
    }
    try { localStorage.setItem(HUB_KEY, JSON.stringify(hub)); } catch (_) {}
    if (typeof window.refreshDashboard === 'function') window.refreshDashboard();
    return bonusXp;
  };

  window.samShowView = function (id) {
    document.querySelectorAll('.view').forEach((v) => {
      v.classList.remove('active', 'sam-entering');
    });
    const target = document.getElementById(id);
    if (!target) return;
    target.classList.add('active');
    void target.offsetWidth;
    target.classList.add('sam-entering');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };
})();
