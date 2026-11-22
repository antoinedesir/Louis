/**
 * Louis · English practice — score sync backend (Google Apps Script)
 *
 * Setup (5 minutes, once):
 *  1. Create a new Google Sheet (e.g. "Louis English scores").
 *  2. Extensions → Apps Script. Delete the sample code, paste this whole file, save.
 *  3. Project Settings (gear icon) → Script properties → Add property:
 *        FAMILY_CODE = <a code of your choice, e.g. "hedgehog-42">
 *  4. Deploy → New deployment → type "Web app":
 *        Execute as: Me      Who has access: Anyone
 *     Authorise when asked, then copy the Web app URL (ends in /exec).
 *  5. Paste that URL into english-test/config.js (window.SYNC_URL = '...').
 *  6. On each device, open the site → Progress → enter the family code.
 *
 * If you edit this script later: Deploy → Manage deployments → edit → Version: New version
 * (keeps the same URL).
 *
 * Rows live in two tabs, "sessions" and "stories", created automatically.
 * To reset Louis's scores, delete the rows in the Sheet (keep the header row).
 */

const TABS = {
  session: ['id', 'when', 'ts', 'topic', 'topic_name', 'score', 'total', 'percent'],
  story:   ['id', 'when', 'ts', 'prompt', 'words'],
};

function doGet(e) {
  if (!codeOk_(e.parameter.code)) return json_({ ok: false, error: 'code' });
  return json_({ ok: true, sessions: read_('session'), stories: read_('story') });
}

function doPost(e) {
  let body;
  try { body = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: 'json' }); }
  if (!codeOk_(body.code)) return json_({ ok: false, error: 'code' });
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const saved = [];
    ['session', 'story'].forEach((kind) => {
      const recs = (body.records || []).filter((r) => r.kind === kind);
      if (!recs.length) return;
      const sh = tab_(kind);
      const have = new Set(sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues().map((r) => String(r[0])) : []);
      const rows = [];
      recs.forEach((r) => {
        if (!r.id || have.has(String(r.id))) { saved.push(r.id); return; }
        have.add(String(r.id));
        const when = new Date(Number(r.d));
        rows.push(kind === 'session'
          ? [r.id, when, Number(r.d), String(r.t), String(r.title || r.t), Number(r.s), Number(r.n), Math.round((100 * r.s) / r.n)]
          : [r.id, when, Number(r.d), String(r.prompt || ''), Number(r.words || 0)]);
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
  }
  return sh;
}

function read_(kind) {
  const sh = tab_(kind);
  if (sh.getLastRow() < 2) return [];
  const vals = sh.getRange(2, 1, sh.getLastRow() - 1, TABS[kind].length).getValues();
  return vals.filter((r) => r[0] !== '').map((r) => kind === 'session'
    ? { id: String(r[0]), d: Number(r[2]), t: String(r[3]), s: Number(r[5]), n: Number(r[6]) }
    : { id: String(r[0]), d: Number(r[2]), prompt: String(r[3]), words: Number(r[4]) });
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
