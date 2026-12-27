/* MAHMOUD CODE — admin payments console: transfer queue, prices, log (store lives in courses.js) */
(function () {
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';

  /* kept for older screens (admin tools) that read window.PRICING */
  window.PRICING = window.PRICING || [];
  window.PAY = window.PAY || { ready: false, wallet: '', bundle: 0, access: { all: false, tracks: [] } };

  var state = { tab: 'pending', rows: null, pricing: null, err: '', busy: false, note: '' };

  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function app() { return document.getElementById('app'); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function money(n) { return Number(n || 0).toLocaleString('en-US'); }
  function titleOf(id, fb) { return (window.mcTrackTitle ? window.mcTrackTitle(id, fb) : fb) || id; }
  function hash() { return (location.hash || '#/').slice(2); }
  function isAdminPay() { return hash().split('/')[0] === 'admin-pay'; }
  function staff() { return !!(window.mcStaff && window.mcStaff()); }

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

  async function loadRows(force) {
    if (state.rows && !force) return state.rows;
    try {      var j;      try { j = await call('/admin/orders?status=' + encodeURIComponent(state.tab) + '&limit=50'); }      catch (e1) { j = await call('/admin/payments?status=' + encodeURIComponent(state.tab) + '&limit=50'); }      state.rows = j.orders || j.payments || [];      state.err = '';    }
    catch (e) { state.rows = null; state.err = e.status === 403 ? 'الحساب ده مش أدمن.' : (e.message || 'مش قادر أجيب الطلبات.'); }
    return state.rows;
  }
  async function loadPricing(force) {
    if (state.pricing && !force) return state.pricing;
    try {
      var j = await call('/pricing');
      state.pricing = j;
      window.PRICING = (j.tracks || []).map(function (t) { return { id: t.id, title: titleOf(t.id, t.title), price: t.price }; });
      window.PAY.ready = true;
      window.PAY.wallet = (j.wallet && j.wallet.number) || '';
      window.PAY.bundle = Number(j.bundle) || 0;
    } catch (e) { state.pricing = null; }
    return state.pricing;
  }

  var TAB_LABEL = { pending: 'مستنية', approved: 'مقبولة', rejected: 'مرفوضة', all: 'الكل' };

  function row(p) {
    var st = p.status || 'pending';
    var items = (p.items || []).map(function (i) { return i === 'bundle' ? 'الباقة الشاملة' : titleOf(i, i); }).join(' · ');
    var stu = p.student || {};
    var phone = stu.phone || p.from_wallet || '';
    var id = p.id || '';
    return '<div class="card" style="margin-bottom:12px">' +
      '<div style="display:flex;gap:14px;align-items:flex-start;flex-wrap:wrap">' +
      '<div style="min-width:210px">' +
      '<div class="crumb">الطالب</div>' +
      '<div style="font-weight:800;font-size:15px">' + esc(stu.name || '—') + '</div>' +
      (stu.email ? '<div class="crumb">' + esc(stu.email) + '</div>' : '') +
      '</div>' +
      '<div style="min-width:190px">' +
      '<div class="crumb">رقم المحفظة اللي حوّل منها</div>' +
      '<div style="font-family:var(--mono);direction:ltr;font-size:22px;font-weight:800;letter-spacing:.5px;color:#e9e5ff">' + esc(p.sender_phone || p.from_wallet || '—') + '</div>' +
      ((p.sender_phone || p.from_wallet) ? '<button class="btn btn-ghost btn-sm" data-copy="' + esc(p.sender_phone || p.from_wallet) + '">انسخ الرقم</button>' : '') +
      '</div>' +
      '<div style="flex:1;min-width:190px">' +
      '<div class="crumb">الطلب</div>' +
      '<div style="font-weight:700">' + esc(items || '—') + '</div>' +
      '<div style="font-size:13px;color:var(--muted)">' + money(p.price_egp || p.amount) + ' جنيه' +
      (p.amount_mismatch ? ' <span style="color:#fbbf24">(الطالب كتب ' + money(p.client_amount) + ')</span>' : '') + '</div>' +
      ((p.reference || p.tx_ref) ? '<div class="crumb">رقم العملية: <span dir="ltr">' + esc(p.reference || p.tx_ref) + '</span> <button class="btn btn-ghost btn-sm" data-copy="' + esc(p.reference || p.tx_ref) + '">انسخ</button></div>' : '<div class="crumb" style="color:#fbbf24">من غير رقم عملية</div>') +
      '<div class="crumb">' + (p.created_at ? new Date(p.created_at).toLocaleString('ar-EG') : '') + (p.note ? ' · ' + esc(p.note) : '') + '</div>' +
      (p.reject_reason ? '<div style="color:#f87171;font-size:13px">سبب الرفض: ' + esc(p.reject_reason) + '</div>' : '') +
      '</div>' +
      '<div style="display:flex;flex-direction:column;gap:6px;min-width:150px">' +
      '<span class="pill" style="background:' + (st === 'pending' ? 'rgba(251,191,36,.14)' : st === 'approved' ? 'rgba(74,222,128,.16)' : 'rgba(248,113,113,.14)') + ';color:' + (st === 'pending' ? '#fbbf24' : st === 'approved' ? '#4ade80' : '#f87171') + '">' + esc(TAB_LABEL[st] || st) + '</span>' +
      (st === 'pending'
        ? '<button class="btn btn-primary btn-sm" data-ok="' + esc(id) + '">تأكيد الدفع</button>' +
          '<button class="btn btn-ghost btn-sm" data-no="' + esc(id) + '">مش لاقيها</button>'
        : (st === 'approved' && stu.id
          ? '<button class="btn btn-ghost btn-sm" data-undo="' + esc(id) + '" data-user="' + esc(stu.id) + '" data-items="' + esc((p.items || []).join(',')) + '">تراجع</button>'
          : '')) +
      '</div></div></div>';
  }

  function priceRow(t) {
    return '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;border-top:1px solid var(--line);padding:8px 0">' +
      '<div style="flex:1;min-width:170px;font-size:14px">' + esc(titleOf(t.id, t.title)) + '<div class="crumb" dir="ltr">' + esc(t.id) + '</div></div>' +
      '<input class="mcPrice" data-track="' + esc(t.id) + '" value="' + esc(t.price) + '" inputmode="numeric" dir="ltr" style="width:110px;background:#0a0a14;border:1px solid var(--line);border-radius:10px;padding:8px 10px;color:#fff;font-family:var(--mono)">' +
      '<button class="btn btn-ghost btn-sm" data-save="' + esc(t.id) + '">حفظ</button>' +
      '</div>';
  }

  function draw() {
    var a = app();
    if (!a) return;
    if (!staff()) {
      a.innerHTML = '<section class="sec" style="padding-top:36px"><div class="card" style="max-width:520px;margin:0 auto;text-align:center"><h3>الصفحة دي للإدارة بس</h3><p style="color:var(--muted)">مراجعة تحويلات الاشتراك وتحرير الأسعار للأدمن.</p><a class="btn btn-primary btn-sm" href="#/courses">الكورسات</a></div></section>';
      return;
    }
    var pr = state.pricing;
    var bundlePrice = pr ? Number(pr.bundle || 0) : 0;
    a.innerHTML = '<section class="sec" style="padding-top:12px">' +
      '<div class="sec-head"><div><h2>طلبات الدفع</h2><p>راجع رقم المحفظة، وبعدها اقبل أو ارفض.</p></div>' +
      '<a class="btn btn-ghost btn-sm" href="#/admin">لوحة الإدارة</a></div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px">' +
      Object.keys(TAB_LABEL).map(function (k) {
        var on = state.tab === k;
        return '<button class="btn ' + (on ? 'btn-primary' : 'btn-ghost') + ' btn-sm" data-tab="' + k + '">' + TAB_LABEL[k] + '</button>';
      }).join('') + '</div>' +
      (state.note ? '<div class="card" style="margin-bottom:12px;color:#4ade80;font-size:13.5px">' + esc(state.note) + '</div>' : '') +
      '<div id="payList">' + (state.err ? '<div class="card" style="color:#f87171">' + esc(state.err) + '</div>' : (state.rows ? (state.rows.length ? state.rows.map(row).join('') : '<div class="card" style="color:var(--muted)">مفيش طلبات في التاب ده.</div>') : '<div class="card">بجيب الطلبات…</div>')) + '</div>' +
      '<div class="sec-head" style="margin-top:26px"><div><h2>الأسعار</h2><p>أي تغيير هنا بيظهر للطلبة على طول — السيرفر هو المصدر.</p></div></div>' +
      '<div class="card">' +
      (pr ? ('<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding-bottom:8px">' +
        '<div style="flex:1;min-width:170px;font-size:14px;font-weight:800">الباقة الشاملة<div class="crumb" dir="ltr">bundle:all</div></div>' +
        '<input id="mcBundlePrice" value="' + esc(bundlePrice) + '" inputmode="numeric" dir="ltr" style="width:110px;background:#0a0a14;border:1px solid var(--line);border-radius:10px;padding:8px 10px;color:#fff;font-family:var(--mono)">' +
        '<button class="btn btn-primary btn-sm" id="mcBundleSave">حفظ سعر الباقة</button></div>' +
        (pr.tracks || []).map(priceRow).join(''))
        : '<div class="card" style="color:#f87171">مش قادر أجيب الأسعار.</div>') +
      '</div>' +
      '<div class="card" style="margin-top:14px"><div class="crumb">ملاحظة</div><p style="color:var(--muted);font-size:13px;margin:6px 0 0">«تراجع» بيرجّع الطالب مشتركش (بيشيل التفعيل)، لكن سجل الدفع نفسه بيفضل «مقبول» — مفيش endpoint لإلغاء موافقة على السيرفر.</p></div>' +
      '</section>';

    a.querySelectorAll('[data-tab]').forEach(function (b) {
      b.onclick = function () { state.tab = b.dataset.tab; state.rows = null; state.note = ''; draw(); loadRows(true).then(function () { if (isAdminPay()) draw(); }); };
    });
    a.querySelectorAll('[data-copy]').forEach(function (b) {
      b.onclick = async function () {
        try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'اتنسخ ✓'; }
        catch (e) { b.textContent = 'انسخه بإيدك'; }
        setTimeout(function () { b.textContent = b.dataset.copy.length > 12 ? 'انسخ' : 'انسخ الرقم'; }, 1500);
      };
    });
    a.querySelectorAll('[data-ok]').forEach(function (b) {
      b.onclick = function () { review(b.dataset.ok, 'approved'); };
    });
    a.querySelectorAll('[data-no]').forEach(function (b) {
      b.onclick = function () {
        var reason = window.prompt('سبب الرفض (الطالب هيشوفه):', 'مفيش تحويل بالرقم ده');
        if (reason === null) return;
        review(b.dataset.no, 'rejected', reason.trim());
      };
    });
    a.querySelectorAll('[data-undo]').forEach(function (b) {
      b.onclick = function () {
        if (!window.confirm('متأكد؟ هيتشيل التفعيل من الطالب.')) return;
        undo(b.dataset.undo, b.dataset.user, b.dataset.items);
      };
    });
    a.querySelectorAll('[data-save]').forEach(function (b) {
      b.onclick = function () {
        var id = b.dataset.save;
        var inp = a.querySelector('.mcPrice[data-track="' + id + '"]');
        savePrice(id, inp && inp.value);
      };
    });
    var bs = a.querySelector('#mcBundleSave');
    if (bs) bs.onclick = function () { saveBundle(a.querySelector('#mcBundlePrice').value); };
  }

  async function review(id, status, reason) {
    state.note = '';
    try {
      var body = { status: status };
      if (reason) body.reason = reason;
      await call('/admin/payments/' + encodeURIComponent(id), { method: 'POST', body: body });
      state.note = status === 'approved' ? 'اتأكد الدفع والمسار اتفعّل ✓' : 'اترفض الطلب ✓';
    } catch (e) {
      state.note = 'مش قادر أنفّذ: ' + (e.code === 'not_pending' ? 'الطلب ده اتراجع قبل كده.' : (e.message || 'خطأ'));
    }
    state.rows = null;
    if (isAdminPay()) draw();
    await loadRows(true);
    if (isAdminPay()) draw();
  }

  async function undo(userId, itemsCsv) {
    var items = String(itemsCsv || '').split(',').filter(Boolean);
    var done = 0, failed = [];
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      var kind = it === 'bundle' ? 'bundle' : 'track';
      var trackId = it === 'bundle' ? 'all' : it;
      try {
        await call('/admin/users/' + encodeURIComponent(userId) + '/entitlements/' + kind + '/' + encodeURIComponent(trackId), { method: 'DELETE' });
        done++;
      } catch (e) { failed.push(it + ': ' + (e.message || e.code || 'خطأ')); }
    }
    state.note = 'اتشال التفعيل من ' + done + ' عنصر' + (failed.length ? ' · فشل: ' + failed.join(' | ') : '');
    state.rows = null;
    if (isAdminPay()) draw();
    await loadRows(true);
    if (isAdminPay()) draw();
  }

  async function savePrice(trackId, value) {
    var price = Number(String(value || '').replace(/[^\d.]/g, ''));
    if (!isFinite(price) || price < 0) { state.note = 'السعر مش صح.'; draw(); return; }
    try {
      await call('/admin/pricing', { method: 'PUT', body: { track_id: trackId, price: price } });
      state.note = 'اتحفظ سعر ' + titleOf(trackId, trackId) + ' = ' + money(price) + ' جنيه ✓';
    } catch (e) { state.note = 'مش قادر أحفظ: ' + (e.message || 'خطأ'); }
    state.pricing = null;
    await loadPricing(true);
    if (isAdminPay()) draw();
  }

  async function saveBundle(value) {
    var price = Number(String(value || '').replace(/[^\d.]/g, ''));
    if (!isFinite(price) || price < 0) { state.note = 'السعر مش صح.'; draw(); return; }
    try {
      await call('/admin/pricing/bundle', { method: 'PUT', body: { price: price } });
      state.note = 'اتحفظ سعر الباقة = ' + money(price) + ' جنيه ✓';
    } catch (e) { state.note = 'مش قادر أحفظ: ' + (e.message || 'خطأ'); }
    state.pricing = null;
    await loadPricing(true);
    if (isAdminPay()) draw();
  }

  async function render() {
    var page = hash().split('/')[0];
    if (page === 'pricing' || page === 'pay') { location.replace('#/courses'); return; }
    if (!isAdminPay()) return;
    draw();
    await Promise.all([loadRows(false), loadPricing(false)]);
    if (isAdminPay()) draw();
  }

  window.addEventListener('hashchange', function () { setTimeout(render, 200); setTimeout(render, 900); });
  setTimeout(render, 500);
  if (window.mcRoute) window.mcRoute('admin-pay', render);
})();
