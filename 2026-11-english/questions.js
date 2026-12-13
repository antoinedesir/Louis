/* ==========================================================================
   Question bank — English test, November 2026 (CM2)
   Built from Louis's English notebook + the teacher's topic list.
   Each topic exposes build(n) → an array of n questions.
   Question shape:
     { kind: 'mc',   prompt, choices: [...], answer: 'x' | ['x','y'], tip }
     { kind: 'text', prompt, answer: ['accepted', ...], tip, mode: 'word'|'sentence', hint? }
     optional: passage: { title, text }   (reading comprehension)
   ========================================================================== */

const Q = (() => {

  /* ---------- helpers ---------- */
  const rand = (n) => Math.floor(Math.random() * n);
  const pick = (a) => a[rand(a.length)];
  const shuffle = (a) => {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  const uniq = (a) => [...new Set(a)];
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const mc = (prompt, answer, wrong, tip, extra = {}) => {
    const right = [].concat(answer);
    const w = uniq(wrong.filter((x) => !right.includes(x)));
    const choices = extra.choicesFixed || shuffle([...right, ...shuffle(w).slice(0, Math.max(1, 4 - right.length))]);
    return { kind: 'mc', prompt, choices, answer, tip, ...extra };
  };
  const text = (prompt, answer, tip, extra = {}) =>
    ({ kind: 'text', prompt, answer: Array.isArray(answer) ? answer : [answer], tip, mode: 'word', ...extra });

  // round-robin over generator functions, de-duplicated by prompt
  function draw(gens, n) {
    const out = [], seen = new Set();
    let guard = 0, i = 0;
    const order = shuffle(gens);
    while (out.length < n && guard++ < n * 40) {
      const q = order[i++ % order.length]();
      const key = q.prompt + (q.passage ? q.passage.title : '');
      if (seen.has(key)) continue;
      seen.add(key); out.push(q);
    }
    return shuffle(out);
  }

  /* ======================================================================
     1. SIMPLE PAST
     ====================================================================== */

  // [base, past, past participle] — from the "Most common irregular verbs" sheet
  const IRREG = [
    ['be','was/were','been'],['begin','began','begun'],['bite','bit','bitten'],['blow','blew','blown'],
    ['break','broke','broken'],['bring','brought','brought'],['build','built','built'],['buy','bought','bought'],
    ['catch','caught','caught'],['choose','chose','chosen'],['come','came','come'],['do','did','done'],
    ['dig','dug','dug'],['draw','drew','drawn'],['drink','drank','drunk'],['drive','drove','driven'],
    ['eat','ate','eaten'],['fall','fell','fallen'],['feel','felt','felt'],['fight','fought','fought'],
    ['find','found','found'],['fly','flew','flown'],['get','got','got'],['give','gave','given'],
    ['go','went','gone'],['grow','grew','grown'],['have','had','had'],['hear','heard','heard'],
    ['hold','held','held'],['keep','kept','kept'],['know','knew','known'],['leave','left','left'],
    ['lose','lost','lost'],['make','made','made'],['meet','met','met'],['read','read','read'],
    ['ride','rode','ridden'],['ring','rang','rung'],['run','ran','run'],['say','said','said'],
    ['see','saw','seen'],['sell','sold','sold'],['send','sent','sent'],['shake','shook','shaken'],
    ['shine','shone','shone'],['sing','sang','sung'],['sink','sank','sunk'],['sit','sat','sat'],
    ['sleep','slept','slept'],['speak','spoke','spoken'],['spend','spent','spent'],['stand','stood','stood'],
    ['steal','stole','stolen'],['swim','swam','swum'],['take','took','taken'],['teach','taught','taught'],
    ['tear','tore','torn'],['tell','told','told'],['think','thought','thought'],['wear','wore','worn'],
    ['win','won','won'],['write','wrote','written'],['put','put','put'],['hit','hit','hit'],
    ['cut','cut','cut'],['hide','hid','hidden'],['throw','threw','thrown'],['understand','understood','understood'],
    ['pay','paid','paid'],['mean','meant','meant'],
  ];
  const IRREG_EXTRA_OK = { dream: ['dreamt', 'dreamed'], learn: ['learnt', 'learned'] };

  // Regular verbs from the Twinkl "Regular Past Tense Verbs" sheet, grouped by spelling rule
  const REG = {
    ed:     ['ask','blink','buzz','chew','cook','cross','destroy','enjoy','fail','finish','fix','growl','help','jump','kick','kiss','laugh','listen','look','miss','need','open','offer','play','roll','scratch','scream','show','smell','spill','squeal','start','stay','talk','visit','walk','want','watch','whisper','work','yell','clean','call'],
    d:      ['agree','close','decide','die','escape','like','smile','dive','live','phone','bake','dance'],
    double: ['ban','cancel','level','marvel','plan','stop','travel','grab','hug','skip','swap','trip','clap','drop'],
    ied:    ['carry','marry','study','try','cry','fry','empty','hurry','copy','worry'],
  };
  const regPast = (b, rule) =>
    rule === 'ed' ? b + 'ed' :
    rule === 'd' ? b + 'd' :
    rule === 'double' ? b + b.slice(-1) + 'ed' :
    b.slice(0, -1) + 'ied';
  const RULE_TIP = {
    ed: 'Most regular verbs just add <b>-ed</b>.',
    d: 'If the verb already ends in <b>-e</b>, just add <b>-d</b>.',
    double: 'Short verb ending in one vowel + one consonant: <b>double the last letter</b> and add -ed.',
    ied: 'Consonant + <b>y</b> at the end: take off the y and add <b>-ied</b>.',
  };
  const overReg = (b) => /e$/.test(b) ? b + 'd' : /[^aeiou]y$/.test(b) ? b.slice(0, -1) + 'ied' : b + 'ed';

  const PAST_SENTENCES = [
    ['Yesterday, Mark ___ his dinner quickly.', 'eat', 'ate'],
    ['We ___ to the market last Saturday.', 'go', 'went'],
    ['They ___ about all the prizes in the competition.', 'think', 'thought'],
    ['I ___ neatly in my notebook.', 'write', 'wrote'],
    ['Last summer, we ___ in the sea every day.', 'swim', 'swam'],
    ['The dog ___ the postman’s bag.', 'bite', 'bit'],
    ['Louis ___ football after school.', 'play', 'played'],
    ['She ___ the heavy box upstairs.', 'carry', 'carried'],
    ['The bus ___ outside the school.', 'stop', 'stopped'],
    ['We ___ a film on Friday night.', 'watch', 'watched'],
    ['The baby ___ all night.', 'cry', 'cried'],
    ['My friend ___ his pencil case.', 'lose', 'lost'],
    ['The teacher ___ us a new song.', 'teach', 'taught'],
    ['I ___ a hedgehog in the garden.', 'see', 'saw'],
    ['Harry ___ the ball with one hand.', 'catch', 'caught'],
    ['The children ___ a song for their parents.', 'sing', 'sang'],
    ['Mum ___ some apples at the market.', 'buy', 'bought'],
    ['It ___ very cold yesterday.', 'be', 'was'],
    ['We ___ very tired after the trip.', 'be', 'were'],
    ['The kite ___ high in the sky.', 'fly', 'flew'],
    ['He ___ his arm when he went skiing.', 'break', 'broke'],
    ['I ___ a glass of orange juice.', 'drink', 'drank'],
    ['Lisa ___ a sleeveless T-shirt because it was hot.', 'wear', 'wore'],
    ['The boy and girl ___ hands as they crossed the bridge.', 'hold', 'held'],
    ['We ___ to Wales by train.', 'travel', 'travelled'],
    ['She ___ at her little brother.', 'smile', 'smiled'],
    ['The frog ___ into the pond.', 'jump', 'jumped'],
    ['The sun ___ all day.', 'shine', 'shone'],
    ['Dad ___ us to school this morning.', 'drive', 'drove'],
    ['I ___ my grandpa goodbye.', 'hug', 'hugged'],
    ['They ___ a surprise party for Gemma.', 'plan', 'planned'],
    ['Tom ___ to open the jar.', 'try', 'tried'],
    ['Mr Bean ___ a newspaper on the grass.', 'place', 'placed'],
    ['The children ___ a sandcastle on the beach.', 'build', 'built'],
    ['The phone ___ in the middle of the night.', 'ring', 'rang'],
    ['Ron ___ Harry a chocolate frog.', 'give', 'gave'],
    ['The hedgehog ___ under a pile of leaves.', 'sleep', 'slept'],
    ['I ___ my homework yesterday.', 'do', 'did'],
    ['Amy ___ a beautiful picture of a horse.', 'draw', 'drew'],
    ['Our team ___ the match 3–1!', 'win', 'won'],
  ];

  const WASWERE = [
    ['She ___ tired yesterday.', 'was'], ['They ___ at the park.', 'were'],
    ['I ___ late for school on Monday.', 'was'], ['We ___ very happy with our marks.', 'were'],
    ['The train ___ in the countryside.', 'was'], ['Ron and Harry ___ in the same carriage.', 'were'],
    ['You ___ the best player in the match!', 'were'], ['The frog ___ made of chocolate.', 'was'],
    ['My shoes ___ muddy after the walk.', 'were'], ['It ___ a sunny day.', 'was'],
    ['The boys ___ wearing casual clothes.', 'were'], ['He ___ surprised to see the scar.', 'was'],
    ['The cakes ___ delicious.', 'were'], ['My little sister ___ asleep in the car.', 'was'],
  ];

  const pastGens = [
    // irregular: type the past
    () => {
      const [b, p] = pick(IRREG);
      const ok = p.split('/');
      return text(`What is the simple past of <b>${b}</b>?`, ok,
        `<b>${b}</b> is irregular: ${b} → <b>${p}</b>.`, { hint: 'Type the past form' });
    },
    // irregular: choose the past
    () => {
      const [b, p, pp] = pick(IRREG.filter((v) => v[0] !== 'be'));
      const wrong = shuffle(uniq([overReg(b), pp !== p ? pp : b + 's', b !== p ? b : b + 'ed', b + 'ed'].filter((w) => w !== p)));
      return mc(`Choose the simple past: <b>${b}</b> → ?`, p, wrong.slice(0, 3),
        `Irregular verbs don’t take -ed. ${b} → <b>${p}</b>${pp !== p ? ` (not “${pp}” — that needs “have”)` : ''}.`);
    },
    // regular spelling rules
    () => {
      const rule = pick(['ed', 'd', 'double', 'ied', 'double', 'ied', 'd']);
      const b = pick(REG[rule]);
      const right = regPast(b, rule);
      const cands = uniq([b + 'ed', b + 'd', b + b.slice(-1) + 'ed', /y$/.test(b) ? b.slice(0, -1) + 'ied' : b + 'ded', /y$/.test(b) ? b + 'd' : b + 't']);
      return mc(`Spell the past tense of <b>${b}</b>.`, right, shuffle(cands.filter((c) => c !== right)).slice(0, 3),
        RULE_TIP[rule] + ` ${b} → <b>${right}</b>.`);
    },
    () => {
      const rule = pick(['d', 'double', 'ied', 'double', 'ied']);
      const b = pick(REG[rule]);
      return text(`Write the past tense of <b>${b}</b>. Careful with the spelling!`, regPast(b, rule),
        RULE_TIP[rule] + ` ${b} → <b>${regPast(b, rule)}</b>.`);
    },
    // sentences: type the verb
    () => {
      const [s, b, p] = pick(PAST_SENTENCES);
      return text(s.replace('___', `<span class="blank">______</span> <span class="paren">(${b})</span>`), p,
        `${b} → <b>${p}</b>. ${s.replace('___', p)}`, { hint: 'Put the verb in the simple past' });
    },
    // sentences: choose
    () => {
      const [s, b, p] = pick(PAST_SENTENCES.filter((x) => x[1] !== 'be'));
      const ir = IRREG.find((v) => v[0] === b);
      const wrong = uniq([overReg(b), b, b + 's', ir && ir[2] !== p ? ir[2] : b + 'ing'].filter((w) => w !== p));
      return mc(s.replace('___', '<span class="blank">______</span>'), p, shuffle(wrong).slice(0, 3),
        `${b} → <b>${p}</b>.`);
    },
    // was / were
    () => {
      const [s, a] = pick(WASWERE);
      return mc(s.replace('___', '<span class="blank">______</span>'), a, [a === 'was' ? 'were' : 'was'],
        '<b>was</b> → I, he, she, it (one thing). <b>were</b> → you, we, they (more than one).', { choicesFixed: ['was', 'were'] });
    },
    // regular or irregular?
    () => {
      const irr = Math.random() < 0.5;
      const b = irr ? pick(IRREG)[0] : pick([...REG.ed, ...REG.d, ...REG.double, ...REG.ied]);
      const past = irr ? IRREG.find((v) => v[0] === b)[1] : regPast(b, Object.keys(REG).find((k) => REG[k].includes(b)));
      return mc(`Is <b>${b}</b> a regular or an irregular verb?`, irr ? 'irregular' : 'regular', [irr ? 'regular' : 'irregular'],
        `${b} → ${past}. ${irr ? 'It changes in a special way, so it is <b>irregular</b>.' : 'It follows the -ed rule, so it is <b>regular</b>.'}`, { choicesFixed: ['regular', 'irregular'] });
    },
  ];

  /* ======================================================================
     2. PLURAL NOUNS
     ====================================================================== */
  const PLURALS = [
    // [singular, plural, rule]
    ['car','cars','s'],['dog','dogs','s'],['book','books','s'],['house','houses','s'],['apple','apples','s'],['pencil','pencils','s'],['hedgehog','hedgehogs','s'],['cousin','cousins','s'],
    ['bus','buses','es'],['match','matches','es'],['dish','dishes','es'],['box','boxes','es'],['fox','foxes','es'],['church','churches','es'],['brush','brushes','es'],['glass','glasses','es'],['dress','dresses','es'],['lunch','lunches','es'],['wish','wishes','es'],['watch','watches','es'],['quiz','quizzes','es'],['beach','beaches','es'],
    ['leaf','leaves','ves'],['wolf','wolves','ves'],['life','lives','ves'],['knife','knives','ves'],['wife','wives','ves'],['shelf','shelves','ves'],['half','halves','ves'],['loaf','loaves','ves'],['thief','thieves','ves'],['calf','calves','ves'],['scarf','scarves','ves'],
    ['roof','roofs','fex'],['cliff','cliffs','fex'],
    ['day','days','vy'],['key','keys','vy'],['boy','boys','vy'],['donkey','donkeys','vy'],['toy','toys','vy'],['monkey','monkeys','vy'],['tray','trays','vy'],['valley','valleys','vy'],
    ['city','cities','ies'],['baby','babies','ies'],['story','stories','ies'],['party','parties','ies'],['country','countries','ies'],['lady','ladies','ies'],['puppy','puppies','ies'],['fly','flies','ies'],['family','families','ies'],['cherry','cherries','ies'],['butterfly','butterflies','ies'],['berry','berries','ies'],
    ['zoo','zoos','vo'],['radio','radios','vo'],['video','videos','vo'],['kangaroo','kangaroos','vo'],
    ['hero','heroes','co'],['echo','echoes','co'],['tomato','tomatoes','co'],['potato','potatoes','co'],['piano','pianos','cox'],['photo','photos','cox'],
    ['man','men','irr'],['woman','women','irr'],['child','children','irr'],['foot','feet','irr'],['tooth','teeth','irr'],['mouse','mice','irr'],['person','people','irr'],['goose','geese','irr'],
    ['sheep','sheep','same'],['deer','deer','same'],['fish','fish','same'],['series','series','same'],['species','species','same'],
  ];
  const PL_TIP = {
    s: 'Most nouns just add <b>-s</b>.',
    es: 'Nouns ending in <b>s, ch, sh, x or z</b> add <b>-es</b>.',
    ves: 'Nouns ending in <b>f or fe</b>: take it off and add <b>-ves</b>.',
    fex: 'Watch out! <b>roof</b> and <b>cliff</b> are exceptions: they just add -s.',
    vy: 'Vowel + <b>y</b> (ay, ey, oy): just add <b>-s</b>.',
    ies: 'Consonant + <b>y</b>: take off the y and add <b>-ies</b>.',
    vo: 'Vowel + <b>o</b> (oo, io, eo): just add <b>-s</b>.',
    co: 'Consonant + <b>o</b>: add <b>-es</b>.',
    cox: 'Exception! <b>piano</b> and <b>photo</b> just add -s.',
    irr: 'Irregular plural — you just have to remember it!',
    same: 'Some nouns <b>don’t change</b> at all in the plural.',
  };
  const plWrong = (s, p) => uniq([
    s + 's', s + 'es',
    /y$/.test(s) ? s.slice(0, -1) + 'ies' : null,
    /fe?$/.test(s) ? s.replace(/fe?$/, 'ves') : null,
    /y$/.test(s) ? s + 's' : null,
    s === p ? s + 's' : s,
    p + 's',
  ].filter((w) => w && w !== p));

  const pluralGens = [
    () => { const [s, p, r] = pick(PLURALS); return text(`One <b>${s}</b>, two <span class="blank">______</span>`, p, PL_TIP[r] + ` ${s} → <b>${p}</b>.`, { hint: 'Write the plural' }); },
    () => { const [s, p, r] = pick(PLURALS); return mc(`What is the plural of <b>${s}</b>?`, p, shuffle(plWrong(s, p)).slice(0, 3), PL_TIP[r] + ` ${s} → <b>${p}</b>.`); },
    () => { const [s, p, r] = pick(PLURALS.filter((x) => ['ves','ies','irr','same','fex','co','cox'].includes(x[2]))); return text(`Write the plural of <b>${s}</b>.`, p, PL_TIP[r] + ` ${s} → <b>${p}</b>.`); },
    () => {
      const [s, p, r] = pick(PLURALS.filter((x) => x[0] !== x[1]));
      const wrong = pick(plWrong(s, p));
      const ok = Math.random() < 0.5;
      return mc(`Is this plural spelled correctly? <b>${s} → ${ok ? p : wrong}</b>`, ok ? 'Yes' : 'No', [ok ? 'No' : 'Yes'],
        PL_TIP[r] + ` The correct plural is <b>${p}</b>.`, { choicesFixed: ['Yes', 'No'] });
    },
    () => {
      const SENT = [
        ['The two ___ (wolf) howled at the moon.', 'wolves', 'ves'],
        ['Autumn ___ (leaf) cover the playground.', 'leaves', 'ves'],
        ['The ___ (child) played in the snow.', 'children', 'irr'],
        ['I brush my ___ (tooth) twice a day.', 'teeth', 'irr'],
        ['Three little ___ (mouse) ran under the table.', 'mice', 'irr'],
        ['We picked lots of ___ (cherry) in June.', 'cherries', 'ies'],
        ['Put the ___ (box) in the corner, please.', 'boxes', 'es'],
        ['The farmer has twenty ___ (sheep).', 'sheep', 'same'],
        ['How many ___ (country) have you visited?', 'countries', 'ies'],
        ['The ___ (baby) were fast asleep.', 'babies', 'ies'],
        ['Hedgehogs eat beetles and ___ (caterpillar).', 'caterpillars', 's'],
        ['Mum bought two ___ (loaf) of bread.', 'loaves', 'ves'],
        ['My ___ (foot) are cold!', 'feet', 'irr'],
        ['There were many ___ (person) at the fireworks.', 'people', 'irr'],
        ['We put the ___ (dish) in the sink.', 'dishes', 'es'],
        ['The ___ (monkey) climbed the tall trees.', 'monkeys', 'vy'],
        ['Dad grew lots of ___ (tomato) this summer.', 'tomatoes', 'co'],
      ];
      const [s, p, r] = pick(SENT);
      return text(s.replace(/___ \((\w+)\)/, '<span class="blank">______</span> <span class="paren">($1)</span>'), p, PL_TIP[r] + ` → <b>${p}</b>.`, { hint: 'Write the plural' });
    },
    () => {
      const groups = [['ves', 'Which word follows the f/fe → <b>-ves</b> rule?'], ['ies', 'Which word follows the y → <b>-ies</b> rule?'], ['es', 'Which word needs <b>-es</b> in the plural?'], ['same', 'Which word <b>stays the same</b> in the plural?'], ['irr', 'Which word has an <b>irregular</b> plural?']];
      const [r, prompt] = pick(groups);
      const right = pick(PLURALS.filter((x) => x[2] === r));
      const wrong = shuffle(PLURALS.filter((x) => x[2] !== r && !(r === 'ves' && x[2] === 'fex') && x[2] !== 'irr' && x[2] !== 'same')).slice(0, 3).map((x) => x[0]);
      return mc(prompt, right[0], wrong, `${right[0]} → <b>${right[1]}</b>. ${PL_TIP[r]}`);
    },
  ];

  /* ======================================================================
     3. PUNCTUATION (sentence types, end marks, capital letters)
     ====================================================================== */
  const SENT_TYPES = {
    statement: ['Elephants have long trunks', 'The girl was running', 'I went to the pool with my friend', 'Our house in Wales has a big pool', 'I am riding my wonderful tricycle', 'The hedgehog is sleeping under the leaves', 'My sister likes chocolate cake', 'The train was in the countryside', 'We are going to the park after lunch', 'Gemma wrapped her scarf around her neck'],
    question: ['When is the bus due to arrive', 'How many people are having sandwiches today', 'How old are you', 'Where did you go on holiday', 'Did you play football', 'What time is it', 'Can I borrow your pencil', 'Why is the sky blue', 'Who ate the last biscuit', 'Are you coming to my party'],
    command: ['Fill the tub with water', 'Put your rubbish in the bin', 'Put your chairs on the table', 'Mix the butter and sugar', 'Stand up straight', 'Close the door, please', 'Write your name at the top', 'Wash your hands before lunch', 'Sit down now', 'Pass me the salt'],
    exclamation: ['What a nice surprise to see you', 'How ridiculous these new rules are', 'What a beautiful painting', 'How cold it is', 'What a long day it has been', 'How fast that cheetah runs', 'What a mess you have made', 'How tall you have grown'],
  };
  const TYPE_INFO = {
    statement: ['statement', 'declarative', '.', 'A <b>statement</b> (declarative) tells you something. It ends with a <b>full stop (.)</b>'],
    question: ['question', 'interrogative', '?', 'A <b>question</b> (interrogative) asks something. It ends with a <b>question mark (?)</b>'],
    command: ['command', 'imperative', '. or !', 'A <b>command</b> (imperative) tells you to do something. It ends with a <b>full stop (.)</b> or an <b>exclamation mark (!)</b>'],
    exclamation: ['exclamation', 'exclamatory', '!', 'An <b>exclamation</b> starts with <b>What</b> or <b>How</b>, has a verb, and ends with an <b>exclamation mark (!)</b>'],
  };
  const randSentence = () => { const t = pick(Object.keys(SENT_TYPES)); return [t, pick(SENT_TYPES[t])]; };

  const CAPS = [
    ['My cousin lives in belfast.', 'belfast', 'Belfast is the name of a city.'],
    ['We go back to school in october.', 'october', 'Months always start with a capital letter.'],
    ['Last week, amy and I baked a cake.', 'amy', 'Names of people start with a capital letter.'],
    ['The fireworks for halloween were amazing.', 'halloween', 'Special days (festivals) start with a capital letter.'],
    ['Our house in wales has a big pool.', 'wales', 'Countries start with a capital letter.'],
    ['My birthday is on monday.', 'monday', 'Days of the week start with a capital letter.'],
    ['Yesterday harry lost his glasses.', 'harry', 'Names of people start with a capital letter.'],
    ['My best friend is called luke.', 'luke', 'Names of people start with a capital letter.'],
    ['We flew to paris for the holidays.', 'paris', 'Cities start with a capital letter.'],
    ['Can you help me, mrs Smith?', 'mrs', 'Titles like Mr, Mrs and Miss start with a capital letter.'],
    ['My uncle speaks french very well.', 'french', 'Languages start with a capital letter.'],
    ['We watched the match on saturday.', 'saturday', 'Days of the week start with a capital letter.'],
  ];

  const CORRECT_SENT = [
    ['On Monday, James went to Belfast.', ['on Monday, James went to Belfast.', 'On monday, james went to belfast.', 'On Monday, James went to Belfast?']],
    ['Where did you go on holiday?', ['Where did you go on holiday.', 'where did you go on holiday?', 'Where did you go on Holiday!']],
    ['What a beautiful painting!', ['What a beautiful painting?', 'what a beautiful painting!', 'What a beautiful painting']],
    ['Gemma and Luke love October.', ['gemma and luke love october.', 'Gemma and Luke love october?', 'Gemma and luke love October.']],
    ['How old are you?', ['How old are you.', 'how old are you?', 'How old are you!']],
    ['I went to the pool with my friend.', ['i went to the pool with my friend.', 'I went to the pool with my friend?', 'I Went to the pool with my friend.']],
    ['Put your chairs on the table!', ['put your chairs on the table!', 'Put your chairs on the table?', 'Put your Chairs on the table!']],
    ['My dog Max is very naughty.', ['My dog max is very naughty.', 'my dog Max is very naughty.', 'My dog Max is very naughty?']],
    ['How cold it is!', ['How cold it is?', 'how cold it is!', 'How cold It is!']],
    ['Did Amy visit London in May?', ['Did Amy visit London in May.', 'did amy visit london in may?', 'Did Amy visit london in may?']],
  ];

  const punctGens = [
    () => { const [t, s] = randSentence(); const ans = t === 'command' ? ['.', '!'] : TYPE_INFO[t][2];
      return mc(`Which punctuation mark goes at the end?<span class="sentence">${s} <span class="blank sm">__</span></span>`, ans, ['.', '?', '!'], TYPE_INFO[t][3] + '.', { choicesFixed: ['.', '?', '!'], big: true }); },
    () => { const [t, s] = randSentence(); const end = t === 'question' ? '?' : t === 'exclamation' ? '!' : t === 'command' ? pick(['.', '!']) : '.';
      return mc(`What type of sentence is this?<span class="sentence">${s}${end}</span>`, t, ['statement', 'question', 'command', 'exclamation'], TYPE_INFO[t][3] + '.', { choicesFixed: ['statement', 'question', 'command', 'exclamation'] }); },
    () => { const t = pick(Object.keys(TYPE_INFO)); const [plain, fancy] = TYPE_INFO[t];
      const others = Object.values(TYPE_INFO).map((x) => x[1]);
      return mc(`A <b>${plain}</b> is also called…`, fancy, others, `${cap(plain)} = <b>${fancy}</b>. ${TYPE_INFO[t][3]}.`, { choicesFixed: others }); },
    () => { const [s, w, why] = pick(CAPS);
      return mc(`Which word needs a <b>capital letter</b>?<span class="sentence">${s}</span>`, w, shuffle(s.replace(/[.,?!]/g, '').split(' ').slice(1).filter((x) => x !== w && x !== 'I' && x[0] === x[0].toLowerCase())).slice(0, 3), `${why} → <b>${cap(w)}</b>.`); },
    () => { const [right, wrong] = pick(CORRECT_SENT);
      return mc('Which sentence is written <b>correctly</b>?', right, wrong, 'Check three things: a <b>capital letter</b> at the start, capitals for <b>names</b> (people, places, days, months), and the right <b>end mark</b>.', { list: true }); },
    () => { const t = pick(['statement', 'question', 'exclamation']); const pool = SENT_TYPES[t];
      const right = pick(pool); const wrong = Object.keys(SENT_TYPES).filter((k) => k !== t).map((k) => pick(SENT_TYPES[k]));
      return mc(`Which one is ${t === 'exclamation' ? 'an' : 'a'} <b>${t}</b>?`, right, wrong, TYPE_INFO[t][3] + '.', { list: true }); },
  ];

  /* ======================================================================
     4. COLLECTIVE NOUNS
     ====================================================================== */
  const COLL_BASIC = [
    ['flock', 'sheep'], ['flock', 'birds'], ['herd', 'cows'], ['herd', 'elephants'], ['pack', 'wolves'], ['swarm', 'bees'],
    ['school', 'fish'], ['pride', 'lions'], ['team', 'players'], ['bunch', 'grapes'], ['bunch', 'bananas'], ['bouquet', 'flowers'],
    ['pod', 'dolphins'], ['litter', 'puppies'], ['litter', 'kittens'], ['crowd', 'people'], ['choir', 'singers'], ['class', 'pupils'],
    ['fleet', 'ships'], ['deck', 'cards'], ['gaggle', 'geese'], ['colony', 'ants'], ['army', 'soldiers'], ['band', 'musicians'],
    ['crew', 'sailors'], ['troop', 'monkeys'], ['stack', 'books'], ['bundle', 'sticks'], ['galaxy', 'stars'], ['pair', 'shoes'],
    ['family', 'parents and children'], ['audience', 'people watching a show'], ['bunch', 'keys'], ['herd', 'goats'],
  ];
  // Fun animal groups, from the ChatGPT conversation (traditional, playful collective nouns)
  const COLL_FUN = [
    ['murder', 'crows'], ['parliament', 'owls'], ['flamboyance', 'flamingos'], ['pod', 'whales'], ['shiver', 'sharks'],
    ['troop', 'gorillas'], ['band', 'gorillas'], ['tower', 'giraffes'], ['dazzle', 'zebras'], ['bloat', 'hippos'],
    ['crash', 'rhinos'], ['sleuth', 'bears'], ['clowder', 'cats'], ['colony', 'penguins'], ['waddle', 'penguins'],
    ['romp', 'otters'], ['ostentation', 'peacocks'], ['army', 'frogs'], ['shoal', 'fish'],
  ];
  const COLL = [...COLL_BASIC, ...COLL_FUN];
  // The 12-question "Great Animal Group Quiz", kept exactly as written: [animal, answer, [wrong options]]
  const ANIMAL_QUIZ = [
    ['lions', 'pride', ['kingdom', 'roar']], ['wolves', 'pack', ['gang', 'squad']], ['dolphins', 'pod', ['splash', 'school']],
    ['owls', 'parliament', ['library', 'council']], ['giraffes', 'tower', ['skyscraper', 'forest']], ['crows', 'murder', ['mystery', 'shadow']],
    ['flamingos', 'flamboyance', ['rainbow', 'ballet']], ['rhinos', 'crash', ['thunder', 'stampede']], ['zebras', 'dazzle', ['stripe', 'puzzle']],
    ['hippos', 'bloat', ['bubble', 'wallow']], ['sharks', 'shiver', ['terror', 'bite']], ['peacocks', 'ostentation', ['fashion show', 'sparkle']],
  ];
  const an = (w) => (/^[aeiou]/.test(w) ? 'an' : 'a');
  const COLL_SENT = [
    ['A ___ of bees buzzed around the hive.', 'swarm'], ['The ___ of fish swam past the boat.', 'school'],
    ['A ___ of lions was resting under the tree.', 'pride'], ['The farmer counted his ___ of sheep.', 'flock'],
    ['Our football ___ won the cup!', 'team'], ['A ___ of wolves howled in the forest.', 'pack'],
    ['The school ___ sang beautifully at the concert.', 'choir'], ['Dad bought a ___ of grapes.', 'bunch'],
    ['A ___ of dolphins jumped out of the water.', 'pod'], ['Our cat had a ___ of four kittens.', 'litter'],
    ['A huge ___ of people watched the fireworks.', 'crowd'], ['A ___ of ships sailed into the harbour.', 'fleet'],
    ['A ___ of ants carried crumbs to their nest.', 'colony'], ['The ___ of elephants walked to the river.', 'herd'],
    ['The ___ clapped at the end of the play.', 'audience'], ['A ___ of monkeys swung through the trees.', 'troop'],
  ];
  const OTHER_WORDS = ['happy', 'run', 'quickly', 'blue', 'jump', 'sleepy', 'slowly', 'tall', 'sing', 'big', 'loud', 'carefully'];
  const collNames = uniq(COLL.map((c) => c[0]));
  const basicNames = uniq(COLL_BASIC.map((c) => c[0]));

  const collGens = [
    () => { const [c, t] = pick(COLL); const wrong = shuffle(collNames.filter((x) => !COLL.some((p) => p[0] === x && p[1] === t))).slice(0, 3);
      return mc(`a <span class="blank">______</span> of <b>${t}</b>`, c, wrong, `A group of ${t} is called ${an(c)} <b>${c}</b>.`); },
    () => { const [c, t] = pick(COLL.filter((x) => !x[1].includes(' '))); const wrong = shuffle(uniq(COLL.filter((x) => x[0] !== c).map((x) => x[1]).filter((x) => !x.includes(' ')))).slice(0, 3);
      return mc(`${cap(an(c))} <b>${c}</b> is a group of…`, t, wrong, `${an(c)} ${c} of <b>${t}</b>.`); },
    () => { const [s, c] = pick(COLL_SENT); const wrong = shuffle(collNames.filter((x) => x !== c && !['bunch','family','pair','stack'].includes(x))).slice(0, 3);
      return mc(s.replace('___', '<span class="blank">______</span>'), c, wrong, `${s.replace('___', `<b>${c}</b>`)}`); },
    () => { const c = pick(basicNames.filter((x) => x !== 'school' && x !== 'class' && x !== 'pair')); const wrong = shuffle(OTHER_WORDS).slice(0, 3);
      return mc('Which word is a <b>collective noun</b>?', c, wrong, `A collective noun is a word for a <b>group</b> of people, animals or things — like <b>${c}</b>.`); },
    () => { const [c, t] = pick(COLL.filter((x) => !x[1].includes(' '))); return text(`A group of <b>${t}</b> is called a…`, COLL.filter((x) => x[1] === t).map((x) => x[0]), `${an(c)} <b>${c}</b> of ${t}.`, { hint: 'Type the collective noun' }); },
    // the Great Animal Group Quiz (playful names)
    () => { const [t, c, w] = pick(ANIMAL_QUIZ);
      return mc(`What do you call a group of <b>${t}</b>?`, `${an(c)} ${c}`, w.map((x) => `${an(x)} ${x}`), `${cap(an(c))} <b>${c}</b> of ${t}! Some animal groups have funny traditional names.`); },
  ];

  /* ======================================================================
     5. ABSTRACT & CONCRETE NOUNS (+ proper/common from the notebook)
     ====================================================================== */
  const ABSTRACT = ['love', 'happiness', 'fear', 'courage', 'friendship', 'anger', 'hope', 'kindness', 'freedom', 'honesty', 'bravery', 'joy', 'sadness', 'idea', 'knowledge', 'patience', 'peace', 'luck', 'childhood', 'excitement', 'surprise', 'pride', 'trust', 'truth', 'memory', 'beauty', 'boredom', 'jealousy', 'loneliness', 'curiosity'];
  const CONCRETE = ['table', 'dog', 'apple', 'scarf', 'hedgehog', 'pencil', 'river', 'teacher', 'cake', 'ball', 'fireworks', 'house', 'snow', 'vase', 'bridge', 'cat', 'tricycle', 'pool', 'uniform', 'cupcake', 'newspaper', 'bicycle', 'window', 'tree', 'shoe', 'sandwich', 'train', 'frog', 'glasses', 'perfume', 'music'];
  const ABS_SENT = [
    ['Tom felt great happiness when he won the race.', 'happiness', ['Tom', 'race', 'won']],
    ['Her kindness made everyone smile.', 'kindness', ['everyone', 'smile', 'her']],
    ['The firefighter showed great courage.', 'courage', ['firefighter', 'great', 'showed']],
    ['Our friendship is very important to me.', 'friendship', ['important', 'me', 'very']],
    ['I have a brilliant idea!', 'idea', ['brilliant', 'have', 'I']],
    ['The boy ran away in fear.', 'fear', ['boy', 'ran', 'away']],
    ['The children shouted with excitement.', 'excitement', ['children', 'shouted', 'with']],
    ['Honesty is very important.', 'honesty', ['very', 'important', 'is']],
    ['Gemma felt sadness when the holiday ended.', 'sadness', ['Gemma', 'holiday', 'ended']],
    ['The old man shared his knowledge with the pupils.', 'knowledge', ['man', 'pupils', 'old']],
    ['My grandma has a lot of patience.', 'patience', ['grandma', 'lot', 'my']],
    ['The cat looked at the box with curiosity.', 'curiosity', ['cat', 'box', 'looked']],
    ['Mum gave me a hug full of love.', 'love', ['Mum', 'hug', 'gave']],
  ];
  const CON_SENT = [
    ['Gemma wrapped her scarf tightly with pride.', 'scarf', ['pride', 'tightly', 'wrapped']],
    ['The hedgehog showed no fear.', 'hedgehog', ['fear', 'showed', 'no']],
    ['Brenda received an antique vase with joy.', 'vase', ['joy', 'antique', 'received']],
    ['With great courage, the knight opened the door.', 'door', ['courage', 'great', 'opened']],
    ['The teacher read the story with excitement.', 'story', ['excitement', 'read', 'with']],
  ];
  const PROPER = ['Gemma', 'October', 'James', 'Amy', 'Harry', 'Belfast', 'Halloween', 'Luke', 'England', 'Big Ben', 'John', 'Wales', 'Monday', 'Paris', 'Louis'];
  const COMMON = ['scarf', 'neck', 'woods', 'winter', 'hedgehogs', 'caterpillars', 'beetles', 'earthworms', 'cousins', 'fireworks', 'bridge', 'town', 'cat', 'boy', 'girl'];
  const ABS_TIP = 'A <b>concrete noun</b> is something you can see, touch, hear, smell or taste. An <b>abstract noun</b> is an idea or feeling — you can’t touch it.';

  const nounGens = [
    () => { const abs = Math.random() < 0.5; const w = pick(abs ? ABSTRACT : CONCRETE);
      return mc(`Is <b>${w}</b> an abstract or a concrete noun?`, abs ? 'abstract' : 'concrete', [abs ? 'concrete' : 'abstract'], ABS_TIP, { choicesFixed: ['abstract', 'concrete'] }); },
    () => { const w = pick(ABSTRACT); return mc('Which of these is an <b>abstract</b> noun?', w, shuffle(CONCRETE).slice(0, 3), `<b>${w}</b> is an idea or feeling. ${ABS_TIP}`); },
    () => { const w = pick(CONCRETE); return mc('Which of these is a <b>concrete</b> noun?', w, shuffle(ABSTRACT).slice(0, 3), `You can see or touch a <b>${w}</b>. ${ABS_TIP}`); },
    () => { const [s, a, wr] = pick(ABS_SENT); return mc(`Find the <b>abstract noun</b>:<span class="sentence">${s}</span>`, a, wr, `<b>${a}</b> is a feeling or idea — you can’t touch it.`); },
    () => { const [s, a, wr] = pick(CON_SENT); return mc(`Find the <b>concrete noun</b>:<span class="sentence">${s}</span>`, a, wr, `You can see and touch a <b>${a}</b>.`); },
    () => { const prop = Math.random() < 0.5; const w = pick(prop ? PROPER : COMMON);
      return mc(`Is <b>${w}</b> a proper noun or a common noun?`, prop ? 'proper noun' : 'common noun', [prop ? 'common noun' : 'proper noun'],
        'A <b>proper noun</b> is the name of a particular person, place, day, month or festival and starts with a <b>capital letter</b>. A <b>common noun</b> is an ordinary thing.', { choicesFixed: ['proper noun', 'common noun'] }); },
    () => { const SETS = [
        ['The boy crossed the bridge.', 'bridge', ['crossed', 'the', 'quickly']],
        ['They live in a big, beautiful house.', 'house', ['big', 'beautiful', 'live']],
        ['John loves watching the cat.', 'cat', ['loves', 'watching', 'the']],
        ['The mountaintops are covered in sparkling snow.', 'snow', ['sparkling', 'covered', 'are']],
        ['Mark eats his dinner quickly.', 'dinner', ['eats', 'quickly', 'his']],
      ]; const [s, n, w] = pick(SETS);
      return mc(`Which word is a <b>noun</b>?<span class="sentence">${s}</span>`, n, w, `A <b>noun</b> is a person, animal, place, thing or idea. A verb is an action; an adjective describes.`); },
  ];

  /* ======================================================================
     6. NEGATIVE SENTENCES (past)
     ====================================================================== */
  // [subject, past verb, base verb, rest]
  const NEG_DID = [
    ['Mr Bean', 'placed', 'place', 'a newspaper on the grass.'], ['He', 'had', 'have', 'a bottle of Coca-Cola.'],
    ['An electric bicycle', 'passed', 'pass', 'by.'], ['He', 'placed', 'place', 'a sweet on top of the cupcake.'],
    ['A man', 'tried', 'try', 'to steal his Mercedes.'], ['I', 'went', 'go', 'to school.'],
    ['Mark', 'ate', 'eat', 'his dinner quickly.'], ['We', 'went', 'go', 'to the market.'],
    ['They', 'thought', 'think', 'about all the prizes.'], ['She', 'wrote', 'write', 'a letter to her grandma.'],
    ['The dog', 'chased', 'chase', 'the cat.'], ['We', 'played', 'play', 'football in the park.'],
    ['Louis', 'watched', 'watch', 'a film on Friday.'], ['The children', 'sang', 'sing', 'a song.'],
    ['My dad', 'drove', 'drive', 'to work.'], ['The baby', 'cried', 'cry', 'all night.'],
    ['I', 'saw', 'see', 'a fox in the garden.'], ['Harry', 'caught', 'catch', 'the train.'],
    ['We', 'swam', 'swim', 'in the sea.'], ['Lisa', 'wore', 'wear', 'a sleeveless T-shirt.'],
    ['Tom', 'broke', 'break', 'the window.'], ['The cat', 'drank', 'drink', 'all the milk.'],
    ['She', 'bought', 'buy', 'a new bike.'], ['They', 'visited', 'visit', 'Big Ben.'],
    ['The teacher', 'told', 'tell', 'a funny story.'], ['The boy', 'found', 'find', 'a coin.'],
    ['I', 'lost', 'lose', 'my pencil case.'], ['Gemma', 'liked', 'like', 'the movie.'],
    ['You', 'did', 'do', 'your homework.'], ['Ron', 'gave', 'give', 'Harry a chocolate frog.'],
  ];
  // [subject, was/were, rest]
  const NEG_BE = [
    ['The frog', 'was', 'made of plastic.'], ['The boys', 'were', 'wearing a uniform.'],
    ['The wizard on the card', 'was', 'called Harry.'], ['Harry’s glasses', 'were', 'square.'],
    ['The boys', 'were', 'brothers.'], ['The train', 'was', 'in the countryside.'],
    ['She', 'was', 'tired yesterday.'], ['They', 'were', 'at the park.'], ['It', 'was', 'cold.'],
    ['We', 'were', 'late for school.'], ['The film', 'was', 'scary.'], ['My shoes', 'were', 'muddy.'],
  ];
  const NEG_TIP = 'To make the past negative: <b>didn’t + the base verb</b> (no -ed!). Example: I went → I <b>didn’t go</b>.';
  const BE_TIP = 'With was/were, just add <b>n’t</b>: was → <b>wasn’t</b>, were → <b>weren’t</b>. No “didn’t”!';

  const negGens = [
    () => { const [s, v, b, r] = pick(NEG_DID); const S = s;
      return mc(`Make it negative:<span class="sentence">${S} ${v} ${r}</span>`, `${S} didn’t ${b} ${r}`,
        [`${S} didn’t ${v} ${r}`, `${S} not ${v} ${r}`, `${S} doesn’t ${b} ${r}`, `${S} wasn’t ${b} ${r}`].filter((x) => x !== `${S} didn’t ${b} ${r}`), NEG_TIP, { list: true }); },
    () => { const [s, v, b, r] = pick(NEG_DID); const S = s;
      return text(`Make it negative:<span class="sentence">${S} ${v} ${r}</span>`, [`${S} didn't ${b} ${r}`], NEG_TIP + `<br>→ ${S} didn’t ${b} ${r}`, { mode: 'sentence', hint: 'Write the whole sentence', long: true }); },
    () => { const [s, v, b, r] = pick(NEG_DID); const S = s;
      return text(`${S} ${v} ${r}<span class="sentence">${S} didn’t <span class="blank">______</span> ${r}</span>`, b, NEG_TIP + ` ${v} → didn’t <b>${b}</b>.`, { hint: 'Type the missing verb' }); },
    () => { const [s, be, r] = pick(NEG_BE); const neg = be === 'was' ? 'wasn’t' : 'weren’t';
      return mc(`Make it negative:<span class="sentence">${s} ${be} ${r}</span>`, `${s} ${neg} ${r}`,
        [`${s} didn’t ${be} ${r}`, `${s} didn’t be ${r}`, `${s} ${be === 'was' ? 'weren’t' : 'wasn’t'} ${r}`], BE_TIP, { list: true }); },
    () => { const [s, be, r] = pick(NEG_BE); const neg = be === 'was' ? "wasn't" : "weren't";
      return text(`Make it negative:<span class="sentence">${s} ${be} ${r}</span>`, [`${s} ${neg} ${r}`], BE_TIP + `<br>→ ${s} ${neg.replace("'", '’')} ${r}`, { mode: 'sentence', hint: 'Write the whole sentence', long: true }); },
    () => { const [s, v, b, r] = pick(NEG_DID); const S = s; const ok = Math.random() < 0.5;
      const shown = ok ? `${S} didn’t ${b} ${r}` : `${S} didn’t ${v} ${r}`;
      if (v === b) return mc(`Make it negative:<span class="sentence">${S} ${v} ${r}</span>`, `${S} didn’t ${b} ${r}`, [`${S} not ${v} ${r}`, `${S} doesn’t ${b} ${r}`], NEG_TIP, { list: true });
      return mc(`Is this negative sentence correct?<span class="sentence">${shown}</span>`, ok ? 'Yes' : 'No', [ok ? 'No' : 'Yes'], NEG_TIP + ` → ${S} didn’t <b>${b}</b> ${r}`, { choicesFixed: ['Yes', 'No'] }); },
  ];

  /* ======================================================================
     7. READING COMPREHENSION (SRA-style, original passages)
     ====================================================================== */
  const PASSAGES = [
    { title: 'The Lighthouse Cat', text:
`<p>On a rocky island far from the coast stood a tall white lighthouse. Mrs Pembrook, the lighthouse keeper, lived there with a ginger cat called Biscuit.</p>
<p>Every evening, Mrs Pembrook climbed the 120 steps to switch on the great lamp. Biscuit always followed her, his tail held high like a flag.</p>
<p>One stormy night, the lamp flickered and went out. Mrs Pembrook could not find her torch in the dark. Suddenly, Biscuit meowed loudly from the corner. There, under an old blanket, was the torch! Mrs Pembrook quickly fixed the lamp, and its bright beam swept across the waves just in time to guide a small fishing boat safely home.</p>
<p>The next morning, the fishermen brought Biscuit a fresh fish as a thank-you present.</p>`,
      qs: [
        ['Where was the lighthouse?', 'On a rocky island', ['In a busy town', 'On top of a mountain', 'Next to a school']],
        ['Why did the lamp go out?', 'There was a storm', ['Biscuit broke it', 'Mrs Pembrook forgot it', 'The fishermen turned it off']],
        ['How did Biscuit help?', 'He found the torch', ['He fixed the lamp', 'He caught a fish', 'He rang a bell']],
        ['Why did the fishermen give Biscuit a fish?', 'To say thank you', ['Because he was hungry', 'Because it was his birthday', 'Because they had too many']],
        ['The word <b>flickered</b> means…', 'went on and off quickly', ['became very hot', 'made a loud noise', 'turned blue']],
      ] },
    { title: 'All About Hedgehogs', text:
`<p>Hedgehogs are small, spiny mammals. They have about 5,000 sharp spines on their backs. When a hedgehog is frightened, it rolls into a tight ball so that only its spines can be seen.</p>
<p>Hedgehogs are nocturnal, which means they sleep during the day and come out at night to look for food. They eat caterpillars, beetles and earthworms.</p>
<p>In October, hedgehogs eat as much as they can to gain weight. This is because they hibernate during the winter. They build a nest of leaves and sleep until spring, when the weather is warm again and there is plenty of food.</p>
<p>You can help hedgehogs by leaving a small gap under your garden fence so they can travel from garden to garden.</p>`,
      qs: [
        ['What does a hedgehog do when it is frightened?', 'It rolls into a ball', ['It runs up a tree', 'It hides in water', 'It makes a loud noise']],
        ['<b>Nocturnal</b> animals…', 'are active at night', ['sleep all winter', 'live in water', 'eat only plants']],
        ['Why do hedgehogs eat a lot in October?', 'To get ready to hibernate', ['Because it is cold', 'Because they are bored', 'To grow more spines']],
        ['Which of these do hedgehogs eat?', 'Beetles', ['Bananas', 'Bread', 'Grass']],
        ['How can people help hedgehogs?', 'Leave a gap under the fence', ['Give them milk', 'Keep them as pets', 'Wake them up in winter']],
      ] },
    { title: 'The Great Cake Disaster', text:
`<p>It was Dad’s birthday, and Léa and her brother Tom wanted to bake him a surprise cake. They waited until Dad went to the shops, then they ran into the kitchen.</p>
<p>Tom mixed the butter and sugar while Léa cracked the eggs. Unfortunately, Léa used salt instead of sugar for the icing! They didn’t notice because both were white.</p>
<p>When Dad came home, they shouted, “Happy birthday!” Dad smiled and took a big bite. His face turned bright red, but he kept chewing. “Delicious,” he said bravely, drinking a whole glass of water.</p>
<p>Later, Léa tasted the icing herself. “Yuck!” she cried. Everyone laughed until their tummies hurt. It was the best birthday ever.</p>`,
      qs: [
        ['Why did the children bake a cake?', 'It was Dad’s birthday', ['They were hungry', 'It was a school project', 'Mum asked them to']],
        ['What mistake did Léa make?', 'She used salt instead of sugar', ['She burnt the cake', 'She dropped the eggs', 'She forgot the butter']],
        ['Why didn’t they notice the mistake?', 'Salt and sugar are both white', ['The kitchen was dark', 'Tom was not looking', 'They were in a hurry']],
        ['Why did Dad say “Delicious”?', 'He didn’t want to upset the children', ['He really loved salt', 'He did not taste the cake', 'He was joking with Mum']],
        ['How did the family feel at the end?', 'Happy', ['Angry', 'Scared', 'Bored']],
      ] },
    { title: 'The Octopus', text:
`<p>The octopus is one of the cleverest animals in the sea. It has eight long arms covered in suckers, which it uses to touch, taste and grab things.</p>
<p>An octopus has no bones, so it can squeeze through tiny holes. It can also change colour in less than a second to hide from enemies. If a shark comes close, the octopus may squirt a cloud of dark ink and swim away quickly.</p>
<p>Scientists have watched octopuses open jars to get food inside, and some have even escaped from their tanks at night! An octopus also has three hearts and blue blood.</p>`,
      qs: [
        ['How many arms does an octopus have?', 'Eight', ['Six', 'Ten', 'Three']],
        ['Why can an octopus squeeze through tiny holes?', 'It has no bones', ['It is very small', 'It has suckers', 'It has three hearts']],
        ['What does an octopus do when a shark comes close?', 'It squirts ink and swims away', ['It fights the shark', 'It hides in a jar', 'It sings loudly']],
        ['Which sentence shows that octopuses are clever?', 'They can open jars', ['They have blue blood', 'They live in the sea', 'They have eight arms']],
        ['What is this text mainly about?', 'Interesting facts about octopuses', ['How to catch an octopus', 'A story about a shark', 'How to keep a pet fish']],
      ] },
    { title: 'The Lost Kite', text:
`<p>Sam had a bright red kite with a long yellow tail. Every Saturday, he flew it in the park with his grandpa.</p>
<p>One windy afternoon, a strong gust tore the string from Sam’s hands. The kite flew higher and higher until it landed in the top of an enormous oak tree. Sam felt like crying.</p>
<p>“Don’t worry,” said Grandpa. “Let’s ask for help.” A park gardener came with a very long ladder. Carefully, she climbed up and brought the kite down. It had a small hole, but Grandpa fixed it with some tape.</p>
<p>The next Saturday, Sam tied the string around his wrist. “Now you can’t escape!” he laughed.</p>`,
      qs: [
        ['Who did Sam fly his kite with?', 'His grandpa', ['His sister', 'His teacher', 'His dog']],
        ['Where did the kite land?', 'At the top of a tree', ['In a pond', 'On a roof', 'In the road']],
        ['The word <b>enormous</b> means…', 'very big', ['very old', 'very small', 'very green']],
        ['How did Sam feel when the kite was stuck?', 'Sad', ['Excited', 'Proud', 'Sleepy']],
        ['Why did Sam tie the string around his wrist?', 'So the kite could not fly away again', ['To make it look nice', 'Because Grandpa told him to', 'Because the string was too long']],
      ] },
    { title: 'A Letter from Camp', text:
`<p>Dear Mum and Dad,</p>
<p>Camp is brilliant! On Monday we went canoeing on the lake. I fell in the water, but my life jacket kept me safe and everyone cheered when I climbed back in.</p>
<p>On Tuesday we walked to the top of Bramble Hill. It took three hours and my legs were very tired, but the view was amazing. We could see the sea!</p>
<p>Tonight we are having a campfire and toasting marshmallows. I miss you and the dog, but I don’t want to come home yet!</p>
<p>Love from Jack</p>`,
      qs: [
        ['Who wrote this letter?', 'Jack', ['Mum', 'Dad', 'The camp teacher']],
        ['What happened on Monday?', 'Jack fell in the lake', ['Jack climbed a hill', 'Jack lost his jacket', 'Jack saw the sea']],
        ['How long did the walk to Bramble Hill take?', 'Three hours', ['Three days', 'One hour', 'Ten minutes']],
        ['How does Jack feel about camp?', 'He is enjoying it', ['He wants to go home', 'He is frightened', 'He is bored']],
        ['What will they do tonight?', 'Have a campfire', ['Go canoeing', 'Watch a film', 'Walk up a hill']],
      ] },
  ];

  function readingBuild(n) {
    const per = 4;
    const ps = shuffle(PASSAGES).slice(0, Math.ceil(n / per));
    const out = [];
    ps.forEach((p) => {
      shuffle(p.qs).slice(0, per).forEach(([q, a, w]) => out.push(mc(q, a, w, 'Look back at the text — the answer is in there!', { passage: { title: p.title, text: p.text }, list: true })));
    });
    return out.slice(0, n);
  }

  /* ======================================================================
     Writing prompts (not scored)
     ====================================================================== */
  const PROMPTS = [
    'You wake up one morning and you are the size of an ant. What happened next?',
    'A dragon landed in the school playground at break time. Tell the story.',
    'You found a mysterious key in your garden. What did it open?',
    'Your pet started talking to you yesterday. What did it say?',
    'You spent a whole day invisible. What did you do?',
    'A hedgehog knocked on your door and asked for help. Write the story.',
    'You opened a door in your house that you had never seen before. Where did it lead?',
    'One night, the toys in your room came to life. What happened?',
    'You won a ticket to travel to the Moon. Describe your trip.',
    'A storm blew your kite all the way to another country. Tell the story of your adventure.',
    'You were shipwrecked on a desert island with your best friend. What did you do?',
    'Your teacher turned into a frog in the middle of a lesson! What happened next?',
    'You found a magic paintbrush. Everything you painted became real.',
    'You were the first person to discover a new animal in the jungle. Describe it.',
    'The lighthouse lamp went out during a storm, and only you could fix it. Tell the story.',
  ];

  /* ======================================================================
     Topics
     ====================================================================== */
  const T = (id, title, tag, blurb, rules, gens) =>
    ({ id, title, tag, blurb, rules, build: (n) => draw(gens, n) });

  const topics = [
    T('past', 'Simple past', '-ed', 'Regular & irregular verbs, was/were',
      `<ul>
        <li><b>Regular verbs</b> add <b>-ed</b>: walk → walked, play → played.</li>
        <li>Ends in <b>e</b> → add <b>-d</b>: like → liked, smile → smiled.</li>
        <li>Short verb, one vowel + one consonant → <b>double</b> it: stop → stopped, hug → hugged, travel → travelled.</li>
        <li>Consonant + <b>y</b> → <b>-ied</b>: cry → cried, carry → carried. (But play → played!)</li>
        <li><b>Irregular verbs</b> change completely: go → went, eat → ate, see → saw, think → thought.</li>
        <li>Some don’t change at all: put → put, hit → hit, cut → cut.</li>
        <li><b>was</b> with I/he/she/it · <b>were</b> with you/we/they.</li>
      </ul>`, pastGens),
    T('plural', 'Plural nouns', '-s', '-s, -es, -ves, -ies and irregulars',
      `<ul>
        <li>Most nouns: add <b>-s</b> → car → cars.</li>
        <li>Ends in <b>s, ch, sh, x, z</b>: add <b>-es</b> → bus → buses, match → matches, box → boxes.</li>
        <li>Ends in <b>f / fe</b>: → <b>-ves</b> → leaf → leaves, knife → knives. (Except roof → roofs, cliff → cliffs.)</li>
        <li>Vowel + y: add <b>-s</b> → day → days, key → keys.</li>
        <li>Consonant + y: → <b>-ies</b> → city → cities, baby → babies.</li>
        <li>Consonant + o: <b>-es</b> → tomato → tomatoes, hero → heroes. (Except piano → pianos, photo → photos.)</li>
        <li>Irregular: man → men, child → children, foot → feet, tooth → teeth, mouse → mice, person → people.</li>
        <li>No change: sheep, deer, fish, series, species.</li>
      </ul>`, pluralGens),
    T('punct', 'Punctuation', '.?!', 'Full stops, capitals, ? and !',
      `<table class="rules-table">
        <tr><th>Type</th><th>Also called</th><th>Ends with</th><th>Example</th></tr>
        <tr><td>Statement</td><td>declarative</td><td><b>.</b></td><td>I went to the pool with my friend.</td></tr>
        <tr><td>Question</td><td>interrogative</td><td><b>?</b></td><td>Where did you go on holiday?</td></tr>
        <tr><td>Command</td><td>imperative</td><td><b>.</b> or <b>!</b></td><td>Stand up straight!</td></tr>
        <tr><td>Exclamation</td><td>exclamatory</td><td><b>!</b></td><td>What a beautiful painting!</td></tr>
      </table>
      <p><b>Capital letters</b> at the start of every sentence, for <b>I</b>, and for names of people, places, days, months and festivals (Gemma, Belfast, Monday, October, Halloween).</p>`, punctGens),
    T('coll', 'Collective nouns', 'flock', 'Words for groups',
      `<p>A <b>collective noun</b> is a word for a <b>group</b> of people, animals or things.</p>
      <ul class="cols">
        <li>a <b>flock</b> of sheep / birds</li><li>a <b>herd</b> of cows</li><li>a <b>pack</b> of wolves</li><li>a <b>swarm</b> of bees</li>
        <li>a <b>school</b> of fish</li><li>a <b>pride</b> of lions</li><li>a <b>pod</b> of dolphins</li><li>a <b>litter</b> of puppies</li>
        <li>a <b>gaggle</b> of geese</li><li>a <b>colony</b> of ants</li><li>a <b>troop</b> of monkeys</li><li>a <b>team</b> of players</li>
        <li>a <b>choir</b> of singers</li><li>a <b>crowd</b> of people</li><li>a <b>fleet</b> of ships</li><li>a <b>crew</b> of sailors</li>
        <li>a <b>bunch</b> of grapes</li><li>a <b>bouquet</b> of flowers</li><li>a <b>deck</b> of cards</li><li>a <b>band</b> of musicians</li>
      </ul>
      <p><b>Funny animal groups</b> (old, playful names):</p>
      <ul class="cols">
        <li>a <b>murder</b> of crows</li><li>a <b>parliament</b> of owls</li><li>a <b>flamboyance</b> of flamingos</li><li>a <b>pod</b> of whales</li>
        <li>a <b>shiver</b> of sharks</li><li>a <b>troop</b> or <b>band</b> of gorillas</li><li>a <b>tower</b> of giraffes</li><li>a <b>dazzle</b> of zebras</li>
        <li>a <b>bloat</b> of hippos</li><li>a <b>crash</b> of rhinos</li><li>a <b>sleuth</b> of bears</li><li>a <b>clowder</b> of cats</li>
        <li>a <b>colony</b> (or <b>waddle</b>) of penguins</li><li>a <b>romp</b> of otters</li><li>an <b>ostentation</b> of peacocks</li><li>an <b>army</b> of frogs</li>
        <li>a <b>school</b> or <b>shoal</b> of fish</li>
      </ul>`, collGens),
    T('nouns', 'Abstract & concrete', 'joy', 'Nouns you can touch… or not',
      `<ul>
        <li><b>Concrete noun</b>: something you can <b>see, touch, hear, smell or taste</b> → table, scarf, hedgehog, snow.</li>
        <li><b>Abstract noun</b>: an <b>idea or feeling</b> you can’t touch → love, happiness, courage, fear, friendship.</li>
        <li>Trick: can you put it in a box? Yes → concrete. No → abstract.</li>
        <li><b>Proper noun</b>: a name, with a capital letter → Gemma, Belfast, October, Halloween.</li>
        <li><b>Common noun</b>: an ordinary thing → scarf, neck, woods, winter.</li>
      </ul>`, nounGens),
    T('neg', 'Negative sentences', 'n’t', 'I went → I didn’t go',
      `<ul>
        <li>Use <b>didn’t</b> (did not) + the <b>base verb</b>: I went to school → I <b>didn’t go</b> to school.</li>
        <li>After didn’t, <b>no -ed</b> and no past form: He didn’t <b>place</b> (not “placed”).</li>
        <li><b>was</b> → <b>wasn’t</b> · <b>were</b> → <b>weren’t</b>: The frog wasn’t made of plastic.</li>
        <li>Never “didn’t was”!</li>
      </ul>`, negGens),
    { id: 'reading', title: 'Reading', tag: 'SRA', blurb: 'Short texts + questions',
      rules: `<ul><li>Read the whole text carefully first.</li><li>Then read each question and <b>look back</b> at the text to find the answer.</li><li>Some answers are written in the text. Others you have to <b>work out</b> (why? how did they feel?).</li></ul>`,
      build: readingBuild },
  ];

  return { topics, PROMPTS, shuffle, pick };
})();
