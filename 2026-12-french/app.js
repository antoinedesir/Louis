/* Test de français : trois entraînements. Les meilleurs scores restent dans ce navigateur. */
const $ = id => document.getElementById(id);
const el = (tag, cls, text) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text != null) node.textContent = text;
  return node;
};
const shuffle = values => {
  const a = [...values];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const list = text => text.trim().split(/\s+/);

/* ---------- Banques ---------- */
const DOUBLE_SET = new Set(list(DOUBLE));
const PLAIN = [
  ...Object.entries(WORDS).flatMap(([nature, words]) => list(words).map(w => ({ pre: '', target: w, post: '', ok: [nature] }))),
  ...list(DOUBLE).map(w => ({ pre: '', target: w, post: '', ok: ['nom', 'adj'] }))
].filter((item, i, all) => !(item.ok.length === 1 && DOUBLE_SET.has(item.target)) && all.findIndex(o => o.target === item.target) === i);
const CONTEXT = IN_CONTEXT.map(([text, nature]) => {
  const [, pre, target, post] = text.match(/^(.*)\[(.+)\](.*)$/);
  return { pre, target, post, ok: [nature] };
});
const PHRASES = SENTENCES.map(parts => parts.flatMap(([text, role]) => text.split(' ').map(word => ({ word, role }))));
const GN = GROUPS.map(([text, k]) => ({ text, k }));
const CELLS = { ms: 'masculin singulier', mp: 'masculin pluriel', fs: 'féminin singulier', fp: 'féminin pluriel' };
const SYMBOLS = { nom: ['▲', '#141816'], verbe: ['●', '#c4342b'], adj: ['▲', '#2456a8'] };

const GAMES = {
  nature: {
    title: 'La nature des mots', size: 15, unit: 'Mot',
    deal: () => shuffle([...shuffle(PLAIN).slice(0, 7), ...shuffle(CONTEXT).slice(0, 8)])
  },
  phrase: { title: 'Verbe, sujet, complément', size: 8, unit: 'Phrase', deal: () => shuffle(PHRASES).slice(0, 8) },
  genre: { title: 'Genre et nombre', size: 12, unit: 'Groupe', deal: () => shuffle(GN).slice(0, 12) }
};

/* ---------- État ---------- */
const BEST_KEY = 'louis-french-best-v1';
let game = null, deck = [], index = 0, score = 0, mistakes = [], full = true;

const readBest = () => { try { return JSON.parse(localStorage.getItem(BEST_KEY)) || {}; } catch (_) { return {}; } };
function showBest() {
  const best = readBest();
  for (const name in GAMES) $(`best-${name}`).textContent = best[name] != null ? `Meilleur score : ${best[name]} / ${GAMES[name].size}` : '';
}

function goHome() {
  $('home').hidden = false;
  $('play').hidden = true;
  document.body.classList.remove('playing');
  showBest();
}

function start(name, items) {
  game = name;
  full = !items;
  deck = items ? shuffle(items) : GAMES[name].deal();
  index = 0; score = 0; mistakes = [];
  $('home').hidden = true;
  $('play').hidden = false;
  document.body.classList.add('playing');
  $('finished').hidden = true;
  $('stage').hidden = false;
  $('play-heading').textContent = GAMES[name].title;
  if (name === 'genre') playGenre(); else showItem();
  window.scrollTo({ top: 0 });
}

function header(done, label) {
  $('round').textContent = label;
  $('score').textContent = `${score} / ${deck.length}`;
  $('bar').style.width = `${100 * done / deck.length}%`;
}
function feedback(text, kind) {
  $('feedback').textContent = text || '';
  $('feedback').className = `feedback ${kind || ''}`;
}

function showItem() {
  if (index >= deck.length) return finish();
  header(index, `${GAMES[game].unit} ${index + 1} sur ${deck.length}`);
  feedback('');
  $('check').hidden = true;
  $('next').hidden = true;
  $('next').textContent = index === deck.length - 1 ? 'Voir mon résultat →' : 'Suite →';
  $('stage').replaceChildren();
  if (game === 'nature') playNature(deck[index]); else playPhrase(deck[index]);
}

function settle(right, item, message) {
  if (right) score++; else mistakes.push(item);
  header(index + 1, $('round').textContent);
  feedback(message, right ? 'good' : 'bad');
  $('check').hidden = true;
  $('next').hidden = false;
  $('next').focus();
}

function finish() {
  $('stage').hidden = true;
  $('check').hidden = true;
  $('next').hidden = true;
  feedback('');
  $('finished').hidden = false;
  $('bar').style.width = '100%';
  $('round').textContent = 'Terminé';
  $('score').textContent = `${score} / ${deck.length}`;
  const praise = score === deck.length ? 'Parfait ! ' : score >= deck.length * .8 ? 'Bravo ! ' : '';
  $('final-score').textContent = `${praise}${score} sur ${deck.length}`;
  $('retry-mistakes').hidden = mistakes.length === 0;
  if (!full) { $('best').textContent = 'Tu peux rejouer une partie complète quand tu veux.'; return; }
  const best = readBest();
  best[game] = Math.max(score, best[game] || 0);
  try { localStorage.setItem(BEST_KEY, JSON.stringify(best)); } catch (_) {}
  $('best').textContent = `Meilleur score : ${best[game]} / ${GAMES[game].size} (sur cet appareil).`;
}

/* ---------- 1 · Nature des mots ---------- */
function playNature(item) {
  const stage = $('stage');
  const inContext = item.pre || item.post;
  stage.append(el('p', 'help', inContext ? 'Quelle est la nature du mot surligné ?' : 'Quelle est la nature de ce mot ?'));
  const word = el('p', 'word');
  if (inContext) word.append(el('span', 'rest', item.pre), el('mark', '', item.target), el('span', 'rest', item.post));
  else word.textContent = item.target;
  stage.append(word);

  const rows = [el('div', 'choices c3'), el('div', 'choices c2')];
  const buttons = {};
  Object.entries(NATURES).forEach(([key, nature], i) => {
    const button = el('button', 'button');
    button.type = 'button';
    if (SYMBOLS[key]) {
      const sym = el('span', 'sym', SYMBOLS[key][0]);
      sym.style.color = SYMBOLS[key][1];
      sym.setAttribute('aria-hidden', 'true');
      button.append(sym);
    }
    button.append(el('span', '', nature.label));
    button.onclick = () => {
      const right = item.ok.includes(key);
      for (const k in buttons) {
        buttons[k].disabled = true;
        if (item.ok.includes(k)) buttons[k].classList.add('right');
      }
      if (!right) button.classList.add('wrong');
      const names = item.ok.map(k => NATURES[k].label.toLowerCase());
      const answer = item.ok.length > 1
        ? `« ${item.target} » peut être un ${names.join(' ou un ')}.`
        : `« ${item.target} » : ${names[0]}. ${NATURES[item.ok[0]].tip}`;
      settle(right, item, `${right ? 'Bravo ! ' : ''}${answer}`);
    };
    buttons[key] = button;
    rows[i < 3 ? 0 : 1].append(button);
  });
  stage.append(...rows);
}

/* ---------- 2 · Verbe, sujet, complément ---------- */
const ROLES = { V: 'Verbe conjugué', S: 'Sujet', C: 'Complément déplaçable' };
let pen = 'V';

function playPhrase(tokens) {
  const stage = $('stage');
  stage.append(el('p', 'help', 'Choisis une couleur, puis touche les mots. Attention : il peut y avoir zéro, un ou deux compléments déplaçables.'));
  const pens = el('div', 'pens');
  const penButtons = [...Object.entries(ROLES), ['', 'Gomme']].map(([role, label]) => {
    const button = el('button', 'pen', label);
    button.type = 'button';
    button.dataset.role = role;
    button.onclick = () => { pen = role; refreshPens(); };
    pens.append(button);
    return button;
  });
  const refreshPens = () => penButtons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.role === pen)));
  refreshPens();

  const marks = tokens.map(() => '');
  const sentence = el('p', 'sentence');
  const tokButtons = tokens.map((token, i) => {
    const button = el('button', 'tok', token.word);
    button.type = 'button';
    button.onclick = () => {
      marks[i] = marks[i] === pen ? '' : pen;
      button.className = `tok ${marks[i]}`;
      button.setAttribute('aria-label', marks[i] ? `${token.word} : ${ROLES[marks[i]]}` : token.word);
    };
    sentence.append(button);
    return button;
  });
  stage.append(pens, sentence);

  $('check').hidden = false;
  $('check').onclick = () => {
    if (!marks.some(Boolean)) return feedback('Colorie d’abord le verbe, le sujet et les compléments déplaçables.', 'bad');
    const right = tokens.every((token, i) => token.role === marks[i]);
    tokButtons.forEach((button, i) => {
      button.disabled = true;
      if (tokens[i].role !== marks[i]) button.classList.add('miss');
    });
    penButtons.forEach(b => { b.disabled = true; });
    if (!right) {
      stage.append(el('p', 'correction-label', 'Correction'));
      const fixed = el('p', 'sentence');
      tokens.forEach(token => fixed.append(el('span', `tok ${token.role}`, token.word)));
      stage.append(fixed);
    }
    const part = role => tokens.filter(t => t.role === role).map(t => t.word).join(' ').replace(/[.,]$/, '');
    const hasC = tokens.some(t => t.role === 'C');
    settle(right, tokens, right
      ? `Bravo ! Le verbe est « ${part('V')} », le sujet « ${part('S')} »${hasC ? '' : ', et il n’y a pas de complément déplaçable'}.`
      : `Pas tout à fait. Regarde la correction : rouge = verbe conjugué, bleu = sujet, vert = complément déplaçable${hasC ? '' : ' (ici, il n’y en a pas)'}.`);
  };
}

