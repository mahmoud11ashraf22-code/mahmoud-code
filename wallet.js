/* MAHMOUD CODE — wallet: balance, top-ups, instant purchase, admin review */
(function () {
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function user() { try { return JSON.parse(localStorage.getItem('mcode.user') || 'null'); } catch (e) { return null; } }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function money(n) { return Number(n || 0).toLocaleString('en-US') + ' جنيه'; }
  function rid() { return 'req-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8); }
  function toast(m, k) { if (window.toast) return window.toast(m, k); console.log(m); }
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
      e.code = (j.error && j.error.code) || j.code || '';
      e.data = j.error || j;
      throw e;
    }
    return j;
  }
  function shell(inner, title, sub, actions) {
    var app = document.getElementById('app');
    if (!app) return;
    app.innerHTML = '<section class="sec" style="padding-top:10px"><div class="sec-head"><div><h2>' + esc(title) + '</h2><p>' + esc(sub || '') + '</p></div>' + (actions || '') + '</div>' + inner + '</section>';
  }
  function guest(msg) {
    shell('<div class="card" style="text-align:center;padding:34px"><h3>لازم تسجل دخول</h3><p style="color:var(--muted)">' + esc(msg) + '</p><a class="btn btn-primary btn-sm" href="#/account">تسجيل الدخول</a></div>', 'المحفظة', 'رصيدك، تعبئته، وسجل كل حركة.');
  }

  var KIND = { topup: 'شحن', purchase: 'شراء', refund: 'استرجاع', adjustment: 'تسوية' };
  function txRow(t) {
    var amt = Number(t.amount_egp || 0);
    var col = amt > 0 ? '#4ade80' : (amt < 0 ? '#f87171' : 'var(--muted)');
    var when = t.created_at ? String(t.created_at).slice(0, 16).replace('T', ' ') : '';
    return '<div style="display:flex;gap:10px;align-items:center;padding:9px 0;border-top:1px solid var(--line)">' +
      '<div style="flex:1;min-width:0"><div style="font-size:13.5px">' + esc(t.note || KIND[t.kind] || t.kind || 'حركة') + '</div>' +
      '<div class="crumb" style="margin-top:2px">' + esc(KIND[t.kind] || t.kind) + (when ? ' · ' + esc(when) : '') + (t.ref ? ' · ' + esc(String(t.ref).slice(0, 28)) : '') + '</div></div>' +
      '<div style="text-align:left"><b style="color:' + col + ';font-size:14px">' + (amt > 0 ? '+' : '') + amt + '</b>' +
      '<div class="crumb">رصيد ' + (t.balance_after == null ? '—' : t.balance_after) + '</div></div></div>';
  }

  function skel() {
    return '<div class="card" style="text-align:center;padding:26px 18px;margin-bottom:14px">' +
      '<div class="crumb">رصيدك الحالي</div>' +
      '<div style="font-size:42px;font-weight:800;margin:6px 0 0;line-height:1.1;color:var(--muted)">—</div>' +
      '<p style="color:var(--muted);margin:10px 0 0;font-size:13px">بجيب رصيدك…</p></div>' +
      '<div class="card" style="margin-bottom:14px"><div class="crumb">إزاي تشحن في ٣ خطوات</div>' +
      '<div style="height:96px;display:flex;align-items:center;justify-content:center;color:var(--muted);font-size:13px">بجهّز الخطوات…</div></div>';
  }

  /* ---------------- student wallet ---------------- */
  var paintedAt = 0; var walletCall = null; function fetchWallet() { if (walletCall) return walletCall; walletCall = api("/me/wallet").catch(function (e) { walletCall = null; throw e; }); return walletCall; }
  async function renderWallet() {
    if (!token()) return guest('سجّل دخولك عشان تشوف رصيدك وتعبّيه.');
    if (paintedAt && Date.now() - paintedAt < 60000 && document.getElementById('wAmt')) return;
    shell('<div id="wBox"></div>', 'المحفظة', 'رصيدك، تعبئته، وسجل كل حركة.');
    var box = document.getElementById('wBox');
    box.innerHTML = skel();
    var cached = null;
    try { cached = JSON.parse(localStorage.getItem('mc.wallet.cache') || 'null'); } catch (e) { cached = null; }
    if (cached) {
      box.innerHTML = '<div class="card" style="text-align:center;padding:26px 18px;margin-bottom:14px">' +
        '<div class="crumb">رصيدك الحالي</div>' +
        '<div style="font-size:42px;font-weight:800;margin:6px 0 0;line-height:1.1">' + Number(cached.balance_egp || 0) + '<span style="font-size:15px;font-weight:400;color:var(--muted)"> جنيه</span></div>' +
        '<p style="color:var(--muted);margin:10px 0 0;font-size:12.5px">آخر رقم محفوظ — بنحدّثه دلوقتي…</p></div>';
    }
    var w;
    try { w = await (window.__mcWalletPrefetch || fetchWallet()); }
    catch (e) { box.innerHTML = '<div class="card" style="color:#f87171">' + esc(e.message) + '</div>'; return; }
    paintedAt = Date.now();
    try { localStorage.setItem('mc.wallet.cache', JSON.stringify({ balance_egp: w.balance_egp || 0, at: Date.now() })); } catch (e) {}
    var num = (w.wallet && w.wallet.number) || '01558288143';
    var pend = w.pending_topups || 0;
    var bal = Number(w.balance_egp || 0);
    var step = function (n, t) { return '<div style="display:flex;gap:10px;align-items:flex-start;padding:9px 0;border-top:1px solid var(--line)">' +
      '<div style="width:24px;height:24px;border-radius:50%;background:#1d4ed8;color:#fff;font-size:13px;display:flex;align-items:center;justify-content:center;flex:0 0 auto">' + n + '</div>' +
      '<div style="font-size:13.5px;line-height:1.6">' + t + '</div></div>'; };
    box.innerHTML =
      '<div class="card" style="text-align:center;padding:26px 18px;margin-bottom:14px">' +
        '<div class="crumb">رصيدك الحالي</div>' +
        '<div style="font-size:42px;font-weight:800;margin:6px 0 0;line-height:1.1">' + bal + '<span style="font-size:15px;font-weight:400;color:var(--muted)"> جنيه</span></div>' +
        (bal > 0 ? '' : '<p style="color:#fbbf24;margin:10px 0 0;font-size:13.5px">مفيش رصيد — اشحن من تحت</p>') +
        (pend ? '<div class="crumb" style="color:#fbbf24;margin-top:6px">' + pend + ' طلب تعبئة مستني موافقة</div>' : '') +
        '<div style="display:flex;gap:8px;justify-content:center;margin-top:16px;flex-wrap:wrap">' +
          '<button class="btn btn-primary btn-sm" id="wGoTop">اشحن رصيدك</button>' +
          '<a class="btn btn-ghost btn-sm" href="#/pricing">باقات الاشتراك</a></div></div>' +
      '<div class="card" style="margin-bottom:14px"><div class="crumb">إزاي تشحن في ٣ خطوات</div>' +
        step(1, 'حوّل المبلغ على رقم فودافون كاش <b style="font-family:var(--mono)">' + esc(num) + '</b> (' + esc((w.wallet && w.wallet.name) || '') + ') <button class="btn btn-ghost btn-sm" id="wCopy" style="margin-inline-start:6px;padding:2px 8px">انسخ</button>') +
        step(2, 'خُد رقم العملية من رسالة التحويل، وسجّله في الفورم تحت') +
        step(3, 'الرصيد بيزيد أول ما الإدارة توافق على الطلب') + '</div>' +
      '<div class="card" style="margin-bottom:14px"><div class="crumb">تعبئة رصيد</div>' +
        '<div class="grid g3" style="margin-top:10px;gap:10px">' +
          '<input id="wAmt" type="number" min="20" max="10000" placeholder="المبلغ بالجنيه" style="background:#0a0a14;border:1px solid var(--line);border-radius:10px;padding:10px;color:#eee">' +
          '<input id="wRef" placeholder="رقم العملية (من الرسالة)" style="background:#0a0a14;border:1px solid var(--line);border-radius:10px;padding:10px;color:#eee">' +
          '<input id="wFrom" placeholder="الرقم اللي حوّلت منه (اختياري)" style="background:#0a0a14;border:1px solid var(--line);border-radius:10px;padding:10px;color:#eee">' +
        '</div>' +
        '<div style="display:flex;gap:8px;align-items:center;margin-top:12px;flex-wrap:wrap"><button class="btn btn-primary btn-sm" id="wSend">ابعت الطلب</button><span id="wMsg" style="font-size:13px"></span></div></div>' +
      '<div class="card" style="margin-bottom:14px"><div class="crumb">طلبات التعبئة</div><div id="wTop" style="margin-top:8px"><span class="crumb">بجيب…</span></div></div>' +
      '<div class="card"><div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><div class="crumb" style="flex:1">سجل الحركات</div>' +
        '<select id="wKind" style="background:#0a0a14;border:1px solid var(--line);border-radius:8px;padding:6px;color:#eee;font-size:12.5px">' +
        '<option value="all">الكل</option><option value="topup">شحن</option><option value="purchase">شراء</option><option value="refund">استرجاع</option><option value="adjustment">تسوية</option></select></div>' +
        '<div id="wTx" style="margin-top:8px">' + ((w.transactions || []).length ? w.transactions.map(txRow).join('') : '<p style="color:var(--muted);margin:8px 0 0">مفيش حركات لسه.</p>') + '</div></div>';

    (async function () {
      var host = box.querySelector('#wTop');
      if (!host) return;
      try {
        var r = await api('/me/wallet/topups');
        var rows = r.topups || [];
        if (!rows.length) { host.innerHTML = '<p style="color:var(--muted);margin:0">مفيش طلبات تعبئة لسه.</p>'; return; }
        host.innerHTML = rows.slice(0, 8).map(function (t) {
          var st = t.status === 'approved' ? ['مقبول', '#4ade80'] : t.status === 'rejected' ? ['مرفوض', '#f87171'] : ['مستني موافقة', '#fbbf24'];
          var when = t.created_at ? String(t.created_at).slice(0, 16).replace('T', ' ') : '';
          return '<div style="display:flex;gap:10px;align-items:flex-start;padding:9px 0;border-top:1px solid var(--line)">' +
            '<div style="flex:1;min-width:0"><div style="font-size:13.5px">' + Number(t.amount_egp) + ' جنيه · عملية ' + esc(t.tx_ref || '') + '</div>' +
            '<div class="crumb">' + esc(when) + '</div>' +
            (t.status === 'rejected' && t.reject_reason ? '<div style="color:#f87171;font-size:12.5px;margin-top:3px">سبب الرفض: ' + esc(t.reject_reason) + '</div>' : '') +
            '</div><b style="color:' + st[1] + ';font-size:12.5px;white-space:nowrap">' + st[0] + '</b></div>';
        }).join('');
      } catch (e) { host.innerHTML = '<p style="color:#f87171;margin:0">' + esc(e.message) + '</p>'; }
    })();

    var go = box.querySelector('#wGoTop');
    if (go) go.onclick = function () { var f = box.querySelector('#wAmt'); if (f) { f.scrollIntoView({ behavior: 'smooth', block: 'center' }); f.focus(); } };
    box.querySelector('#wCopy').onclick = function () {
      try { navigator.clipboard.writeText(num); toast('اتنسخ', 'ok'); } catch (e) { toast(num, 'ok'); }
    };
    box.querySelector('#wSend').onclick = async function () {
      var msg = box.querySelector('#wMsg'), b = this;
      var amt = Number(box.querySelector('#wAmt').value), ref = box.querySelector('#wRef').value.trim(), from = box.querySelector('#wFrom').value.trim();
      msg.style.color = '#f87171';
      if (!amt || amt < 20) { msg.textContent = 'أقل مبلغ 20 جنيه.'; return; }
      if (ref.length < 4) { msg.textContent = 'رقم العملية لازم 4 حروف/أرقام على الأقل.'; return; }
      b.disabled = true; msg.style.color = 'var(--muted)'; msg.textContent = 'ببعت…';
      try {
        var r = await api('/me/wallet/topups', { method: 'POST', body: { amount_egp: amt, tx_ref: ref, from_wallet: from || undefined } });
        msg.style.color = '#4ade80'; msg.textContent = r.next || 'الطلب اتسجل ومستني موافقة الإدارة.';
        setTimeout(renderWallet, 1600);
      } catch (e) {
        b.disabled = false;
        msg.textContent = e.code === 'duplicate_tx_ref' ? 'رقم العملية ده متسجل قبل كده.' : e.code === 'rate_limited' ? 'حاولت كتير — استنى شوية.' : e.message;
      }
    };
    box.querySelector('#wKind').onchange = async function () {
      var host = box.querySelector('#wTx');
      host.innerHTML = '<p style="color:var(--muted);margin:8px 0 0">بجيب…</p>';
      try {
        var r = await api('/me/wallet/transactions?kind=' + encodeURIComponent(this.value) + '&limit=50');
        host.innerHTML = (r.transactions || []).length ? r.transactions.map(txRow).join('') : '<p style="color:var(--muted);margin:8px 0 0">مفيش حركات من النوع ده.</p>';
      } catch (e) { host.innerHTML = '<p style="color:#f87171;margin:8px 0 0">' + esc(e.message) + '</p>'; }
    };
  }

  /* ---------------- buy from balance ---------------- */
  async function buy(productId, btn) {
    if (!token()) { toast('سجّل دخول الأول', 'err'); location.hash = '#/account'; return; }
    var old = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = 'بشتري…'; }
    try {
      var r = await api('/me/wallet/purchase', { method: 'POST', body: { product_id: productId, request_id: rid() } });
      if (window.mcode && window.mcode.reloadAccess) window.mcode.reloadAccess();
      if (window.MC && window.MC.refreshAccess) window.MC.refreshAccess();
      var t = (r.product && r.product.title) || 'المنتج';
      if (window.modal) {
        window.modal('<h3>اتفتح فورًا 🎉</h3><p style="color:var(--muted)">' + esc(t) + ' بقى مفتوح لك.</p><p class="crumb">الرصيد بعد الشراء: ' + Number(r.balance_egp || 0) + ' جنيه</p><div style="display:flex;gap:8px;margin-top:12px"><a class="btn btn-primary btn-sm" href="#/tracks">شوف مساراتك</a><a class="btn btn-ghost btn-sm" href="#/wallet">المحفظة</a></div>');
      } else { toast('اتفتح: ' + t, 'ok'); }
      refreshBalance();
    } catch (e) {
      if (e.code === 'insufficient_balance') {
        var d = e.data || {};
        if (window.modal) window.modal('<h3>الرصيد مش كفاية للطلب</h3><p style="color:var(--muted)">ناقصك ' + Number(d.missing_egp || 0) + ' جنيه. رصيدك ' + Number(d.balance_egp || 0) + ' والسعر ' + Number(d.price_egp || 0) + '.</p><div style="display:flex;gap:8px;margin-top:12px"><a class="btn btn-primary btn-sm" href="#/wallet">عبّي رصيدك</a></div>');
        else toast('ناقصك ' + Number(d.missing_egp || 0) + ' جنيه', 'err');
      } else if (e.code === 'already_owned') {
        toast('المسار ده معاك أصلًا', 'ok');
      } else { toast(e.message, 'err'); }
    }
    if (btn) { btn.disabled = false; btn.textContent = old; }
  }

  function hookPricing() {
    var grid = document.querySelector('#priceGrid');
    if (grid && !grid.querySelector('[data-buy="track:"],[data-buy]')) {
      Array.prototype.forEach.call(grid.querySelectorAll('.price-card'), function (card) {
        var a = card.querySelector('a[href^="#/pay/"]');
        if (!a) return;
        var id = a.getAttribute('href').slice(6);
        if (card.querySelector('[data-buy]')) return;
        var b = document.createElement('button');
        b.className = 'btn btn-primary btn-sm'; b.textContent = 'اشتري من الرصيد'; b.dataset.buy = 'track:' + id;
        a.className = 'btn btn-ghost btn-sm';
        b.onclick = function () { buy('track:' + id, b); };
        a.parentNode.appendChild(b);
      });
    }
    var sec = document.getElementById('app');
    if (sec && !sec.querySelector('[data-buy="bundle:all"]')) {
      var ba = sec.querySelector('a[href="#/pay/bundle"]');
      if (ba) {
        var bb = document.createElement('button');
        bb.className = 'btn btn-primary btn-sm'; bb.textContent = 'اشتري الباقة من الرصيد'; bb.dataset.buy = 'bundle:all';
        bb.onclick = function () { buy('bundle:all', bb); };
        ba.className = 'btn btn-ghost btn-sm';
        ba.parentNode.appendChild(bb);
      }
    }
  }

  /* ---------------- header balance ---------------- */
  async function refreshBalance() {
    var stats = document.getElementById('topstats');
    if (!stats || !token()) return;
    try {
      var me = await api('/me');
      var bal = (me.wallet && me.wallet.balance_egp) || 0;
      var chip = stats.querySelector('[data-wallet]');
      if (!chip) {
        chip = document.createElement('a');
        chip.href = '#/wallet'; chip.dataset.wallet = '1'; chip.className = 'stat-chip';
        chip.style.cssText = 'display:inline-flex;align-items:center;gap:6px;padding:6px 10px;border-radius:10px;background:rgba(124,92,255,.16);color:#e9e6ff;font-size:12.5px;text-decoration:none';
        stats.insertBefore(chip, stats.firstChild);
      }
      chip.textContent = '💰 ' + bal;
      chip.title = 'رصيد المحفظة';
    } catch (e) { /* silent */ }
  }

  /* ---------------- admin wallet ---------------- */
  async function renderAdminWallet() {
    var u = user();
    if (!u || (u.role !== 'admin' && u.role !== 'teacher')) {
      return shell('<div class="card" style="text-align:center;padding:30px"><h3>الصفحة دي للإدارة بس</h3><a class="btn btn-primary btn-sm" href="#/account">الحساب</a></div>', 'محافظ الطلبة', '');
    }
    shell('<div id="awPending"><div class="card">بجيب الطلبات…</div></div><div id="awList" style="margin-top:14px"></div>', 'محافظ الطلبة', 'طلبات التعبئة والأرصدة.', '<a class="btn btn-ghost btn-sm" href="#/admin-tools">أدوات الإدارة</a>');
    var pend = document.getElementById('awPending');
    async function loadPending() {
      try {
        var r = await api('/admin/wallet/topups?status=pending&limit=30');
        var rows = r.topups || [];
        pend.innerHTML = '<div class="card"><div class="crumb">طلبات تعبئة مستنية (' + (r.total || rows.length) + ')</div>' +
          (rows.length ? rows.map(function (t) {
            return '<div style="display:flex;gap:10px;align-items:center;padding:10px 0;border-top:1px solid var(--line);flex-wrap:wrap">' +
              '<div style="flex:1;min-width:160px"><b style="font-size:14px">' + Number(t.amount_egp) + ' جنيه</b>' +
              '<div class="crumb">' + esc((t.student && (t.student.name || t.student.email)) || '') + ' · عملية ' + esc(t.tx_ref || '') + (t.from_wallet ? ' · من ' + esc(t.from_wallet) : '') + '</div></div>' +
              '<button class="btn btn-primary btn-sm" data-ok="' + esc(t.id) + '">موافقة</button>' +
              '<button class="btn btn-ghost btn-sm" data-no="' + esc(t.id) + '" style="color:#f87171">رفض</button></div>';
          }).join('') : '<p style="color:var(--muted);margin:8px 0 0">مفيش طلبات معلّقة.</p>') + '</div>';
        pend.querySelectorAll('[data-ok]').forEach(function (b) {
          b.onclick = async function () {
            b.disabled = true;
            try { var r2 = await api('/admin/wallet/topups/' + b.dataset.ok, { method: 'POST', body: { status: 'approved' } }); toast('اتوافق — رصيد الطالب بقى ' + r2.balance_egp, 'ok'); loadPending(); loadWallets(); }
            catch (e) { toast(e.code === 'not_pending' ? 'الطلب اتراجع قبل كده' : e.message, 'err'); b.disabled = false; }
          };
        });
        pend.querySelectorAll('[data-no]').forEach(function (b) {
          b.onclick = async function () {
            var reason = prompt('سبب الرفض؟');
            if (!reason) return;
            try { await api('/admin/wallet/topups/' + b.dataset.no, { method: 'POST', body: { status: 'rejected', reason: reason } }); toast('اترفض', 'ok'); loadPending(); }
            catch (e) { toast(e.message, 'err'); }
          };
        });
      } catch (e) { pend.innerHTML = '<div class="card" style="color:#f87171">' + esc(e.message) + '</div>'; }
    }
    var list = document.getElementById('awList');
    async function loadWallets(q) {
      list.innerHTML = '<div class="card">بجيب الأرصدة…</div>';
      try {
        var r = await api('/admin/wallets?limit=30' + (q ? '&q=' + encodeURIComponent(q) : ''));
        list.innerHTML = '<div class="card"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><div class="crumb" style="flex:1">أرصدة الطلبة (' + (r.total || 0) + ')</div>' +
          '<input id="awQ" placeholder="بحث بالاسم أو البريد الإلكتروني" value="' + esc(q || '') + '" style="background:#0a0a14;border:1px solid var(--line);border-radius:8px;padding:6px 8px;color:#eee;font-size:12.5px"></div>' +
          '<div style="margin-top:8px">' + (r.wallets || []).map(function (w) {
            var uu = w.user || {};
            return '<div style="display:flex;gap:10px;align-items:center;padding:9px 0;border-top:1px solid var(--line);flex-wrap:wrap">' +
              '<div style="flex:1;min-width:150px;font-size:13.5px">' + esc(uu.name || '') + '<div class="crumb">' + esc(uu.email || '') + ' · ' + (w.transactions_count || 0) + ' حركة</div></div>' +
              '<b>' + Number(w.balance_egp || 0) + ' جنيه</b>' +
              '<button class="btn btn-ghost btn-sm" data-det="' + esc(uu.id) + '">السجل</button></div>';
          }).join('') + '</div></div>';
        var qq = list.querySelector('#awQ');
        qq.onkeydown = function (e) { if (e.key === 'Enter') loadWallets(qq.value.trim()); };
        list.querySelectorAll('[data-det]').forEach(function (b) {
          b.onclick = async function () {
            try {
              var d = await api('/admin/users/' + b.dataset.det + '/wallet?limit=30');
              var acc = d.access || {};
              var html = '<h3>' + esc((d.user && d.user.name) || '') + '</h3>' +
                '<p class="crumb">الرصيد: ' + Number(d.balance_egp || 0) + ' جنيه · ' + (acc.all ? 'عنده الباقة كاملة' : 'مسارات: ' + ((acc.tracks || []).join(', ') || 'مفيش')) + '</p>' +
                '<div style="margin:10px 0">' + ((d.transactions || []).length ? d.transactions.map(txRow).join('') : '<p style="color:var(--muted)">مفيش حركات.</p>') + '</div>' +
                '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><input id="adjAmt" type="number" placeholder="مبلغ (+ استرجاع / - خصم)" style="background:#0a0a14;border:1px solid var(--line);border-radius:8px;padding:8px;color:#eee;width:180px">' +
                '<input id="adjWhy" placeholder="السبب" style="background:#0a0a14;border:1px solid var(--line);border-radius:8px;padding:8px;color:#eee;flex:1;min-width:140px">' +
                '<button class="btn btn-primary btn-sm" id="adjGo">تسوية</button></div><div id="adjMsg" style="margin-top:8px;font-size:13px"></div>';
              window.modal(html);
              document.getElementById('adjGo').onclick = async function () {
                var amt = Number(document.getElementById('adjAmt').value), why = document.getElementById('adjWhy').value.trim();
                var m = document.getElementById('adjMsg');
                try {
                  var rr = await api('/admin/users/' + b.dataset.det + '/wallet/adjust', { method: 'POST', body: { amount_egp: amt, reason: why } });
                  m.style.color = '#4ade80'; m.textContent = 'تم — الرصيد بقى ' + rr.balance_egp;
                  loadWallets(qq.value.trim());
                } catch (e) { m.style.color = '#f87171'; m.textContent = e.message; }
              };
            } catch (e) { toast(e.message, 'err'); }
          };
        });
      } catch (e) { list.innerHTML = '<div class="card" style="color:#f87171">' + esc(e.message) + '</div>'; }
    }
    loadPending(); loadWallets('');
  }

  var _watchOn = false;
  function watchPricing() {
    if (_watchOn) return;
    var app = document.getElementById('app');
    if (!app) return;
    _watchOn = true;
    var t = null;
    new MutationObserver(function () {
      if ((location.hash || '').indexOf('#/pricing') !== 0) return;
      clearTimeout(t);
      t = setTimeout(hookPricing, 120);
    }).observe(app, { childList: true, subtree: true });
  }

  /* ---------------- wiring ---------------- */
  function handle() {
    var h = (location.hash || '#/').slice(2);
    var p = h.split('?')[0].split('/')[0];
    if (p === 'wallet') return renderWallet();
    if (p === 'admin-wallet') return renderAdminWallet();
    if (p === 'pricing') { [200, 500, 900, 1500, 2400, 4000, 6500].forEach(function (t) { setTimeout(hookPricing, t); }); watchPricing(); }
  }
  window.addEventListener('hashchange', function () { [0, 120, 350, 700, 1200, 2000, 3000, 4200].forEach(function (t) { setTimeout(handle, t); }); });
  setTimeout(function () {
    var nav = document.getElementById('mainnav');
    if (nav && !nav.querySelector('[data-nav="wallet"]')) {
      var a = document.createElement('a');
      a.href = '#/wallet'; a.dataset.nav = 'wallet'; a.textContent = 'المحفظة';
      nav.insertBefore(a, nav.querySelector('[data-nav="pricing"]'));
    }
    [0, 300, 700, 1400, 2200, 3200, 4400].forEach(function (t) { setTimeout(handle, t); });
    refreshBalance();
    setInterval(refreshBalance, 60000);
  }, 560);
  /* route keeper: beat any later router render for the pages this chunk owns */
  setInterval(function () {
    var h = (location.hash || '#/').slice(2).split('?')[0];
    if (h === 'pricing') { if (document.getElementById('app') && !document.querySelector('[data-buy]')) hookPricing(); return; }
    if (h === 'wallet' && !document.getElementById('wBox')) {
      var app = document.getElementById('app');
      if (app && (app.innerText || '').indexOf('المحفظة') < 0) renderWallet();
      return;
    }
    if (h === 'admin-wallet' && !document.getElementById('awPending')) {
      var a2 = document.getElementById('app');
      if (a2 && (a2.innerText || '').indexOf('محافظ الطلبة') < 0) renderAdminWallet();
    }
  }, 900);

  window.mcodeBuyFromBalance = buy;
  if (window.mcRoute) { window.mcRoute('wallet', handle); window.mcRoute('admin-wallet', handle); window.mcRoute('pricing', handle); }
})();
