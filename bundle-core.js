/* MAHMOUD CODE bundle — bundle-core.js — 17 ملفات */

/* MAHMOUD CODE — كاش قراءة عام (stale-while-revalidate) على مستوى fetch
   الصفحات العامة (المسارات، الإحصاءات، الأسعار، الليدربورد) بتترسم فورًا من آخر نسخة محفوظة،
   والنسخة الجديدة بتيجي في الخلفية. مفيش أي بيانات شخصية في الكاش. */
(function () {
  if (window.__mcFetchCache) return;
  window.__mcFetchCache = 1;
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  var OK = { '/curriculum': 1, '/stats': 1, '/pricing': 1, '/leaderboard': 1, '/tracks': 1 };
  var of = window.fetch ? window.fetch.bind(window) : null;
  if (!of) return;
  function keyOf(u) {
    var p = u.slice(API.length), q = p.indexOf('?');
    return q < 0 ? p : p.slice(0, q);
  }
  function save(k, r) {
    try {
      r.clone().json().then(function (j) { try { localStorage.setItem('mc.c2.' + k, JSON.stringify({ t: Date.now(), d: j })); } catch (e) { } }).catch(function () { });
    } catch (e) { }
  }
  window.fetch = function (input, init) {
    try {
      var url = (typeof input === 'string') ? input : ((input && input.url) || '');
      var method = ((init && init.method) || (input && input.method) || 'GET').toUpperCase();
      if (method === 'GET' && url.indexOf(API) === 0) {
        var k = keyOf(url);
        if (OK[k]) {
          var c = null;
          try { c = JSON.parse(localStorage.getItem('mc.c2.' + k) || 'null'); } catch (e) { c = null; }
          if (c && c.d) {
            if (Date.now() - (c.t || 0) > 60000) { of(input, init).then(function (r) { if (r && r.ok) save(k, r); }).catch(function () { }); }
            return Promise.resolve(new Response(JSON.stringify(c.d), { status: 200, headers: { 'content-type': 'application/json' } }));
          }
          return of(input, init).then(function (r) { if (r && r.ok) save(k, r); return r; });
        }
      }
    } catch (e) { }
    return of(input, init);
  };
})();

/* ===== payments.js ===== */
/* MAHMOUD CODE — مفتاح واحد للدفع: /v1/pricing → payments_enabled
   لو false (أو الشبكة فشلت) كل حاجة ليها علاقة بالسعر/الاشتراك بتختفي من الواجهة. */
(function () {
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  var S = window.MC_PAY = window.MC_PAY || { enabled: null, loaded: false, promise: null, data: null };
  window.mcPaymentsEnabled = function () { return S.enabled === true; };
  window.mcPayReady = function () {
    if (S.loaded) return Promise.resolve(S.enabled);
    if (S.promise) return S.promise;
    S.promise = fetch(API + '/pricing', { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { S.data = j || null; S.enabled = !!(j && j.payments_enabled === true); })
      .catch(function () { S.enabled = false; })
      .then(function () { S.loaded = true; try { document.documentElement.setAttribute('data-pay', S.enabled ? 'on' : 'off'); } catch (e) { } return S.enabled; });
    return S.promise;
  };
  window.mcPayReady();
})();


/* ===== data.js?v=my5apdvb ===== */
/* MAHMOUD CODE — data layer (API-first, localStorage fallback for guests).
   Every network call in the app goes through here. No keys, only the public base URL. */
window.CURRICULUM = window.CURRICULUM || [];
window.EXAM = window.EXAM || null;

window.Data = (function () {
  const KEY = 'mcode.v1', TOK = 'mcode.token', USERK = 'mcode.user';
  const BASE = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev';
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
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { } };

  /* كاش خفيف للقراءة العامة: الصفحة بتترسم فورًا من آخر نسخة، والتحديث بيحصل في الخلفية.
     بيغطي بس المسارات العامة (مش بيانات الطالب) — عشان مفيش داتا حد تبان لحد تاني. */
  const CACHE_V = 'c2';
  const CACHE_OK = { '/curriculum': 1, '/stats': 1, '/pricing': 1, '/leaderboard': 1, '/tracks': 1 };
  function cKey(path) { return 'mc.' + CACHE_V + '.' + path; }
  function cGet(path) {
    try {
      const raw = localStorage.getItem(cKey(path));
      if (!raw) return null;
      const o = JSON.parse(raw);
      if (!o || !o.t) return null;
      return o;
    } catch (e) { return null; }
  }
  function cPut(path, data) {
    try { localStorage.setItem(cKey(path), JSON.stringify({ t: Date.now(), d: data })); } catch (e) { }
  }
  function cacheable(path, opts) {
    if (!CACHE_OK[path]) return false;
    if ((opts && opts.method && opts.method !== 'GET') || (opts && opts.body)) return false;
    if (token) { /* المسجل بياخد نسخة الكاش برضه، لكن البيانات دي مش شخصية */ }
    return true;
  }
  const inflight = {};
  function refresh(path) {
    if (inflight[path]) return inflight[path];
    inflight[path] = fetch(BASE + '/v1' + path, { headers: Object.assign({ 'content-type': 'application/json' }, token ? { authorization: 'Bearer ' + token } : {}) })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { if (j && j.ok !== false) cPut(path, j); delete inflight[path]; return j; })
      .catch(function () { delete inflight[path]; return null; });
    return inflight[path];
  }
  async function call(path, opts = {}) {
    if (!path || path === '/') throw new Error('missing api path');
    if (cacheable(path, opts)) {
      const hit = cGet(path);
      if (hit) {
        const age = Date.now() - hit.t;
        if (age > 60 * 1000) refresh(path);   /* أقدم من دقيقة → حدّث في الخلفية */
        return hit.d;
      }
      const fresh = await refresh(path);
      if (fresh) return fresh;
    }
    const res = await fetch(BASE + '/v1' + path, {
      method: opts.method || 'GET',
      headers: Object.assign({ 'content-type': 'application/json' }, token ? { authorization: 'Bearer ' + token } : {}, opts.headers || {}),
      body: opts.body ? JSON.stringify(opts.body) : undefined
    });
    let data = null;
    try { data = await res.json(); } catch (e) { data = null; }
    if (!res.ok || (data && data.ok === false)) {
      const err = new Error((data && data.error && data.error.message) || ('HTTP ' + res.status));
      err.code = data && data.error && data.error.code;
      err.status = res.status;
      throw err;
    }
    return data;
  }
  function setSession(t, u) {
    token = t || ''; user = u || null;
    if (t) localStorage.setItem(TOK, t); else localStorage.removeItem(TOK);
    if (u) localStorage.setItem(USERK, JSON.stringify(u)); else localStorage.removeItem(USERK);
    if (u && u.name) { state.name = u.name; persist(); }
  }
  function applyUser(u) {
    if (!u) return;
    user = u; localStorage.setItem(USERK, JSON.stringify(u));
    if (u.name) state.name = u.name;
    if (typeof u.xp === 'number') state.xp = u.xp;
    if (u.streak) { state.streak.count = u.streak.count; state.streak.best = u.streak.best; }
    persist();
  }

  /* كل كود خطأ بيرجع من السيرفر وليه رسالة عربية مفهومة للطالب */
  const ERR = {
    /* حساب ودخول */
    invalid_email: 'البريد الإلكتروني مش صح — راجع الكتابة',
    email_taken: 'البريد الإلكتروني ده مستخدم بالفعل — جرّب تدخل بدل ما تعمل حساب جديد',
    email_not_found: 'مفيش حساب بالبريد الإلكتروني ده',
    weak_password: 'كلمة السر ضعيفة — ٨ حروف على الأقل وفيها أرقام',
    invalid_credentials: 'الرقم أو كلمة السر غلط',
    wrong_password: 'كلمة السر غلط',
    password_mismatch: 'كلمتا السر مش متطابقتين',
    password_confirm: 'تأكيد كلمة السر مش مطابق',
    invalid_code: 'الكود مش صح',
    missing_code: 'اكتب الكود اللي وصلك',
    code_expired: 'الكود انتهت صلاحيته — اطلب كود جديد',
    code_used: 'الكود ده اتستخدم قبل كده — اطلب كود جديد',
    invalid_token: 'الجلسة انتهت — ابدأ من الأول بكود جديد',
    reset_token_expired: 'الجلسة انتهت — ابدأ من الأول بكود جديد',
    unauthorized: 'جلستك انتهت — سجّل دخول تاني',
    forbidden: 'مش مسموح بالعملية دي',
    account_banned: 'الحساب ده موقوف — كلّم الدعم',
    phone_taken: 'الرقم ده متسجل بالفعل — جرّب تدخل',
    invalid_phone: 'رقم الموبايل مش صح — 11 رقم يبدأ بـ01',
    invalid_username: 'اسم المستخدم مش مسموح — حروف إنجليزي وأرقام بس',
    username_taken: 'اسم المستخدم ده محجوز — جرّب اسم تاني',
    username_reserved: 'الاسم ده محجوز للمنصة — جرّب اسم تاني',
    /* محتوى */
    not_found: 'الحاجة دي مش موجودة',
    unknown_lesson: 'الدرس ده مش موجود في المنهج الحالي',
    unknown_product: 'العنصر ده مش متاح',
    track_locked: 'المسار ده مقفول — اشترك الأول',
    payment_required: 'المحتوى ده جوه مسار مدفوع — فعّل المسار الأول',
    already_owned: 'المسار ده مفتوح على حسابك بالفعل',
    track_incomplete: 'المسار لسه مش كامل — كلّم الدعم',
    lesson_locked: 'الدرس ده بيحتاج تخلّص اللي قبله',
    /* دفع */
    invalid_reference: 'مرجع الطلب مش مظبوط',
    duplicate_reference: 'الطلب ده متسجل قبل كده — راجع «طلباتي»',
    invalid_tx_ref: 'مرجع الطلب مش مظبوط',
    duplicate_tx_ref: 'الطلب ده متسجل قبل كده — راجع «طلباتي»',
    invalid_from_wallet: 'رقم المحفظة اللي حوّلت منه مش صح — 11 رقم يبدأ بـ01',
    invalid_sender_phone: 'رقم المحفظة اللي حوّلت منه مش صح — 11 رقم يبدأ بـ01',
    missing_egp: 'المبلغ مطلوب',
    invalid_amount_egp: 'المبلغ مش صح',
    insufficient_balance: 'الرصيد مش كافي',
    not_pending: 'الطلب ده اتراجع خلاص',
    invalid_items: 'في عنصر مش متاح في الطلب',
    unknown_item: 'في عنصر مش متاح في الطلب',
    bundle_unavailable: 'الباقة مش متاحة دلوقتي',
    /* امتحانات ومحتوى */
    invalid_answers: 'الإجابات مش مكتملة',
    invalid_answer: 'الإجابة مش صح',
    not_eligible: 'مش مؤهل للخطوة دي لسه',
    already_passed: 'انت نجحت في الاختبار ده قبل كده',
    already_claimed: 'خدت المكافأة دي قبل كده',
    /* منتدى ومجموعات */
    not_a_member: 'انت مش عضو في المجموعة دي',
    not_group_owner: 'الأدمن بس اللي يعمل كده',
    not_thread_author: 'صاحب الموضوع بس اللي يعمل كده',
    not_room_host: 'مضيف الغرفة بس اللي يعمل كده',
    group_private: 'المجموعة دي خاصة',
    /* عام */
    rate_limited: 'جرّب بعد شوية — في حد أقصى للطلبات',
    quota_exceeded: 'الكوتة خلصت النهاردة',
    server_error: 'السيرفر فيه مشكلة دلوقتي — جرّب تاني بعد شوية',
    nothing_to_update: 'مفيش حاجة اتغيرت'
  };
  function arErr(e) {
    const code = (e && e.code) || '';
    if (ERR[code]) return ERR[code];
    const st = e && e.status;
    if (st === 401) return 'جلستك انتهت — سجّل دخول تاني';
    if (st === 403) return 'مش مسموح بالعملية دي';
    if (st === 404) return 'الحاجة دي مش موجودة';
    if (st === 429) return 'جرّب بعد شوية — في حد أقصى للطلبات';
    if (st >= 500) return 'السيرفر فيه مشكلة دلوقتي — جرّب تاني بعد شوية';
    return 'حصلت مشكلة — جرّب تاني';
  }

  return {
    BASE,
    get state() { return state; },
    persist,
    user() { return user; },
    token() { return token; },
    online() { return !!token; },
    err(e) { return arErr(e); },

    // ---- auth ----
    async register(name, email, password) {
      const r = await call('/auth/register', { method: 'POST', body: { name, email, password } });
      setSession(r.token, r.user);
      return r;
    },
    async login(email, password) {
      const r = await call('/auth/login', { method: 'POST', body: { email, password } });
      setSession(r.token, r.user);
      return r;
    },
    async logout() { try { await call('/auth/logout', { method: 'POST' }); } catch (e) { } setSession('', null); Object.keys(state).forEach(function (k) { delete state[k]; }); Object.assign(state, JSON.parse(JSON.stringify(base))); persist(); try { localStorage.removeItem('mcode.expired'); } catch (e) { } },
    async me() {
      try { const r = await call('/me'); applyUser(r.user); return r; }
      catch (e) {
        if (e.status === 401) { setSession('', null); state.name = ''; persist(); try { localStorage.setItem('mcode.expired', '1'); } catch (x) { } }
        throw e;
      }
    },
    async resetStart(email, code) { return call('/auth/reset/start', { method: 'POST', body: { email, code } }); },
    async resetFinish(reset_token, password) { return call('/auth/reset/finish', { method: 'POST', body: { reset_token, password } }); },
    async newRecovery() { return call('/me/recovery', { method: 'POST' }); },
    async referrals() { return call('/me/referrals'); },
    async authSessions() { return (await call('/me/auth-sessions')).sessions || []; },
    async killSession(id) { return call('/me/auth-sessions/' + id, { method: 'DELETE' }); },

    // ---- progress ----
    async progress() { return call('/me/progress'); },
    async complete(lessonId, checksPassed, checksTotal) {
      const r = await call('/me/progress', { method: 'POST', body: { lesson_id: lessonId, status: 'completed', checks_passed: checksPassed, checks_total: checksTotal } });
      if (r.user) applyUser(r.user);
      return r;
    },
    async startLesson(lessonId) { return call('/me/progress', { method: 'POST', body: { lesson_id: lessonId, status: 'started' } }).catch(() => null); },
    async position(lessonId) { return call('/me/position', { method: 'POST', body: { lesson_id: lessonId } }).catch(() => null); },
    async submitExam(score, passed) { const r = await call('/me/exam', { method: 'POST', body: { score, passed } }); if (r.user) applyUser(r.user); return r; },

    // ---- certificates ----
    async certificates() { return (await call('/me/certificates')).certificates || []; },
    async issueCertificate(track_id) { return call('/me/certificates', { method: 'POST', body: { track_id } }); },
    async verify(code) { return call('/verify/' + encodeURIComponent(code)); },

    // ---- social ----
    async leaderboard(scope) { return call('/leaderboard' + (scope ? '?scope=' + scope : '')); },
    async stats() { return call('/stats'); },
    async forum(category, q, page) {
      const p = new URLSearchParams(); if (category) p.set('category', category); if (q) p.set('q', q); if (page) p.set('page', page);
      return call('/forum/threads?' + p.toString());
    },
    async thread(id) { return call('/forum/threads/' + id); },
    async newThread(title, body, category) { return call('/forum/threads', { method: 'POST', body: { title, body, category } }); },
    async reply(id, body) { return call('/forum/threads/' + id + '/replies', { method: 'POST', body: { body } }); },
    async gallery(sort) { return call('/gallery?sort=' + (sort || 'new')); },
    async galleryItem(id) { return call('/gallery/' + id); },
    async likeGallery(id) { return call('/gallery/' + id + '/like', { method: 'POST', body: {} }); },
    async publishGallery(title, description, language, code) { return call('/gallery', { method: 'POST', body: { title, description, language, code } }); },
    async challenges() { return call('/challenges'); },

    // ---- mistakes / study / portfolio / referral / battles ----
    async addMistake(lesson_id, error, code) { return call('/me/errors', { method: 'POST', body: { lesson_id, error, code } }).catch(() => null); },
    async mistakes() { return (await call('/me/errors')).mistakes || []; },
    async resolveMistake(id) { return call('/me/errors/' + id + '/resolve', { method: 'POST', body: {} }); },
    async session(minutes, kind) { return call('/me/sessions', { method: 'POST', body: { minutes, kind: kind || 'focus' } }); },
    async patchProfile(patch) { return call('/me/profile', { method: 'PATCH', body: patch }); },
    async portfolio(username) { return call('/portfolio/' + encodeURIComponent(username)); },
    async claimReferral(code) { return call('/me/referral/claim', { method: 'POST', body: { code } }); },
    async battles() { return call('/battles'); },
    async createBattle(challenge_id) { return call('/battles', { method: 'POST', body: { challenge_id } }); },
    async joinBattle(id) { return call('/battles/' + id + '/join', { method: 'POST', body: {} }); },
    async battleResult(id, passed, code) { try { return await call('/battles/' + id + '/result', { method: 'POST', body: { passed, code } }); } catch (e) { if (e.status === 409 && e.code === 'battle_waiting') return { ok: true, waiting: true, xp_awarded: 0 }; throw e; } },

    // ---- admin ----
    async adminOverview() { return call('/admin/overview'); },
    async adminUsers(q) { return call('/admin/users?limit=50' + (q ? '&q=' + encodeURIComponent(q) : '')); },
    async adminPatchUser(id, patch) { return call('/admin/users/' + id, { method: 'PATCH', body: patch }); },
    async adminResetCode(id) { return call('/admin/users/' + id + '/reset-code', { method: 'POST', body: {} }); },
    async adminRevokeCert(id, reason) { return call('/admin/certificates/' + id + '/revoke', { method: 'POST', body: { reason: reason || '' } }); },
    async adminDeleteUser(id) { return call('/admin/users/' + id, { method: 'DELETE' }); },
    async adminHideUser(id) { return call('/admin/users/' + id + '/hide', { method: 'POST', body: {} }); },
    // ---- learning tools ----
    async flashcards(due) { return call('/me/flashcards' + (due ? '?due=1&limit=500' : '?limit=500')); },
    async flashReview(card_id, correct) { return call('/me/flashcards/review', { method: 'POST', body: { card_id: card_id, correct: !!correct } }); },
    async flashBulk(reviews) { return call('/me/flashcards/bulk', { method: 'POST', body: { reviews: reviews.slice(0, 100) } }); },
    async quizSave(lesson_id, score, total) { return call('/me/quiz', { method: 'POST', body: { lesson_id: lesson_id, score: score, total: total } }); },
    async quizResults() { return call('/me/quiz'); },
    async notes(lessonId) { return call('/me/notes' + (lessonId ? '?lesson_id=' + encodeURIComponent(lessonId) : '')); },
    async noteSave(lessonId, text) { return call('/me/notes/' + encodeURIComponent(lessonId), { method: 'PUT', body: { text: text } }); },
    async noteDelete(lessonId) { return call('/me/notes/' + encodeURIComponent(lessonId), { method: 'DELETE' }); },
    async mentor(message, ctx) { return call('/mentor', { method: 'POST', body: { message: message, context: ctx || {} } }); },
    async mentorUsage() { return call('/mentor/usage'); },
    async adminErrors(hours) { return call('/admin/errors?hours=' + (hours || 24)); },
    async adminBackup() { return call('/admin/backup/run', { method: 'POST', body: {} }); }
  };
})();


/* ===== router.js ===== */
/* MAHMOUD CODE — unified route keeper for feature-chunk routes */
(function () {
  window.__mcRoutes = window.__mcRoutes || {};
  window.mcRoute = function (page, fn) { window.__mcRoutes[page] = fn; };
  window.mcRole = function () { try { var u = JSON.parse(localStorage.getItem('mcode.user') || 'null'); return (u && u.role) || ''; } catch (e) { return ''; } };
  window.mcStaff = function () { var r = window.mcRole(); return r === 'admin' || r === 'teacher'; };
  function curPage() { return (location.hash || '#/').slice(2).split('?')[0].split('/')[0]; }
  function app() { return document.getElementById('app'); }
  function looksHome() {
    var a = app();
    return !!a && (a.innerText || '').indexOf('ابدأ من الصفر') >= 0 && (a.innerText || '').indexOf('درس ومشروع') >= 0;
  }
  /* a fresh #app per navigation: any render still in flight keeps writing into the
     detached node, so a slow page can never paint over the route you just opened */
  function freshApp() {
    var a = app();
    if (!a || !a.parentNode) return a;
    var n = document.createElement('main');
    n.id = 'app';
    n.className = a.className;
    n.dataset.mcPage = '';
    a.id = 'app-stale';
    a.parentNode.replaceChild(n, a);
    return n;
  }
  function keep() {
    var p = curPage(), a = app();
    if (!a) return;
    if (window.__mcLazy && window.__mcLazy.needs(p)) { window.__mcLazy.load(p); return; }
    var fn = window.__mcRoutes[p];
    if (!fn) return;
    if (a.dataset.mcPage === p && !looksHome()) return;
    if (a.dataset.mcPage && a.dataset.mcPage !== p) a = freshApp();
    a.dataset.mcPage = p;
    try { fn(); } catch (e) { /* let the chunk's own handler surface errors */ }
    a.dataset.mcPage = p;
  }
  window.addEventListener('hashchange', function () { freshApp(); setTimeout(keep, 60); });
  setTimeout(keep, 300);
  /* كان setInterval(keep, 700) شغال على طول — بقى مراقب على #app بس: أي حد يمسح الصفحة نرجّعها */
  (function watchApp() {
    var appEl = document.getElementById('app');
    if (!appEl) { setTimeout(watchApp, 300); return; }
    var pend = false;
    try {
      new MutationObserver(function () {
        if (pend) return;
        pend = true;
        setTimeout(function () { pend = false; keep(); }, 120);
      }).observe(appEl, { childList: true });
    } catch (e) { }
  })();
})();


/* ===== lazy.js ===== */
/* MAHMOUD CODE — module 19: on-demand route chunks (keeps first paint light) */
(function () {
  var V = '?v=mc17a7';
  var MAP = {
    codereview: ['reviewer.js'],
    card: ['extras2.js'], 'vs-ai': ['extras2.js'],
    daily: ['daily.js'],
    smart: ['phase3.js'], 'track-quiz': ['phase3.js'],
    center: ['control.js'],
    skills: ['skills.js'],
    pricing: ['pay.js', 'wallet.js'], pay: ['pay.js'], 'admin-pay': ['admin-pay.js'],
    projects: ['reviewer.js', 'projects.js'],
    achievements: ['phase4.js'],
    profile: ['identity.js'], u: ['identity.js'],
    followers: ['community.js'], following: ['community.js'], group: ['community.js'], groups: ['community.js'], room: ['community.js'],
    career: ['career.js'], cv: ['career.js'], interview: ['career.js'],
    'class': ['classroom.js'], classroom: ['classroom.js'],
    wallet: ['wallet.js'], 'admin-wallet': ['wallet.js'],
    insights: ['phase5.js'], 'admin-tools': ['phase5.js'], 'admin-content': ['admin-content.js'],
    gigs: ['gigs.js'], gig: ['gigs.js'], 'my-applications': ['gigs.js'], 'my-reviews': ['gigs.js'], staff: ['gigs.js']
  };
  var state = {}; window.__mcWalletPrefetch = null; (function () { var t = ''; try { t = localStorage.getItem('mcode.token') || ''; } catch (e) { return; } if (!t) return; var url = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1/me/wallet'; var p = fetch(url, { headers: { authorization: 'Bearer ' + t } }).then(function (r) { return r.json().then(function (j) { if (!r.ok || (j && j.ok === false)) { var e = new Error('HTTP ' + r.status); e.status = r.status; throw e; } return j; }); }); p.catch(function () { }); window.__mcWalletPrefetch = p; })();
  function curPage() { return (location.hash || '#/').slice(2).split('?')[0].split('/')[0]; }
  function inject(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = src + V; s.async = false;
      s.onload = function () { res(); };
      s.onerror = function () { rej(new Error(src)); };
      document.body.appendChild(s);
    });
  }
  function render(p) {
    var a = document.getElementById('app'), fn = window.__mcRoutes && window.__mcRoutes[p];
    if (!a || !fn) return false;
    a.dataset.mcPage = '';
    try { fn(); } catch (e) { console.warn('[lazy]', p, e); }
    a.dataset.mcPage = p;
    return true;
  }
  function fail(p) {
    var a = document.getElementById('app');
    if (!a || curPage() !== p) return;
    a.innerHTML = '<div style="max-width:520px;margin:60px auto;padding:26px;text-align:center;border:1px solid #2a3350;border-radius:14px">' +
      '<p style="margin:0 0 14px;font-size:15px">مش قادر أحمّل الصفحة دي. اتأكد من اتصال النت وجرب تاني.</p>' +
      '<button id="lzRetry" style="padding:9px 18px;border-radius:9px;border:0;background:#3b82f6;color:#fff;font:inherit;cursor:pointer">حاول تاني</button></div>';
    var b = document.getElementById('lzRetry');
    if (b) b.onclick = function () { state[p] = ''; load(p); };
  }
  /* تحميل مسبق للصفحات اللي بتتحمّل عند الطلب أول ما الماوس يعدّي على لينك بتاعها */
  document.addEventListener('mouseover', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href^="#/"]') : null;
    if (!a) return;
    var p = (a.getAttribute('href') || '').slice(2).split('?')[0].split('/')[0];
    if (MAP[p] && state[p] !== 'done' && state[p] !== 'loading') load(p);
  }, { passive: true });
  function skeleton(p) {
    var a = document.getElementById('app');
    if (!a || a.dataset.mcPage === p) return;
    if ((a.innerText || '').trim().length > 2) return;
    a.innerHTML = '<div class="mc-skel" aria-busy="true" aria-label="بنجهّز الصفحة"><i></i><i></i><i></i><i></i><i></i></div>';
  }
  function load(p) {
    if (!MAP[p] || state[p] === 'loading' || state[p] === 'done') return;
    state[p] = 'loading';
    skeleton(p);
    var files = MAP[p].slice();
    (function next() {
      if (!files.length) {
        state[p] = 'done';
        if (curPage() === p) render(p);
        return;
      }
      inject(files.shift()).then(next).catch(function () { state[p] = 'failed'; fail(p); });
    })();
  }

  /* compact header on desktop + hide QA account name */
  (function () {
    var css = '@media(min-width:901px){header{flex-wrap:nowrap;max-width:100%;overflow:hidden}.mainnav{flex-wrap:nowrap;gap:2px;min-width:0;flex:1 1 auto;overflow-x:auto;scrollbar-width:none}.mainnav::-webkit-scrollbar{display:none}.mainnav a{padding:6px 9px;font-size:12.5px;white-space:nowrap}.topstats{gap:6px;flex:0 0 auto}.topstats .chip{padding:5px 9px;font-size:12.5px}.chip-user b{max-width:88px}}' +
      'html,body{max-width:100%;overflow-x:hidden}' +
      '@media(min-width:901px){.mainnav a[href="#/map"],.mainnav a[href="#/cards"],.mainnav a[href="#/glossary"],.mainnav a[href="#/algo"],.mainnav a[href="#/algorithms"],.mainnav a[data-nav="tools"],.mainnav a[data-tools]{display:none}}';
    var st = document.createElement('style');
    st.textContent = css;
    document.head.appendChild(st);
  })();

  /* header: clear sign-in entry for guests */
  function authToggle() {
    var on = false;
    try { on = !!localStorage.getItem('mcode.token'); } catch (e) {}
    var lb = document.getElementById('loginBtn'), sb = document.getElementById('signupBtn'), cu = document.getElementById('chipUser');
    if (lb) lb.style.display = on ? 'none' : '';
    if (sb) sb.style.display = on ? 'none' : '';
    if (cu) cu.style.display = on ? '' : 'none';
    if (on && cu) {
      var b = cu.querySelector('b');
      var nm = (b && b.textContent) || '';
      if (b && /اختبار|^qa[._]/i.test(nm)) b.textContent = 'حسابي';
    }
  }
  window.__mcAuthToggle = authToggle;
  setTimeout(authToggle, 300);
  setTimeout(authToggle, 1200);
  window.addEventListener('hashchange', function () { setTimeout(authToggle, 300); });
  /* كان كل 2.5 ثانية بيكتب style على عناصر الهيدر — بقى على أحداث الدخول/الخروج بس */
  window.addEventListener('storage', function () { setTimeout(authToggle, 100); });
  window.addEventListener('mcode:auth', function () { setTimeout(authToggle, 100); });


  /* CodeMirror loads only on the pages that need it, then mounts into the editor already on screen.
     No route re-render: re-rendering #app once CM arrived is what caused the 0.6+ CLS on lesson pages. */
  var CM_BASE = 'https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.16/';
  var CM_URLS = [CM_BASE + 'codemirror.min.css', CM_BASE + 'codemirror.min.js', CM_BASE + 'mode/xml/xml.min.js',
    CM_BASE + 'mode/css/css.min.js', CM_BASE + 'mode/javascript/javascript.min.js', CM_BASE + 'mode/python/python.min.js',
    CM_BASE + 'addon/edit/closebrackets.min.js', CM_BASE + 'addon/edit/matchbrackets.min.js'];
  var cmP = null;
  function addAsset(u) {
    return new Promise(function (res) {
      var el;
      if (/\.css$/.test(u)) { el = document.createElement('link'); el.rel = 'stylesheet'; el.href = u; }
      else { el = document.createElement('script'); el.src = u; el.async = false; }
      el.onload = function () { res(); };
      el.onerror = function () { res(); };
      (el.tagName === 'LINK' ? document.head : document.body).appendChild(el);
    });
  }
  function loadCM() {
    if (window.CodeMirror) { try { window.__mcMountCM && window.__mcMountCM(); } catch (e) { } return Promise.resolve(); }
    if (cmP) return cmP;
    cmP = CM_URLS.reduce(function (chain, u) { return chain.then(function () { return addAsset(u); }); }, Promise.resolve())
      .then(function () { try { window.__mcMountCM && window.__mcMountCM(); } catch (e) { } });
    return cmP;
  }
  window.__mcLoadCM = loadCM;
  function cmRoute() {
    /* only the classic lesson editor uses CodeMirror: scenes pages and the playground do not */
    if (document.getElementById('editor')) loadCM();
  }
  window.addEventListener('hashchange', cmRoute);
  setTimeout(cmRoute, 300);

  window.__mcLazy = {
    needs: function (p) { return !!MAP[p] && state[p] !== 'done' && state[p] !== 'loading'; },
    load: load,
    render: render,
    state: state
  };
})();


