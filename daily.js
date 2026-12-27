/* MAHMOUD CODE — module 09: daily challenges on real lessons + XP (API-ready shape) */
(function () {
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  var KEY = 'mc.daily.v1';
  var KINDS = { lesson_complete: 'درس كامل', lessons_count: 'عدد دروس', xp_gain: 'XP' };

  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function today() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return Math.abs(h); }
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || 'null') || {}; } catch (e) { return {}; } }
  function save(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }

  function allLessons() {
    var out = [];
    (window.CURRICULUM || []).forEach(function (t) {
      (t.lessons || []).forEach(function (l) { out.push({ id: l.id, title: l.title, track: t.id, xp: l.xp || 25 }); });
    });
    return out;
  }

  /* progress source: server first, local fallback */
  async function progress() {
    var done = {};
    try { done = (window.Data && Data.state && Data.state.done) || {}; } catch (e) {}
    var xp = 0;
    try { xp = (window.Data && Data.state && Data.state.xp) || 0; } catch (e) {}
    if (token()) {
      try {
        var r = await fetch(API + '/me', { headers: { authorization: 'Bearer ' + token() } });
        var j = await r.json();
        if (j && j.stats) { if (j.stats.xp != null) xp = j.stats.xp; }
        if (j && j.user && j.user.done) done = j.user.done;
      } catch (e) {}
    }
    return { done: done, xp: xp };
  }

  /* local generator: deterministic per day, bound to real lessons */
  function build(pr) {
    var date = today();
    var st = load();
    if (st.date !== date) { st = { date: date, startDone: Object.keys(pr.done || {}).length, startXp: pr.xp || 0, claimed: {} }; save(st); }
    var lessons = allLessons();
    if (!lessons.length) return [];
    var h = hash(date);
    var pick = [lessons[h % lessons.length], lessons[(h >> 3) % lessons.length], lessons[(h >> 7) % lessons.length]];
    var doneCount = Object.keys(pr.done || {}).length;
    var newToday = Math.max(0, doneCount - (st.startDone || 0));
    var xpToday = Math.max(0, (pr.xp || 0) - (st.startXp || 0));
    var list = [
      { id: 'd-' + date + '-1', kind: 'lesson_complete', title: 'خلّص درس «' + pick[0].title + '»', target_ref: pick[0].id, target_value: 1, xp: 20, progress: pr.done[pick[0].id] ? 1 : 0 },
      { id: 'd-' + date + '-2', kind: 'lessons_count', title: 'خلّص درسين النهاردة', target_ref: null, target_value: 2, xp: 35, progress: newToday },
      { id: 'd-' + date + '-3', kind: 'xp_gain', title: 'اجمع 60 XP النهاردة', target_ref: null, target_value: 60, xp: 25, progress: xpToday }
    ];
    list.forEach(function (c) {
      c.done = c.progress >= c.target_value;
      c.claimed = !!(st.claimed && st.claimed[c.id]);
      c.expires_at = date + 'T23:59:59';
    });
    return list;
  }

  async function fromApi() {
    if (!token()) return null;
    try {
      var r = await fetch(API + '/challenges/daily', { headers: { authorization: 'Bearer ' + token() } });
      if (!r.ok) return null;
      var j = await r.json();
      if (j && Array.isArray(j.challenges)) return j.challenges;
    } catch (e) {}
    return null;
  }

  function claimLocal(c) {
    var st = load();
    st.claimed = st.claimed || {};
    if (st.claimed[c.id]) return false;
    st.claimed[c.id] = Date.now();
    save(st);
    if (window.addXp) { try { window.addXp(c.xp); } catch (e) {} }
    else {
      try {
        var s = JSON.parse(localStorage.getItem('mcode.v1') || '{}');
        s.xp = (s.xp || 0) + c.xp;
        localStorage.setItem('mcode.v1', JSON.stringify(s));
      } catch (e) {}
    }
    return true;
  }

  async function render() {
    var app = document.getElementById('app');
    if (!app) return;
    app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="card"><span class="loader"></span> بجيب تحدي النهاردة…</div></section>';
    var pr = await progress();
    var api = await fromApi();
    var list = api || build(pr);
    var doneN = list.filter(function (c) { return c.done; }).length;
    var earned = list.filter(function (c) { return c.claimed; }).reduce(function (a, c) { return a + (c.xp || 0); }, 0);
    var isApi = !!api;

    app.innerHTML = '<section class="sec" style="padding-top:28px">' +
      '<div class="sec-head"><div><h2>تحدي النهاردة 🎯</h2><p>' + (isApi ? 'تحديات اليوم من السيرفر — ' : 'تحديات مبنية على دروسك الحقيقية — ') +
      doneN + ' من ' + list.length + ' خلصوا' + (earned ? ' · ' + earned + ' XP مكسوبة' : '') + '</p></div>' +
      '<a class="btn btn-ghost btn-sm" href="#/leaderboard">الترتيب</a></div>' +
      (list.length ? '<div class="grid g2">' + list.map(function (c) {
        var pct = Math.min(100, Math.round((c.progress / c.target_value) * 100));
        var col = c.done ? '#4ade80' : '#7c5cff';
        return '<div class="card" style="display:flex;flex-direction:column;gap:8px">' +
          '<div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start">' +
            '<div><div class="crumb">' + KINDS[c.kind] + '</div><div style="font-size:14.5px;margin-top:4px">' + esc(c.title) + '</div></div>' +
            '<span class="pill" style="white-space:nowrap">+' + c.xp + ' XP</span></div>' +
          '<div style="height:8px;background:rgba(255,255,255,.08);border-radius:6px;overflow:hidden"><i style="display:block;height:100%;width:' + pct + '%;background:' + col + '"></i></div>' +
          '<div class="crumb">' + c.progress + ' / ' + c.target_value + '</div>' +
          (c.target_ref ? '<a class="btn btn-ghost btn-sm" href="#/lesson/' + esc(c.target_ref) + '">افتح الدرس</a>' : '') +
          (c.done ? (c.claimed
            ? '<span class="crumb" style="color:#4ade80">استلمت الـXP ✓</span>'
            : '<button class="btn btn-primary btn-sm" data-claim="' + esc(c.id) + '" data-xp="' + c.xp + '">استلم ' + c.xp + ' XP</button>')
            : '<span class="crumb">لسه ما خلصش</span>') +
        '</div>';
      }).join('') + '</div>'
        : '<div class="card" style="text-align:center;padding:30px"><h3>مفيش تحدي متاح</h3><p style="color:var(--muted);font-size:13px">الدروس لسه بتتحمّل — جرّب تحديث الصفحة.</p></div>') +
      '<p class="crumb" style="margin-top:14px">' + (isApi ? 'التقدّم بيتحسب على السيرفر.' : 'التقدّم محسوب على الجهاز من دروسك و XP بتاعك، وبيتبدّل بتحديات السيرفر أول ما الـAPI يوصل.') + '</p>' +
      '</section>';

    app.querySelectorAll('[data-claim]').forEach(function (b) {
      b.onclick = async function () {
        var c = list.filter(function (x) { return x.id === b.dataset.claim; })[0];
        if (!c) return;
        if (isApi && token()) {
          try {
            var r = await fetch(API + '/challenges/' + encodeURIComponent(c.id) + '/claim', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token() }, body: '{}' });
            var j = await r.json();
            if (j && j.ok) { if (window.toast) toast('استلمت ' + (j.xp_awarded || c.xp) + ' XP ✓', 'ok'); render(); return; }
          } catch (e) {}
        }
        if (claimLocal(c)) { if (window.toast) toast('استلمت ' + c.xp + ' XP ✓', 'ok'); render(); }
        else if (window.toast) toast('استلمتها قبل كده', 'err');
      };
    });
  }

  if (window.mcRoute) window.mcRoute('daily', render);
  window.addEventListener('hashchange', function () { setTimeout(function () { if ((location.hash || '').indexOf('#/daily') === 0) render(); }, 140); });
  setTimeout(function () {
    var nav = document.getElementById('mainnav');
    if (nav && !nav.querySelector('[data-nav="daily"]')) {
      var a = document.createElement('a');
      a.href = '#/daily'; a.dataset.nav = 'daily'; a.textContent = 'تحدي اليوم';
      var anchor = nav.querySelector('[data-nav="challenges"]');
      if (anchor && anchor.nextSibling) nav.insertBefore(a, anchor.nextSibling); else nav.appendChild(a);
    }
  }, 700);
})();
