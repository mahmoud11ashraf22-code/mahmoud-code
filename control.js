/* MAHMOUD CODE — module 11: student control center */
(function () {
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function user() { try { return JSON.parse(localStorage.getItem('mcode.user') || 'null'); } catch (e) { return null; } }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function localDone() { try { return JSON.parse(localStorage.getItem('mcode.v1') || '{}').done || {}; } catch (e) { return {}; } }
  async function api(p) {
    var r = await fetch(API + p, { headers: token() ? { authorization: 'Bearer ' + token() } : {} });
    var j = await r.json().catch(function () { return {}; });
    if (!r.ok || j.ok === false) throw new Error((j.error && (j.error.message || j.error.code)) || ('HTTP ' + r.status));
    return j;
  }
  function pick(j, keys) { for (var i = 0; i < keys.length; i++) { var v = j[keys[i]]; if (v != null) return v; } return null; }
  async function apiW(p, o) {
    o = o || {};
    var r = await fetch(API + p, {
      method: o.method || 'GET',
      headers: Object.assign({ 'content-type': 'application/json' }, token() ? { authorization: 'Bearer ' + token() } : {}),
      body: o.body ? JSON.stringify(o.body) : undefined
    });
    var j = await r.json().catch(function () { return {}; });
    if (!r.ok || j.ok === false) {
      var e = new Error((j.error && (j.error.message || j.error.code)) || ('HTTP ' + r.status));
      e.code = (j.error && j.error.code) || ''; e.data = j.error || j;
      throw e;
    }
    return j;
  }
  /* one-time migration of legacy local notes/bookmarks to the server */
  async function migrate() {
    try {
      if (localStorage.getItem('mc.migrated')) return;
      var ln = JSON.parse(localStorage.getItem('mc.notes') || '[]');
      var lm = JSON.parse(localStorage.getItem('mc.marks') || '[]');
      for (var i = 0; i < ln.length; i++) {
        try { await apiW('/me/notes', { method: 'POST', body: { text: String(ln[i].text || '').slice(0, 4000), title: 'ملاحظة قديمة' } }); } catch (e) {}
      }
      for (var k = 0; k < lm.length; k++) {
        try { await apiW('/me/bookmarks', { method: 'POST', body: { kind: lm[k].kind || 'lesson', ref_id: lm[k].ref || lm[k].href, title: lm[k].title } }); } catch (e) {}
      }
      localStorage.removeItem('mc.notes'); localStorage.removeItem('mc.marks');
      localStorage.setItem('mc.migrated', '1');
    } catch (e) {}
  }
  function tile(label, val, sub, href) {
    return '<a href="' + esc(href || '#/') + '" class="card" style="text-decoration:none;color:inherit;display:block">' +
      '<div class="crumb">' + esc(label) + '</div><h3 style="margin:6px 0 0;font-size:22px">' + esc(String(val)) + '</h3>' +
      (sub ? '<div class="crumb" style="margin-top:4px">' + esc(sub) + '</div>' : '') + '</a>';
  }

  var paintedAt = 0;
  async function render() {
    var app = document.getElementById('app');
    if (!token()) {
      app.innerHTML = '<section class="sec" style="padding-top:30px"><div class="card" style="text-align:center;padding:34px"><h3>مركز التحكم بيجمع كل حاجة عنك</h3><p style="color:var(--muted)">سجّل دخول عشان تشوف تقدمك ومهامك في مكان واحد.</p><a class="btn btn-primary btn-sm" href="#/account">تسجيل الدخول</a></div></section>';
      return;
    }
    app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="sec-head"><div><h2>مركز التحكم</h2><p>كل حاجة عنك في شاشة واحدة.</p></div><div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn btn-ghost btn-sm" href="#/smart">المراجعة الذكية</a><a class="btn btn-ghost btn-sm" href="#/profile">هويتي</a></div></div><div id="ccBox"><div class="card">بجمع بياناتك…</div></div></section>';
    var box = app.querySelector('#ccBox');
    var cachedD = null;
    try { cachedD = JSON.parse(localStorage.getItem('mc.control.cache') || 'null'); } catch (e) { cachedD = null; }
    if (cachedD) {
      var cm2 = (cachedD.me && cachedD.me.stats) || {};
      var cs2 = ((cachedD.skills && cachedD.skills.nodes) || []).filter(function (n) { return n.state === 'mastered'; }).length;
      box.innerHTML = '<div class="card" style="display:flex;gap:14px;flex-wrap:wrap;justify-content:space-between">' +
        '<div style="text-align:center;min-width:70px"><div class="crumb">XP</div><b style="font-size:20px">' + (cm2.xp || 0) + '</b></div>' +
        '<div style="text-align:center;min-width:70px"><div class="crumb">ستريك</div><b style="font-size:20px">' + (cm2.streak || 0) + '</b></div>' +
        '<div style="text-align:center;min-width:70px"><div class="crumb">مهارات متقنة</div><b style="font-size:20px">' + cs2 + '</b></div>' +
        '<div style="text-align:center;min-width:90px"><div class="crumb">بنحدّث…</div><b style="font-size:13px;color:var(--muted)">آخر رقم محفوظ</b></div></div>';
    }
    if (paintedAt && Date.now() - paintedAt < 60000 && app.querySelector('#ccBox .grid, #ccBox .card b')) return;
    await migrate();
    var d = {};
    function safeCall(p) {
      return Promise.race([
        p.catch(function () { return null; }),
        new Promise(function (r) { setTimeout(function () { r(null); }, 7000); })
      ]);
    }
    var jobs = {
      me: safeCall(api('/me')),
      prog: safeCall(api('/me/progress')),
      skills: safeCall(api('/me/skills')),
      certs: safeCall(api('/me/certificates')),
      snips: safeCall(api('/me/snippets?kind=all')),
      errs: safeCall(api('/me/errors?open=1&limit=10')),
      cards: safeCall(api('/me/flashcards')),
      ses: safeCall(api('/me/sessions?limit=7')),
      follow: safeCall(api('/me/following?limit=10')),
      ivs: safeCall(api('/me/interviews')),
      notes: safeCall(api('/me/notes')),
      marks: safeCall(api('/me/bookmarks?kind=all'))
    };
    var keys = Object.keys(jobs);
    var vals = await Promise.all(keys.map(function (k) { return jobs[k]; }));
    keys.forEach(function (k, i) { d[k] = vals[i]; });
    paintedAt = Date.now();
    try { localStorage.setItem('mc.control.cache', JSON.stringify({ me: d.me, skills: d.skills })); } catch (e) {}
    var me = d.me || {}, stats = me.stats || {};
    var study = me.study || {};
    var done = localDone();
    var prog = d.prog || {};
    var skills = (d.skills && d.skills.nodes) || [];
    var mastered = skills.filter(function (n) { return n.state === 'mastered'; }).length;
    var openSkills = skills.filter(function (n) { return n.state === 'open'; });
    var certs = (d.certs && (d.certs.certificates || d.certs.items)) || [];
    var snips = (d.snips && (d.snips.snippets || [])) || [];
    var errs = (d.errs && (d.errs.mistakes || d.errs.errors)) || [];
    var cards = (d.cards && (d.cards.cards || d.cards.due)) || [];
    var days = (d.ses && d.ses.days) || [];
    var following = (d.follow && (d.follow.users || d.follow.following)) || [];
    var ivs = (d.ivs && (d.ivs.sessions || d.ivs.interviews)) || [];
    var nextSkill = openSkills[0];
    var trackRows = (prog.tracks || []).filter(function (t) { return t.done > 0; }).slice(0, 5);
    var streak = (me.streak && (me.streak.count || me.streak.current)) || 0;
    var n = (d.notes && d.notes.notes) || [];
    var marks = (d.marks && d.marks.bookmarks) || [];

    box.innerHTML =
      '<div class="grid g4" style="margin-bottom:14px">' +
        tile('مذاكرة النهاردة', (study.today_minutes || 0) + ' د', 'الأسبوع: ' + (study.week_minutes || 0) + ' د', '#/focus') +
        tile('XP', (stats.xp != null ? stats.xp : (me.xp || 0)), (stats.level_name || '') + (stats.rank ? ' · ترتيب ' + stats.rank : ''), '#/achievements') +
        tile('ستريك', streak + ' يوم', 'أفضل: ' + ((me.streak && (me.streak.best || me.streak.longest)) || 0), '#/achievements') +
        tile('مهارات متقنة', mastered + ' / ' + skills.length, 'مفتوحة: ' + openSkills.length, '#/skills') +
      '</div>' +
      '<div class="grid g2">' +
        '<div class="card"><div class="crumb">النهاردة</div>' +
          (nextSkill ? '<div style="margin-top:8px;font-size:14px">مهارتك الجاية: <b>' + esc(nextSkill.title || nextSkill.skill_id) + '</b></div>' +
            '<a class="btn btn-primary btn-sm" style="margin-top:10px" href="#/lesson/' + esc(nextSkill.skill_id) + '">افتح الدرس</a>' : '<p style="color:var(--muted);margin:8px 0 0">مفيش مهارة مفتوحة — كمّل مسار أو اتقن مهارة.</p>') +
          (errs.length ? '<div style="margin-top:12px"><div class="crumb">أخطاء محتاجة مراجعة: ' + errs.length + '</div><a class="btn btn-ghost btn-sm" style="margin-top:8px" href="#/smart">راجعها</a></div>' : '') +
          (cards.length ? '<div style="margin-top:12px"><div class="crumb">بطاقات مستحقة: ' + cards.length + '</div><a class="btn btn-ghost btn-sm" style="margin-top:8px" href="#/cards">ذاكرها</a></div>' : '') +
        '</div>' +
        '<div class="card"><div class="crumb">تعلّمي</div>' +
          '<div style="margin-top:8px;font-size:13.5px">دروس مكتملة: <b>' + ((stats.lessons_completed != null) ? stats.lessons_completed : Object.keys(done).length) + '</b></div>' +
          (trackRows.length ? trackRows.map(function (t) {
            return '<div style="display:flex;gap:8px;align-items:center;padding:6px 0;border-top:1px solid var(--line);font-size:12.5px">' +
              '<span style="flex:1">' + esc(t.track_id) + '</span><span class="crumb">' + t.done + '/' + t.total + '</span></div>';
          }).join('') : '<p style="color:var(--muted);margin:8px 0 0">لسه مفيش تقدم مسجل في مسار.</p>') +
          '<a class="btn btn-ghost btn-sm" style="margin-top:10px" href="#/insights">تحليلاتي</a></div>' +
        '<div class="card"><div class="crumb">مشاريعي</div>' +
          (snips.length ? snips.slice(0, 4).map(function (s) {
            return '<div style="padding:6px 0;border-top:1px solid var(--line);font-size:12.5px">' + esc(s.title || 'تجربة') + '<span class="crumb"> · ' + esc(s.language || '') + '</span></div>';
          }).join('') : '<p style="color:var(--muted);margin:8px 0 0">مفيش تجارب محفوظة لسه.</p>') +
          '<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><a class="btn btn-ghost btn-sm" href="#/playground">مختبر البرمجة</a><a class="btn btn-ghost btn-sm" href="#/gallery">معرض الأعمال</a></div></div>' +
        '<div class="card"><div class="crumb">شهاداتي ومقابلاتي</div>' +
          '<div style="margin-top:8px;font-size:13.5px">شهادات: <b>' + certs.length + '</b> · مقابلات: <b>' + ivs.length + '</b></div>' +
          '<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><a class="btn btn-ghost btn-sm" href="#/certificate">الشهادات</a><a class="btn btn-ghost btn-sm" href="#/career">المسار المهني</a></div></div>' +
        '<div class="card"><div class="crumb">أصدقائي</div>' +
          (following.length ? following.slice(0, 5).map(function (u) {
            return '<div style="padding:6px 0;border-top:1px solid var(--line);font-size:12.5px">' + (u.username ? '<a href="#/u/' + esc(u.username) + '" style="color:inherit">' + esc(u.name || u.username) + '</a>' : esc(u.name || '')) + '</div>';
          }).join('') : '<p style="color:var(--muted);margin:8px 0 0">مش بتتابع حد لسه.</p>') +
          '<a class="btn btn-ghost btn-sm" style="margin-top:10px" href="#/following">اللي بتتابعهم</a></div>' +
        '<div class="card"><div class="crumb">ملاحظاتي (محفوظة على السيرفر)</div>' +
          '<div style="display:flex;gap:8px;margin-top:8px"><input id="ccNote" placeholder="اكتب ملاحظة سريعة…" style="flex:1;background:#0a0a14;border:1px solid var(--line);border-radius:10px;padding:9px;color:#eee"><button class="btn btn-primary btn-sm" id="ccAdd">ضيف</button></div>' +
          '<div id="ccNotes" style="margin-top:10px">' + (n.length ? n.slice(0, 6).map(function (x) {
            return '<div style="display:flex;gap:8px;align-items:center;padding:6px 0;border-top:1px solid var(--line);font-size:12.5px"><span style="flex:1">' + esc(x.title ? x.title + ' — ' : '') + esc(x.text) + '</span><button class="btn btn-ghost btn-sm" data-ndel="' + esc(x.id) + '">حذف</button></div>';
          }).join('') : '<p style="color:var(--muted);margin:0">مفيش ملاحظات.</p>') + '</div></div>' +
        '<div class="card"><div class="crumb">محفوظاتي</div>' +
          (marks.length ? marks.slice(0, 6).map(function (m) {
            return '<div style="display:flex;gap:8px;align-items:center;padding:6px 0;border-top:1px solid var(--line);font-size:12.5px"><span style="flex:1">' + esc(m.title || (m.kind + ': ' + m.ref_id)) + '<span class="crumb"> · ' + esc(m.kind) + '</span></span><button class="btn btn-ghost btn-sm" data-mdel="' + esc(m.id) + '">شيل</button></div>';
          }).join('') : '<p style="color:var(--muted);margin:8px 0 0">مفيش محفوظات — احفظ دروس من صفحة الدرس.</p>') + '</div>' +
        '<div class="card"><div class="crumb">نشاطي</div>' +
          (days.length ? '<div style="margin-top:8px;display:flex;gap:4px;align-items:flex-end;height:56px">' + days.map(function (x) {
            var max = Math.max.apply(null, days.map(function (y) { return y.minutes || 0; }).concat([1]));
            return '<div style="flex:1;background:linear-gradient(180deg,#a78bfa,#5b3fd6);height:' + Math.max(4, Math.round(((x.minutes || 0) / max) * 56)) + 'px;border-radius:4px" title="' + esc(x.day) + '"></div>';
          }).join('') + '</div>' : '<p style="color:var(--muted);margin:8px 0 0">مفيش جلسات مذاكرة مسجلة.</p>') +
          '<a class="btn btn-ghost btn-sm" style="margin-top:10px" href="#/focus">سجّل جلسة</a></div>' +
      '</div>';

    var add = box.querySelector('#ccAdd');
    add.onclick = async function () {
      var v = box.querySelector('#ccNote').value.trim();
      if (!v) return;
      add.disabled = true;
      try { await apiW('/me/notes', { method: 'POST', body: { text: v } }); render(); }
      catch (e) { add.disabled = false; }
    };
    box.querySelectorAll('[data-ndel]').forEach(function (b) {
      b.onclick = async function () { try { await apiW('/me/notes/' + encodeURIComponent(b.dataset.ndel), { method: 'DELETE' }); render(); } catch (e) {} };
    });
    box.querySelectorAll('[data-mdel]').forEach(function (b) {
      b.onclick = async function () { try { await apiW('/me/bookmarks/' + encodeURIComponent(b.dataset.mdel), { method: 'DELETE' }); render(); } catch (e) {} };
    });
  }

  /* bookmark button on lesson / track pages */
  async function injectSave() {
    if (!token()) return;
    var h = (location.hash || '#/').slice(2).split('?')[0];
    var parts = h.split('/');
    var kind = parts[0] === 'lesson' ? 'lesson' : parts[0] === 'track' ? 'track' : '';
    if (!kind || !parts[1]) return;
    var app = document.getElementById('app');
    var head = app && (app.querySelector('.sec-head') || app.querySelector('.card'));
    if (!head || head.querySelector('[data-save]')) return;
    var ref = decodeURIComponent(parts[1]);
    var btn = document.createElement('button');
    btn.className = 'btn btn-ghost btn-sm';
    btn.dataset.save = ref;
    btn.textContent = '🔖 احفظ للمراجعة';
    btn.style.marginInlineStart = '8px';
    btn.onclick = async function () {
      btn.disabled = true;
      try {
        var r = await fetch(API + '/me/bookmarks', {
          method: 'POST',
          headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token() },
          body: JSON.stringify({ kind: kind, ref_id: ref, title: (document.querySelector('.sec-head h2') || {}).textContent || ref })
        });
        var j = await r.json().catch(function () { return {}; });
        if (!r.ok || j.ok === false) throw new Error((j.error && (j.error.message || j.error.code)) || ('HTTP ' + r.status));
        btn.textContent = j.already_saved ? '🔖 محفوظ ✔' : '🔖 اتحفظ ✔';
        if (window.toast) window.toast(j.already_saved ? 'محفوظ عندك بالفعل' : 'اتحفظ في محفوظاتي', 'ok');
      } catch (e) {
        btn.disabled = false;
        if (window.toast) window.toast(e.message, 'err');
      }
    };
    head.appendChild(btn);
  }

  function handle() {
    var p = (location.hash || '#/').slice(2).split('?')[0].split('/')[0];
    if (p === 'center') render();
    if (p === 'lesson' || p === 'track') { [800, 1600, 2600].forEach(function (t) { setTimeout(injectSave, t); }); }
  }
  window.addEventListener('hashchange', function () { [0, 120, 350, 700, 1200, 2000, 3000, 4200].forEach(function (t) { setTimeout(handle, t); }); });
  setTimeout(function () {
    var nav = document.getElementById('mainnav');
    if (nav && !nav.querySelector('[data-nav="center"]')) {
      var a = document.createElement('a');
      a.href = '#/center'; a.dataset.nav = 'center'; a.textContent = 'مركز التحكم';
      nav.insertBefore(a, nav.querySelector('[data-nav="pricing"]'));
    }
    [0, 300, 700, 1400, 2200, 3200, 4400].forEach(function (t) { setTimeout(handle, t); });
  }, 560);
  if (window.mcRoute) window.mcRoute('center', handle);
})();
