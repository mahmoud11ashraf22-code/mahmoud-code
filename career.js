/* MAHMOUD CODE — module 08 (part 1): career academy readiness (built on real tracks + skill state) */
(function () {
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  var PATHS = [
    { id: 'frontend', title: 'Frontend Developer', ico: '🎨', tracks: ['html', 'css', 'js', 'react', 'uiux'], note: 'واجهات الويب اللي الناس بتشوفها وتستخدمها.' },
    { id: 'backend', title: 'Backend Developer', ico: '🛠', tracks: ['backend', 'apis', 'databases', 'python'], note: 'السيرفرات وقواعد البيانات والـAPIs.' },
    { id: 'fullstack', title: 'Full Stack Developer', ico: '🧩', tracks: ['html', 'css', 'js', 'react', 'backend', 'apis', 'databases'], note: 'الوش والضهر مع بعض — أكتر مسار مطلوب في السوق.' },
    { id: 'mobile', title: 'Mobile Developer', ico: '📱', tracks: ['mobile', 'js', 'uiux'], note: 'تطبيقات الموبايل من الفكرة للنشر.' },
    { id: 'game', title: 'Game Developer', ico: '🎮', tracks: ['gamedev', 'cpp', 'algorithms'], note: 'محركات الألعاب والمنطق والفيزياء.' },
    { id: 'ai', title: 'AI Developer', ico: '🤖', tracks: ['ai', 'python', 'data', 'algorithms'], note: 'بيانات وموديلات وتطبيقات ذكية.' },
    { id: 'security', title: 'Cybersecurity Fundamentals', ico: '🛡', tracks: ['security', 'apis', 'git'], note: 'أساسيات الحماية وفحص الثغرات.' }
  ];
  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  async function api(p) {
    var r = await fetch(API + p, { headers: token() ? { authorization: 'Bearer ' + token() } : {} });
    var j = await r.json().catch(function () { return {}; });
    if (!r.ok || j.ok === false) throw new Error((j.error && (j.error.message || j.error.code)) || ('HTTP ' + r.status));
    return j;
  }
  function trackTitle(id) {
    var t = (window.CURRICULUM || []).filter(function (x) { return x.id === id; })[0];
    return t ? t.title : id;
  }

  async function render() {
    var app = document.getElementById('app');
    app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="card">بحسب جاهزيتك…</div></section>';
    var nodes = [];
    if (token()) {
      try { var j = await api('/me/skills'); nodes = j.nodes || []; } catch (e) { nodes = []; }
    }
    var byTrack = {};
    nodes.forEach(function (n) {
      var t = byTrack[n.track_id] = byTrack[n.track_id] || { total: 0, mastered: 0, open: [] };
      t.total++;
      if (n.state === 'mastered') t.mastered++;
      if (n.state === 'open') t.open.push(n);
    });
    var rows = PATHS.map(function (p) {
      var total = 0, mastered = 0, nextUp = null, lockedTracks = [];
      p.tracks.forEach(function (tid) {
        var t = byTrack[tid];
        if (!t) return;
        total += t.total; mastered += t.mastered;
        if (!nextUp && t.open.length) nextUp = t.open[0];
        if (t.total && !t.mastered && !t.open.length) lockedTracks.push(tid);
      });
      var pct = total ? Math.round((mastered / total) * 100) : 0;
      return { p: p, total: total, mastered: mastered, pct: pct, next: nextUp };
    }).sort(function (a, b) { return b.pct - a.pct; });

    app.innerHTML = '<section class="sec" style="padding-top:28px">' +
      '<div class="sec-head"><div><h2>أكاديمية المسار المهني</h2><p>7 مسارات تخصصية مبنية على مسارات المنصة الحقيقية — والجاهزية محسوبة من مهاراتك المتقنة.</p></div>' +
      '<a class="btn btn-ghost btn-sm" href="#/skills">شجرة المهارات</a></div>' +
      (token() ? '' : '<div class="card" style="margin-bottom:14px;color:var(--muted);font-size:13px">سجّل دخول عشان نحسب جاهزيتك من مهاراتك الحقيقية. <a href="#/account">تسجيل الدخول</a></div>') +
      '<div class="grid g2">' +
      rows.map(function (r) {
        return '<div class="card"><div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">' +
          '<span style="font-size:20px">' + r.p.ico + '</span>' +
          '<div style="flex:1;min-width:140px"><h3 style="margin:0">' + esc(r.p.title) + '</h3><div class="crumb">' + esc(r.p.note) + '</div></div>' +
          '<b style="font-size:18px">' + r.pct + '%</b></div>' +
          '<div class="bar" style="margin:10px 0"><i style="width:' + r.pct + '%"></i></div>' +
          '<div class="crumb">' + r.mastered + ' من ' + r.total + ' مهارة متقنة</div>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px">' +
            r.p.tracks.map(function (tid) { return '<a class="btn btn-ghost btn-sm" href="#/track/' + esc(tid) + '" style="font-size:11.5px">' + esc(trackTitle(tid)) + '</a>'; }).join('') +
          '</div>' +
          (r.next ? '<div style="margin-top:10px;font-size:12.5px;color:var(--muted)">الخطوة الجاية: ' + esc(r.next.title) + '</div><a class="btn btn-primary btn-sm" style="margin-top:8px" href="#/lesson/' + esc(r.next.skill_id) + '">افتح الدرس</a>' : '') +
          '</div>';
      }).join('') + '</div>' +
      '</section>';
  }

  function handle() {
    var p = (location.hash || '#/').slice(2).split('?')[0].split('/')[0];
    if (p === 'career') render();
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
  if (window.mcRoute) window.mcRoute('career', handle);
})();
