/* MAHMOUD CODE — track details page v2: stages, lesson states, progress, price */
(function () {
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  var prog = null, apiTracks = null, curId = '', busy = false;

  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function app() { return document.getElementById('app'); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function hash() { return (location.hash || '#/').slice(2); }
  function trackId() { var h = hash(); return h.indexOf('track/') === 0 ? decodeURIComponent(h.slice(6).split('?')[0]) : ''; }
  function money(n) { return Number(n || 0).toLocaleString('en-US'); }
  function staff() { return !!(window.mcStaff && window.mcStaff()); }

  (function css() {
    var st = document.createElement('style');
    st.textContent = '#mcTrack .tr-lesson{display:flex;gap:10px;align-items:center;flex-wrap:wrap;border-top:1px solid var(--line);padding:9px 0}' +
      '#mcTrack .tr-bar{height:8px;border-radius:8px;background:rgba(255,255,255,.09);overflow:hidden;margin-top:10px}' +
      '#mcTrack .tr-bar i{display:block;height:100%;border-radius:8px;background:linear-gradient(90deg,#7c5cff,#22e1ff)}' +
      'body.mc-track2 #app > *:not(#mcTrack){display:none!important}';
    document.head.appendChild(st);
  })();

  async function get(path) {
    var r = await fetch(API + path, { headers: token() ? { authorization: 'Bearer ' + token() } : {} });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  }
  async function load() {
    if (prog && apiTracks) return;
    if (busy || !token()) return;
    busy = true;
    try { prog = (await get('/me/progress')).lessons || {}; } catch (e) { prog = {}; }
    try { apiTracks = (await get('/tracks')).tracks || []; } catch (e) { apiTracks = null; }
    busy = false;
  }

  /* الدروس اللي ليها تمرين كود — من الكوريكولم المحلي */
  var practiceSet = null;
  function hasPractice(id) {
    if (!practiceSet) {
      practiceSet = {};
      try {
        (window.CURRICULUM || []).forEach(function (t) {
          (t.lessons || []).forEach(function (l) {
            if (l && (l.task || (l.checks && l.checks.length))) practiceSet[l.id] = true;
          });
        });
      } catch (e) { }
    }
    return !!practiceSet[id];
  }

  function stateOf(id) {
    var p = prog && prog[id];
    if (p && p.status === 'completed') return ['مكتمل', '#4ade80', 'rgba(74,222,128,.16)'];
    if (p && (p.status === 'started' || p.attempts)) return ['قيد التعلم', '#fbbf24', 'rgba(251,191,36,.14)'];
    return ['لسه ما بدأش', '#9aa0b5', 'rgba(255,255,255,.06)'];
  }

  function draw() {
    var a = app();
    if (!a) return;
    var id = trackId();
    /* مسارات السيرفر الجديدة (زي webdesign) مش موجودة في الملفات المحلية — نرجع لسكيولا السيرفر */
    var t = (window.CURRICULUM || []).filter(function (x) { return x.id === id; })[0] ||
            (window.SRV_CURRICULUM || []).filter(function (x) { return x && x.id === id; })[0];
    if (!t) return;
    try { document.body.classList.add('mc-track2'); } catch (e) {}
    var api = (apiTracks || []).filter(function (x) { return x.id === id; })[0] || {};
    var lessons = t.lessons || [];
    var done = lessons.filter(function (l) { return stateOf(l.id)[0] === 'مكتمل'; }).length;
    var total = Number(api.lessons) > 0 ? Number(api.lessons) : lessons.length;
    var pct = total ? Math.round(done * 100 / total) : 0;
    var owned = !!api.owned || staff();
    var price = Number(api.price_egp || 0);
    var size = 5;
    var stages = [];
    for (var i = 0; i < lessons.length; i += size) stages.push(lessons.slice(i, i + size));

    a.innerHTML = '<section class="sec" style="padding-top:10px" id="mcTrack">' +
      '<div class="sec-head"><div><h1 style="margin:0;font-size:clamp(20px,5vw,28px)">' + esc(t.title || id) + '</h1>' +
      '<p class="crumb" style="margin:6px 0 0">' + total + ' درس · ' + done + ' مكتمل · ' + pct + '% · ✏️ ' + lessons.filter(function (l) { return hasPractice(l.id); }).length + ' درس فيه تمرين</p></div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap">' +
      '<a class="btn btn-ghost btn-sm" href="#/courses">الكورسات</a>' +
      (owned ? '' : (price > 0
        ? '<a class="btn btn-primary btn-sm" href="#/courses/pay/' + esc(id) + '">اشترك — ' + money(price) + ' جنيه</a>'
        : '<a class="btn btn-primary btn-sm" href="#/courses">اشترك من صفحة الكورسات</a>')) +
      '</div></div>' +
      '<div class="card">' +
      '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">' +
      '<div style="flex:1;min-width:170px;color:var(--muted);font-size:13.5px;line-height:1.8">' + esc(t.desc || t.subtitle || 'مسار كامل من الصفر — كل درس قصير ومعاه تدريب.') + '</div>' +
      '<span class="pill" style="background:' + (owned ? 'rgba(74,222,128,.16)' : 'rgba(251,191,36,.14)') + ';color:' + (owned ? '#4ade80' : '#fbbf24') + '">' + (owned ? 'مفتوح لك' : 'مقفول · ' + money(price) + ' جنيه') + '</span>' +
      '</div><div class="tr-bar">' + (pct > 0 ? '<i style="width:' + pct + '%"></i>' : '') + '</div></div>' +
      stages.map(function (st, k) {
        return '<div class="card" style="margin-top:12px"><div class="crumb">المرحلة ' + (k + 1) + '</div>' +
          st.map(function (l) {
            var s = stateOf(l.id);
            var open = owned || k === 0 && st.indexOf(l) === 0;
            return '<div class="tr-lesson">' +
              '<span class="pill" style="background:' + s[2] + ';color:' + s[1] + '">' + s[0] + '</span>' +
              '<div style="flex:1;min-width:150px;font-size:14px">' + esc(l.title || l.id) + '<div class="crumb">' + (l.minutes || 6) + ' دقايق</div></div>' +
              (open ? '<a class="btn btn-ghost btn-sm" href="#/lesson/' + esc(l.id) + '">افتح</a>' : '<span class="crumb">مقفول</span>') +
              (open && hasPractice(l.id) ? '<a class="btn btn-ghost btn-sm" href="#/practice/' + esc(l.id) + '" title="اكتب الكود بنفسك واختبر نفسك">✏️ اتمرن</a>' : '') +
              '</div>';
          }).join('') + '</div>';
      }).join('') +
      '</section>';
  }

  async function render() {
    if (!trackId()) { try { document.body.classList.remove('mc-track2'); } catch (e) {} return; }
    draw();
    await load();
    if (trackId()) draw();
    var n = 0;
    var t = setInterval(function () {
      if (!trackId() || n++ > 12) { clearInterval(t); return; }
      if (!document.getElementById('mcTrack')) draw();
    }, 400);
  }

  window.addEventListener('hashchange', function () { setTimeout(render, 250); setTimeout(render, 1100); });
  setTimeout(render, 800);
})();