/* ===== lesson-rich.js?v=mc23l6 ===== */
/* MAHMOUD CODE — lesson page: read from the API, fall back to the bundled curriculum */
(function () {
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';

  /* ---------- reading comfort ---------- */
  (function css() {
    var st = document.createElement('style');
    st.textContent = [
      '.lesson-title{font-size:clamp(22px,3.2vw,32px);line-height:1.35;margin:6px 0 10px}',
      '#lessonProse{max-width:720px;line-height:1.85;font-size:15.5px}',
      '#lessonProse p{margin:0 0 14px}',
      '#lessonProse h3{margin:26px 0 10px;font-size:17px;color:#c9b8ff;line-height:1.5}',
      '#lessonProse h3:first-child{margin-top:0}',
      '#lessonProse pre{background:#08080f;border:1px solid var(--line);border-radius:12px;padding:14px 16px;overflow:auto;margin:14px 0;direction:ltr;text-align:left;font-size:13px;line-height:1.7}',
      '#lessonProse code{background:rgba(255,255,255,.07);padding:2px 6px;border-radius:6px;font-size:.92em}',
      '#lessonProse pre code{background:none;padding:0}',
      '#lessonProse ul,#lessonProse ol{margin:0 0 14px;padding-inline-start:22px}',
      '#lessonProse li{margin:0 0 6px}',
      '#lessonProse details{background:rgba(124,92,255,.08);border:1px solid rgba(124,92,255,.32);border-radius:12px;padding:10px 14px;margin:14px 0}',
      '#lessonProse summary{cursor:pointer;font-weight:700;color:#c9b8ff;list-style:none}',
      '#lessonProse summary::-webkit-details-marker{display:none}',
      '#lessonProse summary::before{content:"▸ ";color:#a78bfa}',
      '#lessonProse details[open] summary::before{content:"▾ "}',
      '#lessonProse details[open] summary{margin-bottom:8px}',
      '#lessonProse ul li,#lessonProse ol li{margin:0 0 6px}',
      '#lessonProse .lead{background:rgba(124,92,255,.10);border:1px solid rgba(124,92,255,.35);border-radius:12px;padding:14px 16px;margin:0 0 18px;font-size:15px}'
    ].join('');
    document.head.appendChild(st);
  })();

  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  /* العربي جوه الكود: الكود كله LTR، فأي مقطع عربي جواه لازم يبقى RTL run لوحده
     وإلا الكلمات والرموز حواليه بتتقلب (cout << "أهلاً" كانت بتطلع مقلوبة) */
  var AR_RUN = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]+(?:[ \t]+[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]+)*/g;
  function codeHtml(txt) {
    var s = String(txt == null ? '' : txt);
    var out = '', last = 0, m;
    AR_RUN.lastIndex = 0;
    while ((m = AR_RUN.exec(s))) {
      out += esc(s.slice(last, m.index));
      out += '<bdi dir="rtl">' + esc(m[0]) + '</bdi>';
      last = m.index + m[0].length;
    }
    out += esc(s.slice(last));
    return out;
  }


  /* split a plain-text lesson body into readable blocks */
  /* Latin words / code inside Arabic prose flip under RTL — isolate each run (LRI…PDI) */
  function isolate(txt) {
    var s = String(txt == null ? '' : txt).replace(/[#@]?[A-Za-z][A-Za-z0-9_.:#<>\/=+\-*(){}\[\];:'"]*/g, function (m) {
      var tail = '';
      var t = m.match(/[.,;:]+$/);
      if (t) { tail = t[0]; m = m.slice(0, -tail.length); }   /* sentence punctuation stays outside the isolate */
      return '\u2066' + m + '\u2069' + tail;
    });
    /* merge runs separated by spaces only: "return 0" / "using namespace std" stay one LTR block */
    return s.replace(/\u2069([ \t]+)\u2066/g, '$1');
  }

  function toBlocks(text) {
    var lines = String(text || '').split(/\r?\n/);
    var out = [], buf = [], code = null;
    function flushP() { if (buf.length) { out.push('<p>' + esc(isolate(buf.join(' '))) + '</p>'); buf = []; } }
    for (var i = 0; i < lines.length; i++) {
      var ln = lines[i];
      if (/^\s*```/.test(ln)) {
        flushP();
        if (code === null) { code = []; } else { out.push('<pre><code>' + codeHtml(code.join('\n')) + '</code></pre>'); code = null; }
        continue;
      }
      if (code !== null) { code.push(ln); continue; }
      if (!ln.trim()) { flushP(); continue; }
      if (/^\s*(▸|#{1,3}\s|—\s)/.test(ln)) { flushP(); out.push('<h3>' + esc(ln.replace(/^\s*(▸|#{1,3})\s*/, '')) + '</h3>'); continue; }
      buf.push(ln.trim());
    }
    if (code !== null && code.length) out.push('<pre><code>' + codeHtml(code.join('\n')) + '</code></pre>');
    flushP();
    return out.join('');
  }

  function looksHtml(t) {
    return /<\/?(h[1-6]|p|ul|ol|li|pre|code|details|summary|strong|em|b|i|blockquote|table|tr|td|th|br|hr|a)\b/i.test(String(t || ''));
  }
  function sanitize(html) {
    return String(html || '')
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<style[\s\S]*?<\/style>/gi, '')
      .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
      .replace(/javascript:/gi, '');
  }

  function enhanceProse() {
    var prose = document.getElementById('lessonProse');
    if (!prose || prose.dataset.mcEnhanced) return;
    var raw = prose.innerText || '';
    if (raw.length < 40) return;
    if (prose.querySelector('h3, pre')) { prose.dataset.mcEnhanced = '1'; return; }
    prose.dataset.mcEnhanced = '1';
    prose.innerHTML = toBlocks(raw);
  }

  /* deleted lessons (404 unknown_lesson) are remembered for the session so no page keeps asking */
  (function guardDeletedLessons() {
    var BAD_KEY = 'mc.badLessons';
    function badMap() { try { return JSON.parse(sessionStorage.getItem(BAD_KEY) || '{}') || {}; } catch (e) { return {}; } }
    function markBad(id) { try { var m = badMap(); if (!m[id]) { m[id] = 1; sessionStorage.setItem(BAD_KEY, JSON.stringify(m)); } } catch (e) { } }
    function idOf(url) {
      var m = /\/v1\/lessons\/([^\/?]+)/.exec(url || '');
      if (!m) return '';
      try { return decodeURIComponent(m[1]); } catch (e) { return m[1]; }
    }
    function gone() {
      var body = JSON.stringify({ ok: false, error: { code: 'unknown_lesson', message: 'this lesson does not exist' } });
      return new Response(body, { status: 404, headers: { 'content-type': 'application/json' } });
    }
    var orig = window.fetch;
    window.fetch = function (input, init) {
      var url = typeof input === 'string' ? input : (input && input.url) || '';
      var id = idOf(url);
      if (id && badMap()[id]) return Promise.resolve(gone());
      return orig.apply(this, arguments).then(function (res) {
        try { if (id && res && res.status === 404) markBad(id); } catch (e) { }
        return res;
      });
    };
  })();

  function currentId() {
    var h = location.hash || '';
    if (h.indexOf('#/lesson/') !== 0) return '';
    return decodeURIComponent(h.slice(9).split('?')[0]);
  }

  async function sync() {
    var id = currentId();
    if (!id) return;
    var titleEl = document.querySelector('h1.lesson-title');
    var prose = document.getElementById('lessonProse');
    if (!titleEl || !prose) return;
    try {
      var r = await fetch(API + '/lessons/' + encodeURIComponent(id), { headers: token() ? { authorization: 'Bearer ' + token() } : {} });
      if (!r.ok) return;                       // 403 = locked lesson: keep the local copy
      var j = await r.json();
      var L = j.lesson || j;
      if (!L || !L.title) return;
      if (L.title && L.title !== titleEl.textContent.trim()) titleEl.textContent = L.title;
      if (L.content && L.content.trim().length > 40) {
        var fmt = j.content_format || L.content_format || '';
        var html = looksHtml(L.content) ? sanitize(L.content) : toBlocks(L.content);
        if (prose.innerHTML.trim() !== html.trim()) { prose.innerHTML = html; prose.dataset.mcEnhanced = '1'; }
      }
    } catch (e) { /* offline or blocked: the bundled lesson stays */ }
  }

  function run() {
    var tries = 0;
    (function tick() {
      var prose = document.getElementById('lessonProse');
      if (!prose && tries < 12) { tries++; return setTimeout(tick, 300); }
      enhanceProse();
      sync();
    })();
  }

  window.addEventListener('hashchange', function () { setTimeout(run, 900); setTimeout(run, 2600); });
  setTimeout(run, 1200);
})();


/* ===== lockdown.js ===== */
/* MAHMOUD CODE — paid-content lockdown: no local lesson content for tracks the student does not own */
(function () {
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  var owned = null;          /* {all:bool, ids:{track:true}} */
  var stripped = false;
  var trackInfo = {};        /* trackId -> {owned, preview, price} — from /tracks, so a locked lesson is never requested */
  var accessOk = false;      /* true only when the access map really loaded: never fake a paywall on a network failure */

  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function isLockedPaywall() { try { return document.body.classList.contains('mc-locked-lesson'); } catch (e) { return false; } }

  /* remove every field that could show paid content */
  function scrubLesson(l) {
    if (!l) return;
    delete l.blocks; delete l.solution; delete l.checks; delete l.checks_js; delete l.code;
    delete l.starter; delete l.answer; delete l.explain; delete l.explanation; delete l.tests;
    delete l.content; delete l.body; delete l.html;
  }

  function lessonTrackId(id) {
    var t = window.CURRICULUM || [];
    for (var i = 0; i < t.length; i++) {
      var ls = t[i].lessons || [];
      for (var k = 0; k < ls.length; k++) { if (ls[k] && ls[k].id === id) return t[i].id; }
    }
    var sc = window.SRV_CURRICULUM || [];
    for (var j = 0; j < sc.length; j++) {
      var l2 = sc[j].lessons || [];
      for (var m = 0; m < l2.length; m++) { if (l2[m] && l2[m].id === id) return sc[j].id; }
    }
    return '';
  }

  function jsonRes(status, body) {
    try { return new Response(JSON.stringify(body), { status: status, headers: { 'content-type': 'application/json' } }); }
    catch (e) { return null; }
  }

  function paywallFor(trackId) {
    var info = trackInfo[trackId] || {};
    return jsonRes(402, { ok: false, error: { code: 'payment_required', message: 'المحتوى ده جوه مسار مدفوع — فعّل المسار الأول وبعدها هيتفتح', message_en: 'this lesson is part of a paid track', track_id: trackId, preview_lesson_id: info.preview || '', price_egp: Number(info.price || 0) } });
  }

  function loadCurriculumOnce() {
    if ((window.SRV_CURRICULUM || []).length) return Promise.resolve();
    return (window.__mcOrigFetch || window.fetch)(API + '/curriculum').then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (j && j.tracks && j.tracks.length) { try { window.SRV_CURRICULUM = j.tracks; } catch (e) { } }
    }).catch(function () { });
  }

  function loadTrackInfo() {
    if (!token()) return Promise.resolve();
    return (window.__mcOrigFetch || window.fetch)(API + '/tracks', { headers: { authorization: 'Bearer ' + token() } }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j) return;
      (j.tracks || []).forEach(function (t) {
        trackInfo[String(t.id)] = { owned: !!t.owned, preview: t.preview_lesson_id || '', price: t.price_egp || 0 };
      });
      try { window.__mcTrackInfo = trackInfo; } catch (e) {}
    }).catch(function () { });
  }

  var accessP = null;
  function accessReady() {
    if (!accessP) accessP = Promise.all([loadCurriculumOnce(), loadTrackInfo()]).then(loadAccess, loadAccess);
    return accessP;
  }

  function applyAccess(acc) {
    if (!acc) return;
    var all = !!acc.all;
    var ids = {};
    (acc.tracks || []).forEach(function (t) { ids[String(t)] = true; });
    owned = { all: all, ids: ids };
    var tracks = window.CURRICULUM || [];
    tracks.forEach(function (t) {
      var mine = all || ids[String(t.id)];
      (t.lessons || []).forEach(function (l, k) {
        var preview = k === 0;                 /* the first lesson of every track is the free preview */
        if (!mine && !preview) scrubLesson(l);
      });
    });
    stripped = true;
    try { window.__mcContentLocked = !all; } catch (e) {}
  }

  async function loadAccess() {
    if (!token()) { applyAccess({ all: false, tracks: [] }); return; }   /* guests: previews only */
    try {
      var r = await fetch(API + '/me/access', { headers: { authorization: 'Bearer ' + token() } });
      if (r.ok) { applyAccess(await r.json()); accessOk = true; return; }
    } catch (e) {}
    try {
      var r2 = await fetch(API + '/tracks', { headers: { authorization: 'Bearer ' + token() } });
      if (r2.ok) {
        var j = await r2.json();
        var list = (j.tracks || []).filter(function (t) { return t.owned; }).map(function (t) { return t.id; });
        applyAccess({ all: list.length === (j.tracks || []).length && list.length > 0, tracks: list });
        accessOk = true;
        return;
      }
    } catch (e) {}
    applyAccess({ all: false, tracks: [] });
  }

  /* إعادة جلب الصلاحيات: بعد موافقة الأدمن على الدفع، الصفحة المفتوحة لازم تلاحظ من غير ريفريش */
  var lastAccessAt = 0;
  window.__mcRefreshAccess = function () {
    accessP = null; accessOk = false;
    return loadAccess().catch(function () { });
  };
  window.addEventListener('hashchange', function () {
    var head = (location.hash || '').slice(2).split('/')[0];
    if (['lesson', 'track', 'dashboard', 'exams', 'courses', 'wallet'].indexOf(head) < 0) return;
    if (Date.now() - lastAccessAt < 4000) return;      /* مش هنضرب السيرفر مع كل تنقّل */
    lastAccessAt = Date.now();
    accessP = null;
    loadAccess().catch(function () { });
  });

  /* any 402 from the lesson/scenes endpoints: wipe local content, never fall back */
  var origFetch = window.fetch;
  try { window.__mcOrigFetch = origFetch; } catch (e) { }
  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : (input && input.url) || '';
    /* never ask the server for a lesson we already know is locked, and never call /lessons with no id */
    var lm = url.match(/\/v1\/lessons(?:\/([^\/?]*))?(?:\/|\?|$)/);
    if (lm) {
      var lid = '';
      try { lid = decodeURIComponent(lm[1] || ''); } catch (e) { lid = lm[1] || ''; }
      if (!lid) return Promise.resolve(jsonRes(404, { ok: false, error: { code: 'unknown_lesson', message: 'الدرس مش موجود' } }));
      /* wait for the access map once, then decide locally: a locked or unknown lesson is never requested */
      return accessReady().then(function () {
        var known = (window.CURRICULUM || []).length > 0 || (window.SRV_CURRICULUM || []).length > 0;
        var tid = lessonTrackId(lid);
        if (known && !tid) return jsonRes(404, { ok: false, error: { code: 'unknown_lesson', message: 'الدرس ده مش موجود في المنهج الحالي' } });
        if (accessOk && owned && !owned.all && tid) {
          var info = trackInfo[tid] || {};
          if (!owned.ids[tid] && lid !== info.preview) return paywallFor(tid);
        }
        return origFetch.apply(window, [input, init]);
      });
    }
    return origFetch.apply(this, arguments).then(function (res) {
      try {
        if (res && res.status === 402 && /\/lessons\//.test(url)) {
          var prose = document.getElementById('lessonProse');
          if (prose) prose.innerHTML = '';
          var app = document.getElementById('app');
          if (app) {
            var keep = document.getElementById('mcLockScreen');
            Array.prototype.slice.call(app.children).forEach(function (ch) { if (ch !== keep) ch.remove(); });
          }
          try { document.body.classList.add('mc-locked-lesson'); } catch (e) {}
        }
      } catch (e) {}
      return res;
    });
  };

  /* if the lesson page paints while the paywall is up, clear the prose again */
  (function () {
    /* أول 3 ثواني فحص سريع (الصفحة لسه بترسم)، بعدها كل 1.5 ثانية بدل 0.5 */
    var fast = 0;
    var t = setInterval(function () {
      if (!isLockedPaywall()) return;
      var prose = document.getElementById('lessonProse');
      if (prose && prose.innerHTML) prose.innerHTML = '';
    }, 500);
    setTimeout(function () { clearInterval(t); setInterval(function () {
      if (!isLockedPaywall()) return;
      var prose = document.getElementById('lessonProse');
      if (prose && prose.innerHTML) prose.innerHTML = '';
    }, 1500); }, 3000);
  })();

  accessReady();
  window.addEventListener('hashchange', function () { if (!stripped) loadAccess(); });
  window.__mcLockdown = { reload: loadAccess, owned: function () { return owned; } };
})();


/* ===== auth-v2.js?v=mc16b18 ===== */
function refCode() { try { var m = (location.search || "").match(/[?&]ref=([A-Za-z0-9]+)/) || (location.hash || "").match(/[?&]ref=([A-Za-z0-9]+)/); return m ? m[1] : ""; } catch (e) { return ""; } }
/* referral code from ?ref= or #/account?ref= */
window.mcRefCode = window.mcRefCode || function () { try { var m = (location.search || "").match(/[?&]ref=([A-Za-z0-9]+)/) || (location.hash || "").match(/[?&]ref=([A-Za-z0-9]+)/); return m ? m[1] : ""; } catch (e) { return ""; } };
function refCode() { return (window.mcRefCode ? window.mcRefCode() : ""); }
/* MAHMOUD CODE — auth screen: minimal, phone + password.
   Guests see the logo and the card only; the rest of the platform stays behind the gate. */
(function () {
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  var mode = 'login';

  function app() { return document.getElementById('app'); }
  function tok() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  var useEmail = false;
  function legacy() { return false; }

  /* ---------- styles ---------- */
  (function css() {
    var st = document.createElement('style');
    st.textContent = [
      'body.mc-locked header{display:none}',
      'body.mc-locked .app{padding:0}',
      '.mcauth{min-height:100dvh;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px 18px;box-sizing:border-box}',
      '.mcauth-logo{font-weight:900;font-size:17px;letter-spacing:.5px;color:#fff;display:flex;align-items:center;gap:8px;margin-bottom:22px;direction:ltr}',
      '.mcauth-logo i{font-style:normal;color:var(--cyan)}',
      '.mcauth-card{width:100%;max-width:380px;background:rgba(16,18,32,.92);border:1px solid rgba(255,255,255,.09);border-radius:18px;padding:22px 20px;box-shadow:0 24px 60px rgba(0,0,0,.45)}',
      '.mcauth-tabs{display:flex;gap:6px;background:rgba(255,255,255,.05);border-radius:11px;padding:4px;margin-bottom:18px}',
      '.mcauth-tabs button{flex:1;border:0;background:none;color:var(--muted);font:inherit;font-size:13px;padding:9px 0;border-radius:8px;cursor:pointer}',
      '.mcauth-tabs button.on{background:rgba(124,92,255,.9);color:#fff}',
      '.mcauth-f{display:block;margin-bottom:12px}',
      '.mcauth-f span{display:block;font-size:12.5px;color:var(--muted);margin-bottom:6px}',
      '.mcauth-f input{width:100%;box-sizing:border-box;background:#0a0b14;border:1px solid rgba(255,255,255,.12);border-radius:11px;padding:12px 13px;color:#fff;font:inherit;font-size:14px}',
      '.mcauth-f input:focus{outline:none;border-color:rgba(124,92,255,.8)}',
      '.mcauth-e{color:#f87171;font-size:12px;margin-top:5px;min-height:0}',
      '.mcauth-go{width:100%;border:0;border-radius:11px;padding:13px 0;font:inherit;font-size:14.5px;font-weight:700;color:#fff;background:linear-gradient(120deg,#7c5cff,#4f7bff);cursor:pointer;margin-top:4px}',
      '.mcauth-go:disabled{opacity:.6}',
      '.mcauth-note{color:rgba(255,255,255,.34);font-size:12px;margin:18px 0 0;text-align:center}',
      '.mcauth-alt{display:block;text-align:center;margin-top:12px;color:rgba(255,255,255,.45);font-size:12px;text-decoration:none}',
      '.mcauth.kb{justify-content:flex-start;padding-top:12px}',
      '.mcauth.kb .mcauth-logo{margin-bottom:12px}',
      '@media(max-height:640px){.mcauth{padding:14px 16px}.mcauth-logo{margin-bottom:12px}.mcauth-card{padding:16px}}'
    ].join('');
    document.head.appendChild(st);
  })();

  function field(id, label, type, placeholder, extra) {
    return '<label class="mcauth-f"><span>' + label + '</span>' +
      '<input id="' + id + '" type="' + type + '"' + (extra || '') + ' placeholder="' + esc(placeholder) + '">' +
      '<div class="mcauth-e" id="' + id + 'E"></div></label>';
  }

  function render() {
    var isSignup = mode === 'signup';
    document.body.classList.add('mc-locked');
    app().innerHTML =
      '<div class="mcauth">' +
        '<div class="mcauth-logo"><i>&lt;/&gt;</i> MAHMOUD CODE</div>' +
        '<div class="mcauth-card">' +
          '<div class="mcauth-tabs"><button id="auTabLogin" class="' + (isSignup ? '' : 'on') + '">دخول</button>' +
          '<button id="auTabSignup" class="' + (isSignup ? 'on' : '') + '">حساب جديد</button></div>' +
          (isSignup ? field('auName', 'الاسم', 'text', 'اسمك') : '') +
          (isSignup || !useEmail
            ? field('auPhone', 'رقم التليفون', 'tel', '01xxxxxxxxx', ' dir="ltr" inputmode="tel" autocomplete="tel"')
            : field('auEmail', 'البريد الإلكتروني', 'email', 'you@example.com', ' dir="ltr" inputmode="email" autocomplete="email"')) +
          field('auPass', 'كلمة السر', 'password', '••••••••', ' autocomplete="' + (isSignup ? 'new-password' : 'current-password') + '"') +
          (isSignup ? field('auPass2', 'تأكيد كلمة السر', 'password', '••••••••', ' autocomplete="new-password"') : '') +
          '<button class="mcauth-go" id="auGo">' + (isSignup ? 'إنشاء الحساب' : 'دخول') + '</button>' +
          (isSignup ? '' : '<a href="#/account" class="mcauth-alt" id="auMail">' + (useEmail ? 'الدخول بالرقم' : 'دخول بالبريد') + '</a>' +
            '<a href="#/account/reset" class="mcauth-alt" id="mcForgot" data-mc-rp-link="1">نسيت كلمة السر؟</a>') +
        '</div>' +
        '<p class="mcauth-note">' + (isSignup ? 'ابدأ من هنا.' : 'كمّل من حيث وقفت.') + '</p>' +
      '</div>';

    document.getElementById('auTabLogin').onclick = function () { mode = 'login'; render(); };
    document.getElementById('auTabSignup').onclick = function () { mode = 'signup'; render(); };
    var mailLink = document.getElementById('auMail');
    if (mailLink) mailLink.onclick = function (e) {
      e.preventDefault();
      useEmail = !useEmail;
      render();
    };
    document.getElementById('auGo').onclick = submit;
    document.querySelectorAll('.mcauth-f input').forEach(function (inp) {
      inp.onkeydown = function (ev) { if (ev.key === 'Enter') submit(); };
      inp.oninput = function () { var e = document.getElementById(inp.id + 'E'); if (e) e.textContent = ''; };
      inp.onfocus = function () {
        if (window.__mcAutoFocus) return;
        var w = document.querySelector('.mcauth');
        if (w) w.classList.add('kb');
        setTimeout(function () { try { inp.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) {} }, 220);
      };
      inp.onblur = function () {
        setTimeout(function () {
          if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
          var w = document.querySelector('.mcauth');
          if (w) w.classList.remove('kb');
        }, 120);
      };
    });
    refCode();   /* نمسك كود الإحالة بدري، وبنستخدمه وقت التسجيل بس */
    var first = document.querySelector('.mcauth-f input');
    if (first && window.innerWidth > 700) setTimeout(function () {
      window.__mcAutoFocus = true;
      try { first.focus({ preventScroll: true }); } catch (e) {}
      setTimeout(function () { window.__mcAutoFocus = false; }, 400);
    }, 250);
  }

  function setErr(id, text) {
    var e = document.getElementById(id + 'E');
    if (e) e.textContent = text || '';
  }

  function normPhone(v) { return String(v || '').replace(/[^\d+]/g, ''); }

  /* كود الإحالة: بنمسكه من اللينك وقت الزيارة ونحتفظ بيه لحد التسجيل نفسه بس.
     مفيش أي أثر ليه لو الشخص دخل بس أو عمل دخول بحساب موجود. */
  function refCode() {
    try {
      var m = (location.search || '').match(/[?&]ref=([A-Za-z0-9]{4,24})/) || (location.hash || '').match(/[?&]ref=([A-Za-z0-9]{4,24})/);
      if (m) { sessionStorage.setItem('mc.ref', m[1]); return m[1]; }
      return sessionStorage.getItem('mc.ref') || '';
    } catch (e) { return ''; }
  }

  async function phoneAuth(path, body) {
    var r = await fetch(API + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    var j = {};
    try { j = await r.json(); } catch (e) {}
    if (!r.ok) {
      var err = new Error((j && j.error && j.error.message) || ('HTTP ' + r.status));
      err.status = r.status;
      err.code = j && j.error && j.error.code;
      throw err;
    }
    return j;
  }

  function saveSession(j) {
    var t = j.token || (j.data && j.data.token) || '';
    if (!t) return false;
    try {
      localStorage.setItem('mcode.token', t);
      localStorage.setItem('mcode.user', JSON.stringify(j.user || (j.data && j.data.user) || {}));
    } catch (e) {}
    return true;
  }

  async function submit() {
    var isSignup = mode === 'signup';
    var go = document.getElementById('auGo');
    if (!go || go.disabled) return;                 /* دبل-كليك مبيبيعش تسجيل دخولين */
    var phoneEl = document.getElementById('auPhone');
    var emailEl = document.getElementById('auEmail');
    var phone = phoneEl ? normPhone(phoneEl.value) : '';
    var email = emailEl ? String(emailEl.value || '').trim() : '';
    var useMail = !isSignup && !!emailEl;           /* وضع «دخول بالبريد» */
    var pass = (document.getElementById('auPass') || {}).value || '';
    var name = document.getElementById('auName') ? document.getElementById('auName').value.trim() : '';
    var p2 = document.getElementById('auPass2') ? document.getElementById('auPass2').value : null;
    ['auPhone', 'auEmail', 'auPass', 'auPass2', 'auName'].forEach(function (id) { setErr(id, ''); });
    if (isSignup && !name) return setErr('auName', 'اكتب اسمك.');
    if (useMail) {
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(email)) return setErr('auEmail', 'اكتب بريد إلكتروني صح، زي you@example.com.');
    } else if (phone.length < 10) {
      return setErr('auPhone', 'رقم الموبايل لازم يكون 11 رقم ويبدأ بـ01.');
    }
    if (pass.length < 8) return setErr('auPass', 'كلمة السر ضعيفة — ٨ حروف على الأقل وفيها أرقام.');
    if (isSignup && p2 !== pass) return setErr('auPass2', 'كلمتا السر مش متطابقتين.');
    go.disabled = true;
    var label = go.textContent;
    go.textContent = '…';
    try {
      var creds = useMail ? { email: email, password: pass } : { phone: phone, password: pass };
      var j = await phoneAuth(isSignup ? '/auth/register' : '/auth/login',
        isSignup ? Object.assign({ phone: phone, password: pass, password_confirm: p2, name: name }, (refCode() ? { ref: refCode() } : {})) : creds);
      if (saveSession(j)) {
        try {
          if (isSignup) { localStorage.setItem('mc.onboard', 'pending'); localStorage.removeItem('mc.onboardAt'); sessionStorage.removeItem('mc.ref'); }
        } catch (e) {}
        document.body.classList.remove('mc-locked');
        var nx = '';
        try { nx = sessionStorage.getItem('mc.next') || ''; sessionStorage.removeItem('mc.next'); } catch (e9) { }
        if (!isSignup && !(nx && nx.indexOf('#/') === 0 && nx.indexOf('#/account') !== 0)) nx = '';
        location.hash = nx || (isSignup ? '#/dashboard' : '#/');
        setTimeout(function () { location.reload(); }, 200);
        return;
      }
      setErr('auPhone', 'السيرفر رجّع رد غير متوقع.');
    } catch (e) {
      var map = {
        invalid_phone: ['auPhone', 'رقم الموبايل لازم يكون 11 رقم ويبدأ بـ01.'],
        phone_taken: ['auPhone', 'الرقم ده متسجل عليه حساب بالفعل، جرّب تسجّل دخول'],
        password_mismatch: ['auPass2', 'كلمتا السر مش متطابقتين'],
        weak_password: ['auPass', 'كلمة السر ضعيفة — ٨ حروف على الأقل وفيها أرقام'],
        invalid_name: ['auName', 'اكتب اسمك صح']
      };
      if (e.status === 404 || e.status === 405 || e.status === 501) {
        if (useMail) setErr('auEmail', 'الدخول بالبريد مش متاح للحساب ده — جرّب الدخول بالرقم.');
        else setErr('auPhone', 'الدخول بالرقم لسه مش متاح — استخدم «دخول بالبريد».');
      } else if (e.code === 'invalid_email' || e.code === 'user_not_found') {
        setErr('auEmail', 'مفيش حساب بالبريد ده — اتأكد منه أو سجّل حساب جديد.');
      } else if (map[e.code] && !useMail) {
        setErr(map[e.code][0], map[e.code][1]);
      } else if (e.status === 401) {
        setErr(useMail ? 'auEmail' : 'auPass', useMail ? 'البريد أو كلمة السر غلط.' : 'الرقم أو كلمة السر غلط.');
      } else if (e.status === 429 || e.code === 'rate_limited') {
        setErr('auPass', 'محاولات كتير في وقت قصير — استنى شوية وجرّب تاني.');
      } else if (!e.status || /failed to fetch|networkerror|load failed/i.test(e.message || '')) {
        setErr('auPass', 'مش قادر أوصل للسيرفر. اتأكد من النت وجرّب تاني.');
      } else {
        setErr('auPass', 'مش قادر أدخّلك دلوقتي — جرّب تاني.');
      }
    }
    go.disabled = false;
    go.textContent = label;
  }

  /* ---------- routing + gate ---------- */
  function onAccount() { return (location.hash || '').indexOf('#/account') === 0; }

  /* nothing is public: a visitor sees the sign-in / sign-up screen only */
  /* مفيش محتوى للزوار: أي راوت محمي بيروح لتسجيل الدخول، ما عدا استرجاع كلمة السر والتحقق من شهادة */
  function publicRoute() {
    var h = (location.hash || '#/');
    /* الرئيسية راوت عام: الزائر بيشوف صفحة التعريف (#mcLanding) بدل ما يتحوّل لتسجيل الدخول */
    if (h === '' || h === '#' || h === '#/' || h === '#/home') return true;
    return /^#\/(account\/reset|reset\b|verify\/)/.test(h);
  }

  function gate() {
    if (tok() || publicRoute()) { document.body.classList.remove('mc-locked'); return; }
    document.body.classList.add('mc-locked');
    if (!onAccount()) {
      /* الزائر اللي جاي على لينك درس/صفحة معينة نرجّعه لها بعد ما يسجّل دخول */
      try { var h0 = location.hash || ''; if (h0 && h0 !== '#/' && h0 !== '#/home' && h0.indexOf('#/account') !== 0) sessionStorage.setItem('mc.next', h0); } catch (e8) { }
      location.replace('#/account');
    }
  }

  window.__mcAuthMount = maybeMount; function maybeMount() {
    try { sessionStorage.removeItem('mc.authLegacy'); } catch (e) { }
    gate(); if (tok()) return;
    if (!onAccount()) return;
    if (document.getElementById('auGo') && document.getElementById('auTabLogin')) return;
    render();
  }

  window.addEventListener('hashchange', function () { setTimeout(maybeMount, 260); setTimeout(maybeMount, 900); });
  window.addEventListener('load', function () { setTimeout(gate, 40); });
  [80, 300, 700, 1300, 2100, 3200, 4600].forEach(function (t) { setTimeout(maybeMount, t); });
})();


/* ===== onboarding.js?v=mc16o3 ===== */
/* MAHMOUD CODE — first-run preview: welcome → free lesson → 5-question quiz */
(function () {
  var KEY = 'mc.onboard';
  var PKEY = 'mc.onboardAt';
  function app() { return document.getElementById('app'); }
  function tok() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function name() { try { return (JSON.parse(localStorage.getItem('mcode.user') || '{}').name) || ''; } catch (e) { return ''; } }
  function state() { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } }
  function setState(v) { try { localStorage.setItem(KEY, v); localStorage.setItem(PKEY, String(Date.now())); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  var QS = [
    { q: 'إيه اللي بيحدد للمتصفح إن ده عنوان كبير في الصفحة؟', o: ['<h1>', '<p>', '<img>', '<a>'], a: 0 },
    { q: 'الوسم اللي بيقفل صح هو:', o: ['</h1>', '<h1/>', '<\\h1>', '<!--h1-->'], a: 0 },
    { q: 'عايز تحط رابط يودّي على صفحة تانية. تستخدم:', o: ['<a href="…">', '<link>', '<url>', '<nav>'], a: 0 },
    { q: 'الصورة في HTML بتتكتب بالوسم:', o: ['<img src="…">', '<image>', '<pic>', '<src>'], a: 0 },
    { q: 'الوسم <p> بيعني:', o: ['فقرة نص', 'صورة', 'زر', 'جدول'], a: 0 }
  ];

  function welcome() {
    app().innerHTML = '<section class="sec" style="padding-top:30px"><div style="max-width:520px;margin:0 auto">' +
      '<div class="card" style="text-align:center;padding:30px 22px">' +
      '<div style="font-size:34px">🎉</div>' +
      '<h2 style="margin:10px 0 6px">أهلاً ' + esc(name() || 'بيك') + '</h2>' +
      '<p style="color:var(--muted);font-size:14px;margin:0 0 20px">حسابك جاهز. يلا نبدأ بدرس صغير — ٥ دقايق وهتلاقي نفسك كتبت أول صفحة.</p>' +
      '<button class="btn btn-primary" id="obStart" style="width:100%;justify-content:center">ابدأ</button>' +
      '<p style="margin:12px 0 0"><a href="#/roadmap" id="obSkip" style="color:var(--muted);font-size:12.5px">تخطي</a></p>' +
      '</div></div></section>';
    document.getElementById('obStart').onclick = function () {
      setState('lesson');
      try { sessionStorage.setItem('mc.preview', '1'); } catch (e) {}
      location.hash = '#/lesson/html-01';
    };
    document.getElementById('obSkip').onclick = function (e) { e.preventDefault(); finish(); };
  }

  function finish() {
    setState('done');
    try { sessionStorage.removeItem('mc.preview'); } catch (e) {}
    location.hash = '#/roadmap';
  }

  function quiz() {
    var answers = {};
    function paint(done) {
      var score = 0;
      QS.forEach(function (q, i) { if (answers[i] === q.a) score++; });
      app().innerHTML = '<section class="sec" style="padding-top:20px"><div style="max-width:640px;margin:0 auto">' +
        '<div class="card" style="padding:22px">' +
        '<div class="crumb">اختبار المعاينة · ٥ أسئلة</div>' +
        '<h2 style="margin:6px 0 14px;font-size:20px">' + (done ? 'نتيجتك: ' + score + ' من ٥' : 'جاوب الأسئلة دي عن درس «أول صفحة HTML»') + '</h2>' +
        QS.map(function (q, i) {
          var picked = answers[i];
          var answered = picked != null;
          return '<div style="padding:12px 0;border-top:1px solid var(--line)">' +
            '<div style="font-size:14px;margin-bottom:8px">' + (i + 1) + '. ' + esc(q.q) + '</div>' +
            '<div style="display:flex;gap:6px;flex-wrap:wrap">' + q.o.map(function (o, k) {
              var col = answered ? (k === q.a ? '#4ade80' : (k === picked ? '#f87171' : 'var(--muted)')) : 'var(--muted)';
              return '<button class="btn btn-ghost btn-sm" data-q="' + i + '" data-k="' + k + '" style="color:' + col + ';direction:ltr">' + esc(o) + '</button>';
            }).join('') + '</div>' +
            (answered ? '<div class="crumb" style="margin-top:6px;color:' + (picked === q.a ? '#4ade80' : '#f87171') + '">' + (picked === q.a ? 'صح ✓' : 'مش صح — الصح: ' + esc(q.o[q.a])) + '</div>' : '') +
            '</div>';
        }).join('') +
        (done
          ? '<div style="display:flex;gap:8px;margin-top:16px;flex-wrap:wrap"><button class="btn btn-primary btn-sm" id="obGo">كمّل من هنا</button>' +
            '<button class="btn btn-ghost btn-sm" id="obAgain">جرّب تاني</button></div>'
          : '<p class="crumb" style="margin-top:14px">جاوب كل الأسئلة عشان تظهر النتيجة.</p>') +
        '</div></div></section>';
      app().querySelectorAll('[data-q]').forEach(function (b) {
        b.onclick = function () {
          var i = Number(b.dataset.q);
          if (answers[i] != null) return;
          answers[i] = Number(b.dataset.k);
          var all = Object.keys(answers).length === QS.length;
          paint(all);
        };
      });
      var go = document.getElementById('obGo');
      if (go) go.onclick = finish;
      var ag = document.getElementById('obAgain');
      if (ag) ag.onclick = function () { answers = {}; paint(false); };
    }
    paint(false);
  }

  /* banner on the preview lesson + a way into the quiz once the lesson is done */
  function previewBanner() {
    var h = location.hash || '';
    var isPreview = false;
    try { isPreview = sessionStorage.getItem('mc.preview') === '1'; } catch (e) {}
    if (!isPreview || h.indexOf('#/lesson/') !== 0) return;
    var a = app();
    if (!a || document.getElementById('obBanner')) return;
    var bar = document.createElement('div');
    bar.id = 'obBanner';
    bar.style.cssText = 'max-width:720px;margin:0 0 14px;padding:10px 14px;border-radius:12px;background:rgba(34,225,255,.10);border:1px solid rgba(34,225,255,.35);font-size:13px;display:flex;gap:10px;align-items:center;flex-wrap:wrap';
    bar.innerHTML = '<span style="flex:1">دي معاينة — الدرس ده مجاني. خلّصه وبعدها اختبار قصير.</span>' +
      '<button class="btn btn-primary btn-sm" id="obQuiz">خد اختبار المعاينة</button>';
    a.insertBefore(bar, a.firstChild);
    document.getElementById('obQuiz').onclick = function () { location.hash = '#/preview-quiz'; };
  }

  function paintWelcome() {
    if (!tok()) return;
    if (state() === 'done') { location.hash = '#/roadmap'; return; }
    if (document.getElementById('obStart')) return;
    welcome();
  }
  function paintQuiz() {
    if (!tok()) return;
    if (document.querySelector('[data-q]')) return;
    quiz();
  }
  function route() {
    var h = location.hash || '#/';
    if (h.indexOf('#/welcome') === 0) {
      paintWelcome();
      [500, 1400, 2600, 4000].forEach(function (t) { setTimeout(paintWelcome, t); });
      return;
    }
    if (h.indexOf('#/preview-quiz') === 0) {
      paintQuiz();
      [500, 1400, 2600, 4000].forEach(function (t) { setTimeout(paintQuiz, t); });
      return;
    }
    [600, 1500, 2600, 4000].forEach(function (t) { setTimeout(previewBanner, t); });
  }

  window.__mcOnboardPaint = paintQuiz;   /* الراوتر بيناديها لما حد يفتح #/preview-quiz */
  window.addEventListener('hashchange', function () { setTimeout(route, 300); });
  setTimeout(route, 900);
})();


/* ===== guest.js?v=mc16g1 ===== */
/* MAHMOUD CODE — guest gate: pages that need an account say so instead of loading forever */
(function () {
  var NEED = {
    wallet: 1, profile: 1, cv: 1, career: 1, center: 1, insights: 1, achievements: 1,
    notifications: 1, groups: 1, group: 1, class: 1, classroom: 1, gigs: 1, gig: 1,
    smart: 1, card: 1, 'my-applications': 1, 'my-reviews': 1, followers: 1, following: 1,
    room: 1, staff: 1, 'admin-pay': 1, 'admin-tools': 1, 'admin-wallet': 1, 'track-quiz': 1
  };
  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function gate(app) {
    app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="card" style="text-align:center;padding:34px">' +
      '<div class="crumb">محتاج حساب</div>' +
      '<h3 style="margin:10px 0">الصفحة دي بتفتح بعد ما تسجّل دخول</h3>' +
      '<p style="color:var(--muted);font-size:13px">تقدّمك ومحفظتك وإشعاراتك محفوظة على حسابك — دخول أو حساب جديد في ٣٠ ثانية.</p>' +
      '<div style="display:flex;gap:8px;justify-content:center;margin-top:14px;flex-wrap:wrap">' +
      '<a class="btn btn-primary btn-sm" href="#/account">دخول / حساب جديد</a>' +
      '<a class="btn btn-ghost btn-sm" href="#/">الرئيسية</a></div></div></section>';
  }
  var orig = window.mcRoute;
  if (!orig) return;
  window.mcRoute = function (page, fn) {
    if (!NEED[page]) return orig(page, fn);
    return orig(page, function () {
      if (!token()) { var app = document.getElementById('app'); if (app) gate(app); return; }
      return fn.apply(this, arguments);
    });
  };
})();


/* ===== l1.js?v=mc16x5 ===== */
/* MAHMOUD CODE — track + lesson index only.
   Lesson bodies, exercises and solutions are served by the API after an access check. */
window.CURRICULUM = window.CURRICULUM || [];
window.CURRICULUM.push({"id":"basics","title":"أساسيات البرمجة","subtitle":"التفكير المنطقي قبل اللغة","ico":"🧠","color":"#6C2BD9","desc":"قبل أي لغة: إزاي تحوّل مشكلة لخطوات، وتخزن بيانات، وتاخد قرارات، وتكرر شغل. دي المهارة اللي بتفضل معاك بعد ما تنسى أي لغة.","lessons":[{"id":"fun-01","title":"الخوارزمية: من المشكلة للخطوات","minutes":6,"mode":"js","goal":"تحوّل مشكلة مكتوبة لكلام عادي لخطوات ينفذها الكمبيوتر.","blocks":[],"task":"اكتب دالة <code>average3(a, b, c)</code> بترجع متوسط 3 درجات.","starter":"function average3(a, b, c) {\n\n}\n","solution":"function average3(a, b, c) {\n  const sum = a + b + c;\n  return sum / 3;\n}\nconsole.log(average3(60, 70, 80));","hints":["اجمع التلاتة الأول في متغير، وبعدين اقسم على 3."],"checks":[{"label":"average3(60,70,80) = 70","expr":"average3(60,70,80)","expect":70},{"label":"بتشتغل مع أرقام عشرية","expr":"average3(1,2,2)","expect":1.6666666666666667}]},{"id":"fun-02","title":"المتغيرات: ذاكرة البرنامج","minutes":6,"mode":"js","goal":"تعرف إمتى تحتاج متغير وإزاي تسميه.","task":"عرّف متغيرين: <code>const course = \"MAHMOUD CODE\"</code> و <code>let points = 10</code>، وبعدين زوّد <code>points</code> بـ 5 واطبعها في الكونسول.","starter":"const course = \"MAHMOUD CODE\";\nlet points = 10;\n\n// زوّد points بـ 5 واطبعها\n","solution":"const course = \"MAHMOUD CODE\";\nlet points = 10;\n\npoints = points + 5;\nconsole.log(points);","hints":["الـ const مبيتغيرش بعد التعريف، فالتزويد بيكون على let.","points = points + 5; أو points += 5;"],"checks":[{"label":"course = MAHMOUD CODE","expr":"course","expect":"MAHMOUD CODE"},{"label":"points بقت 15","expr":"points","expect":15},{"label":"طبعت 15 في الكونسول","stdout":"15","mode":"contains"}]},{"id":"fun-03","title":"القرارات: if بالتفكير","minutes":7,"mode":"js","goal":"تكتب كل الاحتمالات قبل ما تكتب كود.","task":"اكتب دالة <code>checkGrade(score)</code> بترجع <b>\"ناجح\"</b> لو الدرجة 50 أو أكتر، و<b>\"راسب\"</b> لو أقل من كده.","starter":"function checkGrade(score) {\n\n}\n","solution":"function checkGrade(score) {\n  if (score >= 50) return \"ناجح\";\n  return \"راسب\";\n}","hints":["الشرط الأساسي: score >= 50.","ممكن if / else أو return بدري."],"checks":[{"label":"checkGrade(75) = ناجح","expr":"checkGrade(75)","expect":"ناجح"},{"label":"checkGrade(49) = راسب","expr":"checkGrade(49)","expect":"راسب"},{"label":"الحد الفاصل 50 = ناجح","expr":"checkGrade(50)","expect":"ناجح"}]},{"id":"fun-04","title":"التكرار: أتمتة الشغل المتكرر","minutes":7,"mode":"js","goal":"تلاقي النمط المتكرر وتحوّله حلقة.","task":"اكتب دالة <code>sumTo(n)</code> بترجع مجموع الأرقام من 1 لـ n باستخدام حلقة <code>for</code>.","starter":"function sumTo(n) {\n\n}\n","solution":"function sumTo(n) {\n  let sum = 0;\n  for (let i = 1; i <= n; i++) {\n    sum += i;\n  }\n  return sum;\n}","hints":["ابدأ بمتغير sum = 0.","اللف من 1 لـ n بشرط i <= n."],"checks":[{"label":"sumTo(5) = 15","expr":"sumTo(5)","expect":15},{"label":"sumTo(1) = 1","expr":"sumTo(1)","expect":1},{"label":"sumTo(10) = 55","expr":"sumTo(10)","expect":55}]},{"id":"fun-05","title":"تفكيك المشكلة","minutes":8,"mode":"js","goal":"تقسم مشكلة كبيرة لدوال صغيرة.","task":"فكّك المشكلة لدالتين صغيرتين: <code>priceWithTax(price)</code> بترجع السعر بعد ضريبة 14%، و<code>totalFor(items)</code> بتجمع الأسعار بعد الضريبة لمصفوفة أسعار.","starter":"function priceWithTax(price) {\n\n}\n\nfunction totalFor(items) {\n\n}\n","solution":"function priceWithTax(price) {\n  return price + price * 0.14;\n}\n\nfunction totalFor(items) {\n  let total = 0;\n  for (let i = 0; i < items.length; i++) {\n    total += priceWithTax(items[i]);\n  }\n  return total;\n}","hints":["الدالة الصغيرة بتعمل خطوة واحدة بس.","totalFor بتستخدم priceWithTax جوه الحلقة."],"checks":[{"label":"priceWithTax(100) = 114","expr":"priceWithTax(100)","expect":114},{"label":"totalFor([100,200]) = 342","expr":"totalFor([100,200])","expect":342},{"label":"totalFor([]) = 0","expr":"totalFor([])","expect":0}]},{"id":"fun-06","title":"تصحيح الأخطاء","minutes":8,"mode":"js","goal":"تلاقي الغلطة في كود مكتوب وتصلّحها.","task":"الكود ده فيه غلط. صلّحه بحيث <code>average(nums)</code> ترجع متوسط الأرقام، ولو المصفوفة فاضية ترجع <b>0</b> بدل ما تقسم على صفر.","starter":"function average(nums) {\n  let sum = 0;\n  for (let i = 0; i <= nums.length; i++) {\n    sum += nums[i];\n  }\n  return sum / nums.length;\n}\n","solution":"function average(nums) {\n  if (nums.length === 0) return 0;\n  let sum = 0;\n  for (let i = 0; i < nums.length; i++) {\n    sum += nums[i];\n  }\n  return sum / nums.length;\n}","hints":["شرط الحلقة لازم يكون < بدل <=.","قبل القسمة اتأكد إن المصفوفة مش فاضية."],"checks":[{"label":"average([10,20,30]) = 20","expr":"average([10,20,30])","expect":20},{"label":"average([]) = 0","expr":"average([])","expect":0},{"label":"average([5]) = 5","expr":"average([5])","expect":5}]}]});
window.CURRICULUM.push({"id":"git","title":"Git و GitHub","subtitle":"حفظ شغلك ومشاركته","ico":"🌿","color":"#2ee6a8","desc":"Git بيسجّل تاريخ شغلك، وGitHub بيخليك تشاركه وتشتغل مع فريق. المحرر هنا محاكي طرفية حقيقي للأوامر الأساسية.","lessons":[{"id":"git-01","title":"git init و status","minutes":6,"mode":"shell","goal":"تنشئ مستودع وتعرف حالة الملفات.","blocks":[],"task":"نشّئ مستودع جديد وشوف حالته.","starter":"# اكتب الأوامر هنا\n","solution":"git init\ngit status","hints":["أمرين كل واحد في سطر: git init ثم git status."],"checks":[{"label":"استخدمت git init","any":["^git init$"]},{"label":"شفت Status","any":["^git status$"]}]},{"id":"git-02","title":"add و commit","minutes":8,"mode":"shell","goal":"تحفظ تغييراتك في كوميت.","task":"أضف كل الملفات للمنطقة المرحّلة واعمل كوميت برسالة <b>first</b>.","starter":"# اكتب الأمرين هنا\n","solution":"git add .\ngit commit -m \"first\"","hints":["git add . بتضيف كل الملفات.","git commit -m \"الرسالة\"."],"checks":[{"label":"استخدمت git add","any":["^git add\\b"]},{"label":"عملت git commit","any":["^git commit\\b"]}]},{"id":"git-03","title":"الفروع (branches)","minutes":8,"mode":"shell","goal":"تشتغل على نسخة تجريبية من غير ما تلمس الأصل.","task":"اعمل فرع جديد اسمه <b>feature</b> وانتقل ليه.","starter":"# اعمل الفرع وانتقل\n","solution":"git branch feature\ngit checkout feature","hints":["git branch بتعمل فرع.","git checkout بتحول ليه (أو git checkout -b مرة واحدة)."],"checks":[{"label":"عملت فرع feature","any":["^git (branch feature|checkout -b feature)\\b"]},{"label":"انتقلت للفرع","any":["^git (checkout feature|switch feature)\\b"]}]},{"id":"git-04","title":"remote و push","minutes":7,"mode":"shell","goal":"ترفع شغلك على GitHub.","task":"اربط الريموت <b>origin</b> بعنوان <code>https://github.com/user/repo.git</code> وارفع الفرع main.","starter":"# اربط الريموت وارفع\n","solution":"git remote add origin https://github.com/user/repo.git\ngit push -u origin main","hints":["git remote add origin <العنوان>.","git push -u origin main."],"checks":[{"label":"ربطت الريموت","any":["^git remote add origin\\b"]},{"label":"رفعت main","any":["^git push\\b"]}]}]});
window.CURRICULUM.push({"id":"html","title":"HTML","subtitle":"هيكل أي صفحة ويب","ico":"</>","color":"#ff7a59","desc":"من أول وسم لحد صفحة كاملة بعناصرها الدلالية والفورم. HTML هو الهيكل اللي كل حاجة بتتبني عليه.","lessons":[{"id":"html-01","title":"أول صفحة HTML","minutes":5,"mode":"html","goal":"تعرف شكل أي صفحة ويب وتكتب أول عنوان فيها.","blocks":[{"p":"أي صفحة ويب بتفتحها في المتصفح هي ملف <b>HTML</b> — اختصار <b>HyperText Markup Language</b>. مش لغة برمجة، دي لغة <b>وسوم (tags)</b> بتقول للمتصفح: ده عنوان، ده نص، دي صورة."},{"p":"كل وسم ليه فتح وقفل. الفتح كده <code>&lt;h1&gt;</code> والقفل كده <code>&lt;/h1&gt;</code>، واللي بينهم هو المحتوى:"},{"code":"<h1>Hello</h1>"},{"p":"الهيكل الثابت لأي صفحة بيبقى كده:"},{"code":"<!DOCTYPE html>\n<html lang=\"ar\" dir=\"rtl\">\n<head>\n  <title>My First Page</title>\n</head>\n<body>\n  <h1>Hello World</h1>\n</body>\n</html>"},{"list":["<code>&lt;!DOCTYPE html&gt;</code> بيقول للمتصفح: دي صفحة HTML حديثة.","<code>&lt;head&gt;</code> معلومات مش ظاهرة للزائر (زي عنوان التاب).","<code>&lt;body&gt;</code> كل اللي الزائر بيشوفه.","<code>dir=\"rtl\"</code> بتخلي اتجاه الصفحة من اليمين للشمال (مهم للعربي)."]},{"note":"العناوين بتتدرج من <code>&lt;h1&gt;</code> (أكبر وأهم) لحد <code>&lt;h6&gt;</code>. استخدم <code>h1</code> واحد بس في الصفحة."}],"task":"اكتب صفحة فيها <code>h1</code> مكتوب فيه <b>Hello World</b>، وجواها <code>title</code> اسمه <b>My First Page</b>.","starter":"<!DOCTYPE html>\n<html lang=\"ar\" dir=\"rtl\">\n<head>\n  <!-- اكتب The Title هنا -->\n</head>\n<body>\n  <!-- اكتب أول عنوان هنا -->\n</body>\n</html>","solution":"<!DOCTYPE html>\n<html lang=\"ar\" dir=\"rtl\">\n<head>\n  <title>My First Page</title>\n</head>\n<body>\n  <h1>Hello World</h1>\n</body>\n</html>","hints":["العنوان اللي في التاب بيتكتب جوه <code>&lt;title&gt;</code> في الـ head.","العنوان الكبير في الصفحة هو <code>&lt;h1&gt;</code>، ومحتواه بين الفتح والقفل."],"checks":[{"label":"في عنوان h1 واحد","dom":{"sel":"h1","count":1}},{"label":"نص الـ h1 هو «Hello World»","dom":{"sel":"h1","text":"Hello World"}},{"label":"في title مكتوب فيه My First Page","any":["<title>[^<]*My\\s+First\\s+Page[^<]*</title>"]}]},{"id":"html-02","title":"النصوص والتأكيد","minutes":6,"mode":"html","goal":"تفرّق بين الفقرة والنص العريض والمائل، وتستخدمهم صح.","task":"اكتب عنوان <code>&lt;h2&gt;</code>، وتحتة فقرة <code>&lt;p&gt;</code> فيها نص عادي وكلمة <code>&lt;strong&gt;</code> عريضة وكلمة <code>&lt;em&gt;</code> مائلة.","starter":"<!-- اكتب العنوان والفقرة هنا -->\n","solution":"<h2>عنوان</h2>\n<p>ده نص عادي وفيه <strong>كلمة عريضة</strong> و<em>كلمة مائلة</em>.</p>","hints":["العنوان h2 برة الفقرة، والتأكيد جوه الفقرة.","strong للعريض و em للمائل."],"checks":[{"label":"في عنوان h2","dom":{"sel":"h2","count":1}},{"label":"في فقرة p","dom":{"sel":"p","count":1}},{"label":"جوه الفقرة strong","dom":{"sel":"p strong","count":1}},{"label":"جوه الفقرة em","dom":{"sel":"p em","count":1}}]},{"id":"html-03","title":"القوائم","minutes":6,"mode":"html","goal":"تبني قائمة نقط وقائمة مرقّمة.","task":"اعمل قائمة نقط <code>&lt;ul&gt;</code> فيها 3 عناصر، وقائمة مرقّمة <code>&lt;ol&gt;</code> فيها عنصرين.","starter":"<!-- قائمة نقط -->\n\n<!-- قائمة مرقّمة -->\n","solution":"<ul>\n  <li>عنصر أول</li>\n  <li>عنصر تاني</li>\n  <li>عنصر تالت</li>\n</ul>\n<ol>\n  <li>خطوة أولى</li>\n  <li>خطوة تانية</li>\n</ol>","hints":["كل عنصر جوه <li>.","ul للنقط و ol للترقيم."],"checks":[{"label":"قائمة نقط فيها 3 عناصر","dom":{"sel":"ul li","count":3}},{"label":"قائمة مرقّمة فيها عنصرين","dom":{"sel":"ol li","count":2}}]},{"id":"html-04","title":"الروابط والصور","minutes":7,"mode":"html","goal":"تضيف لينك وصورة، وتفهم الخصائص (attributes).","task":"ضيف لينك <code>&lt;a&gt;</code> رايح <b>https://example.com</b> وبيفتح في تاب جديد، وصورة <code>&lt;img&gt;</code> فيها نص بديل <code>alt</code>.","starter":"<!-- لينك -->\n\n<!-- صورة -->\n","solution":"<a href=\"https://example.com\" target=\"_blank\" rel=\"noopener\">زيارة الموقع</a>\n<img src=\"https://picsum.photos/200\" alt=\"صورة تجريبية\">","hints":["العنوان بيتكتب في href.","التاب الجديد بـ target=\"_blank\".","الصورة محتاجة src و alt."],"checks":[{"label":"اللينك رايح example.com","dom":{"sel":"a[href=\"https://example.com\"]","count":1}},{"label":"اللينك بيفتح في تاب جديد","dom":{"sel":"a","attr":"target","value":"_blank"}},{"label":"في صورة فيها alt","dom":{"sel":"img[alt]","count":1}}]},{"id":"html-05","title":"الجداول","minutes":7,"mode":"html","goal":"تعرض بيانات في جدول منظم.","task":"اعمل جدول <code>&lt;table&gt;</code>: صف رأس فيه عمودين <code>&lt;th&gt;</code>، وصف بيانات واحد فيه خليتين <code>&lt;td&gt;</code>.","starter":"<table>\n\n</table>","solution":"<table>\n  <tr><th>الاسم</th><th>الدرجة</th></tr>\n  <tr><td>محمود</td><td>95</td></tr>\n</table>","hints":["كل صف <tr>، وخلايا الرأس th وخلايا البيانات td.","الجدول لازم يكون جوه table."],"checks":[{"label":"صف الرأس فيه عمودين","dom":{"sel":"table tr:first-child th","count":2}},{"label":"صف البيانات فيه خليتين","dom":{"sel":"table tr:nth-child(2) td","count":2}}]},{"id":"html-06","title":"الفورم والمدخلات","minutes":8,"mode":"html","goal":"تبني فورم تسجيل بسيط بمدخلات وزر.","task":"اعمل فورم <code>&lt;form&gt;</code> فيه: مدخل نصي باسم <b>user</b>، مدخل كلمة سر، وزرار إرسال.","starter":"<form>\n\n</form>","solution":"<form>\n  <input type=\"text\" name=\"user\" placeholder=\"اسمك\">\n  <input type=\"password\" name=\"pass\" placeholder=\"كلمة السر\">\n  <button type=\"submit\">دخول</button>\n</form>","hints":["نوع المدخل بيتحدد في type.","الزرار جوه الفورم عشان يبعته."],"checks":[{"label":"مدخل نصي باسم user","dom":{"sel":"input[type=\"text\"][name=\"user\"]","count":1}},{"label":"مدخل كلمة سر","dom":{"sel":"input[type=\"password\"]","count":1}},{"label":"زرار جوه الفورم","dom":{"sel":"form button","count":1}}]},{"id":"html-07","title":"العناصر الدلالية","minutes":7,"mode":"html","goal":"تقسم الصفحة بأسماء معناها واضح، مش div وخلاص.","task":"قسّم الصفحة بعناصر دلالية: <code>&lt;header&gt;</code> فيه <code>&lt;h1&gt;</code>، و<code>&lt;main&gt;</code> فيه فقرة، و<code>&lt;footer&gt;</code> فيه نص.","starter":"<!-- header -->\n\n<!-- main -->\n\n<!-- footer -->\n","solution":"<header>\n  <h1>موقعي</h1>\n</header>\n<main>\n  <p>أهلاً بيك في صفحتي.</p>\n</main>\n<footer>\n  <p>© 2026</p>\n</footer>","hints":["header و main و footer أسماء معناها واضح بدل div.","h1 جوه header."],"checks":[{"label":"header فيه h1","dom":{"sel":"header h1","count":1}},{"label":"main فيه فقرة","dom":{"sel":"main p","count":1}},{"label":"في footer","dom":{"sel":"footer","count":1}}]},{"id":"html-08","title":"مشروع: صفحة تعريفك","minutes":12,"mode":"html","goal":"تجمع كل اللي اتعلمته في صفحة واحدة كاملة.","task":"مشروع صغير: صفحة تعريف فيها <code>&lt;h1&gt;</code> باسمك، فقرة عنك، لينك تواصل، وصورة فيها <code>alt</code>.","starter":"<!-- صفحة التعريف -->\n","solution":"<h1>محمود أشرف</h1>\n<p>بتعلم برمجة وبحب أبني حاجات على الويب.</p>\n<a href=\"https://example.com\">تواصل معايا</a>\n<img src=\"https://picsum.photos/240\" alt=\"صورة شخصية\">","hints":["ابدأ بالعنوان وبعده الفقرة.","اللينك محتاج href والصورة محتاجة alt."],"checks":[{"label":"في عنوان h1","dom":{"sel":"h1","count":1}},{"label":"في فقرة","dom":{"sel":"p","count":1}},{"label":"في لينك","dom":{"sel":"a[href]","count":1}},{"label":"في صورة فيها alt","dom":{"sel":"img[alt]","count":1}}]}]});
window.CURRICULUM.push({"id":"css","title":"CSS","subtitle":"الشكل والتصميم","ico":"🎨","color":"#22e1ff","desc":"من أول لون لحد تصميم متجاوب بـ Flexbox و Grid. هنا الصفحة بتتحول من نص عادي لحاجة شكلها احترافي.","lessons":[{"id":"css-01","title":"أول ستايل","minutes":6,"mode":"html","goal":"تغير لون النص والخلفية بأول قاعدة CSS.","blocks":[{"p":"<b>CSS</b> اختصار <b>Cascading Style Sheets</b> — ورقات الأنماط. بتكتب جوه <code>&lt;style&gt;</code> في الـ head."},{"code":"<style>\n  body {\n    background: #07070d;\n    color: #ffffff;\n  }\n</style>"},{"p":"شكل القاعدة: <code>selector { property: value; }</code>"},{"list":["<code>body</code> هو الـ selector (العنصر اللي بنستهدفه).","<code>background</code> و<code>color</code> خصائص.","كل خاصية بتنتهي بـ <code>;</code> — من غيرها القاعدة ممكن تتكسر."]},{"note":"ألوان ممكن تكتبها باسم (<code>red</code>) أو هيكس (<code>#ff0000</code>) أو <code>rgb(255,0,0)</code>."}],"task":"خلي خلفية الصفحة سودا (<code>#0a0a14</code>) والنص أبيض، وخلي لون الـ h1 أزرق فاتح (<code>#22e1ff</code>).","starter":"<style>\n  /* write your rules here */\n</style>\n<h1>My First Style</h1>","solution":"<style>\n  body { background: #0a0a14; color: #ffffff; }\n  h1 { color: #22e1ff; }\n</style>\n<h1>My First Style</h1>","hints":["القاعدة بتتكتب: selector { property: value; }","الـ body للخلفية والنص، والـ h1 للون العنوان."],"checks":[{"label":"خلفية الصفحة غامقة"},{"label":"لون نص الصفحة أبيض"},{"label":"لون الـ h1 أزرق فاتح"}]},{"id":"css-02","title":"الخطوط والنصوص","minutes":7,"mode":"html","goal":"تظبط حجم الخط وسمكه ومحاذاته.","task":"خلي الـ <code>h1</code> حجم خطه <b>32px</b> ولونه <b>#22e1ff</b>، وخلي الفقرة <code>p</code> حجمها <b>16px</b> ومحاذاتها <b>وسط</b>.","starter":"<style>\n  /* اكتب القواعد هنا */\n</style>\n<h1>عنوان كبير</h1>\n<p>فقرة نصية عادية.</p>","solution":"<style>\n  h1 { font-size: 32px; color: #22e1ff; }\n  p { font-size: 16px; text-align: center; }\n</style>\n<h1>عنوان كبير</h1>\n<p>فقرة نصية عادية.</p>","hints":["حجم الخط font-size واللون color.","المحاذاة text-align: center."],"checks":[{"label":"حجم الـ h1 = 32px","dom":{"sel":"h1","style":"font-size","value":"32px"}},{"label":"لون الـ h1 أزرق فاتح","dom":{"sel":"h1","style":"color","value":"rgb(34, 225, 255)"}},{"label":"الفقرة محاذاتها وسط","dom":{"sel":"p","style":"text-align","value":"center"}}]},{"id":"css-03","title":"الصندوق: الحشو والحدود","minutes":8,"mode":"html","goal":"تفهم إن كل عنصر صندوق، وتتحكم في حشوه وإطاره.","task":"خلي الكارت <code>.card</code> فيه حشو داخلي <b>20px</b> وإطار <b>1px solid #22e1ff</b> وزوايا مدورة <b>12px</b>.","starter":"<style>\n  .card {\n\n  }\n</style>\n<div class=\"card\">كارت</div>","solution":"<style>\n  .card {\n    padding: 20px;\n    border: 1px solid #22e1ff;\n    border-radius: 12px;\n  }\n</style>\n<div class=\"card\">كارت</div>","hints":["الحشو padding والإطار border.","الزوايا border-radius."],"checks":[{"label":"حشو 20px","dom":{"sel":".card","style":"padding-top","value":"20px"}},{"label":"في إطار","dom":{"sel":".card","style":"border-top-width","value":"1px"}},{"label":"زوايا 12px","dom":{"sel":".card","style":"border-top-left-radius","value":"12px"}}]},{"id":"css-04","title":"التدرجات والظلال","minutes":7,"mode":"html","goal":"تضيف تدرج لوني وظل يخلي التصميم نيون.","task":"خلي جسم الصفحة <code>body</code> بتدرج لوني من <b>#0a0a14</b> لـ <b>#1b1035</b>، وخلي <code>.card</code> فيه ظل <code>box-shadow</code>.","starter":"<style>\n  body {\n\n  }\n  .card {\n\n  }\n</style>\n<div class=\"card\">كارت</div>","solution":"<style>\n  body { background: linear-gradient(160deg, #0a0a14, #1b1035); min-height: 100vh; }\n  .card { padding: 18px; box-shadow: 0 10px 30px rgba(0,0,0,.5); }\n</style>\n<div class=\"card\">كارت</div>","hints":["التدرج: linear-gradient(اتجاه, لون, لون).","الظل: box-shadow."],"checks":[{"label":"الخلفية تدرج","dom":{"sel":"body","style":"background-image","value":"linear-gradient","includes":true}},{"label":"في ظل على الكارت","dom":{"sel":".card","style":"box-shadow","value":"rgb","includes":true}}]},{"id":"css-05","title":"Flexbox: صف واحد","minutes":9,"mode":"html","goal":"ترتب عناصر جنب بعضها وتوزعهم صح.","task":"خلي <code>.row</code> صف Flexbox عناصره في النص وبينهم مسافة <b>12px</b>.","starter":"<style>\n  .row {\n\n  }\n</style>\n<div class=\"row\"><span>أ</span><span>ب</span><span>ج</span></div>","solution":"<style>\n  .row { display: flex; gap: 12px; align-items: center; }\n</style>\n<div class=\"row\"><span>أ</span><span>ب</span><span>ج</span></div>","hints":["display: flex بيخلي العناصر في صف.","gap بتعمل مسافة بينهم."],"checks":[{"label":"display = flex","dom":{"sel":".row","style":"display","value":"flex"}},{"label":"المسافة بين العناصر 12px","dom":{"sel":".row","style":"gap","value":"12px"}}]},{"id":"css-06","title":"Flexbox: كروت متساوية","minutes":8,"mode":"html","goal":"تخلي الكروت تتوزع بالتساوي وتنزل سطر جديد على الموبايل.","task":"خلي <code>.grid</code> شبكة كروت: 3 أعمدة متساوية ومسافة <b>10px</b> بينهم.","starter":"<style>\n  .grid {\n\n  }\n</style>\n<div class=\"grid\"><div>1</div><div>2</div><div>3</div></div>","solution":"<style>\n  .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }\n</style>\n<div class=\"grid\"><div>1</div><div>2</div><div>3</div></div>","hints":["display: grid + grid-template-columns.","repeat(3, 1fr) = 3 أعمدة متساوية."],"checks":[{"label":"display = grid","dom":{"sel":".grid","style":"display","value":"grid"}},{"label":"3 أعمدة","dom":{"sel":".grid","style":"grid-template-columns","parts":3}},{"label":"المسافة 10px","dom":{"sel":".grid","style":"gap","value":"10px"}}]},{"id":"css-07","title":"Grid: شبكة حقيقية","minutes":9,"mode":"html","goal":"تعمل شبكة أعمدة بأقل كود.","task":"استخدم <code>@media</code> عشان الـ <code>.box</code> يبقى عرضه <b>100%</b> على الشاشات الصغيرة (أقل من 600px).","starter":"<style>\n  .box { width: 50%; background: #1b1035; padding: 10px; }\n\n  /* اكتب @media هنا */\n</style>\n<div class=\"box\">صندوق</div>","solution":"<style>\n  .box { width: 50%; background: #1b1035; padding: 10px; }\n  @media (max-width: 600px) {\n    .box { width: 100%; }\n  }\n</style>\n<div class=\"box\">صندوق</div>","hints":["شكل الـ media query: @media (max-width: 600px) { ... }","جواها بتعيد تعريف عرض .box."],"checks":[{"label":"في @media مكتوب صح","must":["@media\\s*\\(\\s*max-width\\s*:\\s*600px\\s*\\)"]},{"label":"جواها عرض 100%","must":["width\\s*:\\s*100%"]},{"label":"العرض الافتراضي 50%","must":["width\\s*:\\s*50%"]}]},{"id":"css-08","title":"التجاوب (Responsive)","minutes":9,"mode":"html","goal":"تخلي التصميم يتظبط على الموبايل لوحده.","task":"خلي <code>.row</code> على الشاشات الكبيرة 3 أعمدة جنب بعض، وعلى الموبايل (أقل من 600px) عمود واحد — باستخدام <code>@media</code> و Flexbox.","starter":"<style>\n  .row { display: flex; gap: 10px; }\n  .row div { flex: 1; background: #1b1035; color: #fff; padding: 12px; }\n\n  /* اكتب @media هنا */\n</style>\n<div class=\"row\"><div>1</div><div>2</div><div>3</div></div>","solution":"<style>\n  .row { display: flex; gap: 10px; }\n  .row div { flex: 1; background: #1b1035; color: #fff; padding: 12px; }\n  @media (max-width: 600px) {\n    .row { flex-direction: column; }\n  }\n</style>\n<div class=\"row\"><div>1</div><div>2</div><div>3</div></div>","hints":["الصف الأفقي هو الافتراضي في flex.","flex-direction: column بيخليهم تحت بعض."],"checks":[{"label":"الصف Flexbox","dom":{"sel":".row","style":"display","value":"flex"}},{"label":"في @media للموبايل","must":["@media\\s*\\(\\s*max-width\\s*:\\s*600px\\s*\\)"]},{"label":"بيتحول لعمود","must":["flex-direction\\s*:\\s*column"]}]},{"id":"css-09","title":"مشروع: كارت نيون","minutes":14,"mode":"html","goal":"تصمم كارت بروفايل كامل بتدرج وظل وتجاوب.","task":"مشروع: اعمل كارت نيون — إطار <b>#22e1ff</b>، زوايا مدورة <b>16px</b>، وظل ملوّن، وحشو داخلي <b>24px</b>.","starter":"<style>\n  body { background: #07070d; color: #fff; }\n  .neon {\n\n  }\n</style>\n<div class=\"neon\">كارت نيون</div>","solution":"<style>\n  body { background: #07070d; color: #fff; font-family: system-ui; }\n  .neon {\n    max-width: 320px;\n    margin: 40px auto;\n    padding: 24px;\n    border: 1px solid #22e1ff;\n    border-radius: 16px;\n    box-shadow: 0 0 30px rgba(34, 225, 255, .45);\n  }\n</style>\n<div class=\"neon\">كارت نيون</div>","hints":["الإطار border والزوايا border-radius.","الظل الملوّن بـ box-shadow مع rgba."],"checks":[{"label":"إطار #22e1ff","dom":{"sel":".neon","style":"border-top-color","value":"rgb(34, 225, 255)"}},{"label":"زوايا 16px","dom":{"sel":".neon","style":"border-top-left-radius","value":"16px"}},{"label":"في ظل","dom":{"sel":".neon","style":"box-shadow","value":"rgb","includes":true}}]}]});


/* ===== l2.js?v=mc16x5 ===== */
/* MAHMOUD CODE — track + lesson index only.
   Lesson bodies, exercises and solutions are served by the API after an access check. */
window.CURRICULUM = window.CURRICULUM || [];
window.CURRICULUM.push({"id":"js","title":"JavaScript","subtitle":"المنطق والتفاعل","ico":"⚙️","color":"#ffc94d","desc":"اللغة اللي بتخلي الصفحة تتفاعل: متغيرات، شروط، حلقات، دوال، DOM، وأحداث. هنا بتبدأ تفكر كمبرمج.","lessons":[{"id":"js-01","title":"أول كود JavaScript","minutes":5,"mode":"js","goal":"تطبع أول رسالة في الكونسول.","blocks":[],"task":"اطبع في الكونسول: <b>I am learning JavaScript</b>","starter":"// اكتب الكود هنا\n","solution":"console.log(\"I am learning JavaScript\");","hints":["console.log(\"النص\") — النص بين علامات تنصيص."],"checks":[{"label":"الرسالة ظهرت في الكونسول","stdout":"I am learning JavaScript","mode":"contains"}]},{"id":"js-02","title":"المتغيرات","minutes":7,"mode":"js","goal":"تخزن قيم في متغيرات وتستخدمها.","task":"عرّف متغير <code>city</code> بقيمة <b>\"أسيوط\"</b>، ومتغير <code>year</code> بقيمة <b>2026</b>، وبعدين اطبع الاتنين في سطر واحد في الكونسول.","starter":"let city = \"\";\nlet year = 0;\n\n// اطبع الاتنين في سطر واحد\n","solution":"let city = \"أسيوط\";\nlet year = 2026;\n\nconsole.log(city + \" - \" + year);","hints":["القيمة النصية بين علامات تنصيص.","console.log(city + \" - \" + year);"],"checks":[{"label":"city = أسيوط","expr":"city","expect":"أسيوط"},{"label":"year = 2026","expr":"year","expect":2026},{"label":"طبعت أسيوط","stdout":"أسيوط","mode":"contains"}]},{"id":"js-03","title":"الأنواع والنصوص","minutes":8,"mode":"js","goal":"تتعامل مع النصوص والأرقام ودمجهم.","task":"اكتب دالة <code>fullName(first, last)</code> بترجع الاسم كامل بينهم مسافة، ودالة <code>shout(text)</code> بترجع النص بحروف كبيرة وفي آخره <b>!</b>","starter":"function fullName(first, last) {\n\n}\n\nfunction shout(text) {\n\n}\n","solution":"function fullName(first, last) {\n  return first + \" \" + last;\n}\n\nfunction shout(text) {\n  return text.toUpperCase() + \"!\";\n}","hints":["دمج النصوص بـ + مع مسافة في النص.","الدالة toUpperCase() بترفع الحروف."],"checks":[{"label":"fullName(\"أحمد\",\"علي\") = أحمد علي","expr":"fullName(\"أحمد\",\"علي\")","expect":"أحمد علي"},{"label":"shout(\"hello\") = HELLO!","expr":"shout(\"hello\")","expect":"HELLO!"}]},{"id":"js-04","title":"الحساب والمقارنة","minutes":7,"mode":"js","goal":"تعمل عمليات حسابية ومقارنات.","task":"اكتب دالة <code>discount(price, percent)</code> بترجع السعر بعد خصم النسبة، ودالة <code>isExpensive(price)</code> بترجع <b>true</b> لو السعر أكبر من 1000.","starter":"function discount(price, percent) {\n\n}\n\nfunction isExpensive(price) {\n\n}\n","solution":"function discount(price, percent) {\n  return price - (price * percent / 100);\n}\n\nfunction isExpensive(price) {\n  return price > 1000;\n}","hints":["النسبة المئوية = price * percent / 100.","المقارنة بترجع true أو false لوحدها."],"checks":[{"label":"discount(200,10) = 180","expr":"discount(200,10)","expect":180},{"label":"isExpensive(1500) = true","expr":"isExpensive(1500)","expect":true},{"label":"isExpensive(1000) = false","expr":"isExpensive(1000)","expect":false}]},{"id":"js-05","title":"الشروط if / else","minutes":8,"mode":"js","goal":"تخلي الكود ياخد قرار.","task":"اكتب دالة <code>grade(score)</code> بترجع <b>\"A\"</b> من 90 وطالع، <b>\"B\"</b> من 75، <b>\"C\"</b> من 50، و<b>\"F\"</b> لأقل من كده.","starter":"function grade(score) {\n\n}\n","solution":"function grade(score) {\n  if (score >= 90) return \"A\";\n  if (score >= 75) return \"B\";\n  if (score >= 50) return \"C\";\n  return \"F\";\n}","hints":["ابدأ بأعلى شرط وارجع بدري.","الترتيب مهم: 95 لازم تلاقي شرط 90 الأول."],"checks":[{"label":"grade(95) = A","expr":"grade(95)","expect":"A"},{"label":"grade(80) = B","expr":"grade(80)","expect":"B"},{"label":"grade(60) = C","expr":"grade(60)","expect":"C"},{"label":"grade(30) = F","expr":"grade(30)","expect":"F"}]},{"id":"js-06","title":"الحلقات for","minutes":8,"mode":"js","goal":"تكرر كود على مجموعة أرقام.","task":"اكتب دالة <code>countEven(nums)</code> بترجع عدد الأرقام الزوجية في مصفوفة.","starter":"function countEven(nums) {\n\n}\n","solution":"function countEven(nums) {\n  let n = 0;\n  for (let i = 0; i < nums.length; i++) {\n    if (nums[i] % 2 === 0) n++;\n  }\n  return n;\n}","hints":["الزوجي: nums[i] % 2 === 0.","عداد بيزيد 1 لكل رقم زوجي."],"checks":[{"label":"countEven([1,2,3,4]) = 2","expr":"countEven([1,2,3,4])","expect":2},{"label":"countEven([]) = 0","expr":"countEven([])","expect":0},{"label":"countEven([2,4,6]) = 3","expr":"countEven([2,4,6])","expect":3}]},{"id":"js-07","title":"الدوال","minutes":9,"mode":"js","goal":"تكتب دالة بتاخد مدخلات وترجع نتيجة.","task":"اكتب دالة <code>double(n)</code> بترجع ضعف الرقم، ودالة <code>applyTwice(fn, x)</code> بتطبّق الدالة على الرقم مرتين (يعني fn(fn(x))).","starter":"function double(n) {\n\n}\n\nfunction applyTwice(fn, x) {\n\n}\n","solution":"function double(n) {\n  return n * 2;\n}\n\nfunction applyTwice(fn, x) {\n  return fn(fn(x));\n}","hints":["الدالة ممكن تستقبل دالة كمعامل.","applyTwice بترجع fn(fn(x)) مش fn(x)."],"checks":[{"label":"double(5) = 10","expr":"double(5)","expect":10},{"label":"applyTwice(double,3) = 12","expr":"applyTwice(double,3)","expect":12}]},{"id":"js-08","title":"المصفوفات","minutes":9,"mode":"js","goal":"تخزن مجموعة قيم وتلف عليها.","task":"اكتب دالة <code>evens(nums)</code> بترجع مصفوفة الأرقام الزوجية بس، ودالة <code>total(nums)</code> بترجع مجموع الأرقام.","starter":"function evens(nums) {\n\n}\n\nfunction total(nums) {\n\n}\n","solution":"function evens(nums) {\n  let out = [];\n  for (let i = 0; i < nums.length; i++) {\n    if (nums[i] % 2 === 0) out.push(nums[i]);\n  }\n  return out;\n}\n\nfunction total(nums) {\n  let sum = 0;\n  for (let i = 0; i < nums.length; i++) sum += nums[i];\n  return sum;\n}","hints":["ابدأ بمصفوفة فاضية و push للأرقام الزوجية.","المجموع بيبدأ من 0 وبيزيد في الحلقة."],"checks":[{"label":"evens([1,2,3,4]) = [2,4]","expr":"evens([1,2,3,4])","expect":[2,4]},{"label":"evens([]) = []","expr":"evens([])","expect":[]},{"label":"total([1,2,3]) = 6","expr":"total([1,2,3])","expect":6}]},{"id":"js-09","title":"الكائنات (Objects)","minutes":8,"mode":"js","goal":"تمثل بيانات حقيقية بمفتاح وقيمة.","task":"عرّف كائن <code>student</code> فيه <b>name = \"محمود\"</b> و<b>age = 16</b> و<b>skills</b> مصفوفة فيها \"html\" و\"css\"، واكتب دالة <code>intro(s)</code> بترجع <code>الاسم - العمر</code>.","starter":"const student = {\n\n};\n\nfunction intro(s) {\n\n}\n","solution":"const student = {\n  name: \"محمود\",\n  age: 16,\n  skills: [\"html\", \"css\"]\n};\n\nfunction intro(s) {\n  return s.name + \" - \" + s.age;\n}","hints":["كل خاصية مفتاح: قيمة.","الدالة بتقرا الخصائص بـ s.name و s.age."],"checks":[{"label":"age = 16","expr":"student.age","expect":16},{"label":"skills فيها عنصرين","expr":"student.skills.length","expect":2},{"label":"intro(student) = محمود - 16","expr":"intro(student)","expect":"محمود - 16"}]},{"id":"js-10","title":"التعامل مع DOM","minutes":10,"mode":"js","goal":"تغيّر محتوى الصفحة بالكود.","task":"غيّر نص العنصر <code>#app</code> لـ <b>أهلاً</b>، وخلي لونه <b>red</b>.","starter":"// #app موجود في الصفحة — غيّر نصه ولونه\n","solution":"const el = document.getElementById(\"app\");\nel.textContent = \"أهلاً\";\nel.style.color = \"red\";","fixture":"<div id=\"app\">قديم</div>","hints":["اختار العنصر بـ document.getElementById.","النص textContent واللون style.color."],"checks":[{"label":"النص بقى أهلاً","expr":"document.getElementById('app').textContent","expect":"أهلاً"},{"label":"اللون بقى red","expr":"document.getElementById('app').style.color","expect":"red"}]},{"id":"js-11","title":"الأحداث (Events)","minutes":9,"mode":"js","goal":"تخلي زر يعمل حاجة لما تدوس عليه.","task":"خلي الزرار <code>#btn</code> لما يتدوس يكتب في <code>#out</code> كلمة <b>تم</b>.","starter":"// اضف مستمع للحدث على الزرار\n","solution":"document.getElementById(\"btn\").addEventListener(\"click\", function () {\n  document.getElementById(\"out\").textContent = \"تم\";\n});","fixture":"<button id=\"btn\">ابدأ</button><p id=\"out\">—</p>","hints":["addEventListener(\"click\", دالة).","جوه الدالة غيّر نص #out."],"checks":[{"label":"الضغط على الزرار كتب «تم»","expr":"(function(){document.getElementById('btn').click();return document.getElementById('out').textContent})()","expect":"تم"}]},{"id":"js-12","title":"الأخطاء والتصحيح","minutes":8,"mode":"js","goal":"تقرا رسالة الخطأ وتتعامل معاه.","task":"اكتب دالة <code>safeParse(text)</code> بترجع ناتج <code>JSON.parse</code> لو النص JSON صالح، وترجع <b>null</b> لو مش صالح — باستخدام try / catch.","starter":"function safeParse(text) {\n\n}\n","solution":"function safeParse(text) {\n  try {\n    return JSON.parse(text);\n  } catch (e) {\n    return null;\n  }\n}","hints":["حط JSON.parse جوه try.","في catch ارجع null."],"checks":[{"label":"نص JSON صالح بيرجع كائن","expr":"safeParse('{\"a\":1}').a","expect":1},{"label":"نص غلط بيرجع null","expr":"safeParse('غلط')","expect":null}]},{"id":"js-13","title":"غير المتزامن (async)","minutes":10,"mode":"js","goal":"تفهم ليه الكود بيستنى البيانات من النت.","task":"اكتب دالة <code>loadUser(id)</code> بترجع <b>Promise</b> بيحل بعد لحظة بكائن فيه <code>id</code> و<code>name: \"Mahmoud\"</code>، ودالة <code>getUserName(id)</code> بترجع Promise بيحل بالاسم لوحده.","starter":"function loadUser(id) {\n  // ارجع Promise\n}\n\nfunction getUserName(id) {\n  // استخدم loadUser جواها\n}\n","solution":"function loadUser(id) {\n  return new Promise((resolve) => {\n    setTimeout(() => resolve({ id: id, name: \"Mahmoud\" }), 10);\n  });\n}\n\nfunction getUserName(id) {\n  return loadUser(id).then((user) => user.name);\n}","hints":["new Promise((resolve) => { ... }) وبعدين resolve في setTimeout.", "getUserName بترجع loadUser(id).then(u => u.name)."],"checks":[{"label": "loadUser بترجع Promise", "expr": "loadUser(1) instanceof Promise", "expect": true}, {"label": "getUserName بترجع Promise", "expr": "getUserName(1) instanceof Promise", "expect": true}, {"label": "فيها .then جوه getUserName", "expr": "/loadUser\\s*\\([^)]*\\)\\s*\\.then\\s*\\(/.test(getUserName.toString())", "expect": true}, {"label": "بتستنى بـ setTimeout", "expr": "/setTimeout\\s*\\(/.test(loadUser.toString())", "expect": true}]},{"id":"js-14","title":"مشروع: قائمة مهام","minutes":16,"mode":"js","goal":"تبني منطق تطبيق مهام كامل.","task":"مشروع صغير: اكتب دالة <code>toggle(todos, id)</code> بتقلب حالة <code>done</code> للعنصر صاحب الـ id وترجع المصفوفة، ودالة <code>countLeft(todos)</code> بترجع عدد المهام اللي لسه مش مكتملة.","starter":"function toggle(todos, id) {\n\n}\n\nfunction countLeft(todos) {\n\n}\n","solution":"function toggle(todos, id) {\n  for (let i = 0; i < todos.length; i++) {\n    if (todos[i].id === id) todos[i].done = !todos[i].done;\n  }\n  return todos;\n}\n\nfunction countLeft(todos) {\n  let n = 0;\n  for (let i = 0; i < todos.length; i++) {\n    if (!todos[i].done) n++;\n  }\n  return n;\n}","hints":["لف على المصفوفة وقارن id.","countLeft بيعدّ اللي done بتاعها false."],"checks":[{"label":"toggle بتقلب الحالة","expr":"toggle([{id:1,done:false}],1)[0].done","expect":true},{"label":"countLeft = 1","expr":"countLeft([{id:1,done:false},{id:2,done:true}])","expect":1}]}]});


/* ===== l3.js?v=mc16x5 ===== */
/* MAHMOUD CODE — track + lesson index only.
   Lesson bodies, exercises and solutions are served by the API after an access check. */
window.CURRICULUM = window.CURRICULUM || [];
window.CURRICULUM.push({"id":"react","title":"React","subtitle":"بناء واجهات حديثة","ico":"⚛️","color":"#22e1ff","desc":"أشهر مكتبة واجهات في العالم. هتفهم المكوّنات والخصائص والحالة — بنفس المنطق اللي React بيشتغل بيه جوه.","lessons":[{"id":"react-01","title":"المكوّن (Component)","minutes":7,"mode":"js","goal":"تفهم إن المكوّن دالة بترجع واجهة.","blocks":[],"task":"اكتب <code>Welcome()</code> بترجع عنصر <code>{ type: \"h1\", props: { children: \"Hello World\" } }</code>.","starter":"function Welcome() {\n\n}\n","solution":"function Welcome() {\n  return { type: \"h1\", props: { children: \"Hello World\" } };\n}","hints":["الدالة بترجع كائن فيه type و props، وجوه props فيه children."],"checks":[{"label":"النوع h1","expr":"Welcome().type","expect":"h1"},{"label":"النص صح","expr":"Welcome().props.children","expect":"Hello World"}]},{"id":"react-02","title":"الخصائص (Props)","minutes":8,"mode":"js","goal":"تمرر بيانات لمكوّن.","task":"اكتب مكوّن <code>Card(props)</code> بيرجع كائن عنصر <code>{ type: \"div\", props: { children: props.title } }</code>.","starter":"function Card(props) {\n\n}\n","solution":"function Card(props) {\n  return { type: \"div\", props: { children: props.title } };\n}","hints":["المكوّن دالة بترجع كائن.","children هي اللي بتتحط جوه العنصر."],"checks":[{"label":"النوع div","expr":"Card({ title: \"أهلاً\" }).type","expect":"div"},{"label":"النص جوه children","expr":"Card({ title: \"أهلاً\" }).props.children","expect":"أهلاً"}]},{"id":"react-03","title":"الحالة (State)","minutes":9,"mode":"js","goal":"تغيّر الحالة من غير ما تعدّل الأصل.","task":"اكتب دالة <code>update(state, action)</code> بترجع حالة جديدة: لو <code>action.type</code> = <b>inc</b> زوّد <code>count</code> بواحد، ولو <b>reset</b> خليه 0 — من غير ما تعدّل الحالة الأصلية.","starter":"function update(state, action) {\n\n}\n","solution":"function update(state, action) {\n  if (action.type === \"inc\") return Object.assign({}, state, { count: state.count + 1 });\n  if (action.type === \"reset\") return Object.assign({}, state, { count: 0 });\n  return state;\n}","hints":["رجّع كائن جديد مش تعديل للأصل.","Object.assign({}, state, {...}) بيعمل نسخة."],"checks":[{"label":"inc بيزوّد","expr":"update({count:1},{type:\"inc\"}).count","expect":2},{"label":"reset بيصفّر","expr":"update({count:9},{type:\"reset\"}).count","expect":0},{"label":"الأصل متغيّرش","expr":"(function(){var s={count:1};update(s,{type:\"inc\"});return s.count})()","expect":1}]},{"id":"react-04","title":"القوائم والمفاتيح","minutes":8,"mode":"js","goal":"ترسم مصفوفة عناصر بمفاتيح صح.","task":"اكتب دالة <code>renderList(items)</code> بترجع مصفوفة عناصر <code>{ type: \"li\", key: item.id, props: { children: item.title } }</code>.","starter":"function renderList(items) {\n\n}\n","solution":"function renderList(items) {\n  return items.map(function (item) {\n    return { type: \"li\", key: item.id, props: { children: item.title } };\n  });\n}","hints":["map بترجع مصفوفة بنفس الطول.","الـ key لازم يكون ثابت ومختلف لكل عنصر."],"checks":[{"label":"عدد العناصر صح","expr":"renderList([{id:1,title:\"أ\"},{id:2,title:\"ب\"}]).length","expect":2},{"label":"الـ key صح","expr":"renderList([{id:7,title:\"أ\"}])[0].key","expect":7},{"label":"النص جوه children","expr":"renderList([{id:1,title:\"أ\"}])[0].props.children","expect":"أ"}]},{"id":"react-05","title":"الأحداث","minutes":7,"mode":"js","goal":"تربط دالة بزر.","task":"اكتب دالة <code>makeCounter()</code> بترجع دالة: كل ما تناديها تزوّد عدّاد جواها وترجع القيمة الجديدة (تبدأ من 1).","starter":"function makeCounter() {\n\n}\n","solution":"function makeCounter() {\n  let n = 0;\n  return function () {\n    n++;\n    return n;\n  };\n}","hints":["المتغير برة الدالة الداخلية عشان يفضل محفوظ.","كل نداء بيرجع القيمة بعد الزيادة."],"checks":[{"label":"أول نداء = 1","expr":"(function(){var c=makeCounter();return c()})()","expect":1},{"label":"تاني نداء = 2","expr":"(function(){var c=makeCounter();c();return c()})()","expect":2},{"label":"عدّادين مستقلين","expr":"(function(){var a=makeCounter(),b=makeCounter();a();a();return b()})()","expect":1}]},{"id":"react-06","title":"مشروع: منطق تطبيق React","minutes":15,"mode":"js","goal":"تبني reducer كامل لتطبيق مهام.","task":"مشروع: اكتب دالة <code>todoReducer(state, action)</code> بترجع حالة جديدة: <b>add</b> بتضيف <code>action.title</code>، و<b>remove</b> بتشيل صاحب الـ <code>action.id</code> — من غير تعديل الأصل.","starter":"function todoReducer(state, action) {\n\n}\n","solution":"function todoReducer(state, action) {\n  if (action.type === \"add\") {\n    return state.concat([{ id: state.length + 1, title: action.title, done: false }]);\n  }\n  if (action.type === \"remove\") {\n    return state.filter(function (t) { return t.id !== action.id; });\n  }\n  return state;\n}","hints":["concat بترجع مصفوفة جديدة.","filter بتشيل العنصر المطلوب."],"checks":[{"label":"add بتضيف","expr":"todoReducer([], {type:\"add\", title:\"درس\"}).length","expect":1},{"label":"remove بتشيل","expr":"todoReducer([{id:1},{id:2}], {type:\"remove\", id:1}).length","expect":1},{"label":"الأصل متغيّرش","expr":"(function(){var s=[];todoReducer(s,{type:\"add\",title:\"x\"});return s.length})()","expect":0}]}]});
window.CURRICULUM.push({"id":"python","title":"Python","subtitle":"لغة الباك اند والذكاء الاصطناعي","ico":"🐍","color":"#b6ff3c","desc":"لغة بسيطة وقوية، بتشتغل في السيرفرات وتحليل البيانات والذكاء الاصطناعي. هتكتبها وتشغّلها جوه الصفحة فعليًا.","lessons":[{"id":"py-01","title":"أول كود Python","minutes":5,"mode":"python","goal":"تطبع أول سطر بلغة Python.","blocks":[],"task":"اطبع: <b>I am learning Python</b>","starter":"# اكتب الكود هنا\n","solution":"print(\"I am learning Python\")","hints":["print(\"النص\")"],"checks":[{"label":"الرسالة ظهرت","stdout":"I am learning Python","mode":"contains"}]},{"id":"py-02","title":"المتغيرات والأنواع","minutes":7,"mode":"python","goal":"تخزن قيم وتعرف نوعها.","task":"عرّف متغير <code>city</code> بقيمة <b>أسيوط</b> ومتغير <code>year</code> بقيمة <b>2026</b>، واطبعهم في سطر واحد.","starter":"city = \"\"\nyear = 0\n\n# اطبعهم في سطر واحد\n","solution":"city = \"أسيوط\"\nyear = 2026\n\nprint(city, \"-\", year)","hints":["النص بين علامات تنصيص في بايثون.","print بتقبل أكتر من قيمة مفصولة بفاصلة."],"checks":[{"label":"city = أسيوط","expr":"city","expect":"أسيوط"},{"label":"year = 2026","expr":"year","expect":2026},{"label":"طبعت أسيوط","stdout":"أسيوط","mode":"contains"}]},{"id":"py-03","title":"الشروط","minutes":8,"mode":"python","goal":"تكتب if / elif / else بمسافات صح.","task":"اكتب دالة <code>grade(score)</code> بترجع <b>A</b> من 90، <b>B</b> من 75، <b>C</b> من 50، و<b>F</b> لأقل من كده.","starter":"def grade(score):\n    \n","solution":"def grade(score):\n    if score >= 90:\n        return \"A\"\n    if score >= 75:\n        return \"B\"\n    if score >= 50:\n        return \"C\"\n    return \"F\"","hints":["المسافة البادئة (indent) إجبارية جوه الدالة.","ابدأ بأعلى شرط وارجع بدري."],"checks":[{"label":"grade(95) = A","expr":"grade(95)","expect":"A"},{"label":"grade(80) = B","expr":"grade(80)","expect":"B"},{"label":"grade(30) = F","expr":"grade(30)","expect":"F"}]},{"id":"py-04","title":"الحلقات","minutes":8,"mode":"python","goal":"تلف على الأرقام والعناصر.","task":"اكتب دالة <code>sum_to(n)</code> بترجع مجموع الأرقام من 1 لـ n باستخدام <code>for</code>.","starter":"def sum_to(n):\n    \n","solution":"def sum_to(n):\n    total = 0\n    for i in range(1, n + 1):\n        total += i\n    return total","hints":["range(1, n + 1) بتلف من 1 لـ n.","اجمع في متغير وابدأه بصفر."],"checks":[{"label":"sum_to(5) = 15","expr":"sum_to(5)","expect":15},{"label":"sum_to(1) = 1","expr":"sum_to(1)","expect":1},{"label":"sum_to(10) = 55","expr":"sum_to(10)","expect":55}]},{"id":"py-05","title":"الدوال","minutes":9,"mode":"python","goal":"تكتب دالة بمعاملات وقيمة راجعة.","task":"اكتب دالة <code>double(n)</code> بترجع ضعف الرقم، ودالة <code>apply_twice(fn, x)</code> بتطبّق الدالة مرتين.","starter":"def double(n):\n    \n\ndef apply_twice(fn, x):\n    \n","solution":"def double(n):\n    return n * 2\n\ndef apply_twice(fn, x):\n    return fn(fn(x))","hints":["الدالة ممكن تاخد دالة كمعامل.","apply_twice بترجع fn(fn(x))."],"checks":[{"label":"double(5) = 10","expr":"double(5)","expect":10},{"label":"apply_twice(double, 3) = 12","expr":"apply_twice(double, 3)","expect":12}]},{"id":"py-06","title":"القوائم والقواميس","minutes":9,"mode":"python","goal":"تخزن مجموعات بيانات منظمة.","task":"اكتب دالة <code>count_even(nums)</code> بترجع عدد الأرقام الزوجية، ودالة <code>names(people)</code> بتاخد قائمة قواميس وترجع قائمة الأسماء بس.","starter":"def count_even(nums):\n    \n\ndef names(people):\n    \n","solution":"def count_even(nums):\n    n = 0\n    for x in nums:\n        if x % 2 == 0:\n            n += 1\n    return n\n\ndef names(people):\n    out = []\n    for p in people:\n        out.append(p[\"name\"])\n    return out","hints":["الزوجي: x % 2 == 0.","القاموس بتقرا منه بالمفتاح p[\"name\"]."],"checks":[{"label":"count_even([1,2,3,4]) = 2","expr":"count_even([1,2,3,4])","expect":2},{"label":"names بترجع الأسماء","expr":"names([{\"name\":\"أحمد\"},{\"name\":\"سارة\"}])","expect":["أحمد","سارة"]}]},{"id":"py-07","title":"النصوص والملفات","minutes":9,"mode":"python","goal":"تقسّم نص وتعالجه — ده اللي هتعمله مع أي بيانات.","task":"اكتب دالة <code>word_count(text)</code> بترجع عدد الكلمات في النص، ودالة <code>upper_first(text)</code> بترجع النص بأول حرف كبير.","starter":"def word_count(text):\n    \n\ndef upper_first(text):\n    \n","solution":"def word_count(text):\n    return len(text.split())\n\ndef upper_first(text):\n    if not text:\n        return text\n    return text[0].upper() + text[1:]","hints":["split() بتقسم على المسافات.","text[0] أول حرف، والباقي text[1:]."],"checks":[{"label":"word_count(\"أ ب ج\") = 3","expr":"word_count(\"أ ب ج\")","expect":3},{"label":"upper_first(\"hello\") = Hello","expr":"upper_first(\"hello\")","expect":"Hello"},{"label":"نص فاضي بيرجع فاضي","expr":"upper_first(\"\")","expect":""}]},{"id":"py-08","title":"مشروع: مدير مهام","minutes":16,"mode":"python","goal":"تبني برنامج مهام كامل بلغة Python.","task":"مشروع: اكتب دالة <code>add_task(tasks, title)</code> بتضيف مهمة <code>{\"title\": title, \"done\": False}</code> وترجع القائمة، ودالة <code>done_count(tasks)</code> بترجع عدد المهام المكتملة.","starter":"def add_task(tasks, title):\n    \n\ndef done_count(tasks):\n    \n","solution":"def add_task(tasks, title):\n    tasks.append({\"title\": title, \"done\": False})\n    return tasks\n\ndef done_count(tasks):\n    n = 0\n    for t in tasks:\n        if t[\"done\"]:\n            n += 1\n    return n","hints":["append بتضيف في آخر القائمة.","done_count بيعدّ اللي done بتاعها True."],"checks":[{"label":"add_task بتضيف مهمة","expr":"add_task([], \"درس\")","expect":[{"title":"درس","done":false}]},{"label":"done_count = 1","expr":"done_count([{\"done\":True},{\"done\":False}])","expect":1}]}]});
window.CURRICULUM.push({"id":"backend","title":"الباك اند وقواعد البيانات","subtitle":"السيرفر والـ API","ico":"🗄️","color":"#a78bfa","desc":"الجزء اللي المستخدم مش بيشوفه: السيرفر، الـ API، قاعدة البيانات، والأمان. هنا التطبيق بيبقى حقيقي.","lessons":[{"id":"be-01","title":"العميل والسيرفر","minutes":7,"mode":"js","goal":"تفهم رحلة الطلب من المتصفح للسيرفر ورجوعه.","blocks":[],"task":"اعمل كائن <code>req</code> يمثل طلب: method = \"GET\"، path = \"/students\"، headers فيه Accept = \"application/json\".","starter":"const req = {\n\n};\n","solution":"const req = {\n  method: \"GET\",\n  path: \"/students\",\n  headers: { Accept: \"application/json\" }\n};\nconsole.log(req);","hints":["الكائن فيه 3 خصائص: method و path و headers.","headers نفسه كائن جواه Accept."],"checks":[{"label":"method = GET","expr":"req.method","expect":"GET"},{"label":"path = /students","expr":"req.path","expect":"/students"},{"label":"في هيدر Accept","expr":"req.headers.Accept","expect":"application/json"}]},{"id":"be-02","title":"JSON و API","minutes":8,"mode":"js","goal":"تقرا رد API وتستخرج منه اللي محتاجه.","task":"عندك رد API كنص JSON. اكتب دالة <code>getNames(json)</code> بترجع مصفوفة أسماء المستخدمين من <code>data.users</code>.","starter":"function getNames(json) {\n\n}\n","solution":"function getNames(json) {\n  const obj = JSON.parse(json);\n  return obj.data.users.map(function (u) { return u.name; });\n}","hints":["JSON.parse بتحول النص لكائن.","map بتطلع مصفوفة أسماء."],"checks":[{"label":"بيرجع الأسماء","expr":"getNames('{\"data\":{\"users\":[{\"name\":\"أحمد\"},{\"name\":\"سارة\"}]}}')","expect":["أحمد","سارة"]},{"label":"قائمة فاضية","expr":"getNames('{\"data\":{\"users\":[]}}')","expect":[]}]},{"id":"be-03","title":"SQL: أول استعلام","minutes":9,"mode":"sql","goal":"تقرا بيانات من جدول بقاعدة بيانات.","task":"هات اسم ودرجة الطلاب اللي درجتهم <b>80 أو أكتر</b>.","starter":"SELECT ","solution":"SELECT name, score FROM students WHERE score >= 80;","hints":["اختار عمودين بفاصلة.","الشرط score >= 80."],"checks":[{"label":"النتيجة صح","expect":[["محمود",92],["سارة",85],["مريم",95]]}]},{"id":"be-04","title":"SQL: فلترة وترتيب","minutes":10,"mode":"sql","goal":"تختار صفوف بشروط وترتبها.","task":"هات أسماء طلاب <b>أسيوط</b> مرتبين من الأعلى درجة للأقل.","starter":"SELECT ","solution":"SELECT name FROM students WHERE city = 'أسيوط' ORDER BY score DESC;","hints":["WHERE للفلترة و ORDER BY للترتيب.","DESC يعني من الأعلى للأقل."],"checks":[{"label":"الترتيب صح","expect":[["أحمد"],["يوسف"]]}]},{"id":"be-05","title":"أول سيرفر: دالة المعالج","minutes":10,"mode":"js","goal":"تكتب أول معالج طلب (request handler).","task":"اكتب دالة <code>handler(req)</code> بترجع <code>{ status: 200, body: { ok: true } }</code> لو المسار <b>/health</b>، و<code>{ status: 404, body: { ok: false } }</code> لأي مسار تاني.","starter":"function handler(req) {\n\n}\n","solution":"function handler(req) {\n  if (req.path === \"/health\") {\n    return { status: 200, body: { ok: true } };\n  }\n  return { status: 404, body: { ok: false } };\n}","hints":["قارن req.path بالمسار الصح.","ارجع كائن فيه status و body."],"checks":[{"label":"مسار /health = 200","expr":"handler({ path: \"/health\" }).status","expect":200},{"label":"مسار تاني = 404","expr":"handler({ path: \"/x\" }).status","expect":404},{"label":"body.ok صح","expr":"handler({ path: \"/health\" }).body.ok","expect":true}]},{"id":"be-06","title":"الأمان والتحقق من المدخلات","minutes":10,"mode":"js","goal":"ترفض البيانات الغلط قبل ما تدخل قاعدة البيانات.","task":"اكتب دالة <code>validUser(u)</code> بترجع <b>true</b> لو الاسم موجود وطوله 3 حروف على الأقل والإيميل فيه <b>@</b>، وغير كده false.","starter":"function validUser(u) {\n\n}\n","solution":"function validUser(u) {\n  if (!u || typeof u.name !== \"string\" || u.name.trim().length < 3) return false;\n  if (typeof u.email !== \"string\" || u.email.indexOf(\"@\") === -1) return false;\n  return true;\n}","hints":["اتأكد من النوع قبل الطول.","indexOf(\"@\") بترجع -1 لو مش موجود."],"checks":[{"label":"مستخدم صح = true","expr":"validUser({ name: \"أحمد\", email: \"a@b.com\" })","expect":true},{"label":"اسم قصير = false","expr":"validUser({ name: \"أب\", email: \"a@b.com\" })","expect":false},{"label":"إيميل غلط = false","expr":"validUser({ name: \"أحمد\", email: \"abc\" })","expect":false}]},{"id":"be-07","title":"مشروع: API كامل","minutes":18,"mode":"js","goal":"تبني API صغير فيه قراءة وإضافة وحذف.","task":"مشروع: اكتب دالة <code>api(method, path)</code> بترجع <b>list</b> لو GET على <code>/items</code>، و<b>created</b> لو POST على <code>/items</code>، و<b>not found</b> غير كده.","starter":"function api(method, path) {\n\n}\n","solution":"function api(method, path) {\n  if (path === \"/items\") {\n    if (method === \"GET\") return \"list\";\n    if (method === \"POST\") return \"created\";\n  }\n  return \"not found\";\n}","hints":["اتأكد من المسار الأول وبعدين الميثود.","أي حالة تانية = not found."],"checks":[{"label":"GET /items = list","expr":"api(\"GET\",\"/items\")","expect":"list"},{"label":"POST /items = created","expr":"api(\"POST\",\"/items\")","expect":"created"},{"label":"DELETE /items = not found","expr":"api(\"DELETE\",\"/items\")","expect":"not found"}]}]});
window.CURRICULUM.push({"id":"databases","title":"قواعد البيانات","subtitle":"SQL من الصفر","ico":"🧮","color":"#FACC15","desc":"تخزين البيانات واسترجاعها. هتكتب SQL حقيقي على قاعدة بيانات شغالة جوه الصفحة.","lessons":[{"id":"db-01","title":"العدّ والملخص","minutes":7,"mode":"sql","goal":"تعدّ الصفوف وتطلع ملخص من البيانات.","blocks":[],"task":"اعرف عدد الطلاب في جدول <code>students</code>.","starter":"SELECT ","solution":"SELECT COUNT(*) FROM students;","hints":["SELECT COUNT(*) FROM students;"],"checks":[{"label":"العدد = 6","expect":[[6]]}]},{"id":"db-02","title":"البحث النصي (LIKE)","minutes":8,"mode":"sql","goal":"تبحث جوه النصوص.","task":"هات اسم الطالب اللي مدينته <b>أسيوط</b> ودرجته أكبر من <b>65</b>.","starter":"SELECT ","solution":"SELECT name FROM students WHERE city = 'أسيوط' AND score > 65;","hints":["الشرطين بينهم AND.","النص بين علامات تنصيص مفردة."],"checks":[{"label":"النتيجة صح","expect":[["أحمد"]]}]},{"id":"db-03","title":"الترتيب والحد","minutes":8,"mode":"sql","goal":"ترتب النتايج وتاخد أعلى عدد.","task":"هات اسم أعلى طالب في الدرجة (اسم واحد بس).","starter":"SELECT ","solution":"SELECT name FROM students ORDER BY score DESC LIMIT 1;","hints":["ORDER BY score DESC بيرتب من الأعلى.","LIMIT 1 بياخد صف واحد."],"checks":[{"label":"أعلى طالب صح","expect":[["مريم"]]}]},{"id":"db-04","title":"تصميم جدول","minutes":9,"mode":"sql","goal":"تفكر في الأعمدة والعلاقات قبل ما تكتب كود.","task":"هات أول 3 طلاب بالترتيب: الـ id والاسم.","starter":"SELECT ","solution":"SELECT id, name FROM students ORDER BY id ASC LIMIT 3;","hints":["اختار عمودين بفاصلة.","ORDER BY id ASC مع LIMIT 3."],"checks":[{"label":"3 صفوف بالترتيب","expect":[[1,"محمود"],[2,"سارة"],[3,"أحمد"]]}]}]});


/* ===== l7.js?v=mc16x5 ===== */
/* MAHMOUD CODE — track + lesson index only.
   Lesson bodies, exercises and solutions are served by the API after an access check. */
window.CURRICULUM = window.CURRICULUM || [];
window.CURRICULUM.push({"id":"algorithms","title":"الخوارزميات","subtitle":"التفكير اللي بيسألوا عليه في المقابلات","ico":"🧩","color":"#a78bfa","desc":"إزاي تحل مسألة بكفاءة: قياس التكلفة، البحث، الترتيب، والتكرار. ده الفرق بين كود بيشتغل وكود بيشتغل صح.","lessons":[{"id":"alg-01","title":"تكلفة الكود (Big O)","minutes":8,"mode":"js","goal":"تعرف إمتى الكود بيبقى بطيء مع البيانات الكبيرة.","blocks":[],"task":"اكتب <code>hasDuplicate(arr)</code> بترجع true لو فيه تكرار. لازم تكون <code>O(n)</code> — يعني من غير حلقتين متداخلتين.","starter":"function hasDuplicate(arr) {\n\n}\n","solution":"function hasDuplicate(arr) {\n  const seen = new Set();\n  for (const x of arr) {\n    if (seen.has(x)) return true;\n    seen.add(x);\n  }\n  return false;\n}","hints":["استخدم Set لللي شفته قبل كده.","مرة واحدة على المصفوفة بس."],"checks":[{"label":"بيكتشف التكرار","expr":"hasDuplicate([1,2,3,2])","expect":true},{"label":"nothing تكرار","expr":"hasDuplicate([1,2,3])","expect":false}]},{"id":"alg-02","title":"البحث الثنائي","minutes":9,"mode":"js","goal":"تبحث في مصفوفة مرتبة بسرعة لوغاريتمية.","task":"اكتب دالة <code>binarySearch(sorted, target)</code> بترجع مكان الرقم في المصفوفة المرتبة، أو <b>-1</b> لو مش موجود — بطريقة البحث الثنائي (نصّف المجال كل مرة).","starter":"function binarySearch(sorted, target) {\n\n}\n","solution":"function binarySearch(sorted, target) {\n  let lo = 0, hi = sorted.length - 1;\n  while (lo <= hi) {\n    const mid = Math.floor((lo + hi) / 2);\n    if (sorted[mid] === target) return mid;\n    if (sorted[mid] < target) lo = mid + 1;\n    else hi = mid - 1;\n  }\n  return -1;\n}","hints":["ابدأ بمؤشرين: أول المصفوفة وآخرها.","كل مرة قارن بالعنصر اللي في النص."],"checks":[{"label":"يلاقي 7","expr":"binarySearch([1,3,5,7,9],7)","expect":3},{"label":"مش موجود = -1","expr":"binarySearch([1,3,5],4)","expect":-1},{"label":"عنصر واحد","expr":"binarySearch([5],5)","expect":0}]},{"id":"alg-03","title":"الترتيب","minutes":9,"mode":"js","goal":"تفهم إزاي الترتيب بيشتغل من جوه.","task":"اكتب دالة <code>sortNums(nums)</code> بترتب المصفوفة تصاعدي من غير ما تستخدم <code>sort</code> (استخدم حلقتين — ترتيب الفقاعة).","starter":"function sortNums(nums) {\n\n}\n","solution":"function sortNums(nums) {\n  const a = nums.slice();\n  for (let i = 0; i < a.length; i++) {\n    for (let j = 0; j < a.length - 1 - i; j++) {\n      if (a[j] > a[j + 1]) {\n        const t = a[j]; a[j] = a[j + 1]; a[j + 1] = t;\n      }\n    }\n  }\n  return a;\n}","hints":["قارن كل عنصر باللي بعده وبدّلهم لو معكوسين.","خد نسخة من المصفوفة عشان متغيّرش الأصل."],"checks":[{"label":"sortNums([3,1,2]) = [1,2,3]","expr":"sortNums([3,1,2])","expect":[1,2,3]},{"label":"مع أرقام مكررة","expr":"sortNums([5,5,1])","expect":[1,5,5]},{"label":"الأصل متغيّرش","expr":"sortNums([2,1])","expect":[1,2]}]},{"id":"alg-04","title":"التكرار (Recursion)","minutes":9,"mode":"js","goal":"تكتب دالة بتنادي نفسها.","task":"اكتب دالة <code>fact(n)</code> بترجع مضروب الرقم <b>بشكل تكراري</b> (الدالة بتنادي نفسها).","starter":"function fact(n) {\n\n}\n","solution":"function fact(n) {\n  if (n <= 1) return 1;\n  return n * fact(n - 1);\n}","hints":["الحالة الأساسية: n <= 1 ترجع 1.","بعدها n * fact(n - 1)."],"checks":[{"label":"fact(5) = 120","expr":"fact(5)","expect":120},{"label":"fact(1) = 1","expr":"fact(1)","expect":1},{"label":"fact(0) = 1","expr":"fact(0)","expect":1}]},{"id":"alg-05","title":"مشكلة حقيقية: تكرار الحروف","minutes":10,"mode":"js","goal":"تحل مسألة مقابلة كاملة بخطوات.","task":"اكتب دالة <code>firstRepeat(text)</code> بترجع أول حرف بيتكرر في النص، أو <b>null</b> لو مفيش تكرار.","starter":"function firstRepeat(text) {\n\n}\n","solution":"function firstRepeat(text) {\n  const seen = {};\n  for (let i = 0; i < text.length; i++) {\n    const c = text[i];\n    if (seen[c]) return c;\n    seen[c] = true;\n  }\n  return null;\n}","hints":["سجّل كل حرف شفته في كائن.","لو الحرف موجود قبل كده، ده أول تكرار."],"checks":[{"label":"firstRepeat(\"أبجدأ\") = أ","expr":"firstRepeat(\"أبجدأ\")","expect":"أ"},{"label":"مفيش تكرار = null","expr":"firstRepeat(\"أبجد\")","expect":null},{"label":"firstRepeat(\"aab\") = a","expr":"firstRepeat(\"aab\")","expect":"a"}]}]});
window.CURRICULUM.push({"id":"security","title":"الأمان","subtitle":"احمي تطبيقك ومستخدميك","ico":"🛡️","color":"#ff5470","desc":"أشهر 5 ثغرات بتضرب أي تطبيق، وإزاي تسدها في الكود — مش نظري، بتمارين.","lessons":[{"id":"sec-01","title":"الباسوردات والهاش","minutes":8,"mode":"js","goal":"تعرف ليه ما تخزنش الباسورد كنص.","blocks":[],"task":"اكتب <code>passwordOk(p)</code> بترجع true لو الباسورد 8+ حروف وفيه حرف ورقم.","starter":"function passwordOk(p) {\n\n}\n","solution":"function passwordOk(p) {\n  return p.length >= 8 && /[A-Za-z]/.test(p) && /[0-9]/.test(p);\n}","hints":["اختبر الطول بـ length، والحرف بـ /[A-Za-z]/، والرقم بـ /[0-9]/."],"checks":[{"label":"باسورد كويس مقبول","expr":"passwordOk(\"abc12345\")","expect":true},{"label":"قصير مرفوض","expr":"passwordOk(\"abc12\")","expect":false},{"label":"من غير رقم مرفوض","expr":"passwordOk(\"abcdefgh\")","expect":false}]},{"id":"sec-02","title":"XSS: حقن السكربت","minutes":9,"mode":"js","goal":"تمنع كود غريب إنه يتنفذ في صفحتك.","task":"اكتب دالة <code>escapeHtml(text)</code> بتحوّل الرموز الخطرة لنص آمن: <code>&lt;</code> و<code>&gt;</code> و<code>&amp;</code> و<code>\"</code> — عشان تمنع حقن السكربت (XSS).","starter":"function escapeHtml(text) {\n\n}\n","solution":"function escapeHtml(text) {\n  return String(text)\n    .replace(/&/g, \"&amp;\")\n    .replace(/</g, \"&lt;\")\n    .replace(/>/g, \"&gt;\")\n    .replace(/\"/g, \"&quot;\");\n}","hints":["ابدأ بالـ & قبل الباقي.","استخدم replace مع /g عشان تبدل كل مرة."],"checks":[{"label":"الوسم بيتحوّل لنص","expr":"escapeHtml(\"<b>hi</b>\")","expect":"&lt;b&gt;hi&lt;/b&gt;"},{"label":"علامة التنصيص آمنة","expr":"escapeHtml('a\"b')","expect":"a&quot;b"},{"label":"الـ & نفسه بيتحوّل","expr":"escapeHtml(\"a & b\")","expect":"a &amp; b"}]},{"id":"sec-03","title":"SQL Injection","minutes":9,"mode":"js","goal":"تفهم أخطر ثغرة في الباك اند.","task":"عندك استعلام بيدخل فيه نص من المستخدم. اكتب دالة <code>isSafeId(id)</code> بترجع true لو الـ id أرقام بس (عشان تمنع SQL Injection)، وغير كده false.","starter":"function isSafeId(id) {\n\n}\n","solution":"function isSafeId(id) {\n  return /^[0-9]+$/.test(String(id));\n}","hints":["تعبير نمطي بسيط: ^[0-9]+$","اتأكد إن القيمة نص الأول."],"checks":[{"label":"123 آمن","expr":"isSafeId(\"123\")","expect":true},{"label":"1 OR 1=1 خطر","expr":"isSafeId(\"1 OR 1=1\")","expect":false},{"label":"فاضي خطر","expr":"isSafeId(\"\")","expect":false}]},{"id":"sec-04","title":"الصلاحيات","minutes":9,"mode":"js","goal":"تتأكد إن كل واحد يشوف اللي ليه بس.","task":"اكتب دالة <code>can(user, action)</code>: الأدمن يعمل أي حاجة، والمدرّس يعمل <b>edit</b> و<b>view</b>، والطالب <b>view</b> بس. أي حاجة تانية false.","starter":"function can(user, action) {\n\n}\n","solution":"function can(user, action) {\n  if (!user) return false;\n  if (user.role === \"admin\") return true;\n  if (user.role === \"teacher\") return action === \"edit\" || action === \"view\";\n  if (user.role === \"student\") return action === \"view\";\n  return false;\n}","hints":["ابدأ بالأدمن لأنه أقوى صلاحية.","المدرّس ليه edit و view بس."],"checks":[{"label":"أدمن يعمل delete","expr":"can({role:\"admin\"},\"delete\")","expect":true},{"label":"طالب يعمل edit = false","expr":"can({role:\"student\"},\"edit\")","expect":false},{"label":"مدرّس يعمل edit","expr":"can({role:\"teacher\"},\"edit\")","expect":true},{"label":"من غير مستخدم = false","expr":"can(null,\"view\")","expect":false}]},{"id":"sec-05","title":"مشروع: تحقق كامل","minutes":12,"mode":"js","goal":"تبني دالة تحقق واحدة لكل مدخلات التسجيل.","task":"مشروع: اكتب دالة <code>safeSignup(data)</code> بترجع <code>{ ok: true, user: {...} }</code> لو البيانات سليمة، أو <code>{ ok: false, error: \"...\" }</code> لو فيها مشكلة. الشروط: اسم 3 حروف على الأقل، إيميل فيه @، وباسورد 8 حروف على الأقل — والإيميل والباسورد لازم يتنضفوا من المسافات.","starter":"function safeSignup(data) {\n\n}\n","solution":"function safeSignup(data) {\n  const name = String(data.name || \"\").trim();\n  const email = String(data.email || \"\").trim();\n  const password = String(data.password || \"\");\n  if (name.length < 3) return { ok: false, error: \"name\" };\n  if (email.indexOf(\"@\") === -1) return { ok: false, error: \"email\" };\n  if (password.length < 8) return { ok: false, error: \"password\" };\n  return { ok: true, user: { name: name, email: email } };\n}","hints":["trim() بتشيل المسافات من الأطراف.","رجّع error بيقول الحقل الغلط."],"checks":[{"label":"بيانات سليمة = ok","expr":"safeSignup({name:\"أحمد\", email:\"a@b.com\", password:\"12345678\"}).ok","expect":true},{"label":"اسم قصير = error name","expr":"safeSignup({name:\"أب\", email:\"a@b.com\", password:\"12345678\"}).error","expect":"name"},{"label":"باسورد قصير = error password","expr":"safeSignup({name:\"أحمد\", email:\"a@b.com\", password:\"123\"}).error","expect":"password"},{"label":"الإيميل بيتنضف","expr":"safeSignup({name:\"أحمد\", email:\"  a@b.com \", password:\"12345678\"}).user.email","expect":"a@b.com"}]}]});
window.CURRICULUM.push({"id":"apis","title":"APIs","subtitle":"كلّم أي خدمة في العالم","ico":"🔌","color":"#2563EB","desc":"تجيب بيانات من خدمات خارجية، تتعامل مع الأخطاء والبطء، وتصمم endpoint نظيف.","lessons":[{"id":"api-01","title":"fetch و async","minutes":9,"mode":"js","goal":"تجيب بيانات من API.","blocks":[],"task":"اكتب <code>getNames(fetchFn)</code> بتجيب من \"https://x/users\" وبترجع مصفوفة الأسماء.","starter":"async function getNames(fetchFn) {\n\n}\n","solution":"async function getNames(fetchFn) {\n  const res = await fetchFn(\"https://x/users\");\n  if (!res.ok) throw new Error(\"request failed\");\n  const data = await res.json();\n  return data.users.map((u) => u.name);\n}","hints":["fetchFn بترجع { ok, json() } — زي fetch بالظبط."],"checks":[{"label":"بترجع Promise","expr":"getNames(async () => ({ ok: true, json: async () => ({ users: [{name:\"أ\"}] }) })) instanceof Promise","expect":true}]},{"id":"api-02","title":"الأخطاء وإعادة المحاولة","minutes":9,"mode":"js","goal":"تخلي التطبيق يصبر على الشبكة.","task":"اكتب دالة <code>tryTimes(fn, times)</code> بتنادي الدالة، ولو رمت خطأ تعيد المحاولة لحد <code>times</code> مرة، وبترجع أول نتيجة ناجحة أو <b>null</b> لو كل المحاولات فشلت.","starter":"function tryTimes(fn, times) {\n\n}\n","solution":"function tryTimes(fn, times) {\n  for (let i = 0; i < times; i++) {\n    try {\n      return fn();\n    } catch (e) { }\n  }\n  return null;\n}","hints":["حلقة على عدد المحاولات.","try/catch جوه الحلقة."],"checks":[{"label":"نجحت من أول مرة","expr":"tryTimes(function(){return 5},3)","expect":5},{"label":"نجحت من تالت مرة","expr":"(function(){var n=0;return tryTimes(function(){n++;if(n<3)throw new Error(\"x\");return \"ok\"},5)})()","expect":"ok"},{"label":"كل المحاولات فشلت = null","expr":"tryTimes(function(){throw new Error(\"x\")},2)","expect":null}]},{"id":"api-03","title":"تصميم endpoint","minutes":8,"mode":"js","goal":"ترجّع رد متوقع الشكل.","task":"اكتب دالة <code>endpoint(name)</code> بترجع كائن <code>{ method: \"GET\", path: \"/v1/\" + name, auth: true }</code>.","starter":"function endpoint(name) {\n\n}\n","solution":"function endpoint(name) {\n  return { method: \"GET\", path: \"/v1/\" + name, auth: true };\n}","hints":["رجّع كائن فيه 3 خصائص.","المسار بيبدأ بـ /v1/."],"checks":[{"label":"المسار صح","expr":"endpoint(\"users\").path","expect":"/v1/users"},{"label":"الميثود GET","expr":"endpoint(\"users\").method","expect":"GET"},{"label":"محتاج تسجيل دخول","expr":"endpoint(\"users\").auth","expect":true}]},{"id":"api-04","title":"الترقيم والتخزين المؤقت","minutes":8,"mode":"js","goal":"تتعامل مع بيانات كبيرة من غير ما تبطّئ الصفحة.","task":"اكتب دالة <code>paginate(items, page, size)</code> بترجع صفحة واحدة من القائمة (الصفحة بتبدأ من 1).","starter":"function paginate(items, page, size) {\n\n}\n","solution":"function paginate(items, page, size) {\n  const start = (page - 1) * size;\n  return items.slice(start, start + size);\n}","hints":["بداية الصفحة = (page - 1) * size.","slice بتاخد من غير ما تلمس الأصل."],"checks":[{"label":"الصفحة الأولى","expr":"paginate([1,2,3,4,5],1,2)","expect":[1,2]},{"label":"الصفحة التانية","expr":"paginate([1,2,3,4,5],2,2)","expect":[3,4]},{"label":"آخر صفحة ناقصة","expr":"paginate([1,2,3,4,5],3,2)","expect":[5]}]}]});
window.CURRICULUM.push({"id":"fullstack","title":"فول ستاك","subtitle":"اربط الواجهة بالباك اند","ico":"🧩","color":"#2ee6a8","desc":"الجزء اللي بيخلي المشروع «تطبيق»: الواجهة بتكلم الـ API، وبتتعامل مع التحميل والأخطاء والحالة.","lessons":[{"id":"fs-01","title":"دورة البيانات","minutes":10,"mode":"js","goal":"تربط زر في الواجهة بطلب للسيرفر.","blocks":[],"task":"اكتب <code>addTask(api, state, title)</code> بترجع { tasks, error } بعد ما تنادي api.post.","starter":"async function addTask(api, state, title) {\n\n}\n","solution":"async function addTask(api, state, title) {\n  try {\n    const created = await api.post(\"/tasks\", { title });\n    return { tasks: [...state, created], error: null };\n  } catch (e) {\n    return { tasks: state, error: \"could not add task\" };\n  }\n}","hints":["try/catch، وفي النجاح رجّع مصفوفة جديدة."],"checks":[{"label":"بيضيف في النجاح","expr":"addTask({post: async () => ({id:1})}, [], \"أ\") instanceof Promise","expect":true}]},{"id":"fs-02","title":"حالات الواجهة","minutes":8,"mode":"js","goal":"تتعامل مع التحميل والفراغ والخطأ.","task":"اكتب دالة <code>uiState(loading, error, data)</code> بترجع <b>\"loading\"</b> لو لسه بيحمّل، <b>\"error\"</b> لو في خطأ، <b>\"empty\"</b> لو مفيش بيانات، و<b>\"ready\"</b> غير كده.","starter":"function uiState(loading, error, data) {\n\n}\n","solution":"function uiState(loading, error, data) {\n  if (loading) return \"loading\";\n  if (error) return \"error\";\n  if (!data || data.length === 0) return \"empty\";\n  return \"ready\";\n}","hints":["الترتيب مهم: التحميل الأول.","مصفوفة فاضية = empty."],"checks":[{"label":"بيحمّل","expr":"uiState(true,null,[])","expect":"loading"},{"label":"خطأ","expr":"uiState(false,\"x\",[])","expect":"error"},{"label":"فاضي","expr":"uiState(false,null,[])","expect":"empty"},{"label":"جاهز","expr":"uiState(false,null,[1])","expect":"ready"}]},{"id":"fs-03","title":"مشروع: طبقة API","minutes":18,"mode":"js","goal":"تبني الطبقة اللي بتكلم السيرفر في تطبيق كامل.","task":"اكتب دالة <code>normalize(res)</code> بتاخد رد من fetch وترجع <code>{ ok: true, data }</code> لو الرد ناجح، أو <code>{ ok: false, error }</code> لو فيه مشكلة — والرد ممكن يكون <code>{ ok, json }</code> أو خطأ شبكة.","starter":"function normalize(res) {\n\n}\n","solution":"function normalize(res) {\n  if (!res) return { ok: false, error: \"network\" };\n  if (!res.ok) return { ok: false, error: \"http\" };\n  return { ok: true, data: res.json };\n}","hints":["اتأكد من وجود الرد الأول.","res.ok هو الحكم."],"checks":[{"label":"رد ناجح","expr":"normalize({ok:true,json:{a:1}}).data.a","expect":1},{"label":"رد فاشل","expr":"normalize({ok:false}).ok","expect":false},{"label":"مفيش رد = network","expr":"normalize(null).error","expect":"network"}]}]});
window.CURRICULUM.push({"id":"projects","title":"مشاريع عملية","subtitle":"مختبر المشاريع","ico":"🛠️","color":"#ff3ea5","desc":"مشاريع حقيقية بتبنيها بنفسك من غير كوبي، وكل مشروع بيتقيّم على الناتج. دي الحاجة اللي بتحطها في الـ CV.","lessons":[{"id":"prj-01","title":"صفحة هبوط كاملة","minutes":20,"mode":"html","kind":"project","xp":80,"goal":"تبني صفحة هبوط متجاوبة بمحتوى حقيقي.","blocks":[],"task":"ابني صفحة هبوط فيها header و main فيه 3 كروت ميزات وزر، و footer، بخلفية غامقة وشبكة متجاوبة.","starter":"<style>\n  body { background:#0b0b16; color:#fff; font-family:sans-serif; margin:0; }\n  /* كمّل الستايل */\n</style>\n<header>\n  <h1>Your Product</h1>\n  <a class=\"btn\" href=\"#\">Start</a>\n</header>\n<main>\n  <section class=\"features\">\n    <!-- 3 كروت -->\n  </section>\n</main>\n<footer>All rights reserved</footer>","solution":"<style>\n  body { background:#0b0b16; color:#fff; font-family:sans-serif; margin:0; }\n  header { display:flex; justify-content:space-between; align-items:center; padding:20px; }\n  .btn { background:#6C2BD9; color:#fff; padding:10px 18px; border-radius:10px; }\n  .features { display:grid; grid-template-columns:repeat(3,1fr); gap:16px; padding:20px; }\n  .card { background:#12121f; border:1px solid #2a2a45; border-radius:14px; padding:18px; }\n  @media (max-width:600px){ .features { grid-template-columns:1fr; } }\n</style>\n<header><h1>Your Product</h1><a class=\"btn\" href=\"#\">Start</a></header>\n<main><section class=\"features\">\n  <div class=\"card\"><h3>Fast</h3><p>works in a second.</p></div>\n  <div class=\"card\"><h3>Secure</h3><p>your data is protected.</p></div>\n  <div class=\"card\"><h3>Free</h3><p>no fees.</p></div>\n</section></main>\n<footer>All rights reserved</footer>","hints":["الـ grid بـ repeat(3,1fr) والـ media query بتخليه عمود واحد."],"checks":[{"label":"في header و main و footer"},{"label":"3 كروت ميزات"},{"label":"الشبكة 3 أعمدة"},{"label":"في زر"},{"label":"في media query للتجاوب"}]},{"id":"prj-02","title":"آلة حاسبة","minutes":18,"mode":"js","goal":"تبني منطق آلة حاسبة بأربع عمليات.","task":"اكتب دالة <code>calc(a, op, b)</code> بتنفذ العملية (<b>+ - * /</b>) وبترجع الناتج، وبترجع <b>null</b> لو العملية مش معروفة أو القسمة على صفر.","starter":"function calc(a, op, b) {\n\n}\n","solution":"function calc(a, op, b) {\n  if (op === \"+\") return a + b;\n  if (op === \"-\") return a - b;\n  if (op === \"*\") return a * b;\n  if (op === \"/\") return b === 0 ? null : a / b;\n  return null;\n}","hints":["قارن op بكل عملية.","القسمة على صفر ترجع null."],"checks":[{"label":"2 + 3 = 5","expr":"calc(2,\"+\",3)","expect":5},{"label":"10 / 2 = 5","expr":"calc(10,\"/\",2)","expect":5},{"label":"قسمة على صفر = null","expr":"calc(1,\"/\",0)","expect":null},{"label":"عملية غريبة = null","expr":"calc(1,\"^\",2)","expect":null}]},{"id":"prj-03","title":"لعبة تخمين الرقم","minutes":16,"mode":"js","goal":"تبني منطق لعبة كاملة.","task":"لعبة تخمين: اكتب دالة <code>guess(secret, n)</code> بترجع <b>\"صح\"</b> لو التخمين صح، <b>\"كبير\"</b> لو التخمين أكبر من الرقم، و<b>\"صغير\"</b> لو أصغر.","starter":"function guess(secret, n) {\n\n}\n","solution":"function guess(secret, n) {\n  if (n === secret) return \"صح\";\n  return n > secret ? \"كبير\" : \"صغير\";\n}","hints":["قارن التخمين بالرقم السري.","ممكن if / else أو شرط ثلاثي."],"checks":[{"label":"تخمين صح","expr":"guess(7,7)","expect":"صح"},{"label":"تخمين كبير","expr":"guess(7,9)","expect":"كبير"},{"label":"تخمين صغير","expr":"guess(7,3)","expect":"صغير"}]},{"id":"prj-04","title":"تطبيق مهام كامل","minutes":25,"mode":"js","goal":"تبني منطق تطبيق إنتاجي بكل عملياته.","task":"تطبيق مهام: اكتب <code>addTask(list, title)</code> و<code>completeTask(list, id)</code> — التانية بتخلي <code>done = true</code> للمهمة صاحبة الـ id، والاتنين بيرجعوا قائمة جديدة من غير تعديل الأصل.","starter":"function addTask(list, title) {\n\n}\n\nfunction completeTask(list, id) {\n\n}\n","solution":"function addTask(list, title) {\n  return list.concat([{ id: list.length + 1, title: title, done: false }]);\n}\n\nfunction completeTask(list, id) {\n  return list.map(function (t) {\n    return t.id === id ? Object.assign({}, t, { done: true }) : t;\n  });\n}","hints":["concat بترجع قائمة جديدة.","map بترجع نسخة جديدة من كل عنصر."],"checks":[{"label":"addTask بتضيف","expr":"addTask([], \"درس\").length","expect":1},{"label":"completeTask بتخلص المهمة","expr":"completeTask([{id:1,done:false}],1)[0].done","expect":true},{"label":"الأصل متغيّرش","expr":"(function(){var l=[{id:1,done:false}];completeTask(l,1);return l[0].done})()","expect":false}]}]});
window.CURRICULUM.push({"id":"challenges","title":"تحديات","subtitle":"Challenges","ico":"🎯","color":"#FACC15","hidden":true,"desc":"تحديات قصيرة بتيست كيسز حقيقية. كل تحدي بيقيس مهارة واحدة.","lessons":[{"id":"ch-01","title":"اعكس النص","minutes":6,"mode":"js","goal":"تشتغل على النصوص والمصفوفات.","task":"اكتب دالة <code>reverse(text)</code> بترجع النص مقلوب.","starter":"function reverse(text) {\n\n}\n","solution":"function reverse(text) {\n  return text.split(\"\").reverse().join(\"\");\n}","hints":["split(\"\") بتقسم لحروف، reverse بتقلب، join بترجع نص."],"checks":[{"label":"reverse(\"abc\") = cba","expr":"reverse(\"abc\")","expect":"cba"},{"label":"نص فاضي بيرجع فاضي","expr":"reverse(\"\")","expect":""}]},{"id":"ch-02","title":"أكبر رقم","minutes":6,"mode":"js","goal":"تلف على مصفوفة وتقارن.","task":"اكتب دالة <code>maxOf(nums)</code> بترجع أكبر رقم في المصفوفة، و<b>null</b> لو المصفوفة فاضية.","starter":"function maxOf(nums) {\n\n}\n","solution":"function maxOf(nums) {\n  if (!nums.length) return null;\n  let m = nums[0];\n  for (let i = 1; i < nums.length; i++) if (nums[i] > m) m = nums[i];\n  return m;\n}","hints":["ابدأ بأول عنصر واعتبرها الأكبر.","قارن الباقي وخزّن الأكبر."],"checks":[{"label":"maxOf([3,9,2]) = 9","expr":"maxOf([3,9,2])","expect":9},{"label":"مصفوفة فاضية = null","expr":"maxOf([])","expect":null},{"label":"أرقام سالبة","expr":"maxOf([-5,-2,-9])","expect":-2}]},{"id":"ch-03","title":"عدّ الحروف","minutes":7,"mode":"js","goal":"تستخدم كائن كعدّاد.","task":"اكتب دالة <code>countChar(text, ch)</code> بترجع عدد مرات ظهور الحرف في النص.","starter":"function countChar(text, ch) {\n\n}\n","solution":"function countChar(text, ch) {\n  let n = 0;\n  for (let i = 0; i < text.length; i++) if (text[i] === ch) n++;\n  return n;\n}","hints":["لف على حروف النص وقارن كل حرف.","عداد بيزيد 1 لكل تطابق."],"checks":[{"label":"countChar(\"بابا\",\"ا\") = 2","expr":"countChar(\"بابا\",\"ا\")","expect":2},{"label":"حرف مش موجود = 0","expr":"countChar(\"بابا\",\"ز\")","expect":0}]},{"id":"ch-04","title":"FizzBuzz","minutes":8,"mode":"js","goal":"أشهر سؤال مقابلات في العالم.","task":"اكتب دالة <code>fizz(n)</code> بترجع مصفوفة من 1 لـ n: المضاعف لـ 3 يبقى <b>\"Fizz\"</b>، ولـ 5 <b>\"Buzz\"</b>، وللتنين <b>\"FizzBuzz\"</b>، وغير كده الرقم كنص.","starter":"function fizz(n) {\n\n}\n","solution":"function fizz(n) {\n  const out = [];\n  for (let i = 1; i <= n; i++) {\n    if (i % 15 === 0) out.push(\"FizzBuzz\");\n    else if (i % 3 === 0) out.push(\"Fizz\");\n    else if (i % 5 === 0) out.push(\"Buzz\");\n    else out.push(String(i));\n  }\n  return out;\n}","hints":["ابدأ بشرط المضاعف المشترك 15.","الرقم العادي بيرجع كنص بـ String(i)."],"checks":[{"label":"fizz(5) صح","expr":"fizz(5)","expect":["1","2","Fizz","4","Buzz"]},{"label":"fizz(15) فيها FizzBuzz","expr":"fizz(15)[14]","expect":"FizzBuzz"}]},{"id":"ch-05","title":"زر العدّاد","minutes":8,"mode":"js","goal":"تدمج DOM مع حدث.","task":"خلي الزرار <code>#btn</code> كل ضغطة يزوّد العداد المكتوب في <code>#out</code> بواحد (يبدأ من 0).","starter":"// العداد في #out بيبدأ بـ 0\n","solution":"let count = 0;\ndocument.getElementById(\"btn\").addEventListener(\"click\", function () {\n  count++;\n  document.getElementById(\"out\").textContent = String(count);\n});","fixture":"<button id=\"btn\">+1</button><p id=\"out\">0</p>","hints":["خزّن العداد في متغير برة الدالة.","كل ضغطة تزوّد وتحدّث نص #out."],"checks":[{"label":"ضغطتين = 2","expr":"(function(){var b=document.getElementById('btn');b.click();b.click();return document.getElementById('out').textContent})()","expect":"2"}]},{"id":"ch-06","title":"متوسط الزوجي","minutes":8,"mode":"python","goal":"تلف وتفلتر في Python.","task":"اكتب دالة <code>avg_even(nums)</code> بترجع متوسط الأرقام الزوجية، و<b>0</b> لو مفيش ولا رقم زوجي.","starter":"def avg_even(nums):\n    \n","solution":"def avg_even(nums):\n    evens = [x for x in nums if x % 2 == 0]\n    if not evens:\n        return 0\n    return sum(evens) / len(evens)","hints":["اجمع الزوجي الأول في قائمة.","المتوسط = المجموع ÷ العدد."],"checks":[{"label":"avg_even([2,4]) = 3","expr":"avg_even([2,4])","expect":3},{"label":"مفيش زوجي = 0","expr":"avg_even([1,3])","expect":0}]},{"id":"ch-07","title":"بطاقة شخصية","minutes":8,"mode":"html","goal":"HTML + CSS في تمرين واحد.","task":"اعمل بطاقة شخصية: <code>&lt;h2&gt;</code> فيه اسمك، فقرة تعريف، صورة فيها <code>alt</code>، ولينك للتواصل.","starter":"<!-- بطاقتك -->\n","solution":"<h2>محمود أشرف</h2>\n<p>طالب وبتعلم برمجة.</p>\n<img src=\"https://picsum.photos/200\" alt=\"صورتي\">\n<a href=\"https://example.com\">تواصل معايا</a>","hints":["العنوان h2 والفقرة p.","الصورة محتاجة alt واللينك محتاج href."],"checks":[{"label":"في h2","dom":{"sel":"h2","count":1}},{"label":"في فقرة","dom":{"sel":"p","count":1}},{"label":"في صورة فيها alt","dom":{"sel":"img[alt]","count":1}},{"label":"في لينك","dom":{"sel":"a[href]","count":1}}]},{"id":"ch-08","title":"تنظيف البيانات","minutes":9,"mode":"js","goal":"تتعامل مع بيانات API حقيقية.","task":"اكتب دالة <code>clean(nums)</code> بترجع الأرقام الصالحة بس: تشيل <b>null</b> و<b>undefined</b> و<b>NaN</b> وأي حاجة مش رقم.","starter":"function clean(nums) {\n\n}\n","solution":"function clean(nums) {\n  const out = [];\n  for (let i = 0; i < nums.length; i++) {\n    const v = nums[i];\n    if (typeof v === \"number\" && !Number.isNaN(v)) out.push(v);\n  }\n  return out;\n}","hints":["اتأكد إن النوع number.","Number.isNaN بتشيل NaN."],"checks":[{"label":"clean([1,null,2,\"x\",3]) = [1,2,3]","expr":"clean([1,null,2,\"x\",3])","expect":[1,2,3]},{"label":"NaN بتتشال","expr":"clean([NaN,4])","expect":[4]}]}]});
window.CURRICULUM.push({"id":"debuglab","title":"معمل تصحيح الأخطاء","subtitle":"Debug Lab","ico":"🐞","color":"#ff5470","desc":"كود مكسور — مهمتك تلاقي الغلط وتصلّحه. كل تمرين بيشرح نوع الخطأ اللي هتتعلمه.","lessons":[{"id":"dbg-01","title":"خطأ في الحلقة","minutes":6,"mode":"js","goal":"تصلّح شرط حلقة.","task":"الكود ده بيرجع مجموع ناقص. صلّح شرط الحلقة عشان <code>sumTo(5)</code> ترجع <b>15</b>.","starter":"function sumTo(n) {\n  let total = 0;\n  for (let i = 1; i < n; i++) {\n    total += i;\n  }\n  return total;\n}\n","solution":"function sumTo(n) {\n  let total = 0;\n  for (let i = 1; i <= n; i++) {\n    total += i;\n  }\n  return total;\n}","hints":["شوف آخر رقم بتوصله الحلقة.","الشرط لازم يشمل n نفسها."],"checks":[{"label":"sumTo(5) = 15","expr":"sumTo(5)","expect":15},{"label":"sumTo(1) = 1","expr":"sumTo(1)","expect":1}]},{"id":"dbg-02","title":"دالة بترجع غلط","minutes":6,"mode":"js","goal":"تفرّق بين الطباعة والإرجاع.","task":"الدالة دي بتحسب صح بس مش بترجع حاجة. صلّحها عشان ترجع <b>زوجي</b> أو <b>فردي</b>.","starter":"function isEven(n) {\n  if (n % 2 === 0) {\n    \"زوجي\"\n  } else {\n    \"فردي\"\n  }\n}\n","solution":"function isEven(n) {\n  if (n % 2 === 0) return \"زوجي\";\n  return \"فردي\";\n}","hints":["نص لوحده مش بيرجع.","استخدم return."],"checks":[{"label":"isEven(4) = زوجي","expr":"isEven(4)","expect":"زوجي"},{"label":"isEven(7) = فردي","expr":"isEven(7)","expect":"فردي"}]},{"id":"dbg-03","title":"المقارنة الغلط","minutes":7,"mode":"js","goal":"تفهم == مقابل ===.","task":"المقارنة في الكود غلط. صلّحها عشان <code>canVote(18)</code> ترجع true و<code>canVote(17)</code> ترجع false.","starter":"function canVote(age) {\n  if (age = 18) {\n    return true;\n  }\n  return false;\n}\n","solution":"function canVote(age) {\n  return age >= 18;\n}","hints":["علامة = بتسند مش بتقارن.","المطلوب 18 وطالع يعني >=."],"checks":[{"label":"canVote(18) = true","expr":"canVote(18)","expect":true},{"label":"canVote(17) = false","expr":"canVote(17)","expect":false},{"label":"canVote(30) = true","expr":"canVote(30)","expect":true}]},{"id":"dbg-04","title":"العنصر مش موجود","minutes":7,"mode":"js","goal":"تتعامل مع null من DOM.","task":"الكود بيرمي خطأ لأن العنصر مش موجود بالاسم ده. صلّحه عشان يغيّر نص العنوان لـ <b>أهلاً</b>.","starter":"const el = document.getElementById(\"titl\");\nel.textContent = \"أهلاً\";\n","solution":"const el = document.getElementById(\"title\");\nel.textContent = \"أهلاً\";","fixture":"<h1 id=\"title\">قديم</h1>","hints":["بص على id العنصر في الصفحة.","ناقص حرف واحد بس."],"checks":[{"label":"العنوان بقى أهلاً","expr":"document.getElementById('title').textContent","expect":"أهلاً"}]},{"id":"dbg-05","title":"نسخ المصفوفة","minutes":8,"mode":"js","goal":"تفهم إن المصفوفة مرجع.","task":"<code>b</code> بيغيّر <code>a</code> معاه لأنهم بيشاوروا على نفس المصفوفة. صلّحها عشان <code>a</code> تفضل <b>[1,2,3]</b> و<code>b</code> تبقى <b>[1,2,3,4]</b>.","starter":"const a = [1, 2, 3];\nconst b = a;\nb.push(4);\n","solution":"const a = [1, 2, 3];\nconst b = a.slice();\nb.push(4);","hints":["الإسناد بينسخ المرجع مش القيمة.","slice() بيعمل نسخة جديدة من المصفوفة."],"checks":[{"label":"a فضلت [1,2,3]","expr":"a","expect":[1,2,3]},{"label":"b بقت [1,2,3,4]","expr":"b","expect":[1,2,3,4]}]}]});


/* ===== l5.js?v=mc16x5 ===== */
/* MAHMOUD CODE — track + lesson index only.
   Lesson bodies, exercises and solutions are served by the API after an access check. */
window.CURRICULUM = window.CURRICULUM || [];
window.CURRICULUM.push({"id":"cpp","title":"C++","subtitle":"الأداء والأنظمة من تحت","ico":"➕","color":"#5b8cff","desc":"اللغة اللي الأنظمة ومحركات الألعاب مبنية بيها. هتتعلم الشكل الصحيح للكود، إدارة الذاكرة، وإزاي تكتب برنامج سريع من غير ما يقع.","lessons":[{"id":"cpp-01","title":"أول برنامج C++","minutes":7,"mode":"cpp","goal":"تعرف هيكل أي برنامج C++ وتكتب أول واحد.","blocks":[],"task":"اكتب برنامج كامل يطبع <b>Hello Mahmoud</b> باستخدام <code>std::cout</code>، وجوّه <code>main</code>، وبيرجع 0.","starter":"// اكتب البرنامج كامل\n","solution":"#include <iostream>\n\nint main() {\n    std::cout << \"Hello Mahmoud\" << std::endl;\n    return 0;\n}","hints":["ابدأ بـ #include <iostream>","الدالة int main() { } وبعدين cout."],"checks":[{"label":"جبت مكتبة الإدخال والإخراج","must":["#include\\s*<iostream>"]},{"label":"في دالة main","must":["int\\s+main\\s*\\("]},{"label":"بتطبع بـ std::cout","must":["std::cout|using\\s+namespace\\s+std"]},{"label":"البرنامج بيرجع 0","must":["return\\s+0\\s*;"]}]},{"id":"cpp-02","title":"المتغيرات والأنواع","minutes":8,"mode":"cpp","goal":"تخزن قيم بأنواعها الصح في C++.","task":"اكتب برنامج C++ فيه متغير <code>int age = 20;</code> ومتغير <code>double height = 1.75;</code> واطبعهم بـ <code>cout</code>.","starter":"#include <iostream>\nusing namespace std;\n\nint main() {\n    \n    return 0;\n}\n","solution":"#include <iostream>\nusing namespace std;\n\nint main() {\n    int age = 20;\n    double height = 1.75;\n    cout << age << \" \" << height << endl;\n    return 0;\n}\n","hints":["int للأرقام الصحيحة و double للكسور.","cout << للطباعة."],"checks":[{"label":"في متغير int","must":["int\\s+\\w+\\s*="]},{"label":"في متغير double","must":["double\\s+\\w+\\s*="]},{"label":"في cout","must":["cout\\s*<<"]}]},{"id":"cpp-03","title":"الشروط والحلقات","minutes":9,"mode":"cpp","goal":"تتحكم في مسار البرنامج وتلف على القيم.","task":"اكتب حلقة <code>for</code> بتطبع الأرقام من 1 لـ 5، وجواها شرط <code>if</code> بيطبع \"زوجي\" لو الرقم زوجي.","starter":"#include <iostream>\nusing namespace std;\n\nint main() {\n    \n    return 0;\n}\n","solution":"#include <iostream>\nusing namespace std;\n\nint main() {\n    for (int i = 1; i <= 5; i++) {\n        cout << i;\n        if (i % 2 == 0) cout << \" زوجي\";\n        cout << endl;\n    }\n    return 0;\n}\n","hints":["الحلقة for (int i = 1; i <= 5; i++).","باقي القسمة % 2 بيحدد الزوجي."],"checks":[{"label":"في حلقة for","must":["for\\s*\\("]},{"label":"في شرط if","must":["if\\s*\\("]},{"label":"في % 2","must":["%\\s*2"]}]},{"id":"cpp-04","title":"الدوال","minutes":9,"mode":"cpp","goal":"تقسّم البرنامج لدوال بنوع رجوع واضح.","task":"اكتب دالة <code>int square(int x)</code> بترجع مربع الرقم، وناديها من <code>main</code> واطبع الناتج.","starter":"#include <iostream>\nusing namespace std;\n\n// اكتب الدالة هنا\n\nint main() {\n    \n    return 0;\n}\n","solution":"#include <iostream>\nusing namespace std;\n\nint square(int x) {\n    return x * x;\n}\n\nint main() {\n    cout << square(5) << endl;\n    return 0;\n}\n","hints":["الدالة: int square(int x) { return x * x; }","ناديها في main."],"checks":[{"label":"في دالة square","must":["int\\s+square\\s*\\(\\s*int"]},{"label":"في return","must":["return"]},{"label":"بترجع x * x","must":["x\\s*\\*\\s*x"]}]},{"id":"cpp-05","title":"المصفوفات و vector","minutes":9,"mode":"cpp","goal":"تحفظ مجموعة قيم وتلف عليها بأمان.","task":"استخدم <code>vector&lt;int&gt;</code> فيه الأرقام 10 و20 و30، واطبع مجموعهم بحلقة.","starter":"#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    \n    return 0;\n}\n","solution":"#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    vector<int> nums = {10, 20, 30};\n    int sum = 0;\n    for (int i = 0; i < nums.size(); i++) sum += nums[i];\n    cout << sum << endl;\n    return 0;\n}\n","hints":["vector<int> nums = {10,20,30};","nums.size() بترجع العدد."],"checks":[{"label":"في vector<int>","must":["vector\\s*<\\s*int\\s*>"]},{"label":"في حلقة على العناصر","must":["for\\s*\\("]},{"label":"في sum","must":["sum\\s*\\+="]}]},{"id":"cpp-06","title":"المؤشرات والمراجع","minutes":10,"mode":"cpp","goal":"تفهم مكان القيمة في الذاكرة، وتعدّل متغير من جوه دالة.","task":"اكتب دالة <code>void addOne(int &x)</code> بتزوّد القيمة اللي جواها بواحد (بالمرجع)، وناديها على متغير في main.","starter":"#include <iostream>\nusing namespace std;\n\n// اكتب الدالة هنا\n\nint main() {\n    int n = 5;\n    \n    return 0;\n}\n","solution":"#include <iostream>\nusing namespace std;\n\nvoid addOne(int &x) {\n    x = x + 1;\n}\n\nint main() {\n    int n = 5;\n    addOne(n);\n    cout << n << endl;\n    return 0;\n}\n","hints":["المرجع بيتكتب & قبل اسم المتغير.","التعديل جوه الدالة بيأثر على الأصل."],"checks":[{"label":"في دالة بالمرجع","must":["int\\s*&\\s*\\w+"]},{"label":"بترجع void","must":["void\\s+addOne"]},{"label":"بتزوّد القيمة","must":["\\+\\s*1|\\+\\+"]}]}]});
window.CURRICULUM.push({"id":"ai","title":"الذكاء الاصطناعي","subtitle":"ابنِ موديل من الصفر بالكود","ico":"🤖","color":"#22e1ff","desc":"مش هتستخدم مكتبة جاهزة وتقول أنا بعرف AI. هنا هتبني الموديل بنفسك: بيانات، خطأ، تدريب، تقييم — بكود Python حقيقي بيشتغل جوه الصفحة.","lessons":[{"id":"ai-01","title":"إيه اللي بيعمله الموديل فعلًا","minutes":8,"mode":"python","goal":"تفهم إن الموديل دالة بتتعلم من أمثلة، مش سحر.","blocks":[],"task":"اكتب دالة <code>predict_price(sizes)</code> بترجع متوسط الأسعار في القائمة.","starter":"def predict_price(sizes):\n    # اكتب الحساب\n    pass\n","solution":"def predict_price(sizes):\n    return sum(sizes) / len(sizes)\n\nprint(predict_price([100, 120, 130]))","hints":["sum(sizes) / len(sizes)"],"checks":[{"label":"المتوسط صح","expr":"round(predict_price([100,120,130]), 2)","expect":116.67},{"label":"بيشتغل مع قائمة تانية","expr":"predict_price([10, 20])","expect":15}]},{"id":"ai-02","title":"البيانات والأخطاء","minutes":9,"mode":"python","goal":"تقيس خطأ التوقع برقم واحد.","task":"اكتب دالة <code>mse(actual, predicted)</code> بترجع متوسط مربع الفرق بين القيمتين (mean squared error).","starter":"def mse(actual, predicted):\n    # اكتب الحساب\n    pass\n","solution":"def mse(actual, predicted):\n    total = 0\n    for a, p in zip(actual, predicted):\n        total += (a - p) ** 2\n    return total / len(actual)\n\nprint(mse([1, 2, 3], [1, 2, 5]))","checks":[{"label":"الخطأ في الحالة البسيطة","expr":"round(mse([1, 2, 3], [1, 2, 5]), 3)","expect":1.333},{"label":"توقّع مظبوط = صفر خطأ","expr":"mse([4, 5], [4, 5])","expect":0.0},{"label":"طبعت النتيجة","stdout":"1.3333333333333333","mode":"contains"}],"hints":["الفرق (a - p) وبعدين ** 2.","اقسم على len(actual) في الآخر."]},{"id":"ai-03","title":"الانحدار الخطي","minutes":10,"mode":"python","goal":"تبني أول موديل بيتعلم علاقة بين مدخل ومخرج.","task":"اكتب دالة <code>predict(w, b, x)</code> بترجع قيمة الموديل <code>w*x + b</code>، ودالة <code>line_error(w, b, xs, ys)</code> بترجع متوسط مربع الخطأ.","starter":"def predict(w, b, x):\n    # w*x + b\n    pass\n\ndef line_error(w, b, xs, ys):\n    # متوسط مربع الفرق\n    pass\n","solution":"def predict(w, b, x):\n    return w * x + b\n\ndef line_error(w, b, xs, ys):\n    total = 0\n    for x, y in zip(xs, ys):\n        total += (predict(w, b, x) - y) ** 2\n    return total / len(xs)\n\nprint(predict(2, 3, 4), line_error(1, 0, [1, 2], [1, 2]))","checks":[{"label":"التوقّع صح","expr":"predict(2, 3, 4)","expect":11},{"label":"خطأ صفر على خط مظبوط","expr":"line_error(1, 0, [1, 2], [1, 2])","expect":0.0},{"label":"الخطأ بيكبر لما الخط يبعد","expr":"round(line_error(2, 0, [1, 2], [1, 2]), 3)","expect":2.5}],"hints":["predict = w * x + b.","استخدم predict جوه line_error بدل ما تكرر الحساب."]},{"id":"ai-04","title":"التدريب: نزول التدرج","minutes":11,"mode":"python","goal":"تخلي الموديل يحسّن نفسه بنفسه.","task":"اكتب دالة <code>step(w, grad, lr)</code> بترجع الوزن بعد خطوة نزول تدرج واحدة، ودالة <code>train(w, grads, lr)</code> بتعمل خطوة لكل تدرج في القائمة.","starter":"def step(w, grad, lr):\n    # w - lr * grad\n    pass\n\ndef train(w, grads, lr):\n    pass\n","solution":"def step(w, grad, lr):\n    return w - lr * grad\n\ndef train(w, grads, lr):\n    for g in grads:\n        w = step(w, g, lr)\n    return w\n\nprint(round(step(5, 2, 0.1), 2), round(train(5, [2, 2, 2], 0.1), 2))","checks":[{"label":"خطوة واحدة صح","expr":"round(step(5, 2, 0.1), 4)","expect":4.8},{"label":"ثلاث خطوات","expr":"round(train(5, [2, 2, 2], 0.1), 4)","expect":4.4},{"label":"لما التدرج صفر الوزن مبيتغيرش","expr":"step(3, 0, 0.1)","expect":3}],"hints":["step = w - lr * grad.","train بتعيد استخدام step في حلقة."]},{"id":"ai-05","title":"التصنيف","minutes":10,"mode":"python","goal":"تصنّف بيانات لفئتين بقاعدة اتعلمتها من الأمثلة.","task":"اكتب دالة <code>sigmoid(z)</code> بترجع <code>1 / (1 + e^-z)</code>، ودالة <code>classify(prob, threshold=0.5)</code> بترجع 1 لو الاحتمال أكبر من أو يساوي الحد، و0 غير كده.","starter":"import math\n\ndef sigmoid(z):\n    pass\n\ndef classify(prob, threshold=0.5):\n    pass\n","solution":"import math\n\ndef sigmoid(z):\n    return 1 / (1 + math.exp(-z))\n\ndef classify(prob, threshold=0.5):\n    if prob >= threshold:\n        return 1\n    return 0\n\nprint(round(sigmoid(0), 3), classify(0.7), classify(0.2))","checks":[{"label":"sigmoid(0) = 0.5","expr":"round(sigmoid(0), 3)","expect":0.5},{"label":"احتمال عالي = 1","expr":"classify(0.7)","expect":1},{"label":"احتمال واطي = 0","expr":"classify(0.2)","expect":0},{"label":"الحد بيتغيّر","expr":"classify(0.6, 0.7)","expect":0}],"hints":["math.exp(-z).","قارن prob >= threshold."]},{"id":"ai-06","title":"التقييم: متثقش في نفسك","minutes":10,"mode":"python","goal":"تقسّم بياناتك تدريب/اختبار وتقيس أداء حقيقي.","task":"اكتب دالة <code>accuracy(actual, predicted)</code> بترجع نسبة التوقّعات الصح، ودالة <code>false_positives(actual, predicted)</code> بترجع عدد المرات اللي توقّعنا فيها 1 والحقيقة 0.","starter":"def accuracy(actual, predicted):\n    pass\n\ndef false_positives(actual, predicted):\n    pass\n","solution":"def accuracy(actual, predicted):\n    right = 0\n    for a, p in zip(actual, predicted):\n        if a == p:\n            right += 1\n    return right / len(actual)\n\ndef false_positives(actual, predicted):\n    count = 0\n    for a, p in zip(actual, predicted):\n        if a == 0 and p == 1:\n            count += 1\n    return count\n\nprint(accuracy([1, 0, 1, 1], [1, 0, 0, 1]), false_positives([0, 0, 1, 1], [0, 1, 0, 1]))","checks":[{"label":"الدقة 75%","expr":"accuracy([1, 0, 1, 1], [1, 0, 0, 1])","expect":0.75},{"label":"كلهم صح = 1","expr":"accuracy([1, 1], [1, 1])","expect":1.0},{"label":"في حالة false positive واحدة","expr":"false_positives([0, 0, 1, 1], [0, 1, 0, 1])","expect":1}],"hints":["عدّ اللي a == p واقسم على العدد الكلي.","false positive = a == 0 و p == 1."]}]});
window.CURRICULUM.push({"id":"gamedev","title":"تطوير الألعاب","subtitle":"من الفكرة للعبة بتشتغل","ico":"🎮","color":"#ff3ea5","desc":"اللعبة مش سحر: حلقة بتشتغل 60 مرة في الثانية، فيزياء بسيطة، تصادم، ونقاط. هتكتب كل جزء بكود JavaScript حقيقي.","lessons":[{"id":"gd-01","title":"حلقة اللعبة","minutes":8,"mode":"js","goal":"تفهم إن أي لعبة هي دالة بتتكرر كل إطار.","blocks":[],"task":"اكتب <code>step(x, speed, dt)</code> بترجع الموضع الجديد بعد إطار واحد.","starter":"function step(x, speed, dt) {\n\n}\n","solution":"function step(x, speed, dt) {\n  return x + speed * dt;\n}","hints":["الموضع الجديد = القديم + السرعة × الزمن"],"checks":[{"label":"بيتحرك 60 بكسل في ثانية بسرعة 60","expr":"step(0, 60, 1)","expect":60},{"label":"نص ثانية = نص المسافة","expr":"step(0, 60, 0.5)","expect":30},{"label":"بيبدأ من مكانه الحالي","expr":"step(100, 10, 1)","expect":110}]},{"id":"gd-02","title":"الجاذبية والقفز","minutes":9,"mode":"js","goal":"تحاكي سقوط وقفز بشكل واقعي بأرقام بسيطة.","task":"اكتب دالة <code>applyGravity(y, vy, dt)</code> بترجع <code>{ y: y + vy * dt, vy: vy + 9.8 * dt }</code> — الحركة والجاذبية في خطوة زمنية واحدة.","starter":"function applyGravity(y, vy, dt) {\n\n}\n","solution":"function applyGravity(y, vy, dt) {\n  return { y: y + vy * dt, vy: vy + 9.8 * dt };\n}","hints":["المكان بيتغير بالسرعة × الزمن.","السرعة بتزيد بعجلة الجاذبية."],"checks":[{"label":"المكان اتغير","expr":"applyGravity(0,0,1).y","expect":0},{"label":"السرعة زادت 9.8","expr":"applyGravity(0,0,1).vy","expect":9.8},{"label":"خطوة نص ثانية","expr":"applyGravity(10,5,0.5).y","expect":12.5}]},{"id":"gd-03","title":"التصادم","minutes":9,"mode":"js","goal":"تعرف إمتى جسمين لمسوا بعض.","task":"اكتب دالة <code>hit(a, b)</code> بترجع true لو المستطيلين بيتصادموا (كل واحد فيه x و y و w و h).","starter":"function hit(a, b) {\n\n}\n","solution":"function hit(a, b) {\n  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;\n}","hints":["التصادم لما الحدود بتتقاطع في المحورين.","اتأكد إن في تداخل مش لمس بس."],"checks":[{"label":"بيتصادموا","expr":"hit({x:0,y:0,w:10,h:10},{x:5,y:5,w:10,h:10})","expect":true},{"label":"بعيدين","expr":"hit({x:0,y:0,w:10,h:10},{x:20,y:0,w:10,h:10})","expect":false}]},{"id":"gd-04","title":"النقاط والمستويات","minutes":8,"mode":"js","goal":"تخلّي اللعبة تزيد صعوبة كل ما اللاعب يتقدم.","task":"اكتب دالة <code>addScore(state, points)</code> بترجع حالة جديدة: <code>score</code> بيزيد، و<code>level</code> بيزيد واحد كل ما الـ score يعدّي مضاعف 100 (المستوى بيبدأ من 1).","starter":"function addScore(state, points) {\n\n}\n","solution":"function addScore(state, points) {\n  const score = state.score + points;\n  return { score: score, level: Math.floor(score / 100) + 1 };\n}","hints":["المستوى = floor(score / 100) + 1.","رجّع كائن جديد."],"checks":[{"label":"النتيجة زادت","expr":"addScore({score:0,level:1},50).score","expect":50},{"label":"لسه مستوى 1","expr":"addScore({score:0,level:1},50).level","expect":1},{"label":"عدّى 100 = مستوى 2","expr":"addScore({score:90,level:1},20).level","expect":2}]},{"id":"gd-05","title":"حالة اللعبة","minutes":9,"mode":"js","goal":"تدير بداية اللعبة ونهايتها وإعادة التشغيل.","task":"اكتب دالة <code>nextState(state, event)</code>: من <b>menu</b> حدث <b>start</b> يروح <b>playing</b>، ومن playing حدث <b>pause</b> يروح <b>paused</b>، ومن paused حدث <b>resume</b> يرجّع <b>playing</b>، وأي حاجة تانية تفضل زي ما هي.","starter":"function nextState(state, event) {\n\n}\n","solution":"function nextState(state, event) {\n  if (state === \"menu\" && event === \"start\") return \"playing\";\n  if (state === \"playing\" && event === \"pause\") return \"paused\";\n  if (state === \"paused\" && event === \"resume\") return \"playing\";\n  return state;\n}","hints":["كل انتقال ليه شرطين: الحالة والحدث.","أي حاجة تانية ترجع الحالة نفسها."],"checks":[{"label":"start من menu","expr":"nextState(\"menu\",\"start\")","expect":"playing"},{"label":"pause من playing","expr":"nextState(\"playing\",\"pause\")","expect":"paused"},{"label":"resume من paused","expr":"nextState(\"paused\",\"resume\")","expect":"playing"},{"label":"حدث غريب مبيغيرش","expr":"nextState(\"playing\",\"x\")","expect":"playing"}]},{"id":"gd-06","title":"الأداء","minutes":9,"mode":"js","goal":"تعرف إمتى اللعبة هتبقى بطيئة وإزاي تمنعها.","task":"اكتب دالة <code>steps(dt)</code> بترجع عدد خطوات الفيزياء الثابتة (كل خطوة 1/60 ثانية) اللي لازم تتنفذ في الإطار ده، بحد أقصى 5 خطوات.","starter":"function steps(dt) {\n\n}\n","solution":"function steps(dt) {\n  return Math.min(5, Math.floor(dt * 60));\n}","hints":["عدد الخطوات = dt × 60.","Math.min بتحط سقف 5."],"checks":[{"label":"إطار 1/60 = خطوة","expr":"steps(1/60)","expect":1},{"label":"إطار بطيء = 5 بحد أقصى","expr":"steps(1)","expect":5},{"label":"نص الإطار","expr":"steps(1/120)","expect":0}]}]});
window.CURRICULUM.push({"id":"data","title":"علم البيانات","subtitle":"حوّل أرقام لفهم وقرار","ico":"📊","color":"#b6ff3c","desc":"البيانات مش جداول بس: تنظيف، تلخيص، اكتشاف شذوذ، وعلاقة بين متغيرين. كله بكود Python حقيقي بيشتغل قدامك.","lessons":[{"id":"ds-01","title":"تنظيف البيانات","minutes":8,"mode":"python","goal":"تشيل القيم الناقصة والغلط قبل أي تحليل.","blocks":[],"task":"اكتب <code>clean(values)</code> بترجع الأرقام الcorrectة الموجبة بس (تشيل None والنصوص والسالب).","starter":"def clean(values):\n    # اكتب التنظيف\n    pass\n","solution":"def clean(values):\n    out = []\n    for v in values:\n        if isinstance(v, bool):\n            continue\n        if not isinstance(v, (int, float)):\n            continue\n        if v < 0:\n            continue\n        out.append(v)\n    return out\n\nprint(clean([120, None, 300, \"\", 150, -1]))","hints":["isinstance(v, (int, float))","شيل السالب بـ if v < 0: continue"],"checks":[{"label":"شالت الفراغات والسالب","expr":"clean([120, None, 300, \"\", 150, -1])","expect":[120,300,150]},{"label":"قائمة فاضية بترجع فاضية","expr":"clean([])","expect":[]},{"label":"طبعت النتيجة","stdout":"[120, 300, 150]","mode":"contains"}]},{"id":"ds-02","title":"المتوسط والوسيط","minutes":9,"mode":"python","goal":"تلخّص مجموعة أرقام برقم واحد صح.","task":"اكتب دالة <code>mean(values)</code> بترجع المتوسط، ودالة <code>median(values)</code> بترجع الوسيط (ولو العدد زوجي، متوسط الرقمين اللي في النص).","starter":"def mean(values):\n    pass\n\ndef median(values):\n    pass\n","solution":"def mean(values):\n    return sum(values) / len(values)\n\ndef median(values):\n    s = sorted(values)\n    n = len(s)\n    mid = n // 2\n    if n % 2 == 1:\n        return s[mid]\n    return (s[mid - 1] + s[mid]) / 2\n\nprint(mean([2, 4, 6]), median([1, 2, 3, 4]))","checks":[{"label":"المتوسط","expr":"mean([2, 4, 6])","expect":4.0},{"label":"وسيط عدد فردي","expr":"median([3, 1, 2])","expect":2},{"label":"وسيط عدد زوجي","expr":"median([1, 2, 3, 4])","expect":2.5}],"hints":["sum(values) / len(values).","رتب الأول بـ sorted، وبعدين خد النص."]},{"id":"ds-03","title":"التشتت","minutes":9,"mode":"python","goal":"تعرف إذا كانت الأرقام قريبة من بعضها ولا متفرقة.","task":"اكتب دالة <code>variance(values)</code> بترجع التشتت (متوسط مربع البعد عن المتوسط)، ودالة <code>stdev(values)</code> بترجع الجذر التربيعي بتاعه.","starter":"import math\n\ndef variance(values):\n    pass\n\ndef stdev(values):\n    pass\n","solution":"import math\n\ndef variance(values):\n    m = sum(values) / len(values)\n    total = 0\n    for v in values:\n        total += (v - m) ** 2\n    return total / len(values)\n\ndef stdev(values):\n    return math.sqrt(variance(values))\n\nprint(variance([2, 4, 4, 4, 5, 5, 7, 9]), round(stdev([2, 4, 4, 4, 5, 5, 7, 9]), 2))","checks":[{"label":"التشتت","expr":"variance([2, 4, 4, 4, 5, 5, 7, 9])","expect":4.0},{"label":"الانحراف المعياري","expr":"round(stdev([2, 4, 4, 4, 5, 5, 7, 9]), 2)","expect":2.0},{"label":"قيم متساوية = تشتت صفر","expr":"variance([7, 7, 7])","expect":0.0}],"hints":["احسب المتوسط الأول، وبعدين اجمع (v - m) ** 2.","stdev = math.sqrt(variance)."]},{"id":"ds-04","title":"الشذوذ","minutes":9,"mode":"python","goal":"تكتشف القيم الشاذة أوتوماتيك.","task":"اكتب دالة <code>outliers(values)</code> بترجع القيم اللي بعيدة أكتر من <b>ضِعف</b> الانحراف المعياري عن المتوسط.","starter":"import math\n\ndef outliers(values):\n    pass\n","solution":"import math\n\ndef outliers(values):\n    m = sum(values) / len(values)\n    var = sum((v - m) ** 2 for v in values) / len(values)\n    sd = math.sqrt(var)\n    out = []\n    for v in values:\n        if sd > 0 and abs(v - m) > 2 * sd:\n            out.append(v)\n    return out\n\nprint(outliers([10, 10, 11, 9, 10, 100]))","checks":[{"label":"لقيت القيمة الشاذة","expr":"outliers([10, 10, 11, 9, 10, 100])","expect":[100]},{"label":"قيم عادية = مفيش شذوذ","expr":"outliers([5, 5, 5, 5])","expect":[]}],"hints":["abs(v - m) > 2 * sd.","لو الانحراف صفر مفيش شذوذ."]},{"id":"ds-05","title":"التجميع","minutes":9,"mode":"python","goal":"تلخّص بيانات مفصّلة حسب فئة.","task":"اكتب دالة <code>count_by(values)</code> بترجع قاموس بعدد مرات كل قيمة، ودالة <code>top_value(values)</code> بترجع القيمة الأكثر تكرارًا.","starter":"def count_by(values):\n    pass\n\ndef top_value(values):\n    pass\n","solution":"def count_by(values):\n    counts = {}\n    for v in values:\n        counts[v] = counts.get(v, 0) + 1\n    return counts\n\ndef top_value(values):\n    counts = count_by(values)\n    best = None\n    for k in counts:\n        if best is None or counts[k] > counts[best]:\n            best = k\n    return best\n\nprint(count_by([\"a\", \"b\", \"a\"]), top_value([\"a\", \"b\", \"a\"]))","checks":[{"label":"العدّ صح","expr":"count_by([\"a\", \"b\", \"a\"])","expect":{"a":2,"b":1}},{"label":"الأكثر تكرارًا","expr":"top_value([\"a\", \"b\", \"a\"])","expect":"a"},{"label":"قائمة فاضية","expr":"count_by([])","expect":{}}],"hints":["counts.get(v, 0) + 1.","top_value بتستخدم count_by جواها."]},{"id":"ds-06","title":"العلاقة بين متغيرين","minutes":10,"mode":"python","goal":"تعرف إذا كان في علاقة بين رقمين ولا لأ.","task":"اكتب دالة <code>correlation(xs, ys)</code> بترجع معامل الارتباط بين متغيرين (بين -1 و 1).","starter":"import math\n\ndef correlation(xs, ys):\n    pass\n","solution":"import math\n\ndef correlation(xs, ys):\n    mx = sum(xs) / len(xs)\n    my = sum(ys) / len(ys)\n    num = sum((x - mx) * (y - my) for x, y in zip(xs, ys))\n    dx = math.sqrt(sum((x - mx) ** 2 for x in xs))\n    dy = math.sqrt(sum((y - my) ** 2 for y in ys))\n    return num / (dx * dy)\n\nprint(round(correlation([1, 2, 3], [2, 4, 6]), 3))","checks":[{"label":"علاقة طردية تامة","expr":"round(correlation([1, 2, 3], [2, 4, 6]), 3)","expect":1.0},{"label":"علاقة عكسية تامة","expr":"round(correlation([1, 2, 3], [6, 4, 2]), 3)","expect":-1.0},{"label":"علاقة جزئية","expr":"round(correlation([1, 2, 3], [1, 3, 2]), 3)","expect":0.5}],"hints":["البسط: مجموع (x - mx) * (y - my).","المقام: جذر مجموع المربعات للاتنين مضروبين."]}]});


/* ===== l8.js?v=mc16x5 ===== */
/* MAHMOUD CODE — track + lesson index only.
   Lesson bodies, exercises and solutions are served by the API after an access check. */
window.CURRICULUM = window.CURRICULUM || [];
window.CURRICULUM.push({"id":"mobile","title":"تطوير الموبايل","subtitle":"تطبيق واحد لآيفون وأندرويد","ico":"📱","color":"#22e1ff","desc":"React Native بيكتب تطبيقات موبايل بجافاسكريبت. هنا هتفهم الفرق عن الويب، الشاشات والتنقل، التخزين، والاتصال بالـ API — بكود حقيقي ومتحقق.","lessons":[{"id":"mb-01","title":"إزاي تطبيق الموبايل شغال","minutes":8,"mode":"js","goal":"تفهم الفرق بين تطبيق ويب وتطبيق موبايل أصلي.","blocks":[],"task":"اكتب <code>layoutFor(width)</code> بترجع <code>\"mobile\"</code> لو العرض أقل من 600، و<code>\"tablet\"</code> لو أقل من 1024، و<code>\"desktop\"</code> غير كده.","starter":"function layoutFor(width) {\n\n}\n","solution":"function layoutFor(width) {\n  if (width < 600) return \"mobile\";\n  if (width < 1024) return \"tablet\";\n  return \"desktop\";\n}","hints":["قارن بالترتيب من الأصغر للأكبر."],"checks":[{"label":"موبايل 390","expr":"layoutFor(390)","expect":"mobile"},{"label":"تابلت 820","expr":"layoutFor(820)","expect":"tablet"},{"label":"لابتوب 1280","expr":"layoutFor(1280)","expect":"desktop"}]},{"id":"mb-02","title":"الشاشات والتنقل","minutes":9,"mode":"js","goal":"تنظّم التطبيق كشاشات وتمرّر بيانات بينها.","task":"اكتب دالة <code>routeFor(path)</code> بترجع اسم الشاشة: <code>\"home\"</code> لو المسار <code>\"/\"</code>، <code>\"profile\"</code> لو <code>\"/me\"</code>، و<code>\"notfound\"</code> غير كده.","starter":"function routeFor(path) {\n\n}\n","solution":"function routeFor(path) {\n  if (path === \"/\") return \"home\";\n  if (path === \"/me\") return \"profile\";\n  return \"notfound\";\n}","checks":[{"label":"الرئيسية","expr":"routeFor('/')","expect":"home"},{"label":"البروفايل","expr":"routeFor('/me')","expect":"profile"},{"label":"مسار مش موجود","expr":"routeFor('/x')","expect":"notfound"}],"hints":["قارن النص بـ === .","أي حاجة تانية = notfound."]},{"id":"mb-03","title":"الحالة في الموبايل","minutes":9,"mode":"js","goal":"تحدّث الشاشة لما البيانات تتغير من غير ما تعيد تحميل.","task":"اكتب دالة <code>addItem(state, item)</code> بترجع حالة جديدة فيها العنصر مضاف، <b>من غير</b> ما تعدّل الحالة القديمة.","starter":"function addItem(state, item) {\n\n}\n","solution":"function addItem(state, item) {\n  return { ...state, items: [...state.items, item] };\n}","checks":[{"label":"الحالة الجديدة فيها العنصر","expr":"addItem({items: ['a']}, 'b').items","expect":["a","b"]},{"label":"الحالة القديمة متغيّرتش","expr":"(function () { const s = {items: ['a']}; addItem(s, 'b'); return s.items; })()","expect":["a"]},{"label":"شغالة على قائمة فاضية","expr":"addItem({items: []}, 'x').items","expect":["x"]}],"hints":["استخدم ...state و [...state.items, item].","متعملش push على المصفوفة القديمة."]},{"id":"mb-04","title":"التخزين على الجهاز","minutes":9,"mode":"js","goal":"تحفظ بيانات المستخدم تفضل بعد ما يقفل التطبيق.","task":"اكتب دالة <code>saveSession(user)</code> بترجع نص JSON، ودالة <code>loadSession(text)</code> بترجع الكائن تاني (وترجع <code>null</code> لو النص مش JSON صح).","starter":"function saveSession(user) {\n\n}\n\nfunction loadSession(text) {\n\n}\n","solution":"function saveSession(user) {\n  return JSON.stringify(user);\n}\n\nfunction loadSession(text) {\n  try {\n    return JSON.parse(text);\n  } catch (e) {\n    return null;\n  }\n}","checks":[{"label":"الحفظ بيرجع نص","expr":"saveSession({id: 1, name: 'Mahmoud'})","expect":"{\"id\":1,\"name\":\"Mahmoud\"}"},{"label":"القراءة بترجع نفس الكائن","expr":"loadSession(saveSession({id: 2})).id","expect":2},{"label":"نص غلط بترجع null","expr":"loadSession('{oops')","expect":null}],"hints":["JSON.stringify و JSON.parse.","جرّب/امسك بـ try و catch عشان النص الغلط."]},{"id":"mb-05","title":"الاتصال بالـ API","minutes":10,"mode":"js","goal":"تجيب بيانات من السيرفر وتتعامل مع الأخطاء.","task":"اكتب دالة <code>itemsFrom(response)</code> بترجع <code>response.data.items</code>، ولو مفيش داتا ترجع مصفوفة فاضية. ودالة <code>statusText(code)</code> بترجع <code>\"ok\"</code> لـ 200، <code>\"error\"</code> لأي كود 400 أو أكتر، و<code>\"unknown\"</code> غير كده.","starter":"function itemsFrom(response) {\n\n}\n\nfunction statusText(code) {\n\n}\n","solution":"function itemsFrom(response) {\n  if (response && response.data && Array.isArray(response.data.items)) {\n    return response.data.items;\n  }\n  return [];\n}\n\nfunction statusText(code) {\n  if (code === 200) return \"ok\";\n  if (code >= 400) return \"error\";\n  return \"unknown\";\n}","checks":[{"label":"بيقرا العناصر","expr":"itemsFrom({data: {items: [1, 2]}})","expect":[1,2]},{"label":"رد ناقص = مصفوفة فاضية","expr":"itemsFrom({})","expect":[]},{"label":"200 = ok","expr":"statusText(200)","expect":"ok"},{"label":"500 = error","expr":"statusText(500)","expect":"error"}],"hints":["اتأكد إن response.data.items موجودة قبل ما ترجعها.","Array.isArray بتتأكد إنها مصفوفة فعلًا."]},{"id":"mb-06","title":"الأداء والبناء","minutes":9,"mode":"js","goal":"تعرف إيه اللي بيبطّأ التطبيق وإزاي تنشره.","task":"اكتب دالة <code>page(items, size, index)</code> بترجع صفحة واحدة من القائمة (الصفحة الأولى رقمها 0)، ودالة <code>pageCount(items, size)</code> بترجع عدد الصفحات.","starter":"function page(items, size, index) {\n\n}\n\nfunction pageCount(items, size) {\n\n}\n","solution":"function page(items, size, index) {\n  const start = index * size;\n  return items.slice(start, start + size);\n}\n\nfunction pageCount(items, size) {\n  return Math.ceil(items.length / size);\n}","checks":[{"label":"الصفحة الأولى","expr":"page([1, 2, 3, 4, 5], 2, 0)","expect":[1,2]},{"label":"الصفحة التانية","expr":"page([1, 2, 3, 4, 5], 2, 1)","expect":[3,4]},{"label":"آخر صفحة ناقصة","expr":"page([1, 2, 3, 4, 5], 2, 2)","expect":[5]},{"label":"عدد الصفحات","expr":"pageCount([1, 2, 3, 4, 5], 2)","expect":3}],"hints":["slice(start, start + size).","Math.ceil(items.length / size)."]}]});
window.CURRICULUM.push({"id":"career","title":"المسار الوظيفي","subtitle":"من أول CV لأول عرض عمل","ico":"💼","color":"#ffb020","desc":"الشغل مش كود بس: CV بيعدّي الفلتر، لينكدإن بيجيب فرص، مقابلة بتتحضّر، وعرض بتتفاوض عليه. كل درس فيه تمرين عملي بكود أو نص بتتأكد منه.","lessons":[{"id":"car-01","title":"السيرة الذاتية اللي بتعدّي","minutes":9,"mode":"js","goal":"تكتب CV بصيغة ATS بيقراها النظام والفلتر.","blocks":[],"task":"اكتب دالة <code>atsScore(cv, keywords)</code> بترجع نسبة الكلمات المفتاحية الموجودة في نص السيرة (من 0 لـ 1)، ودالة <code>missingKeywords(cv, keywords)</code> بترجع اللي ناقص.","starter":"function atsScore(cv, keywords) {\n\n}\n\nfunction missingKeywords(cv, keywords) {\n\n}\n","solution":"function atsScore(cv, keywords) {\n  if (!keywords.length) return 0;\n  const text = String(cv).toLowerCase();\n  let found = 0;\n  for (let i = 0; i < keywords.length; i++) {\n    if (text.includes(keywords[i].toLowerCase())) found++;\n  }\n  return found / keywords.length;\n}\n\nfunction missingKeywords(cv, keywords) {\n  const text = String(cv).toLowerCase();\n  return keywords.filter((k) => !text.includes(k.toLowerCase()));\n}","hints":["حوّل النص لـ lowercase قبل includes.","filter على الكلمات اللي مش موجودة."],"checks":[{"label":"نص السيرة اللي فيها كل الكلمات","expr":"atsScore('اعملت مشروع React و JavaScript', ['react', 'javascript'])","expect":1},{"label":"نص ناقصه كلمة","expr":"atsScore('اعملت مشروع React', ['react', 'sql'])","expect":0.5},{"label":"الكلمات الناقصة","expr":"missingKeywords('اعملت مشروع React', ['react', 'sql'])","expect":["sql"]}]},{"id":"car-02","title":"لينكدإن والبحث عن شغل","minutes":8,"mode":"js","goal":"تفلتر الفرص وتلاقي اللي يناسبك فعلًا.","task":"اكتب دالة <code>filterJobs(jobs, minSalary)</code> بترجع الوظائف اللي مرتبها أكبر من أو يساوي الحد، ودالة <code>matchScore(job, skills)</code> بترجع عدد المهارات المشتركة.","starter":"function filterJobs(jobs, minSalary) {\n\n}\n\nfunction matchScore(job, skills) {\n\n}\n","solution":"function filterJobs(jobs, minSalary) {\n  return jobs.filter((j) => j.salary >= minSalary);\n}\n\nfunction matchScore(job, skills) {\n  let n = 0;\n  for (let i = 0; i < skills.length; i++) {\n    if (job.skills.indexOf(skills[i]) !== -1) n++;\n  }\n  return n;\n}","checks":[{"label":"الفلتر بيشيل الوظائف الواطية","expr":"filterJobs([{title:'a',salary:5000},{title:'b',salary:9000}], 8000).map(j=>j.title)","expect":["b"]},{"label":"الحد نفسه داخل","expr":"filterJobs([{salary:8000}], 8000).length","expect":1},{"label":"عدد المهارات المشتركة","expr":"matchScore({skills:['js','sql']}, ['js','python'])","expect":1}],"hints":["استخدم filter و j.salary >= minSalary.","indexOf بترجع -1 لو المهارة مش موجودة."]},{"id":"car-03","title":"إجابة STAR في المقابلة","minutes":10,"mode":"js","goal":"تجاوب على أسئلة «احكيلي عن موقف» بإجابة منظمة.","task":"اكتب دالة <code>starAnswer(a)</code> بترجع نص منظم من 4 أجزاء: <code>الموقف</code> ثم <code>المهمة</code> ثم <code>التصرف</code> ثم <code>النتيجة</code>، كل جزء في سطر، وبينهم سطر جديد.","starter":"function starAnswer(a) {\n\n}\n","solution":"function starAnswer(a) {\n  return [\n    \"S: \" + a.situation,\n    \"T: \" + a.task,\n    \"A: \" + a.action,\n    \"R: \" + a.result\n  ].join(\"\\n\");\n}","checks":[{"label":"٤ سطور","expr":"starAnswer({situation:'موقف', task:'مهمة', action:'تصرف', result:'نتيجة'}).split('\\n').length","expect":4},{"label":"البداية بـ S","expr":"starAnswer({situation:'موقف', task:'مهمة', action:'تصرف', result:'نتيجة'}).split('\\n')[0]","expect":"S: موقف"},{"label":"النهاية بـ R","expr":"starAnswer({situation:'موقف', task:'مهمة', action:'تصرف', result:'نتيجة'}).split('\\n')[3]","expect":"R: نتيجة"}],"hints":["اجمع الأجزاء في مصفوفة وبعدين join بـ \\n.","كل جزء يبدأ بحرفه: S و T و A و R."]},{"id":"car-04","title":"أسئلة الكود في المقابلة","minutes":10,"mode":"js","goal":"تحل مسألة قدام المقابل بصوت عالي ومنظم.","task":"في مقابلة كود بيسألوك تكتب الحل بصوت عالي. اكتب <code>firstRepeated(words)</code> بترجع أول كلمة اتكررت، و<code>sumEven(nums)</code> بترجع مجموع الأرقام الزوجية.","starter":"function firstRepeated(words) {\n\n}\n\nfunction sumEven(nums) {\n\n}\n","solution":"function firstRepeated(words) {\n  const seen = {};\n  for (let i = 0; i < words.length; i++) {\n    if (seen[words[i]]) return words[i];\n    seen[words[i]] = true;\n  }\n  return null;\n}\n\nfunction sumEven(nums) {\n  let total = 0;\n  for (let i = 0; i < nums.length; i++) {\n    if (nums[i] % 2 === 0) total += nums[i];\n  }\n  return total;\n}","checks":[{"label":"أول كلمة مكررة","expr":"firstRepeated(['a','b','a','b'])","expect":"a"},{"label":"مفيش تكرار","expr":"firstRepeated(['a','b'])","expect":null},{"label":"مجموع الزوجي","expr":"sumEven([1,2,3,4])","expect":6}],"hints":["سجّل كل كلمة شفتها في object.","الزوجي: n % 2 === 0."]},{"id":"car-05","title":"التفاوض على العرض","minutes":9,"mode":"js","goal":"تحسب صافي العرض وتتفاوض بأرقام مش إحساس.","task":"اكتب دالة <code>netOffer(offer)</code> بترجع الصافي بعد الضريبة، ودالة <code>askFor(offer, target)</code> بترجع الفرق اللي محتاج تطلبه.","starter":"function netOffer(offer) {\n\n}\n\nfunction askFor(offer, target) {\n\n}\n","solution":"function netOffer(offer) {\n  return offer.base - offer.base * (offer.tax / 100) + (offer.bonus || 0);\n}\n\nfunction askFor(offer, target) {\n  const diff = target - netOffer(offer);\n  return diff > 0 ? diff : 0;\n}","checks":[{"label":"الصافي بعد الضريبة والمكافأة","expr":"netOffer({base: 10000, tax: 10, bonus: 500})","expect":9500},{"label":"الفرق المطلوب","expr":"askFor({base: 10000, tax: 10}, 12000)","expect":3000},{"label":"لو العرض أعلى من هدفك","expr":"askFor({base: 10000, tax: 10}, 8000)","expect":0}],"hints":["الصافي = base - base*tax/100 + bonus.","لو الفرق سالب ارجع 0."]},{"id":"car-06","title":"أول 90 يوم في الشغل","minutes":9,"mode":"js","goal":"تخطط لأول 3 شهور بحيث يبقى شغلك ظاهر ومقيس.","task":"اكتب دالة <code>plan90()</code> بترجع 3 مراحل (كل مرحلة اسمها وهدفها)، ودالة <code>dayToPhase(day)</code> بترجع رقم المرحلة (1 أو 2 أو 3) لليوم من 1 لـ 90.","starter":"function plan90() {\n\n}\n\nfunction dayToPhase(day) {\n\n}\n","solution":"function plan90() {\n  return [\n    { name: \"اتعلم\", goal: \"تفهم الكود والمنتج\" },\n    { name: \"شارك\", goal: \"تسلم مهام صغيرة لوحدك\" },\n    { name: \"أثبت\", goal: \"تاخد مسؤولية ميزة كاملة\" }\n  ];\n}\n\nfunction dayToPhase(day) {\n  if (day <= 30) return 1;\n  if (day <= 60) return 2;\n  return 3;\n}","checks":[{"label":"٣ مراحل","expr":"plan90().length","expect":3},{"label":"اليوم 10 = المرحلة 1","expr":"dayToPhase(10)","expect":1},{"label":"اليوم 45 = المرحلة 2","expr":"dayToPhase(45)","expect":2},{"label":"اليوم 80 = المرحلة 3","expr":"dayToPhase(80)","expect":3}],"hints":["ارجع مصفوفة فيها 3 كائنات.","قارن اليوم بـ 30 و 60."]}]});


/* ===== l9.js?v=mc16x5 ===== */
/* MAHMOUD CODE — track + lesson index only.
   Lesson bodies, exercises and solutions are served by the API after an access check. */
window.CURRICULUM = window.CURRICULUM || [];
window.CURRICULUM.push({"id":"uiux","title":"UI/UX","subtitle":"تصميم بيخلي المستخدم يوصل لحاجته","ico":"✏️","color":"#ff7ac6","desc":"الفرق بين شاشة حلوة وشاشة بتشتغل: تباين مقروء، مسافات منطقية، رحلة واضحة، ونماذج بتقول للمستخدم إيه الغلط. هتكتب القواعد كود وتقيسها.","lessons":[{"id":"ux-01","title":"إيه اللي يخلي الشاشة مفهومة","minutes":8,"mode":"js","goal":"تفحص أي شاشة بالعناصر اللي لازم تكون موجودة.","blocks":[],"task":"اكتب دالة <code>essentials(screen)</code> بترجع مصفوفة بالعناصر الأساسية الناقصة من: <code>title</code> و<code>cta</code> و<code>back</code>.","starter":"function essentials(screen) {\n\n}\n","solution":"function essentials(screen) {\n  const need = [\"title\", \"cta\", \"back\"];\n  return need.filter((k) => !screen[k]);\n}","hints":["['title','cta','back'].filter(k => !screen[k])."],"checks":[{"label":"شاشة ناقصة عنصرين","expr":"essentials({title: 'الرئيسية'})","expect":["cta","back"]},{"label":"شاشة كاملة","expr":"essentials({title: 'x', cta: 'y', back: 'z'})","expect":[]}]},{"id":"ux-02","title":"التباين والقراءة","minutes":9,"mode":"js","goal":"تحسب تباين لونين وتعرف مقروء ولا لأ.","task":"اكتب دالة <code>contrastRatio(l1, l2)</code> بترجع نسبة التباين بين لونين (الأفتح على الأغمق)، ودالة <code>passesAA(ratio)</code> بترجع <code>true</code> لو النسبة 4.5 أو أكتر.","starter":"function contrastRatio(l1, l2) {\n\n}\n\nfunction passesAA(ratio) {\n\n}\n","solution":"function contrastRatio(l1, l2) {\n  const a = Math.max(l1, l2);\n  const b = Math.min(l1, l2);\n  return (a + 0.05) / (b + 0.05);\n}\n\nfunction passesAA(ratio) {\n  return ratio >= 4.5;\n}","checks":[{"label":"أبيض على أسود = 21","expr":"Math.round(contrastRatio(1, 0))","expect":21},{"label":"الترتيب مش مهم","expr":"Math.round(contrastRatio(0, 1))","expect":21},{"label":"4.5 بيعدي","expr":"passesAA(4.5)","expect":true},{"label":"4.4 مش بيعدي","expr":"passesAA(4.4)","expect":false}],"hints":["(الأفتح + 0.05) / (الأغمق + 0.05).","Math.max و Math.min."]},{"id":"ux-03","title":"المسافات والخطوط","minutes":8,"mode":"js","goal":"تبني مقياس مسافات ومقياس خطوط ثابتين.","task":"اكتب دالة <code>scale(base, steps)</code> بترجع مقياس مسافات: مصفوفة فيها base × 1، ×2، ×4، ... لحد عدد الخطوات، ودالة <code>fontScale(steps)</code> بترجع مقاييس خطوط بتبدأ من 12 وتزيد 1.25 كل خطوة.","starter":"function scale(base, steps) {\n\n}\n\nfunction fontScale(steps) {\n\n}\n","solution":"function scale(base, steps) {\n  const out = [];\n  for (let i = 0; i < steps; i++) out.push(base * Math.pow(2, i));\n  return out;\n}\n\nfunction fontScale(steps) {\n  const out = [];\n  for (let i = 0; i < steps; i++) out.push(Math.round(12 * Math.pow(1.25, i)));\n  return out;\n}","checks":[{"label":"مقياس المسافات","expr":"scale(4, 3)","expect":[4,8,16]},{"label":"مقياس الخطوط","expr":"fontScale(3)","expect":[12,15,19]}],"hints":["Math.pow(2, i) للمسافات.","Math.round(12 * Math.pow(1.25, i)) للخطوط."]},{"id":"ux-04","title":"رحلة المستخدم","minutes":9,"mode":"js","goal":"تتأكد إن كل خطوة في الرحلة ليها رجوع ومخرج.","task":"اكتب دالة <code>canGoBack(stack)</code> بترجع <code>true</code> لو فيه خطوة قبل كده، ودالة <code>backTo(stack)</code> بترجع مصفوفة الرحلة بعد الرجوع خطوة (من غير ما تعدّل الأصلية).","starter":"function canGoBack(stack) {\n\n}\n\nfunction backTo(stack) {\n\n}\n","solution":"function canGoBack(stack) {\n  return stack.length > 1;\n}\n\nfunction backTo(stack) {\n  return stack.slice(0, stack.length - 1);\n}","checks":[{"label":"فيه رجوع","expr":"canGoBack(['home','cart'])","expect":true},{"label":"مفيش رجوع من أول شاشة","expr":"canGoBack(['home'])","expect":false},{"label":"الرجوع بيشيل آخر خطوة","expr":"backTo(['home','cart','pay'])","expect":["home","cart"]},{"label":"الأصل متغيّرش","expr":"(function(){ const s=['a','b']; backTo(s); return s.length; })()","expect":2}],"hints":["length > 1.","slice(0, length - 1) بترجع نسخة جديدة."]},{"id":"ux-05","title":"النماذج والأخطاء","minutes":9,"mode":"js","goal":"تكتب رسائل خطأ بتقول للمستخدم يعمل إيه.","task":"اكتب دالة <code>errorFor(field)</code> بترجع رسالة خطأ بتقول للمستخدم يعمل إيه بالظبط (مش «خطأ» بس)، ودالة <code>validate(form)</code> بترجع مصفوفة رسائل الأخطاء.","starter":"function errorFor(field) {\n\n}\n\nfunction validate(form) {\n\n}\n","solution":"function errorFor(field) {\n  const map = {\n    email: \"اكتب بريد إلكتروني صح زي name@site.com\",\n    password: \"الباسورد لازم 8 حروف على الأقل\",\n    phone: \"اكتب رقم موبايل من 11 رقم\"\n  };\n  return map[field] || \"راجع البيانات وجرب تاني\";\n}\n\nfunction validate(form) {\n  const out = [];\n  if (!form.email) out.push(errorFor(\"email\"));\n  if (!form.password) out.push(errorFor(\"password\"));\n  return out;\n}","checks":[{"label":"رسالة الباسورد فيها المطلوب","expr":"errorFor('password').includes('8')","expect":true},{"label":"حقل غريب ليه رسالة عامة","expr":"typeof errorFor('x')","expect":"string"},{"label":"نموذج فاضي = خطأين","expr":"validate({}).length","expect":2},{"label":"نموذج كامل = مفيش أخطاء","expr":"validate({email:'a@b.com', password:'12345678'})","expect":[]}],"hints":["object فيه رسالة لكل حقل.","validate بتجمع رسائل الحقول الفاضية."]},{"id":"ux-06","title":"اختبار قابلية الاستخدام","minutes":9,"mode":"js","goal":"تقيس إذا كان التصميم شغال ولا لأ بأرقام.","task":"اكتب دالة <code>successRate(tests)</code> بترجع نسبة المهام اللي المستخدم خلّصها من غير مساعدة، ودالة <code>needsFix(tests)</code> بترجع أسماء المهام اللي أخدت وقت أطول من 60 ثانية.","starter":"function successRate(tests) {\n\n}\n\nfunction needsFix(tests) {\n\n}\n","solution":"function successRate(tests) {\n  if (!tests.length) return 0;\n  let ok = 0;\n  for (let i = 0; i < tests.length; i++) {\n    if (tests[i].done && !tests[i].helped) ok++;\n  }\n  return ok / tests.length;\n}\n\nfunction needsFix(tests) {\n  return tests.filter((t) => t.seconds > 60).map((t) => t.name);\n}","checks":[{"label":"نسبة النجاح","expr":"successRate([{done:true,helped:false},{done:true,helped:true}])","expect":0.5},{"label":"قائمة فاضية","expr":"successRate([])","expect":0},{"label":"المهام اللي محتاجة تحسين","expr":"needsFix([{name:'تسجيل',seconds:90},{name:'بحث',seconds:20}])","expect":["تسجيل"]}],"hints":["done && !helped.","filter على seconds > 60 وبعدين map للاسم."]}]});


/* ===== app2.js?v=my5apdv4 ===== */
/* MAHMOUD CODE — extra pages: playground, challenges, debug lab, review, interview, mentor, verify */
window.TRACK_CATALOG = [
  { id: 'basics', n: 1, level: 'مبتدئ', title: 'أساسيات البرمجة', ico: '🧠', desc: 'التفكير المنطقي والخوارزميات قبل أي لغة.' },
  { id: 'html', n: 2, level: 'مبتدئ', title: 'HTML', ico: '🧱', desc: 'هيكل صفحات الويب.' },
  { id: 'css', n: 3, level: 'مبتدئ', title: 'CSS', ico: '🎨', desc: 'التصميم والتجاوب.' },
  { id: 'js', n: 4, level: 'متوسط', title: 'JavaScript', ico: '⚙️', desc: 'المنطق والتفاعل.' },
  { id: 'react', n: 5, level: 'متوسط', title: 'React', ico: '⚛️', desc: 'واجهات حديثة بمكوّنات.' },
  { id: 'python', n: 6, level: 'متوسط', title: 'Python', ico: '🐍', desc: 'الباك اند والبيانات والذكاء الاصطناعي.' },
  { id: 'backend', n: 7, level: 'متقدم', title: 'تطوير الباك اند', ico: '🖥️', desc: 'سيرفرات و APIs وأمان.' },
  { id: 'databases', n: 8, level: 'متقدم', title: 'قواعد البيانات', ico: '🧮', desc: 'SQL وتصميم الجداول.' },
  { id: 'git', n: 9, level: 'مبتدئ', title: 'Git و GitHub', ico: '🌿', desc: 'حفظ الشغل والعمل الجماعي.' },
  { id: 'projects', n: 10, level: 'احترافي', title: 'مختبر المشاريع', ico: '🛠️', desc: 'مشاريع حقيقية بتقييم.' },
  { id: 'cpp', n: 11, level: 'متقدم', title: 'C++', ico: '➕', desc: 'الأداء والأنظمة: المتغيرات، الدوال، vector، والمؤشرات.' },
  { id: 'fullstack', n: 12, level: 'احترافي', title: 'فول ستاك', ico: '🧩', desc: 'دورة البيانات وحالات الواجهة.' },
  { id: 'apis', n: 13, level: 'متقدم', title: 'APIs والتكامل', ico: '🔌', desc: 'fetch وأخطاء وتصميم endpoints.' },
  { id: 'security', n: 14, level: 'احترافي', title: 'الأمان السيبراني', ico: '🛡️', desc: 'الثغرات الأشهر وإزاي تسدها.' },
  { id: 'ai', n: 15, level: 'احترافي', title: 'الذكاء الاصطناعي', ico: '🤖', desc: 'ابنِ موديل من الصفر: خطأ، تدريب، تصنيف، وتقييم.' },
  { id: 'algorithms', n: 16, level: 'متقدم', title: 'الخوارزميات وهياكل البيانات', ico: '🧩', desc: 'التفكير الخوارزمي للمقابلات: تكلفة، بحث، وترتيب.' },
  { id: 'uiux', n: 17, level: 'متوسط', title: 'UI/UX', ico: '✏️', desc: 'تباين، مسافات، رحلة المستخدم، واختبار قابلية الاستخدام.' }
];

window.INTERVIEW = [
  { q: 'عرّف نفسك في 30 ثانية كمطوّر.', a: 'اسمك + آخر مشروع عملته + التقنيات اللي استخدمتها + إيه اللي بتتعلمه دلوقتي. مفيش حياة شخصية، ومفيش مبالغة.', tag: 'عام' },
  { q: 'إيه الفرق بين let و const و var؟', a: 'let متغير بيتغير في نطاق البلوك، const ثابت الإسناد (بس محتوى الكائن ممكن يتغير)، var قديمة ونطاقها الدالة وبترفع للأعلى (hoisting).', tag: 'JavaScript' },
  { q: 'إيه الفرق بين == و ===؟', a: '== بتقارن بعد تحويل النوع، === بتقارن النوع والقيمة. استخدم === دايمًا.', tag: 'JavaScript' },
  { q: 'إيه الـ DOM؟', a: 'تمثيل الصفحة كشجرة عناصر في الذاكرة، وJS بتقرا وتعدّل فيها.', tag: 'JavaScript' },
  { q: 'إيه الفرق بين margin و padding؟', a: 'padding مسافة جوه العنصر بين المحتوى والإطار، margin مسافة بره العنصر.', tag: 'CSS' },
  { q: 'إزاي تعمل تصميم متجاوب؟', a: 'viewport meta + وحدات مرنة + flexbox/grid + media queries، وابدأ من الموبايل.', tag: 'CSS' },
  { q: 'إيه اللي بيحصل لما تكتب URL وتدوس Enter؟', a: 'DNS بيحوّل الدومين لـ IP، اتصال TCP/TLS، request HTTP، السيرفر بيرد، المتصفح بيرسم. (بالترتيب ده).', tag: 'عام' },
  { q: 'إيه كود الحالة 200 و 404 و 500؟', a: '200 نجاح، 404 المورد مش موجود، 500 خطأ في السيرفر.', tag: 'Backend' },
  { q: 'إيه الفرق بين GET و POST؟', a: 'GET بيقرا بيانات ومفيش body، POST بيبعت بيانات في الـ body وبيعمل تغيير.', tag: 'Backend' },
  { q: 'إيه وظيفة git branch؟', a: 'بتعمل خط تطوير مستقل عشان تجرب من غير ما تأثر على الفرع الأساسي.', tag: 'Git' },
  { q: 'إيه هو الـ closure في JS؟', a: 'دالة بتتذكر المتغيرات اللي في النطاق اللي اتولدت فيه حتى بعد ما الدالة الأم تخلص.', tag: 'JavaScript' },
  { q: 'لو عندك مشروع كبير، إزاي تبدأ فيه؟', a: 'تفكيك لمهام صغيرة، تصميم البيانات، بناء أصغر نسخة شغالة (MVP)، اختبار، بعدين توسيع.', tag: 'عام' }
];

window.REVIEW = [
  { code: 'for (let i = 0; i <= arr.length; i++) {\n  sum += arr[i];\n}', q: 'إيه المشكلة في الكود ده؟', opts: ['مفيش مشكلة', 'الشرط <= بيعدي حدود المصفوفة فبيجمع undefined', 'لازم var بدل let', 'sum لازم تكون const'], a: 1, why: 'آخر فهرس هو length-1، فـ <= بيوصل لعنصر مش موجود.' },
  { code: 'const user = null;\nconsole.log(user.name);', q: 'إيه اللي هيحصل؟', opts: ['هيطبع null', 'هيطبع undefined', 'TypeError: cannot read property of null', 'هيشتغل عادي'], a: 2, why: 'قراءة خاصية من null بترمي TypeError.' },
  { code: 'function add(a, b) {\n  a + b;\n}', q: 'إيه الغلط؟', opts: ['المعاملات غلط', 'نسينا return فالدالة بترجع undefined', 'لازم console.log', 'مفيش غلط'], a: 1, why: 'بدون return الدالة بترجع undefined.' },
  { code: 'document.querySelector(".btn").addEventListener("click", doThing());', q: 'إيه المشكلة؟', opts: ['مفيش مشكلة', 'بنستدعي doThing فورًا بدل ما نمررها', 'addEventListener غلط', 'لازم onclick'], a: 1, why: 'الأقواس بتنفّذ الدالة وقت التعريف — المطلوب تمرير الدالة نفسها.' },
  { code: 'const arr = [1,2,3];\nconst copy = arr;\ncopy.push(4);', q: 'إيه النتيجة على arr؟', opts: ['arr فضلت [1,2,3]', 'arr بقت [1,2,3,4] لأن copy مرجع لنفس المصفوفة', 'خطأ', 'arr بقت [4]'], a: 1, why: 'الإسناد بينسخ المرجع مش القيمة.' },
  { code: 'if (score = 90) {\n  pass();\n}', q: 'إيه الغلط؟', opts: ['مفيش غلط', 'استخدمنا = بدل === فده إسناد مش مقارنة', 'لازم else', 'score لازم تكون let'], a: 1, why: '= إسناد، والمقارنة ===.' },
  { code: 'body { color: #fff }\n/* الخلفية بيضاء والنص مش ظاهر */', q: 'إيه الحل الصح؟', opts: ['نكبر الخط', 'نحدد خلفية غامقة أو نص غامق — لازم تباين كافي', 'نشيل color', 'مفيش مشكلة'], a: 1, why: 'نص أبيض على خلفية بيضاء = تباين صفر، لازم تباين كافي للقراءة.' },
  { code: 'for (var i = 0; i < 3; i++) {\n  setTimeout(() => console.log(i), 0);\n}', q: 'إيه اللي هيطبع؟', opts: ['0 1 2', '3 3 3', '0 0 0', 'خطأ'], a: 1, why: 'var مش بلوكية، فكل الدوال بتشوف نفس i بعد ما الحلقة خلصت.' }
];
