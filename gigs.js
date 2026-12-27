/* MAHMOUD CODE — «أول شغانة»: tasks, applications, submissions, reviews */
(function () {
  const API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function user() { try { return JSON.parse(localStorage.getItem('mcode.user') || 'null'); } catch (e) { return null; } }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function el(h) { const d = document.createElement('div'); d.innerHTML = h.trim(); return d.firstElementChild; }
  const ERR = {
    already_applied: 'إنت قدّمت على الشغلانة دي قبل كده — تابعها في «طلباتي».',
    task_closed: 'الشغلانة دي اتقفلت ومبقتش بتستقبل تقديمات.',
    deadline_passed: 'الميعاد خلص، مفيش تقديم جديد.',
    slots_full: 'الأماكن اتملت.',
    application_not_accepted: 'التسليم بيتفتح بعد ما طلبك يتقبل.',
    pending_submission: 'فيه تسليم مستني المراجعة — استنى القرار الأول.',
    already_reviewed: 'التسليم ده اتراجع قبل كده.',
    not_pending: 'اتخذ قرار في الطلب ده قبل كده.',
    staff_cannot_apply: 'حساب المدرّس/الأدمن مش بيقدّم على الشغانات.',
    too_many_versions: 'وصلت لأقصى عدد نسخ للتسليم.',
    cannot_withdraw: 'مش ممكن تسحب الطلب في حالته الحالية.',
    forbidden: 'مش مسموح لك بالإجراء ده.',
    rate_limited: 'حاولت كتير في وقت قصير — استنى شوية.',
    authentication_required: 'لازم تسجل دخول الأول.',
    invalid_pitch: 'العرْض لازم يكون من 30 لـ2000 حرف.',
    invalid_content: 'نص التسليم لازم يكون 30 حرف على الأقل.',
    invalid_rating: 'اختار تقييم من 1 لـ5 نجوم.',
    invalid_comment: 'التعليق لازم يكون 10 حروف على الأقل.',
    task_not_found: 'الشغلانة مش موجودة.',
    submission_not_found: 'التسليم مش موجود.'
  };
  async function api(path, opts) {
    opts = opts || {};
    const r = await fetch(API + path, {
      method: opts.method || 'GET',
      headers: Object.assign({ 'content-type': 'application/json' }, token() ? { authorization: 'Bearer ' + token() } : {}),
      body: opts.body ? JSON.stringify(opts.body) : undefined
    });
    let j = null;
    try { j = await r.json(); } catch (e) { j = null; }
    if (!r.ok || (j && j.ok === false)) {
      const code = (j && j.error && j.error.code) || (r.status === 401 ? 'authentication_required' : 'http_' + r.status);
      const err = new Error(ERR[code] || (j && j.error && j.error.message) || ('خطأ ' + r.status));
      err.code = code;
      throw err;
    }
    return j;
  }
  const DIFF = { easy: 'سهل', medium: 'متوسط', hard: 'متقدم' };
  const ST = { pending: 'مستني الرد', accepted: 'مقبول', rejected: 'مرفوض', completed: 'خلص', withdrawn: 'مسحوب' };
  const SUB = { submitted: 'مستني المراجعة', approved: 'مقبول', changes_requested: 'محتاج تعديل', rejected: 'مرفوض', in_review: 'بيتراجع' };
  function app() { return document.getElementById('app'); }
  function needStaff() {
    if (!need()) return false;
    if (!window.mcStaff || !window.mcStaff()) {
      app().innerHTML = '<section class="sec" style="padding-top:36px"><div class="card" style="max-width:520px;margin:0 auto;text-align:center"><h3>الصفحة دي للإدارة بس</h3><p style="color:var(--muted)">لوحة المراجع متاحة للأدمن والمدرّسين.</p><a class="btn btn-primary" href="#/gigs">الشغلانات العامة</a></div></section>';
      return false;
    }
    return true;
  }

  function need() {
    if (!token()) { app().innerHTML = '<section class="sec" style="padding-top:36px"><div class="card" style="max-width:520px;margin:0 auto;text-align:center"><h3>لازم تسجل دخول</h3><p style="color:var(--muted)">الشغلانات محتاجة حساب على المنصة.</p><a class="btn btn-primary" href="#/account">تسجيل الدخول</a></div></section>'; return false; }
    return true;
  }

  /* ---------- 1. list ---------- */
  async function renderList(arg) {
    const q = (arg && arg.indexOf('q=') === 0) ? decodeURIComponent(arg.slice(2)) : '';
    app().innerHTML = `<section class="sec" style="padding-top:28px">
      <div class="sec-head"><div><h2>أول شغانة</h2><p>شغل حقيقي صغير تقدّم عليه، تسلّمه، تاخد عليه تقييم وشهادة خبرة.</p></div>
        <a class="btn btn-ghost btn-sm" href="#/my-applications">طلباتي</a></div>
      <div class="card" style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
        <input id="gq" placeholder="دوّر على شغلانة…" value="${esc(q)}" style="flex:1;min-width:180px;background:#0a0a14;border:1px solid var(--line);border-radius:10px;padding:10px 12px;color:#eee">
        <select id="gd" style="background:#0a0a14;border:1px solid var(--line);border-radius:10px;padding:10px;color:#eee">
          <option value="">كل المستويات</option><option value="easy">سهل</option><option value="medium">متوسط</option><option value="hard">متقدم</option></select>
        <button class="btn btn-primary btn-sm" id="gsearch">بحث</button>
      </div>
      <div id="glist" class="grid g2" style="margin-top:16px"><div class="card">بنجيب الشغلانات…</div></div></section>`;
    app().querySelector('#gsearch').onclick = () => {
      const v = app().querySelector('#gq').value.trim();
      const d = app().querySelector('#gd').value;
      location.hash = '#/gigs' + (v || d ? '?q=' + encodeURIComponent(v) + (d ? '&d=' + d : '') : '');
      renderList('q=' + encodeURIComponent(v));
    };
    let path = '/tasks?limit=20';
    if (q) path += '&q=' + encodeURIComponent(q);
    const dm = (location.hash.match(/[?&]d=(\w+)/) || [])[1];
    if (dm) path += '&difficulty=' + dm;
    const box = app().querySelector('#glist');
    try {
      const j = await api(path);
      const tasks = j.tasks || [];
      if (!tasks.length) { box.innerHTML = '<div class="card"><p style="margin:0;color:var(--muted)">مفيش شغلانة متاحة دلوقتي — تابع تاني، بننشر شغل جديد كل أسبوع.</p></div>'; return; }
      box.innerHTML = '';
      tasks.forEach((t) => {
        const c = el(`<div class="card gig-card">
          <div class="crumb">${esc(DIFF[t.difficulty] || t.difficulty)}${t.track_id ? ' · ' + esc(t.track_id) : ''}</div>
          <h3>${esc(t.title)}</h3>
          <p style="color:var(--muted);font-size:13.5px">${esc(t.summary || '')}</p>
          <div style="display:flex;gap:14px;flex-wrap:wrap;font-size:12.5px;color:var(--muted);margin:8px 0">
            <span>⏱ ${t.duration_days || '—'} يوم</span>
            <span>🎯 ${t.slots} مكان</span>
            <span>⭐ ${t.rating_avg ? t.rating_avg + ' (' + t.reviews_count + ')' : 'لسه مفيش تقييم'}</span>
            <span>👥 ${t.applications_count} قدّموا</span>
          </div>
          <a class="btn btn-primary btn-sm" href="#/gig/${esc(t.slug || t.id)}">التفاصيل وقدّم</a>
        </div>`);
        box.appendChild(c);
      });
    } catch (e) { box.innerHTML = '<div class="card"><p style="margin:0;color:#f87171">' + esc(e.message) + '</p></div>'; }
  }

  /* ---------- 2. detail + apply ---------- */
  async function renderGig(id) {
    if (!id) return renderList();
    app().innerHTML = '<section class="sec" style="padding-top:28px"><div class="card">بنجيب التفاصيل…</div></section>';
    let t;
    try { t = (await api('/tasks/' + encodeURIComponent(id))).task; }
    catch (e) { app().innerHTML = '<section class="sec" style="padding-top:28px"><div class="card"><p style="color:#f87171">' + esc(e.message) + '</p><a class="btn btn-ghost btn-sm" href="#/gigs">رجوع للشغلانات</a></div></section>'; return; }
    const mine = t.my_application;
    const canApply = t.status === 'open' && !mine;
    app().innerHTML = `<section class="sec" style="padding-top:28px">
      <div class="sec-head"><div><div class="crumb">${esc(DIFF[t.difficulty] || '')}${t.track_id ? ' · ' + esc(t.track_id) : ''}</div><h2>${esc(t.title)}</h2>
        <p>${esc(t.summary || '')}</p></div><a class="btn btn-ghost btn-sm" href="#/gigs">كل الشغلانات</a></div>
      <div class="grid g2">
        <div class="card prose">${t.description || ''}
          <div style="display:flex;gap:14px;flex-wrap:wrap;font-size:13px;color:var(--muted);margin-top:14px">
            <span>⏱ ${t.duration_days || '—'} يوم</span><span>🎯 ${t.slots} مكان</span>
            <span>💰 ${t.budget_egp ? t.budget_egp + ' جنيه' : 'تطوعي'}</span>
            <span>⭐ ${t.rating_avg ? t.rating_avg + '/5' : 'لسه'}</span>
            <span>🏅 ${t.xp_reward || 0} XP</span>
          </div>
        </div>
        <div class="card" id="gApplyBox"></div>
      </div></section>`;
    const box = app().querySelector('#gApplyBox');
    if (mine) {
      box.innerHTML = `<div class="crumb">طلبك</div><h3>${esc(ST[mine.status] || mine.status)}</h3>
        <p style="color:var(--muted);font-size:13.5px">${mine.status === 'accepted' ? 'مبروك — سلّم شغلك من «طلباتي».' : mine.status === 'pending' ? 'طلبك مستني قرار صاحب الشغل.' : ''}</p>
        <a class="btn btn-primary btn-sm" href="#/my-applications">روح لطلباتي</a>`;
      return;
    }
    if (!canApply) {
      box.innerHTML = '<div class="crumb">التقديم</div><p style="color:var(--muted);margin:0">الشغلانة مقفولة ومش بتستقبل تقديمات.</p>';
      return;
    }
    box.innerHTML = `<div class="crumb">قدّم على الشغلانة</div>
      <label class="field"><span>عرْضك (30–2000 حرف)</span><textarea id="gpitch" rows="6" style="width:100%;background:#0a0a14;border:1px solid var(--line);border-radius:10px;padding:10px;color:#eee"></textarea></label>
      <label class="field"><span>لينك شغل قديم (اختياري)</span><input id="gport" dir="ltr" placeholder="https://…" style="width:100%;background:#0a0a14;border:1px solid var(--line);border-radius:10px;padding:10px;color:#eee"></label>
      <label class="field"><span>هتخلصها في كام يوم؟ (اختياري)</span><input id="gdays" type="number" min="1" max="365" style="width:100%;background:#0a0a14;border:1px solid var(--line);border-radius:10px;padding:10px;color:#eee"></label>
      <button class="btn btn-primary" id="gsend" style="width:100%;justify-content:center">ابعت الطلب</button>
      <div id="gout" style="margin-top:10px;font-size:13px"></div>`;
    box.querySelector('#gsend').onclick = async () => {
      const out = box.querySelector('#gout');
      if (!token()) { out.innerHTML = '<span style="color:#fbbf24">لازم تسجل دخول الأول.</span>'; return; }
      const body = { pitch: box.querySelector('#gpitch').value.trim() };
      const port = box.querySelector('#gport').value.trim();
      const days = Number(box.querySelector('#gdays').value);
      if (port) body.portfolio_url = port;
      if (days) body.estimated_days = days;
      out.textContent = 'بنبعت…';
      try {
        const j = await api('/tasks/' + encodeURIComponent(t.id) + '/applications', { method: 'POST', body: body });
        out.innerHTML = '<span style="color:#4ade80">' + esc(j.next || 'تم إرسال طلبك.') + '</span>';
        setTimeout(() => { location.hash = '#/my-applications'; }, 900);
      } catch (e) { out.innerHTML = '<span style="color:#f87171">' + esc(e.message) + '</span>'; }
    };
  }

  /* ---------- 3. my applications ---------- */
  async function renderMine() {
    if (!need()) return;
    app().innerHTML = '<section class="sec" style="padding-top:28px"><div class="sec-head"><div><h2>طلباتي</h2><p>كل الشغلانات اللي قدّمت عليها وحالتها.</p></div><a class="btn btn-ghost btn-sm" href="#/gigs">الشغلانات</a></div><div id="mineList"><div class="card">بنجيب…</div></div></section>';
    const box = app().querySelector('#mineList');
    try {
      const j = await api('/me/applications');
      const list = j.applications || [];
      if (!list.length) { box.innerHTML = '<div class="card"><p style="margin:0;color:var(--muted)">لسه مقدمتش على حاجة. بص على الشغلانات المتاحة.</p></div>'; return; }
      box.innerHTML = '';
      list.forEach((a) => {
        const c = el(`<div class="card" style="margin-bottom:12px">
          <div class="crumb">${esc(ST[a.status] || a.status)}</div>
          <h3>${esc((a.task && a.task.title) || 'شغلانة')}</h3>
          <p style="color:var(--muted);font-size:13px">${a.submissions_count ? 'تسليمات: ' + a.submissions_count : 'مفيش تسليمات لسه'}${a.latest_submission ? ' · آخر تسليم: ' + esc(SUB[a.latest_submission.status] || a.latest_submission.status) : ''}</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
            ${a.status === 'accepted' ? '<button class="btn btn-primary btn-sm" data-sub="' + esc(a.id) + '">سلّم شغلك</button>' : ''}
            ${a.status === 'pending' ? '<button class="btn btn-ghost btn-sm" data-wd="' + esc(a.id) + '">اسحب الطلب</button>' : ''}
            ${a.task ? '<a class="btn btn-ghost btn-sm" href="#/gig/' + esc(a.task.slug || a.task.id) + '">التفاصيل</a>' : ''}
          </div>
          <div class="gsub" id="sub-${esc(a.id)}" hidden></div>
        </div>`);
        box.appendChild(c);
        const wd = c.querySelector('[data-wd]');
        if (wd) wd.onclick = async () => {
          try { await api('/me/applications/' + encodeURIComponent(a.id), { method: 'DELETE' }); renderMine(); }
          catch (e) { alert(e.message); }
        };
        const sb = c.querySelector('[data-sub]');
        if (sb) sb.onclick = () => {
          const host = c.querySelector('.gsub');
          host.hidden = false;
          host.innerHTML = `<label class="field"><span>نص التسليم (30–20000 حرف)</span><textarea id="sc-${esc(a.id)}" rows="5" style="width:100%;background:#0a0a14;border:1px solid var(--line);border-radius:10px;padding:10px;color:#eee"></textarea></label>
            <label class="field"><span>روابط (سطر لكل لينك، اختياري)</span><textarea id="sl-${esc(a.id)}" rows="2" dir="ltr" style="width:100%;background:#0a0a14;border:1px solid var(--line);border-radius:10px;padding:10px;color:#eee"></textarea></label>
            <button class="btn btn-primary btn-sm" id="ss-${esc(a.id)}">ابعت التسليم</button><div id="so-${esc(a.id)}" style="margin-top:8px;font-size:13px"></div>`;
          host.querySelector('#ss-' + a.id).onclick = async () => {
            const out = host.querySelector('#so-' + a.id);
            const content = host.querySelector('#sc-' + a.id).value.trim();
            const links = host.querySelector('#sl-' + a.id).value.split('\n').map((x) => x.trim()).filter(Boolean).slice(0, 5);
            out.textContent = 'بنبعت…';
            try {
              const r = await api('/me/applications/' + encodeURIComponent(a.id) + '/submissions', { method: 'POST', body: { content: content, links: links } });
              out.innerHTML = '<span style="color:#4ade80">' + esc(r.next || 'التسليم وصل.') + '</span>';
              setTimeout(renderMine, 1200);
            } catch (e) { out.innerHTML = '<span style="color:#f87171">' + esc(e.message) + '</span>'; }
          };
        };
      });
    } catch (e) { box.innerHTML = '<div class="card"><p style="margin:0;color:#f87171">' + esc(e.message) + '</p></div>'; }
  }

  /* ---------- 4. my reviews ---------- */
  async function renderMyReviews() {
    if (!need()) return;
    app().innerHTML = '<section class="sec" style="padding-top:28px"><div class="sec-head"><div><h2>تقييماتي</h2><p>النجوم والتعليقات اللي جتلك من الشغل اللي سلّمته.</p></div><a class="btn btn-ghost btn-sm" href="#/my-applications">طلباتي</a></div><div id="rvList"><div class="card">بنجيب…</div></div></section>';
    const box = app().querySelector('#rvList');
    try {
      const j = await api('/me/reviews');
      const list = j.reviews || [];
      const head = `<div class="card" style="margin-bottom:12px"><div style="display:flex;gap:18px;flex-wrap:wrap;font-size:14px">
        <span>⭐ متوسط التقييم: <b>${j.rating_avg ? j.rating_avg + '/5' : '—'}</b></span>
        <span>📝 تقييمات: <b>${j.reviews_count || 0}</b></span>
        <span>✅ شغل خلص: <b>${(j.work && j.work.completed) || 0}</b></span>
        <span>📤 تسليمات: <b>${(j.work && j.work.submissions) || 0}</b></span></div></div>`;
      if (!list.length) { box.innerHTML = head + '<div class="card"><p style="margin:0;color:var(--muted)">لسه مفيش تقييمات — قدّم على شغلانة وسلّمها.</p></div>'; return; }
      box.innerHTML = head + list.map((r) => `<div class="card" style="margin-bottom:10px">
        <div class="crumb">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</div>
        <h3>${esc((r.task && r.task.title) || 'شغلانة')}</h3>
        <p style="color:var(--muted);font-size:13.5px">${esc(r.comment || '')}</p></div>`).join('');
    } catch (e) { box.innerHTML = '<div class="card"><p style="margin:0;color:#f87171">' + esc(e.message) + '</p></div>'; }
  }

  /* ---------- 5. staff panel ---------- */
  function denyStaff(what) {
    app().innerHTML = '<section class="sec" style="padding-top:28px"><div class="sec-head"><div><h2>' + (what || 'لوحة المراجع') + '</h2><p>الصفحة دي للمدرّسين والإدارة بس.</p></div>' +
      '<a class="btn btn-primary btn-sm" href="#/gigs">الشغلانات العامة</a></div>' +
      '<div class="card"><p style="margin:0;color:var(--muted)">حسابك حساب طالب، فمفيش صلاحية تدخل الصفحة دي. لو المفروض يكون عندك صلاحية، كلّم الإدارة.</p></div></section>';
  }

  async function renderStaff() {
    if (!needStaff()) { denyStaff('لوحة المراجع'); return; }
    app().innerHTML = '<section class="sec" style="padding-top:28px"><div class="sec-head"><div><h2>لوحة المراجع</h2><p>الشغلانات، الطلبات، والتسليمات.</p></div><a class="btn btn-ghost btn-sm" href="#/gigs">الشغلانات العامة</a></div><div id="stList"><div class="card">بنجيب…</div></div></section>';
    const box = app().querySelector('#stList');
    try {
      const j = await api('/admin/tasks?status=all&limit=30');
      const tasks = j.tasks || [];
      if (!tasks.length) { box.innerHTML = '<div class="card"><p style="margin:0;color:var(--muted)">مفيش شغلانات لسه.</p></div>'; return; }
      box.innerHTML = tasks.map((t) => `<div class="card" style="margin-bottom:10px">
        <div class="crumb">${esc(t.status)} · ${esc(DIFF[t.difficulty] || '')}</div>
        <h3>${esc(t.title)}</h3>
        <p style="color:var(--muted);font-size:13px">طلبات: ${t.applications_count || 0} · مقبولين: ${t.accepted_count || 0} · تسليمات: ${t.submissions_count || 0}</p>
        <a class="btn btn-primary btn-sm" href="#/staff/gig/${esc(t.id)}">راجع</a></div>`).join('');
    } catch (e) { box.innerHTML = '<div class="card"><p style="margin:0;color:#f87171">' + esc(e.message) + '</p></div>'; }
  }

  async function renderStaffGig(id) {
    if (!needStaff()) return;
    app().innerHTML = '<section class="sec" style="padding-top:28px"><div id="sgBox"><div class="card">بنجيب…</div></div></section>';
    const box = app().querySelector('#sgBox');
    try {
      const [t, apps, subs] = await Promise.all([
        api('/tasks/' + encodeURIComponent(id)),
        api('/tasks/' + encodeURIComponent(id) + '/applications'),
        api('/tasks/' + encodeURIComponent(id) + '/submissions')
      ]);
      const task = t.task;
      const aList = apps.applications || [];
      const sList = subs.submissions || [];
      box.innerHTML = `<div class="sec-head"><div><h2>${esc(task.title)}</h2><p>${esc(task.status)} · ${aList.length} طلب · ${sList.length} تسليم</p></div><a class="btn btn-ghost btn-sm" href="#/staff/gigs">رجوع</a></div>
        <div class="card"><div class="crumb">الطلبات</div>${aList.length ? '' : '<p style="color:var(--muted);margin:0">مفيش طلبات.</p>'}
        <div id="sgApps"></div></div>
        <div class="card" style="margin-top:14px"><div class="crumb">التسليمات</div>${sList.length ? '' : '<p style="color:var(--muted);margin:0">مفيش تسليمات.</p>'}
        <div id="sgSubs"></div></div>`;
      const aHost = box.querySelector('#sgApps');
      aList.forEach((a) => {
        const c = el(`<div class="pay-row"><div><b>${esc((a.student && a.student.name) || 'طالب')}</b>
          <div style="color:var(--muted);font-size:12.5px">${esc(a.pitch || '').slice(0, 120)} · ${esc(ST[a.status] || a.status)}</div></div>
          ${a.status === 'pending' ? '<div style="display:flex;gap:8px"><button class="btn btn-primary btn-sm" data-acc="' + esc(a.id) + '">قبول</button><button class="btn btn-ghost btn-sm" data-rej="' + esc(a.id) + '">رفض</button></div>' : ''}</div>`);
        aHost.appendChild(c);
        const acc = c.querySelector('[data-acc]'), rej = c.querySelector('[data-rej]');
        if (acc) acc.onclick = async () => { try { await api('/applications/' + encodeURIComponent(a.id) + '/decision', { method: 'POST', body: { status: 'accepted' } }); renderStaffGig(id); } catch (e) { alert(e.message); } };
        if (rej) rej.onclick = async () => { try { await api('/applications/' + encodeURIComponent(a.id) + '/decision', { method: 'POST', body: { status: 'rejected', reason: 'الأول سبقك' } }); renderStaffGig(id); } catch (e) { alert(e.message); } };
      });
      const sHost = box.querySelector('#sgSubs');
      sList.forEach((s) => {
        const c = el(`<div class="pay-row" style="flex-direction:column;align-items:stretch;gap:8px">
          <div><b>${esc((s.student && s.student.name) || 'طالب')}</b> · نسخة ${s.version} · ${esc(SUB[s.status] || s.status)}</div>
          <div style="color:var(--muted);font-size:13px">${esc(s.content || '').slice(0, 300)}</div>
          ${(s.status === 'submitted' || s.status === 'in_review') ? `<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
            <select data-r="${esc(s.id)}" style="background:#0a0a14;border:1px solid var(--line);border-radius:8px;padding:6px;color:#eee">
              <option value="5">5 نجوم</option><option value="4">4 نجوم</option><option value="3">3 نجوم</option><option value="2">2 نجوم</option><option value="1">نجمة</option></select>
            <input data-c="${esc(s.id)}" placeholder="تعليق (10 حروف على الأقل)" style="flex:1;min-width:160px;background:#0a0a14;border:1px solid var(--line);border-radius:8px;padding:8px;color:#eee">
            <button class="btn btn-primary btn-sm" data-ap="${esc(s.id)}">موافقة</button>
            <button class="btn btn-ghost btn-sm" data-ch="${esc(s.id)}">تعديل</button>
            <button class="btn btn-ghost btn-sm" data-rj="${esc(s.id)}">رفض</button></div>` : ''}
        </div>`);
        sHost.appendChild(c);
        const review = async (sid, decision) => {
          const rating = Number(c.querySelector('[data-r="' + sid + '"]').value);
          const comment = c.querySelector('[data-c="' + sid + '"]').value.trim();
          try {
            await api('/submissions/' + encodeURIComponent(sid) + '/reviews', { method: 'POST', body: { rating: rating, comment: comment, decision: decision } });
            renderStaffGig(id);
          } catch (e) { alert(e.message); }
        };
        const ap = c.querySelector('[data-ap]'), ch = c.querySelector('[data-ch]'), rj = c.querySelector('[data-rj]');
        if (ap) ap.onclick = () => review(s.id, 'approve');
        if (ch) ch.onclick = () => review(s.id, 'changes');
        if (rj) rj.onclick = () => review(s.id, 'reject');
      });
    } catch (e) { box.innerHTML = '<div class="card"><p style="margin:0;color:#f87171">' + esc(e.message) + '</p></div>'; }
  }

  function handle() {
    const raw = (location.hash || '#/').slice(2);
    const page = raw.split('?')[0];
    const parts = page.split('/');
    if (parts[0] === 'gigs') return renderList(raw.indexOf('?') !== -1 ? raw.split('?')[1] : '');
    if (parts[0] === 'gig' && parts[1]) return renderGig(decodeURIComponent(parts[1]));
    if (parts[0] === 'my-applications') return renderMine();
    if (parts[0] === 'my-reviews') return renderMyReviews();
    if (parts[0] === 'staff' && parts[1] === 'gigs') return renderStaff();
    if (parts[0] === 'staff' && parts[1] === 'gig' && parts[2]) return renderStaffGig(decodeURIComponent(parts[2]));
  }
  window.addEventListener('hashchange', function () { [0, 120, 350, 700, 1200, 2000, 3000, 4200].forEach(function (t) { setTimeout(handle, t); }); });
  setTimeout(() => {
    const nav = document.getElementById('mainnav');
    if (nav && !nav.querySelector('[data-nav="gigs"]')) {
      const a = document.createElement('a');
      a.href = '#/gigs'; a.dataset.nav = 'gigs'; a.textContent = 'أول شغانة';
      nav.insertBefore(a, nav.querySelector('[data-nav="pricing"]'));
    }
    handle();
  }, 480);
  if (window.mcRoute) { window.mcRoute('gigs', handle); window.mcRoute('gig', handle); window.mcRoute('my-applications', handle); window.mcRoute('my-reviews', handle); window.mcRoute('staff', handle); }
})();
