let DATA = null;
let lang = localStorage.getItem("aq_lang") || "en";
let soundOn = localStorage.getItem("aq_sound") !== "off";
let xp = Number(localStorage.getItem("aq_xp") || 0);

// Audio helper (no external files required)
const audioCtx = typeof AudioContext !== "undefined" ? new AudioContext() : null;
function beep(freq = 520, duration = 0.08) {
  if (!soundOn || !audioCtx) return;
  try {
    if (audioCtx.state === "suspended") audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.frequency.value = freq;
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    gain.gain.value = 0.08;
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (_) {}
}

function addXP(points) {
  xp += points;
  localStorage.setItem("aq_xp", String(xp));
  document.getElementById("xp-count").textContent = xp;
}

function applyLang() {
  document.querySelectorAll("[data-en]").forEach(el => {
    el.textContent = el.dataset[lang] || el.dataset.en;
  });
  document.getElementById("lang-toggle").textContent = lang === "en" ? "EN / తె" : "తె / EN";
  if (DATA) {
    renderWordQuest();
    renderTimeline();
    renderMatch();
    renderCompQuestion();
  }
}

function switchView(name) {
  document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
  document.getElementById(`view-${name}`).classList.add("active");
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// --- WORDQUEST ---
let wqIndex = 0;
let wqBuilt = [];
let wqPoolLetters = [];

function renderWordQuest() {
  const item = DATA.wordquest[wqIndex];
  document.getElementById("wq-progress").textContent = `${wqIndex + 1} / ${DATA.wordquest.length}`;
  document.getElementById("wq-hint").textContent = item.hint[lang];
  document.getElementById("wq-feedback").textContent = "";
  document.getElementById("wq-next").style.display = "none";

  wqBuilt = [];
  wqPoolLetters = shuffle(item.word.split("").map((ch, idx) => ({ ch, idx, used: false })));
  drawWordQuestTiles(item.word);
}

function drawWordQuestTiles(targetWord) {
  const slots = document.getElementById("wq-slots");
  const pool = document.getElementById("wq-pool");
  slots.innerHTML = "";
  pool.innerHTML = "";

  for (let i = 0; i < targetWord.length; i++) {
    const s = document.createElement("div");
    s.className = "slot";
    s.textContent = wqBuilt[i] || "";
    slots.appendChild(s);
  }

  wqPoolLetters.forEach(tile => {
    const btn = document.createElement("button");
    btn.className = `tile ${tile.used ? "used" : ""}`;
    btn.textContent = tile.ch;
    btn.onclick = () => {
      if (tile.used || wqBuilt.length >= targetWord.length) return;
      tile.used = true;
      wqBuilt.push(tile.ch);
      beep(620, 0.05);
      drawWordQuestTiles(targetWord);

      if (wqBuilt.length === targetWord.length) {
        const guess = wqBuilt.join("");
        if (guess === targetWord) {
          addXP(20);
          beep(880, 0.14);
          document.getElementById("wq-feedback").textContent =
            lang === "en" ? `✓ Correct! +20 XP` : `✓ సరైన సమాధానం! +20 XP`;
          document.getElementById("wq-next").style.display = "inline-block";
        } else {
          beep(220, 0.15);
          document.getElementById("wq-feedback").textContent =
            lang === "en" ? "Not quite — tap Clear and try again." : "మళ్ళీ ప్రయత్నించండి — Clear నొక్కండి.";
        }
      }
    };
    pool.appendChild(btn);
  });
}

// --- MYTHOLOGY: TIMELINE ---
let tlIndex = 0;
let tlStep = 1;

function renderTimeline() {
  const set = DATA.mythology.timelines[tlIndex];
  document.getElementById("tl-title").textContent = set.title[lang];
  document.getElementById("tl-feedback").textContent = "";
  tlStep = 1;

  const list = document.getElementById("tl-list");
  list.innerHTML = "";
  shuffle(set.events).forEach(ev => {
    const btn = document.createElement("button");
    btn.className = "tl-item";
    btn.textContent = ev[lang];
    btn.onclick = () => {
      if (ev.id === tlStep) {
        btn.classList.add("correct");
        btn.textContent = `${tlStep}. ${ev[lang]}`;
        tlStep++;
        beep(700, 0.07);
        if (tlStep > set.events.length) {
          addXP(30);
          document.getElementById("tl-feedback").textContent =
            lang === "en" ? "🎉 Perfect order! +30 XP" : "🎉 అద్భుతం! సరైన క్రమం! +30 XP";
        }
      } else {
        btn.classList.add("wrong");
        beep(200, 0.12);
        setTimeout(() => btn.classList.remove("wrong"), 350);
      }
    };
    list.appendChild(btn);
  });
}

// --- MYTHOLOGY: MATCH ---
let selectedLeft = null;
let matchedCount = 0;

function renderMatch() {
  const set = DATA.mythology.matches[0];
  document.getElementById("mt-title").textContent = set.title[lang];
  document.getElementById("mt-feedback").textContent = "";
  selectedLeft = null;
  matchedCount = 0;

  const leftCol = document.getElementById("mt-left");
  const rightCol = document.getElementById("mt-right");
  leftCol.innerHTML = "";
  rightCol.innerHTML = "";

  set.pairs.forEach((pair, idx) => {
    const lb = document.createElement("button");
    lb.className = "match-btn";
    lb.textContent = pair.left[lang];
    lb.onclick = () => {
      document.querySelectorAll("#mt-left .match-btn").forEach(b => b.classList.remove("selected"));
      lb.classList.add("selected");
      selectedLeft = { idx, el: lb };
      beep(500, 0.05);
    };
    leftCol.appendChild(lb);
  });

  shuffle(set.pairs.map((p, idx) => ({ text: p.right[lang], idx }))).forEach(item => {
    const rb = document.createElement("button");
    rb.className = "match-btn";
    rb.textContent = item.text;
    rb.onclick = () => {
      if (!selectedLeft) return;
      if (selectedLeft.idx === item.idx) {
        selectedLeft.el.classList.remove("selected");
        selectedLeft.el.classList.add("matched");
        rb.classList.add("matched");
        selectedLeft = null;
        matchedCount++;
        beep(780, 0.08);
        if (matchedCount === set.pairs.length) {
          addXP(25);
          document.getElementById("mt-feedback").textContent =
            lang === "en" ? "✓ All matched! +25 XP" : "✓ అన్నీ సరిగ్గా జతచేశారు! +25 XP";
        }
      } else {
        beep(200, 0.12);
        document.getElementById("mt-feedback").textContent =
          lang === "en" ? "Try a different match!" : "వేరే జతను ప్రయత్నించండి!";
      }
    };
    rightCol.appendChild(rb);
  });
}

// --- COMPETITIVE BLITZ ---
let compIndex = 0;
let bossHP = 100;
let combo = 1;

function renderCompQuestion() {
  const fill = document.getElementById("boss-hp-fill");
  const hpText = document.getElementById("boss-hp-text");
  fill.style.width = `${Math.max(0, bossHP)}%`;
  hpText.textContent = `${Math.max(0, bossHP)}%`;
  document.getElementById("comp-combo").textContent = `x${combo}`;

  if (bossHP <= 0) {
    document.getElementById("comp-statement").textContent =
      lang === "en" ? "🏆 Rival Defeated! You mastered the Blitz!" : "🏆 ప్రత్యర్థి ఓడిపోయాడు! మీరు విజయం సాధించారు!";
    document.getElementById("btn-true").disabled = true;
    document.getElementById("btn-false").disabled = true;
    document.getElementById("comp-restart").style.display = "inline-block";
    return;
  }

  document.getElementById("btn-true").disabled = false;
  document.getElementById("btn-false").disabled = false;
  document.getElementById("comp-restart").style.display = "none";

  const q = DATA.competitive[compIndex % DATA.competitive.length];
  document.getElementById("comp-statement").textContent = q[lang];
}

function answerComp(choice) {
  const q = DATA.competitive[compIndex % DATA.competitive.length];
  if (choice === q.answer) {
    const dmg = 20 * combo;
    bossHP = Math.max(0, bossHP - dmg);
    addXP(10 * combo);
    combo = Math.min(4, combo + 1);
    beep(840, 0.09);
    document.getElementById("comp-feedback").textContent = `✓ -${dmg}% HP • ${q.fact[lang]}`;
  } else {
    combo = 1;
    bossHP = Math.min(100, bossHP + 10);
    beep(210, 0.14);
    document.getElementById("comp-feedback").textContent = `✕ ${q.fact[lang]}`;
  }
  compIndex++;
  renderCompQuestion();
}

// --- INIT ---
document.addEventListener("DOMContentLoaded", async () => {
  document.getElementById("xp-count").textContent = xp;
  document.getElementById("sound-toggle").textContent = soundOn ? "🔊" : "🔇";

  const res = await fetch("data/game-data.json");
  DATA = await res.json();
  applyLang();

  document.getElementById("home-btn").onclick = () => switchView("home");
  document.querySelectorAll("[data-view]").forEach(btn => {
    btn.onclick = () => switchView(btn.dataset.view);
  });

  document.getElementById("lang-toggle").onclick = () => {
    lang = lang === "en" ? "te" : "en";
    localStorage.setItem("aq_lang", lang);
    applyLang();
  };

  document.getElementById("sound-toggle").onclick = () => {
    soundOn = !soundOn;
    localStorage.setItem("aq_sound", soundOn ? "on" : "off");
    document.getElementById("sound-toggle").textContent = soundOn ? "🔊" : "🔇";
  };

  document.getElementById("wq-clear").onclick = () => {
    const item = DATA.wordquest[wqIndex];
    wqBuilt = [];
    wqPoolLetters.forEach(t => (t.used = false));
    document.getElementById("wq-feedback").textContent = "";
    drawWordQuestTiles(item.word);
  };

  document.getElementById("wq-next").onclick = () => {
    wqIndex = (wqIndex + 1) % DATA.wordquest.length;
    renderWordQuest();
  };

  document.getElementById("tab-timeline").onclick = () => {
    document.getElementById("tab-timeline").classList.add("active");
    document.getElementById("tab-match").classList.remove("active");
    document.getElementById("myth-timeline-panel").style.display = "flex";
    document.getElementById("myth-match-panel").style.display = "none";
  };

  document.getElementById("tab-match").onclick = () => {
    document.getElementById("tab-match").classList.add("active");
    document.getElementById("tab-timeline").classList.remove("active");
    document.getElementById("myth-timeline-panel").style.display = "none";
    document.getElementById("myth-match-panel").style.display = "flex";
  };

  document.getElementById("tl-reset").onclick = renderTimeline;
  document.getElementById("tl-switch").onclick = () => {
    tlIndex = (tlIndex + 1) % DATA.mythology.timelines.length;
    renderTimeline();
  };
  document.getElementById("mt-reset").onclick = renderMatch;

  document.getElementById("btn-true").onclick = () => answerComp(true);
  document.getElementById("btn-false").onclick = () => answerComp(false);
  document.getElementById("comp-restart").onclick = () => {
    bossHP = 100;
    combo = 1;
    compIndex = 0;
    document.getElementById("comp-feedback").textContent = "";
    renderCompQuestion();
  };
});
