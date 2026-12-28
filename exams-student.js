/* MAHMOUD CODE — module 21: student exams (list, take, timer, submit, review) */
(function () {
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  var st = { id: '', exam: null, answers: [], idx: 0, endsAt: 0, timer: null, submitted: false, loading: false, track: '' };

  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function app() { return document.getElementById('app'); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function hash() { return (location.hash || '').slice(2).split('?')[0]; }
  function page() { return hash().split('/')[0]; }
  function arg() { return hash().split('/')[1] || ''; }
  function toast(m, k) { if (window.toast) window.toast(m, k); }

  /* أي فشل شبكة أو سيرفر يتحوّل لرسالة عربي مفهومة — ممنوع "Failed to fetch" توصل للطالب */
  function friendly(e) {
    var m = (e && e.message) || '';
    if (!e || e.status === 0 || /failed to fetch|networkerror|load failed|network request failed/i.test(m)) return 'مش قادر أوصل للسيرفر. اتأكد من النت وجرّب تاني.';
    if (e.status === 401 || e.code === 'unauthorized') return 'جلستك انتهت — سجّل دخول تاني.';
    if (e.status === 429 || e.code === 'rate_limited') return 'وصلت لحد المحاولات — جرّب تاني بعد شوية.';
    if (e.status >= 500) return 'السيرفر مش متاح دلوقتي — جرّب تاني بعد لحظة.';
    if (/^HTTP \d+$/.test(m)) return 'حصلت مشكلة في السيرفر — جرّب تاني.';
    return m || 'حصلت مشكلة — جرّب تاني.';
  }

  /* نسبة النجاح بتيجي من السيرفر لو موجودة؛ 80٪ مجرد fallback لو الـAPI مبعتش حقل */
  function passPct(exam) {
    var x = exam || {};
    var v = x.pass_percent != null ? x.pass_percent : (x.passing_score != null ? x.passing_score : (x.pass_mark != null ? x.pass_mark : null));
    var n = Number(v);
    return (isFinite(n) && n > 0) ? n : 80;
  }

  /* حماية من الدبل-كليك: نفس طلب الـPOST مبيتبعتش مرتين وهو في الطريق */
  var __inflight = {};
  async function api(path, opts) {
    opts = opts || {};
    var post = String(opts.method || 'GET').toUpperCase() === 'POST';
    var k = post ? (path + '|' + (opts.body ? JSON.stringify(opts.body) : '')) : '';
    if (post && __inflight[k]) { var de = new Error('الطلب ده اتبعت خلاص — استنى رد السيرفر لحظة.'); de.code = 'duplicate_inflight'; throw de; }
    if (post) __inflight[k] = 1;
    try { return await apiRaw(path, opts); } finally { if (post) delete __inflight[k]; }
  }
  async function apiRaw(path, opts) {
    opts = opts || {};
    var r = await fetch(API + path, {
      method: opts.method || 'GET',
      headers: Object.assign({ 'content-type': 'application/json' }, token() ? { authorization: 'Bearer ' + token() } : {}),
      body: opts.body ? JSON.stringify(opts.body) : undefined
    });
    var j = {};
    try { j = await r.json(); } catch (e) { j = {}; }
    if (!r.ok || j.ok === false) {
      var e = new Error((j && j.error && j.error.message) || (j && j.error && j.error.code) || ('HTTP ' + r.status));
      e.status = r.status;
      e.code = j && j.error && j.error.code;
      throw e;
    }
    return j;
  }

  function shell(inner, title, sub, actions) {
    var a = app();
    if (!a) return null;
    a.innerHTML = '<section class="sec" style="padding-top:10px"><div class="sec-head"><div><h2>' + esc(title) + '</h2><p>' + esc(sub || '') + '</p></div>' + (actions || '') + '</div>' + inner + '</section>';
    return a;
  }

  /* ---------------- list ---------------- */
  async function renderList() {
    st.id = ''; st.exam = null; st.submitted = false;
    if (st.timer) { clearInterval(st.timer); st.timer = null; }
    if (!token()) {
      shell('<div class="card" style="text-align:center;padding:34px"><h3>لازم تسجل دخول</h3><p style="color:var(--muted)">الاختبارات بتفتح بعد تسجيل الدخول عشان نصحّح ونحفظ نتيجتك.</p><a class="btn btn-primary btn-sm" href="#/account">تسجيل الدخول</a></div>', 'الاختبارات', 'اختبارات قصيرة على كل مسار — بتتصحح على السيرفر.');
      return;
    }
    var a = shell('<div class="card">بجيب الاختبارات…</div>', 'الاختبارات', 'اختبارات قصيرة على كل مسار — بتتصحح على السيرفر.', '<a class="btn btn-ghost btn-sm" href="#/roadmap">المسارات</a>');
    if (!a) return;
    var j;
    try { j = await api('/exams?limit=50&offset=0' + (st.track ? '&track=' + encodeURIComponent(st.track) : '')); }
    catch (e) {
      a.innerHTML = '<section class="sec" style="padding-top:10px"><div class="card" style="text-align:center;padding:30px">' +
        '<h3 style="margin:0">' + esc(friendly(e)) + '</h3>' +
        '<p style="color:var(--muted);margin:8px 0 16px">الاختبارات محتاجة اتصال بالسيرفر عشان نعرف المتاح والنتايج.</p>' +
        '<button class="btn btn-primary btn-sm" data-ere="1">جرّب تاني</button>' +
        (e.code === 'unauthorized' ? ' <a class="btn btn-ghost btn-sm" href="#/account">تسجيل الدخول</a>' : '') +
        '</div></section>';
      var rb = a.querySelector('[data-ere]');
      if (rb) rb.addEventListener('click', function () { rb.disabled = true; rb.textContent = 'بجيب…'; renderList(); });
      return;
    }
    var rows = j.exams || [];
    idsCache = { at: Date.now(), ids: rows.map(function (x) { return x.id; }) };
    var tracks = [];
    rows.forEach(function (x) { if (x.track_id && tracks.indexOf(x.track_id) < 0) tracks.push(x.track_id); });
    var chips = '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px">' +
      '<button class="btn btn-sm ' + (st.track ? 'btn-ghost' : 'btn-primary') + '" data-tr="">الكل</button>' +
      tracks.map(function (t) { return '<button class="btn btn-sm ' + (st.track === t ? 'btn-primary' : 'btn-ghost') + '" data-tr="' + esc(t) + '">' + esc(t) + '</button>'; }).join('') + '</div>';
    var body = rows.length ? rows.map(function (x) {
      return '<div class="card" style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-bottom:10px">' +
        '<div style="flex:1;min-width:180px"><div style="font-size:15px;font-weight:700">' + esc(x.title) + '</div>' +
        '<div class="crumb">' + esc(x.track_id || 'عام') + ' · ' + (x.questions_count || 0) + ' سؤال · ' + (x.minutes || 0) + ' دقيقة</div></div>' +
        '<a class="btn btn-primary btn-sm" href="#/exams/' + esc(x.id) + '">ابدأ الاختبار</a></div>';
    }).join('') : '<div class="card" style="text-align:center;padding:34px"><h3>مفيش اختبارات متاحة</h3><p style="color:var(--muted);margin:6px 0 0">' + (st.track ? 'مفيش اختبارات على المسار ده لسه — جرّب «الكل».' : 'لسه مفيش اختبارات منشورة. ارجع قريب.') + '</p></div>';
    a.innerHTML = '<section class="sec" style="padding-top:10px"><div class="sec-head"><div><h2>الاختبارات</h2><p>اختبارات قصيرة على كل مسار — بتتصحح على السيرفر.</p></div><a class="btn btn-ghost btn-sm" href="#/roadmap">المسارات</a></div>' + chips + body + '</section>';
    a.querySelectorAll('[data-tr]').forEach(function (b) {
      b.onclick = function () { st.track = b.dataset.tr; renderList(); };
    });
  }

  /* ---------------- open one exam ---------------- */
  var badIds = {};
  var idsCache = { at: 0, ids: null };
  var opening = '';

  function notFoundCard() {
    shell('<div class="card" style="text-align:center;padding:30px"><h3>الاختبار ده مش موجود.</h3>' +
      '<p style="color:var(--muted);margin:6px 0 14px">يمكن اللينك قديم أو الاختبار اتشال.</p>' +
      '<a class="btn btn-primary btn-sm" href="#/exams">كل الاختبارات</a></div>', 'الاختبار', '');
  }

  async function knownIds() {
    if (idsCache.ids && Date.now() - idsCache.at < 60000) return idsCache.ids;
    try {
      var j = await api('/exams?limit=100');
      var rows = j.exams || [];
      idsCache = { at: Date.now(), ids: rows.map(function (x) { return x.id; }) };
    } catch (e) { idsCache = { at: Date.now(), ids: null }; }
    return idsCache.ids;
  }

  async function openExam(id) {
    if (st.id === id && st.exam && !st.submitted) { if (st.endsAt > Date.now()) drawQuestion(); else drawStart(); return; }
    if (badIds[id]) { st.id = id; st.exam = null; notFoundCard(); return; }
    if (opening === id) return;
    opening = id;
    st.id = id; st.exam = null; st.answers = []; st.idx = 0; st.submitted = false; st.endsAt = 0;
    if (st.timer) { clearInterval(st.timer); st.timer = null; }
    shell('<div class="card">بجيب الاختبار…</div>', 'الاختبار', '');
    var j;
    var ids = await knownIds();
    if (ids && ids.indexOf(id) < 0) { opening = ''; badIds[id] = 1; notFoundCard(); return; }
    try { j = await api('/exams/' + encodeURIComponent(id)); }
    catch (e) {
      opening = '';
      if (e.code === 'exam_not_found') { badIds[id] = 1; notFoundCard(); return; }
      if (e.status === 429 || e.code === 'rate_limited') { shell('<div class="card" style="text-align:center;padding:30px"><h3>وصلت لحد ٥ محاولات النهاردة</h3><p style="color:var(--muted);margin:6px 0 14px">جرّب تاني بكرة، أو راجع دروس المسار الأول.</p><a class="btn btn-ghost btn-sm" href="#/exams">رجوع للاختبارات</a></div>', 'الاختبار', ''); return; }
      var msg = e.code === 'exam_empty' ? 'الاختبار ده لسه من غير أسئلة.' : friendly(e);
      var ca = shell('<div class="card" style="text-align:center;padding:30px"><h3 style="margin:0">' + esc(msg) + '</h3>' +
        '<p style="color:var(--muted);margin:8px 0 16px">الاختبار مش هيتفتح غير لما الاتصال يرجع.</p>' +
        '<button class="btn btn-primary btn-sm" data-ore="1">جرّب تاني</button> <a class="btn btn-ghost btn-sm" href="#/exams">رجوع للاختبارات</a></div>', 'الاختبار', '');
      var orb = ca && ca.querySelector('[data-ore]');
      if (orb) orb.addEventListener('click', function () { orb.disabled = true; orb.textContent = 'بفتح…'; st.id = ''; openExam(id); });
      return;
    }
    var x = j.exam || {};
    var qs = x.questions || [];
    if (!qs.length) { opening = ''; shell('<div class="card" style="text-align:center;padding:30px"><h3>الاختبار ده لسه من غير أسئلة.</h3><a class="btn btn-ghost btn-sm" href="#/exams">رجوع للاختبارات</a></div>', 'الاختبار', ''); return; }
    opening = '';
    st.exam = x;
    st.answers = qs.map(function () { return null; });
    drawStart();
  }

  function drawStart() {
    var x = st.exam, qs = x.questions || [];
    var a = shell('<div class="card" style="max-width:560px;margin:0 auto;text-align:center;padding:28px 20px">' +
      '<div style="font-size:34px">📝</div>' +
      '<h3 style="margin:10px 0 6px">' + esc(x.title) + '</h3>' +
      (x.description ? '<p style="color:var(--muted);margin:0 0 10px;font-size:13.5px">' + esc(x.description) + '</p>' : '') +
      '<div class="grid g3" style="gap:8px;margin:14px 0">' +
      '<div class="stat"><b>' + qs.length + '</b><span>سؤال</span></div>' +
      '<div class="stat"><b>' + (x.minutes || 0) + '</b><span>دقيقة</span></div>' +
      '<div class="stat"><b>' + passPct(st.exam) + '%</b><span>النجاح</span></div></div>' +
      '<p style="color:var(--muted);font-size:13px;margin:0 0 16px">الوقت بيبدأ أول ما تدوس «ابدأ». الإجابات بتتصحح على السيرفر، والنتيجة والشرح بيظهروا بعد التسليم.</p>' +
      '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><button class="btn btn-primary" id="exStart">ابدأ</button>' +
      '<a class="btn btn-ghost" href="#/exams">رجوع</a></div></div>', 'الاختبار', esc(x.track_id || ''));
    if (!a) return;
    var b = document.getElementById('exStart');
    if (b) b.onclick = function () { begin(); };
  }

  function begin() {
    var mins = Number(st.exam.minutes) || 15;
    st.endsAt = Date.now() + mins * 60000;
    st.idx = 0;
    drawQuestion();
  }

  function fmt(ms) {
    var s = Math.max(0, Math.round(ms / 1000));
    var m = Math.floor(s / 60), r = s % 60;
    return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r;
  }

  function drawQuestion() {
    var x = st.exam;
    if (!x) return;
    var qs = x.questions || [];
    if (st.idx < 0) st.idx = 0;
    if (st.idx >= qs.length) st.idx = qs.length - 1;
    var q = qs[st.idx];
    var chosen = st.answers[st.idx];
    var dots = qs.map(function (_, i) {
      var done = st.answers[i] !== null && st.answers[i] !== undefined;
      return '<button data-go="' + i + '" title="سؤال ' + (i + 1) + '" style="width:26px;height:26px;border-radius:8px;font-size:11.5px;cursor:pointer;border:1px solid ' + (i === st.idx ? '#7c5cff' : 'var(--line)') + ';background:' + (done ? 'rgba(74,222,128,.18)' : 'rgba(255,255,255,.04)') + ';color:' + (done ? '#d6ffe6' : 'var(--muted)') + '">' + (i + 1) + '</button>';
    }).join('');
    var html = '<section class="sec" style="padding-top:10px;max-width:760px;margin:0 auto">' +
      '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:10px">' +
      '<a class="crumb" href="#/exams" style="color:var(--cyan)">← الاختبارات</a>' +
      '<b style="font-size:13.5px;flex:1">' + esc(x.title) + '</b>' +
      '<span id="exClock" class="pill" style="font-family:var(--mono)">' + fmt(st.endsAt - Date.now()) + '</span></div>' +
      '<div class="card">' +
      '<div class="crumb" style="margin-bottom:6px">سؤال ' + (st.idx + 1) + ' من ' + qs.length + '</div>' +
      '<div style="font-size:16px;line-height:1.8;margin-bottom:14px">' + esc(q.text) + '</div>' +
      '<div id="exOpts">' + (q.options || []).map(function (o, k) {
        var on = chosen === k;
        return '<button data-opt="' + k + '" style="display:block;width:100%;text-align:start;margin-bottom:8px;padding:11px 13px;border-radius:11px;cursor:pointer;font:inherit;font-size:14px;color:#fff;border:1px solid ' + (on ? '#7c5cff' : 'var(--line)') + ';background:' + (on ? 'rgba(124,92,255,.22)' : 'rgba(255,255,255,.03)') + '">' + esc(o) + '</button>';
      }).join('') + '</div>' +
      '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:12px">' +
      '<button class="btn btn-ghost btn-sm" id="exPrev">السابق</button>' +
      '<button class="btn btn-ghost btn-sm" id="exNext">التالي</button>' +
      '<span style="flex:1"></span>' +
      '<span id="exMsg" style="font-size:12.5px;color:var(--muted)"></span>' +
      '<button class="btn btn-primary btn-sm" id="exSubmit">سلّم الاختبار</button></div></div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:12px">' + dots + '</div></section>';
    app().innerHTML = html;
    var opts = app().querySelectorAll('[data-opt]');
    opts.forEach(function (b) {
      b.onclick = function () { st.answers[st.idx] = Number(b.dataset.opt); drawQuestion(); };
    });
    app().querySelectorAll('[data-go]').forEach(function (b) {
      b.onclick = function () { st.idx = Number(b.dataset.go); drawQuestion(); };
    });
    var prev = document.getElementById('exPrev'), next = document.getElementById('exNext');
    if (prev) { prev.disabled = st.idx === 0; prev.onclick = function () { st.idx--; drawQuestion(); }; }
    if (next) { next.disabled = st.idx >= qs.length - 1; next.onclick = function () { st.idx++; drawQuestion(); }; }
    var sub = document.getElementById('exSubmit');
    if (sub) sub.onclick = function () { submit(); };
    startClock();
  }

  function startClock() {
    if (st.timer) clearInterval(st.timer);
    st.timer = setInterval(function () {
      var left = st.endsAt - Date.now();
      var el = document.getElementById('exClock');
      if (el) {
        el.textContent = fmt(left);
        el.style.color = left < 60000 ? '#f87171' : '';
      }
      if (left <= 0) {
        clearInterval(st.timer); st.timer = null;
        toast('الوقت خلص — بنسلّم إجاباتك', 'err');
        submit(true);
      }
    }, 1000);
  }

  async function submit(auto) {
    if (st.submitted || !st.exam) return;
    var qs = st.exam.questions || [];
    var answered = st.answers.filter(function (v) { return v !== null && v !== undefined; }).length;
    if (!auto && answered < qs.length) {
      if (!confirm('فيه ' + (qs.length - answered) + ' سؤال من غير إجابة. تسلّم برضه؟')) return;
    }
    st.submitted = true;
    if (st.timer) { clearInterval(st.timer); st.timer = null; }
    var msg = document.getElementById('exMsg');
    if (msg) { msg.textContent = 'بسلّم…'; msg.style.color = 'var(--muted)'; }
    var btn = document.getElementById('exSubmit');
    if (btn) btn.disabled = true;
    var r;
    try {
      r = await api('/me/exams/' + encodeURIComponent(st.exam.id) + '/submit', { method: 'POST', body: { answers: st.answers } });
    } catch (e) {
      st.submitted = false;
      var m = e.code === 'exam_empty' ? 'الاختبار ده من غير أسئلة.' : e.code === 'invalid_answers' ? 'الإجابات مش مظبوطة — جرّب حدّث الصفحة.' : (e.status === 429 || e.code === 'rate_limited') ? 'وصلت لحد ٥ محاولات النهاردة للاختبار ده — جرّب تاني بكرة.' : friendly(e);
      if (msg) { msg.textContent = m; msg.style.color = '#f87171'; }
      if (btn) btn.disabled = false;
      return;
    }
    drawResult(r);
  }

  function drawResult(r) {
    var pct = Number(r.percent || 0);
    var passed = !!r.passed;
    var rows = r.results || [];
    var a = shell('<div class="card" style="text-align:center;padding:26px 18px;margin-bottom:14px">' +
      '<div style="font-size:40px">' + (passed ? '🏆' : '💪') + '</div>' +
      '<div style="font-size:42px;font-weight:800;margin:6px 0 0;color:' + (passed ? '#4ade80' : '#fbbf24') + '">' + pct + '%</div>' +
      '<div class="crumb" style="margin-top:4px">' + Number(r.correct || 0) + ' صح من ' + Number(r.total || rows.length) + '</div>' +
      '<div class="pill ' + (passed ? 'ok' : '') + '" style="margin-top:10px">' + (passed ? 'نجحت' : 'محتاج ' + passPct(st.exam) + '٪ — جرّب تاني') + '</div>' +
      '<div style="display:flex;gap:8px;justify-content:center;margin-top:16px;flex-wrap:wrap">' +
      '<a class="btn btn-primary btn-sm" href="#/exams">اختبارات تانية</a>' +
      '<a class="btn btn-ghost btn-sm" href="#/exams/' + esc(st.exam.id) + '" id="exRetry">حاول تاني</a></div></div>' +
      '<div class="sec-head"><div><h2>مراجعة الأسئلة</h2><p>الأسئلة اللي جاوبتها ونتيجتها.</p></div></div>' +
      rows.map(function (x, i) {
        var opts = (st.exam.questions[i] && st.exam.questions[i].options) || [];
        return '<div class="card" style="margin-bottom:10px">' +
          '<div style="display:flex;gap:8px;align-items:flex-start"><div style="flex:1;font-size:14.5px;line-height:1.7">' + (i + 1) + '. ' + esc(x.text) + '</div>' +
          '<span class="pill" style="background:' + (x.correct ? 'rgba(74,222,128,.2)' : 'rgba(248,113,113,.18)') + ';color:' + (x.correct ? '#4ade80' : '#f87171') + '">' + (x.correct ? 'صح' : 'غلط') + '</span></div>' +
          opts.map(function (o, k) {
            var keyKnown = x.correct_index != null && x.correct_index !== '';
            var isCorrect = keyKnown && k === x.correct_index;
            var isChosen = k === x.chosen;
            var col = isCorrect ? '#4ade80' : (isChosen ? '#f87171' : 'var(--muted)');
            var mark = isCorrect ? '✓ ' : (isChosen ? '✕ ' : '· ');
            return '<div class="crumb" style="color:' + col + ';margin-top:4px">' + mark + esc(o) + (isChosen && !isCorrect ? ' (اختيارك)' : '') + '</div>';
          }).join('') +
          (x.explain ? '<div style="margin-top:8px;font-size:13px;color:var(--muted);border-top:1px solid var(--line);padding-top:8px">الشرح: ' + esc(x.explain) + '</div>' : '') +
          (x.correct_index == null ? '<div class="crumb" style="margin-top:8px">الإجابة الصح والشرح بيظهروا بعد محاولة ناجحة.</div>' : '') +
          '</div>';
      }).join(''), 'النتيجة', '');
    var retry = document.getElementById('exRetry');
    if (retry) retry.onclick = function (ev) { ev.preventDefault(); st.id = ''; st.exam = null; st.submitted = false; location.hash = '#/exams'; setTimeout(function () { location.hash = '#/exams/' + st.lastId; }, 60); };
  }

  /* ---------------- routing ---------------- */
  function handle() {
    var p = page();
    if (p !== 'exams') return;
    var id = arg();
    if (id) { st.lastId = id; if (st.submitted && document.getElementById('exRetry')) return; openExam(id); return; }
    renderList();
  }

  function addNav() {
    var nav = document.getElementById('mainnav');
    if (!nav || nav.querySelector('[data-nav="exams"]')) return;
    var a = document.createElement('a');
    a.href = '#/exams'; a.dataset.nav = 'exams'; a.textContent = 'الاختبارات';
    var before = nav.querySelector('[data-nav="forum"]') || nav.querySelector('[data-nav="certificate"]');
    nav.insertBefore(a, before || null);
  }

  window.addEventListener('hashchange', function () { [0, 150, 400, 800, 1500, 2500].forEach(function (t) { setTimeout(handle, t); }); });
  setTimeout(function () { addNav(); [0, 300, 800, 1600].forEach(function (t) { setTimeout(handle, t); }); }, 600);
  window.addEventListener('hashchange', function () { setTimeout(addNav, 500); });
  if (window.mcRoute) window.mcRoute('exams', handle);
})();