/* ---------- 3 · Genre et nombre ---------- */
function playGenre() {
  const stage = $('stage');
  stage.replaceChildren();
  $('check').hidden = true;
  $('next').hidden = true;
  feedback('');
  let placed = 0, selected = null, drag = null, justDragged = false;
  const missed = new Set();
  const update = () => header(placed, `${placed} sur ${deck.length} groupes rangés`);
  update();

  stage.append(el('p', 'help', 'Glisse chaque groupe nominal dans la bonne case (ou touche le groupe, puis la case). Cherche d’abord le nom principal.'));
  const pool = el('div', 'pool');
  const grid = el('div', 'grid');
  const cells = {};
  const addCell = key => {
    const cell = el('div', 'cell');
    cell.dataset.k = key;
    cell.tabIndex = 0;
    cell.setAttribute('role', 'button');
    cell.setAttribute('aria-label', CELLS[key]);
    cell.onclick = () => { if (selected) place(selected.chip, selected.item, cell); };
    cell.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cell.onclick(); } };
    cells[key] = cell;
    return cell;
  };
  grid.append(el('div'), el('div', 'head', 'Singulier'), el('div', 'head', 'Pluriel'),
    el('div', 'head side', 'Masculin'), addCell('ms'), addCell('mp'),
    el('div', 'head side', 'Féminin'), addCell('fs'), addCell('fp'));

  const select = (chip, item) => {
    if (selected) selected.chip.classList.remove('selected');
    selected = chip && selected?.chip !== chip ? { chip, item } : null;
    if (selected) chip.classList.add('selected');
    Object.values(cells).forEach(c => c.classList.toggle('ready', !!selected));
  };
  const cellAt = (x, y) => document.elementsFromPoint(x, y).find(node => node.classList && node.classList.contains('cell'));
  const clearOver = () => Object.values(cells).forEach(c => c.classList.remove('over'));

  function place(chip, item, cell) {
    select(null);
    if (cell.dataset.k !== item.k) {
      if (!missed.has(item)) { missed.add(item); mistakes.push(item); }
      chip.classList.remove('shake');
      void chip.offsetWidth;
      chip.classList.add('shake');
      feedback(`« ${item.text} » n’est pas ${CELLS[cell.dataset.k]}. Trouve le nom principal et essaie avec « un » ou « une » devant.`, 'bad');
      return;
    }
    const done = el('span', 'chip placed', item.text);
    cell.append(done);
    chip.remove();
    placed++;
    if (!missed.has(item)) score++;
    feedback(`Oui ! « ${item.text} » est ${CELLS[item.k]}.`, 'good');
    update();
    if (placed === deck.length) setTimeout(finish, 900);
  }

  for (const item of deck) {
    const chip = el('button', 'chip', item.text);
    chip.type = 'button';
    chip.onclick = () => { if (!justDragged) select(chip, item); };
    chip.onpointerdown = e => {
      if (e.button) return;
      drag = { chip, x: e.clientX, y: e.clientY, moved: false };
      try { chip.setPointerCapture(e.pointerId); } catch (_) {}
    };
    chip.onpointermove = e => {
      if (!drag || drag.chip !== chip) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) < 7) return;
      drag.moved = true;
      chip.classList.add('dragging');
      chip.style.transform = `translate(${dx}px, ${dy}px)`;
      clearOver();
      const cell = cellAt(e.clientX, e.clientY);
      if (cell) cell.classList.add('over');
    };
    const end = (e, cancelled) => {
      if (!drag || drag.chip !== chip) return;
      const moved = drag.moved;
      drag = null;
      chip.classList.remove('dragging');
      chip.style.transform = '';
      clearOver();
      if (!moved) return;
      justDragged = true;
      setTimeout(() => { justDragged = false; }, 60);
      const cell = cancelled ? null : cellAt(e.clientX, e.clientY);
      if (cell) place(chip, item, cell);
    };
    chip.onpointerup = e => end(e, false);
    chip.onpointercancel = e => end(e, true);
    pool.append(chip);
  }
  stage.append(pool, grid);
}

/* ---------- Boutons ---------- */
document.querySelectorAll('.card').forEach(card => { card.onclick = () => start(card.dataset.game); });
$('next').onclick = () => { index++; showItem(); };
$('quit').onclick = goHome;
$('to-home').onclick = goHome;
$('restart').onclick = () => start(game);
$('retry-mistakes').onclick = () => start(game, mistakes);
showBest();
