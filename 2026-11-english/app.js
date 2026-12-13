/* ==========================================================================
   Louis · English practice — app
   Hash routes: #/  #/topic/:id  #/quiz/:id  #/progress  #/writing
   Scores are kept in this browser's localStorage.
   ========================================================================== */
(() => {
  const app = document.getElementById('app');
  const N_QUESTIONS = 12;
  const PASS = 0.8;          // 80% = a "high score"
  const STARS_TO_MASTER = 3; // three high scores = topic mastered
  const KEY = 'louis-english-2026-11';

  /* ---------- storage ----------
     db = { profiles: [{id, name}], current: id, sessions: [...], stories: [...] }
     Every record has an id (de-duplication across devices), p (player id) and a `synced` flag.
     The storage key is unchanged from the single-player version so no data is lost. */
  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const LEGACY_PLAYER = { id: 'louis', name: 'Louis' };
  const load = () => {
    let d = null;
    try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    d = d || {};
    d.sessions = d.sessions || []; d.stories = d.stories || [];
    [...d.sessions, ...d.stories].forEach((r) => { if (!r.id) r.id = newId(); });
    if (!Array.isArray(d.profiles)) {
      // Upgrade from the single-player version: everything already saved here is Louis's.
      const legacy = d.sessions.length + d.stories.length > 0;
      d.profiles = legacy ? [{ ...LEGACY_PLAYER }] : [];
      d.current = legacy ? LEGACY_PLAYER.id : null;
    }
    [...d.sessions, ...d.stories].forEach((r) => { if (!r.p) r.p = LEGACY_PLAYER.id; });
    if (!d.profiles.some((p) => p.id === d.current)) d.current = d.profiles[0] ? d.profiles[0].id : null;
    return d;
  };
  const save = (db) => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {} };
  let db = load();
  save(db);

  /* ---------- players ---------- */
  const me = () => db.profiles.find((p) => p.id === db.current) || null;
  const nameOf = (id) => (db.profiles.find((p) => p.id === id) || { name: id }).name;
  const mySessions = () => db.sessions.filter((r) => r.p === db.current);
  const myStories = () => db.stories.filter((r) => r.p === db.current);
  const slug = (name) => name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '').slice(0, 12) || 'player';
  const playerCode = (name) => `${slug(name)}-${Math.random().toString(36).slice(2, 6)}`;
  function addProfile(id, name) {
    if (!db.profiles.some((p) => p.id === id)) db.profiles.push({ id, name });
    db.current = id;
    save(db);
  }

  /* ---------- cross-device sync (see sync.js / sync/apps-script.gs) ---------- */
  const SYNC_LABEL = { none: '', off: 'Not synced · connect', pending: 'Syncing…', ok: 'Synced', offline: 'Can’t reach sync · will retry', bad: 'Sync: wrong family code' };
  let syncState = !Sync.configured ? 'none' : Sync.enabled() ? 'pending' : 'off';
  let lastSync = null, syncing = null, syncAgain = false;
  function setSync(s) {
    syncState = s;
    const el = document.getElementById('sync');
    if (el) { el.textContent = SYNC_LABEL[s]; el.dataset.state = s; }
  }
  function merge(remote) {
    Object.entries(remote.names || {}).forEach(([id, name]) => {
      const p = db.profiles.find((x) => x.id === id);
      if (p && p.name === id) p.name = name; // fill in names for players added by code
    });
    ['sessions', 'stories'].forEach((k) => {
      const byId = new Map(db[k].map((r) => [r.id, r]));
      (remote[k] || []).forEach((r) => {
        if (byId.has(r.id)) byId.get(r.id).synced = true;
        else db[k].push({ ...r, synced: true });
      });
      db[k].sort((a, b) => a.d - b.d);
    });
  }
  function syncNow() {
    if (!Sync.enabled()) return Promise.resolve();
    if (syncing) { syncAgain = true; return syncing; } // run once more when the current sync ends
    setSync('pending');
    syncing = (async () => {
      try {
        const out = [
          ...db.sessions.filter((r) => !r.synced).map((r) => ({ kind: 'session', ...r, title: titleOf(r.t), pname: nameOf(r.p) })),
          ...db.stories.filter((r) => !r.synced).map((r) => ({ kind: 'story', ...r, pname: nameOf(r.p) })),
        ];
        if (out.length) {
          const ok = new Set((await Sync.push(out)).saved);
          [...db.sessions, ...db.stories].forEach((r) => { if (ok.has(r.id)) r.synced = true; });
          save(db);
        }
        const before = db.sessions.length + db.stories.length;
        if (db.profiles.length) merge(await Sync.pull(db.profiles.map((p) => p.id)));
        save(db);
        lastSync = Date.now();
        setSync('ok');
        // refresh the screen if new scores arrived and nobody is in the middle of something
        if (db.sessions.length + db.stories.length !== before && !quiz && ['', '#/', '#/progress', '#/players'].includes(location.hash)) route();
      } catch (e) {
        setSync(e.code === 'code' ? 'bad' : 'offline');
      }
    })().finally(() => {
      // runs after `syncing` is assigned, even when there was nothing to send or fetch
      syncing = null;
      if (syncAgain) { syncAgain = false; syncNow(); }
    });
    return syncing;
  }

  const topics = Q.topics;
  const topicById = Object.fromEntries(topics.map((t) => [t.id, t]));
  const MOCK = { id: 'mock', title: 'Mock test', tag: 'all', blurb: 'A bit of everything, like the real test' };
  const titleOf = (id) => (id === 'mock' ? MOCK : topicById[id] || { title: id }).title;

  const sessionsFor = (id) => mySessions().filter((s) => s.t === id);
  const pct = (s) => Math.round((100 * s.s) / s.n);
  const starsFor = (id) => Math.min(STARS_TO_MASTER, sessionsFor(id).filter((s) => s.s / s.n >= PASS).length);
  const bestFor = (id) => { const ss = sessionsFor(id); return ss.length ? Math.max(...ss.map(pct)) : null; };
  const readiness = () => Math.round((100 * topics.reduce((a, t) => a + starsFor(t.id), 0)) / (topics.length * STARS_TO_MASTER));
  const mastered = () => topics.filter((t) => starsFor(t.id) >= STARS_TO_MASTER).length;

  const dayKey = (d) => { d = new Date(d); return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`; };
  function dayStreak() {
    const days = new Set(mySessions().map((s) => dayKey(s.d)).concat(myStories().map((s) => dayKey(s.d))));
    let d = new Date(), n = 0;
    if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1);
    while (days.has(dayKey(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const starRow = (n, max = STARS_TO_MASTER) =>
    `<span class="stars" aria-label="${n} of ${max} stars">${Array.from({ length: max }, (_, i) => `<span class="${i < n ? 'on' : ''}">★</span>`).join('')}</span>`;

  function ring(value, size = 112) {
    const r = size / 2 - 7, c = 2 * Math.PI * r;
    return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true">
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="ring-bg"/>
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="ring-fg" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - value / 100)}" transform="rotate(-90 ${size / 2} ${size / 2})"/>
      <text x="50%" y="50%" dy=".35em" text-anchor="middle">${value}%</text></svg>`;
  }

  function spark(id) {
    const ss = sessionsFor(id).slice(-12);
    if (!ss.length) return '<span class="muted">—</span>';
    const w = 120, h = 30, step = ss.length > 1 ? w / (ss.length - 1) : 0;
    const pts = ss.map((s, i) => [ss.length > 1 ? i * step : w / 2, h - 3 - (pct(s) / 100) * (h - 6)]);
    const passY = h - 3 - PASS * (h - 6);
    return `<svg class="spark" viewBox="-4 0 ${w + 8} ${h}" width="${w + 8}" height="${h}" aria-hidden="true">
      <line x1="-4" x2="${w + 4}" y1="${passY}" y2="${passY}" class="spark-pass"/>
      ${pts.length > 1 ? `<polyline points="${pts.map((p) => p.join(',')).join(' ')}" class="spark-line"/>` : ''}
      ${pts.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="2.6" class="${pct(ss[i]) >= PASS * 100 ? 'hi' : ''}"/>`).join('')}</svg>`;
  }

  /* ======================================================================
     HOME
     ====================================================================== */
  function home() {
    const r = readiness(), m = mastered(), streak = dayStreak();
    const msg = r === 100 ? 'Ready for the test. Brilliant work!' :
      r >= 70 ? 'Nearly there. Keep going!' :
      r >= 30 ? 'Good progress. Keep practising!' :
      mySessions().length ? 'Great start!' : 'Pick a topic to begin.';
    const stories = myStories().length;
    app.innerHTML = `
      <header class="mast">
        <p class="eyebrow">English test · November 2026 <a class="switch" href="#/players">${db.profiles.length > 1 ? 'Switch player' : 'Players'}</a></p>
        <h1>Hi ${esc(me().name)}!</h1>
        <p class="lede">Practise each topic. Score <b>${Math.ceil(PASS * N_QUESTIONS)}/${N_QUESTIONS}</b> or more three times to earn ${starRow(3)} and master it.</p>
      </header>

      <section class="ready">
        ${ring(r)}
        <div>
          <p class="ready-title">Test readiness</p>
          <p class="ready-msg">${msg}</p>
          <p class="ready-meta"><span>${m}/${topics.length} topics mastered</span>${streak ? `<span class="streak">${streak} day${streak > 1 ? 's' : ''} in a row</span>` : ''}</p>
        </div>
      </section>

      <h2 class="h-section">Topics</h2>
      <div class="grid">
        ${topics.map((t) => { const st = starsFor(t.id), b = bestFor(t.id);
          return `<a class="card ${st >= STARS_TO_MASTER ? 'done' : ''}" href="#/topic/${t.id}">
            <span class="tag">${esc(t.tag)}</span>
            <span class="card-title">${t.title}</span>
            <span class="card-blurb">${t.blurb}</span>
            <span class="card-foot">${starRow(st)}<span class="muted">${b === null ? 'not tried yet' : `best ${b}%`}</span></span>
          </a>`; }).join('')}
      </div>

      <h2 class="h-section">Extras</h2>
      <div class="grid two">
        <a class="card alt" href="#/topic/mock">
          <span class="tag">mix</span>
          <span class="card-title">Mock test</span>
          <span class="card-blurb">15 questions from every topic, like the real test.</span>
          <span class="card-foot"><span class="muted">${bestFor('mock') === null ? 'not tried yet' : `best ${bestFor('mock')}%`}</span></span>
        </a>
        <a class="card alt" href="#/writing">
          <span class="tag">write</span>
          <span class="card-title">Story time</span>
          <span class="card-blurb">Get an idea and write 5–10 sentences.</span>
          <span class="card-foot"><span class="muted">${stories ? `${stories} stor${stories > 1 ? 'ies' : 'y'} written` : 'no stories yet'}</span></span>
        </a>
      </div>`;
  }

  /* ======================================================================
     TOPIC INTRO (rules + start)
     ====================================================================== */
  function intro(id) {
    if (id === 'mock') {
      app.innerHTML = `
        <a class="back" href="#/">← All topics</a>
        <header class="mast small"><p class="eyebrow">Mock test</p><h1>A bit of everything</h1>
        <p class="lede">15 questions mixing all the topics, plus a short reading text. Do your best!</p></header>
        <button class="btn primary big" id="start">Start the mock test</button>`;
    } else {
      const t = topicById[id]; if (!t) return go('#/');
      const st = starsFor(id);
      app.innerHTML = `
        <a class="back" href="#/">← All topics</a>
        <header class="mast small"><p class="eyebrow"><span class="tag">${esc(t.tag)}</span></p><h1>${t.title}</h1>
        <p class="lede">${starRow(st)} ${st >= STARS_TO_MASTER ? 'Mastered! You can keep practising.' : `${STARS_TO_MASTER - st} more high score${STARS_TO_MASTER - st > 1 ? 's' : ''} to master this topic.`}</p></header>
        <details class="rules" ${sessionsFor(id).length < 2 ? 'open' : ''}>
          <summary>Remember the rules</summary>
          <div class="rules-body">${t.rules}</div>
        </details>
        <button class="btn primary big" id="start">Start · ${N_QUESTIONS} questions</button>`;
    }
    document.getElementById('start').onclick = () => go(`#/quiz/${id}`);
  }

  /* ======================================================================
     QUIZ
     ====================================================================== */
  function buildMock() {
    const out = [];
    topics.filter((t) => t.id !== 'reading').forEach((t) => out.push(...t.build(2)));
    return Q.shuffle(out).concat(topicById.reading.build(3));
  }

  function norm(s, mode) {
    s = String(s).toLowerCase().replace(/[’‘`´]/g, "'").replace(/\s+/g, ' ').trim();
    if (mode === 'sentence') {
      s = s.replace(/[.,!?;:"]/g, '').replace(/n't\b/g, ' not').replace(/\bcan not\b/g, 'cannot').replace(/\s+/g, ' ').trim();
    } else {
      s = s.replace(/[^a-z'\/ -]/g, '').trim();
    }
    return s;
  }
  const isRight = (q, given) => {
    if (q.kind === 'mc') return [].concat(q.answer).includes(given);
    const g = norm(given, q.mode);
    return q.answer.some((a) => norm(a, q.mode) === g);
  };

  let quiz = null;

  function startQuiz(id) {
    const qs = id === 'mock' ? buildMock() : topicById[id] ? topicById[id].build(N_QUESTIONS) : null;
    if (!qs) return go('#/');
    quiz = { id, qs, i: 0, score: 0, run: 0, bestRun: 0, wrong: [], answered: false };
    renderQ();
  }

  function renderQ() {
    const { qs, i, id } = quiz, q = qs[i];
    const title = id === 'mock' ? 'Mock test' : topicById[id].title;
    const prevPassage = i > 0 && qs[i - 1].passage && q.passage && qs[i - 1].passage.title === q.passage.title;
    quiz.answered = false;
    app.innerHTML = `
      <div class="qbar">
        <a class="back" href="#/topic/${id}" id="quit">✕ ${title}</a>
        <span class="qcount">${i + 1} / ${qs.length}</span>
      </div>
      <div class="progress"><span style="width:${(100 * i) / qs.length}%"></span></div>
      ${q.passage ? `<details class="passage" ${prevPassage ? '' : 'open'}><summary>${esc(q.passage.title)}</summary><div class="passage-body">${q.passage.text}</div></details>` : ''}
      <section class="q">
        <p class="prompt">${q.prompt}</p>
        ${q.kind === 'mc'
          ? `<div class="choices ${q.list ? 'list' : ''} ${q.big ? 'big' : ''} n${q.choices.length}">${q.choices.map((c, k) =>
              `<button class="choice" data-v="${esc(c)}"><span class="key">${k + 1}</span><span>${esc(c)}</span></button>`).join('')}</div>`
          : `<form class="answer" id="form" autocomplete="off">
              ${q.long ? `<textarea id="inp" rows="2" placeholder="${esc(q.hint || 'Your answer')}" autocapitalize="sentences" spellcheck="false"></textarea>`
                       : `<input id="inp" type="text" placeholder="${esc(q.hint || 'Your answer')}" autocapitalize="off" autocorrect="off" spellcheck="false">`}
              <button class="btn primary" type="submit">Check</button>
            </form>`}
        <div class="feedback" id="fb" aria-live="polite"></div>
      </section>
      ${quiz.run >= 3 ? `<p class="run">${quiz.run} in a row!</p>` : ''}`;

    if (q.kind === 'mc') {
      app.querySelectorAll('.choice').forEach((b) => (b.onclick = () => answer(b.dataset.v)));
    } else {
      const inp = document.getElementById('inp');
      inp.focus();
      if (q.long) inp.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); document.getElementById('form').requestSubmit(); } });
      document.getElementById('form').onsubmit = (e) => { e.preventDefault(); if (inp.value.trim()) answer(inp.value); };
    }
  }

  function answer(given) {
    if (quiz.answered) return;
    quiz.answered = true;
    const q = quiz.qs[quiz.i];
    const ok = isRight(q, given);
    if (ok) { quiz.score++; quiz.run++; quiz.bestRun = Math.max(quiz.bestRun, quiz.run); }
    else { quiz.run = 0; quiz.wrong.push({ q, given }); }

    if (q.kind === 'mc') {
      app.querySelectorAll('.choice').forEach((b) => {
        b.disabled = true;
        if ([].concat(q.answer).includes(b.dataset.v)) b.classList.add('right');
        else if (b.dataset.v === given) b.classList.add('wrong');
      });
    } else {
      const inp = document.getElementById('inp');
      inp.disabled = true; inp.classList.add(ok ? 'right' : 'wrong');
      document.querySelector('#form .btn').remove();
    }
    const cheers = ['Well done!', 'Correct!', 'Great!', 'Yes!', 'Nice one!', 'Spot on!'];
    const correctTxt = q.kind === 'text' && !ok ? `<p class="fb-answer">Answer: <b>${esc(q.answer[0].replace(/'/g, '’'))}</b></p>` : '';
    const fb = document.getElementById('fb');
    fb.className = 'feedback show ' + (ok ? 'ok' : 'no');
    fb.innerHTML = `<p class="fb-head">${ok ? Q.pick(cheers) : 'Not quite.'}</p>${correctTxt}<p class="fb-tip">${q.tip}</p>
      <button class="btn primary" id="next">${quiz.i + 1 < quiz.qs.length ? 'Next →' : 'See my score'}</button>`;
    const next = document.getElementById('next');
    next.onclick = nextQ;
    next.focus({ preventScroll: true });
    fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  function nextQ() {
    quiz.i++;
    if (quiz.i < quiz.qs.length) { renderQ(); window.scrollTo({ top: 0 }); }
    else finish();
  }

  function finish() {
    const { id, score, qs, wrong, bestRun } = quiz;
    const before = id === 'mock' ? 0 : starsFor(id);
    db.sessions.push({ id: newId(), p: db.current, t: id, s: score, n: qs.length, d: Date.now() });
    save(db);
    syncNow();
    const after = id === 'mock' ? 0 : starsFor(id);
    const p = Math.round((100 * score) / qs.length);
    const high = p >= PASS * 100;
    const head = p === 100 ? 'Perfect score!' : high ? 'Excellent!' : p >= 60 ? 'Good effort!' : 'Keep practising!';
    let starMsg = '';
    if (id !== 'mock') {
      if (after > before && after >= STARS_TO_MASTER) starMsg = `<p class="badge">Topic mastered! ${starRow(after)}</p>`;
      else if (after > before) starMsg = `<p class="badge">New star! ${starRow(after)}</p>`;
      else if (!high) starMsg = `<p class="muted">Get ${Math.ceil(PASS * qs.length)} or more to earn a star.</p>`;
      else starMsg = `<p class="muted">${starRow(after)}</p>`;
    }
    quiz = null;
    app.innerHTML = `
      <section class="result">
        <p class="eyebrow">${id === 'mock' ? 'Mock test' : topicById[id].title}</p>
        <p class="score"><span>${score}</span>/${qs.length}</p>
        <h1>${head}</h1>
        ${starMsg}
        ${bestRun >= 3 ? `<p class="muted">Best run: ${bestRun} correct in a row</p>` : ''}
        <div class="actions">
          <button class="btn primary" id="again">Try again</button>
          <a class="btn" href="#/">All topics</a>
        </div>
      </section>
      ${wrong.length ? `<section class="review"><h2 class="h-section">Let’s look at the mistakes</h2>
        ${wrong.map(({ q, given }) => `<div class="rev">
          <p class="rev-q">${q.prompt}</p>
          <p class="rev-a"><span class="no">You: ${esc(given)}</span> <span class="ok">Answer: ${esc([].concat(q.answer).join(' or ').replace(/'/g, '’'))}</span></p>
          <p class="rev-tip">${q.tip}</p></div>`).join('')}</section>` : ''}`;
    document.getElementById('again').onclick = () => go(`#/quiz/${id}`, true);
    if (high) confetti();
  }

  /* ======================================================================
     PROGRESS
     ====================================================================== */
  function progress() {
    const rows = [...topics, MOCK].map((t) => {
      const ss = sessionsFor(t.id);
      const last3 = ss.slice(-3);
      const avg = last3.length ? Math.round(last3.reduce((a, s) => a + pct(s), 0) / last3.length) : null;
      return `<tr>
        <td><a href="#/topic/${t.id}">${t.title}</a></td>
        <td>${t.id === 'mock' ? '' : starRow(starsFor(t.id))}</td>
        <td class="num">${ss.length}</td>
        <td class="num">${bestFor(t.id) === null ? '—' : bestFor(t.id) + '%'}</td>
        <td class="num">${avg === null ? '—' : avg + '%'}</td>
        <td class="sparkcell">${spark(t.id)}</td></tr>`;
    }).join('');
    const recent = mySessions().slice(-25).reverse();
    const nQ = mySessions().length, nS = myStories().length;
    const fmt = (d) => new Date(d).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    app.innerHTML = `
      <a class="back" href="#/">← Home</a>
      <header class="mast small"><p class="eyebrow">Progress · ${esc(me().name)} <a class="switch" href="#/players">Switch player</a></p><h1>How it’s going</h1></header>
      <section class="ready">
        ${ring(readiness())}
        <div><p class="ready-title">Test readiness</p>
        <p class="ready-msg">${mastered()}/${topics.length} topics mastered · ${nQ} quiz${nQ === 1 ? '' : 'zes'} · ${nS} stor${nS === 1 ? 'y' : 'ies'}</p>
        <p class="ready-meta muted">Readiness = stars earned ÷ ${topics.length * STARS_TO_MASTER}. A star = a score of ${PASS * 100}% or more (max ${STARS_TO_MASTER} per topic).</p></div>
      </section>
      <div class="table-wrap"><table class="ptable">
        <thead><tr><th>Topic</th><th>Stars</th><th class="num">Quizzes</th><th class="num">Best</th><th class="num">Last 3</th><th>Scores over time</th></tr></thead>
        <tbody>${rows}</tbody></table></div>
      <h2 class="h-section">Recent quizzes</h2>
      ${recent.length ? `<ul class="history">${recent.map((s) => `<li><span>${fmt(s.d)}</span><span>${s.t === 'mock' ? 'Mock test' : (topicById[s.t] || { title: s.t }).title}</span><span class="num ${pct(s) >= PASS * 100 ? 'hi' : ''}">${s.s}/${s.n}</span></li>`).join('')}</ul>` : '<p class="muted">No quizzes yet.</p>'}
      <h2 class="h-section">Sync across devices</h2>
      ${syncPanel()}
      <div class="danger"><button class="btn ghost" id="export">Download backup</button></div>`;
    document.getElementById('export').onclick = () => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify(db, null, 1)], { type: 'application/json' }));
      a.download = `english-practice-${new Date().toISOString().slice(0, 10)}.json`; a.click();
    };
    bindSyncPanel();
  }

  /* ======================================================================
     PLAYERS (profiles)
     ====================================================================== */
  function players() {
    const canSync = Sync.enabled();
    app.innerHTML = `
      ${db.profiles.length ? '<a class="back" href="#/">← Home</a>' : ''}
      <header class="mast small"><p class="eyebrow">English test · November 2026</p><h1>Who’s practising?</h1>
      ${db.profiles.length ? '' : '<p class="lede">Add your name to start. Your scores are saved under your name.</p>'}</header>
      ${db.profiles.length ? `<div class="players">${db.profiles.map((p) => {
        const cur = p.id === db.current;
        const ss = db.sessions.filter((r) => r.p === p.id);
        return `<button class="player ${cur ? 'cur' : ''}" data-id="${esc(p.id)}">
          <span class="avatar">${esc(p.name.charAt(0).toUpperCase())}</span>
          <span class="player-name">${esc(p.name)}</span>
          <span class="muted">${ss.length ? `${ss.length} quiz${ss.length === 1 ? '' : 'zes'}` : 'new'}</span>
        </button>`; }).join('')}</div>` : ''}
      <form class="newplayer" id="newp" autocomplete="off">
        <p class="ready-title">${db.profiles.length ? 'New player' : 'Your name'}</p>
        <div class="answer"><input id="pname" type="text" maxlength="20" placeholder="First name" autocapitalize="words" spellcheck="false">
        <button class="btn primary" type="submit">${db.profiles.length ? 'Add' : 'Start'}</button></div>
      </form>
      <details class="rules">
        <summary>Already practised on another device?</summary>
        <div class="rules-body">
          ${canSync ? `<p>Type your <b>player code</b>. You can find it on the Progress page of your other device.</p>
          <form id="byc" class="answer" autocomplete="off"><input id="pcode" type="text" placeholder="e.g. emma-k3f9" autocapitalize="off" autocorrect="off" spellcheck="false">
          <button class="btn" type="submit">Find my scores</button></form><p class="sync-msg" id="bycmsg"></p>`
          : `<p>Scores can only be shared between devices when this device is connected. Ask a grown-up for the invite link, or enter the family code on the Progress page.</p>`}
        </div>
      </details>
      ${db.profiles.length ? `<div class="danger"><button class="btn ghost" id="remove">Remove ${esc(me().name)} from this device</button></div>` : ''}`;

    app.querySelectorAll('.player').forEach((b) => (b.onclick = () => { db.current = b.dataset.id; save(db); go('#/'); }));
    document.getElementById('newp').onsubmit = (e) => {
      e.preventDefault();
      const name = document.getElementById('pname').value.trim().replace(/\s+/g, ' ').slice(0, 20);
      if (!name) return;
      const twin = db.profiles.find((p) => p.name.toLowerCase() === name.toLowerCase());
      if (twin && !confirm(`There is already a player called ${twin.name} on this device. Add another one?`)) return;
      addProfile(playerCode(name), name);
      syncNow();
      go('#/');
    };
    const byc = document.getElementById('byc');
    if (byc) byc.onsubmit = async (e) => {
      e.preventDefault();
      const code = document.getElementById('pcode').value.trim().toLowerCase();
      const msg = document.getElementById('bycmsg');
      if (!code) return;
      msg.textContent = 'Looking…';
      try {
        const res = await Sync.pull([code]);
        if (!res.sessions.length && !res.stories.length) { msg.textContent = 'No scores found for that code. Check the spelling.'; return; }
        addProfile(code, (res.names || {})[code] || code);
        merge(res); save(db);
        go('#/');
      } catch (err) {
        msg.textContent = err.code === 'code' ? 'This device’s family code isn’t right.' : 'Couldn’t reach the server. Try again later.';
      }
    };
    const rm = document.getElementById('remove');
    if (rm) rm.onclick = () => {
      const p = me();
      const unsynced = db.sessions.concat(db.stories).filter((r) => r.p === p.id && !r.synced).length;
      const warn = unsynced ? `\n\nWarning: ${unsynced} result${unsynced > 1 ? 's have' : ' has'} not been uploaded yet and will be lost.` : canSync ? '\n\nTheir scores stay saved online (player code: ' + p.id + ').' : '\n\nTheir scores on this device will be deleted.';
      if (!confirm(`Remove ${p.name} from this device?${warn}`)) return;
      db.profiles = db.profiles.filter((x) => x.id !== p.id);
      db.sessions = db.sessions.filter((r) => r.p !== p.id);
      db.stories = db.stories.filter((r) => r.p !== p.id);
      db.current = db.profiles[0] ? db.profiles[0].id : null;
      save(db);
      players();
    };
  }

  function syncPanel() {
    if (!Sync.configured) return `<p class="muted">Scores are saved on this device only. Sync isn’t set up yet (see the README).</p>`;
    if (!Sync.enabled()) return `
      <form class="syncform" id="syncform" autocomplete="off">
        <p class="muted">Enter the family code once on each device (phone, tablet, computer) so all scores go to the same place.</p>
        <div class="answer"><input id="code" type="password" placeholder="Family code" autocapitalize="off" autocorrect="off" spellcheck="false">
        <button class="btn primary" type="submit">Connect</button></div>
        <p class="sync-msg" id="syncmsg"></p>
      </form>`;
    const when = lastSync ? new Date(lastSync).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : null;
    const pending = db.sessions.filter((r) => !r.synced).length + db.stories.filter((r) => !r.synced).length;
    return `
      <p class="muted">This device is connected. ${syncState === 'ok' && when ? `Last synced at ${when}.` : SYNC_LABEL[syncState] + '.'}${pending ? ` ${pending} result${pending > 1 ? 's' : ''} waiting to upload.` : ''}
      To reset scores, delete the rows in the Google Sheet.</p>
      <p class="codebox">${esc(me().name)}’s player code: <b>${esc(me().id)}</b><span class="muted">Type it on another device (Players → Already practised on another device?) to see the same scores.</span></p>
      <div class="danger" style="margin-top:.6rem"><button class="btn ghost" id="invite">Copy invite link for friends</button><button class="btn ghost" id="syncnow">Sync now</button><button class="btn ghost" id="disconnect">Disconnect this device</button></div>
      <p class="sync-msg" id="invmsg"></p>`;
  }

  function bindSyncPanel() {
    const form = document.getElementById('syncform');
    if (form) form.onsubmit = async (e) => {
      e.preventDefault();
      const code = document.getElementById('code').value.trim();
      const msg = document.getElementById('syncmsg');
      if (!code) return;
      msg.textContent = 'Checking…';
      try {
        await Sync.pull([], code);
        Sync.setCode(code);
        await syncNow();
        progress();
      } catch (err) {
        msg.textContent = err.code === 'code' ? 'That code isn’t right.' : 'Couldn’t reach the server. Check the internet connection.';
      }
    };
    const inv = document.getElementById('invite');
    if (inv) inv.onclick = async () => {
      const link = `${location.origin}${location.pathname}#join=${encodeURIComponent(Sync.code())}`;
      const msg = document.getElementById('invmsg');
      try { await navigator.clipboard.writeText(link); msg.textContent = 'Link copied! Friends who open it can add their name, and their scores will be saved online.'; }
      catch (e) { msg.innerHTML = `Copy this link: <code>${esc(link)}</code>`; }
    };
    const now = document.getElementById('syncnow');
    if (now) now.onclick = () => syncNow().then(progress);
    const dis = document.getElementById('disconnect');
    if (dis) dis.onclick = () => {
      if (!confirm('Stop syncing on this device? Scores already here stay here.')) return;
      Sync.setCode(''); setSync('off'); progress();
    };
  }

  /* ======================================================================
     WRITING
     ====================================================================== */
  function writing() {
    const DRAFT = `${KEY}-draft-${db.current}`;
    let draft = {};
    try { draft = JSON.parse(localStorage.getItem(DRAFT)) || {}; } catch (e) {}
    if (!draft.prompt) draft.prompt = Q.pick(Q.PROMPTS);
    app.innerHTML = `
      <a class="back" href="#/">← Home</a>
      <header class="mast small"><p class="eyebrow">Story time</p><h1>Write a short story</h1>
      <p class="lede">Write <b>5 to 10 sentences</b>. You can type here or write on paper.</p></header>
      <div class="prompt-card"><p id="prompt">${esc(draft.prompt)}</p><button class="btn ghost" id="newp">New idea ↻</button></div>
      <textarea id="story" class="story" rows="9" placeholder="Once upon a time…">${esc(draft.text || '')}</textarea>
      <div class="checks" id="checks"></div>
      <details class="rules"><summary>Story checklist</summary><div class="rules-body"><ul>
        <li>A <b>beginning</b>, a <b>middle</b> and an <b>end</b>.</li>
        <li>Every sentence starts with a <b>capital letter</b> and ends with <b>. ? or !</b></li>
        <li>Write in the <b>past tense</b> (went, saw, was…).</li>
        <li>Use interesting <b>adjectives</b> (enormous, sparkling, mysterious).</li>
        <li>Try to include one <b>question</b> and one <b>exclamation</b>.</li>
        <li>Read it again at the end to check!</li></ul></div></details>
      <button class="btn primary big" id="done">I finished my story</button>`;
    const ta = document.getElementById('story');
    const persist = () => { try { localStorage.setItem(DRAFT, JSON.stringify({ prompt: draft.prompt, text: ta.value })); } catch (e) {} };
    const check = () => {
      const t = ta.value.trim();
      const sentences = t ? (t.match(/[^.!?]+[.!?]+["”’]?|[^.!?]+$/g) || []).map((s) => s.trim()).filter(Boolean) : [];
      const n = sentences.length;
      const capsOk = n && sentences.every((s) => /^["“‘']?[A-Z]/.test(s));
      const endsOk = n && /[.!?]["”’]?$/.test(t);
      const hasQ = /\?/.test(t), hasEx = /!/.test(t);
      const iOk = !/(^|\s)i(\s|'|’|$)/.test(t);
      const item = (ok, label) => `<span class="chk ${ok ? 'ok' : ''}">${ok ? '✓' : '○'} ${label}</span>`;
      document.getElementById('checks').innerHTML = [
        item(n >= 5 && n <= 10, `${n} sentence${n === 1 ? '' : 's'}${n > 10 ? ' (a bit long!)' : ''}`),
        item(capsOk, 'capital letters'), item(endsOk, 'ends with . ? or !'),
        item(iOk && n > 0, 'capital “I”'), item(hasQ, 'a question'), item(hasEx, 'an exclamation'),
      ].join('');
    };
    ta.oninput = () => { persist(); check(); };
    check();
    document.getElementById('newp').onclick = () => {
      let p; do { p = Q.pick(Q.PROMPTS); } while (p === draft.prompt && Q.PROMPTS.length > 1);
      draft.prompt = p; document.getElementById('prompt').textContent = p; persist();
    };
    document.getElementById('done').onclick = () => {
      db.stories.push({ id: newId(), p: db.current, d: Date.now(), prompt: draft.prompt, words: ta.value.trim().split(/\s+/).filter(Boolean).length });
      save(db);
      syncNow();
      try { localStorage.removeItem(DRAFT); } catch (e) {}
      confetti();
      app.innerHTML = `<section class="result"><p class="eyebrow">Story time</p><h1>Brilliant writing!</h1>
        <p class="muted">That’s ${myStories().length} stor${myStories().length > 1 ? 'ies' : 'y'} so far. Ask someone to read it with you.</p>
        <div class="actions"><button class="btn primary" id="more">Write another</button><a class="btn" href="#/">Home</a></div></section>`;
      document.getElementById('more').onclick = writing;
    };
  }

  /* ======================================================================
     Confetti (tiny, canvas)
     ====================================================================== */
  function confetti() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cv = document.getElementById('confetti'), ctx = cv.getContext('2d');
    const W = (cv.width = innerWidth * devicePixelRatio), H = (cv.height = innerHeight * devicePixelRatio);
    const cols = ['#00614a', '#5cb795', '#e8a33d', '#d9534f', '#3a7bd5', '#f2c94c'];
    const ps = Array.from({ length: 140 }, () => ({
      x: W / 2 + (Math.random() - 0.5) * W * 0.3, y: H * 0.35, vx: (Math.random() - 0.5) * 22 * devicePixelRatio,
      vy: (-Math.random() * 18 - 6) * devicePixelRatio, s: (5 + Math.random() * 6) * devicePixelRatio, r: Math.random() * 6, c: Q.pick(cols),
    }));
    let f = 0;
    (function tick() {
      ctx.clearRect(0, 0, W, H);
      ps.forEach((p) => { p.vy += 0.6 * devicePixelRatio; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += 0.15;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore(); });
      if (++f < 150) requestAnimationFrame(tick); else ctx.clearRect(0, 0, W, H);
    })();
  }

  /* ======================================================================
     Router, keyboard, theme
     ====================================================================== */
  function go(hash, force) { if (location.hash === hash && force) route(); else location.hash = hash; }
  function route() {
    const [, view, id] = (location.hash || '#/').split('/');
    window.scrollTo({ top: 0 });
    document.title = 'English practice';
    if (view === 'players' || !me()) players();
    else if (view === 'topic') intro(id);
    else if (view === 'quiz') startQuiz(id);
    else if (view === 'progress') progress();
    else if (view === 'writing') writing();
    else home();
  }
  addEventListener('hashchange', route);

  addEventListener('keydown', (e) => {
    if (!quiz) return;
    const tag = (e.target.tagName || '').toLowerCase();
    if (quiz.answered && e.key === 'Enter' && tag !== 'button') { e.preventDefault(); nextQ(); return; }
    if (!quiz.answered && tag !== 'input' && tag !== 'textarea' && /^[1-4]$/.test(e.key)) {
      const b = app.querySelectorAll('.choice')[+e.key - 1]; if (b) b.click();
    }
  });

  document.getElementById('theme').onclick = () => {
    const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem('theme', t); } catch (e) {}
  };

  // Invite link: #join=<family code> connects this device, then asks for the player's name.
  if (location.hash.startsWith('#join=') && Sync.configured) {
    Sync.setCode(decodeURIComponent(location.hash.slice(6)));
    syncState = 'pending';
    history.replaceState(null, '', location.pathname + '#/players');
  }

  route();
  setSync(syncState);
  syncNow();
  addEventListener('online', syncNow);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') syncNow(); });
})();
