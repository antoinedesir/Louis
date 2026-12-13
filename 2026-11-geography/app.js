/* Southeast Asia map quest. The score only lasts for the current challenge. */
const DATA = [
  { id: 'mm', name: 'Myanmar', capital: 'Naypyidaw', alias: ['Burma'], capitalAlias: ['Nay Pyi Taw', 'Naypyitaw', 'Nay Pyi Daw'] },
  { id: 'th', name: 'Thailand', capital: 'Bangkok' },
  { id: 'la', name: 'Laos', capital: 'Vientiane' },
  { id: 'kh', name: 'Cambodia', capital: 'Phnom Penh' },
  { id: 'vn', name: 'Vietnam', capital: 'Hanoi' },
  { id: 'my', name: 'Malaysia', capital: 'Kuala Lumpur' },
  { id: 'sg', name: 'Singapore', capital: 'Singapore' },
  { id: 'bn', name: 'Brunei', capital: 'Bandar Seri Begawan' },
  { id: 'id', name: 'Indonesia', capital: 'Jakarta' },
  { id: 'ph', name: 'Philippines', capital: 'Manila' },
  { id: 'tl', name: 'Timor-Leste', capital: 'Dili', alias: ['East Timor'] }
];

const $ = id => document.getElementById(id);
const shuffle = values => {
  const a = [...values];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const normalize = text => text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z]/g, '');
let mode = 'mixed', deck = [], index = 0, score = 0, answered = false, misses = [];

function setMessage(text, kind = '') {
  $('feedback').textContent = text;
  $('feedback').className = `feedback ${kind}`;
}
function clearMap() {
  document.querySelectorAll('.country,.smallmark').forEach(node => node.classList.remove('good', 'highlight'));
}
function paint(id, cls) {
  document.querySelectorAll(`[data-id="${id}"].country,[data-id="${id}"].smallmark`).forEach(node => node.classList.add(cls));
}
const expected = q => q.type === 'capital' ? q.country.capital : q.country.name;
const showScore = () => { $('score').textContent = `${score} / ${deck.length}`; };

function start(retryIds) {
  const countries = retryIds ? DATA.filter(d => retryIds.includes(d.id)) : DATA;
  deck = shuffle(countries).map((country, j) => ({ country, type: mode === 'mixed' ? ['locate', 'country', 'capital'][j % 3] : mode }));
  index = 0; score = 0; misses = [];
  show();
}

function show() {
  if (index >= deck.length) return finish();
  answered = false;
  clearMap();
  const q = deck[index], d = q.country;
  $('round').textContent = `Question ${index + 1} of ${deck.length}`;
  $('bar').style.width = `${100 * index / deck.length}%`;
  showScore();
  $('answer-form').hidden = q.type === 'locate';
  $('entry').value = '';
  $('entry').disabled = false;
  $('hint').hidden = false;
  $('skip').hidden = false;
  $('next').hidden = true;
  $('retry-mistakes').hidden = true;
  if (q.type === 'locate') $('question').textContent = `Where is ${d.name}? Tap it on the map.`;
  if (q.type === 'country') { $('question').textContent = 'Which country is highlighted on the map?'; paint(d.id, 'highlight'); }
  if (q.type === 'capital') $('question').textContent = `What is the capital of ${d.name}?`;
  setMessage('Your turn!');
}

function answer(right) {
  if (answered) return;
  answered = true;
  const q = deck[index], d = q.country;
  if (right) {
    score++;
    setMessage(`Well done! ${d.name}, capital: ${d.capital}.`, 'good');
    paint(d.id, 'good');
  } else {
    misses.push(d.id);
    setMessage(`The answer is ${expected(q)}. ${d.name}, capital: ${d.capital}.`, 'bad');
    clearMap();
    paint(d.id, 'highlight');
  }
  showScore();
  $('entry').disabled = true;
  $('hint').hidden = true;
  $('skip').hidden = true;
  $('next').hidden = false;
  $('next').textContent = index === deck.length - 1 ? 'See my result →' : 'Next question →';
  $('next').focus();
}

function finish() {
  clearMap();
  $('round').textContent = 'Challenge complete';
  $('bar').style.width = '100%';
  showScore();
  $('question').textContent = score === deck.length ? 'Perfect score!' : `You scored ${score} out of ${deck.length}.`;
  $('answer-form').hidden = true;
  $('hint').hidden = true;
  $('skip').hidden = true;
  $('next').hidden = true;
  const missed = new Set(misses).size;
  $('retry-mistakes').hidden = missed === 0;
  setMessage(missed ? `Practise the ${missed} ${missed > 1 ? 'countries' : 'country'} you missed, or start again.` : 'You know them all! Try another mode.');
}

$('answer-form').onsubmit = event => {
  event.preventDefault();
  const value = $('entry').value.trim();
  if (answered || !value || index >= deck.length) return;
  const q = deck[index], d = q.country;
  const options = q.type === 'capital' ? [d.capital, ...(d.capitalAlias || [])] : [d.name, ...(d.alias || [])];
  answer(options.some(option => normalize(option) === normalize(value)));
};
document.querySelectorAll('#map [data-id]').forEach(node => {
  node.onclick = () => {
    if (index >= deck.length || answered || deck[index].type !== 'locate') return;
    answer(node.dataset.id === deck[index].country.id);
  };
});
$('hint').onclick = () => {
  const q = deck[index], d = q.country;
  if (q.type === 'locate') setMessage('Hint: look for the shape and the neighbouring countries. You can tap the small dots too.');
  else if (q.type === 'capital') setMessage(`Hint: the capital starts with ${d.capital[0]} and has ${d.capital.split(' ').length} word(s).`);
  else setMessage(`Hint: it starts with ${d.name[0]} and has ${d.name.length} letters.`);
};
$('skip').onclick = () => answer(false);
$('next').onclick = () => { index++; show(); };
$('restart').onclick = () => start();
$('retry-mistakes').onclick = () => start([...new Set(misses)]);
document.querySelectorAll('.tab').forEach(tab => {
  tab.onclick = () => {
    mode = tab.dataset.mode;
    document.querySelectorAll('.tab').forEach(other => {
      other.classList.toggle('active', other === tab);
      if (other === tab) other.setAttribute('aria-current', 'page'); else other.removeAttribute('aria-current');
    });
    start();
  };
});
start();
