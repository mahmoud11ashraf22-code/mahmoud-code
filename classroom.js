/* MAHMOUD CODE — module 16: virtual classroom (group session + chat + board) */
(function () {
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  var timers = [];
  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function user() { try { return JSON.parse(localStorage.getItem('mcode.user') || 'null'); } catch (e) { return null; } }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function toast(m, k) { if (window.toast) window.toast(m, k); }
  function stopAll() { timers.forEach(function (t) { clearInterval(t); }); timers = []; }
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
  function when(s) { return s ? String(s).slice(11, 16) : ''; }

  async function renderClass(groupId) {
    stopAll();
    var app = document.getElementById('app');
    if (!token()) { toast('سجّل دخول عشان تدخل الفصل', 'err'); location.hash = '#/account'; return; }
    app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="card">بجهّز الفصل…</div></section>';
    var g;
    try { g = await api('/groups/' + encodeURIComponent(groupId)); }
    catch (e) {
      app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="card" style="text-align:center;padding:30px"><h3>مش قادر أفتح الفصل</h3><p style="color:var(--muted)">' + esc(e.message) + '</p><a class="btn btn-ghost btn-sm" href="#/groups">المجموعات</a></div></section>';
      return;
    }
    var group = g.group || {}, members = g.members || [], rooms = (g.rooms || []).filter(function (r) { return r.status === 'open'; });
    var me = user() || {};
    var isHost = group.my_role === 'owner' || group.my_role === 'moderator';
    var room = rooms[0] || null;

    app.innerHTML = '<section class="sec" style="padding-top:28px">' +
      '<div class="sec-head"><div><h2>فصل: ' + esc(group.name) + '</h2><p>' + (room ? 'الفصل مفتوح — ' + esc(room.title) : 'مفيش جلسة مفتوحة') + ' · ' + members.length + ' مشارك</p></div>' +
      '<a class="btn btn-ghost btn-sm" href="#/group/' + esc(groupId) + '">المجموعة</a></div>' +
      '<div class="grid g3" style="margin-bottom:14px">' +
        '<div class="card" style="text-align:center"><div class="crumb">حالة الفصل</div><h3 style="margin:6px 0 0">' + (room ? 'شغّال' : 'مقفول') + '</h3>' +
          (isHost ? (room ? '<button class="btn btn-ghost btn-sm" style="margin-top:8px" id="clsClose">اقفل الجلسة</button>' : '<button class="btn btn-primary btn-sm" style="margin-top:8px" id="clsOpen">افتح فصل</button>') : '') + '</div>' +
        '<div class="card"><div class="crumb">المشاركين (' + members.length + ')</div><div style="margin-top:8px;max-height:110px;overflow:auto">' +
          members.slice(0, 12).map(function (m) {
            return '<div style="font-size:12.5px;padding:3px 0">' + esc(m.name) + (m.role === 'owner' ? ' <span class="crumb">· مضيف</span>' : m.role === 'moderator' ? ' <span class="crumb">· مشرف</span>' : '') + (m.id === me.id ? ' <span class="crumb">· أنت</span>' : '') + '</div>';
          }).join('') + '</div></div>' +
        '<div class="card"><div class="crumb">أدوات</div><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">' +
          '<button class="btn btn-ghost btn-sm" id="clsSave">احفظ السبورة</button>' +
          '<button class="btn btn-ghost btn-sm" id="clsClear">امسح السبورة</button></div>' +
          '<div class="crumb" style="margin-top:8px">السبورة محلية على جهازك لحد ما يوصل API مزامنة السبورة.</div></div>' +
      '</div>' +
      '<div class="grid g2">' +
        '<div class="card"><div class="crumb">السبورة</div>' +
          '<canvas id="clsBoard" style="width:100%;height:320px;touch-action:none;background:#0b0b14;border:1px solid var(--line);border-radius:12px;margin-top:10px"></canvas>' +
          '<div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap;align-items:center">' +
          ['#ffffff', '#22e1ff', '#7c5cff', '#ff5ea8', '#4ade80'].map(function (c) {
            return '<button class="btn btn-ghost btn-sm" data-col="' + c + '" style="width:28px;height:28px;padding:0;background:' + c + ';border-radius:8px"></button>';
          }).join('') +
          '<button class="btn btn-ghost btn-sm" data-col="#0b0b14">ممحاة</button>' +
          '<span class="crumb">ارسم بالماوس أو بإصبعك</span></div></div>' +
        '<div class="card"><div class="crumb">الشات' + (room ? '' : ' (افتح فصل الأول)') + '</div>' +
          '<div id="clsMsgs" style="height:220px;overflow:auto;display:flex;flex-direction:column;gap:6px;margin-top:10px"></div>' +
          (room ? '<div style="display:flex;gap:8px;margin-top:10px"><input id="clsText" placeholder="اكتب…" style="flex:1;background:#0a0a14;border:1px solid var(--line);border-radius:10px;padding:9px;color:#eee"><button class="btn btn-primary btn-sm" id="clsSend">ابعت</button></div>' : '') +
        '</div>' +
      '</div></section>';

    /* open / close session */
    var open = document.getElementById('clsOpen');
    if (open) open.onclick = async function () {
      open.disabled = true;
      try { var r = await api('/groups/' + encodeURIComponent(groupId) + '/rooms', { method: 'POST', body: { title: 'فصل افتراضي' } }); renderClass(groupId); }
      catch (e) { open.disabled = false; toast(e.message, 'err'); }
    };
    var close = document.getElementById('clsClose');
    if (close) close.onclick = async function () {
      close.disabled = true;
      try { await api('/rooms/' + encodeURIComponent(room.id) + '/close', { method: 'POST', body: {} }); toast('الجلسة اتقفلت', 'ok'); renderClass(groupId); }
      catch (e) { close.disabled = false; toast(e.code === 'not_room_host' ? 'الإغلاق للمضيف بس' : e.message, 'err'); }
    };

    /* board */
    var canvas = document.getElementById('clsBoard');
    var ctx = canvas.getContext('2d');
    var color = '#ffffff', drawing = false, last = null;
    function fit() {
      var r = canvas.getBoundingClientRect();
      var dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round(r.width * dpr);
      canvas.height = Math.round(r.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 2.5;
    }
    fit();
    window.addEventListener('resize', fit);
    function pos(ev) {
      var r = canvas.getBoundingClientRect();
      var t = ev.touches ? ev.touches[0] : ev;
      return { x: t.clientX - r.left, y: t.clientY - r.top };
    }
    function start(ev) { ev.preventDefault(); drawing = true; last = pos(ev); }
    function move(ev) {
      if (!drawing) return;
      ev.preventDefault();
      var p = pos(ev);
      ctx.strokeStyle = color;
      ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(p.x, p.y); ctx.stroke();
      last = p;
    }
    function end() { drawing = false; }
    canvas.addEventListener('mousedown', start); canvas.addEventListener('mousemove', move);
    window.addEventListener('mouseup', end);
    canvas.addEventListener('touchstart', start, { passive: false });
    canvas.addEventListener('touchmove', move, { passive: false });
    canvas.addEventListener('touchend', end);
    app.querySelectorAll('[data-col]').forEach(function (b) {
      b.onclick = function () { color = b.dataset.col; };
    });
    document.getElementById('clsClear').onclick = function () { ctx.clearRect(0, 0, canvas.width, canvas.height); };
    document.getElementById('clsSave').onclick = function () {
      var a = document.createElement('a');
      a.href = canvas.toDataURL('image/png');
      a.download = 'board-' + Date.now() + '.png';
      a.click();
    };

    /* chat */
    if (room) {
      var since = '', seen = {}, busy = false;
      var pull = async function () {
        if (busy) return; busy = true;
        try {
          var j = await api('/rooms/' + encodeURIComponent(room.id) + (since ? '?since=' + encodeURIComponent(since) : ''));
          busy = false;
          var msgs = (j.messages || []).filter(function (m) { if (seen[m.id]) return false; seen[m.id] = 1; return true; });
          if (msgs.length) since = msgs[msgs.length - 1].created_at;
          var host = document.getElementById('clsMsgs');
          if (!host) { stopAll(); return; }
          msgs.forEach(function (m) {
            var d = document.createElement('div');
            var mine = m.user && m.user.id === me.id;
            d.style.cssText = 'padding:7px 9px;border-radius:9px;font-size:12.5px;background:' + (mine ? 'rgba(124,92,255,.18)' : 'rgba(255,255,255,.05)');
            d.innerHTML = '<div class="crumb">' + esc((m.user && m.user.name) || '') + ' · ' + esc(when(m.created_at)) + '</div>' + (m.text ? '<div>' + esc(m.text) + '</div>' : '') + (m.code ? '<pre dir="ltr" style="margin:4px 0 0;font-size:11.5px;background:#0a0a14;padding:6px;border-radius:6px;overflow:auto">' + esc(m.code) + '</pre>' : '');
            host.appendChild(d);
            host.scrollTop = host.scrollHeight;
          });
        } catch (e) { busy = false; }
      };
      pull();
      timers.push(setInterval(pull, 3000));
      var send = document.getElementById('clsSend');
      if (send) send.onclick = async function () {
        var inp = document.getElementById('clsText');
        var v = inp.value.trim();
        if (!v) return;
        try { await api('/rooms/' + encodeURIComponent(room.id) + '/messages', { method: 'POST', body: { text: v } }); inp.value = ''; pull(); }
        catch (e) { toast(e.code === 'room_closed' ? 'الجلسة اتقفلت' : e.message, 'err'); }
      };
    }
  }

  function handle() {
    var h = (location.hash || '#/').slice(2).split('?')[0];
    var parts = h.split('/');
    if (parts[0] === 'class' && parts[1]) return renderClass(decodeURIComponent(parts[1]));
    stopAll();
  }
  window.addEventListener('hashchange', function () { [0, 120, 350, 700, 1200, 2000].forEach(function (t) { setTimeout(handle, t); }); });
  setTimeout(function () {
    var nav = document.getElementById('mainnav');
    if (nav && !nav.querySelector('[data-nav="class"]')) {
      var a = document.createElement('a');
      a.href = '#/class/'; a.dataset.nav = 'class'; a.textContent = 'الفصل';
      nav.insertBefore(a, nav.querySelector('[data-nav="pricing"]'));
    }
    [0, 300, 700, 1400, 2200].forEach(function (t) { setTimeout(handle, t); });
  }, 560);
  if (window.mcRoute) window.mcRoute('class', handle);
})();
