/* MAHMOUD CODE — admin referrals + transfer settings (adds to the payments console) */
(function () {
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  var refs = null, refTab = 'active', settings = null, note = '', busy = false;

  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function app() { return document.getElementById('app'); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function money(n) { return Number(n || 0).toLocaleString('en-US'); }
  function hash() { return (location.hash || '#/').slice(2).split('?')[0]; }
  function staff() { return !!(window.mcStaff && window.mcStaff()); }
  function isRefs() { return hash() === 'admin-refs'; }
  function isSettings() { return hash() === 'admin-settings'; }

  async function call(path, opts) {
    opts = opts || {};
    var r = await fetch(API + path, {
      method: opts.method || 'GET',
      headers: Object.assign({ 'content-type': 'application/json' }, token() ? { authorization: 'Bearer ' + token() } : {}),
      body: opts.body ? JSON.stringify(opts.body) : undefined
    });
    var j = await r.json().catch(function () { return {}; });
    if (!r.ok) { var e = new Error((j && j.error && j.error.message) || ('HTTP ' + r.status)); e.code = (j && j.error && j.error.code) || ''; e.status = r.status; throw e; }
    return j;
  }

  async function loadRefs(tab) {
    try { var j = await call('/admin/referrals?status=' + encodeURIComponent(tab || refTab) + '&limit=50'); refs = j.referrals || []; }
    catch (e) { refs = []; note = 'مش قادر أجيب الإحالات: ' + (e.message || 'خطأ'); }
    return refs;
  }
  async function loadSettings() {
    try { var j = await call('/admin/settings'); settings = j.settings || {}; } catch (e) { settings = null; }
    return settings;
  }

  function refRow(r) {
    var a = r.referrer || {}, b = r.referred || {};
    return '<div class="card" style="margin-bottom:10px"><div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap">' +
      '<div style="flex:1;min-width:140px"><div class="crumb">صاحب الكود</div><div style="font-weight:700">' + esc(a.name || '—') + '</div><div class="crumb" dir="ltr">' + esc(a.phone || '') + '</div></div>' +
      '<div style="flex:1;min-width:140px"><div class="crumb">المدعو</div><div style="font-weight:700">' + esc(b.name || '—') + '</div><div class="crumb" dir="ltr">' + esc(b.phone || '') + '</div></div>' +
      '<div style="min-width:100px"><div class="crumb">الكود</div><b dir="ltr" style="font-family:var(--mono)">' + esc(r.code || '') + '</b></div>' +
      '<div>' + (r.verified ? '<span class="pill" style="background:rgba(74,222,128,.16);color:#4ade80">مؤكد</span>' : '<span class="pill" style="background:rgba(251,191,36,.14);color:#fbbf24">مش مؤكد</span>') +
      (r.status === 'canceled' ? ' <span class="pill" style="background:rgba(248,113,113,.14);color:#f87171">ملغي</span>' : '') + '</div>' +
      '<div>' + (r.status === 'canceled' ? '' : '<button class="btn btn-ghost btn-sm" data-cancel="' + esc(r.id) + '">إلغاء الإحالة</button>') + '</div>' +
      '</div></div>';
  }

  function drawRefs() {
    var a = app(); if (!a) return;
    a.innerHTML = '<section class="sec" style="padding-top:12px">' +
      '<div class="sec-head"><div><h2>الإحالات</h2><p>كل إحالة مؤكدة = ٢٥٪ خصم لصاحب الكود، بحد أقصى ٤٠٪. والمدعو بياخد ١٠٪ على أول طلب.</p></div>' +
      '<a class="btn btn-ghost btn-sm" href="#/admin-pay">طلبات الدفع</a></div>' +
      (note ? '<div class="card" style="margin-bottom:10px;color:#f87171">' + esc(note) + '</div>' : '') +
      '<div style="display:flex;gap:6px;margin-bottom:12px">' +
      '<button class="btn ' + (refTab === 'active' ? 'btn-primary' : 'btn-ghost') + ' btn-sm" data-tab="active">نشطة</button>' +
      '<button class="btn ' + (refTab === 'canceled' ? 'btn-primary' : 'btn-ghost') + ' btn-sm" data-tab="canceled">ملغية</button></div>' +
      (refs ? (refs.length ? refs.map(refRow).join('') : '<div class="card" style="color:var(--muted)">مفيش إحالات في التاب ده.</div>') : '<div class="card">بجيب الإحالات…</div>') +
      '</section>';
    a.querySelectorAll('[data-tab]').forEach(function (b) {
      b.onclick = async function () { refTab = b.dataset.tab; refs = null; drawRefs(); await loadRefs(refTab); if (isRefs()) drawRefs(); };
    });
    a.querySelectorAll('[data-cancel]').forEach(function (b) {
      b.onclick = async function () {
        var reason = window.prompt('سبب إلغاء الإحالة (اختياري):', 'إحالة مشبوهة');
        if (reason === null) return;
        note = '';
        try {
          await call('/admin/referrals/' + encodeURIComponent(b.dataset.cancel) + '/cancel', { method: 'POST', body: reason ? { reason: reason } : {} });
          note = 'اتلغت الإحالة والخصم اتقلّل ✓';
        } catch (e) { note = 'مش قادر ألغي: ' + (e.code === 'already_canceled' ? 'الإحالة ملغية بالفعل.' : (e.message || 'خطأ')); }
        refs = null;
        await loadRefs(refTab);
        if (isRefs()) drawRefs();
      };
    });
  }

  function drawSettings() {
    var a = app(); if (!a) return;
    var s = settings || {};
    a.innerHTML = '<section class="sec" style="padding-top:12px">' +
      '<div class="sec-head"><div><h2>إعدادات التحويل</h2><p>الرقم اللي الطالب بيحوّل عليه — بيظهر في صفحة الدفع على طول.</p></div>' +
      '<a class="btn btn-ghost btn-sm" href="#/admin-pay">طلبات الدفع</a></div>' +
      (note ? '<div class="card" style="margin-bottom:10px;color:#4ade80">' + esc(note) + '</div>' : '') +
      '<div class="card"><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">' +
      '<label class="field" style="margin:0"><span>رقم المحفظة</span>' +
      '<input id="arNum" dir="ltr" inputmode="numeric" value="' + esc(s.wallet_number || '') + '" placeholder="01xxxxxxxxx" style="width:170px;background:#0a0a14;border:1px solid var(--line);border-radius:10px;padding:8px 10px;color:#fff;font-family:var(--mono)"></label>' +
      '<label class="field" style="margin:0"><span>اسم صاحب المحفظة</span>' +
      '<input id="arName" value="' + esc(s.wallet_name || '') + '" placeholder="محمود أشرف" style="width:190px;background:#0a0a14;border:1px solid var(--line);border-radius:10px;padding:8px 10px;color:#fff"></label>' +
      '<button class="btn btn-primary btn-sm" id="arSave">حفظ</button></div>' +
      '<div class="crumb" style="margin-top:10px">النوع: فودافون كاش' + (s.updated_at ? ' · آخر تحديث ' + new Date(s.updated_at).toLocaleString('ar-EG') : '') + '</div></div>' +
      '</section>';
    var btn = a.querySelector('#arSave');
    if (btn) btn.onclick = async function () {
      var num = (a.querySelector('#arNum').value || '').replace(/[^0-9]/g, '');
      var nm = (a.querySelector('#arName').value || '').trim();
      note = '';
      try {
        await call('/admin/settings', { method: 'PUT', body: { wallet_number: num, wallet_name: nm } });
        note = 'اتحفظ رقم التحويل: ' + num + ' ✓';
      } catch (e) {
        note = 'مش قادر أحفظ: ' + (e.code === 'invalid_wallet_number' ? 'رقم مش صح (٦–٢٠ رقم).' : (e.code === 'nothing_to_update' ? 'مفيش حاجة اتغيرت.' : (e.message || 'خطأ')));
      }
      await loadSettings();
      if (isSettings()) drawSettings();
    };
  }

  /* links at the top of the payments console */
  function injectLinks() {
    if (hash() !== 'admin-pay') return;
    var a = app(); if (!a || a.querySelector('#arLinks')) return;
    var box = document.createElement('div');
    box.id = 'arLinks';
    box.className = 'card';
    box.style.cssText = 'margin-bottom:12px;display:flex;gap:8px;flex-wrap:wrap;align-items:center';
    box.innerHTML = '<span class="crumb" style="flex:1;min-width:120px">إدارة الاشتراكات</span>' +
      '<a class="btn btn-ghost btn-sm" href="#/admin-refs">الإحالات</a>' +
      '<a class="btn btn-ghost btn-sm" href="#/admin-settings">إعدادات التحويل</a>';
    a.insertBefore(box, a.firstChild);
  }

  async function render() {
    if (!staff()) return;
    if (isRefs()) { if (!refs) { drawRefs(); await loadRefs(refTab); if (isRefs()) drawRefs(); return; } drawRefs(); return; }
    if (isSettings()) { if (!settings) { drawSettings(); await loadSettings(); if (isSettings()) drawSettings(); return; } drawSettings(); return; }
    injectLinks();
  }

  window.addEventListener('hashchange', function () { setTimeout(render, 250); setTimeout(render, 1000); });
  setTimeout(render, 600);
  if (window.mcRoute) { window.mcRoute('admin-refs', render); window.mcRoute('admin-settings', render); }
})();
