/* MAHMOUD CODE — admin student balances (#/admin-balance). Additive page: search a student, add credit, see movements. */
(function () {
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  var st = { q: '', list: null, sel: null, student: null, tx: [], flash: '', err: '', reqId: '', reqKey: '' };

  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function app() { return document.getElementById('app'); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function money(n) { return Number(n || 0).toLocaleString('en-US'); }
  function hash() { return (location.hash || '#/').slice(2).split('?')[0]; }
  function isPage() { return hash() === 'admin-balance'; }
  function staff() { try { if (window.mcStaff) return !!window.mcStaff(); } catch (e) {}
    try { var u = JSON.parse(localStorage.getItem('mcode.user') || '{}'); return u.role === 'admin' || u.role === 'teacher'; } catch (e) { return false; } }
  function uuid() {
    try { if (window.crypto && crypto.randomUUID) return crypto.randomUUID(); } catch (e) {}
    return 'req-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  }
  function fmtDate(v) {
    try { var d = new Date(v); if (isNaN(d.getTime())) return String(v);
      var p = function (n) { return (n < 10 ? '0' : '') + n; };
      return p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + d.getFullYear() + ' · ' + p(d.getHours()) + ':' + p(d.getMinutes());
    } catch (e) { return String(v); }
  }

  var KIND = { topup: 'إيداع', purchase: 'شراء كورس', refund: 'إضافة رصيد', adjustment: 'خصم' };

  (function css() {
    var s = document.createElement('style');
    s.textContent = 'body.mc-bal #app > *:not(#mcBal){display:none!important}' +
      '#mcBal .bal-row{display:flex;gap:10px;align-items:center;flex-wrap:wrap;border-top:1px solid var(--line);padding:9px 0;cursor:pointer}' +
      '#mcBal .bal-row:hover{background:rgba(124,92,255,.10)}' +
      '#mcBal .bal-in{background:#0a0a14;border:1px solid var(--line);border-radius:10px;padding:9px 11px;color:#fff;font-size:14px}';
    document.head.appendChild(s);
  })();

  async function call(path, opts) {
    opts = opts || {};
    var r = await fetch(API + path, {
      method: opts.method || 'GET',
      headers: Object.assign({ 'content-type': 'application/json' }, token() ? { authorization: 'Bearer ' + token() } : {}),
      body: opts.body ? JSON.stringify(opts.body) : undefined
    });
    var j = await r.json().catch(function () { return {}; });
    if (!r.ok) {
      var e = new Error((j && j.error && j.error.message) || ('HTTP ' + r.status));
      e.code = (j && j.error && j.error.code) || '';
      e.status = r.status;
      throw e;
    }
    return j;
  }

  function pick(j, keys) { for (var i = 0; i < keys.length; i++) { if (j && j[keys[i]] != null) return j[keys[i]]; } return null; }

  async function loadList(force) {
    if (st.list && !force) return st.list;
    try {
      var q = encodeURIComponent((st.q || '').trim());
      var j = await call('/admin/students?limit=30' + (q ? '&q=' + q : ''));
      st.list = pick(j, ['students', 'items', 'users', 'data']) || [];
      st.err = '';
    } catch (e) {
      st.list = [];
      st.err = e.status === 403 ? 'الحساب ده مش أدمن.' : ('مش قادر أجيب الطلبة: ' + (e.message || 'خطأ'));
    }
    return st.list;
  }

  async function openStudent(id, keepFlash) {
    st.sel = id; st.student = null; st.tx = []; if (!keepFlash) st.flash = '';
    draw();
    try {
      var j = await call('/admin/students/' + encodeURIComponent(id));
      st.student = pick(j, ['student', 'user']) || j;
      st.tx = pick(j, ['transactions', 'movements', 'history']) || [];
      if (st.student.balance_egp == null && j.balance_egp != null) st.student.balance_egp = j.balance_egp;
      st.err = '';
    } catch (e) {
      st.err = 'مش قادر أجيب بيانات الطالب: ' + (e.message || 'خطأ');
    }
    if (isPage()) draw();
  }

  function kindLabel(t, amt) {
    var k = t.type || t.kind || '';
    if (k === 'topup') return 'إيداع';
    if (k === 'purchase') return 'شراء كورس';
    if (k === 'refund') return 'إضافة رصيد';
    return amt >= 0 ? 'إضافة رصيد' : 'خصم';
  }

  function txRow(t) {
    var amt = Number(t.amount_egp || t.amount || 0);
    var meta = [];
    if (t.note) meta.push('<span style="unicode-bidi:isolate">' + esc(t.note) + '</span>');
    if (t.created_at) meta.push('<span dir="ltr" style="unicode-bidi:isolate">' + esc(fmtDate(t.created_at)) + '</span>');
    if (t.by && t.by.name) meta.push('<span style="unicode-bidi:isolate">بواسطة ' + esc(t.by.name) + '</span>');
    if (t.balance_after != null) meta.push('<span style="unicode-bidi:isolate">الرصيد: ' + money(t.balance_after) + '</span>');
    return '<div style="border-top:1px solid var(--line);padding:9px 0">' +
      '<div style="display:flex;gap:8px;align-items:center;justify-content:space-between">' +
      '<b style="font-size:14px;color:' + (amt >= 0 ? '#4ade80' : '#f87171') + '">' + (amt > 0 ? '+' : '') + money(amt) + ' جنيه</b>' +
      '<span class="pill" style="background:rgba(124,92,255,.14);color:#c9b8ff">' + esc(kindLabel(t, amt)) + '</span></div>' +
      (meta.length ? '<div class="crumb" style="margin-top:5px;line-height:1.7">' + meta.join(' · ') + '</div>' : '') + '</div>';
  }

  function draw() {
    var a = app();
    if (!a) return;
    if (!staff()) { a.innerHTML = '<section class="sec" style="padding-top:30px"><div class="card" style="text-align:center">الصفحة دي للإدارة بس.</div></section>'; return; }
    try { document.body.classList.add('mc-bal'); } catch (e) {}
    var u = st.student || {};
    var bal = u.balance_egp;

    a.innerHTML = '<section class="sec" style="padding-top:12px" id="mcBal">' +
      '<div class="sec-head"><div><h1 style="margin:0;font-size:clamp(19px,5vw,25px)">محافظ الطلبة</h1>' +
      '<p class="crumb" style="margin:6px 0 0">ابحث بالاسم أو رقم الموبايل، اختار الطالب، وزوّد رصيده.</p></div>' +
      '<a class="btn btn-ghost btn-sm" href="#/admin-hub">لوحة الإدارة</a></div>' +
      (st.err ? '<div class="card" style="color:#f87171;margin-bottom:10px">' + esc(st.err) + '</div>' : '') +
      '<div class="card">' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
      '<input id="balQ" class="bal-in" placeholder="اسم الطالب أو رقم الموبايل" value="' + esc(st.q) + '" style="flex:1;min-width:170px">' +
      '<button class="btn btn-primary btn-sm" id="balSearch">بحث</button></div>' +
      '<div id="balList" style="margin-top:10px">' +
      (st.list === null ? '<div class="crumb">بجيب الطلبة…</div>'
        : (st.list.length ? st.list.map(function (x) {
            return '<div class="bal-row" data-user="' + esc(x.id) + '">' +
              '<div style="flex:1;min-width:120px"><b>' + esc(x.name || '—') + '</b>' +
              '<div class="crumb" dir="ltr">' + esc(x.phone || x.email || '') + '</div></div>' +
              '<span class="pill" style="background:rgba(124,92,255,.14);color:#c9b8ff">' + money(x.balance_egp) + ' جنيه</span>' +
              '<span class="crumb">›</span></div>';
          }).join('') : '<div class="crumb">مفيش نتايج.</div>')) +
      '</div></div>' +
      (st.sel ? ('<div class="card" style="margin-top:12px">' +
        '<div class="crumb">الطالب</div>' +
        '<div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-top:6px">' +
        '<div style="flex:1;min-width:140px"><b style="font-size:16px">' + esc(u.name || '…') + '</b>' +
        '<div class="crumb" dir="ltr">' + esc(u.phone || u.email || '') + '</div></div>' +
        '<div class="stat" style="min-width:118px"><b>' + (bal == null ? '…' : money(bal)) + '</b><span>الرصيد الحالي</span></div></div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;align-items:center">' +
        '<input id="balAmount" class="bal-in" placeholder="المبلغ" inputmode="numeric" dir="ltr" style="width:120px">' +
        '<input id="balNote" class="bal-in" placeholder="ملاحظة (اختياري)" value="' + esc(st.note || '') + '" style="flex:1;min-width:150px">' +
        '<button class="btn btn-primary btn-sm" id="balAdd">أضف رصيد</button></div>' +
        '<div class="crumb" style="margin-top:7px">موجب = إضافة · سالب = خصم · الحد 10,000 جنيه للحركة.</div>' +
        '<div id="balOut" style="margin-top:10px;font-size:13.5px">' + st.flash + '</div>' +
        '<div class="crumb" style="margin-top:14px">آخر الحركات</div>' +
        (st.tx.length ? st.tx.map(txRow).join('') : '<div class="crumb" style="margin-top:6px">مفيش حركات لسه.</div>') +
        '</div>') : '') +
      '</section>';

    var btn = a.querySelector('#balSearch');
    if (btn) btn.onclick = async function () {
      st.q = a.querySelector('#balQ').value || '';
      st.list = null; st.sel = null; st.student = null; st.tx = []; st.flash = '';
      draw(); await loadList(true); if (isPage()) draw();
    };
    var qInp = a.querySelector('#balQ');
    if (qInp) qInp.onkeydown = function (ev) { if (ev.key === 'Enter' && btn) btn.click(); };
    Array.prototype.forEach.call(a.querySelectorAll('[data-user]'), function (r) {
      r.onclick = function () { st.flash = ''; openStudent(r.getAttribute('data-user')); };
    });

    var add = a.querySelector('#balAdd');
    if (add) add.onclick = async function () {
      var out = a.querySelector('#balOut');
      function fail(html) { st.flash = html; out.innerHTML = html; }
      var raw = String(a.querySelector('#balAmount').value || '').replace(/[^\d.-]/g, '');
      var amt = Number(raw);
      var note = (a.querySelector('#balNote').value || '').trim();
      if (!raw || !isFinite(amt) || Math.round(amt) === 0) { fail('<span style="color:#f87171">اكتب مبلغ أكبر من صفر.</span>'); return; }
      amt = Math.round(amt);
      if (Math.abs(amt) > 10000) { fail('<span style="color:#f87171">الحد الأقصى للحركة الواحدة 10,000 جنيه.</span>'); return; }
      if (amt < 0 && bal != null && Math.abs(amt) > Number(bal)) { fail('<span style="color:#f87171">الرصيد مش كفاية للطلب للخصم ده.</span>'); return; }
      if (Math.abs(amt) >= 5000 && !window.confirm('متأكد إنك عايز تحرّك ' + money(amt) + ' جنيه لـ' + (u.name || 'الطالب') + '؟')) return;

      var key = st.sel + '|' + amt + '|' + note;
      if (st.reqKey !== key || !st.reqId) { st.reqId = uuid(); st.reqKey = key; }

      add.disabled = true; add.textContent = 'بيحفظ…';
      try {
        var j = await call('/admin/students/' + encodeURIComponent(st.sel) + '/credit', {
          method: 'POST',
          body: { amount: amt, note: note || undefined, request_id: st.reqId }
        });
        var nb = pick(j, ['balance_egp']);
        if (nb == null) { var s2 = pick(j, ['student', 'user']); if (s2) nb = s2.balance_egp; }
        st.flash = '<div class="card" style="border:1px solid rgba(74,222,128,.4);color:#4ade80">تم ✓ الرصيد الجديد: <b>' +
          (nb == null ? '—' : money(nb)) + ' جنيه</b>' + (j && j.idempotent ? ' <span class="crumb">(الحركة دي متسجلة قبل كده)</span>' : '') + '</div>';
        st.reqId = ''; st.reqKey = '';
        st.list = null;
        await loadList(true);
        await openStudent(st.sel, true);
      } catch (e) {
        var msg = e.message || 'مش قادر أسجّل الحركة.';
        if (e.code === 'insufficient_balance') msg = 'الرصيد مش كفاية للطلب للخصم ده.';
        else if (e.code === 'invalid_amount' || e.code === 'invalid_amount_egp') msg = 'المبلغ مش صح.';
        else if (e.status === 403) msg = 'الحساب ده مش مسموح له يعدّل أرصدة.';
        else if (e.status === 409) msg = 'حصل تعارض، جرّب تاني.';
        fail('<span style="color:#f87171">' + esc(msg) + '</span>');
        add.disabled = false; add.textContent = 'أضف رصيد';
      }
    };
  }

  async function render() {
    if (!isPage()) { try { document.body.classList.remove('mc-bal'); } catch (e) {} return; }
    draw();
    if (st.list === null) { await loadList(false); if (isPage()) draw(); }
  }

  /* self-register the sidebar link inside the admin hub, without editing adminhub.js */
  function sidebarLink() {
    try {
      if (document.getElementById('mcBalLink')) return;
      var a = document.querySelector('a[href="#/admin-wallet"]');
      if (!a || !a.parentNode) return;
      var n = a.cloneNode(true);
      n.id = 'mcBalLink';
      n.href = '#/admin-balance';
      n.textContent = 'أرصدة الطلبة';
      n.className = (a.className || '').replace(/\bactive\b/g, '').trim();
      a.parentNode.insertBefore(n, a.nextSibling);
    } catch (e) {}
  }
  setInterval(sidebarLink, 900);

  window.addEventListener('hashchange', function () { setTimeout(render, 250); setTimeout(render, 1100); });
  setTimeout(render, 900);
  if (window.mcRoute) window.mcRoute('admin-balance', render);
})();
