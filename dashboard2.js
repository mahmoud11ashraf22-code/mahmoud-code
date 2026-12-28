/* MAHMOUD CODE — student dashboard (#/dashboard): stats, skills, badges, shortcuts */
(function () {
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  var me = null, prog = null, busy = false, meErr = false, progErr = false;

  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function app() { return document.getElementById('app'); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function hash() { return (location.hash || '#/').slice(2).split('?')[0]; }
  function isDash() { return hash() === 'dashboard'; }
  function money(n) { return Number(n || 0).toLocaleString('en-US'); }

  (function css() {
    var st = document.createElement('style');
    st.textContent = '#mcDash .d-bar{height:7px;border-radius:7px;background:rgba(255,255,255,.09);overflow:hidden;margin-top:6px}' +
      '#mcDash .d-bar i{display:block;height:100%;border-radius:7px;background:linear-gradient(90deg,#7c5cff,#22e1ff)}' +
      'body.mc-dash #app > *:not(#mcDash){display:none!important}';
    document.head.appendChild(st);
  })();

  async function get(path) {
    var r = await fetch(API + path, { headers: token() ? { authorization: 'Bearer ' + token() } : {} });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  }
  var retrying = false;
  async function load() {
    if ((me && prog) || busy || !token()) return;
    if ((meErr || progErr) && !retrying) return;   /* فشل قبل كده: نستنى المستخدم يدوس «جرّب تاني» */
    busy = true;
    try { me = await get('/me'); meErr = false; } catch (e) { me = null; meErr = true; }
    try { prog = (await get('/me/progress')).lessons || {}; progErr = false; } catch (e) { prog = {}; progErr = true; }
    busy = false;
  }

  function draw() {
    var a = app();
    if (!a) return;
    try { document.body.classList.add('mc-dash'); } catch (e) {}
    var u = (me && (me.user || (me.data && me.data.user))) || {};
    var done = Object.keys(prog || {}).filter(function (k) { return prog[k] && prog[k].status === 'completed'; }).length;
    var badges = (me && (me.badges || (me.data && me.data.badges))) || [];
    var lvl = u.level || 1, lvlName = u.level_name || '', nextXp = u.next_level_xp || 0, xp = u.xp || 0;
    var pct = nextXp ? Math.min(100, Math.round(xp * 100 / nextXp)) : 0;
    var tracks = (window.CURRICULUM || []).map(function (t) {
      var ls = t.lessons || [];
      var d = ls.filter(function (l) { return prog && prog[l.id] && prog[l.id].status === 'completed'; }).length;
      return { id: t.id, title: t.title || t.id, d: d, n: ls.length, pct: ls.length ? Math.round(d * 100 / ls.length) : 0 };
    }).filter(function (t) { return t.n; }).sort(function (x, y) { return y.pct - x.pct; });

    a.innerHTML = '<section class="sec" style="padding-top:12px" id="mcDash">' +
      '<div class="sec-head"><div><h1 style="margin:0;font-size:clamp(20px,5vw,26px)">لوحة الطالب</h1>' +
      '<p class="crumb" style="margin:6px 0 0">' + esc(u.name || '') + (lvlName ? ' · ' + esc(lvlName) : '') + '</p></div>' +
      '<a class="btn btn-ghost btn-sm" href="#/courses">الكورسات</a></div>' +
      ((meErr || progErr) ? '<div class="card" style="border-color:rgba(248,113,113,.45)"><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">' +
        '<div style="flex:1;min-width:180px"><b style="font-size:15px">مش قادر أجيب بياناتك دلوقتي</b>' +
        '<div class="crumb" style="margin:4px 0 0">يمكن النت قطع. الأرقام تحت مش ظاهرة لحد ما الاتصال يرجع.</div></div>' +
        '<button class="btn btn-primary btn-sm" data-dretry="1">جرّب تاني</button></div></div>' : '') +
      '<div class="card"><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">' +
      '<div style="flex:1;min-width:150px"><div class="crumb">المستوى ' + (meErr ? '—' : lvl) + '</div>' +
      '<div style="font-weight:800;font-size:16px">' + (meErr ? '—' : xp + ' XP' + (nextXp ? ' <span style="font-weight:400;color:var(--muted);font-size:12.5px">من ' + nextXp + '</span>' : '')) + '</div>' +
      '<div class="d-bar">' + (pct > 0 ? '<i style="width:' + pct + '%"></i>' : '') + '</div></div>' +
      '<div class="stat" style="min-width:96px"><b>' + (progErr ? '—' : done) + '</b><span>درس مكتمل</span></div>' +
      '<div class="stat" style="min-width:96px"><b>' + (meErr ? '—' : (u.streak && u.streak.count != null ? u.streak.count : 0)) + '</b><span>يوم ستريك</span></div>' +
      '</div></div>' +
      '<div class="sec-head" style="margin-top:18px"><div><h3 style="margin:0">مهاراتك</h3><p class="crumb" style="margin:4px 0 0">أعلى 5 مسارات في التقدم</p></div>' +
      '<a class="btn btn-ghost btn-sm" href="#/roadmap">كل المسارات</a></div>' +
      '<div class="card">' + (progErr ? '<div class="crumb">مش قادر أجيب تقدمك دلوقتي — جرّب تاني بعد شوية.</div>' : tracks.slice(0, 5).map(function (t) {
        return '<div style="border-top:1px solid var(--line);padding:9px 0">' +
          '<div style="display:flex;justify-content:space-between;gap:8px;font-size:14px"><b>' + esc(t.title) + '</b><span class="crumb">' + t.d + '/' + t.n + '</span></div>' +
          '<div class="d-bar">' + (t.pct > 0 ? '<i style="width:' + t.pct + '%"></i>' : '') + '</div></div>';
      }).join('') || '<div class="crumb">لسه مفيش تقدم — ابدأ من الكورسات.</div>') + '</div>' +
      '<div class="sec-head" style="margin-top:18px"><div><h3 style="margin:0">إنجازاتك</h3></div></div>' +
      '<div class="card">' + (badges.length
        ? '<div style="display:flex;gap:8px;flex-wrap:wrap">' + badges.map(function (b) {
            var name = typeof b === 'string' ? b : (b.title || b.name || '');
            return '<span class="pill" style="background:rgba(124,92,255,.16);color:#c9b8ff">' + esc(name) + '</span>';
          }).join('') + '</div>'
        : '<div class="crumb">أول شارة بتيجي مع أول درس تخلصه.</div>') + '</div>' +
      '<div class="sec-head" style="margin-top:18px"><div><h3 style="margin:0">روابط سريعة</h3></div></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
      ['#/wallet|المحفظة', '#/certificate|شهاداتي', '#/courses/referrals|الإحالات والخصم', '#/courses/orders|طلباتي', '#/account|إعدادات الحساب'].map(function (s) {
        var p = s.split('|');
        return '<a class="btn btn-ghost btn-sm" href="' + p[0] + '">' + p[1] + '</a>';
      }).join('') + '</div></section>';

    var rb = a.querySelector('[data-dretry]');
    if (rb) rb.addEventListener('click', function () {
      meErr = false; progErr = false; me = null; prog = null; retrying = true;
      rb.disabled = true; rb.textContent = 'بجيب…';
      draw();
      load().then(function () { retrying = false; if (isDash()) draw(); });
    });
  }

  async function render() {
    if (!isDash()) { try { document.body.classList.remove('mc-dash'); } catch (e) {} return; }
    draw();
    await load();
    if (isDash()) draw();
    var n = 0;
    var t = setInterval(function () {
      if (!isDash() || n++ > 12) { clearInterval(t); return; }
      if (!document.getElementById('mcDash')) draw();
    }, 400);
  }

  window.addEventListener('hashchange', function () { setTimeout(render, 250); setTimeout(render, 1100); });
  setTimeout(render, 900);
  if (window.mcRoute) window.mcRoute('dashboard', render);
})();
