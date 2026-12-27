/* MAHMOUD CODE — module 14: admin content (lessons / exams / audit / flags) */
(function () {
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  var tab = 'lessons';

  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function app() { return document.getElementById('app'); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function isAdmin() { return (window.mcRole && window.mcRole()) === 'admin'; }

  async function api(path, opts) {
    opts = opts || {};
    var r = await fetch(API + path, {
      method: opts.method || 'GET',
      headers: Object.assign({ 'content-type': 'application/json' }, token() ? { authorization: 'Bearer ' + token() } : {}),
      body: opts.body ? JSON.stringify(opts.body) : undefined
    });
    var j = {};
    try { j = await r.json(); } catch (e) { j = {}; }
    if (!r.ok || j.ok === false) {
      var m = (j && j.error && j.error.message) || ('HTTP ' + r.status);
      var err = new Error(m);
      err.status = r.status;
      throw err;
    }
    return j;
  }

  function shell(inner) {
    var tabs = [['lessons', 'الدروس'], ['exams', 'الاختبارات'], ['audit', 'سجل العمليات'], ['flags', 'المفاتيح']];
    app().innerHTML = '<section class="sec" style="padding-top:10px">' +
      '<div class="sec-head"><div><h2>إدارة المحتوى</h2><p>الدروس، الاختبارات، سجل التعديلات، ومفاتيح المميزات.</p></div>' +
      '<a class="btn btn-ghost btn-sm" href="#/admin">لوحة الإدارة</a></div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px">' +
      tabs.map(function (t) {
        return '<button class="btn btn-sm ' + (tab === t[0] ? 'btn-primary' : 'btn-ghost') + '" data-tab="' + t[0] + '">' + t[1] + '</button>';
      }).join('') + '</div><div id="acBox">' + inner + '</div></section>';
    app().querySelectorAll('[data-tab]').forEach(function (b) {
      b.onclick = function () { tab = b.dataset.tab; render(); };
    });
    return app().querySelector('#acBox');
  }

  function errBox(box, e) {
    box.innerHTML = '<div class="card" style="color:#f87171">' + esc(e.message || 'حصل خطأ') + '</div>';
  }

  /* ---------------- lessons ---------------- */
  async function renderLessons() {
    var box = shell('<div class="card">بجيب الدروس…</div>');
    var j;
    try { j = await api('/admin/lessons?limit=100'); } catch (e) { return errBox(box, e); }
    var rows = j.lessons || [];
    if (!rows.length) { box.innerHTML = '<div class="card"><p style="margin:0;color:var(--muted)">مفيش دروس على السيرفر لسه.</p></div>'; return; }
    box.innerHTML = '<div class="card" style="padding:0;overflow:hidden">' +
      '<div style="display:flex;gap:8px;align-items:center;padding:10px 12px;border-bottom:1px solid var(--line)">' +
      '<input id="acQ" placeholder="دور باسم الدرس أو المسار" style="flex:1;background:#0a0a14;border:1px solid var(--line);border-radius:9px;padding:8px;color:#eee">' +
      '<span class="crumb">' + rows.length + ' درس</span></div>' +
      '<div id="acList">' + rows.map(rowLesson).join('') + '</div></div>';
    var q = box.querySelector('#acQ');
    q.oninput = function () {
      var v = q.value.trim();
      var list = rows.filter(function (l) { return !v || (l.title + ' ' + (l.track_id || '')).indexOf(v) >= 0; });
      box.querySelector('#acList').innerHTML = list.map(rowLesson).join('');
      bindRows(box, rows);
    };
    bindRows(box, rows);
  }

  function rowLesson(l) {
    return '<div style="display:flex;gap:10px;align-items:center;padding:10px 12px;border-top:1px solid var(--line)">' +
      '<div style="flex:1;min-width:0"><div style="font-size:13.5px">' + esc(l.title) + '</div>' +
      '<div class="crumb">' + esc(l.track_id || '') + ' · ترتيب ' + (l.order || 0) + ' · ' + (l.minutes || 0) + ' دقيقة · ' + (l.xp || 0) + ' XP' +
      (l.has_video ? ' · 🎬' : '') + (l.is_published ? '' : ' · <b style="color:#fbbf24">مسودة</b>') + (l.is_free ? ' · مجاني' : ' · مدفوع') + '</div></div>' +
      '<button class="btn btn-ghost btn-sm" data-edit="' + esc(l.id) + '">تعديل</button></div>';
  }

  function bindRows(box, rows) {
    box.querySelectorAll('[data-edit]').forEach(function (b) {
      b.onclick = function () { editLesson(b.dataset.edit); };
    });
  }

  async function editLesson(id) {
    var box = shell('<div class="card">بجيب الدرس…</div>');
    var j;
    try { j = await api('/admin/lessons/' + encodeURIComponent(id)); } catch (e) { return errBox(box, e); }
    var L = j.lesson || {};
    box.innerHTML = '<div class="card">' +
      '<div style="display:flex;gap:8px;align-items:center;margin-bottom:12px"><button class="btn btn-ghost btn-sm" id="acBack">رجوع</button>' +
      '<div class="crumb">' + esc(L.track_id || '') + ' · ' + esc(L.id) + '</div></div>' +
      '<label class="field"><span>العنوان</span><input id="fTitle" value="' + esc(L.title) + '"></label>' +
      '<div class="grid g3" style="gap:10px">' +
      '<label class="field"><span>الدقائق</span><input id="fMin" type="number" value="' + (L.minutes || 0) + '"></label>' +
      '<label class="field"><span>XP</span><input id="fXp" type="number" value="' + (L.xp || 0) + '"></label>' +
      '<label class="field"><span>الترتيب</span><input id="fOrder" type="number" value="' + (L.order || 0) + '"></label></div>' +
      '<label class="field"><span>رابط الفيديو</span><input id="fVid" value="' + esc(L.video_url || '') + '" dir="ltr" placeholder="https://…"></label>' +
      '<label class="field"><span>الشرح (Markdown/HTML)</span><textarea id="fBody" rows="10" style="width:100%;background:#0a0a14;border:1px solid var(--line);border-radius:10px;padding:10px;color:#eee;font-family:var(--mono);font-size:12.5px">' + esc(L.content || '') + '</textarea></label>' +
      '<div style="display:flex;gap:14px;flex-wrap:wrap;margin:6px 0 14px">' +
      '<label style="display:flex;gap:6px;align-items:center;font-size:13px"><input id="fFree" type="checkbox" ' + (L.is_free ? 'checked' : '') + '> مجاني</label>' +
      '<label style="display:flex;gap:6px;align-items:center;font-size:13px"><input id="fPub" type="checkbox" ' + (L.is_published ? 'checked' : '') + '> منشور</label></div>' +
      '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><button class="btn btn-primary btn-sm" id="fSave">حفظ التعديل</button>' +
      '<button class="btn btn-ghost btn-sm" id="fDel" style="color:#f87171">أرشفة الدرس</button><span id="fMsg" style="font-size:13px"></span></div></div>';
    box.querySelector('#acBack').onclick = function () { tab = 'lessons'; render(); };
    box.querySelector('#fSave').onclick = async function () {
      var msg = box.querySelector('#fMsg'), b = this;
      b.disabled = true; msg.style.color = 'var(--muted)'; msg.textContent = 'بحفظ…';
      try {
        await api('/admin/lessons/' + encodeURIComponent(id), {
          method: 'PATCH', body: {
            title: box.querySelector('#fTitle').value.trim(),
            minutes: Number(box.querySelector('#fMin').value) || 0,
            xp: Number(box.querySelector('#fXp').value) || 0,
            order: Number(box.querySelector('#fOrder').value) || 0,
            video_url: box.querySelector('#fVid').value.trim() || null,
            content: box.querySelector('#fBody').value,
            is_free: box.querySelector('#fFree').checked,
            is_published: box.querySelector('#fPub').checked
          }
        });
        msg.style.color = '#4ade80'; msg.textContent = 'اتحفظ ✓ — التغيير ظاهر للطالب دلوقتي.';
      } catch (e) { msg.style.color = '#f87171'; msg.textContent = e.message; }
      b.disabled = false;
    };
    box.querySelector('#fDel').onclick = async function () {
      if (!confirm('أرشفة الدرس ده؟ هيختفي من المسار.')) return;
      var msg = box.querySelector('#fMsg');
      try { await api('/admin/lessons/' + encodeURIComponent(id), { method: 'DELETE' }); msg.style.color = '#4ade80'; msg.textContent = 'اتأرشف ✓'; }
      catch (e) { msg.style.color = '#f87171'; msg.textContent = e.message; }
    };
  }

  /* ---------------- exams ---------------- */
  async function renderExams() {
    var box = shell('<div class="card">بجيب الاختبارات…</div>');
    var j;
    try { j = await api('/admin/exams'); } catch (e) { return errBox(box, e); }
    var rows = j.exams || [];
    if (!rows.length) { box.innerHTML = '<div class="card"><p style="margin:0;color:var(--muted)">مفيش اختبارات على السيرفر.</p></div>'; return; }
    box.innerHTML = '<div class="card" style="padding:0">' + rows.map(function (x) {
      return '<div style="display:flex;gap:10px;align-items:center;padding:10px 12px;border-top:1px solid var(--line)">' +
        '<div style="flex:1;min-width:0"><div style="font-size:13.5px">' + esc(x.title) + '</div>' +
        '<div class="crumb">' + esc(x.track_id || '') + ' · ' + (x.questions_count || 0) + ' سؤال · ' + (x.minutes || 0) + ' دقيقة' + (x.active ? '' : ' · متوقف') + '</div></div>' +
        '<button class="btn btn-ghost btn-sm" data-ex="' + esc(x.id) + '">عرض</button></div>';
    }).join('') + '</div>';
    box.querySelectorAll('[data-ex]').forEach(function (b) {
      b.onclick = function () { viewExam(b.dataset.ex); };
    });
  }

  async function viewExam(id) {
    var box = shell('<div class="card">بجيب الاختبار…</div>');
    var j;
    try { j = await api('/admin/exams/' + encodeURIComponent(id)); } catch (e) { return errBox(box, e); }
    var x = j.exam || {};
    var qs = x.questions || [];
    box.innerHTML = '<div class="card"><div style="display:flex;gap:8px;align-items:center;margin-bottom:10px">' +
      '<button class="btn btn-ghost btn-sm" id="acBack">رجوع</button><div class="crumb">' + esc(x.slug || '') + '</div></div>' +
      '<h3 style="margin:0 0 6px">' + esc(x.title) + '</h3>' +
      '<p class="crumb">' + (qs.length) + ' سؤال · ' + (x.minutes || 0) + ' دقيقة</p>' +
      (qs.length ? qs.map(function (q, i) {
        return '<div style="padding:9px 0;border-top:1px solid var(--line)"><div style="font-size:13.5px">' + (i + 1) + '. ' + esc(q.text) + '</div>' +
          (q.options || []).map(function (o, k) {
            return '<div class="crumb" style="' + (k === q.correct_index ? 'color:#4ade80' : '') + '">' + (k === q.correct_index ? '✓ ' : '· ') + esc(o) + '</div>';
          }).join('') + '</div>';
      }).join('') : '<p style="color:var(--muted)">الاختبار ده من غير أسئلة لسه.</p>') + '</div>';
    box.querySelector('#acBack').onclick = function () { tab = 'exams'; render(); };
  }

  /* ---------------- audit ---------------- */
  async function renderAudit() {
    var box = shell('<div class="card">بجيب السجل…</div>');
    var j;
    try { j = await api('/admin/audit?limit=60'); } catch (e) { return errBox(box, e); }
    var rows = j.rows || [];
    if (!rows.length) { box.innerHTML = '<div class="card"><p style="margin:0;color:var(--muted)">مفيش عمليات مسجّلة لسه.</p></div>'; return; }
    box.innerHTML = '<div class="card" style="padding:0">' + rows.map(function (r) {
      var when = r.created_at ? String(r.created_at).slice(0, 16).replace('T', ' ') : '';
      return '<div style="display:flex;gap:10px;padding:9px 12px;border-top:1px solid var(--line)">' +
        '<div style="flex:1;min-width:0"><div style="font-size:13px"><b>' + esc(r.actor_name || r.actor_id || '—') + '</b> · ' + esc(r.action || '') + ' · ' + esc(r.entity || '') + (r.entity_id ? ' #' + esc(String(r.entity_id).slice(0, 12)) : '') + '</div>' +
        '<div class="crumb">' + esc(when) + '</div></div></div>';
    }).join('') + '</div>';
  }

  /* ---------------- flags ---------------- */
  async function renderFlags() {
    var box = shell('<div class="card">بجيب المفاتيح…</div>');
    var j;
    try { j = await api('/admin/flags'); } catch (e) { return errBox(box, e); }
    var rows = j.flags || [];
    if (!rows.length) { box.innerHTML = '<div class="card"><p style="margin:0;color:var(--muted)">مفيش مفاتيح معرّفة.</p></div>'; return; }
    box.innerHTML = '<div class="card" style="padding:0">' + rows.map(function (f) {
      return '<div style="display:flex;gap:10px;align-items:center;padding:10px 12px;border-top:1px solid var(--line)">' +
        '<div style="flex:1;min-width:0"><div style="font-size:13.5px;font-family:var(--mono)">' + esc(f.key) + '</div>' +
        '<div class="crumb">' + esc(f.description || '') + '</div></div>' +
        '<button class="btn btn-sm ' + (f.enabled ? 'btn-primary' : 'btn-ghost') + '" data-flag="' + esc(f.key) + '" data-on="' + (f.enabled ? '1' : '0') + '">' + (f.enabled ? 'مفتوح' : 'مقفول') + '</button></div>';
    }).join('') + '</div>';
    box.querySelectorAll('[data-flag]').forEach(function (b) {
      b.onclick = async function () {
        var key = b.dataset.flag, on = b.dataset.on === '1';
        b.disabled = true;
        try {
          await api('/admin/flags/' + encodeURIComponent(key), { method: 'PATCH', body: { enabled: !on } });
          b.dataset.on = on ? '0' : '1';
          b.textContent = on ? 'مقفول' : 'مفتوح';
          b.className = 'btn btn-sm ' + (on ? 'btn-ghost' : 'btn-primary');
        } catch (e) { b.textContent = e.message.slice(0, 22); }
        b.disabled = false;
      };
    });
  }

  function render() {
    if (!isAdmin()) {
      app().innerHTML = '<section class="sec" style="padding-top:30px"><div class="card" style="max-width:520px;margin:0 auto;text-align:center">' +
        '<h3>إدارة المحتوى للأدمن بس</h3><p style="color:var(--muted)">لو حسابك أدمن، سجّل دخول تاني وافتح الصفحة.</p>' +
        '<a class="btn btn-primary" href="#/">الرئيسية</a></div></section>';
      return;
    }
    if (tab === 'lessons') return renderLessons();
    if (tab === 'exams') return renderExams();
    if (tab === 'audit') return renderAudit();
    if (tab === 'flags') return renderFlags();
  }

  function addNav() {
    if (!isAdmin()) return;
    var nav = document.getElementById('mainnav');
    if (!nav || nav.querySelector('[data-nav="admin-content"]')) return;
    var a = document.createElement('a');
    a.href = '#/admin-content'; a.dataset.nav = 'admin-content'; a.textContent = 'المحتوى';
    nav.insertBefore(a, nav.querySelector('[data-nav="pricing"]'));
  }

  if (window.mcRoute) window.mcRoute('admin-content', render);
  window.addEventListener('hashchange', function () { setTimeout(addNav, 400); });
  setTimeout(addNav, 900);
})();
