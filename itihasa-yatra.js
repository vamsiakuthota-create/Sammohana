(function(){
'use strict';
const $=id=>document.getElementById(id);
const KEY='sammohana_itihasa_v1';
const copy={
 en:{ram:'Ramayana',maha:'Mahabharata',ramDesc:'Follow Rama, Sita and Hanuman through forests, kingdoms and the journey to Lanka.',mahaDesc:'Explore the world of the Pandavas, Krishna and the great Kurukshetra story.',missions:'YOUR JOURNEY',choose:'Choose an epic to begin',completed:'completed',start:'Start mission',replay:'Replay mission',back:'All missions',next:'Next mission',done:'Mission complete',xp:'XP earned',source:'Story note: based on widely known epic episodes. Details can differ across regional and textual traditions.',timeline:'Put the moments in order',match:'Match the heroes and their associations',discover:'Explore the scene and find all hidden clues',correct:'Well done! The clue is correct.',wrong:'Not quite. Look carefully and try again.',found:'Clues found',complete:'All clues discovered!',tip:'Tap the glowing objects to investigate.'},
 te:{ram:'రామాయణం',maha:'మహాభారతం',ramDesc:'రాముడు, సీత, హనుమంతుల వనవాసం మరియు లంకా ప్రయాణంలోని ఘట్టాలను అన్వేషించండి.',mahaDesc:'పాండవులు, శ్రీకృష్ణుడు మరియు మహాభారతంలోని ముఖ్య ఘట్టాలను తెలుసుకోండి.',missions:'మీ యాత్ర',choose:'ప్రారంభించడానికి ఒక ఇతిహాసాన్ని ఎంచుకోండి',completed:'పూర్తి',start:'మిషన్ ప్రారంభించండి',replay:'మళ్లీ ఆడండి',back:'అన్ని మిషన్లు',next:'తదుపరి మిషన్',done:'మిషన్ పూర్తయింది',xp:'XP పొందారు',source:'కథా గమనిక: విస్తృతంగా తెలిసిన ఇతిహాస ఘట్టాల ఆధారంగా రూపొందించబడింది. ప్రాంతీయ, గ్రంథ సంప్రదాయాల ప్రకారం వివరాలు మారవచ్చు.',timeline:'ఘట్టాలను సరైన క్రమంలో అమర్చండి',match:'పాత్రలను వాటి అనుబంధాలతో జతపరచండి',discover:'దృశ్యాన్ని అన్వేషించి దాచిన ఆధారాలను కనుగొనండి',correct:'బాగుంది! సరైన ఆధారం.',wrong:'ఇంకోసారి జాగ్రత్తగా ప్రయత్నించండి.',found:'కనుగొన్న ఆధారాలు',complete:'అన్ని ఆధారాలు కనుగొన్నారు!',tip:'మెరుస్తున్న వస్తువులను తాకి పరిశీలించండి.'}
};
const EPICS=[
 {id:'ram',glyph:'🏹',title:'Ramayana',desc:'A journey of courage, devotion and dharma.',missions:[
  {id:'ram-order',type:'timeline',icon:'⌛',title:{en:'The Forest Trail',te:'అరణ్య మార్గం'},desc:{en:'Arrange four familiar episodes from the journey.',te:'యాత్రలోని నాలుగు ప్రసిద్ధ ఘట్టాలను క్రమంలో అమర్చండి.'},events:[
   {id:1,en:'Rama and Sita’s wedding at Mithila',te:'మిథిలలో రామసీతల వివాహం'},
   {id:2,en:'Rama, Sita and Lakshmana begin their forest exile',te:'రాముడు, సీత, లక్ష్మణుడు వనవాసానికి బయలుదేరడం'},
   {id:3,en:'Sita is taken to Lanka by Ravana',te:'రావణుడు సీతను లంకకు తీసుకెళ్లడం'},
   {id:4,en:'Hanuman finds Sita in Ashoka Vatika',te:'అశోకవనంలో హనుమంతుడు సీతను కనుగొనడం'}
  ]},
  {id:'ram-match',type:'match',icon:'🪷',title:{en:'Symbols of the Epic',te:'ఇతిహాసంలోని చిహ్నాలు'},desc:{en:'Connect each character with a well-known association.',te:'ప్రతి పాత్రను దానికి ప్రసిద్ధమైన అనుబంధంతో జతపరచండి.'},pairs:[
   {a:{en:'Rama',te:'రాముడు'},b:{en:'Kodanda bow',te:'కోదండం'}},
   {a:{en:'Hanuman',te:'హనుమంతుడు'},b:{en:'Sanjeevani episode',te:'సంజీవని ఘట్టం'}},
   {a:{en:'Sita',te:'సీత'},b:{en:'Ashoka Vatika',te:'అశోకవనం'}},
   {a:{en:'Lakshmana',te:'లక్ష్మణుడు'},b:{en:'Rama’s devoted brother',te:'రాముని అనుజుడు'}}
  ]},
  {id:'ram-find',type:'discover',icon:'🔍',title:{en:'The Ashoka Vatika Clues',te:'అశోకవనంలోని ఆధారాలు'},desc:{en:'Search the garden for three story clues.',te:'తోటలో మూడు కథా ఆధారాలను వెతకండి.'},clues:[
   {id:'ring',en:'Rama’s ring',te:'రాముని ఉంగరం',hint:{en:'A small token carried by Hanuman.',te:'హనుమంతుడు తీసుకువచ్చిన చిన్న గుర్తు.'}},
   {id:'tree',en:'The Ashoka tree',te:'అశోక వృక్షం',hint:{en:'A place associated with Sita in Lanka.',te:'లంకలో సీతతో అనుబంధం ఉన్న ప్రదేశం.'}},
   {id:'message',en:'A message of hope',te:'ఆశను నింపిన సందేశం',hint:{en:'Hanuman reassures Sita that Rama is searching for her.',te:'రాముడు తన కోసం వెతుకుతున్నాడని హనుమంతుడు సీతకు ధైర్యం చెబుతాడు.'}}
  ]}
 ]},
 {id:'maha',glyph:'🛕',title:'Mahabharata',desc:'A world of choices, courage, duty and wisdom.',missions:[
  {id:'maha-order',type:'timeline',icon:'📜',title:{en:'The Road to Kurukshetra',te:'కురుక్షేత్రానికి దారి'},desc:{en:'Arrange selected events in a commonly told sequence.',te:'సాధారణంగా చెప్పబడే ఘట్టాలను క్రమంలో అమర్చండి.'},events:[
   {id:1,en:'Draupadi’s swayamvara',te:'ద్రౌపది స్వయంవరం'},
   {id:2,en:'The game of dice at Hastinapura',te:'హస్తినాపురంలో జూదక్రీడ'},
   {id:3,en:'The Pandavas’ period of exile',te:'పాండవుల అరణ్యవాసం'},
   {id:4,en:'Krishna’s counsel to Arjuna on the battlefield',te:'యుద్ధభూమిలో అర్జునునికి శ్రీకృష్ణుని ఉపదేశం'}
  ]},
  {id:'maha-match',type:'match',icon:'⚔️',title:{en:'Heroes & Their Marks',te:'వీరులు మరియు వారి గుర్తులు'},desc:{en:'Match each figure to a familiar association.',te:'ప్రతి పాత్రను దాని ప్రసిద్ధ అనుబంధంతో జతపరచండి.'},pairs:[
   {a:{en:'Arjuna',te:'అర్జునుడు'},b:{en:'Gandiva bow',te:'గాండీవం'}},
   {a:{en:'Bhima',te:'భీముడు'},b:{en:'Great strength',te:'అపార బలం'}},
   {a:{en:'Krishna',te:'శ్రీకృష్ణుడు'},b:{en:'Bhagavad Gita discourse',te:'భగవద్గీత ఉపదేశం'}},
   {a:{en:'Draupadi',te:'ద్రౌపది'},b:{en:'Panchali',te:'పాంచాలి'}}
  ]},
  {id:'maha-find',type:'discover',icon:'🧭',title:{en:'The Chariot of Wisdom',te:'జ్ఞాన రథం'},desc:{en:'Find three objects connected with the battlefield dialogue.',te:'యుద్ధభూమి ఉపదేశంతో సంబంధం ఉన్న మూడు వస్తువులను కనుగొనండి.'},clues:[
   {id:'conch',en:'A conch shell',te:'శంఖం',hint:{en:'A ceremonial sound that signals the beginning.',te:'ప్రారంభాన్ని సూచించే పవిత్ర ధ్వని.'}},
   {id:'reins',en:'The chariot reins',te:'రథ పగ్గాలు',hint:{en:'Krishna guides the chariot.',te:'శ్రీకృష్ణుడు రథాన్ని నడిపిస్తాడు.'}},
   {id:'bow',en:'The Gandiva bow',te:'గాండీవ ధనుస్సు',hint:{en:'Arjuna’s famed bow.',te:'అర్జునుని ప్రసిద్ధ ధనుస్సు.'}}
  ]}
 ]}
];
let lang=localStorage.getItem('sammohana_itihasa_lang')||localStorage.getItem('aq_lang')||'en';
let state=load();
let currentEpic='ram',activeMission=null,attemptState={};
function load(){try{const x=Object.assign({completed:[],best:0},JSON.parse(localStorage.getItem(KEY)||'{}'));x.completed=Array.isArray(x.completed)?x.completed:[];x.best=Number(x.best)||0;return x;}catch(e){return {completed:[],best:0};}}
function save(){localStorage.setItem(KEY,JSON.stringify(state));updateHub();}
function t(k){return copy[lang][k]||k;}
function val(o){return o[lang]||o.en;}
function safe(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function award(){const id=activeMission.id;if(!state.completed.includes(id)){state.completed.push(id);state.best+=100;if(window.APP_STATE){window.APP_STATE.xp+=40;window.APP_STATE.coins+=15;window.saveAppState();window.refreshDashboard();}}save();}
function updateHub(){const el=$('itihasa-progress-label'),bar=$('itihasa-progress-bar');if(el)el.textContent=`${state.completed.length} / 6 missions`;if(bar)bar.style.width=`${state.completed.length/6*100}%`;}
function render(){
 $('it-lang-en').classList.toggle('active',lang==='en');$('it-lang-te').classList.toggle('active',lang==='te');
 $('itihasa-epic-select').innerHTML=EPICS.map(e=>`<button class="epic-card ${currentEpic===e.id?'selected':''}" data-epic="${e.id}"><span class="epic-number">THE GREAT EPICS</span><span class="epic-glyph">${e.glyph}</span><h3>${val({en:e.title,te:e.id==='ram'?'రామాయణం':'మహాభారతం'})}</h3><p>${val({en:e.desc,te:e.id==='ram'?'ధర్మం, భక్తి, ధైర్యం నిండిన యాత్ర.':'ధర్మం, కర్తవ్యం, జ్ఞానం నిండిన ఇతిహాసం.'})}</p></button>`).join('');
 document.querySelectorAll('[data-epic]').forEach(b=>b.onclick=()=>{currentEpic=b.dataset.epic;activeMission=null;render();});
 renderMissions();updateHub();
}
function renderMissions(){
 const epic=EPICS.find(e=>e.id===currentEpic),area=$('itihasa-mission-area');
 if(activeMission){renderMission(area,epic,activeMission);return;}
 area.innerHTML=`<div class="mission-head"><div><span class="sam-kicker">${t('missions')}</span><h2>${t('choose')}</h2><p>${epic.title} · 3 interactive trials</p></div><span class="mission-progress">${state.completed.filter(id=>id.startsWith(currentEpic)).length} / 3 ${t('completed')}</span></div><div class="mission-grid">${epic.missions.map((m,i)=>{const done=state.completed.includes(m.id);return `<article class="mission-card ${done?'done':''}"><div class="mission-icon">${m.icon}</div><h3>${val(m.title)}</h3><p>${val(m.desc)}</p><button data-mission="${m.id}">${done?'✓ '+t('replay'):t('start')} ↗</button></article>`}).join('')}</div><p class="story-note">${t('source')}</p>`;
 area.querySelectorAll('[data-mission]').forEach(b=>b.onclick=()=>{activeMission=epic.missions.find(m=>m.id===b.dataset.mission);attemptState={};renderMissions();});
}
function renderMission(area,epic,m){
 area.dataset.finished='';
 let html=`<section class="challenge-panel"><div class="challenge-top"><span class="sam-kicker">${epic.title.toUpperCase()} · ${m.icon} ${val(m.title)}</span><button class="back-challenge" id="it-back">← ${t('back')}</button></div><h2>${m.type==='timeline'?t('timeline'):m.type==='match'?t('match'):t('discover')}</h2><p class="challenge-desc">${val(m.desc)}</p>`;
 if(m.type==='timeline')html+=timelineHTML(m);
 if(m.type==='match')html+=matchHTML(m);
 if(m.type==='discover')html+=discoverHTML(m);
 html+='</section>';area.innerHTML=html;
 $('it-back').onclick=()=>{activeMission=null;renderMissions();};
 if(m.type==='timeline')bindTimeline(m,area);
 if(m.type==='match')bindMatch(m,area);
 if(m.type==='discover')bindDiscover(m,area);
}
function timelineHTML(m){const items=[...m.events].sort(()=>Math.random()-.5);attemptState.order=attemptState.order||[];return `<div class="challenge-options timeline-options">${items.map(ev=>{const done=attemptState.order.includes(ev.id);return `<button class="challenge-option ${done?'correct':''}" data-event="${ev.id}" ${done?'disabled':''}>${done?(attemptState.order.indexOf(ev.id)+1)+'. ':''}${val(ev)}</button>`}).join('')}</div><div class="challenge-feedback" id="it-feedback">${attemptState.order.length?`${attemptState.order.length} / ${m.events.length}`:t('tip')}</div>`;}
function bindTimeline(m,area){attemptState.order=attemptState.order||[];area.querySelectorAll('[data-event]').forEach(b=>b.onclick=()=>{if(b.disabled)return;const id=+b.dataset.event,expected=attemptState.order.length+1;if(id===expected){attemptState.order.push(id);b.disabled=true;b.classList.add('correct');b.textContent=expected+'. '+val(m.events.find(x=>x.id===id));if(attemptState.order.length===m.events.length)finishMission(area);else $('it-feedback').textContent=t('correct');}else{$('it-feedback').textContent=t('wrong');b.classList.add('wrong');setTimeout(()=>b.classList.remove('wrong'),400);}});}
function matchHTML(m){const right=[...m.pairs].sort(()=>Math.random()-.5);attemptState.matched=attemptState.matched||[];return `<div class="challenge-options">${m.pairs.map((p,i)=>{const done=attemptState.matched.includes(i),selected=attemptState.selected===i;return `<button class="challenge-option ${done?'correct':''} ${selected?'selected':''}" data-left="${i}" ${done?'disabled':''}>${val(p.a)}</button>`}).join('')}</div><div class="challenge-options">${right.map(p=>{const i=m.pairs.indexOf(p),done=attemptState.matched.includes(i);return `<button class="challenge-option ${done?'correct':''}" data-right="${i}" ${done?'disabled':''}>${val(p.b)}</button>`}).join('')}</div><div class="challenge-feedback" id="it-feedback">${attemptState.matched.length} / ${m.pairs.length} matched</div>`;}
function bindMatch(m,area){attemptState.matched=attemptState.matched||[];let selected=attemptState.selected??null;area.querySelectorAll('[data-left]').forEach(b=>b.onclick=()=>{if(attemptState.matched.includes(+b.dataset.left))return;selected=+b.dataset.left;attemptState.selected=selected;area.querySelectorAll('[data-left]').forEach(x=>x.classList.toggle('selected',x===b));});area.querySelectorAll('[data-right]').forEach(b=>b.onclick=()=>{if(selected===null)return;const r=+b.dataset.right;if(r===selected){attemptState.matched.push(r);attemptState.selected=null;area.querySelector(`[data-left="${r}"]`).disabled=true;area.querySelector(`[data-left="${r}"]`).classList.add('correct');b.disabled=true;b.classList.add('correct');selected=null;if(attemptState.matched.length===m.pairs.length)finishMission(area);else $('it-feedback').textContent=t('correct');}else{$('it-feedback').textContent=t('wrong');b.classList.add('wrong');setTimeout(()=>b.classList.remove('wrong'),400);}});}
function discoverHTML(m){const labels=lang==='en'?['Ancient tree','Hidden token','Scroll']:['పురాతన వృక్షం','దాచిన గుర్తు','పత్రం'];attemptState.found=attemptState.found||[];return `<div class="scene-hunt"><div class="scene-backdrop"><span class="scene-sun"></span><span class="scene-tree tree-a"></span><span class="scene-tree tree-b"></span><span class="scene-pillar"></span><button class="hotspot hs-a ${attemptState.found.includes(0)?'found':''}" data-clue="0" aria-label="${labels[0]}">✦</button><button class="hotspot hs-b ${attemptState.found.includes(1)?'found':''}" data-clue="1" aria-label="${labels[1]}">✦</button><button class="hotspot hs-c ${attemptState.found.includes(2)?'found':''}" data-clue="2" aria-label="${labels[2]}">✦</button><div class="scene-caption">${t('tip')}</div></div></div><div class="challenge-feedback" id="it-feedback">${t('found')}: ${attemptState.found.length} / 3</div><div class="clue-list" id="it-clue-list">${m.clues.map((c,i)=>`<span class="clue-chip ${attemptState.found.includes(i)?'found':''}" id="clue-${i}">${attemptState.found.includes(i)?'✓':'◇'} ${val(c)}</span>`).join('')}</div>`;}
function bindDiscover(m,area){attemptState.found=attemptState.found||[];area.querySelectorAll('[data-clue]').forEach(b=>b.onclick=()=>{const i=+b.dataset.clue;if(attemptState.found.includes(i))return;attemptState.found.push(i);b.classList.add('found');$('clue-'+i).classList.add('found');$('it-feedback').textContent=`${t('found')}: ${attemptState.found.length} / 3 — ${val(m.clues[i].hint)}`;if(attemptState.found.length===m.clues.length)finishMission(area);});}
function finishMission(area){if(area.dataset.finished==='yes')return;area.dataset.finished='yes';award();const old=area.querySelector('.challenge-feedback');if(old)old.innerHTML=`<b>✦ ${t('done')}</b><br>${t('xp')}: +40`;const btn=document.createElement('button');btn.className='challenge-next';btn.textContent=t('next')+' →';btn.onclick=()=>{activeMission=null;renderMissions();};area.querySelector('.challenge-panel').appendChild(btn);if(window.launchConfetti)window.launchConfetti();}
function bindLang(){ $('it-lang-en').onclick=()=>setLang('en');$('it-lang-te').onclick=()=>setLang('te');}
function setLang(v){lang=v;localStorage.setItem('sammohana_itihasa_lang',lang);render();}
document.addEventListener('DOMContentLoaded',()=>{bindLang();document.querySelectorAll('[data-sam-home]').forEach(b=>b.onclick=()=>{document.querySelectorAll('.view').forEach(v=>v.classList.remove('active'));$('view-dashboard').classList.add('active');if(window.refreshDashboard)window.refreshDashboard();});$('btn-play-itihasa').onclick=()=>{document.querySelectorAll('.view').forEach(v=>v.classList.remove('active'));$('view-itihasa').classList.add('active');render();};render();});
})();