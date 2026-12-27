/* MAHMOUD CODE — module 07: project submission with automatic quality review */
(function () {
  var KEY = 'mc.projects.v1';
  var MIN = 60;

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || '[]') || []; } catch (e) { return []; } }
  function save(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }
  function when(t) { var d = new Date(t); return d.toLocaleDateString('ar-EG') + ' · ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
  function toast(m, k) { if (window.toast) window.toast(m, k); }

  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  async function api(p, o) {
    o = o || {};
    const r = await fetch(API + p, {
      method: o.method || 'GET',
      headers: Object.assign({ 'content-type': 'application/json' }, token() ? { authorization: 'Bearer ' + token() } : {}),
      body: o.body ? JSON.stringify(o.body) : undefined
    });
    const j = await r.json().catch(function () { return {}; });
    if (!r.ok || j.ok === false) { const e = new Error((j.error && j.error.message) || ('HTTP ' + r.status)); e.code = j.error && j.error.code; throw e; }
    return j;
  }
  async function loadServer() {
    if (!token()) return null;
    try {
      const j = await api('/projects/submissions?limit=50');
      const list = (j.submissions || []).map(function (x) {
        return { id: x.id, title: x.title, desc: x.description, score: x.score, at: Date.parse(x.created_at) || Date.now(), notes: (x.findings || []).map(function (f) { return (f.rule || '') + (f.line ? ' · سطر ' + f.line : '') + ': ' + (f.message || ''); }), remote: true };
      });
      save(list);
      return list;
    } catch (e) { return null; }
  }

  function pgCode() {
    try {
      var st = JSON.parse(localStorage.getItem('mcode.pg.files') || 'null');
      if (st && st.files && st.files.length) {
        var f = st.files.filter(function (x) { return x.id === st.active; })[0] || st.files[0];
        return [f.html, f.css ? '<style>' + f.css + '</style>' : '', f.js ? '<script>' + f.js + '</script>' : ''].filter(Boolean).join('\n');
      }
    } catch (e) {}
    return '';
  }

  var LAST = null;
  function scoreHtml(r) {
    var g = window.MCReview.grade(r.score);
    return '<div style="display:flex;align-items:baseline;gap:10px"><b style="font-size:32px;color:' + g.c + '">' + r.score + '</b><span class="crumb">/100 · ' + g.t + '</span></div>' +
      (r.notes.length ? r.notes.map(function (n) {
        return '<div style="padding:8px 0;border-top:1px solid var(--line)"><div style="font-size:12.5px"><b style="color:#c9b8ff">' + n.catName + '</b>' + (n.line ? ' · سطر ' + n.line : '') + '</div><div style="font-size:12px;color:var(--muted);margin-top:2px">' + esc(n.why) + '</div></div>';
      }).join('') : '<p style="color:#4ade80;font-size:13px;margin:8px 0 0">مفيش ملاحظات — كود نضيف.</p>');
  }

  async function render() {
    var app = document.getElementById('app');
    if (!app) return;
    var list = load();
    if (token()) {
      app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="card"><span class="loader"></span> بجيب تسليماتك…</div></section>';
      var srv = await loadServer();
      if (srv) list = srv;
    }
    app.innerHTML = '<section class="sec" style="padding-top:28px">' +
      '<div class="sec-head"><div><h2>مشاريعي 📦</h2><p>سلّم مشروعك، والمراجع الآلي بيقيّمه ويعرض لك الملاحظات قبل أي حد يشوفه.</p></div>' +
      '<a class="btn btn-ghost btn-sm" href="#/playground">افتح مساحة التجربة</a></div>' +
      '<div class="grid g2" style="align-items:start">' +
        '<div class="card"><div class="crumb">تسليم مشروع</div>' +
          '<label class="field" style="display:block;margin-top:8px"><span class="crumb">عنوان المشروع</span><input id="prTitle" maxlength="60" style="width:100%;margin-top:6px;background:#0a0a14;border:1px solid var(--line);border-radius:10px;padding:10px;color:#eee"></label>' +
          '<label class="field" style="display:block;margin-top:8px"><span class="crumb">وصف قصير</span><input id="prDesc" maxlength="140" style="width:100%;margin-top:6px;background:#0a0a14;border:1px solid var(--line);border-radius:10px;padding:10px;color:#eee"></label>' +
          '<div class="crumb" style="margin-top:10px">الكود</div>' +
          '<textarea id="prCode" dir="ltr" spellcheck="false" style="width:100%;height:200px;margin-top:6px;background:#0a0a14;border:1px solid var(--line);border-radius:12px;padding:12px;color:#d8d3f5;font-family:var(--mono);font-size:12.5px;line-height:1.8"></textarea>' +
          '<div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap"><button class="btn btn-ghost btn-sm" id="prPull">هات كود مساحة التجربة</button><button class="btn btn-primary btn-sm" id="prSend">راجع وسلّم</button></div>' +
          '<div id="prMsg" style="margin-top:8px;font-size:13px"></div></div>' +
        '<div class="card"><div class="crumb">تقييم الجودة</div><div id="prScore" style="margin-top:8px;' + (LAST ? '' : 'color:var(--muted);font-size:13px') + '">' + (LAST ? scoreHtml(LAST) : 'لسه مفيش تقييم — دوس «راجع وسلّم».') + '</div></div>' +
      '</div>' +
      '<div class="sec-head" style="margin-top:22px"><div><h3 style="margin:0">تسليماتي (' + list.length + ')</h3><p>محفوظة على جهازك لحد ما يبقى فيه endpoint للتسليم على السيرفر.</p></div></div>' +
      (list.length ? '<div class="grid g2">' + list.slice().reverse().map(function (p, i) {
        var idx = list.length - 1 - i;
        return '<div class="card"><div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start"><div><h4 style="margin:0">' + esc(p.title) + '</h4><div class="crumb" style="margin-top:4px">' + when(p.at) + '</div></div>' +
          '<span class="pill" style="border-color:' + (p.score >= 85 ? '#4ade80' : p.score >= 70 ? '#22e1ff' : '#fbbf24') + '">' + p.score + '/100</span></div>' +
          (p.desc ? '<p style="color:var(--muted);font-size:13px;margin:8px 0 0">' + esc(p.desc) + '</p>' : '') +
          '<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn btn-ghost btn-sm" data-notes="' + idx + '">الملاحظات (' + p.notes.length + ')</button><button class="btn btn-ghost btn-sm" data-del="' + idx + '">حذف</button></div>' +
          '<div id="pn' + idx + '" style="display:none;margin-top:8px"></div></div>';
      }).join('') + '</div>' : '<div class="card" style="text-align:center;padding:26px"><h3 style="margin:6px 0">مفيش تسليمات لسه</h3><p style="color:var(--muted);font-size:13px;margin:0 0 12px">ابدأ من مساحة التجربة، وبعدها ارجع سلّم مشروعك.</p><a class="btn btn-primary btn-sm" href="#/playground">افتح مساحة التجربة</a></div>') +
      '</section>';

    var code = document.getElementById('prCode');
    code.value = pgCode();
    document.getElementById('prPull').onclick = function () { code.value = pgCode(); toast('جبت كود مساحة التجربة', 'ok'); };

    document.getElementById('prSend').onclick = async function () {
      var title = document.getElementById('prTitle').value.trim();
      var desc = document.getElementById('prDesc').value.trim();
      var body = code.value;
      var msg = document.getElementById('prMsg');
      var box = document.getElementById('prScore');
      if (!title) { msg.style.color = '#f87171'; msg.textContent = 'اكتب عنوان للمشروع.'; return; }
      if (!body.trim()) { msg.style.color = '#f87171'; msg.textContent = 'الكود فاضي.'; return; }
      if (!window.MCReview) { msg.style.color = '#f87171'; msg.textContent = 'المراجع الآلي مش محمّل — حدّث الصفحة.'; return; }
      var r = window.MCReview.review(body);
      LAST = r;
      box.style.color = '';
      box.style.fontSize = '';
      box.innerHTML = scoreHtml(r);
      if (r.score < MIN) {
        msg.style.color = '#fbbf24';
        msg.textContent = 'الدرجة ' + r.score + ' أقل من ' + MIN + ' — صلّح الملاحظات اللي على الشمال وبعدها سلّم.';
        return;
      }
      var findings = r.notes.map(function (n) { return { rule: n.rule, line: n.line || null, message: n.why }; });
      msg.style.color = '#7c5cff'; msg.textContent = 'بسلّم على السيرفر…';
      var savedRemote = false;
      if (token()) {
        try {
          await api('/projects/submissions', { method: 'POST', body: { title: title, description: desc, code: body, score: r.score, findings: findings } });
          savedRemote = true;
        } catch (e) { savedRemote = false; }
      }
      if (!savedRemote) {
        var all = load();
        all.push({ title: title, desc: desc, code: body, score: r.score, notes: findings.map(function (f) { return (f.rule || '') + (f.line ? ' · سطر ' + f.line : '') + ': ' + f.message; }), at: Date.now() });
        save(all);
      }
      msg.style.color = '#4ade80';
      msg.textContent = 'اتسلّم ✓ — الدرجة ' + r.score + '/100.' + (savedRemote ? ' (محفوظ على حسابك)' : ' (محفوظ على الجهاز — السيرفر مش متاح دلوقتي)');
      toast('اتسلّم مشروعك ✓', 'ok');
      setTimeout(render, 900);
    };

    app.querySelectorAll('[data-notes]').forEach(function (b) {
      b.onclick = function () {
        var i = Number(b.dataset.notes);
        var box2 = document.getElementById('pn' + i);
        var p = list[i];
        if (!box2 || !p) return;
        if (box2.style.display === 'none') {
          box2.style.display = 'block';
          box2.innerHTML = p.notes.length ? p.notes.map(function (n) { return '<div class="crumb" style="padding:5px 0;border-top:1px solid var(--line)">' + esc(n) + '</div>'; }).join('') : '<div class="crumb">مفيش ملاحظات.</div>';
        } else box2.style.display = 'none';
      };
    });
    app.querySelectorAll('[data-del]').forEach(function (b) {
      b.onclick = function () {
        var i = Number(b.dataset.del);
        if (!confirm('تحذف التسليم؟')) return;
        var all = load(); all.splice(i, 1); save(all); render();
      };
    });
  }

  if (window.mcRoute) window.mcRoute('projects', render);
  window.addEventListener('hashchange', function () { setTimeout(function () { if ((location.hash || '').indexOf('#/projects') === 0) render(); }, 140); });
  setTimeout(function () {
    var nav = document.getElementById('mainnav');
    if (nav && !nav.querySelector('a[href="#/projects"]')) {
      var a = document.createElement('a');
      a.href = '#/projects'; a.dataset.nav = 'projects'; a.textContent = 'مشاريعي';
      var anchor = nav.querySelector('a[href="#/codereview"]');
      if (anchor && anchor.nextSibling) nav.insertBefore(a, anchor.nextSibling); else nav.appendChild(a);
    }
  }, 750);
})();
