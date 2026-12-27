/* MAHMOUD CODE — module 16: virtual classroom (real 9k contract) */
(function () {
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  var timers = [];
  var gen = 0;
  var seenMsgByClass = {};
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
  function hhmm(s) { return s ? String(s).slice(11, 16) : ''; }

  /* ---------- group lobby: pick/create a classroom ---------- */
  async function renderLobby(groupId) {
    stopAll();
    var app = document.getElementById('app');
    if (!token()) { toast('سجّل دخول عشان تدخل الفصل', 'err'); location.hash = '#/account'; return; }
    app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="card">بجيب فصول المجموعة…</div></section>';
    var g;
    try { g = await api('/groups/' + encodeURIComponent(groupId)); }
    catch (e) {
      app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="card" style="text-align:center;padding:30px"><h3>مش قادر أفتح المجموعة</h3><p style="color:var(--muted)">' + esc(e.message) + '</p><a class="btn btn-ghost btn-sm" href="#/groups">المجموعات</a></div></section>';
      return;
    }
    var group = g.group || {}, rooms = g.rooms || [], members = g.members || [];
    var classes = g.classrooms || group.classrooms || [];
    app.innerHTML = '<section class="sec" style="padding-top:28px">' +
      '<div class="sec-head"><div><h2>فصول: ' + esc(group.name) + '</h2><p>' + (group.joined ? 'اختار فصل أو افتح واحد جديد.' : 'انضم للمجموعة الأول عشان تفتح فصل.') + '</p></div>' +
      '<a class="btn btn-ghost btn-sm" href="#/group/' + esc(groupId) + '">المجموعة</a></div>' +
      (classes.length ? '<div class="grid g2">' + classes.map(function (c) {
        return '<div class="card"><div style="display:flex;gap:10px;align-items:center"><div style="flex:1"><h3 style="margin:0">' + esc(c.title) + '</h3>' +
          '<div class="crumb">' + (c.status === 'open' ? 'مفتوح' : 'مقفول') + ' · ' + (c.present_count || 0) + ' حاضر</div></div>' +
          '<a class="btn btn-primary btn-sm" href="#/classroom/' + esc(c.id) + '">ادخل</a></div></div>';
      }).join('') + '</div>' : '<div class="card" style="text-align:center;padding:28px"><h3>مفيش فصول لسه</h3><p style="color:var(--muted)">افتح أول فصل وابدأ مع ' + members.length + ' عضو.</p></div>') +
      (group.joined ? '<div class="card" style="margin-top:14px"><div class="crumb">افتح فصل جديد</div>' +
        '<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><input id="clsTitle" placeholder="اسم الفصل" style="flex:1;min-width:150px;background:#0a0a14;border:1px solid var(--line);border-radius:10px;padding:9px;color:#eee">' +
        '<button class="btn btn-primary btn-sm" id="clsNew">افتح</button></div><div id="clsMsg" style="margin-top:8px;font-size:13px"></div></div>' : '') +
      '</section>';
    var nb = document.getElementById('clsNew');
    if (nb) nb.onclick = async function () {
      nb.disabled = true;
      try {
        var r = await api('/groups/' + encodeURIComponent(groupId) + '/classrooms', { method: 'POST', body: { title: document.getElementById('clsTitle').value.trim() || 'فصل افتراضي' } });
        location.hash = '#/classroom/' + (r.classroom && r.classroom.id);
      } catch (e) { document.getElementById('clsMsg').style.color = '#f87171'; document.getElementById('clsMsg').textContent = e.message; nb.disabled = false; }
    };
  }

  /* ---------- classroom ---------- */
  async function renderRoom(classId) {
    stopAll();
    var my = ++gen;
    var app = document.getElementById('app');
    var me = user() || {};
    var state = null, lastSeq = 0, boardVersion = 0, canvas, ctx, color = '#ffffff', drawing = false, lastPt = null;
    app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="card">بدخل الفصل…</div></section>';
    try { await api('/classrooms/' + encodeURIComponent(classId) + '/join', { method: 'POST', body: {} }); } catch (e) { }
    if (my !== gen) return;
    try { state = await api('/classrooms/' + encodeURIComponent(classId)); }
    catch (e) {
      app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="card" style="text-align:center;padding:30px"><h3>مش قادر أدخل الفصل</h3><p style="color:var(--muted)">' + esc(e.code === 'classroom_closed' ? 'الفصل مقفول.' : e.message) + '</p><a class="btn btn-ghost btn-sm" href="#/groups">المجموعات</a></div></section>';
      return;
    }
    if (my !== gen) return;
    var c = state.classroom || {}, board = state.board || {}, parts = c.participants || [];
    lastSeq = 0;
    boardVersion = 0;

    app.innerHTML = '<section class="sec" style="padding-top:28px">' +
      '<div class="sec-head"><div><h2>' + esc(c.title) + '</h2><p>' + (c.status === 'open' ? 'مفتوح' : 'مقفول') + ' · المضيف ' + esc((c.host && c.host.name) || '') + ' · ' + (c.present_count || 0) + ' حاضر</p></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn btn-ghost btn-sm" href="#/class/' + esc(c.group_id) + '">فصول المجموعة</a>' +
      (c.is_host ? (c.status === 'open' ? '<button class="btn btn-ghost btn-sm" id="cClose">اقفل</button>' : '<button class="btn btn-primary btn-sm" id="cOpen">افتح</button>') : '') +
      '<button class="btn btn-ghost btn-sm" id="cLeave">خروج</button></div></div>' +
      '<div class="grid g2" style="margin-bottom:14px">' +
        '<div class="card"><div class="crumb">المشاركين (' + parts.length + ')</div><div style="margin-top:8px;max-height:120px;overflow:auto">' +
          parts.map(function (p) {
            return '<div style="display:flex;gap:8px;align-items:center;padding:4px 0;font-size:12.5px"><span style="flex:1">' + esc(p.name) + (p.role === 'host' ? ' <span class="crumb">· مضيف</span>' : '') + (p.id === me.id ? ' <span class="crumb">· أنت</span>' : '') + '</span>' +
              (p.present ? '<span style="color:#4ade80;font-size:11px">حاضر</span>' : '<span class="crumb">غايب</span>') +
              (c.is_host && p.role !== 'host' ? '<button class="btn btn-ghost btn-sm" data-kick="' + esc(p.id) + '">طرد</button>' : '') + '</div>';
          }).join('') + '</div></div>' +
        '<div class="card"><div class="crumb">الحالة</div>' +
          '<div style="margin-top:8px;font-size:13px">نسخة السبورة: <b id="cVer">' + (board.version || 0) + '</b></div>' +
          '<div class="crumb" style="margin-top:4px">الشات والسبورة بيتحدّثوا كل 2.5 ثانية.</div>' +
          (c.is_host ? '<button class="btn btn-ghost btn-sm" style="margin-top:10px" id="cClear">امسح السبورة للكل</button>' : '') + '</div>' +
      '</div>' +
      '<div class="grid g2">' +
        '<div class="card"><div class="crumb">السبورة</div>' +
          '<canvas id="cBoard" style="width:100%;height:300px;touch-action:none;background:#0b0b14;border:1px solid var(--line);border-radius:12px;margin-top:10px"></canvas>' +
          '<div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap;align-items:center">' +
            ['#ffffff', '#22e1ff', '#7c5cff', '#ff5ea8', '#4ade80'].map(function (cc) {
              return '<button class="btn btn-ghost btn-sm" data-col="' + cc + '" style="width:26px;height:26px;padding:0;background:' + cc + ';border-radius:7px"></button>';
            }).join('') +
            '<input id="cText" placeholder="نص على السبورة" style="flex:1;min-width:110px;background:#0a0a14;border:1px solid var(--line);border-radius:8px;padding:7px;color:#eee;font-size:12.5px">' +
            '<button class="btn btn-ghost btn-sm" id="cAddText">ضيف نص</button></div></div>' +
        '<div class="card"><div class="crumb">الشات</div>' +
          '<div id="cMsgs" style="height:220px;overflow:auto;display:flex;flex-direction:column;gap:6px;margin-top:10px"></div>' +
          '<div style="display:flex;gap:8px;margin-top:10px"><input id="cMsg" placeholder="اكتب رسالة…" style="flex:1;background:#0a0a14;border:1px solid var(--line);border-radius:10px;padding:9px;color:#eee"><button class="btn btn-primary btn-sm" id="cSend">ابعت</button></div>' +
          '<div id="cErr" style="margin-top:6px;font-size:12.5px;color:#f87171"></div></div>' +
      '</div></section>';

    /* board setup */
    canvas = document.getElementById('cBoard');
    ctx = canvas.getContext('2d');
    function fit() {
      var r = canvas.getBoundingClientRect();
      var dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round(r.width * dpr);
      canvas.height = Math.round(r.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 2.4;
    }
    fit();
    window.addEventListener('resize', fit);

    function applyOps(ops) {
      (ops || []).forEach(function (o) {
        if (o.version && o.version <= boardVersion && o.version !== 0) return;
        if (o.version) boardVersion = Math.max(boardVersion, o.version);
        var p = o.payload || {};
        if (o.op === 'draw') {
          var pts = p.points || [];
          ctx.strokeStyle = p.color || '#fff';
          ctx.beginPath();
          pts.forEach(function (pt, i) { if (i === 0) ctx.moveTo(pt[0], pt[1]); else ctx.lineTo(pt[0], pt[1]); });
          ctx.stroke();
        } else if (o.op === 'text') {
          ctx.fillStyle = p.color || '#fff';
          ctx.font = '14px system-ui, sans-serif';
          ctx.textAlign = p.rtl ? 'right' : 'left';
          ctx.fillText(String(p.text || ''), p.x || 10, p.y || 20);
          ctx.textAlign = 'left';
        } else if (o.op === 'clear') {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
      });
    }
    applyOps(board.ops || []);
    boardVersion = Math.max(boardVersion, board.version || 0);

    var pending = [];
    function flush() {
      if (!pending.length) return;
      var ops = pending.slice(0, 50); pending = [];
      api('/classrooms/' + encodeURIComponent(classId) + '/board', { method: 'POST', body: { ops: ops } })
        .then(function (r) { boardVersion = Math.max(boardVersion, r.board_version || boardVersion); var l = document.getElementById('cVer'); if (l) l.textContent = boardVersion; })
        .catch(function (e) {
          var el = document.getElementById('cErr');
          if (el) el.textContent = e.code === 'not_host' ? 'المسح للمضيف بس' : e.code === 'classroom_closed' ? 'الفصل مقفول' : e.message;
        });
    }
    timers.push(setInterval(flush, 1200));

    var stroke = [];
    function pt(ev) {
      var r = canvas.getBoundingClientRect();
      var t = ev.touches ? ev.touches[0] : ev;
      return [Math.round(t.clientX - r.left), Math.round(t.clientY - r.top)];
    }
    function down(ev) { ev.preventDefault(); drawing = true; stroke = [pt(ev)]; lastPt = stroke[0]; }
    function move(ev) {
      if (!drawing) return;
      ev.preventDefault();
      var p = pt(ev);
      stroke.push(p);
      ctx.strokeStyle = color; ctx.beginPath(); ctx.moveTo(lastPt[0], lastPt[1]); ctx.lineTo(p[0], p[1]); ctx.stroke();
      lastPt = p;
    }
    function up() {
      if (!drawing) return;
      drawing = false;
      if (stroke.length > 1) pending.push({ op: 'draw', payload: { points: stroke, color: color } });
      stroke = [];
    }
    canvas.addEventListener('mousedown', down); canvas.addEventListener('mousemove', move); window.addEventListener('mouseup', up);
    canvas.addEventListener('touchstart', down, { passive: false }); canvas.addEventListener('touchmove', move, { passive: false }); canvas.addEventListener('touchend', up);
    app.querySelectorAll('[data-col]').forEach(function (b) { b.onclick = function () { color = b.dataset.col; }; });

    var addText = document.getElementById('cAddText');
    if (addText) addText.onclick = function () {
      var t = document.getElementById('cText').value.trim();
      if (!t) return;
      var w = canvas.getBoundingClientRect().width || 320;
      var x = Math.max(90, Math.round(w - 20)), y = 40 + Math.floor(Math.random() * 200);
      ctx.fillStyle = color; ctx.font = '14px system-ui, sans-serif'; ctx.textAlign = 'right';
      ctx.fillText(t, x, y); ctx.textAlign = 'left';
      pending.push({ op: 'text', payload: { x: x, y: y, text: t, color: color, rtl: true } });
      document.getElementById('cText').value = '';
    };

    var clearBtn = document.getElementById('cClear');
    if (clearBtn) clearBtn.onclick = function () {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pending.push({ op: 'clear', payload: {} });
    };

    /* host + membership actions */
    var closeB = document.getElementById('cClose'), openB = document.getElementById('cOpen');
    if (closeB) closeB.onclick = async function () { try { await api('/classrooms/' + encodeURIComponent(classId) + '/close', { method: 'POST', body: {} }); renderRoom(classId); } catch (e) { toast(e.message, 'err'); } };
    if (openB) openB.onclick = async function () { try { await api('/classrooms/' + encodeURIComponent(classId) + '/open', { method: 'POST', body: {} }); renderRoom(classId); } catch (e) { toast(e.message, 'err'); } };
    document.getElementById('cLeave').onclick = async function () {
      try { await api('/classrooms/' + encodeURIComponent(classId) + '/leave', { method: 'POST', body: {} }); } catch (e) { }
      location.hash = '#/class/' + c.group_id;
    };
    app.querySelectorAll('[data-kick]').forEach(function (b) {
      b.onclick = async function () {
        try { await api('/classrooms/' + encodeURIComponent(classId) + '/members/' + encodeURIComponent(b.dataset.kick) + '/kick', { method: 'POST', body: {} }); toast('اتطرد', 'ok'); renderRoom(classId); }
        catch (e) { toast(e.code === 'cannot_kick_host' ? 'مش ممكن تطرد المضيف' : e.message, 'err'); }
      };
    });

    /* chat */
    var send = document.getElementById('cSend');
    if (send) send.onclick = async function () {
      var inp = document.getElementById('cMsg');
      var v = inp.value.trim();
      if (!v) return;
      try {
        await api('/rooms/' + encodeURIComponent(c.room_id) + '/messages', { method: 'POST', body: { text: v } });
        inp.value = ''; poll();
      } catch (e) { document.getElementById('cErr').textContent = e.code === 'room_closed' ? 'الفصل مقفول.' : e.message; }
    };

    /* events polling */
    var seenMsg = seenMsgByClass[classId] = seenMsgByClass[classId] || {};
    async function poll() {
      if (my !== gen) return;
      try {
        var j = await api('/classrooms/' + encodeURIComponent(classId) + '/events?since=' + lastSeq);
        if (my !== gen) return;
        lastSeq = j.last_seq || lastSeq;
        var host = document.getElementById('cMsgs');
        (j.events || []).forEach(function (ev) {
          if (ev.kind === 'message' && host) {
            var m = ev.payload || {};
            if (m.message_id && seenMsg[m.message_id]) return;
            if (m.message_id) seenMsg[m.message_id] = 1;
            var d = document.createElement('div');
            d.style.cssText = 'padding:7px 9px;border-radius:9px;font-size:12.5px;background:rgba(255,255,255,.05)';
            d.innerHTML = '<div class="crumb">' + esc(m.name || '') + ' · ' + esc(hhmm(ev.created_at || ev.ts)) + '</div>' +
              (m.text ? '<div>' + esc(m.text) + '</div>' : '') +
              (m.code ? '<pre dir="ltr" style="margin:4px 0 0;font-size:11.5px;background:#0a0a14;padding:6px;border-radius:6px;overflow:auto">' + esc(m.code) + '</pre>' : '');
            host.appendChild(d);
            host.scrollTop = host.scrollHeight;
          }
        });
        if (j.board_tail && j.board_tail.length) applyOps(j.board_tail);
        if (j.board_version) { boardVersion = Math.max(boardVersion, j.board_version); var lv = document.getElementById('cVer'); if (lv) lv.textContent = boardVersion; }
      } catch (e) { }
    }
    poll();
    timers.push(setInterval(poll, 2500));
  }

  function handle() {
    var h = (location.hash || '#/').slice(2).split('?')[0];
    var parts = h.split('/');
    if (parts[0] === 'classroom' && parts[1]) return renderRoom(decodeURIComponent(parts[1]));
    if (parts[0] === 'class' && parts[1]) return renderLobby(decodeURIComponent(parts[1]));
    stopAll();
  }
  window.addEventListener('hashchange', function () { [0, 120, 350, 700, 1200, 2000].forEach(function (t) { setTimeout(handle, t); }); });
  setTimeout(function () {
    var nav = document.getElementById('mainnav');
    if (nav && !nav.querySelector('[data-nav="class"]')) {
      var a = document.createElement('a');
      a.href = '#/class/H7ZTVA1KT3X4RA'; a.dataset.nav = 'class'; a.textContent = 'الفصل';
      nav.insertBefore(a, nav.querySelector('[data-nav="pricing"]'));
    }
    [0, 300, 700, 1400, 2200].forEach(function (t) { setTimeout(handle, t); });
  }, 560);
  if (window.mcRoute) { window.mcRoute('class', handle); window.mcRoute('classroom', handle); }
})();
