(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const STORE = 'sammohana_mindsprint_v1';

  const TEXT = {
    en: {
      speed: 'Speed Rush', speedD: 'Beat the clock with rapid-fire questions.',
      brain: 'Brain Battle', brainD: 'Five rounds. Difficulty rises with every answer.',
      map: 'Map Master', mapD: 'Explore Indian geography through location challenges.',
      seq: 'Sequence Master', seqD: 'Put important events in the correct order.',
      boss: 'Final Boss', bossD: 'A mixed-subject showdown. Can you clear ten rounds?',
      start: 'Start challenge', back: 'Choose another mode', question: 'QUESTION',
      score: 'SCORE', time: 'TIME LEFT', correct: 'Correct answer!',
      wrong: 'Not quite. Here is the explanation:', finish: 'Challenge complete',
      best: 'Personal best', next: 'Next question', restart: 'Play again',
      sequence: 'Tap the events from earliest to latest.', sequenceWin: 'Perfect sequence!',
      sequenceWrong: 'That is not the next event. Try again.',
      mapHint: 'Choose the correct location or region.', xp: 'XP earned',
      results: 'Your result', points: 'points', source: 'Reference'
    },
    te: {
      speed: 'వేగవంతమైన పోటీ', speedD: 'సమయానికి ముందే ప్రశ్నలకు సమాధానమివ్వండి.',
      brain: 'బ్రెయిన్ బ్యాటిల్', brainD: 'ఐదు రౌండ్లు. ప్రతి రౌండ్‌లో కఠినత పెరుగుతుంది.',
      map: 'మ్యాప్ మాస్టర్', mapD: 'భారత భౌగోళిక అంశాలను తెలుసుకోండి.',
      seq: 'క్రమపద్ధతి ఛాలెంజ్', seqD: 'ముఖ్యమైన సంఘటనలను సరైన క్రమంలో అమర్చండి.',
      boss: 'ఫైనల్ బాస్', bossD: 'వివిధ విషయాలపై పది రౌండ్ల సవాలు.',
      start: 'ప్రారంభించండి', back: 'మరొక మోడ్ ఎంచుకోండి', question: 'ప్రశ్న',
      score: 'స్కోరు', time: 'మిగిలిన సమయం', correct: 'సరైన సమాధానం!',
      wrong: 'సరైన సమాధానం కాదు. వివరణ:', finish: 'ఛాలెంజ్ పూర్తయింది',
      best: 'ఉత్తమ స్కోరు', next: 'తదుపరి ప్రశ్న', restart: 'మళ్లీ ఆడండి',
      sequence: 'సంఘటనలను మొదటినుంచి చివరి వరకు తాకండి.', sequenceWin: 'అద్భుతం! సరైన క్రమం!',
      sequenceWrong: 'ఇది తదుపరి సంఘటన కాదు. మళ్లీ ప్రయత్నించండి.',
      mapHint: 'సరైన ప్రదేశం లేదా ప్రాంతాన్ని ఎంచుకోండి.', xp: 'పొందిన XP',
      results: 'మీ ఫలితం', points: 'పాయింట్లు', source: 'ఆధారం'
    }
  };

  const BANK = [
    { id: 'ms-geo-01', cat: 'Geography', difficulty: 'easy', tracks: ['UPSC', 'SSC', 'State'], source: 'NCERT Geography / Survey of India', q: { en: 'Which is the longest river that flows entirely within India?', te: 'భారతదేశంలో పూర్తిగా ప్రవహించే పొడవైన నది ఏది?' }, o: [{ en: 'Godavari', te: 'గోదావరి' }, { en: 'Narmada', te: 'నర్మదా' }, { en: 'Krishna', te: 'కృష్ణా' }, { en: 'Mahanadi', te: 'మహానది' }], a: 0, e: { en: 'The Godavari is commonly recognised as the longest river flowing entirely within India.', te: 'గోదావరి నది భారతదేశంలో పూర్తిగా ప్రవహించే పొడవైన నదిగా గుర్తించబడుతుంది.' } },
    { id: 'ms-pol-01', cat: 'Polity', difficulty: 'easy', tracks: ['UPSC', 'SSC', 'State'], source: 'Constitution of India (Article 51A)', q: { en: 'How many fundamental duties are listed in the Indian Constitution?', te: 'భారత రాజ్యాంగంలో ఎన్ని ప్రాథమిక విధులు ఉన్నాయి?' }, o: [{ en: '10', te: '10' }, { en: '11', te: '11' }, { en: '12', te: '12' }, { en: '9', te: '9' }], a: 1, e: { en: 'There are 11 Fundamental Duties under Article 51A.', te: 'ఆర్టికల్ 51A ప్రకారం 11 ప్రాథమిక విధులు ఉన్నాయి.' } },
    { id: 'ms-sci-01', cat: 'Science', difficulty: 'easy', tracks: ['SSC', 'Railway', 'State'], source: 'NCERT Science', q: { en: 'Which gas do plants absorb during photosynthesis?', te: 'కిరణజన్య సంయోగక్రియలో మొక్కలు ఏ వాయువును గ్రహిస్తాయి?' }, o: [{ en: 'Oxygen', te: 'ఆక్సిజన్' }, { en: 'Nitrogen', te: 'నైట్రోజన్' }, { en: 'Carbon dioxide', te: 'కార్బన్ డయాక్సైడ్' }, { en: 'Hydrogen', te: 'హైడ్రోజన్' }], a: 2, e: { en: 'Plants use carbon dioxide and water to make sugars, releasing oxygen.', te: 'మొక్కలు కార్బన్ డయాక్సైడ్, నీటిని ఉపయోగించి ఆహారాన్ని తయారు చేసి ఆక్సిజన్‌ను విడుదల చేస్తాయి.' } },
    { id: 'ms-his-01', cat: 'History', difficulty: 'easy', tracks: ['UPSC', 'SSC', 'Railway'], source: 'NCERT History', q: { en: 'In which year did India become a republic?', te: 'భారతదేశం గణతంత్ర దేశంగా ఏ సంవత్సరంలో అవతరించింది?' }, o: [{ en: '1947', te: '1947' }, { en: '1949', te: '1949' }, { en: '1950', te: '1950' }, { en: '1952', te: '1952' }], a: 2, e: { en: 'The Constitution came into effect on 26 January 1950.', te: '1950 జనవరి 26న భారత రాజ్యాంగం అమల్లోకి వచ్చింది.' } },
    { id: 'ms-mth-01', cat: 'Mathematics', difficulty: 'easy', tracks: ['SSC', 'Banking', 'Railway'], source: 'NCERT Mathematics', q: { en: 'What is 15% of 200?', te: '200లో 15 శాతం ఎంత?' }, o: [{ en: '20', te: '20' }, { en: '25', te: '25' }, { en: '30', te: '30' }, { en: '35', te: '35' }], a: 2, e: { en: '0.15 × 200 = 30.', te: '0.15 × 200 = 30.' } },
    { id: 'ms-rea-01', cat: 'Reasoning', difficulty: 'medium', tracks: ['SSC', 'Banking', 'Railway'], source: 'Sammohana Logic Bank', q: { en: 'Find the next number: 2, 6, 12, 20, 30, __', te: 'తదుపరి సంఖ్యను కనుగొనండి: 2, 6, 12, 20, 30, __' }, o: [{ en: '36', te: '36' }, { en: '40', te: '40' }, { en: '42', te: '42' }, { en: '44', te: '44' }], a: 2, e: { en: 'n × (n+1): 6 × 7 = 42.', te: 'క్రమం n × (n+1): 6×7 = 42.' } },
    { id: 'ms-eng-01', cat: 'English', difficulty: 'easy', tracks: ['SSC', 'Banking'], source: 'Standard Learner Grammar', q: { en: 'Choose the correct synonym of “Abundant”.', te: '“Abundant” అనే పదానికి సరైన పర్యాయపదం ఏది?' }, o: [{ en: 'Scarce', te: 'Scarce' }, { en: 'Plentiful', te: 'Plentiful' }, { en: 'Tiny', te: 'Tiny' }, { en: 'Empty', te: 'Empty' }], a: 1, e: { en: 'Abundant means existing in large quantities; plentiful is a synonym.', te: 'Abundant అంటే సమృద్ధిగా ఉండటం; Plentiful దానికి పర్యాయపదం.' } },
    { id: 'ms-geo-02', cat: 'Geography', difficulty: 'medium', tracks: ['UPSC', 'SSC', 'State'], source: 'NCERT Geography', q: { en: 'Which Indian state has the longest coastline?', te: 'భారతదేశంలో అత్యంత పొడవైన సముద్రతీరం కలిగిన రాష్ట్రం ఏది?' }, o: [{ en: 'Tamil Nadu', te: 'తమిళనాడు' }, { en: 'Andhra Pradesh', te: 'ఆంధ్రప్రదేశ్' }, { en: 'Gujarat', te: 'గుజరాత్' }, { en: 'Maharashtra', te: 'మహారాష్ట్ర' }], a: 2, e: { en: 'Gujarat has the longest coastline among Indian states.', te: 'భారత రాష్ట్రాలలో గుజరాత్‌కు అత్యంత పొడవైన సముద్రతీరం ఉంది.' } },
    { id: 'ms-sci-02', cat: 'Science', difficulty: 'easy', tracks: ['SSC', 'Railway'], source: 'NCERT Science', q: { en: 'What is the SI unit of electric current?', te: 'విద్యుత్ ప్రవాహానికి SI ప్రమాణం ఏది?' }, o: [{ en: 'Volt', te: 'వోల్ట్' }, { en: 'Watt', te: 'వాట్' }, { en: 'Ampere', te: 'ఆంపియర్' }, { en: 'Ohm', te: 'ఓమ్' }], a: 2, e: { en: 'Electric current is measured in amperes (A).', te: 'విద్యుత్ ప్రవాహాన్ని ఆంపియర్ (A)లలో కొలుస్తారు.' } },
    { id: 'ms-pol-02', cat: 'Polity', difficulty: 'easy', tracks: ['UPSC', 'SSC', 'State'], source: 'Constitution of India', q: { en: 'Who is the constitutional head of the Union of India?', te: 'భారత సమాఖ్యకు రాజ్యాంగపరమైన అధిపతి ఎవరు?' }, o: [{ en: 'Prime Minister', te: 'ప్రధానమంత్రి' }, { en: 'President', te: 'రాష్ట్రపతి' }, { en: 'Chief Justice', te: 'ప్రధాన న్యాయమూర్తి' }, { en: 'Speaker', te: 'లోక్‌సభ స్పీకర్' }], a: 1, e: { en: 'The President is the constitutional head of the Union.', te: 'రాష్ట్రపతి భారత సమాఖ్యకు రాజ్యాంగపరమైన అధిపతి.' } },
    { id: 'ms-his-02', cat: 'History', difficulty: 'easy', tracks: ['UPSC', 'SSC', 'Railway', 'State'], source: 'NCERT History', q: { en: 'Who led the Dandi March in 1930?', te: '1930లో దండి యాత్రకు నాయకత్వం వహించింది ఎవరు?' }, o: [{ en: 'Jawaharlal Nehru', te: 'జవహర్‌లాల్ నెహ్రూ' }, { en: 'Sardar Patel', te: 'సర్దార్ పటేల్' }, { en: 'Mahatma Gandhi', te: 'మహాత్మా గాంధీ' }, { en: 'Subhas Chandra Bose', te: 'సుభాష్ చంద్రబోస్' }], a: 2, e: { en: 'Mahatma Gandhi led the Salt March from Sabarmati to Dandi.', te: 'మహాత్మా గాంధీ సబర్మతి నుంచి దండి వరకు ఉప్పు సత్యాగ్రహ యాత్రకు నాయకత్వం వహించారు.' } },
    { id: 'ms-mth-02', cat: 'Mathematics', difficulty: 'easy', tracks: ['SSC', 'Banking', 'Railway'], source: 'NCERT Mathematics', q: { en: 'A train travels 120 km in 2 hours. What is its average speed?', te: 'ఒక రైలు 2 గంటల్లో 120 కి.మీ ప్రయాణిస్తే సగటు వేగం ఎంత?' }, o: [{ en: '40 km/h', te: '40 కి.మీ/గం' }, { en: '50 km/h', te: '50 కి.మీ/గం' }, { en: '60 km/h', te: '60 కి.మీ/గం' }, { en: '80 km/h', te: '80 కి.మీ/గం' }], a: 2, e: { en: '120 ÷ 2 = 60 km/h.', te: 'సగటు వేగం = 120 ÷ 2 = 60 కి.మీ/గం.' } },
    { id: 'ms-geo-03', cat: 'Geography', difficulty: 'medium', tracks: ['UPSC', 'SSC'], source: 'NCERT Geography', q: { en: 'The Tropic of Cancer passes through how many Indian states?', te: 'కర్కాటక రేఖ భారతదేశంలోని ఎన్ని రాష్ట్రాల గుండా వెళ్తుంది?' }, o: [{ en: '6', te: '6' }, { en: '7', te: '7' }, { en: '8', te: '8' }, { en: '9', te: '9' }], a: 2, e: { en: 'It passes through eight Indian states.', te: 'కర్కాటక రేఖ ఎనిమిది భారత రాష్ట్రాల గుండా వెళ్తుంది.' } },
    { id: 'ms-geo-04', cat: 'Geography', difficulty: 'easy', tracks: ['State'], source: 'Telangana / India Geography', q: { en: 'Which river flows through Hyderabad?', te: 'హైదరాబాద్ నగరం గుండా ప్రవహించే నది ఏది?' }, o: [{ en: 'Musi', te: 'మూసీ' }, { en: 'Godavari', te: 'గోదావరి' }, { en: 'Krishna', te: 'కృష్ణా' }, { en: 'Pennar', te: 'పెన్నా' }], a: 0, e: { en: 'The Musi River flows through Hyderabad and joins the Krishna basin.', te: 'మూసీ నది హైదరాబాద్ గుండా ప్రవహించి కృష్ణా పరీవాహకంలో కలుస్తుంది.' } },
    { id: 'ms-sci-03', cat: 'Science', difficulty: 'easy', tracks: ['SSC', 'Railway'], source: 'NCERT Science', q: { en: 'Which part of the cell contains most of its genetic material?', te: 'కణంలోని జన్యు పదార్థంలో ఎక్కువ భాగం ఎక్కడ ఉంటుంది?' }, o: [{ en: 'Nucleus', te: 'కేంద్రకం' }, { en: 'Cell wall', te: 'కణ గోడ' }, { en: 'Ribosome', te: 'రైబోసోమ్' }, { en: 'Vacuole', te: 'రసధాని' }], a: 0, e: { en: 'Most DNA in eukaryotic cells is located in the nucleus.', te: 'యూకారియోటిక్ కణాలలో ఎక్కువ DNA కేంద్రకంలో ఉంటుంది.' } },
    { id: 'ms-rea-02', cat: 'Reasoning', difficulty: 'medium', tracks: ['UPSC', 'Banking'], source: 'Sammohana Logic Bank', q: { en: 'If all roses are flowers and some flowers fade quickly, which statement must be true?', te: 'అన్ని గులాబీలు పూలే; కొన్ని పూలు త్వరగా వాడిపోతాయి. తప్పనిసరిగా నిజమైనది ఏది?' }, o: [{ en: 'All roses fade quickly', te: 'అన్ని గులాబీలు త్వరగా వాడిపోతాయి' }, { en: 'Some roses fade quickly', te: 'కొన్ని గులాబీలు త్వరగా వాడిపోతాయి' }, { en: 'All roses are flowers', te: 'అన్ని గులాబీలు పూలే' }, { en: 'No flowers are roses', te: 'ఏ పూలూ గులాబీలు కావు' }], a: 2, e: { en: 'Only the premise-restating statement is guaranteed.', te: 'ఇచ్చిన వాక్యాల ప్రకారం అన్ని గులాబీలు పూలే అనేది మాత్రమే ఖచ్చితంగా నిజం.' } },
    { id: 'ms-eng-02', cat: 'English', difficulty: 'easy', tracks: ['SSC', 'Banking'], source: 'Standard Learner Grammar', q: { en: 'Choose the grammatically correct sentence.', te: 'వ్యాకరణపరంగా సరైన వాక్యాన్ని ఎంచుకోండి.' }, o: [{ en: 'She go to school.', te: 'She go to school.' }, { en: 'She goes to school.', te: 'She goes to school.' }, { en: 'She going school.', te: 'She going school.' }, { en: 'She gone to school.', te: 'She gone to school.' }], a: 1, e: { en: 'Third-person singular present uses “goes”.', te: 'Simple present tenseలో “she”తో “goes” ఉపయోగించాలి.' } },
    { id: 'ms-geo-05', cat: 'Geography', difficulty: 'easy', tracks: ['SSC', 'State'], source: 'NCERT Geography', q: { en: 'Which is the largest Indian state by area?', te: 'విస్తీర్ణం ప్రకారం భారతదేశంలో అతిపెద్ద రాష్ట్రం ఏది?' }, o: [{ en: 'Madhya Pradesh', te: 'మధ్యప్రదేశ్' }, { en: 'Rajasthan', te: 'రాజస్థాన్' }, { en: 'Maharashtra', te: 'మహారాష్ట్ర' }, { en: 'Uttar Pradesh', te: 'ఉత్తరప్రదేశ్' }], a: 1, e: { en: 'Rajasthan is the largest Indian state by area.', te: 'విస్తీర్ణం ప్రకారం రాజస్థాన్ అతిపెద్ద భారత రాష్ట్రం.' } },
    { id: 'ms-pol-03', cat: 'Polity', difficulty: 'easy', tracks: ['UPSC', 'SSC', 'State'], source: 'Constitution of India', q: { en: 'Which house of Parliament is known as the Council of States?', te: 'పార్లమెంటులో రాష్ట్రాల మండలి అని పిలువబడేది ఏది?' }, o: [{ en: 'Lok Sabha', te: 'లోక్‌సభ' }, { en: 'Rajya Sabha', te: 'రాజ్యసభ' }, { en: 'Vidhan Sabha', te: 'శాసనసభ' }, { en: 'Gram Sabha', te: 'గ్రామసభ' }], a: 1, e: { en: 'Rajya Sabha is the Council of States.', te: 'రాజ్యసభను రాష్ట్రాల మండలి అంటారు.' } },
    { id: 'ms-sci-04', cat: 'Science', difficulty: 'easy', tracks: ['SSC', 'Railway'], source: 'NCERT Science', q: { en: 'Which vitamin is synthesised in the skin with sunlight exposure?', te: 'సూర్యకాంతి ప్రభావంతో చర్మంలో తయారయ్యే విటమిన్ ఏది?' }, o: [{ en: 'Vitamin A', te: 'విటమిన్ A' }, { en: 'Vitamin B12', te: 'విటమిన్ B12' }, { en: 'Vitamin C', te: 'విటమిన్ C' }, { en: 'Vitamin D', te: 'విటమిన్ D' }], a: 3, e: { en: 'Sunlight enables the skin to synthesise vitamin D.', te: 'సూర్యకాంతి చర్మంలో విటమిన్ D తయారవడానికి సహాయపడుతుంది.' } },
    { id: 'ms-mth-03', cat: 'Mathematics', difficulty: 'easy', tracks: ['SSC', 'Banking', 'Railway'], source: 'NCERT Mathematics', q: { en: 'What is the least common multiple of 6 and 8?', te: '6 మరియు 8ల క.సా.గు ఎంత?' }, o: [{ en: '12', te: '12' }, { en: '18', te: '18' }, { en: '24', te: '24' }, { en: '48', te: '48' }], a: 2, e: { en: '24 is the smallest number divisible by both 6 and 8.', te: '6 మరియు 8 రెండింటితో భాగించబడే అతి చిన్న సంఖ్య 24.' } }
  ];

  const MODES = [
    { id: 'speed', icon: '⏱', key: 'speed', count: 8 },
    { id: 'brain', icon: '🧠', key: 'brain', count: 5 },
    { id: 'map', icon: '🗺', key: 'map', count: 5 },
    { id: 'seq', icon: '↕', key: 'seq', count: 1 },
    { id: 'boss', icon: '👾', key: 'boss', count: 10 }
  ];

  const SEQUENCE = [
    { id: 1, en: 'The Indian National Congress is founded', te: 'భారత జాతీయ కాంగ్రెస్ స్థాపన' },
    { id: 2, en: 'The Jallianwala Bagh massacre', te: 'జలియన్‌వాలా బాగ్ ఘటన' },
    { id: 3, en: 'The Dandi March', te: 'దండి యాత్ర' },
    { id: 4, en: 'India becomes independent', te: 'భారతదేశానికి స్వాతంత్ర్యం' }
  ];

  let lang = localStorage.getItem('sammohana_mindsprint_lang') || localStorage.getItem('aq_lang') || 'en';
  let store = load();
  let mode = null, questions = [], index = 0, score = 0, streak = 0;
  let answered = false, lastChoice = null, timer = null, timeLeft = 45, seqOrder = [], playing = false;

  function load() {
    try {
      const x = Object.assign({ best: 0, plays: 0 }, JSON.parse(localStorage.getItem(STORE) || '{}'));
      x.best = Number(x.best) || 0;
      x.plays = Number(x.plays) || 0;
      return x;
    } catch (_) { return { best: 0, plays: 0 }; }
  }
  function save() { localStorage.setItem(STORE, JSON.stringify(store)); updateHub(); }
  function tx(k) { return TEXT[lang][k] || k; }
  function v(o) { return o[lang] || o.en; }
  function updateHub() {
    const a = $('mind-best-label'), b = $('mind-best-bar');
    if (a) a.textContent = store.best + ' points';
    if (b) b.style.width = Math.min(100, store.best / 100 * 100) + '%';
  }
  function shuffle(a) { return [...a].sort(() => Math.random() - 0.5); }

  function pickQuestionsForMode(mId, count) {
    if (mId === 'map') return shuffle(BANK.filter((q) => q.cat === 'Geography')).slice(0, count);
    if (mId === 'brain') {
      const easy = shuffle(BANK.filter((q) => q.difficulty === 'easy'));
      const med = shuffle(BANK.filter((q) => q.difficulty === 'medium'));
      return [...easy.slice(0, 3), ...med.slice(0, 2)].slice(0, count);
    }
    return shuffle(BANK).slice(0, count);
  }

  function renderModes() {
    $('mind-lang-en').classList.toggle('active', lang === 'en');
    $('mind-lang-te').classList.toggle('active', lang === 'te');
    $('mind-mode-grid').innerHTML = MODES.map((m) => `<button class="mind-mode-card ${mode === m.id ? 'active' : ''}" data-mode="${m.id}"><span class="mode-icon">${m.icon}</span><b>${tx(m.key)}</b><small>${tx(m.key + 'D')}</small></button>`).join('');
    document.querySelectorAll('[data-mode]').forEach((b) => {
      b.onclick = () => { mode = b.dataset.mode; renderModes(); showStart(); };
    });
  }

  function showStart() {
    clearTimer();
    const m = MODES.find((x) => x.id === mode);
    $('mind-play-area').innerHTML = `<section class="mind-panel"><div class="mind-meta"><span>${tx(mode)}</span><span>${m.count} ${lang === 'en' ? 'rounds' : 'రౌండ్లు'}</span></div><h2>${tx(m.key)}</h2><p>${tx(m.key + 'D')}</p><button class="mind-action" id="mind-start">${tx('start')} →</button></section>`;
    $('mind-start').onclick = startGame;
  }

  function startGame() {
    clearTimer();
    playing = true; score = 0; streak = 0; index = 0; answered = false; lastChoice = null; seqOrder = []; timeLeft = 45;
    const m = MODES.find((x) => x.id === mode);
    questions = pickQuestionsForMode(mode, m.count);
    if (mode === 'seq') { renderSequence(); return; }
    renderQuestion();
    if (mode === 'speed') {
      timer = setInterval(() => {
        timeLeft--;
        const el = $('mind-time');
        if (el) el.textContent = timeLeft + 's';
        if (timeLeft <= 0) finish();
      }, 1000);
    }
  }

  function renderQuestion() {
    if (index >= questions.length) { finish(); return; }
    const q = questions[index];
    const area = $('mind-play-area');
    area.innerHTML = `<section class="mind-panel"><div class="mind-meta"><span>${tx('question')} ${index + 1} / ${questions.length} · ${q.cat} · ${q.difficulty}</span><span>${tx('score')}: ${score}</span>${mode === 'speed' ? `<span class="mind-timer" id="mind-time">${timeLeft}s</span>` : ''}</div>${mode === 'map' ? `<div class="map-board"><svg viewBox="0 0 360 230" role="img" aria-label="Stylised outline of India"><defs><linearGradient id="indiaGlow" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#67e8f9"/><stop offset="1" stop-color="#a78bfa"/></linearGradient></defs><path d="M118 18 L157 29 176 18 204 38 230 42 244 66 270 75 263 98 286 117 263 137 250 160 229 170 217 198 195 218 179 196 164 172 149 153 130 139 112 119 94 105 101 83 86 66 102 48Z" fill="rgba(103,232,249,.12)" stroke="url(#indiaGlow)" stroke-width="3" stroke-linejoin="round"/></svg><span>INDIA · GEOGRAPHY CHALLENGE</span></div>` : ''}<div class="question">${v(q.q)}</div><div class="mind-options">${q.o.map((o, i) => `<button class="mind-option ${answered && i === q.a ? 'correct' : ''} ${answered && i === lastChoice && lastChoice !== q.a ? 'wrong' : ''}" data-answer="${i}" ${answered ? 'disabled' : ''}>${v(o)}</button>`).join('')}</div><div class="challenge-feedback" id="mind-feedback">${answered ? ((lastChoice === q.a ? tx('correct') : tx('wrong')) + ' ' + v(q.e) + ' · ' + tx('source') + ': ' + q.source) : (mode === 'map' ? tx('mapHint') : '')}</div><div class="mind-controls"><span class="muted">${mode === 'speed' ? '⚡ Speed bonus active' : (streak > 1 ? `🔥 Streak x${streak}` : '')}</span><button class="mind-action" id="mind-next" style="display:${answered ? 'inline-block' : 'none'}">${index === questions.length - 1 ? tx('finish') : tx('next')} →</button></div></section>`;
    if (!answered) area.querySelectorAll('[data-answer]').forEach((b) => { b.onclick = () => answer(+b.dataset.answer, q); });
    $('mind-next').onclick = () => { index++; answered = false; lastChoice = null; renderQuestion(); };
  }

  function answer(choice, q) {
    if (answered) return;
    answered = true; lastChoice = choice;
    const correct = choice === q.a;
    document.querySelectorAll('.mind-option').forEach((b, i) => {
      b.disabled = true;
      if (i === q.a) b.classList.add('correct');
      if (i === choice && !correct) b.classList.add('wrong');
    });
    if (correct) {
      streak += 1;
      const bonus = mode === 'brain' ? Math.min(20, streak * 5) : (mode === 'boss' ? 10 : 0);
      score += (mode === 'speed' ? 15 : 20) + bonus;
      if (window.APP_STATE) { window.APP_STATE.xp += 5; window.APP_STATE.coins += 2; window.saveAppState(); window.refreshDashboard(); }
      if (window.playSfx) window.playSfx('ok');
    } else {
      streak = 0;
      if (window.playSfx) window.playSfx('bad');
    }
    $('mind-feedback').textContent = (correct ? tx('correct') + ' ' : '✕ ' + tx('wrong') + ' ') + v(q.e) + ' · ' + tx('source') + ': ' + q.source;
    $('mind-next').style.display = 'inline-block';
    if (mode === 'speed' && index === questions.length - 1) $('mind-next').textContent = tx('finish');
  }

  function renderSequence() {
    const shuffled = shuffle(SEQUENCE);
    $('mind-play-area').innerHTML = `<section class="mind-panel"><div class="mind-meta"><span>${tx('seq')}</span><span>${tx('score')}: ${seqOrder.length * 25}</span></div><h2>${tx('sequence')}</h2><div class="mind-options">${shuffled.map((x) => {
      const done = seqOrder.includes(x.id);
      return `<button class="mind-option ${done ? 'correct' : ''}" data-seq="${x.id}" ${done ? 'disabled' : ''}>${done ? (seqOrder.indexOf(x.id) + 1) + '. ' : ''}${v(x)}</button>`;
    }).join('')}</div><div class="challenge-feedback" id="mind-feedback">${seqOrder.length ? seqOrder.length + ' / 4' : ''}</div></section>`;
    document.querySelectorAll('[data-seq]').forEach((b) => {
      b.onclick = () => {
        if (b.disabled) return;
        const id = +b.dataset.seq;
        if (id === seqOrder.length + 1) {
          seqOrder.push(id); b.disabled = true; b.classList.add('correct');
          b.textContent = seqOrder.length + '. ' + v(SEQUENCE.find((x) => x.id === id));
          if (seqOrder.length === 4) { score = 100; $('mind-feedback').textContent = tx('sequenceWin'); setTimeout(finish, 650); }
        } else {
          $('mind-feedback').textContent = tx('sequenceWrong'); b.classList.add('wrong');
          setTimeout(() => b.classList.remove('wrong'), 350);
        }
      };
    });
  }

  function finish() {
    clearTimer(); playing = false;
    store.plays++; store.best = Math.max(store.best, score); save();
    const xpGain = Math.round(score / 5);
    const coinGain = Math.round(score / 20);
    if (window.APP_STATE) { window.APP_STATE.xp += xpGain; window.APP_STATE.coins += coinGain; window.saveAppState(); window.refreshDashboard(); }
    if (typeof window.recordSammohanaActivity === 'function') {
      window.recordSammohanaActivity({ game: 'mindSprint', id: mode || 'arcade', xp: xpGain, coins: coinGain, score });
    }
    const area = $('mind-play-area');
    area.innerHTML = `<section class="mind-panel"><div class="mind-meta"><span>${tx('finish')}</span><span>✦ ${tx('results')}</span></div><h2>${tx('finish')}!</h2><div class="mind-result"><div>${tx('score')}</div><strong>${score}</strong> ${tx('points')}<p>${tx('best')}: ${store.best} ${tx('points')}</p><p>${tx('xp')}: +${xpGain}</p></div><div class="mind-controls"><button class="mind-action secondary" id="mind-modes">${tx('back')}</button><button class="mind-action" id="mind-again">${tx('restart')} ↗</button></div></section>`;
    $('mind-modes').onclick = () => { mode = null; renderModes(); area.innerHTML = ''; };
    $('mind-again').onclick = startGame;
    if (window.launchConfetti && score >= 60) window.launchConfetti();
  }

  function clearTimer() { if (timer) { clearInterval(timer); timer = null; } }
  function setLang(x) {
    lang = x;
    localStorage.setItem('sammohana_mindsprint_lang', lang);
    renderModes();
    if (mode) { if (playing) { if (mode === 'seq') renderSequence(); else renderQuestion(); } else showStart(); }
  }

  document.addEventListener('DOMContentLoaded', () => {
    $('mind-lang-en').onclick = () => setLang('en');
    $('mind-lang-te').onclick = () => setLang('te');
    $('btn-play-mind').onclick = () => {
      if (typeof window.samShowView === 'function') window.samShowView('view-mind');
      else {
        document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
        $('view-mind').classList.add('active');
      }
      mode = null; renderModes(); $('mind-play-area').innerHTML = '';
    };
    document.querySelectorAll('[data-sam-home]').forEach((b) => {
      b.onclick = () => {
        clearTimer();
        if (typeof window.samShowView === 'function') window.samShowView('view-dashboard');
        else {
          document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
          $('view-dashboard').classList.add('active');
        }
        if (window.refreshDashboard) window.refreshDashboard();
      };
    });
    renderModes(); updateHub();
  });
  window.addEventListener('beforeunload', clearTimer);
})();
