/* MAHMOUD CODE — module 10: community (groups, study rooms, follows) */
(function () {
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  var pollTimers = [];
  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function user() { try { return JSON.parse(localStorage.getItem('mcode.user') || 'null'); } catch (e) { return null; } }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function toast(m, k) { if (window.toast) window.toast(m, k); }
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
  function stopPoll() { pollTimers.forEach(function (t) { clearInterval(t); }); pollTimers = []; }
  function when(s) { return s ? String(s).slice(0, 16).replace('T', ' ') : ''; }

  /* ---------------- groups list ---------------- */
  async function renderGroups() {
    var app = document.getElementById('app');
    if (!token()) { app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="card" style="text-align:center;padding:32px"><div class="crumb">محتاج حساب</div><h3 style="margin:10px 0">المجموعات بتفتح بعد تسجيل الدخول</h3><p style="color:var(--muted);font-size:13px">سجّل دخول أو اعمل حساب، وبعدها تقدر تعمل مجموعة أو تنضم لواحدة.</p><div style="display:flex;gap:8px;justify-content:center;margin-top:14px;flex-wrap:wrap"><a class="btn btn-primary btn-sm" href="#/account">دخول / حساب جديد</a><a class="btn btn-ghost btn-sm" href="#/">الرئيسية</a></div></div></section>'; return; }
    app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="card">بجيب المجموعات…</div></section>';
    var j;
    try { j = await api('/groups?limit=50'); } catch (e) {
      app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="card" style="color:#f87171">' + esc(e.message) + '</div></section>';
      return;
    }
    var groups = j.groups || [];
    var me = !!token();
    app.innerHTML = '<section class="sec" style="padding-top:28px">' +
      '<div class="sec-head"><div><h2>المجموعات</h2><p>مجموعات تخصصية وغرف دراسة — ذاكر مع ناس زيك.</p></div>' +
      '<a class="btn btn-ghost btn-sm" href="#/forum">المنتدى</a></div>' +
      (me ? '<div class="card" style="margin-bottom:14px"><div class="crumb">اعمل مجموعة</div>' +
        '<div class="grid g3" style="gap:10px;margin-top:10px">' +
        '<input id="gName" placeholder="اسم المجموعة" style="background:#0a0a14;border:1px solid var(--line);border-radius:10px;padding:10px;color:#eee">' +
        '<input id="gTopic" placeholder="الموضوع (مثال: js)" style="background:#0a0a14;border:1px solid var(--line);border-radius:10px;padding:10px;color:#eee">' +
        '<input id="gDesc" placeholder="وصف قصير" style="background:#0a0a14;border:1px solid var(--line);border-radius:10px;padding:10px;color:#eee"></div>' +
        '<div style="display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap"><label style="display:flex;gap:6px;align-items:center;font-size:13px"><input type="checkbox" id="gPrivate"> خاصة</label>' +
        '<button class="btn btn-primary btn-sm" id="gCreate">أنشئ</button><span id="gMsg" style="font-size:13px"></span></div></div>'
        : '<div class="card" style="margin-bottom:14px;color:var(--muted);font-size:13px">سجّل دخول عشان تنشئ مجموعة أو تدخل غرفة دراسة. <a href="#/account">تسجيل الدخول</a></div>') +
      (groups.length ? '<div class="grid g2">' + groups.map(function (g) {
        return '<div class="card"><div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><div style="flex:1;min-width:140px">' +
          '<a href="#/group/' + esc(g.id) + '" style="font-size:15px;font-weight:700;color:inherit;text-decoration:none">' + esc(g.name) + '</a>' +
          '<div class="crumb">' + esc(g.description || g.topic || '') + '</div></div>' +
          '<span class="crumb">' + (g.members_count || 0) + ' عضو · ' + (g.rooms_count || 0) + ' غرفة</span></div>' +
          '<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><a class="btn btn-primary btn-sm" href="#/group/' + esc(g.id) + '">افتح</a>' +
          (g.joined ? '<span class="crumb">عضو' + (g.my_role && g.my_role !== 'member' ? ' · ' + esc(g.my_role) : '') + '</span>' : '') + '</div></div>';
      }).join('') + '</div>' : '<div class="card" style="text-align:center;padding:30px"><h3>مفيش مجموعات لسه</h3><p style="color:var(--muted)">أول مجموعة بتفتح الباب — اعمل واحدة وابدأ.</p></div>') +
      '</section>';
    var create = app.querySelector('#gCreate');
    if (create) create.onclick = async function () {
      var msg = app.querySelector('#gMsg'); this.disabled = true;
      try {
        var r = await api('/groups', { method: 'POST', body: {
          name: app.querySelector('#gName').value.trim(),
          topic: app.querySelector('#gTopic').value.trim() || undefined,
          description: app.querySelector('#gDesc').value.trim() || undefined,
          visibility: app.querySelector('#gPrivate').checked ? 'private' : 'public'
        } });
        msg.style.color = '#4ade80'; msg.textContent = 'اتعملت ✔';
        setTimeout(function () { location.hash = '#/group/' + (r.group && r.group.id); }, 600);
      } catch (e) { msg.style.color = '#f87171'; msg.textContent = e.message; this.disabled = false; }
    };
  }

  /* ---------------- group page ---------------- */
  async function renderGroup(id) {
    stopPoll();
    var app = document.getElementById('app');
    if (!token()) { app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="card" style="text-align:center;padding:32px"><div class="crumb">محتاج حساب</div><h3 style="margin:10px 0">المجموعة بتفتح بعد تسجيل الدخول</h3><p style="color:var(--muted);font-size:13px">سجّل دخول أو اعمل حساب عشان تشوف أعضاء المجموعة والغرف.</p><div style="display:flex;gap:8px;justify-content:center;margin-top:14px;flex-wrap:wrap"><a class="btn btn-primary btn-sm" href="#/account">دخول / حساب جديد</a><a class="btn btn-ghost btn-sm" href="#/groups">المجموعات</a></div></div></section>'; return; }
    app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="card">بجيب المجموعة…</div></section>';
    var j;
    try { j = await api('/groups/' + encodeURIComponent(id)); }
    catch (e) {
      app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="card" style="text-align:center;padding:30px"><h3>' +
        (e.code === 'group_private' ? 'المجموعة دي خاصة' : 'مش لاقي المجموعة') + '</h3><p style="color:var(--muted)">' + esc(e.message) + '</p><a class="btn btn-ghost btn-sm" href="#/groups">كل المجموعات</a></div></section>';
      return;
    }
    var g = j.group || {}, members = j.members || [], rooms = j.rooms || [];
    var me = user();
    var isOwner = g.my_role === 'owner';
    app.innerHTML = '<section class="sec" style="padding-top:28px">' +
      '<div class="sec-head"><div><h2>' + esc(g.name) + '</h2><p>' + esc(g.description || g.topic || '') + '</p></div>' +
      '<a class="btn btn-ghost btn-sm" href="#/groups">كل المجموعات</a></div>' +
      '<div class="card" style="margin-bottom:14px"><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">' +
        '<span class="crumb" style="flex:1">' + (g.members_count || members.length) + ' عضو · ' + rooms.length + ' غرفة · ' + (g.visibility === 'private' ? 'خاصة' : 'عامة') + '</span>' +
        (token() ? (g.joined ? '<button class="btn btn-ghost btn-sm" id="gLeave">خروج</button>' : '<button class="btn btn-primary btn-sm" id="gJoin">انضم</button>') : '<a class="btn btn-primary btn-sm" href="#/account">سجّل دخول للانضمام</a>') +
      '</div><div id="gActMsg" style="margin-top:8px;font-size:13px"></div></div>' +
      '<div class="grid g2">' +
        '<div class="card"><div class="crumb">الأعضاء</div><div style="margin-top:8px">' + members.map(function (m) {
          var role = m.role === 'owner' ? 'مالك' : m.role === 'moderator' ? 'مشرف' : 'عضو';
          return '<div style="display:flex;gap:8px;align-items:center;padding:7px 0;border-top:1px solid var(--line);font-size:13px">' +
            '<span style="flex:1">' + (m.username ? '<a href="#/u/' + esc(m.username) + '" style="color:inherit">' + esc(m.name) + '</a>' : esc(m.name)) + '</span>' +
            '<span class="crumb">' + role + '</span>' +
            (isOwner && m.role !== 'owner' ? '<button class="btn btn-ghost btn-sm" data-mod="' + esc(m.id) + '" data-role="' + (m.role === 'moderator' ? 'member' : 'moderator') + '">' + (m.role === 'moderator' ? 'شيل الإشراف' : 'خليه مشرف') + '</button>' : '') +
            '</div>';
        }).join('') + '</div></div>' +
        '<div class="card"><div class="crumb">غرف الدراسة</div>' +
          (rooms.length ? '<div style="margin-top:8px">' + rooms.map(function (r) {
            return '<div style="display:flex;gap:8px;align-items:center;padding:8px 0;border-top:1px solid var(--line);font-size:13px">' +
              '<span style="flex:1">' + esc(r.title) + '<div class="crumb">' + (r.status === 'open' ? 'مفتوحة' : 'مقفولة') + ' · ' + when(r.created_at) + '</div></span>' +
              '<a class="btn btn-ghost btn-sm" href="#/room/' + esc(r.id) + '">ادخل</a></div>';
          }).join('') + '</div>' : '<p style="color:var(--muted);margin:8px 0 0">مفيش غرف لسه.</p>') +
          (g.joined ? '<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><input id="rTitle" placeholder="اسم الغرفة" style="flex:1;min-width:120px;background:#0a0a14;border:1px solid var(--line);border-radius:10px;padding:9px;color:#eee"><button class="btn btn-primary btn-sm" id="rOpen">افتح غرفة</button></div><div id="rMsg" style="margin-top:8px;font-size:13px"></div>' : '') +
        '</div>' +
      '</div></section>';
    var join = app.querySelector('#gJoin'), leave = app.querySelector('#gLeave'), act = app.querySelector('#gActMsg');
    if (join) join.onclick = async function () {
      this.disabled = true;
      try { await api('/groups/' + encodeURIComponent(id) + '/join', { method: 'POST', body: {} }); toast('انضميت', 'ok'); renderGroup(id); }
      catch (e) { act.style.color = '#f87171'; act.textContent = e.message; this.disabled = false; }
    };
    if (leave) leave.onclick = async function () {
      this.disabled = true;
      try { await api('/groups/' + encodeURIComponent(id) + '/leave', { method: 'DELETE' }); toast('خرجت', 'ok'); renderGroup(id); }
      catch (e) { act.style.color = '#f87171'; act.textContent = e.code === 'owner_cannot_leave' ? 'المالك ميقدرش يخرج من مجموعته.' : e.message; this.disabled = false; }
    };
    app.querySelectorAll('[data-mod]').forEach(function (b) {
      b.onclick = async function () {
        try { await api('/groups/' + encodeURIComponent(id) + '/members/' + encodeURIComponent(b.dataset.mod), { method: 'PATCH', body: { role: b.dataset.role } }); renderGroup(id); }
        catch (e) { toast(e.message, 'err'); }
      };
    });
    var open = app.querySelector('#rOpen');
    if (open) open.onclick = async function () {
      var title = app.querySelector('#rTitle').value.trim() || 'غرفة دراسة';
      this.disabled = true;
      try { var r = await api('/groups/' + encodeURIComponent(id) + '/rooms', { method: 'POST', body: { title: title } }); location.hash = '#/room/' + (r.room && r.room.id); }
      catch (e) { app.querySelector('#rMsg').style.color = '#f87171'; app.querySelector('#rMsg').textContent = e.message; this.disabled = false; }
    };
  }

  /* ---------------- study room ---------------- */
  async function renderRoom(id) {
    stopPoll();
    var app = document.getElementById('app');
    app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="card">بفتح الغرفة…</div></section>';
    var since = '';
    var first = true;
    var busy = false, seen = {};
    async function pull() {
      if (busy) return;
      busy = true;
      var j;
      try { j = await api('/rooms/' + encodeURIComponent(id) + (since ? '?since=' + encodeURIComponent(since) : '')); }
      catch (e) {
        busy = false;
        stopPoll();
        app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="card" style="text-align:center;padding:30px"><h3>' +
          (e.code === 'not_a_member' ? 'الغرفة للأعضاء بس' : 'مش لاقي الغرفة') + '</h3><p style="color:var(--muted)">' + esc(e.message) + '</p><a class="btn btn-ghost btn-sm" href="#/groups">المجموعات</a></div></section>';
        return;
      }
      busy = false;
      var room = j.room || {}, msgs = (j.messages || []).filter(function (m) { if (seen[m.id]) return false; seen[m.id] = 1; return true; });
      if (msgs.length) since = msgs[msgs.length - 1].created_at;
      if (first) {
        first = false;
        app.innerHTML = '<section class="sec" style="padding-top:28px">' +
          '<div class="sec-head"><div><h2>' + esc(room.title) + '</h2><p>' + esc((j.group && j.group.name) || '') + ' · ' + (room.status === 'open' ? 'مفتوحة' : 'مقفولة') + '</p></div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn btn-ghost btn-sm" href="#/group/' + esc(room.group_id) + '">المجموعة</a>' +
          (j.can_close && room.status === 'open' ? '<button class="btn btn-ghost btn-sm" id="rmClose">اقفل الغرفة</button>' : '') + '</div></div>' +
          '<div class="card"><div id="rmMsgs" style="max-height:46vh;overflow:auto;display:flex;flex-direction:column;gap:8px"></div>' +
          '<div style="margin-top:12px"><textarea id="rmText" rows="2" placeholder="اكتب رسالة…" style="width:100%;background:#0a0a14;border:1px solid var(--line);border-radius:10px;padding:9px;color:#eee"></textarea>' +
          '<div style="display:flex;gap:8px;margin-top:8px;align-items:center;flex-wrap:wrap"><button class="btn btn-primary btn-sm" id="rmSend">ابعت</button>' +
          '<button class="btn btn-ghost btn-sm" id="rmCodeBtn">ابعت كود</button><span id="rmMsg" style="font-size:13px"></span></div></div></div></section>';
        var close = app.querySelector('#rmClose');
        if (close) close.onclick = async function () {
          try { await api('/rooms/' + encodeURIComponent(id) + '/close', { method: 'POST', body: {} }); toast('الغرفة اتقفلت', 'ok'); renderRoom(id); }
          catch (e) { toast(e.code === 'not_room_host' ? 'الإغلاق للمضيف بس' : e.message, 'err'); }
        };
        var send = app.querySelector('#rmSend');
        send.onclick = function () { sendMsg(false); };
        app.querySelector('#rmCodeBtn').onclick = function () { sendMsg(true); };
        app.querySelector('#rmText').addEventListener('keydown', function (ev) { if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey)) sendMsg(false); });
        async function sendMsg(isCode) {
          var ta = app.querySelector('#rmText');
          var val = ta.value.trim();
          var m = app.querySelector('#rmMsg');
          if (!val) { m.style.color = '#f87171'; m.textContent = 'اكتب حاجة الأول.'; return; }
          try {
            await api('/rooms/' + encodeURIComponent(id) + '/messages', { method: 'POST', body: isCode ? { code: val } : { text: val } });
            ta.value = ''; m.textContent = '';
            pull();
          } catch (e) { m.style.color = '#f87171'; m.textContent = e.code === 'room_closed' ? 'الغرفة مقفولة.' : e.message; }
        }
      }
      var host = document.getElementById('rmMsgs');
      if (!host) return;
      msgs.forEach(function (m) {
        var el = document.createElement('div');
        var mine = user() && m.user && m.user.id === user().id;
        el.style.cssText = 'padding:8px 10px;border-radius:10px;background:' + (mine ? 'rgba(124,92,255,.18)' : 'rgba(255,255,255,.05)') + ';font-size:13px';
        el.innerHTML = '<div class="crumb" style="margin-bottom:3px">' + esc((m.user && m.user.name) || '') + ' · ' + esc(when(m.created_at)) + '</div>' +
          (m.text ? '<div>' + esc(m.text) + '</div>' : '') +
          (m.code ? '<pre dir="ltr" style="margin:6px 0 0;padding:8px;border-radius:8px;background:#0a0a14;overflow:auto;font-size:12px">' + esc(m.code) + '</pre>' : '');
        host.appendChild(el);
        host.scrollTop = host.scrollHeight;
      });
      if (room.status === 'closed') stopPoll();
    }
    await pull();
    pollTimers.push(setInterval(pull, 3000));
  }

  /* ---------------- follows ---------------- */
  async function renderFollows(kind) {
    var app = document.getElementById('app');
    if (!token()) { toast('سجّل دخول الأول', 'err'); location.hash = '#/account'; return; }
    app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="card">بجيب…</div></section>';
    var j;
    try { j = await api('/me/' + kind + '?limit=50'); } catch (e) {
      app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="card" style="color:#f87171">' + esc(e.message) + '</div></section>';
      return;
    }
    var list = j.users || j[kind] || [];
    app.innerHTML = '<section class="sec" style="padding-top:28px">' +
      '<div class="sec-head"><div><h2>' + (kind === 'followers' ? 'متابعينك' : 'اللي بتتابعهم') + '</h2><p>' + list.length + ' شخص</p></div>' +
      '<div style="display:flex;gap:8px"><a class="btn btn-ghost btn-sm" href="#/followers">متابعينك</a><a class="btn btn-ghost btn-sm" href="#/following">اللي بتتابعهم</a></div></div>' +
      (list.length ? '<div class="grid g2">' + list.map(function (u) {
        return '<div class="card" style="display:flex;gap:10px;align-items:center">' +
          '<div style="flex:1"><div style="font-size:14px">' + esc(u.name || '') + '</div><div class="crumb">' + (u.username ? '<bdi dir="ltr">@' + esc(u.username) + '</bdi>' : '') + (u.dev_id ? ' · <bdi dir="ltr">' + esc(u.dev_id) + '</bdi>' : '') + '</div></div>' +
          (u.username ? '<a class="btn btn-ghost btn-sm" href="#/u/' + esc(u.username) + '">الصفحة</a>' : '') + '</div>';
      }).join('') + '</div>' : '<div class="card" style="text-align:center;padding:30px"><h3>لسه فاضي</h3><p style="color:var(--muted)">' + (kind === 'followers' ? 'لما حد يتابعك هيظهر هنا.' : 'تابع مطورين من صفحاتهم العامة.') + '</p></div>') +
      '</section>';
  }

  /* ---------------- forum: accept best answer ---------------- */
  async function injectThread(id) {
    if (!token()) return;
    var j;
    try { j = await api('/forum/threads/' + encodeURIComponent(id)); } catch (e) { return; }
    var t = j.thread || {}, replies = j.replies || [];
    var box = document.getElementById('thBox');
    if (!box) return;
    var me = user() || {};
    var isAuthor = !!((t.author && t.author.id && me.id && t.author.id === me.id) || (t.author_id && me.id && t.author_id === me.id) || (t.user_id && me.id && t.user_id === me.id));
    var nodes = Array.prototype.slice.call(box.querySelectorAll('div[style*="border-bottom"]'));
    nodes.forEach(function (node, i) {
      var rep = replies[i];
      if (!rep) return;
      if (rep.accepted && !node.querySelector('.accTag')) {
        node.style.background = 'rgba(74,222,128,.08)';
        var cr = node.querySelector('.crumb');
        if (cr) {
          var tag = document.createElement('span');
          tag.className = 'accTag';
          tag.style.cssText = 'color:#4ade80;font-size:11px;margin-inline-start:8px';
          tag.textContent = '✔ أفضل إجابة';
          cr.appendChild(tag);
        }
      }
      if (isAuthor && !rep.accepted && !node.querySelector('[data-accept]')) {
        var b = document.createElement('button');
        b.className = 'btn btn-ghost btn-sm';
        b.dataset.accept = rep.id;
        b.textContent = 'اقبل كأفضل إجابة';
        b.style.marginTop = '6px';
        b.onclick = async function () {
          b.disabled = true;
          try {
            var r = await api('/forum/threads/' + encodeURIComponent(id) + '/accept', { method: 'POST', body: { reply_id: rep.id } });
            toast('اتقبلت ✔ +' + (r.xp_awarded || 0) + ' XP لصاحب الرد', 'ok');
            setTimeout(function () { location.hash = '#/forum'; setTimeout(function () { location.hash = '#/thread/' + id; }, 150); }, 700);
          } catch (e) {
            b.disabled = false;
            toast(e.code === 'not_thread_author' ? 'القبول لصاحب الموضوع بس' : e.code === 'reply_not_found' ? 'الرد مش في الموضوع ده' : e.message, 'err');
          }
        };
        node.appendChild(b);
      }
    });
  }

  function handle() {
    var h = (location.hash || '#/').slice(2).split('?')[0];
    var parts = h.split('/');
    if (parts[0] === 'groups') { stopPoll(); return renderGroups(); }
    if (parts[0] === 'group' && parts[1]) { stopPoll(); return renderGroup(decodeURIComponent(parts[1])); }
    if (parts[0] === 'room' && parts[1]) return renderRoom(decodeURIComponent(parts[1]));
    if (parts[0] === 'followers' || parts[0] === 'following') { stopPoll(); return renderFollows(parts[0]); }
    if (parts[0] === 'thread' && parts[1]) {
      var tid = decodeURIComponent(parts[1]);
      var tries = 0;
      pollTimers.push(setInterval(function () {
        tries++;
        injectThread(tid);
        if (tries > 10) stopPoll();
      }, 1200));
      injectThread(tid);
      return;
    }
    stopPoll();
  }
  window.addEventListener('hashchange', function () { [0, 120, 350, 700, 1200, 2000, 3000, 4200].forEach(function (t) { setTimeout(handle, t); }); });
  setTimeout(function () {
    var nav = document.getElementById('mainnav');
    if (nav && !nav.querySelector('[data-nav="groups"]')) {
      var a = document.createElement('a');
      a.href = '#/groups'; a.dataset.nav = 'groups'; a.textContent = 'المجموعات';
      nav.insertBefore(a, nav.querySelector('[data-nav="pricing"]'));
    }
    [0, 300, 700, 1400, 2200, 3200, 4400].forEach(function (t) { setTimeout(handle, t); });
  }, 560);
  if (window.mcRoute) { window.mcRoute('groups', handle); window.mcRoute('group', handle); window.mcRoute('room', handle); window.mcRoute('followers', handle); window.mcRoute('following', handle); }
})();
