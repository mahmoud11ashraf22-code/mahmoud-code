window.CURRICULUM = window.CURRICULUM || [];
window.EXAM = window.EXAM || null;
/* MAHMOUD CODE — data layer.
   Everything the app persists goes through here, so switching from localStorage to the
   Worker API is one file. localStorage stays as the offline fallback. */
window.Data = (function () {
  const KEY = 'mcode.v1', APIK = 'mcode.api', TOK = 'mcode.token', USERK = 'mcode.user';
  let apiBase = localStorage.getItem(APIK) || '';
  let token = localStorage.getItem(TOK) || '';
  let user = null;
  try { user = JSON.parse(localStorage.getItem(USERK) || 'null'); } catch (e) { user = null; }

  const base = { name: '', xp: 0, streak: { last: '', count: 0, best: 0 }, done: {}, code: {}, tries: {}, exam: null, firstDay: '', interview: {} };
  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || '{}');
      return Object.assign({}, base, raw, { streak: Object.assign({}, base.streak, raw.streak || {}) });
    } catch (e) { return JSON.parse(JSON.stringify(base)); }
  }
  let state = load();

  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { }
  }
  async function call(path, opts = {}) {
    if (!apiBase) throw new Error('offline');
    const res = await fetch(apiBase.replace(/\/$/, '') + path, {
      method: opts.method || 'GET',
      headers: Object.assign({ 'content-type': 'application/json' }, token ? { authorization: 'Bearer ' + token } : {}, opts.headers || {}),
      body: opts.body ? JSON.stringify(opts.body) : undefined
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || ('HTTP ' + res.status));
    return data;
  }
  function setSession(t, u) {
    token = t || ''; user = u || null;
    if (t) localStorage.setItem(TOK, t); else localStorage.removeItem(TOK);
    if (u) localStorage.setItem(USERK, JSON.stringify(u)); else localStorage.removeItem(USERK);
    if (u && u.name && !state.name) { state.name = u.name; persist(); }
  }

  return {
    get state() { return state; },
    persist,
    // ---- config ----
    apiBase() { return apiBase; },
    setApi(b) { apiBase = (b || '').trim(); localStorage.setItem(APIK, apiBase); },
    user() { return user; },
    online() { return !!(apiBase && token); },
    // ---- local mirror of the server state ----
    hydrate(remote) {
      if (!remote) return;
      if (remote.profile) {
        state.xp = remote.profile.xp || state.xp;
        state.streak.count = remote.profile.streak || state.streak.count;
        state.streak.best = Math.max(state.streak.best, remote.profile.best_streak || 0);
      }
      (remote.lessons || []).forEach((l) => { if (l.done_at) state.done[l.lesson_id] = { t: l.done_at }; });
      if (remote.user && remote.user.name) state.name = remote.user.name;
      persist();
    },
    // ---- auth ----
    async signup(name, phone, password) {
      const r = await call('/auth/signup', { method: 'POST', body: { name, phone, password } });
      setSession(r.token, r.user); return r.user;
    },
    async login(phone, password) {
      const r = await call('/auth/login', { method: 'POST', body: { phone, password } });
      setSession(r.token, r.user); return r.user;
    },
    async logout() {
      try { await call('/auth/logout', { method: 'POST' }); } catch (e) { }
      setSession('', null);
    },
    async me() {
      const r = await call('/me'); this.hydrate(r); return r;
    },
    // ---- progress ----
    async pushProgress(lessonId, xp, passed, code) {
      if (!this.online()) return null;
      try { return await call('/progress', { method: 'POST', body: { lessonId, xp, passed, code } }); }
      catch (e) { return null; }
    },
    // ---- social / stats (real rows only) ----
    async leaderboard() { return (await call('/leaderboard')).rows || []; },
    async forum() { return (await call('/forum')).posts || []; },
    async postForum(body) { return call('/forum', { method: 'POST', body: { body } }); },
    async removePost(id) { return call('/forum?id=' + encodeURIComponent(id), { method: 'DELETE' }); },
    async adminStats() { return call('/admin/stats'); },
    async askMentor(messages, xp) { return call('/ai/mentor', { method: 'POST', body: { messages, xp } }); }
  };
})();
