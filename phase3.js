/* MAHMOUD CODE — phase 3: smart review + per-track quiz */
(function () {
  const API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function el(h) { const d = document.createElement('div'); d.innerHTML = h.trim(); return d.firstElementChild; }
  function state() { try { return JSON.parse(localStorage.getItem('mcode.v1') || '{}'); } catch (e) { return {}; } }
  async function api(p) {
    const r = await fetch(API + p, { headers: token() ? { authorization: 'Bearer ' + token() } : {} });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error((j.error && j.error.message) || ('HTTP ' + r.status));
    return j;
  }
  function allLessons() {
    const out = [];
    (window.CURRICULUM || []).forEach((t) => (t.lessons || []).forEach((l) => out.push(Object.assign({ track: t.id, trackTitle: t.title }, l))));
    return out;
  }
  function lessonById(id) { return allLessons().filter((l) => l.id === id)[0]; }

  /* ---------- smart review ---------- */
  async function renderSmart() {
    const app = document.getElementById('app');
    if (!app) return;
    app.innerHTML = `<section class="sec" style="padding-top:28px">
      <div class="sec-head"><div><h2>المراجعة الذكية</h2><p>مش مراجعة عشوائية — دي اللي سجلك بيقول إنه محتاج يتذاكر النهاردة.</p></div>
        <a class="btn btn-ghost btn-sm" href="#/cards">البطاقات</a></div>
      <div id="smBody"><div class="card">بنجمع سجلك…</div></div></section>`;
    const box = app.querySelector('#smBody');
    const s = state();
    const done = s.done || {}, tries = s.tries || {};
    let dueCards = null, mistakes = [], quiz = [], online = !!token();
    if (online) {
      try {
        const [fc, mk, qz] = await Promise.all([
          api('/me/flashcards?due=1&limit=500').catch(() => null),
          api('/me/errors?open=1&limit=50').catch(() => null),
          api('/me/quiz').catch(() => null)
        ]);
        if (fc) dueCards = (fc.due_count != null ? fc.due_count : (fc.cards || []).length);
        if (mk) mistakes = (mk.mistakes || []).slice(0, 6);
        if (qz) quiz = (qz.results || []).filter((r) => r.total && (r.best_score / r.total) < 0.8);
      } catch (e) {}
    }
    if (dueCards == null) { try { dueCards = (JSON.parse(localStorage.getItem('mc_cards_due') || '0') || 0); } catch (e) { dueCards = 0; } }
    const weak = Object.keys(tries).filter((id) => !done[id] && tries[id] > 0).map((id) => ({ id: id, n: tries[id], l: lessonById(id) })).filter((x) => x.l).sort((a, b) => b.n - a.n).slice(0, 5);
    const quizLocal = [];
    try {
      const ql = JSON.parse(localStorage.getItem('mc_quiz') || '{}');
      Object.keys(ql).forEach((id) => { const r = ql[id]; if (r && r.total && (r.best / r.total) < 0.8) quizLocal.push({ lesson_id: id, best_score: r.best, total: r.total }); });
    } catch (e) {}
    const quizAll = (quiz.length ? quiz : quizLocal).slice(0, 5);
    const actions = [];
    if (dueCards > 0) actions.push({ ico: '🃏', t: 'راجع ' + dueCards + ' بطاقة مستحقة', why: 'المراجعة المتباعدة: البطاقات دي مستحقة النهاردة.', href: '#/cards', cta: 'افتح البطاقات' });
    mistakes.forEach((m) => {
      const l = lessonById(m.lesson_id);
      actions.push({ ico: '🔁', t: 'غلطة متكررة: ' + (l ? l.title : m.lesson_id), why: (m.error || '').slice(0, 90) + (m.repeats > 1 ? ' (تكررت ' + m.repeats + ' مرة)' : ''), href: '#/lesson/' + m.lesson_id, cta: 'راجع الدرس' });
    });
    weak.forEach((w) => actions.push({ ico: '⚠️', t: 'درس متعثر: ' + w.l.title, why: 'جربته ' + w.n + ' مرة ولسه مش مكتمل.', href: '#/lesson/' + w.id, cta: 'كمّل الدرس' }));
    quizAll.forEach((q) => {
      const l = lessonById(q.lesson_id);
      actions.push({ ico: '📝', t: 'اختبار ضعيف: ' + (l ? l.title : q.lesson_id), why: 'أفضل نتيجة ' + q.best_score + '/' + q.total + ' — محتاج تثبيت.', href: '#/quiz/' + q.lesson_id, cta: 'أعد الاختبار' });
    });
    const track = (window.TRACK_CATALOG || [])[0];
    const top = actions.slice(0, 6);
    box.innerHTML = `
      <div class="card" style="margin-bottom:14px">
        <div style="display:flex;gap:18px;flex-wrap:wrap;font-size:14px">
          <span>🃏 بطاقات مستحقة: <b>${dueCards == null ? '—' : dueCards}</b></span>
          <span>🔁 أخطاء مفتوحة: <b>${mistakes.length}</b></span>
          <span>⚠️ دروس متعثرة: <b>${weak.length}</b></span>
          <span>📝 اختبارات تحت 80%: <b>${quizAll.length}</b></span>
          <span style="color:var(--muted)">${online ? 'من سجلك على السيرفر' : 'من سجلك على الجهاز — سجّل دخول عشان تبقى أدق'}</span>
        </div>
      </div>
      ${top.length ? top.map((a) => `<div class="card" style="margin-bottom:10px;display:flex;gap:14px;align-items:center;flex-wrap:wrap">
        <div style="font-size:24px">${a.ico}</div>
        <div style="flex:1;min-width:200px"><h3 style="margin:0 0 4px;font-size:16px">${esc(a.t)}</h3>
          <p style="margin:0;color:var(--muted);font-size:13px">${esc(a.why)}</p></div>
        <a class="btn btn-primary btn-sm" href="${a.href}">${esc(a.cta)}</a></div>`).join('')
        : '<div class="card"><p style="margin:0;color:var(--muted)">سجلك نضيف — مفيش حاجة مستحقة النهاردة. كمّل درس جديد أو جرّب «أنت ضد الـAI».</p></div>'}
      <div class="card" style="margin-top:14px">
        <div class="crumb">اختبار سريع لمسار كامل</div>
        <p style="color:var(--muted);font-size:13.5px;margin:6px 0 10px">10 أسئلة من مصطلحات المسار — أسرع طريقة تكشف اللي فاكره واللي لأ.</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          ${(window.TRACK_CATALOG || []).slice(0, 8).map((t) => '<a class="btn btn-ghost btn-sm" href="#/track-quiz/' + t.id + '">' + esc(t.title) + '</a>').join('')}
        </div>
      </div>`;
  }

  /* ---------- per-track quiz ---------- */
  function glossaryFor(trackId) {
    const g = window.GLOSSARY || [];
    const ls = {};
    allLessons().filter((l) => l.track === trackId).forEach((l) => { ls[l.id] = 1; });
    const own = g.filter((x) => ls[x.l]);
    return own.length >= 4 ? own : g;
  }
  function renderTrackQuiz(trackId) {
    const app = document.getElementById('app');
    if (!app) return;
    const tr = (window.CURRICULUM || []).filter((t) => t.id === trackId)[0];
    if (!tr) { app.innerHTML = '<section class="sec"><div class="card">المسار مش موجود.</div></section>'; return; }
    const pool = glossaryFor(trackId);
    const g = window.GLOSSARY || [];
    const seedBase = trackId.split('').reduce((s, c) => s + c.charCodeAt(0), 0) + Math.floor(Date.now() / 86400000);
    function shuf(arr, seed) {
      const a = arr.slice(); let s = seed || 7;
      for (let i = a.length - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor((s / 233280) * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
      return a;
    }
    const picked = shuf(pool, seedBase).slice(0, Math.min(10, pool.length));
    const qs = picked.map((term, i) => {
      const others = shuf(g.filter((x) => x.en !== term.en), seedBase + i + 3).slice(0, 3).map((x) => x.d);
      const opts = shuf([term.d].concat(others), seedBase + i + 11);
      return { q: 'إيه معنى «' + term.ar + '» (' + term.en + ')؟', opts: opts, a: opts.indexOf(term.d), lesson: term.l, term: term.ar };
    });
    let answers = {};
    app.innerHTML = `<section class="sec" style="padding-top:28px">
      <div class="sec-head"><div><h2>اختبار ${esc(tr.title)}</h2><p>${qs.length} سؤال — كل سؤال بيقولك صح ولا غلط على طول، والنتيجة في الآخر.</p></div>
        <a class="btn btn-ghost btn-sm" href="#/smart">المراجعة الذكية</a></div>
      <div id="tqWrap"></div>
      <div class="card" id="tqResult" hidden></div></section>`;
    const wrap = app.querySelector('#tqWrap');
    qs.forEach((q, i) => {
      const c = el(`<div class="quiz-q"><div class="qhead"><span class="pill">${i + 1}</span></div>
        <div class="qtext">${esc(q.q)}</div>
        <div class="opts">${q.opts.map((o, j) => '<div class="opt" data-q="' + i + '" data-o="' + j + '"><span class="ol">' + ('أبجد'[j] || j + 1) + '</span><span>' + esc(o) + '</span></div>').join('')}</div>
        <div class="why" id="tqw${i}" style="display:none;margin-top:8px;font-size:13px"></div></div>`);
      wrap.appendChild(c);
      c.querySelectorAll('.opt').forEach((o) => {
        o.onclick = () => {
          if (answers[i] != null) return;
          const oi = Number(o.dataset.o);
          answers[i] = oi;
          c.querySelectorAll('.opt').forEach((x) => { x.classList.remove('right', 'wrong'); });
          o.classList.add(oi === q.a ? 'right' : 'wrong');
          if (oi !== q.a) c.querySelectorAll('.opt')[q.a].classList.add('right');
          const w = c.querySelector('#tqw' + i);
          w.style.display = 'block';
          w.textContent = oi === q.a ? 'صح ✓' : 'الإجابة الصح: ' + q.opts[q.a];
          if (Object.keys(answers).length === qs.length) finish();
        };
      });
    });
    function finish() {
      const right = qs.filter((q, i) => answers[i] === q.a).length;
      const pct = Math.round((right / qs.length) * 100);
      const wrongLessons = [];
      qs.forEach((q, i) => { if (answers[i] !== q.a && wrongLessons.indexOf(q.lesson) === -1) wrongLessons.push(q.lesson); });
      try {
        const k = 'mc_track_quiz';
        const all = JSON.parse(localStorage.getItem(k) || '{}');
        all[trackId] = { best: Math.max(pct, (all[trackId] && all[trackId].best) || 0), last: pct, at: Date.now() };
        localStorage.setItem(k, JSON.stringify(all));
      } catch (e) {}
      const box = app.querySelector('#tqResult');
      box.hidden = false;
      box.innerHTML = `<div class="crumb">النتيجة</div><h3>${right} من ${qs.length} (${pct}%)</h3>
        ${pct >= 80 ? '<p style="color:#4ade80">تمام — المسار ده مظبوط. جرّب مسار تاني أو ابدأ اختبار الدرس الجاي.</p>' : '<p style="color:#fbbf24">محتاج مراجعة — دي الدروس اللي جت منها الغلطات:</p><div style="display:flex;gap:8px;flex-wrap:wrap">' + wrongLessons.map((id) => { const l = lessonById(id); return l ? '<a class="btn btn-ghost btn-sm" href="#/lesson/' + id + '">' + esc(l.title) + '</a>' : ''; }).join('') + '</div>'}
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
          <button class="btn btn-primary btn-sm" id="tqAgain">أعد الاختبار</button>
          <a class="btn btn-ghost btn-sm" href="#/smart">المراجعة الذكية</a></div>`;
      box.querySelector('#tqAgain').onclick = () => renderTrackQuiz(trackId);
      box.scrollIntoView({ block: 'start' });
    }
  }

  function handle() {
    const h = (location.hash || '#/').slice(2);
    const parts = h.split('?')[0].split('/');
    if (parts[0] === 'smart') return renderSmart();
    if (parts[0] === 'track-quiz' && parts[1]) return renderTrackQuiz(decodeURIComponent(parts[1]));
  }
  window.addEventListener('hashchange', function () { [0, 120, 350, 700, 1200, 2000, 3000, 4200].forEach(function (t) { setTimeout(handle, t); }); });
  setTimeout(() => {
    const nav = document.getElementById('mainnav');
    if (nav && !nav.querySelector('[data-nav="smart"]')) {
      const a = document.createElement('a');
      a.href = '#/smart'; a.dataset.nav = 'smart'; a.textContent = 'مراجعة ذكية';
      nav.insertBefore(a, nav.querySelector('[data-nav="pricing"]'));
    }
    handle();
  }, 500);
  if (window.mcRoute) { window.mcRoute('smart', handle); window.mcRoute('track-quiz', handle); }
})();
