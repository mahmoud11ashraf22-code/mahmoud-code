/* MAHMOUD CODE — module 04: skill tree (built from the real curriculum + server progress) */
(function () {
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function localDone() { try { return JSON.parse(localStorage.getItem('mcode.v1') || '{}').done || {}; } catch (e) { return {}; } }
  async function api(p) {
    var r = await fetch(API + p, { headers: token() ? { authorization: 'Bearer ' + token() } : {} });
    var j = await r.json().catch(function () { return {}; });
    if (!r.ok || j.ok === false) throw new Error((j.error && (j.error.message || j.error.code)) || ('HTTP ' + r.status));
    return j;
  }

  function tree() {
    var done = localDone();
    return (window.CURRICULUM || []).filter(function (t) { return t.id !== 'challenges'; }).map(function (t) {
      var lessons = t.lessons || [];
      var nodes = lessons.map(function (l, i) {
        var isDone = !!done[l.id];
        var prevDone = i === 0 ? true : !!done[lessons[i - 1].id];
        var state = isDone ? 'mastered' : (prevDone ? 'open' : 'locked');
        return { id: l.id, title: l.title, i: i, state: state };
      });
      var mastered = nodes.filter(function (n) { return n.state === 'mastered'; }).length;
      return {
        id: t.id, title: t.title, ico: t.ico || '✦', color: t.color || '#7c5cff',
        nodes: nodes, mastered: mastered, total: nodes.length,
        pct: nodes.length ? Math.round((mastered / nodes.length) * 100) : 0
      };
    });
  }

  async function render() {
    var app = document.getElementById('app');
    var t = tree();
    var done = localDone();
    var allNodes = [];
    t.forEach(function (g) { g.nodes.forEach(function (n) { allNodes.push({ g: g, n: n }); }); });
    var masteredCount = allNodes.filter(function (x) { return x.n.state === 'mastered'; }).length;
    var next = allNodes.filter(function (x) { return x.n.state === 'open'; })[0];
    var online = !!token();
    if (online) {
      try {
        var pr = await api('/me/progress');
        var serverDone = (pr.lessons || {});
        allNodes.forEach(function (x) {
          var rec = serverDone[x.n.id];
          if (rec && (rec.status === 'completed' || rec.completed_at)) x.n.state = 'mastered';
        });
        masteredCount = allNodes.filter(function (x) { return x.n.state === 'mastered'; }).length;
        t.forEach(function (g) {
          g.mastered = g.nodes.filter(function (n) { return n.state === 'mastered'; }).length;
          g.pct = g.total ? Math.round((g.mastered / g.total) * 100) : 0;
        });
        next = allNodes.filter(function (x) { return x.n.state === 'open'; })[0];
      } catch (e) { /* guest: local progress only */ }
    }
    var pctAll = allNodes.length ? Math.round((masteredCount / allNodes.length) * 100) : 0;

    app.innerHTML = '<section class="sec" style="padding-top:28px">' +
      '<div class="sec-head"><div><h2>شجرة المهارات</h2><p>كل درس عقدة — بتفتح لما اللي قبلها يتقفل. اتقانها = خلاص الدرس واختباره.</p></div>' +
      '<a class="btn btn-ghost btn-sm" href="#/roadmap">المسارات</a></div>' +
      '<div class="grid g3" style="margin-bottom:14px">' +
        '<div class="card" style="text-align:center"><div class="crumb">مهارات متقنة</div><h3 style="margin:6px 0 0">' + masteredCount + ' من ' + allNodes.length + ' عقدة</h3><div class="bar" style="margin-top:8px"><i style="width:' + pctAll + '%"></i></div></div>' +
        '<div class="card"><div class="crumb">الخطوة الجاية</div>' + (next
          ? '<div style="font-size:14px;margin-top:8px">' + esc(next.n.title) + '</div><div class="crumb">' + esc(next.g.title) + '</div><a class="btn btn-primary btn-sm" style="margin-top:10px" href="#/lesson/' + esc(next.n.id) + '">افتح الدرس</a>'
          : '<p style="color:var(--muted);margin:8px 0 0">خلصت كل العقد المتاحة 🎉</p>') + '</div>' +
        '<div class="card"><div class="crumb">إزاي بتتقن مهارة</div><p style="color:var(--muted);font-size:13px;margin:8px 0 0">خلّص الدرس (وتحقّق من الكود) وبعده اختبار الدرس — العقدة بتتحول لـ«متقنة».</p></div>' +
      '</div>' +
      t.map(function (g) {
        return '<div class="card" style="margin-bottom:12px">' +
          '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><span style="font-size:18px">' + g.ico + '</span>' +
          '<a href="#/track/' + g.id + '" style="flex:1;font-size:14.5px;font-weight:700;color:inherit;text-decoration:none">' + esc(g.title) + '</a>' +
          '<span class="crumb">' + g.mastered + ' من ' + g.total + '</span>' +
          '<div class="bar" style="width:100px;margin:0"><i style="width:' + g.pct + '%"></i></div></div>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px">' +
          g.nodes.map(function (n) {
            var c = n.state === 'mastered' ? ['#4ade80', '✔'] : n.state === 'open' ? ['#22e1ff', '▶'] : ['#3a3a4a', '🔒'];
            var tag = n.state === 'locked' ? 'span' : 'a';
            var href = n.state === 'locked' ? '' : ' href="#/lesson/' + esc(n.id) + '"';
            return '<' + tag + href + ' title="' + esc(n.title) + '" style="display:inline-flex;align-items:center;gap:5px;padding:5px 9px;border-radius:9px;font-size:11.5px;text-decoration:none;color:' + (n.state === 'locked' ? 'var(--muted)' : '#eee') + ';background:' + (n.state === 'mastered' ? 'rgba(74,222,128,.14)' : n.state === 'open' ? 'rgba(34,225,255,.14)' : 'rgba(255,255,255,.04)') + ';border:1px solid ' + c[0] + '33">' + c[1] + ' ' + (n.i + 1) + '</' + tag + '>';
          }).join('') + '</div></div>';
      }).join('') +
      '</section>';
  }

  function handle() {
    var p = (location.hash || '#/').slice(2).split('?')[0].split('/')[0];
    if (p === 'skills') render();
  }
  window.addEventListener('hashchange', function () { [0, 120, 350, 700, 1200, 2000, 3000, 4200].forEach(function (t) { setTimeout(handle, t); }); });
  setTimeout(function () {
    var nav = document.getElementById('mainnav');
    if (nav && !nav.querySelector('[data-nav="skills"]')) {
      var a = document.createElement('a');
      a.href = '#/skills'; a.dataset.nav = 'skills'; a.textContent = 'شجرة المهارات';
      nav.insertBefore(a, nav.querySelector('[data-nav="pricing"]'));
    }
    [0, 300, 700, 1400, 2200, 3200, 4400].forEach(function (t) { setTimeout(handle, t); });
  }, 560);
  if (window.mcRoute) window.mcRoute('skills', handle);
})();
