/* MAHMOUD CODE — home v2: short welcome, real stats, continue, tracks, shortcuts */
(function () {
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  var prog = null, me = null, apiTracks = null, busy = false;

  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function app() { return document.getElementById('app'); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function hash() { return (location.hash || '#/').slice(2); }
  function isHome() { var h = hash().split('?')[0]; return h === '' || h === 'home'; }
  function staff() { return !!(window.mcStaff && window.mcStaff()); }

  (function css() {
    var st = document.createElement('style');
    st.textContent = 'body.mc-home2 #app > *:not(#mcHome2){display:none!important}' +
      '#mcHome2 .h2-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}' +
      '#mcHome2 .h2-track{display:block;text-decoration:none;color:inherit}' +
      '#mcHome2 .h2-bar{height:6px;border-radius:6px;background:rgba(255,255,255,.09);overflow:hidden;margin-top:8px}' +
      '#mcHome2 .h2-bar i{display:block;height:100%;border-radius:6px;background:linear-gradient(90deg,#7c5cff,#22e1ff)}' +
      '#mcHome2 details{margin-top:10px}#mcHome2 summary{cursor:pointer;color:#c9b8ff;font-weight:700}' +
      '.chip .ico{display:inline-flex;align-items:center;justify-content:center;line-height:0}' +
      '#mainnav a[data-nav="home"]{display:none!important}';
    document.head.appendChild(st);
  })();

  /* emoji chips render as empty boxes on devices without an emoji font: swap in inline SVG */
  var ICONS = {
    '\u26A1': '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M13 2 4 14h6l-1 8 9-12h-6l1-8z"/></svg>',
    '\uD83D\uDD25': '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M12 2c1 4-3 5-3 9a3 3 0 0 0 6 0c0-1-.3-1.8-.7-2.6C16.6 10 18 12.4 18 15a6 6 0 1 1-12 0c0-5 4-7 6-13z"/></svg>',
    '\uD83D\uDC64': '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm0 2c-4 0-7 2-7 5v1h14v-1c0-3-3-5-7-5z"/></svg>',
    '\uD83D\uDD14': '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M12 2a6 6 0 0 0-6 6v3l-2 4h16l-2-4V8a6 6 0 0 0-6-6zm0 20a3 3 0 0 0 3-3H9a3 3 0 0 0 3 3z"/></svg>'
  };
  function fixChipIcons() {
    try {
      Array.prototype.forEach.call(document.querySelectorAll('.chip .ico'), function (sp) {
        var ch = (sp.textContent || '').trim();
        if (sp.querySelector('svg')) return;
        var svg = ICONS[ch];
        if (!svg) { sp.style.display = 'none'; return; }
        sp.innerHTML = svg;
        sp.setAttribute('aria-hidden', 'true');
      });
    } catch (e) { }
  }
  setInterval(fixChipIcons, 1200);
  setTimeout(fixChipIcons, 400);

  async function get(path) {
    var r = await fetch(API + path, { headers: token() ? { authorization: 'Bearer ' + token() } : {} });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  }
  async function load() {
    if (prog && me) return;
    if (!token()) return;
    if (busy) return;
    busy = true;
    try { prog = (await get('/me/progress')).lessons || {}; } catch (e) { prog = {}; }
    try { me = await get('/me'); } catch (e) { me = null; }
    try { var tj = await get('/tracks'); apiTracks = (tj.tracks || []).length || null; } catch (e) { apiTracks = null; }
    busy = false;
  }

  function tracks() { return (window.CURRICULUM || []).filter(function (t) { return (t.lessons || []).length; }); }
  function doneCount(t) { return (t.lessons || []).filter(function (l) { return prog && prog[l.id] && prog[l.id].status === 'completed'; }).length; }
  function totalDone() { var n = 0; tracks().forEach(function (t) { n += doneCount(t); }); return n; }
  function lastLesson() {
    var best = null;
    Object.keys(prog || {}).forEach(function (id) {
      var p = prog[id];
      if (!p || p.status !== 'completed' || !p.completed_at) return;
      if (!best || String(p.completed_at) > String(best.at)) best = { id: id, at: p.completed_at };
    });
    if (!best) return null;
    for (var i = 0; i < tracks().length; i++) {
      var ls = tracks()[i].lessons || [];
      for (var k = 0; k < ls.length; k++) {
        if (ls[k].id === best.id) return { track: tracks()[i], lesson: ls[k + 1] || ls[k], last: ls[k] };
      }
    }
    return null;
  }

  function draw() {
    var a = app();
    if (!a) return;
    try { document.body.classList.add('mc-home2'); } catch (e) {}
    var u = (me && (me.user || (me.data && me.data.user))) || {};
    var name = u.name || 'صاحبنا';
    var xp = u.xp != null ? u.xp : 0;
    var streak = (u.streak && u.streak.count != null) ? Number(u.streak.count) || 0 : 0;
    var done = totalDone();
    var next = lastLesson();
    var ts = tracks();
    var shown = ts.slice(0, 6);
    var shortcuts = [
      ['#/courses', 'الكورسات'], ['#/roadmap', 'المسارات'], ['#/exams', 'الاختبارات'],
      ['#/playground', 'مساحة التجربة'], ['#/leaderboard', 'الليدر بورد'], ['#/account', 'حسابي']
    ];
    var more = [
      ['#/forum', 'المنتدى'], ['#/daily', 'تحدي اليوم'], ['#/mentor', 'المدرّس الذكي'],
      ['#/certificate', 'شهاداتي'], ['#/gallery', 'المعرض'], ['#/glossary', 'القاموس'],
      ['#/battles', 'المعارك'], ['#/review', 'المراجعة'], ['#/focus', 'وضع التركيز']
    ];
    a.innerHTML = '<section class="sec" style="padding-top:14px" id="mcHome2">' +
      '<div class="card" style="background:linear-gradient(160deg,rgba(124,92,255,.16),rgba(10,10,20,.6));border:1px solid rgba(124,92,255,.35)">' +
      '<div class="crumb">أهلاً بيك</div>' +
      '<h1 style="margin:6px 0 4px;font-size:clamp(22px,5vw,30px)">' + esc(name) + '</h1>' +
      '<p style="color:var(--muted);margin:0;font-size:14px">كمّل من حيث ما وقفت — كل درس قصير وبيمشي معاك خطوة خطوة.</p>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px">' +
      '<div class="stat" style="flex:1;min-width:90px"><b>' + done + '</b><span>درس خلصته</span></div>' +
      '<div class="stat" style="flex:1;min-width:90px"><b>' + xp + '</b><span>XP</span></div>' +
      '<div class="stat" style="flex:1;min-width:90px"><b>' + streak + '</b><span>يوم ستريك</span></div>' +
      '</div></div>' +
      (next
        ? '<div class="card" style="margin-top:12px"><div class="crumb">كمّل آخر درس</div>' +
          '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:6px">' +
          '<div style="flex:1;min-width:160px"><div style="font-weight:800;font-size:15px">' + esc(next.lesson.title || '') + '</div>' +
          '<div class="crumb">' + esc(next.track.title || '') + '</div></div>' +
          '<a class="btn btn-primary btn-sm" href="#/lesson/' + esc(next.lesson.id) + '">كمّل الدرس</a></div></div>'
        : '<div class="card" style="margin-top:12px"><div class="crumb">ابدأ من هنا</div>' +
          '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:6px">' +
          '<div style="flex:1;min-width:160px;font-weight:700">أول درس في أساسيات البرمجة مجاني — 6 دقايق</div>' +
          '<a class="btn btn-primary btn-sm" href="#/roadmap">اختار مسارك</a></div></div>') +
      '<div class="sec-head" style="margin-top:20px"><div><h2 style="margin:0">المسارات</h2><p class="crumb" style="margin:4px 0 0">' + (apiTracks || ts.length) + ' مسار — من الصفر للاحتراف</p></div>' +
      '<a class="btn btn-ghost btn-sm" href="#/roadmap">الكل</a></div>' +
      '<div class="h2-grid">' + shown.map(function (t) {
        var d = doneCount(t), n = (t.lessons || []).length, pct = n ? Math.round(d * 100 / n) : 0;
        return '<a class="card h2-track" href="#/track/' + esc(t.id) + '">' +
          '<div style="font-weight:800;font-size:14px">' + esc(t.title || t.id) + '</div>' +
          '<div class="crumb" style="margin-top:2px">' + d + ' من ' + n + ' درس</div>' +
          '<div class="h2-bar">' + (pct > 0 ? '<i style="width:' + pct + '%"></i>' : '') + '</div></a>';
      }).join('') + '</div>' +
      '<div class="sec-head" style="margin-top:20px"><div><h2 style="margin:0">اختصارات</h2></div></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' + shortcuts.map(function (s) {
        return '<a class="btn btn-ghost btn-sm" href="' + s[0] + '">' + s[1] + '</a>';
      }).join('') + '</div>' +
      '<details><summary>كل المميزات</summary><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">' +
      more.map(function (s) { return '<a class="btn btn-ghost btn-sm" href="' + s[0] + '">' + s[1] + '</a>'; }).join('') +
      (staff() ? '<a class="btn btn-ghost btn-sm" href="#/admin">لوحة الإدارة</a>' : '') +
      '</div></details></section>';
  }

  async function render() {
    if (isHome()) {
      try {
        var u = null; try { u = JSON.parse(localStorage.getItem('mcode.user') || 'null'); } catch (e) {}
        var staff = u && (u.role === 'admin' || u.role === 'teacher');
        location.replace(staff ? '#/admin' : '#/courses');
        return;
      } catch (e) {}
    }
    if (!isHome()) { try { document.body.classList.remove('mc-home2'); } catch (e) {} return; }
    draw();
    await load();
    if (isHome()) draw();
    var n = 0;
    var t = setInterval(function () {
      if (!isHome() || n++ > 12) { clearInterval(t); return; }
      if (!document.getElementById('mcHome2')) draw();
    }, 400);
  }

  window.addEventListener('hashchange', function () { setTimeout(render, 250); setTimeout(render, 1100); });
  setTimeout(render, 800);
})();
