/* ==========================================================================
   Score sync client — talks to the Google Apps Script in sync/apps-script.gs.
   Requests are "simple" (GET, or POST with a text/plain body) so no CORS preflight.
   ========================================================================== */
const Sync = (() => {
  const URL_ = (window.SYNC_URL || '').trim();
  const CODE_KEY = 'louis-english-sync-code';
  const get = (k) => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } };
  const set = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch (e) {} };

  async function call(method, payload) {
    const code = payload.code || get(CODE_KEY);
    const res = method === 'GET'
      ? await fetch(`${URL_}?code=${encodeURIComponent(code)}&profiles=${encodeURIComponent((payload.profiles || []).join(','))}&_=${Date.now()}`)
      : await fetch(URL_, { method: 'POST', body: JSON.stringify({ records: payload.records, code }) });
    let data;
    try { data = await res.json(); }
    catch (e) { const err = new Error('not json'); err.code = 'access'; throw err; } // Google sign-in / access denied page
    if (!res.ok && !data) throw new Error('http ' + res.status);
    if (!data.ok) { const err = new Error(data.error || 'failed'); err.code = data.error; throw err; }
    return data;
  }

  return {
    configured: !!URL_,
    enabled: () => !!URL_ && !!get(CODE_KEY),
    code: () => get(CODE_KEY),
    setCode: (c) => set(CODE_KEY, c),
    pull: (profiles, code) => call('GET', { profiles, code }),
    push: (records) => call('POST', { records }),
  };
})();
