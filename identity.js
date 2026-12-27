/* MAHMOUD CODE — module 01: developer identity (own profile + public page) */
(function () {
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  var LEVELS = [0, 120, 300, 600, 1000, 1600, 2400];
  var NAMES = ['مبتدئ', 'متعلم', 'ممارس', 'محترف', 'خبير', 'مهندس', 'أسطورة'];
  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function user() { try { return JSON.parse(localStorage.getItem('mcode.user') || 'null'); } catch (e) { return null; } }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function money(n) { return Number(n || 0).toLocaleString('en-US'); }
  async function api(p, o) {
    o = o || {};
    var r = await fetch(API + p, {
      method: o.method || 'GET',
      headers: Object.assign({ 'content-type': 'application/json' }, token() ? { authorization: 'Bearer ' + token() } : {}),
      body: o.body ? JSON.stringify(o.body) : undefined
    });
    if (r.status === 404) return null;
    var j = await r.json().catch(function () { return {}; });
    if (!r.ok || j.ok === false) throw new Error((j.error && (j.error.message || j.error.code)) || ('HTTP ' + r.status));
    return j;
  }
  function levelOf(xp) {
    var lv = 1, name = NAMES[0], next = LEVELS[1];
    for (var i = 0; i < LEVELS.length; i++) if (xp >= LEVELS[i]) { lv = i + 1; name = NAMES[i]; next = LEVELS[i + 1] || null; }
    var base = LEVELS[lv - 1] || 0;
    var pct = next ? Math.min(100, Math.round(((xp - base) / (next - base)) * 100)) : 100;
    return { lv: lv, name: name, next: next, pct: pct };
  }
  function initials(name) {
    var parts = String(name || '؟').trim().split(/\s+/);
    return (parts[0] || '؟').slice(0, 1) + (parts[1] ? parts[1].slice(0, 1) : '');
  }
  function localDone() { try { return JSON.parse(localStorage.getItem('mcode.v1') || '{}').done || {}; } catch (e) { return {}; } }

  async function gather() {
    var me = null, prof = null, certs = null;
    if (token()) {
      try { me = await api('/me'); } catch (e) { me = null; }
      try { prof = await api('/me/profile'); } catch (e) { prof = null; }
      try { var c = await api('/me/certificates'); certs = (c && (c.certificates || c.items)) || null; } catch (e) { certs = null; }
    }
    return { me: me, prof: prof, certs: certs };
  }

  function card(d, opts) {
    opts = opts || {};
    var me = d.me || {}, prof = d.prof || {}, u = user() || {};
    var name = prof.name || u.name || (me.user && me.user.name) || 'طالب MAHMOUD CODE';
    var xp = (me.xp != null ? me.xp : (me.stats && me.stats.xp)) || 0;
    var lv = levelOf(xp);
    var st = me.stats || {};
    var streak = (me.streak && (me.streak.count || me.streak.current)) || 0;
    var best = (me.streak && (me.streak.best || me.streak.longest)) || 0;
    var done = localDone();
    var lessons = st.lessons_completed != null ? st.lessons_completed : Object.keys(done).length;
    var certificates = st.certificates != null ? st.certificates : (d.certs ? d.certs.length : 0);
    var badges = me.badges || [];
    var tracks = (window.CURRICULUM || []).filter(function (t) { return t.id !== 'challenges'; }).map(function (t) {
      var ls = t.lessons || [];
      var dd = ls.filter(function (l) { return done[l.id]; }).length;
      return { id: t.id, title: t.title, ico: t.ico || '✦', d: dd, n: ls.length, pct: ls.length ? Math.round((dd / ls.length) * 100) : 0 };
    }).filter(function (t) { return t.n; }).sort(function (a, b) { return b.pct - a.pct; });
    var links = prof.links || {};
    var bio = prof.bio || '';

    return '<div class="card" style="padding:0;overflow:hidden;margin-bottom:14px">' +
      '<div style="height:110px;background:linear-gradient(120deg,#5b3fd6,#22e1ff 55%,#ff5ea8)"></div>' +
      '<div style="padding:0 18px 18px;margin-top:-34px;display:flex;gap:14px;align-items:flex-end;flex-wrap:wrap">' +
        '<div style="width:74px;height:74px;border-radius:20px;display:grid;place-items:center;font-weight:900;font-size:22px;color:#0a0a12;background:linear-gradient(135deg,#22e1ff,#7c5cff 60%,#ff5ea8);box-shadow:0 8px 24px rgba(0,0,0,.45)">' + esc(initials(name)) + '</div>' +
        '<div style="flex:1;min-width:180px">' +
          '<h2 style="margin:0 0 4px">' + esc(name) + '</h2>' +
          '<div class="crumb">' + (prof.username ? '@' + esc(prof.username) : 'هوية المطوّر') + (prof.dev_id ? ' · ' + esc(prof.dev_id) : '') + ' · ' + esc(lv.name) + '</div>' +
        '</div>' +
        (opts.edit ? '<a class="btn btn-ghost btn-sm" href="#/achievements">الإنجازات</a>' : '') +
      '</div>' +
      (bio ? '<p style="padding:0 18px;color:var(--muted);font-size:13.5px;margin:0 0 10px">' + esc(bio) + '</p>' : '') +
      '<div style="padding:0 18px 16px">' +
        '<div style="display:flex;align-items:center;gap:10px;font-size:12.5px;color:var(--muted)"><span>' + xp + ' XP</span><div class="bar" style="flex:1;margin:0"><i style="width:' + lv.pct + '%"></i></div><span>' + (lv.next ? 'باقي ' + (lv.next - xp) + ' XP' : 'أعلى مستوى') + '</span></div>' +
        '<div class="grid g4" style="margin-top:14px">' +
          '<div class="stat" style="text-align:center"><b>' + lessons + '</b><span>درس مكتمل</span></div>' +
          '<div class="stat" style="text-align:center"><b>' + streak + '</b><span>ستريك (أفضل ' + best + ')</span></div>' +
          '<div class="stat" style="text-align:center"><b>' + certificates + '</b><span>شهادة</span></div>' +
          '<div class="stat" style="text-align:center"><b>' + badges.length + '</b><span>شارة</span></div>' +
        '</div>' +
        ((links.github || links.linkedin || links.site) ? '<div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">' +
          (links.github ? '<a class="btn btn-ghost btn-sm" href="' + esc(links.github) + '" target="_blank" rel="noopener">GitHub</a>' : '') +
          (links.linkedin ? '<a class="btn btn-ghost btn-sm" href="' + esc(links.linkedin) + '" target="_blank" rel="noopener">LinkedIn</a>' : '') +
          (links.site ? '<a class="btn btn-ghost btn-sm" href="' + esc(links.site) + '" target="_blank" rel="noopener">الموقع</a>' : '') +
        '</div>' : '') +
      '</div></div>' +
      '<div class="card" style="margin-bottom:14px"><div class="crumb">المهارات والمسارات</div>' +
        (tracks.length ? '<div style="margin-top:10px">' + tracks.slice(0, 8).map(function (t) {
          return '<div style="display:flex;align-items:center;gap:8px;padding:6px 0;border-top:1px solid var(--line)"><span style="width:20px">' + t.ico + '</span>' +
            '<a href="#/track/' + t.id + '" style="flex:1;font-size:13px;color:inherit;text-decoration:none">' + esc(t.title) + '</a>' +
            '<div class="bar" style="width:90px;margin:0"><i style="width:' + t.pct + '%"></i></div><span style="font-size:11.5px;color:var(--muted);width:52px;text-align:left">' + t.d + '/' + t.n + '</span></div>';
        }).join('') + '</div>' : '<p style="color:var(--muted);margin:8px 0 0">لسه مفيش تقدم مسجل.</p>') +
      '</div>';
  }

  async function renderProfile() {
    var app = document.getElementById('app');
    if (!token()) {
      app.innerHTML = '<section class="sec" style="padding-top:30px"><div class="card" style="text-align:center;padding:34px"><h3>سجّل دخولك عشان تشوف هويتك</h3><p style="color:var(--muted)">الهوية بتجمع XP ومستواك وشهاداتك وإنجازاتك.</p><a class="btn btn-primary btn-sm" href="#/account">تسجيل الدخول</a></div></section>';
      return;
    }
    app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="sec-head"><div><h2>هويتي</h2><p>كل حاجة عنك في مكان واحد — من بياناتك الحقيقية.</p></div><div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn btn-ghost btn-sm" href="#/insights">تحليلاتي</a><a class="btn btn-ghost btn-sm" href="#/card">كارت المهارات</a></div></div><div id="idBox"><div class="card">بجمع بياناتك…</div></div></section>';
    var box = app.querySelector('#idBox');
    var d = await gather();
    var prof = d.prof || {};
    var share = '';
    if (prof.username) {
      var url = location.origin + location.pathname + '#/u/' + prof.username;
      share = '<div class="card" style="margin-top:14px"><div class="crumb">صفحتك العامة</div>' +
        '<p style="color:var(--muted);font-size:13px;margin:8px 0 10px">أي حد يفتح اللينك ده يشوف مهاراتك وشهاداتك (حسب إعدادات الخصوصية).</p>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><a class="btn btn-primary btn-sm" href="#/u/' + esc(prof.username) + '">افتح صفحتي</a>' +
        '<button class="btn btn-ghost btn-sm" id="cpPub">انسخ اللينك</button></div></div>';
    }
    box.innerHTML = card(d, { edit: true }) + share;
    var cp = box.querySelector('#cpPub');
    if (cp) cp.onclick = function () { try { navigator.clipboard.writeText(location.origin + location.pathname + '#/u/' + prof.username); if (window.toast) window.toast('اتنسخ', 'ok'); } catch (e) {} };
  }

  async function renderPublic(handle) {
    var app = document.getElementById('app');
    var d = { me: null, prof: null };
    var own = user();
    var pub = null;
    try { pub = await api('/u/' + encodeURIComponent(handle)); } catch (e) { pub = null; }
    if (pub) d.prof = pub.profile || pub; 
    if (!pub && token() && (own && (own.username === handle || (d.prof && d.prof.username === handle)))) d = await gather();
    if (!d.prof && !(token() && own)) {
      app.innerHTML = '<section class="sec" style="padding-top:30px"><div class="card" style="text-align:center;padding:34px"><h3>الصفحة دي مش متاحة</h3><p style="color:var(--muted)">مفيش مطوّر بالاسم @' + esc(handle) + ' — أو الصفحة مش منشورة.</p><a class="btn btn-ghost btn-sm" href="#/">الرئيسية</a></div></section>';
      return;
    }
    app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="sec-head"><div><h2>@' + esc(handle) + '</h2><p>صفحة مطوّر على MAHMOUD CODE.</p></div><a class="btn btn-ghost btn-sm" href="#/">الرئيسية</a></div>' + card(d, {}) + '</section>';
  }

  function handle() {
    var h = (location.hash || '#/').slice(2).split('?')[0];
    var parts = h.split('/');
    if (parts[0] === 'profile') return renderProfile();
    if (parts[0] === 'u' && parts[1]) return renderPublic(decodeURIComponent(parts[1]));
  }
  window.addEventListener('hashchange', function () { [0, 120, 350, 700, 1200, 2000, 3000, 4200].forEach(function (t) { setTimeout(handle, t); }); });
  setTimeout(function () {
    var nav = document.getElementById('mainnav');
    if (nav && !nav.querySelector('[data-nav="profile"]')) {
      var a = document.createElement('a');
      a.href = '#/profile'; a.dataset.nav = 'profile'; a.textContent = 'هويتي';
      nav.insertBefore(a, nav.querySelector('[data-nav="pricing"]'));
    }
    [0, 300, 700, 1400, 2200, 3200, 4400].forEach(function (t) { setTimeout(handle, t); });
  }, 560);
  if (window.mcRoute) { window.mcRoute('profile', handle); window.mcRoute('u', handle); }
})();

setTimeout(function(){document.title="ID:"+(window.__mcRoutes?Object.keys(window.__mcRoutes).join(","):"none")},600);
