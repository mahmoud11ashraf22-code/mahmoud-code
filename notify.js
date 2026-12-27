/* MAHMOUD CODE — module 18: notifications (bell, center, settings) */
(function () {
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  var TYPES = [
    ['lesson_new', 'درس جديد'], ['achievement', 'الإنجازات'], ['forum_reply', 'ردود المنتدى'],
    ['answer_accepted', 'أفضل إجابة'], ['challenge', 'التحديات'], ['community', 'المجموعات والغرف'], ['admin', 'إشعارات إدارية']
  ];
  var available = null;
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
    if (r.status === 404) { var e404 = new Error('not_found'); e404.code = 'not_found'; e404.missing = true; throw e404; }
    var j = await r.json().catch(function () { return {}; });
    if (!r.ok || j.ok === false) {
      var e = new Error((j.error && (j.error.message || j.error.code)) || ('HTTP ' + r.status));
      e.code = (j.error && j.error.code) || '';
      throw e;
    }
    return j;
  }
  function when(s) {
    if (!s) return '';
    var d = new Date(s), diff = (Date.now() - d.getTime()) / 1000;
    if (diff < 60) return 'دلوقتي';
    if (diff < 3600) return Math.floor(diff / 60) + ' دقيقة';
    if (diff < 86400) return Math.floor(diff / 3600) + ' ساعة';
    return Math.floor(diff / 86400) + ' يوم';
  }

  async function probe() {
    if (available !== null) return available;
    if (!token()) return (available = false);
    try { await api('/me/notifications?limit=1'); available = true; }
    catch (e) { available = !e.missing; }
    return available;
  }

  var lastBellAt = 0, bellP = null;
  async function bell(force) {
    var stats = document.getElementById('topstats');
    if (!stats || !token()) return;
    /* the many boot timers used to fire a request each: one network call per 30s */
    if (!force && bellP && Date.now() - lastBellAt < 30000) return bellP;
    lastBellAt = Date.now();
    bellP = bellNow(stats);
    return bellP;
  }
  async function bellNow(stats) {
    var ok = await probe();
    if (!ok) return;
    var chip = stats.querySelector('[data-bell]');
    if (!chip) {
      chip = document.createElement('a');
      chip.href = '#/notifications';
      chip.dataset.bell = '1';
      chip.style.cssText = 'position:relative;display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:10px;background:rgba(255,255,255,.06);text-decoration:none;font-size:15px';
      chip.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0-6 6v3.2L4.2 16h15.6L18 12.2V9a6 6 0 0 0-6-6z"/><path d="M9.6 19a2.4 2.4 0 0 0 4.8 0"/></svg>';
      stats.insertBefore(chip, stats.firstChild);
    }
    try {
      var j = await api('/me/notifications?unread=1&limit=1');
      var unread = (j.unread_count != null ? j.unread_count : (j.unread || 0));
      var badge = chip.querySelector('span');
      if (unread > 0) {
        if (!badge) {
          badge = document.createElement('span');
          badge.style.cssText = 'position:absolute;top:-4px;left:-4px;background:#ff5ea8;color:#fff;font-size:10px;font-weight:800;border-radius:999px;padding:1px 5px';
          chip.appendChild(badge);
        }
        badge.textContent = unread > 9 ? '9+' : String(unread);
      } else if (badge) badge.remove();
    } catch (e) { }
  }

  async function renderCenter(filter) {
    var app = document.getElementById('app');
    if (!localStorage.getItem('mcode.token')) {
      app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="card" style="text-align:center;padding:32px"><div class="crumb">محتاج حساب</div><h3 style="margin:10px 0">الإشعارات بتفتح بعد تسجيل الدخول</h3><p style="color:var(--muted);font-size:13px">سجّل دخول عشان تشوف إشعاراتك — الحساب بيحفظها على السيرفر.</p><div style="display:flex;gap:8px;justify-content:center;margin-top:14px;flex-wrap:wrap"><a class="btn btn-primary btn-sm" href="#/account">دخول / حساب جديد</a><a class="btn btn-ghost btn-sm" href="#/">الرئيسية</a></div></div></section>';
      return;
    }
    app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="card">بجيب إشعاراتك…</div></section>';
    var j;
    try { j = await api('/me/notifications?limit=50' + (filter === 'unread' ? '&unread=1' : '')); }
    catch (e) {
      app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="card" style="text-align:center;padding:30px"><h3>' +
        (!localStorage.getItem('mcode.token') ? 'الإشعارات بتفتح بعد تسجيل الدخول' : e.missing ? 'الإشعارات لسه مش متوصلة' : 'مش قادر أجيب الإشعارات') + '</h3>' +
        '<p style="color:var(--muted)">' + (!localStorage.getItem('mcode.token') ? 'سجّل دخول عشان تشوف إشعاراتك — الحساب بيحفظها على السيرفر.' : e.missing ? 'الخدمة دي هتشتغل أول ما الـAPI بتاعها يوصل — الواجهة جاهزة.' : esc(e.message)) + '</p>' +
        '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><a class="btn btn-primary btn-sm" href="#/account">الحساب</a><button class="btn btn-ghost btn-sm" id="ntRetry">حاول تاني</button></div></div></section>';
      var rb = document.getElementById('ntRetry');
      if (rb) rb.onclick = function () { renderCenter(filter); };
      return;
    }
    var list = j.notifications || j.items || [];
    var unread = j.unread_count != null ? j.unread_count : (j.unread || 0);
    app.innerHTML = '<section class="sec" style="padding-top:28px">' +
      '<div class="sec-head"><div><h2>الإشعارات</h2><p>' + (unread ? unread + ' غير مقروء' : 'كله مقروء') + '</p></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn ' + (filter === 'unread' ? 'btn-primary' : 'btn-ghost') + ' btn-sm" href="#/notifications?f=unread">غير المقروء</a>' +
      '<a class="btn ' + (filter !== 'unread' ? 'btn-primary' : 'btn-ghost') + ' btn-sm" href="#/notifications">الكل</a>' +
      '<button class="btn btn-ghost btn-sm" id="ntRead">علّم الكل مقروء</button>' +
      '<a class="btn btn-ghost btn-sm" href="#/notifications/settings">الإعدادات</a></div></div>' +
      (list.length ? '<div class="card">' + list.map(function (n) {
        var t = n.title || n.text || '';
        return '<div style="display:flex;gap:10px;align-items:flex-start;padding:10px 0;border-top:1px solid var(--line);' + ((n.read || n.read_at) ? 'opacity:.7' : '') + '">' +
          '<span style="font-size:16px">' + (n.icon || '🔔') + '</span>' +
          '<div style="flex:1;min-width:0"><div style="font-size:13.5px">' + (n.link ? '<a href="' + esc(n.link) + '" style="color:inherit">' + esc(t) + '</a>' : esc(t)) + '</div>' +
          (n.body ? '<div class="crumb" style="margin-top:2px">' + esc(String(n.body).slice(0, 140)) + '</div>' : '') +
          '<div class="crumb" style="margin-top:2px">' + esc(when(n.created_at)) + (n.kind ? ' · ' + esc(n.kind) : '') + '</div></div>' +
          (!(n.read || n.read_at) ? '<button class="btn btn-ghost btn-sm" data-read="' + esc(n.id) + '">اقراها</button>' : '') + '</div>';
      }).join('') + '</div>' : '<div class="card" style="text-align:center;padding:30px"><h3>مفيش إشعارات</h3><p style="color:var(--muted)">لما يحصل حاجة جديدة هتلاقيها هنا.</p></div>') +
      '</section>';
    var readAll = document.getElementById('ntRead');
    if (readAll) readAll.onclick = async function () {
      readAll.disabled = true;
      try { await api('/me/notifications/read-all', { method: 'POST', body: {} }); renderCenter(filter); bell(); }
      catch (e) { readAll.disabled = false; toast(e.message, 'err'); }
    };
    app.querySelectorAll('[data-read]').forEach(function (b) {
      b.onclick = async function () {
        b.disabled = true;
        try { await api('/me/notifications/' + encodeURIComponent(b.dataset.read) + '/read', { method: 'POST', body: {} }); renderCenter(filter); bell(); }
        catch (e) { b.disabled = false; }
      };
    });
  }

  async function renderSettings() {
    var app = document.getElementById('app');
    app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="card">بجيب إعداداتك…</div></section>';
    var s = {};
    try { s = (await api('/me/notification-prefs')).prefs || {}; }
    catch (e) {
      if (!e.missing) { app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="card" style="color:#f87171">' + esc(e.message) + '</div></section>'; return; }
      s = {};
    }
    var prefs = s || {};
    app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="sec-head"><div><h2>إعدادات الإشعارات</h2><p>اختار إيه اللي يوصلك.</p></div>' +
      '<a class="btn btn-ghost btn-sm" href="#/notifications">الإشعارات</a></div>' +
      '<div class="card">' + TYPES.map(function (t) {
        var on = prefs[t[0]] !== false;
        return '<div style="display:flex;gap:10px;align-items:center;padding:10px 0;border-top:1px solid var(--line)"><div style="flex:1;font-size:13.5px">' + t[1] + '</div>' +
          '<label style="display:flex;gap:6px;align-items:center"><input type="checkbox" data-type="' + t[0] + '" ' + (on ? 'checked' : '') + '> يوصلك</label></div>';
      }).join('') +
      '<div style="display:flex;gap:8px;margin-top:14px;align-items:center"><button class="btn btn-primary btn-sm" id="ntSave">حفظ</button><span id="ntMsg" style="font-size:13px"></span></div></div></section>';
    document.getElementById('ntSave').onclick = async function () {
      var body = {}, msg = document.getElementById('ntMsg');
      document.querySelectorAll('[data-type]').forEach(function (c) { body[c.dataset.type] = c.checked; });
      this.disabled = true;
      try { await api('/me/notification-prefs', { method: 'PUT', body: { prefs: body } }); msg.style.color = '#4ade80'; msg.textContent = 'اتحفظ ✔'; }
      catch (e) { msg.style.color = '#f87171'; msg.textContent = e.missing ? 'الإعدادات هتشتغل أول ما الـAPI يوصل.' : e.message; }
      this.disabled = false;
    };
  }

  function handle() {
    var h = (location.hash || '#/').slice(2).split('?')[0];
    var parts = h.split('/');
    var f = (location.hash.split('?')[1] || '').indexOf('f=unread') >= 0 ? 'unread' : 'all';
    if (parts[0] === 'notifications' && parts[1] === 'settings') return renderSettings();
    if (parts[0] === 'notifications') return renderCenter(f);
    bell();
  }
  window.addEventListener('hashchange', function () { [0, 120, 350, 700, 1200, 2000, 3000].forEach(function (t) { setTimeout(handle, t); }); });
  function watchStats() {
    var stats = document.getElementById('topstats');
    if (!stats || stats.dataset.bellWatch) return;
    stats.dataset.bellWatch = '1';
    new MutationObserver(function () { if (!stats.querySelector('[data-bell]')) setTimeout(bell, 50); }).observe(stats, { childList: true });
  }
  setTimeout(function () {
    watchStats();
    [0, 600, 1500, 3000].forEach(function (t) { setTimeout(bell, t); });
    [0, 300, 700, 1400, 2200, 3200].forEach(function (t) { setTimeout(handle, t); });
    setInterval(bell, 60000);
  }, 700);
  if (window.mcRoute) { window.mcRoute('notifications', handle); }
})();
