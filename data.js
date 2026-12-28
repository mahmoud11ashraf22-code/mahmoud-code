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

  async function call(path, opts = {}) {
    if (!path || path === '/') throw new Error('missing api path');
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
