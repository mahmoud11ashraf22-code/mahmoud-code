/* MAHMOUD CODE — phase 5: student insights + admin tools (pricing) */
(function () {
  const API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function user() { try { return JSON.parse(localStorage.getItem('mcode.user') || 'null'); } catch (e) { return null; } }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function el(h) { const d = document.createElement('div'); d.innerHTML = h.trim(); return d.firstElementChild; }
  function local() { try { return JSON.parse(localStorage.getItem('mcode.v1') || '{}'); } catch (e) { return {}; } }
  async function api(p, opts) {
    opts = opts || {};
    const r = await fetch(API + p, {
      method: opts.method || 'GET',
      headers: Object.assign({ 'content-type': 'application/json' }, token() ? { authorization: 'Bearer ' + token() } : {}),
      body: opts.body ? JSON.stringify(opts.body) : undefined
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || j.ok === false) throw new Error((j.error && j.error.message) || ('HTTP ' + r.status));
    return j;
  }

  /* ---------- student insights ---------- */
  async function renderInsights() {
    const app = document.getElementById('app');
    if (!app) return;
    app.innerHTML = `<section class="sec" style="padding-top:28px">
      <div class="sec-head"><div><h2>تحليلاتي</h2><p>إيه اللي بيحصل فعلًا في تعلمك — وقت، تقدم، وأضعف نقطة.</p></div>
        <a class="btn btn-ghost btn-sm" href="#/smart">المراجعة الذكية</a></div>
      <div id="insBody"><div class="card">بجمع بياناتك…</div></div></section>`;
    const box = app.querySelector('#insBody');
    const s = local();
    const online = !!token();
    let me = null, prog = null, qz = null, ses = null, errs = null;
    if (online) {
      const jobs = [
        api('/me').catch(() => null), api('/me/progress').catch(() => null),
        api('/me/quiz').catch(() => null), api('/me/sessions?limit=30').catch(() => null),
        api('/me/errors?open=1&limit=20').catch(() => null)
      ];
      [me, prog, qz, ses, errs] = await Promise.all(jobs);
    }
    const done = s.done || {};
    const study = (me && me.study) || { today_minutes: 0, week_minutes: 0, total_minutes: 0 };
    const days = (ses && ses.days) || [];
    const maxMin = Math.max.apply(null, days.map((d) => d.minutes || 0).concat([1]));
    const lessonsDone = (me && me.stats && me.stats.lessons_completed) || Object.keys(done).length;
    const tracks = (window.CURRICULUM || []).filter((t) => t.id !== 'challenges' && t.id !== 'debuglab');
    const rows = tracks.map((t) => {
      const ls = t.lessons || [];
      const d = ls.filter((l) => done[l.id]).length;
      return { id: t.id, title: t.title, ico: t.ico || '✦', d: d, n: ls.length, pct: ls.length ? Math.round((d / ls.length) * 100) : 0 };
    }).filter((r) => r.n).sort((a, b) => b.pct - a.pct);
    const quizRes = (qz && qz.results) || [];
    const avgQuiz = quizRes.length ? Math.round(quizRes.reduce((a, r) => a + (r.best_score / (r.total || 5)) * 100, 0) / quizRes.length) : null;
    const mistakes = (errs && errs.mistakes) || [];

    box.innerHTML = `
      <div class="grid g4" style="margin-bottom:14px">
        <div class="card" style="text-align:center"><div style="font-size:20px">⏱</div><h3 style="margin:6px 0 0">${study.today_minutes || 0}د</h3><p style="margin:0;color:var(--muted);font-size:12.5px">مذاكرة النهاردة</p></div>
        <div class="card" style="text-align:center"><div style="font-size:20px">📅</div><h3 style="margin:6px 0 0">${study.week_minutes || 0}د</h3><p style="margin:0;color:var(--muted);font-size:12.5px">الأسبوع ده</p></div>
        <div class="card" style="text-align:center"><div style="font-size:20px">📚</div><h3 style="margin:6px 0 0">${lessonsDone}</h3><p style="margin:0;color:var(--muted);font-size:12.5px">درس مكتمل</p></div>
        <div class="card" style="text-align:center"><div style="font-size:20px">📝</div><h3 style="margin:6px 0 0">${avgQuiz == null ? '—' : avgQuiz + '%'}</h3><p style="margin:0;color:var(--muted);font-size:12.5px">متوسط اختباراتك</p></div>
      </div>

      <div class="card" style="margin-bottom:14px">
        <div class="crumb">وقت المذاكرة — آخر الأيام</div>
        ${days.length ? '<div style="display:flex;gap:6px;align-items:flex-end;height:120px;margin-top:12px">' + days.map((d) => {
          const h = Math.round(((d.minutes || 0) / maxMin) * 100);
          return '<div style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:4px" title="' + esc(d.day) + ' · ' + (d.minutes || 0) + ' دقيقة"><span style="font-size:10px;color:var(--muted)">' + (d.minutes || 0) + '</span><div style="width:100%;height:' + Math.max(3, h) + 'px;border-radius:5px;background:linear-gradient(180deg,#a78bfa,#5b3fd6)"></div></div>';
        }).join('') + '</div>' : '<p style="color:var(--muted);margin:8px 0 0">' + (online ? 'مفيش جلسات مذاكرة مسجلة — سجّل جلسة من صفحة التركيز.' : 'سجّل دخول عشان نشوف وقت مذاكرتك الحقيقي.') + '</p>'}
      </div>

      <div class="grid g2">
        <div class="card"><div class="crumb">تقدمك في المسارات</div>
          <div style="margin-top:10px">${rows.map((r) => `<div style="display:flex;align-items:center;gap:8px;padding:6px 0;border-top:1px solid var(--line)">
            <span style="width:20px">${r.ico}</span><a href="#/track/${r.id}" style="flex:1;font-size:13px;color:inherit;text-decoration:none">${esc(r.title)}</a>
            <div class="bar" style="width:90px;margin:0"><i style="width:${r.pct}%"></i></div><span style="font-size:11.5px;color:var(--muted);width:34px;text-align:left">${r.pct}%</span></div>`).join('')}</div>
        </div>
        <div class="card"><div class="crumb">أكتر أخطاء بتتكرر</div>
          ${mistakes.length ? '<div style="margin-top:10px">' + mistakes.slice(0, 6).map((m) => `<div style="padding:7px 0;border-top:1px solid var(--line);font-size:13px">
            <a href="#/lesson/${esc(m.lesson_id)}" style="color:inherit">${esc((m.error || '').slice(0, 80))}</a>
            <span style="color:var(--muted);font-size:11.5px"> · ${esc(m.lesson_id)}${m.repeats > 1 ? ' · تكررت ' + m.repeats : ''}</span></div>`).join('') + '</div>'
            : '<p style="color:var(--muted);margin:8px 0 0">' + (online ? 'مفيش أخطاء مفتوحة — تمام.' : 'سجّل دخول عشان نشوف أخطاءك المتكررة.') + '</p>'}
        </div>
      </div>`;
  }

  /* ---------- admin tools: pricing ---------- */
  async function renderAdminTools() {
    const app = document.getElementById('app');
    if (!app) return;
    const u = user();
    if (!u || (u.role !== 'admin' && u.role !== 'teacher')) {
      app.innerHTML = '<section class="sec" style="padding-top:36px"><div class="card" style="max-width:520px;margin:0 auto;text-align:center"><h3>الصفحة دي للإدارة بس</h3><p style="color:var(--muted)">سجّل بحساب أدمن أو مدرّس.</p><a class="btn btn-primary" href="#/account">الحساب</a></div></section>';
      return;
    }
    app.innerHTML = `<section class="sec" style="padding-top:28px">
      <div class="sec-head"><div><h2>أدوات الإدارة</h2><p>الأسعار، طلبات الدفع، ومحتوى الدروس.</p></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn btn-ghost btn-sm" href="#/admin">لوحة الإدارة</a><a class="btn btn-ghost btn-sm" href="#/admin-pay">طلبات الدفع</a></div></div>
      <div class="card"><div class="crumb">أسعار المسارات</div>
        <div id="prList" style="margin-top:10px">بجيب…</div></div>
      <div class="card" style="margin-top:14px"><div class="crumb">حالة محتوى الدروس على السيرفر</div>
        <div id="ctStatus" style="margin-top:8px;color:var(--muted)">بجيب…</div></div>
    </section>`;
    const list = app.querySelector('#prList');
    try {
      const pr = await api('/pricing');
      const byId = {};
      (pr.tracks || []).forEach((t) => { byId[t.id] = t; });
      const rows = (window.PRICING || []).map((p) => Object.assign({}, p, byId[p.id] || {}));
      list.innerHTML = rows.map((p) => `<div style="display:flex;gap:8px;align-items:center;padding:7px 0;border-top:1px solid var(--line)">
        <span style="flex:1;font-size:13.5px">${esc(p.title)}</span>
        <input data-price="${esc(p.id)}" value="${p.price}" type="number" min="0" max="100000" style="width:90px;background:#0a0a14;border:1px solid var(--line);border-radius:8px;padding:6px;color:#eee">
        <button class="btn btn-ghost btn-sm" data-save="${esc(p.id)}">حفظ</button></div>`).join('') +
        `<div style="display:flex;gap:8px;align-items:center;padding:10px 0;border-top:1px solid var(--line)">
          <span style="flex:1;font-size:13.5px">سعر الباقة الشاملة</span>
          <input id="bundlePrice" value="${pr.bundle || 250}" type="number" style="width:90px;background:#0a0a14;border:1px solid var(--line);border-radius:8px;padding:6px;color:#eee">
          <button class="btn btn-ghost btn-sm" id="saveBundle">حفظ</button></div>
        <div id="prOut" style="margin-top:10px;font-size:13px"></div>`;
      list.querySelectorAll('[data-save]').forEach((b) => {
        b.onclick = async () => {
          const id = b.dataset.save;
          const v = Number(list.querySelector('[data-price="' + id + '"]').value);
          const out = list.querySelector('#prOut');
          try { await api('/admin/pricing', { method: 'PUT', body: { track_id: id, price: v } }); out.innerHTML = '<span style="color:#4ade80">اتحفظ: ' + esc(id) + ' = ' + v + ' جنيه</span>'; }
          catch (e) { out.innerHTML = '<span style="color:#f87171">' + esc(e.message) + '</span>'; }
        };
      });
      list.querySelector('#saveBundle').onclick = async () => {
        const out = list.querySelector('#prOut');
        const v = Number(list.querySelector('#bundlePrice').value);
        try { await api('/admin/pricing/bundle', { method: 'PUT', body: { price: v } }); out.innerHTML = '<span style="color:#4ade80">سعر الباقة بقى ' + v + ' جنيه</span>'; }
        catch (e) { out.innerHTML = '<span style="color:#f87171">' + esc(e.message) + '</span>'; }
      };
    } catch (e) { list.innerHTML = '<p style="color:#f87171;margin:0">' + esc(e.message) + '</p>'; }
    const ct = app.querySelector('#ctStatus');
    try {
      const j = await api('/admin/lessons/content-status');
      ct.textContent = JSON.stringify(j).slice(0, 400);
    } catch (e) { ct.textContent = 'مش متاح: ' + e.message; }
  }

  function handle() {
    const h = (location.hash || '#/').slice(2);
    const p = h.split('?')[0].split('/')[0];
    if (p === 'insights') return renderInsights();
    if (p === 'admin-tools') return renderAdminTools();
  }
  window.addEventListener('hashchange', function () { [0, 120, 350, 700, 1200, 2000, 3000, 4200].forEach(function (t) { setTimeout(handle, t); }); });
  setTimeout(() => {
    const nav = document.getElementById('mainnav');
    if (nav && !nav.querySelector('[data-nav="insights"]')) {
      const a = document.createElement('a');
      a.href = '#/insights'; a.dataset.nav = 'insights'; a.textContent = 'تحليلاتي';
      nav.insertBefore(a, nav.querySelector('[data-nav="pricing"]'));
    }
    handle();
  }, 540);
  if (window.mcRoute) { window.mcRoute('insights', handle); window.mcRoute('admin-tools', handle); }
})();
