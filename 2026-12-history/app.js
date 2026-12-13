/* The history test has its own local score key. It never calls English score sync. */
const FACTS = [
  { group: 'Les grandes périodes', event: 'Apparition de l’écriture : début de l’Antiquité', date: 'vers -3000', answers: ['-3000', '3000 av jc', '3000 avant jc', 'vers -3000'] },
  { group: 'Les grandes périodes', event: 'Chute de l’Empire romain : début du Moyen Âge', date: '476', answers: ['476'] },
  { group: 'Les grandes périodes', event: 'Découverte de l’Amérique : début des Temps modernes', date: '1492', answers: ['1492'] },
  { group: 'Les grandes périodes', event: 'Révolution française : début de l’époque contemporaine', date: '1789', answers: ['1789'] },
  { group: 'Dates de la République', event: 'Proclamation de la Ire République', date: '1792', answers: ['1792'] },
  { group: 'Dates de la République', event: 'Proclamation de la IIIe République', date: '4 septembre 1870', answers: ['4 septembre 1870', '4/9/1870', '04/09/1870', '4 9 1870'] },
  { group: 'Dates de la République', event: 'Lois Jules Ferry : l’école devient laïque, gratuite et obligatoire', date: '1881–1882', answers: ['1881-1882', '1881-82', '1881 1882'] },
  { group: 'Dates de la République', event: 'Centenaire de la République', date: '1892', answers: ['1892'] },
  { group: 'Dates de la République', event: 'Loi de séparation des Églises et de l’État', date: '1905', answers: ['1905'] },
  { group: 'Dates de la République', event: 'Les femmes obtiennent le droit de vote', date: '1944', answers: ['1944'] },
  { group: 'Dates de la République', event: 'Naissance de la Ve République', date: '1958', answers: ['1958'] },
  { group: 'Les cinq Républiques', event: 'La Ire République', date: '1792–1804', answers: ['1792-1804', '1792 1804'] },
  { group: 'Les cinq Républiques', event: 'La IIe République', date: '1848–1852', answers: ['1848-1852', '1848 1852'] },
  { group: 'Les cinq Républiques', event: 'La IIIe République', date: '1870–1940', answers: ['1870-1940', '1870 1940'] },
  { group: 'Les cinq Républiques', event: 'La IVe République', date: '1946–1958', answers: ['1946-1958', '1946 1958'] },
  { group: 'Les cinq Républiques', event: 'La Ve République', date: 'depuis 1958', answers: ['1958', 'depuis 1958', '1958 a nos jours'] }
];

const $ = id => document.getElementById(id);
const clean = value => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[–—]/g, '-').replace(/[^a-z0-9-]/g, '');
const shuffle = values => [...values].sort(() => Math.random() - .5);
let deck = [], index = 0, score = 0, mistakes = [], answered = false;

function showMode(mode) {
  $('study').hidden = mode !== 'study';
  $('quiz').hidden = mode !== 'quiz';
  for (const name of ['study', 'quiz']) {
    const tab = $(`${name}-tab`);
    tab.classList.toggle('active', name === mode);
    if (name === mode) tab.setAttribute('aria-current', 'page');
    else tab.removeAttribute('aria-current');
  }
}

function makeCards() {
  const cards = $('cards');
  let group = '';
  for (const fact of FACTS) {
    if (fact.group !== group) {
      group = fact.group;
      const heading = document.createElement('h3');
      heading.className = 'group';
      heading.textContent = group;
      cards.append(heading);
    }
    const detail = document.createElement('details');
    const summary = document.createElement('summary');
    summary.textContent = fact.event;
    const date = document.createElement('p');
    date.className = 'date';
    date.textContent = fact.date;
    detail.append(summary, date);
    cards.append(detail);
  }
}

function start(facts = FACTS) {
  deck = shuffle(facts);
  index = 0;
  score = 0;
  mistakes = [];
  showMode('quiz');
  $('finished').hidden = true;
  $('question-area').hidden = false;
  showQuestion();
}

function showQuestion() {
  if (index >= deck.length) return finish();
  answered = false;
  $('round').textContent = `Question ${index + 1} sur ${deck.length}`;
  $('score').textContent = `${score} / ${deck.length}`;
  $('bar').style.width = `${100 * index / deck.length}%`;
  $('question').textContent = deck[index].event;
  $('answer').value = '';
  $('answer').disabled = false;
  $('feedback').textContent = '';
  $('feedback').className = 'feedback';
  $('reveal').hidden = false;
  $('next').hidden = true;
  $('next').textContent = index === deck.length - 1 ? 'Voir mon résultat →' : 'Question suivante →';
  $('answer').focus();
}

function check(revealed = false) {
  if (answered) return;
  const value = $('answer').value.trim();
  if (!revealed && !value) return;
  answered = true;
  const fact = deck[index];
  const right = !revealed && fact.answers.some(answer => clean(answer) === clean(value));
  if (right) score++;
  else mistakes.push(fact);
  $('feedback').textContent = right ? `Bravo ! ${fact.date}` : `La réponse est ${fact.date}.`;
  $('feedback').className = `feedback ${right ? 'good' : 'bad'}`;
  $('score').textContent = `${score} / ${deck.length}`;
  $('answer').disabled = true;
  $('reveal').hidden = true;
  $('next').hidden = false;
  $('next').focus();
}

function finish() {
  $('question-area').hidden = true;
  $('finished').hidden = false;
  $('bar').style.width = '100%';
  $('round').textContent = 'Test terminé';
  $('final-score').textContent = `${score} bonne${score > 1 ? 's' : ''} réponse${score > 1 ? 's' : ''} sur ${deck.length}`;
  $('retry-mistakes').hidden = mistakes.length === 0;
  try {
    if (deck.length === FACTS.length) {
      const best = Math.max(score, Number(localStorage.getItem('louis-history-best-v1')) || 0);
      localStorage.setItem('louis-history-best-v1', String(best));
      $('best').textContent = `Meilleur score sur le test complet : ${best} / ${FACTS.length} (sur cet appareil).`;
    } else $('best').textContent = 'Tu peux refaire le test complet quand tu veux.';
  } catch (_) { $('best').textContent = ''; }
}

makeCards();
$('study-tab').onclick = () => showMode('study');
$('quiz-tab').onclick = () => start();
$('start').onclick = () => start();
$('answer-form').onsubmit = event => { event.preventDefault(); check(); };
$('reveal').onclick = () => check(true);
$('next').onclick = () => { index++; showQuestion(); };
$('retry-mistakes').onclick = () => start(mistakes);
$('restart').onclick = () => start();
