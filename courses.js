/* MAHMOUD CODE — module 24: courses store (prices, locked/open, bundle) on GET /v1/tracks */
(function () {
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  var data = null, loading = false, err = '';

  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function app() { return document.getElementById('app'); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function money(n) { return Number(n || 0).toLocaleString('en-US'); }
  function isCourses() { return (location.hash || '').indexOf('#/courses') === 0; }

  async function load(force) {
    if (data && !force) return data;
    if (loading) return null;
    loading = true;
    try {
      var r = await fetch(API + '/tracks', { headers: token() ? { authorization: 'Bearer ' + token() } : {} });
      var j = await r.json();
      if (!r.ok || j.ok === false) throw new Error((j && j.error && j.error.message) || ('HTTP ' + r.status));
      data = j;
      err = '';
    } catch (e) {
      err = e.message || 'مش قادر أجيب الكورسات.';
      data = null;
    }
    loading = false;
    return data;
  }

  function card(t) {
    var owned = !!t.owned;
    var free = !t.price_egp || Number(t.price_egp) <= 0;
    var state = owned ? ['مفتوح لك', '#4ade80', 'rgba(74,222,128,.16)'] : (free ? ['مجاني', '#22e1ff', 'rgba(34,225,255,.14)'] : ['مقفول', '#fbbf24', 'rgba(251,191,36,.14)']);
    var price = owned ? 'مفتوح' : (free ? 'مجاني' : money(t.price_egp) + ' جنيه');
    return '<div class="card" style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-bottom:10px">' +
      '<div style="width:6px;height:44px;border-radius:6px;background:' + esc(t.color || '#6C2BD9') + '"></div>' +
      '<div style="flex:1;min-width:170px">' +
      '<div style="font-size:15px;font-weight:700">' + esc(t.title) + '</div>' +
      '<div class="crumb">' + (t.lessons || 0) + ' درس' + (t.subtitle ? ' · ' + esc(t.subtitle) : '') + '</div></div>' +
      '<span class="pill" style="background:' + state[2] + ';color:' + state[1] + '">' + state[0] + '</span>' +
      '<div style="font-weight:800;font-size:15px;min-width:86px;text-align:left;color:' + (owned || free ? '#4ade80' : '#e9e5ff') + '">' + price + '</div>' +
      (t.preview_lesson_id && !owned ? '<a class="btn btn-ghost btn-sm" href="#/lesson/' + esc(t.preview_lesson_id) + '">درس معاينة</a>' : '') +
      '</div>';
  }

  function draw() {
    if (!isCourses()) return;
    var a = app();
    if (!a) return;
    if (!data && !err) { a.innerHTML = '<section class="sec" style="padding-top:20px"><div class="card">بجيب الكورسات…</div></section>'; return; }
    if (err) { a.innerHTML = '<section class="sec" style="padding-top:20px"><div class="card" style="color:#f87171">' + esc(err) + '</div></section>'; return; }
    var tracks = data.tracks || [];
    var b = data.bundle || {};
    var w = data.wallet || {};
    var total = tracks.reduce(function (s, t) { return s + Number(t.price_egp || 0); }, 0);
    var ownedCount = tracks.filter(function (t) { return t.owned; }).length;
    a.innerHTML = '<section class="sec" style="padding-top:10px">' +
      '<div class="sec-head"><div><h2>الكورسات</h2><p>كل مسار بسعره — بتفتحه بتحويل فودافون كاش على رقم المنصة.</p></div>' +
      '<a class="btn btn-ghost btn-sm" href="#/roadmap">المسارات</a></div>' +
      (b.price_egp ? '<div class="card" style="margin-bottom:14px;border:1px solid rgba(124,92,255,.5);background:linear-gradient(160deg,rgba(124,92,255,.14),rgba(10,10,20,.6))">' +
        '<div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap">' +
        '<div style="flex:1;min-width:180px"><div style="font-size:16px;font-weight:800">' + esc(b.title) + '</div>' +
        '<div class="crumb">' + tracks.length + ' مسار · مجموعهم لوحدهم ' + money(total) + ' جنيه</div></div>' +
        '<div style="text-align:center"><div style="font-size:26px;font-weight:900;color:#a78bfa">' + money(b.price_egp) + '<span style="font-size:13px;font-weight:400;color:var(--muted)"> جنيه</span></div>' +
        '<div class="crumb">سعر الإطلاق</div></div></div></div>' : '') +
      (token() ? '<div class="crumb" style="margin-bottom:10px">مفتوح لك: ' + ownedCount + ' من ' + tracks.length + '</div>' : '<div class="crumb" style="margin-bottom:10px">سجّل دخول عشان تشوف اللي مفتوح لك وتشترك.</div>') +
      tracks.map(card).join('') +
      (w.number ? '<div class="card" style="margin-top:14px"><div class="crumb">التحويل</div><p style="margin:6px 0 0;font-size:13.5px">فودافون كاش على <b style="font-family:var(--mono);direction:ltr">' + esc(w.number) + '</b>' + (w.name ? ' (' + esc(w.name) + ')' : '') + ' — وبعد التحويل افتح المسار وسجّل رقمك، والإدارة بتفعّله.</p></div>' : '') +
      '</section>';
  }

  async function render() {
    if (!isCourses()) return;
    if (!data) { draw(); await load(false); }
    if (isCourses()) draw();
  }

  function addNav() {
    var nav = document.getElementById('mainnav');
    if (!nav || nav.querySelector('[data-nav="courses"]')) return;
    var a = document.createElement('a');
    a.href = '#/courses'; a.dataset.nav = 'courses'; a.textContent = 'الكورسات';
    var before = nav.querySelector('[data-nav="exams"]') || nav.querySelector('[data-nav="forum"]');
    nav.insertBefore(a, before || null);
  }

  window.addEventListener('hashchange', function () { setTimeout(function () { addNav(); render(); }, 200); setTimeout(render, 900); });
  setTimeout(function () { addNav(); render(); }, 700);
  if (window.mcRoute) window.mcRoute('courses', render);
  window.__mcCourses = { reload: function () { data = null; return render(); } };
})();
