/**
 * English practice — score sync backend (Google Apps Script)
 *
 * Setup (once):
 *  1. Create a Google Sheet (e.g. "Louis English scores").
 *  2. In that Sheet: Extensions → Apps Script. Delete the sample code, paste this whole file, save.
 *     (The script must be opened FROM the Sheet so it knows where to write.)
 *  3. Project Settings (gear icon) → Script properties → Add property:
 *        FAMILY_CODE = <a code of your choice, e.g. "hedgehog-42">
 *  4. Deploy → New deployment → type "Web app":
 *        Execute as: Me
 *        Who has access: Anyone        ← must be "Anyone", not "Anyone with Google account"
 *     Authorise when asked, then copy the Web app URL (ends in /exec).
 *  5. Paste that URL into english-test/config.js and push.
 *
 * Check it works: open  <Web app URL>?code=test  in a private browser window.
 * You should see {"ok":false,"error":"code"} (not a Google sign-in / "Access denied" page).
 *
 * After editing this script: Deploy → Manage deployments → pencil icon → Version: "New version" → Deploy.
 * (Keeps the same URL. Saving the script alone does NOT update the live web app.)
 *
 * Rows go to two tabs, "sessions" and "stories", created automatically, one row per result,
 * with the player's name in the last column. To reset someone's scores, delete their rows.
 */

const TABS = {
  session: ['id', 'when', 'ts', 'topic', 'topic_name', 'score', 'total', 'percent', 'player_id', 'player'],
  story:   ['id', 'when', 'ts', 'prompt', 'words', 'player_id', 'player'],
};
const DEFAULT_PLAYER = 'louis'; // rows written before profiles existed belong to Louis
const MAX_RECORDS = 200;        // per request, to keep the Sheet tidy

function doGet(e) {
  if (!codeOk_(e.parameter.code)) return json_({ ok: false, error: 'code' });
  const want = new Set(String(e.parameter.profiles || '').split(',').map((s) => s.trim()).filter(Boolean));
  const names = {};
  const keep = (r) => {
    if (!want.has(r.p)) return false;
    if (r.pname) names[r.p] = r.pname;
    delete r.pname;
    return true;
  };
  const sessions = read_('session').filter(keep);
  const stories = read_('story').filter(keep);
  return json_({ ok: true, sessions: sessions, stories: stories, names: names });
}

function doPost(e) {
  let body;
  try { body = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: 'json' }); }
  if (!codeOk_(body.code)) return json_({ ok: false, error: 'code' });
  const records = (body.records || []).slice(0, MAX_RECORDS);
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const saved = [];
    ['session', 'story'].forEach((kind) => {
      const recs = records.filter((r) => r.kind === kind);
      if (!recs.length) return;
      const sh = tab_(kind);
      const have = new Set(sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues().map((r) => String(r[0])) : []);
      const rows = [];
      recs.forEach((r) => {
        if (!r.id || have.has(String(r.id))) { saved.push(r.id); return; }
        have.add(String(r.id));
        const when = new Date(Number(r.d));
        const p = String(r.p || DEFAULT_PLAYER).slice(0, 40), pname = String(r.pname || p).slice(0, 40);
        rows.push(kind === 'session'
          ? [r.id, when, Number(r.d), String(r.t), String(r.title || r.t), Number(r.s), Number(r.n), Math.round((100 * r.s) / r.n), p, pname]
          : [r.id, when, Number(r.d), String(r.prompt || '').slice(0, 300), Number(r.words || 0), p, pname]);
        saved.push(r.id);
      });
      if (rows.length) sh.getRange(sh.getLastRow() + 1, 1, rows.length, rows[0].length).setValues(rows);
    });
    return json_({ ok: true, saved: saved });
  } finally {
    lock.releaseLock();
  }
}

function codeOk_(code) {
  const want = PropertiesService.getScriptProperties().getProperty('FAMILY_CODE');
  return !!want && String(code || '') === want;
}

function tab_(kind) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const name = kind === 'session' ? 'sessions' : 'stories';
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.appendRow(TABS[kind]);
    sh.setFrozenRows(1);
  } else if (sh.getLastColumn() < TABS[kind].length) {
    sh.getRange(1, 1, 1, TABS[kind].length).setValues([TABS[kind]]); // upgrade old header
  }
  return sh;
}

function read_(kind) {
  const sh = tab_(kind);
  if (sh.getLastRow() < 2) return [];
  const vals = sh.getRange(2, 1, sh.getLastRow() - 1, TABS[kind].length).getValues();
  return vals.filter((r) => r[0] !== '').map((r) => {
    if (kind === 'session') {
      return { id: String(r[0]), d: Number(r[2]), t: String(r[3]), s: Number(r[5]), n: Number(r[6]),
               p: String(r[8] || DEFAULT_PLAYER), pname: String(r[9] || '') };
    }
    return { id: String(r[0]), d: Number(r[2]), prompt: String(r[3]), words: Number(r[4]),
             p: String(r[5] || DEFAULT_PLAYER), pname: String(r[6] || '') };
  });
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
