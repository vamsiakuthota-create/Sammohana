(function () {
  'use strict';

  const CHAPTERS = {
    ram: [
      { id: 'mithila', order: 1, title: { en: 'Mithila', te: 'మిథిల' }, art: 'assets/art/it-mithila.webp', fallback: 'itihasa-yatra-hero.svg' },
      { id: 'ayodhya', order: 2, title: { en: 'Ayodhya', te: 'అయోధ్య' }, art: 'assets/art/it-ayodhya.webp', fallback: 'itihasa-yatra-hero.svg' },
      { id: 'dandakaranya', order: 3, title: { en: 'Dandakaranya', te: 'దండకారణ్యం' }, art: 'assets/art/it-dandakaranya.webp', fallback: 'itihasa-yatra-hero.svg' },
      { id: 'panchavati', order: 4, title: { en: 'Panchavati', te: 'పంచవటి' }, art: 'assets/art/it-panchavati.webp', fallback: 'itihasa-yatra-hero.svg' },
      { id: 'kishkindha', order: 5, title: { en: 'Kishkindha', te: 'కిష్కింధ' }, art: 'assets/art/it-kishkindha.webp', fallback: 'itihasa-yatra-hero.svg' },
      { id: 'ashoka-vatika', order: 6, title: { en: 'Ashoka Vatika', te: 'అశోకవనం' }, art: 'assets/art/it-ashoka.webp', fallback: 'itihasa-yatra-hero.svg' },
      { id: 'lanka', order: 7, title: { en: 'Lanka', te: 'లంక' }, art: 'assets/art/it-lanka.webp', fallback: 'itihasa-yatra-hero.svg' }
    ],
    maha: [
      { id: 'hastinapura', order: 1, title: { en: 'Hastinapura', te: 'హస్తినాపురం' }, art: 'assets/art/it-hastinapura.webp', fallback: 'itihasa-yatra-hero.svg' },
      { id: 'indraprastha', order: 2, title: { en: 'Indraprastha', te: 'ఇంద్రప్రస్థం' }, art: 'assets/art/it-indraprastha.webp', fallback: 'itihasa-yatra-hero.svg' },
      { id: 'dyuta-sabha', order: 3, title: { en: 'Royal Sabha', te: 'రాజసభ' }, art: 'assets/art/it-sabha.webp', fallback: 'itihasa-yatra-hero.svg' },
      { id: 'vanaparva', order: 4, title: { en: 'Forest Exile', te: 'వనపర్వం' }, art: 'assets/art/it-vanaparva.webp', fallback: 'itihasa-yatra-hero.svg' },
      { id: 'virata', order: 5, title: { en: 'Matsya & Diplomacy', te: 'మత్స్య & సంధి' }, art: 'assets/art/it-virata.webp', fallback: 'itihasa-yatra-hero.svg' },
      { id: 'kurukshetra', order: 6, title: { en: 'Kurukshetra', te: 'కురుక్షేత్రం' }, art: 'assets/art/it-kurukshetra.webp', fallback: 'itihasa-yatra-hero.svg' }
    ]
  };

  const EPICS = [
    {
      id: 'ram',
      targetCount: 25,
      glyph: '🏹',
      title: { en: 'Ramayana', te: 'రామాయణం' },
      desc: {
        en: 'Follow Rama, Sita and Hanuman through Mithila, forests, kingdoms and Lanka.',
        te: 'మిథిల, అరణ్యాలు, రాజ్యాలు మరియు లంక వరకు రామసీతహనుమంతుల యాత్ర.'
      },
      missions: [
        {
          contentId: 'iy-ram-01-timeline',
          id: 'ram-order',
          chapter: 'mithila',
          category: 'Timeline Challenge',
          type: 'timeline',
          icon: '⌛',
          art: 'assets/art/it-mithila.webp',
          fallback: 'itihasa-yatra-hero.svg',
          title: { en: 'The Forest Trail', te: 'అరణ్య మార్గం' },
          desc: { en: 'Arrange four familiar episodes from the journey.', te: 'యాత్రలోని నాలుగు ప్రసిద్ధ ఘట్టాలను క్రమంలో అమర్చండి.' },
          hint: { en: 'Start with Mithila, then exile, then Lanka and Ashoka Vatika.', te: 'ముందు మిథిల, తర్వాత వనవాసం, లంక, అశోకవనం.' },
          explanation: { en: 'Most retellings place the Mithila alliance before exile and Hanuman’s search in Ashoka Vatika.', te: 'చాలా సంప్రదాయాలలో వివాహం తర్వాత వనవాసం, ఆపై అశోకవన అన్వేషణ వస్తాయి.' },
          traditionNote: { en: 'Episode ordering can vary in regional folk ballads.', te: 'ప్రాంతీయ జానపద కథలలో ఘట్టాల క్రమంలో చిన్న మార్పులు ఉండవచ్చు.' },
          events: [
            { id: 1, en: 'Rama and Sita’s wedding at Mithila', te: 'మిథిలలో రామసీతల వివాహం' },
            { id: 2, en: 'Rama, Sita and Lakshmana begin their forest exile', te: 'రాముడు, సీత, లక్ష్మణుడు వనవాసానికి బయలుదేరడం' },
            { id: 3, en: 'Sita is taken to Lanka by Ravana', te: 'రావణుడు సీతను లంకకు తీసుకెళ్లడం' },
            { id: 4, en: 'Hanuman finds Sita in Ashoka Vatika', te: 'అశోకవనంలో హనుమంతుడు సీతను కనుగొనడం' }
          ]
        },
        {
          contentId: 'iy-ram-02-match',
          id: 'ram-match',
          chapter: 'kishkindha',
          category: 'Character Matching',
          type: 'match',
          icon: '🪷',
          art: 'assets/art/it-kishkindha.webp',
          fallback: 'itihasa-yatra-hero.svg',
          title: { en: 'Symbols of the Epic', te: 'ఇతిహాసంలోని చిహ్నాలు' },
          desc: { en: 'Connect each character with a well-known association.', te: 'ప్రతి పాత్రను దానికి ప్రసిద్ధమైన అనుబంధంతో జతపరచండి.' },
          hint: { en: 'Pair bows, medicine hills and sanctuaries with their figures.', te: 'ధనుస్సులు, సంజీవని, వనాలను సరైన పాత్రలతో కలపండి.' },
          explanation: { en: 'Each emblem anchors a pivotal arc in the Ramayana.', te: 'ప్రతి గుర్తు రామాయణంలోని ముఖ్య ఘట్టాన్ని సూచిస్తుంది.' },
          traditionNote: { en: 'Secondary epithets differ across Sanskrit and Telugu kavyas.', te: 'సంస్కృత, తెలుగు కావ్యాలలో బిరుదులు మారవచ్చు.' },
          pairs: [
            { a: { en: 'Rama', te: 'రాముడు' }, b: { en: 'Kodanda bow', te: 'కోదండం' } },
            { a: { en: 'Hanuman', te: 'హనుమంతుడు' }, b: { en: 'Sanjeevani episode', te: 'సంజీవని ఘట్టం' } },
            { a: { en: 'Sita', te: 'సీత' }, b: { en: 'Ashoka Vatika', te: 'అశోకవనం' } },
            { a: { en: 'Lakshmana', te: 'లక్ష్మణుడు' }, b: { en: 'Rama’s devoted brother', te: 'రాముని అనుజుడు' } }
          ]
        },
        {
          contentId: 'iy-ram-03-discover',
          id: 'ram-find',
          chapter: 'ashoka-vatika',
          category: 'Hidden Clue Discovery',
          type: 'discover',
          icon: '🔍',
          art: 'assets/art/it-ashoka.webp',
          fallback: 'itihasa-yatra-hero.svg',
          title: { en: 'The Ashoka Vatika Clues', te: 'అశోకవనంలోని ఆధారాలు' },
          desc: { en: 'Search the garden for three story clues.', te: 'తోటలో మూడు కథా ఆధారాలను వెతకండి.' },
          hint: { en: 'Check the grove, the token, and the reassurance.', te: 'చెట్టు, గుర్తు, సందేశాన్ని పరిశీలించండి.' },
          explanation: { en: 'The signet ring and message establish trust before the crossing to Lanka.', te: 'ముద్రిక మరియు సందేశం నమ్మకాన్ని నిలబెడతాయి.' },
          traditionNote: { en: 'Exact tokens vary slightly in later adaptations.', te: 'అనంతర గాథలలో గుర్తుల వివరాలు కొద్దిగా మారతాయి.' },
          clues: [
            { id: 'ring', en: 'Rama’s ring', te: 'రాముని ఉంగరం', hint: { en: 'A small token carried by Hanuman.', te: 'హనుమంతుడు తీసుకువచ్చిన చిన్న గుర్తు.' } },
            { id: 'tree', en: 'The Ashoka tree', te: 'అశోక వృక్షం', hint: { en: 'A place associated with Sita in Lanka.', te: 'లంకలో సీతతో అనుబంధం ఉన్న ప్రదేశం.' } },
            { id: 'message', en: 'A message of hope', te: 'ఆశను నింపిన సందేశం', hint: { en: 'Hanuman reassures Sita that Rama is searching for her.', te: 'రాముడు తన కోసం వెతుకుతున్నాడని హనుమంతుడు సీతకు ధైర్యం చెబుతాడు.' } }
          ]
        },
        {
          contentId: 'iy-ram-04-wisdom',
          id: 'ram-wisdom-kaikeyi',
          chapter: 'ayodhya',
          category: 'Wisdom Quest',
          type: 'wisdom',
          icon: '🪔',
          art: 'assets/art/it-ayodhya.webp',
          fallback: 'itihasa-yatra-hero.svg',
          title: { en: 'Vow at Ayodhya', te: 'అయోధ్యలో ప్రతిజ్ఞ' },
          desc: { en: 'Weigh duty, family bonds, and restraint during the exile turn.', te: 'వనవాస మలుపులో ధర్మం, అనుబంధం, సంయమనాన్ని పరిశీలించండి.' },
          hint: { en: 'Consider why Rama chose to honour his father’s word without rancour.', te: 'రాముడు కోపం లేకుండా తండ్రి మాటను ఎందుకు నిలబెట్టాడో ఆలోచించండి.' },
          explanation: { en: 'Keeping pledges while refusing bitterness is a recurring dharma motif in Ayodhya Kanda.', te: 'ద్వేషం లేకుండా మాట నిలబెట్టుకోవడం అయోధ్యాకాండలోని ప్రధాన అంశం.' },
          traditionNote: { en: 'Interpretations of Dasharatha’s boons are debated across commentaries.', te: 'వ్యాఖ్యానాలలో దశరథుని వరాలపై భిన్న విశ్లేషణలు ఉన్నాయి.' },
          prompt: { en: 'When exile is announced, what response best reflects Rama’s character in the epic?', te: 'వనవాసం ప్రకటించినప్పుడు ఇతిహాసంలో రాముని స్వభావానికి తగిన స్పందన ఏది?' },
          options: [
            { en: 'Accept the vow calmly and protect elders from dishonour', te: 'ప్రతిజ్ఞను ప్రశాంతంగా స్వీకరించి పెద్దల గౌరవాన్ని కాపాడటం' },
            { en: 'Seize the throne by force before the court disperses', te: 'సభ ముగిసేలోపు బలవంతంగా సింహాసనాన్ని దక్కించుకోవడం' },
            { en: 'Renounce all responsibilities and abandon allies', te: 'బాధ్యతలను వదిలేసి మిత్రులను విడిచిపెట్టడం' }
          ],
          answerIndex: 0
        },
        {
          contentId: 'iy-ram-05-discover',
          id: 'ram-dandaka-clues',
          chapter: 'dandakaranya',
          category: 'Hidden Clue Discovery',
          type: 'discover',
          icon: '🌲',
          art: 'assets/art/it-dandakaranya.webp',
          fallback: 'itihasa-yatra-hero.svg',
          title: { en: 'Hermitages of Dandakaranya', te: 'దండకారణ్య ఆశ్రమాలు' },
          desc: { en: 'Gather three forest-exile details from the sages’ trail.', te: 'ఋషుల మార్గంలోని మూడు వనవాస వివరాలను సేకరించండి.' },
          hint: { en: 'Look for the river bend, austere vows, and forest hospitality.', te: 'నదీ మలుపు, తపోనియమాలు, అరణ్య ఆతిథ్యాన్ని చూడండి.' },
          explanation: { en: 'Dandakaranya marks the shift from courtly life to austere forest fellowship.', te: 'దండకారణ్యం రాజసభ జీవితం నుంచి తపోవన సహవాసానికి మలుపు.' },
          traditionNote: { en: 'Sage itineraries vary slightly between Valmiki and regional retellings.', te: 'వాల్మీకి, ప్రాంతీయ కథలలో ఋషి ఆశ్రమాల క్రమంలో స్వల్ప భేదాలు ఉన్నాయి.' },
          clues: [
            { id: 'hermitage', en: 'Forest hermitages', te: 'తపోవనాలు', hint: { en: 'Quiet dwellings where sages guided travellers.', te: 'బాటసారులకు ఋషులు మార్గం చూపిన నిలయాలు.' } },
            { id: 'bow-vow', en: 'Promise of protection', te: 'రక్షణ వాగ్దానం', hint: { en: 'Rama pledges peace for forest ascetics.', te: 'తపస్వులకు రాముడు అభయం ఇస్తాడు.' } },
            { id: 'path', en: 'Southward trail', te: 'దక్షిణ మార్గం', hint: { en: 'The route leading deeper toward Panchavati.', te: 'పంచవటి వైపు సాగే బాట.' } }
          ]
        },
        {
          contentId: 'iy-ram-06-wisdom',
          id: 'ram-panchavati-counsel',
          chapter: 'panchavati',
          category: 'Wisdom Quest',
          type: 'wisdom',
          icon: '🍃',
          art: 'assets/art/it-panchavati.webp',
          fallback: 'itihasa-yatra-hero.svg',
          title: { en: 'Counsel at Panchavati', te: 'పంచవటిలో వివేకం' },
          desc: { en: 'Choose the most discerning response amid forest alliances and traps.', te: 'అరణ్య మైత్రులు, కుట్రల మధ్య అత్యంత వివేకవంతమైన స్పందనను ఎంచుకోండి.' },
          hint: { en: 'Notice what happens when vigilance and courtesy are balanced.', te: 'జాగ్రత్త, మర్యాద సమతుల్యంగా ఉన్నప్పుడు ఏమి జరుగుతుందో గమనించండి.' },
          explanation: { en: 'At Panchavati, the trio’s warmth toward guests is paired with constant watchfulness.', te: 'పంచవటిలో అతిథి మర్యాదతో పాటు నిరంతర అప్రమత్తత కూడా ఉంటుంది.' },
          traditionNote: { en: 'Panchavati’s exact grove location is traditionally linked to the Godavari basin.', te: 'పంచవటిని సంప్రదాయబద్ధంగా గోదావరి పరివాహకంతో అనుసంధానిస్తారు.' },
          prompt: { en: 'In Aranya Kanda, how does Jatayu embody noble companionship?', te: 'అరణ్యకాండలో జటాయువు ఉదాత్త స్నేహాన్ని ఎలా నిరూపిస్తాడు?' },
          options: [
            { en: 'By standing up for a friend’s honour even against overwhelming odds', te: 'అసమాన శక్తి ఎదురైనా మిత్రుని గౌరవం కోసం నిలబడటం ద్వారా' },
            { en: 'By staying silent to avoid any conflict', te: 'సంఘర్షణ తప్పించుకోవడానికి మౌనంగా ఉండటం ద్వారా' },
            { en: 'By bargaining for territory in exchange for news', te: 'వార్త చెప్పడానికి ప్రతిఫలంగా భూమిని కోరడం ద్వారా' }
          ],
          answerIndex: 0
        }
      ]
    },
    {
      id: 'maha',
      targetCount: 25,
      glyph: '🛕',
      title: { en: 'Mahabharata', te: 'మహాభారతం' },
      desc: {
        en: 'Explore the Pandavas, Krishna, sabha trials and the Kurukshetra councils.',
        te: 'పాండవులు, శ్రీకృష్ణుడు, సభా ఘట్టాలు మరియు కురుక్షేత్ర కథలను అన్వేషించండి.'
      },
      missions: [
        {
          contentId: 'iy-maha-01-timeline',
          id: 'maha-order',
          chapter: 'hastinapura',
          category: 'Timeline Challenge',
          type: 'timeline',
          icon: '📜',
          art: 'assets/art/it-hastinapura.webp',
          fallback: 'itihasa-yatra-hero.svg',
          title: { en: 'The Road to Kurukshetra', te: 'కురుక్షేత్రానికి దారి' },
          desc: { en: 'Arrange selected events in a commonly told sequence.', te: 'సాధారణంగా చెప్పబడే ఘట్టాలను క్రమంలో అమర్చండి.' },
          hint: { en: 'Swayamvara precedes the dice hall and exile.', te: 'స్వయంవరం తర్వాత జూదక్రీడ, వనవాసం వస్తాయి.' },
          explanation: { en: 'Escalating court conflicts precede the Gita counsel at Kurukshetra.', te: 'సభా వివాదాల అనంతరం కురుక్షేత్రంలో గీతోపదేశం జరుగుతుంది.' },
          traditionNote: { en: 'Parva interpolations vary between critical and regional editions.', te: 'పర్వాల వివరాలలో ప్రాంతీయ ప్రతుల మధ్య భేదాలు ఉన్నాయి.' },
          events: [
            { id: 1, en: 'Draupadi’s swayamvara', te: 'ద్రౌపది స్వయంవరం' },
            { id: 2, en: 'The game of dice at Hastinapura', te: 'హస్తినాపురంలో జూదక్రీడ' },
            { id: 3, en: 'The Pandavas’ period of exile', te: 'పాండవుల అరణ్యవాసం' },
            { id: 4, en: 'Krishna’s counsel to Arjuna on the battlefield', te: 'యుద్ధభూమిలో అర్జునునికి శ్రీకృష్ణుని ఉపదేశం' }
          ]
        },
        {
          contentId: 'iy-maha-02-match',
          id: 'maha-match',
          chapter: 'indraprastha',
          category: 'Character Matching',
          type: 'match',
          icon: '⚔️',
          art: 'assets/art/it-indraprastha.webp',
          fallback: 'itihasa-yatra-hero.svg',
          title: { en: 'Heroes & Their Marks', te: 'వీరులు మరియు వారి గుర్తులు' },
          desc: { en: 'Match each figure to a familiar association.', te: 'ప్రతి పాత్రను దాని ప్రసిద్ధ అనుబంధంతో జతపరచండి.' },
          hint: { en: 'Link Gandiva, strength, discourse and titles.', te: 'గాండీవం, బలం, ఉపదేశం, బిరుదులను జత చేయండి.' },
          explanation: { en: 'Distinct weapons and epithets identify major epic figures.', te: 'ఆయుధాలు, బిరుదులు ముఖ్య పాత్రలను గుర్తిస్తాయి.' },
          traditionNote: { en: 'Additional names appear in regional Telugu Mahabharatamu.', te: 'తెలుగు మహాభారతంలో అదనపు ప్రస్తావనలు కనిపిస్తాయి.' },
          pairs: [
            { a: { en: 'Arjuna', te: 'అర్జునుడు' }, b: { en: 'Gandiva bow', te: 'గాండీవం' } },
            { a: { en: 'Bhima', te: 'భీముడు' }, b: { en: 'Great strength', te: 'అపార బలం' } },
            { a: { en: 'Krishna', te: 'శ్రీకృష్ణుడు' }, b: { en: 'Bhagavad Gita discourse', te: 'భగవద్గీత ఉపదేశం' } },
            { a: { en: 'Draupadi', te: 'ద్రౌపది' }, b: { en: 'Panchali', te: 'పాంచాలి' } }
          ]
        },
        {
          contentId: 'iy-maha-03-discover',
          id: 'maha-find',
          chapter: 'kurukshetra',
          category: 'Hidden Clue Discovery',
          type: 'discover',
          icon: '🧭',
          art: 'assets/art/it-kurukshetra.webp',
          fallback: 'itihasa-yatra-hero.svg',
          title: { en: 'The Chariot of Wisdom', te: 'జ్ఞాన రథం' },
          desc: { en: 'Find three objects connected with the battlefield dialogue.', te: 'యుద్ధభూమి ఉపదేశంతో సంబంధం ఉన్న మూడు వస్తువులను కనుగొనండి.' },
          hint: { en: 'Look for the conch, the reins and the bow.', te: 'శంఖం, పగ్గాలు, ధనుస్సును కనుగొనండి.' },
          explanation: { en: 'These motifs frame the pause between armies before action resumes.', te: 'యుద్ధానికి ముందు విరామ ఘట్టాన్ని ఈ గుర్తులు సూచిస్తాయి.' },
          traditionNote: { en: 'Conch names are catalogued in Bhishma Parva.', te: 'భీష్మ పర్వంలో శంఖాల పేర్లు పేర్కొనబడ్డాయి.' },
          clues: [
            { id: 'conch', en: 'A conch shell', te: 'శంఖం', hint: { en: 'A ceremonial sound that signals the beginning.', te: 'ప్రారంభాన్ని సూచించే పవిత్ర ధ్వని.' } },
            { id: 'reins', en: 'The chariot reins', te: 'రథ పగ్గాలు', hint: { en: 'Krishna guides the chariot.', te: 'శ్రీకృష్ణుడు రథాన్ని నడిపిస్తాడు.' } },
            { id: 'bow', en: 'The Gandiva bow', te: 'గాండీవ ధనుస్సు', hint: { en: 'Arjuna’s famed bow.', te: 'అర్జునుని ప్రసిద్ధ ధనుస్సు.' } }
          ]
        },
        {
          contentId: 'iy-maha-04-mystery',
          id: 'maha-yaksha-riddle',
          chapter: 'vanaparva',
          category: 'Solve the Mystery',
          type: 'wisdom',
          icon: '🗝️',
          art: 'assets/art/it-vanaparva.webp',
          fallback: 'itihasa-yatra-hero.svg',
          title: { en: 'Poolside Inquiry', te: 'సరోవర ప్రశ్న' },
          desc: { en: 'Answer a classic reflection drawn from the forest dialogues.', te: 'అరణ్య సంభాషణల ఆధారంగా సరైన ఆలోచనను ఎంచుకోండి.' },
          hint: { en: 'Think of what endures when wealth and terrain change.', te: 'సంపద, పరిస్థితులు మారినా నిలిచేది ఏదో ఆలోచించండి.' },
          explanation: { en: 'In Vanaparva dialogues, discernment and conduct outweigh fleeting possessions.', te: 'వనపర్వ సంవాదాలలో వివేకం, నడవడిక తాత్కాలిక సంపద కంటే మిన్న.' },
          traditionNote: { en: 'Retold in both Sanskrit and Telugu Yaksha Prashna episodes.', te: 'సంస్కృత, తెలుగు యక్ష ప్రశ్న ఘట్టాలలో కనిపిస్తుంది.' },
          prompt: { en: 'What quality helps a leader stay steady across both victory and exile?', te: 'విజయంలోనైనా, వనవాసంలోనైనా నాయకుడిని స్థిరంగా నిలిపే గుణం ఏది?' },
          options: [
            { en: 'Equanimity and adherence to truth', te: 'సమత్వం మరియు సత్యనిష్ఠ' },
            { en: 'Impulsive retaliation', te: 'తక్షణ ప్రతీకారం' },
            { en: 'Ignoring counsel from peers', te: 'సహచరుల సలహాలను విస్మరించడం' }
          ],
          answerIndex: 0
        },
        {
          contentId: 'iy-maha-05-match',
          id: 'maha-sabha-roles',
          chapter: 'dyuta-sabha',
          category: 'Character Matching',
          type: 'match',
          icon: '⚖️',
          art: 'assets/art/it-sabha.webp',
          fallback: 'itihasa-yatra-hero.svg',
          title: { en: 'Voices of the Sabha', te: 'సభలోని స్వరాలు' },
          desc: { en: 'Match each court figure with their role in the assembly.', te: 'సభలో ప్రతి పాత్రకు చెందిన స్థానాన్ని జతపరచండి.' },
          hint: { en: 'Pair elders, counsel, and royal claimants.', te: 'పెద్దలు, సలహా, రాజ్యాధికార పాత్రలను కలపండి.' },
          explanation: { en: 'Sabha Parva highlights the tension between law, lineage, and courage.', te: 'సభా పర్వం ధర్మం, వంశం, ధైర్యాల మధ్య సంఘర్షణను చూపుతుంది.' },
          traditionNote: { en: 'Dialogue emphasis differs slightly between Kuru and Andhra retellings.', te: 'ఆంధ్ర, సంస్కృత భారతంలలో సంభాషణల ప్రాధాన్యంలో స్వల్ప తేడాలు ఉన్నాయి.' },
          pairs: [
            { a: { en: 'Yudhishthira', te: 'ధర్మరాజు' }, b: { en: 'Eldest Pandava', te: 'అగ్రజుడు' } },
            { a: { en: 'Vidura', te: 'విదురుడు' }, b: { en: 'Wise minister', te: 'నీతిమంతుడు' } },
            { a: { en: 'Bhishma', te: 'భీష్ముడు' }, b: { en: 'Grand-uncle of the Kuru line', te: 'కురు వంశ పితామహుడు' } },
            { a: { en: 'Karna', te: 'కర్ణుడు' }, b: { en: 'Anga ruler', te: 'అంగరాజు' } }
          ]
        },
        {
          contentId: 'iy-maha-06-wisdom',
          id: 'maha-peace-envoy',
          chapter: 'virata',
          category: 'Wisdom Quest',
          type: 'wisdom',
          icon: '🕊️',
          art: 'assets/art/it-virata.webp',
          fallback: 'itihasa-yatra-hero.svg',
          title: { en: 'The Peace Envoy', te: 'శాంతి రాయబారం' },
          desc: { en: 'Evaluate diplomacy before the armies assemble on the plain.', te: 'సేనలు మోహరించక ముందు జరిగిన రాయబార ఉద్దేశాన్ని పరిశీలించండి.' },
          hint: { en: 'Recall the modest request made to avert war.', te: 'యుద్ధాన్ని నివారించడానికి చేసిన నిరాడంబరమైన అభ్యర్థనను గుర్తుచేసుకోండి.' },
          explanation: { en: 'Udyoga Parva records repeated efforts for a negotiated settlement before Kurukshetra.', te: 'కురుక్షేత్రానికి ముందు శాంతి కోసం జరిగిన ప్రయత్నాలను ఉద్యోగ పర్వం వివరిస్తుంది.' },
          traditionNote: { en: 'Known in Telugu traditions as Rayabaram.', te: 'తెలుగు సంప్రదాయంలో ఇది రాయబార ఘట్టంగా ప్రసిద్ధి.' },
          prompt: { en: 'Why did the peace mission seek even a minimal settlement first?', te: 'శాంతి రాయబారం కనీస పరిష్కారానికైనా ఎందుకు ప్రయత్నించింది?' },
          options: [
            { en: 'To exhaust every non-violent path before risking lives', te: 'ప్రాణనష్టం జరగకముందే శాంతియుత మార్గాలన్నింటినీ పరీక్షించడానికి' },
            { en: 'To delay preparations without any intention of peace', te: 'శాంతి ఉద్దేశం లేకుండా కాలయాపన చేయడానికి' },
            { en: 'To surrender all ancestral claims permanently', te: 'వంశపారంపర్య హక్కులను శాశ్వతంగా వదులుకోవడానికి' }
          ],
          answerIndex: 0
        }
      ]
    }
  ];

  window.ITIHASA_DATA = { CHAPTERS, EPICS };
})();
