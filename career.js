/* MAHMOUD CODE — module 08: career academy (paths + readiness + mock interviews + CV) */
(function () {
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  var PATHS = null;
  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function toast(m, k) { if (window.toast) window.toast(m, k); }
  async function api(p, o) {
    o = o || {};
    var r = await fetch(API + p, {
      method: o.method || 'GET',
      headers: Object.assign({ 'content-type': 'application/json' }, token() ? { authorization: 'Bearer ' + token() } : {}),
      body: o.body ? JSON.stringify(o.body) : undefined
    });
    var j = await r.json().catch(function () { return {}; });
    if (!r.ok || j.ok === false) {
      var e = new Error((j.error && (j.error.message || j.error.code)) || ('HTTP ' + r.status));
      e.code = (j.error && j.error.code) || '';
      throw e;
    }
    return j;
  }
  function money(n) { return Number(n || 0).toLocaleString('en-US'); }
  var ICON = { frontend: '🎨', backend: '🛠', fullstack: '🧩', mobile: '📱', game: '🎮', ai: '🤖', cybersecurity: '🛡' };

  async function loadPaths() {
    if (PATHS) return PATHS;
    var j = await api('/career/paths');
    PATHS = j.paths || [];
    return PATHS;
  }

  async function renderList() {
    var app = document.getElementById('app');
    app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="card">بجيب المسارات…</div></section>';
    var paths;
    try { paths = await loadPaths(); } catch (e) {
      app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="card" style="color:#f87171">' + esc(e.message) + '</div></section>';
      return;
    }
    var readiness = {};
    if (token()) {
      await Promise.all(paths.map(function (p) {
        return api('/career/paths/' + encodeURIComponent(p.id)).then(function (d) { readiness[p.id] = d.readiness || null; }).catch(function () { });
      }));
    }
    app.innerHTML = '<section class="sec" style="padding-top:28px">' +
      '<div class="sec-head"><div><h2>أكاديمية المسار المهني</h2><p>7 مسارات مبنية على مسارات المنصة الحقيقية — والجاهزية محسوبة من مهاراتك ودروسك وشهاداتك ومشاريعك.</p></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn btn-ghost btn-sm" href="#/skills">شجرة المهارات</a><a class="btn btn-ghost btn-sm" href="#/cv">السيرة الذاتية</a></div></div>' +
      (token() ? '' : '<div class="card" style="margin-bottom:14px;color:var(--muted);font-size:13px">سجّل دخول عشان نحسب جاهزيتك من بياناتك. <a href="#/account">تسجيل الدخول</a></div>') +
      '<div class="grid g2">' + paths.map(function (p) {
        var r = readiness[p.id];
        var pct = r ? r.readiness : null;
        return '<div class="card">' +
          '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><span style="font-size:20px">' + (ICON[p.id] || '✦') + '</span>' +
          '<div style="flex:1;min-width:140px"><h3 style="margin:0">' + esc(p.title) + '</h3><div class="crumb">' + esc(p.summary || '') + '</div></div>' +
          (pct != null ? '<b style="font-size:18px">' + pct + '%</b>' : '') + '</div>' +
          (pct != null ? '<div class="bar" style="margin:10px 0"><i style="width:' + pct + '%"></i></div>' : '') +
          (r ? '<div class="crumb">' + r.mastered_skills + ' من ' + r.total_skills + ' مهارة · ' + (r.breakdown || []).map(function (b) { return b.label + ' ' + b.value + '%'; }).join(' · ') + '</div>' : '') +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px">' + (p.track_ids || []).map(function (tid) {
            return '<a class="btn btn-ghost btn-sm" href="#/track/' + esc(tid) + '" style="font-size:11.5px">' + esc(tid) + '</a>';
          }).join('') + '</div>' +
          '<div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">' +
            '<a class="btn btn-primary btn-sm" href="#/career/' + esc(p.id) + '">التفاصيل والجاهزية</a>' +
            '<a class="btn btn-ghost btn-sm" href="#/interview/' + esc(p.interviews || p.id) + '">مقابلة تجريبية</a>' +
          '</div></div>';
      }).join('') + '</div></section>';
  }

  async function renderPath(id) {
    var app = document.getElementById('app');
    app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="card">بجيب المسار…</div></section>';
    var d;
    try { d = await api('/career/paths/' + encodeURIComponent(id)); }
    catch (e) { app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="card" style="color:#f87171">' + esc(e.message) + '</div></section>'; return; }
    var p = d.path || {}, r = d.readiness;
    app.innerHTML = '<section class="sec" style="padding-top:28px">' +
      '<div class="sec-head"><div><h2>' + esc(p.title || id) + '</h2><p>' + esc(p.summary || '') + '</p></div>' +
      '<a class="btn btn-ghost btn-sm" href="#/career">كل المسارات</a></div>' +
      (r ? '<div class="card" style="margin-bottom:14px"><div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap">' +
        '<div style="text-align:center"><div class="crumb">جاهزيتك</div><h2 style="margin:4px 0 0;font-size:30px">' + r.readiness + '%</h2></div>' +
        '<div style="flex:1;min-width:200px"><div class="bar"><i style="width:' + r.readiness + '%"></i></div>' +
        '<div class="crumb" style="margin-top:6px">' + r.mastered_skills + '/' + r.total_skills + ' مهارة متقنة</div></div></div>' +
        '<div style="margin-top:14px">' + (r.breakdown || []).map(function (b) {
          return '<div style="display:flex;gap:8px;align-items:center;padding:6px 0;border-top:1px solid var(--line);font-size:12.5px">' +
            '<span style="flex:1">' + esc(b.label) + ' <span class="crumb">(وزن ' + b.weight + '%)</span></span>' +
            '<span class="crumb">' + esc(b.detail || '') + '</span><b>' + b.value + '%</b></div>';
        }).join('') + '</div>' +
        (r.next_skill ? '<a class="btn btn-primary btn-sm" style="margin-top:12px" href="#/lesson/' + esc(r.next_skill) + '">الخطوة الجاية</a>' : '') +
        '</div>' : (token() ? '' : '<div class="card" style="margin-bottom:14px;color:var(--muted);font-size:13px">سجّل دخول عشان تشوف جاهزيتك في المسار ده.</div>')) +
      '<div class="card" style="margin-bottom:14px"><div class="crumb">المهارات المطلوبة (' + (p.skills_count || (p.skills || []).length) + ')</div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px">' + (p.skills || []).map(function (s) {
        return '<a class="btn btn-ghost btn-sm" href="#/lesson/' + esc(s.id) + '" style="font-size:11.5px">' + esc(s.title || s.id) + '</a>';
      }).join('') + '</div></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn btn-primary" href="#/interview/' + esc(p.interview_role || id) + '">ابدأ مقابلة تجريبية</a>' +
      '<a class="btn btn-ghost" href="#/cv">السيرة الذاتية</a></div></section>';
  }

  /* ---------- mock interview ---------- */
  async function renderInterview(role) {
    var app = document.getElementById('app');
    if (!token()) { toast('سجّل دخول عشان تبدأ مقابلة', 'err'); location.hash = '#/account'; return; }
    app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="card">بجهّز المقابلة…</div></section>';
    var s;
    try { s = await api('/me/interviews/' + encodeURIComponent(role) + '/start', { method: 'POST', body: {} }); }
    catch (e) { app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="card" style="color:#f87171">' + esc(e.message) + '</div></section>'; return; }
    var qs = s.questions || [];
    var idx = 0;
    var answers = {};
    function paint() {
      var q = qs[idx];
      var doneCount = Object.keys(answers).length;
      app.innerHTML = '<section class="sec" style="padding-top:28px">' +
        '<div class="sec-head"><div><h2>مقابلة: ' + esc(s.role_title || role) + '</h2><p>' + (s.resumed ? 'بنكمل جلستك المفتوحة. ' : '') + 'جاوب بالتفصيل — التقييم على السيرفر.' + '</p></div>' +
        '<a class="btn btn-ghost btn-sm" href="#/career">رجوع</a></div>' +
        '<div class="card"><div style="display:flex;gap:10px;align-items:center"><div class="crumb" style="flex:1">سؤال ' + (idx + 1) + ' من ' + qs.length + '</div><div class="crumb">' + doneCount + ' متجاوب</div></div>' +
        '<div class="bar" style="margin:10px 0"><i style="width:' + Math.round((doneCount / qs.length) * 100) + '%"></i></div>' +
        '<h3 style="margin:14px 0 8px">' + esc(q.prompt) + '</h3>' +
        (answers[q.id] ? '<div class="card" style="background:rgba(74,222,128,.08)"><div class="crumb">إجابتك</div><p style="margin:6px 0 0;font-size:13px">' + esc(answers[q.id].answer) + '</p>' +
          '<div class="crumb" style="margin-top:6px">درجة السؤال: ' + answers[q.id].score + '% · ' + esc(answers[q.id].feedback || '') + '</div></div>'
          : '<textarea id="ivAns" rows="5" style="width:100%;background:#0a0a14;border:1px solid var(--line);border-radius:10px;padding:10px;color:#eee" placeholder="اكتب إجابتك (20 حرف على الأقل)…"></textarea>' +
            '<div style="display:flex;gap:8px;margin-top:10px;align-items:center;flex-wrap:wrap"><button class="btn btn-primary btn-sm" id="ivSend">ابعت الإجابة</button><span id="ivMsg" style="font-size:13px"></span></div>') +
        '</div>' +
        '<div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">' +
          '<button class="btn btn-ghost btn-sm" id="ivPrev" ' + (idx === 0 ? 'disabled' : '') + '>السابق</button>' +
          '<button class="btn btn-ghost btn-sm" id="ivNext" ' + (idx === qs.length - 1 ? 'disabled' : '') + '>التالي</button>' +
          '<button class="btn btn-primary btn-sm" id="ivFinish">خلّص المقابلة</button>' +
        '</div></section>';
      var send = app.querySelector('#ivSend');
      if (send) send.onclick = async function () {
        var val = app.querySelector('#ivAns').value.trim();
        var msg = app.querySelector('#ivMsg');
        if (val.length < 20) { msg.style.color = '#f87171'; msg.textContent = 'اكتب إجابة أطول (20 حرف على الأقل).'; return; }
        send.disabled = true; msg.style.color = 'var(--muted)'; msg.textContent = 'بقيّم…';
        try {
          var r = await api('/me/interviews/' + encodeURIComponent(s.session_id) + '/answer', { method: 'POST', body: { question_id: q.id, answer: val } });
          answers[q.id] = { answer: val, score: r.score, feedback: r.feedback };
          paint();
        } catch (e) {
          send.disabled = false; msg.style.color = '#f87171';
          msg.textContent = e.code === 'already_answered' ? 'جاوبت السؤال ده قبل كده.' : e.message;
        }
      };
      app.querySelector('#ivPrev').onclick = function () { if (idx > 0) { idx--; paint(); } };
      app.querySelector('#ivNext').onclick = function () { if (idx < qs.length - 1) { idx++; paint(); } };
      app.querySelector('#ivFinish').onclick = async function () {
        this.disabled = true;
        try {
          var r = await api('/me/interviews/' + encodeURIComponent(s.session_id) + '/finish', { method: 'POST', body: {} });
          app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="sec-head"><div><h2>نتيجة المقابلة</h2><p>' + esc(s.role_title || role) + '</p></div><a class="btn btn-ghost btn-sm" href="#/career">المسارات المهنية</a></div>' +
            '<div class="card" style="text-align:center"><h2 style="margin:6px 0 0;font-size:34px">' + r.score + '%</h2>' +
            '<div class="crumb">' + esc(r.band_label || '') + ' · ' + r.answered + '/' + r.questions_total + ' سؤال</div>' +
            '<p style="color:var(--muted);font-size:13.5px;margin-top:12px">' + esc(r.evaluation || '') + '</p></div>' +
            '<div class="grid g2" style="margin-top:14px">' +
              '<div class="card"><div class="crumb">أقوى نقطة</div>' + (r.strongest || []).map(function (x) { return '<div style="padding:6px 0;border-top:1px solid var(--line);font-size:13px">' + esc(x.prompt || x.question_id) + ' · <b>' + x.score + '%</b></div>'; }).join('') + '</div>' +
              '<div class="card"><div class="crumb">محتاج تشتغل عليها</div>' + (r.weakest || []).map(function (x) { return '<div style="padding:6px 0;border-top:1px solid var(--line);font-size:13px">' + esc(x.prompt || x.question_id) + ' · <b style="color:#f87171">' + x.score + '%</b></div>'; }).join('') + '</div>' +
            '</div>' +
            '<div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap"><a class="btn btn-primary" href="#/interview/' + esc(role) + '">مقابلة تانية</a><a class="btn btn-ghost" href="#/cv">حدّث الـCV</a></div></section>';
        } catch (e) {
          this.disabled = false;
          toast(e.code === 'session_finished' ? 'المقابلة دي خلصت قبل كده' : e.message, 'err');
        }
      };
    }
    paint();
  }

  /* ---------- CV ---------- */
  async function renderCV() {
    var app = document.getElementById('app');
    if (!token()) { toast('سجّل دخول عشان تعمل سيرتك', 'err'); location.hash = '#/account'; return; }
    app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="card">بجيب سيرتك…</div></section>';
    var d;
    try { d = await api('/me/cv'); } catch (e) { app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="card" style="color:#f87171">' + esc(e.message) + '</div></section>'; return; }
    var cv = d.cv || {};
    var auto = d.auto || cv.auto || {};
    var skills = auto.skills || cv.skills || [];
    var projects = auto.projects || cv.projects || [];
    var certs = auto.certificates || cv.certificates || [];
    var inp = 'style="background:#0a0a14;border:1px solid var(--line);border-radius:10px;padding:9px;color:#eee;width:100%"';
    app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="sec-head"><div><h2>السيرة الذاتية</h2><p>اللي بتكتبه هنا + اللي بيتسحب تلقائيًا من المنصة.</p></div>' +
      '<div style="display:flex;gap:8px"><button class="btn btn-primary btn-sm" id="cvSave">حفظ</button><button class="btn btn-ghost btn-sm" id="cvPrint">طباعة / PDF</button></div></div>' +
      '<div id="cvSheet"><div class="card"><div class="grid g2" style="gap:10px">' +
        '<div><div class="crumb">المسمى المهني</div><input id="cvHead" value="' + esc(cv.headline || '') + '" ' + inp + '></div>' +
        '<div><div class="crumb">ملخص</div><input id="cvSum" value="' + esc(cv.summary || '') + '" ' + inp + '></div>' +
      '</div>' +
      '<div style="margin-top:12px"><div class="crumb">التعليم (كل سطر: العنوان | الجهة | من | إلى)</div><textarea id="cvEdu" rows="3" ' + inp + '>' + esc((cv.education || []).map(function (e) { return [e.title, e.org, e.from, e.to].filter(Boolean).join(' | '); }).join('\n')) + '</textarea></div>' +
      '<div style="margin-top:12px"><div class="crumb">الخبرات (كل سطر: الدور | الجهة | وصف)</div><textarea id="cvExp" rows="3" ' + inp + '>' + esc((cv.experience || []).map(function (e) { return [e.title, e.org, e.description].filter(Boolean).join(' | '); }).join('\n')) + '</textarea></div>' +
      '<div style="margin-top:14px"><div class="crumb">من المنصة (تلقائي)</div>' +
        '<div style="margin-top:8px"><b style="font-size:13px">المهارات المتقنة:</b> <span class="crumb">' + (skills.length ? skills.map(function (s) { return esc(s.name || s.title || s); }).join(' · ') : 'لسه مفيش') + '</span></div>' +
        '<div style="margin-top:6px"><b style="font-size:13px">المشاريع:</b> <span class="crumb">' + (projects.length ? projects.map(function (p) { return esc(p.title || ''); }).join(' · ') : 'لسه مفيش') + '</span></div>' +
        '<div style="margin-top:6px"><b style="font-size:13px">الشهادات:</b> <span class="crumb">' + (certs.length ? certs.map(function (c) { return esc(c.title || c.id || ''); }).join(' · ') : 'لسه مفيش') + '</span></div>' +
      '</div><div id="cvMsg" style="margin-top:10px;font-size:13px"></div></div></div></section>';
    app.querySelector('#cvSave').onclick = async function () {
      var msg = app.querySelector('#cvMsg'); this.disabled = true;
      var parse = function (v, keys) {
        return v.split('\n').map(function (l) { return l.trim(); }).filter(Boolean).map(function (l) {
          var parts = l.split('|').map(function (x) { return x.trim(); });
          var o = {}; keys.forEach(function (k, i) { if (parts[i]) o[k] = parts[i]; }); return o;
        });
      };
      try {
        await api('/me/cv', { method: 'PUT', body: {
          headline: app.querySelector('#cvHead').value.trim(),
          summary: app.querySelector('#cvSum').value.trim(),
          education: parse(app.querySelector('#cvEdu').value, ['title', 'org', 'from', 'to']),
          experience: parse(app.querySelector('#cvExp').value, ['title', 'org', 'description'])
        } });
        msg.style.color = '#4ade80'; msg.textContent = 'اتحفظت ✔';
      } catch (e) { msg.style.color = '#f87171'; msg.textContent = e.message; }
      this.disabled = false;
    };
    app.querySelector('#cvPrint').onclick = function () { window.print(); };
  }

  function handle() {
    var h = (location.hash || '#/').slice(2).split('?')[0];
    var parts = h.split('/');
    if (parts[0] === 'career' && parts[1]) return renderPath(decodeURIComponent(parts[1]));
    if (parts[0] === 'career') return renderList();
    if (parts[0] === 'interview' && parts[1]) return renderInterview(decodeURIComponent(parts[1]));
    if (parts[0] === 'cv') return renderCV();
  }
  window.addEventListener('hashchange', function () { [0, 120, 350, 700, 1200, 2000, 3000, 4200].forEach(function (t) { setTimeout(handle, t); }); });
  setTimeout(function () {
    var nav = document.getElementById('mainnav');
    if (nav && !nav.querySelector('[data-nav="career"]')) {
      var a = document.createElement('a');
      a.href = '#/career'; a.dataset.nav = 'career'; a.textContent = 'المسار المهني';
      nav.insertBefore(a, nav.querySelector('[data-nav="pricing"]'));
    }
    [0, 300, 700, 1400, 2200, 3200, 4400].forEach(function (t) { setTimeout(handle, t); });
  }, 560);
  if (window.mcRoute) { window.mcRoute('career', handle); window.mcRoute('interview', handle); window.mcRoute('cv', handle); }
})();
