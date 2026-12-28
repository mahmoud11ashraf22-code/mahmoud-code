/* MAHMOUD CODE — module 24: courses store, Vodafone Cash subscription, my orders, lesson lock */
(function () {
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';

  /* Arabic display names for tracks whose server title is still English */
  var AR = {
    fullstack: 'Full Stack',
    apis: 'واجهات API والتكامل',
    cpp: '++C',
    ai: 'الذكاء الاصطناعي',
    security: 'الأمن السيبراني',
    data: 'علم البيانات',
    algorithms: 'الخوارزميات وهياكل البيانات',
    gamedev: 'تطوير الألعاب',
    mobile: 'تطوير الموبايل',
    uiux: 'تصميم الواجهات UI/UX'
  };
  function title(t) { return AR[t.id] || t.title || t.id; }
  window.mcTrackTitle = function (id, fallback) { return AR[id] || fallback || id; };

  var tracks = null, pricing = null, orders = null, refs = null, showAll = false, ordersErr = '';
  var busy = false, err = '';

  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function app() { return document.getElementById('app'); }
  function staff() { return !!(window.mcStaff && window.mcStaff()); }

  /* staff accounts manage the platform: no student chips, no student store */
  (function staffCSS() {
    var st = document.createElement('style');
    st.textContent = 'body.mc-staff #chipXp,body.mc-staff #chipStreak{display:none!important}' +
      'body.mc-locked-lesson #app > *:not(#mcLockScreen){display:none!important}';
    document.head.appendChild(st);
    try { if (staff()) document.body.classList.add('mc-staff'); } catch (e) {}
  })();
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function money(n) { return Number(n || 0).toLocaleString('en-US'); }
  function hash() { return (location.hash || '#/').slice(2); }
  function parts() { return hash().split('/'); }
  function isStore() { var p = parts(); return p[0] === 'courses' && !p[1]; }
  function isPay() { var p = parts(); return p[0] === 'courses' && p[1] === 'pay'; }
  function isOrders() { var p = parts(); return p[0] === 'courses' && p[1] === 'orders'; }
  function isRefs() { var p = parts(); return p[0] === 'courses' && p[1] === 'referrals'; }
  function mine() { return isStore() || isPay() || isOrders() || isRefs(); }

  /* حماية من الدبل-كليك: نفس طلب الـPOST مبيتبعتش مرتين وهو في الطريق */
  var __inflight = {};
  async function call(path, opts) {
    opts = opts || {};
    var post = String(opts.method || 'GET').toUpperCase() === 'POST';
    var k = post ? (path + '|' + (opts.body ? JSON.stringify(opts.body) : '')) : '';
    if (post && __inflight[k]) { var de = new Error('الطلب ده اتبعت خلاص — استنى رد السيرفر لحظة.'); de.code = 'duplicate_inflight'; throw de; }
    if (post) __inflight[k] = 1;
    try { return await callRaw(path, opts); } finally { if (post) delete __inflight[k]; }
  }
  async function callRaw(path, opts) {
    opts = opts || {};
    var auth = (token() && !opts.anon) ? { authorization: 'Bearer ' + token() } : {};
    var r = await fetch(API + path, {
      method: opts.method || 'GET',
      headers: Object.assign({ 'content-type': 'application/json' }, auth),
      body: opts.body ? JSON.stringify(opts.body) : undefined
    });
    var j = await r.json().catch(function () { return {}; });
    if (!r.ok) {
      var e = new Error((j && j.error && j.error.message) || ('HTTP ' + r.status));
      e.code = (j && j.error && j.error.code) || '';
      e.status = r.status;
      e.body = j;
      throw e;
    }
    return j;
  }

  async function loadTracks(force) {
    if (tracks && !force) return tracks;
    if (busy) return null;
    busy = true;
    try {
      tracks = staff() ? await call('/tracks', { anon: true }) : await call('/tracks');
      err = '';
    } catch (e) {
      err = e.status === 401 ? 'جلستك انتهت — سجّل دخول تاني.' : 'مش قادر أجيب الكورسات دلوقتي — اتأكد من الاتصال وجرّب تاني.';
      tracks = null;
    }
    busy = false;
    return tracks;
  }
  async function loadPricing() {
    if (pricing) return pricing;
    try { pricing = await call('/pricing'); } catch (e) { pricing = null; }
    return pricing;
  }
  async function loadRefs(force) {
    if (refs && !force) return refs;
    try { refs = await call('/me/referrals'); } catch (e) { refs = null; }
    return refs;
  }
  async function loadOrders(force) {
    if (orders && !force) return orders;
    try { var j = await call('/me/orders'); orders = j.orders || j.payments || []; ordersErr = ''; }
    catch (e) { orders = null; ordersErr = e && e.status === 401 ? 'جلستك انتهت — سجّل دخول تاني.' : 'مش قادر أجيب طلباتك دلوقتي — اتأكد من الاتصال وجرّب تاني.'; }
    return orders;
  }

  var STATUS = {
    pending: ['قيد المراجعة', '#fbbf24', 'rgba(251,191,36,.14)'],
    approved: ['متفعّل', '#4ade80', 'rgba(74,222,128,.16)'],
    rejected: ['مرفوض', '#f87171', 'rgba(248,113,113,.14)']
  };
  function pill(st) {
    var s = STATUS[st] || [st || '—', '#c9b8ff', 'rgba(124,92,255,.14)'];
    return '<span class="pill" style="background:' + s[2] + ';color:' + s[1] + '">' + esc(s[0]) + '</span>';
  }

  /* ---------------- store ---------------- */
  function card(t) {
    var owned = !!t.owned;
    var known = !!tracks;                       /* prices are unknown until /tracks lands */
    var free = known && (!t.price_egp || Number(t.price_egp) <= 0);
    var state = owned ? ['مفتوح لك', '#4ade80', 'rgba(74,222,128,.16)'] : (!known ? ['…', '#8b8fa3', 'rgba(255,255,255,.08)'] : (free ? ['مجاني', '#22e1ff', 'rgba(34,225,255,.14)'] : ['مقفول', '#fbbf24', 'rgba(251,191,36,.14)']));
    var price = owned ? 'مفتوح' : (!known ? '…' : (free ? 'مجاني' : money(t.price_egp) + ' جنيه'));
    var actions = owned
      ? '<a class="btn btn-ghost btn-sm" href="#/track/' + esc(t.id) + '">افتح المسار</a>'
      : (free
        ? '<a class="btn btn-primary btn-sm" href="#/track/' + esc(t.id) + '">ابدأ المسار</a>'
        : '<a class="btn btn-primary btn-sm" href="#/courses/pay/' + esc(t.id) + '">اشترك</a>' +
          (t.preview_lesson_id ? '<a class="btn btn-ghost btn-sm" href="#/lesson/' + esc(t.preview_lesson_id) + '">درس معاينة</a>' : ''));
    var col = t.color || '#6C2BD9';
    var letter = String(t.title || t.id || '').trim().charAt(0);
    return '<div class="track" style="margin-bottom:12px">' +
      '<div class="track-top" style="display:flex;align-items:center;gap:11px">' +
        '<div class="track-ico" style="background:linear-gradient(135deg,' + col + '33,' + col + '18);color:' + col + ';border-color:' + col + '55;flex:0 0 auto">' + esc(letter) + '</div>' +
        '<div style="flex:1;min-width:0"><h4 style="margin:0">' + nameHtml(t) + '</h4>' +
          '<div class="sub" style="margin-top:3px">' + (t.lessons || 0) + ' درس' + (t.subtitle ? ' · ' + esc(t.subtitle) : '') + '</div></div>' +
        '<span class="pill" style="background:' + state[2] + ';color:' + state[1] + ';flex:0 0 auto">' + state[0] + '</span>' +
      '</div>' +
      '<div class="track-foot" style="display:flex;justify-content:space-between;align-items:center;margin-top:12px">' +
        '<span style="font-weight:800;font-size:16px;color:' + (owned || free ? '#4ade80' : 'inherit') + '">' + price + '</span>' +
        '<span>' + (owned ? 'المسار مفتوح على حسابك' : (free ? 'متاح مجانًا' : 'دفع مرة واحدة')) + '</span>' +
      '</div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px">' + actions + '</div>' +
      ((owned || free) ? '' : '<div class="crumb" style="font-size:11.5px;margin-top:8px">بعد التحويل اكتب الرقم اللي حوّلت منه — بنأكد الطلب خلال ١٢ ساعة كأقصى مدة.</div>') +
      '</div>';
  }

  function bundleCard(list, b) {
    var total = list.reduce(function (s, t) { return s + Number(t.price_egp || 0); }, 0);
    var price = Number(b.price_egp || 0);
    var save = Math.max(0, total - price);
    var ownedBundle = list.length > 0 && list.every(function (t) { return t.owned; });
    return '<div class="card" style="margin-bottom:16px;border:2px solid rgba(124,92,255,.75);background:linear-gradient(165deg,rgba(124,92,255,.22),rgba(10,10,20,.75));box-shadow:0 10px 30px rgba(124,92,255,.18)">' +
      '<div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap">' +
      '<div style="flex:1;min-width:190px">' +
      '<div style="font-size:19px;font-weight:900;line-height:1.4">الباقة الشاملة — كل المسارات</div>' +
      '<div style="color:var(--muted);font-size:13px;margin-top:6px;line-height:1.7">' + list.length + ' مسار · كل الدروس والامتحانات · أي مسار جديد يتضاف يبقى لك</div>' +
      '</div>' +
      (ownedBundle
        ? '<div style="text-align:center;min-width:150px"><div style="font-size:20px;font-weight:900;color:#4ade80">الباقة مفعّلة ✓</div>' +
          '<div class="crumb" style="margin-top:4px">كل المسارات مفتوحة على حسابك</div></div>'
        : '<div style="text-align:center;min-width:150px">' +
          '<div style="font-size:34px;font-weight:900;color:#c4b5fd;line-height:1.1">' + money(price) + '<span style="font-size:14px;font-weight:600;color:var(--muted)"> جنيه</span></div>' +
          '<div class="crumb" style="margin-top:6px">لو اشتريت كل مسار لوحده: ' + money(total) + ' جنيه</div>' +
          (save ? '<div class="crumb" style="color:#4ade80;font-weight:700">توفير ' + money(save) + ' جنيه</div>' : '') +
          '<a class="btn btn-primary btn-sm" style="margin-top:10px" href="#/courses/pay/bundle">اشترك في الباقة</a></div>') +
      '</div></div>';
  }

  function autoRef() {
    var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; };
    return 'MC' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes()) + p(d.getSeconds()) + '-' + Math.random().toString(36).slice(2, 6).toUpperCase();
  }

  function guestHero(list) {
    if (token()) return '';
    var n = (list && list.length) || 0;
    return '<div class="card" style="margin-bottom:14px;border:1px solid rgba(124,92,255,.45);background:linear-gradient(160deg,rgba(124,92,255,.16),rgba(10,10,20,.5))">' +
      '<h2 style="margin:0 0 6px;font-size:clamp(19px,5vw,26px)">اتعلم برمجة من الصفر — بالعربي</h2>' +
      '<p class="crumb" style="margin:0 0 12px">' + (n ? n + ' مسار مرتبين' : 'مسارات مرتبة') + ': من أول سطر كود لحد مشروع كامل. أول درس في كل مسار مجاني تجربه قبل ما تدفع.</p>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
      '<a class="btn btn-primary btn-sm" href="#/account">اعمل حساب مجاني</a>' +
      '<a class="btn btn-ghost btn-sm" href="#/roadmap">شوف المسارات</a>' +
      '<a class="btn btn-ghost btn-sm" href="#/lesson/html-01">جرّب درس مجاني</a></div></div>';
  }

  function drawStore() {
    var a = app();
    if (!a) return;
    if (!tracks && !err) { a.innerHTML = '<section class="sec" style="padding-top:20px"><div class="card">بجيب الكورسات…</div></section>'; return; }
    if (err) {
      a.innerHTML = '<section class="sec" style="padding-top:20px"><div class="card" style="text-align:center;padding:26px">' +
        '<div style="font-size:30px;line-height:1">📡</div>' +
        '<h3 style="margin:10px 0 6px">' + esc(err) + '</h3>' +
        '<button class="btn btn-primary btn-sm" id="cRetry">جرّب تاني</button></div></section>';
      var rb = a.querySelector('#cRetry');
      if (rb) rb.onclick = function () { rb.disabled = true; rb.textContent = 'بحاول…'; tracks = null; err = ''; drawStore(); loadTracks(true).then(function () { render(); }); };
      return;
    }
    var list = tracks.tracks || [];
    if (!list.length) {
      a.innerHTML = '<section class="sec" style="padding-top:20px"><div class="card" style="text-align:center;padding:26px">' +
        '<div style="font-size:30px;line-height:1">📚</div>' +
        '<h3 style="margin:10px 0 6px">مفيش كورسات متاحة دلوقتي</h3>' +
        '<p class="crumb" style="margin:0">بنجهّز المسارات — جرّب تحديث الصفحة بعد شوية.</p>' +
        '<button class="btn btn-primary btn-sm" id="cRetry" style="margin-top:12px">جرّب تاني</button></div></section>';
      var rb0 = a.querySelector('#cRetry');
      if (rb0) rb0.onclick = function () { tracks = null; drawStore(); loadTracks(true).then(function () { render(); }); };
      return;
    }
    var b = tracks.bundle || {};
    var w = tracks.wallet || {};
    var total = list.reduce(function (s, t) { return s + Number(t.price_egp || 0); }, 0);
    var ownedList = list.filter(function (t) { return t.owned; });
    var ownedCount = ownedList.length;
    var allOwned = ownedCount === list.length && list.length > 0;
    var myOnly = ownedCount > 0 && !allOwned && !showAll;
    var pending = (orders || []).filter(function (p) { return p.status === 'pending'; });
    a.innerHTML = '<section class="sec" style="padding-top:10px">' + guestHero(list) +
      (staff() ? '<div class="card" style="margin-bottom:12px;border:1px solid rgba(251,191,36,.45);color:#fbbf24;font-size:13.5px">' +
        'معاينة كطالب جديد — الأرقام والحالة اللي الطالب بيشوفها. مفيش صلاحياتك كأدمن هنا.' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">' +
        '<a class="btn btn-ghost btn-sm" href="#/admin-pay">طابور الدفع</a>' +
        '<a class="btn btn-ghost btn-sm" href="#/admin">لوحة الإدارة</a></div></div>' : '') +
      '<div class="sec-head"><div><h2>الكورسات</h2><p>كل مسار بسعره — بتفتحه بتحويل فودافون كاش على رقم المنصة.</p></div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap"><a class="btn btn-ghost btn-sm" href="#/courses/referrals">الإحالات والخصم</a>' +
      '<a class="btn btn-ghost btn-sm" href="#/courses/orders">طلباتي' + (pending.length ? ' (' + pending.length + ')' : '') + '</a></div></div>' +
      (b.price_egp ? bundleCard(list, b) : '') +
      (ownedCount > 0
        ? '<div class="sec-head" style="margin:6px 0 10px"><div><h3 style="margin:0">كورساتك (' + ownedCount + ')</h3><p class="crumb" style="margin:4px 0 0">دي المسارات اللي اشتركت فيها</p></div></div>'
        : '<div class="crumb" style="margin-bottom:10px">' + list.length + ' مسار متاح — اختار اللي يناسبك</div>') +
      (ownedCount > 0 ? ownedList.map(card).join('') : list.map(card).join('')) +
      (ownedCount > 0 && !allOwned
        ? (showAll
          ? '<div class="sec-head" style="margin:18px 0 10px"><div><h3 style="margin:0">كل المسارات (' + list.length + ')</h3></div>' +
            '<button class="btn btn-ghost btn-sm" id="cHideAll">اقفل القائمة</button></div>' +
            list.filter(function (t) { return !t.owned; }).map(card).join('')
          : '<button class="btn btn-primary" id="cMore" style="width:100%;justify-content:center;margin:6px 0 14px">اشترك في كورس إضافي</button>')
        : '') +
      (w.number ? '<div class="card" style="margin-top:14px"><div class="crumb">التحويل</div><p style="margin:6px 0 0;font-size:13.5px">فودافون كاش على <b style="font-family:var(--mono);direction:ltr">' + esc(w.number) + '</b>' + (w.name ? ' (' + esc(w.name) + ')' : '') + ' — وبعد التحويل اختار المسار وسجّل رقمك، والإدارة بتفعّله.</p></div>' : '') +
      '</section>';
    var moreBtn = a.querySelector('#cMore');
    if (moreBtn) moreBtn.onclick = function () { showAll = true; drawStore(); };
    var hideBtn = a.querySelector('#cHideAll');
    if (hideBtn) hideBtn.onclick = function () { showAll = false; drawStore(); };
  }

  /* ---------------- subscribe ---------------- */
  function payTarget() { return parts()[2] || ''; }

  function drawPay() {
    var a = app();
    if (!a) return;
    var target = payTarget();
    var bundle = target === 'bundle';
    var list = (tracks && tracks.tracks) || [];
    var t = bundle ? null : list.filter(function (x) { return x.id === target; })[0];
    var price = bundle ? Number((tracks && tracks.bundle && tracks.bundle.price_egp) || 0) : (t ? Number(t.price_egp || 0) : 0);
    var name = bundle ? ((tracks && tracks.bundle && tracks.bundle.title) || 'الباقة الشاملة') : (t ? title(t) : target);
    var nameH = /[\u0600-\u06FF]/.test(String(name)) ? esc(name) : '<bdi dir="ltr" style="unicode-bidi:isolate">' + esc(name) + '</bdi>';
    var w = (tracks && tracks.wallet) || (pricing && pricing.wallet) || {};
    /* the server's how-to still tells the student to grab a transaction id — that step is gone from the flow */
    var steps = ((pricing && pricing.how_to_pay) || []).filter(function (x) { return !/رقم العملية|Transaction ID|tx_ref|reference/i.test(String(x || '')); });
    var refPct = (refs && refs.discount_percent) || 0;
    var netPrice = refPct ? Math.max(0, Math.round(price * (100 - refPct) / 100)) : price;
    if (!tracks) { a.innerHTML = '<section class="sec" style="padding-top:20px"><div class="card">بجهّز الطلب…</div></section>'; return; }
    if (!bundle && !t) { a.innerHTML = '<section class="sec" style="padding-top:20px"><div class="card" style="color:#f87171">المسار ده مش موجود.</div><a class="btn btn-ghost btn-sm" href="#/courses">رجوع للكورسات</a></section>'; return; }
    if ((bundle && !price) || (!bundle && (!t.purchasable && !price))) {
      a.innerHTML = '<section class="sec" style="padding-top:20px"><div class="card">الاشتراك في ده مش متاح دلوقتي.</div><a class="btn btn-ghost btn-sm" href="#/courses">رجوع للكورسات</a></section>';
      return;
    }
    if (t && t.owned) { a.innerHTML = '<section class="sec" style="padding-top:20px"><div class="card" style="color:#4ade80">المسار ده مفتوح على حسابك بالفعل ✓</div><a class="btn btn-ghost btn-sm" href="#/courses">رجوع للكورسات</a></section>'; return; }
    a.innerHTML = '<section class="sec" style="padding-top:22px">' +
      '<div class="sec-head"><div><h2>الاشتراك</h2><p>' + esc(name) + ' — ' + money(price) + ' جنيه</p></div>' +
      '<a class="btn btn-ghost btn-sm" href="#/courses">غيّر الاختيار</a></div>' +
      '<div class="grid g2">' +
      '<div class="card"><div class="crumb">الخطوة 1</div><h3 style="margin:6px 0">حوّل ' + money(netPrice) + ' جنيه على المحفظة</h3>' +
      (refPct ? '<div class="crumb" style="color:#a78bfa">خصم إحالات ' + refPct + '% مطبّق: ' + money(price) + ' → ' + money(netPrice) + ' جنيه (السيرفر هو اللي بيحسبه)</div>' : '') +
      '<p style="color:var(--muted);font-size:13.5px">حوّل من فودافون كاش على الرقم ده بالظبط:</p>' +
      '<div class="wallet-box"><b id="cWallet" dir="ltr">' + esc(w.number || '—') + '</b>' +
      '<button class="btn btn-ghost btn-sm" id="cCopy">انسخ الرقم</button></div>' +
      (w.name ? '<div class="crumb" style="margin-top:8px">باسم ' + esc(w.name) + '</div>' : '') +
      (steps.length ? '<ol style="margin:12px 0 0;padding-inline-start:20px;color:var(--muted);font-size:13px;line-height:1.9">' + steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>' : '') +
      '</div>' +
      '<div class="card"><div class="crumb">الخطوة 2</div><h3 style="margin:6px 0">سجّل التحويل</h3>' +
      '<label class="field"><span>الرقم اللي حوّلت منه (١١ رقم)</span>' +
      '<input id="cFrom" placeholder="01xxxxxxxxx" dir="ltr" inputmode="numeric" maxlength="11"></label>' +
      '<button class="btn btn-primary" id="cSend" style="width:100%;justify-content:center"' + (staff() ? ' disabled' : '') + '>حوّلت — ابعت الطلب</button>' +
      (staff() ? '<div class="crumb" style="margin-top:8px;color:#fbbf24">وضع المعاينة: الزرار متوقف، مفيش طلب هيتسجل من حسابك.</div>' : '') +
      '<div class="crumb" style="margin-top:10px">الدفع مرة واحدة، والمسار مفتوح على طول.</div>' +
      '<div id="cOut" style="margin-top:12px;font-size:13.5px"></div>' +
      '</div></div>' +
      '<div class="card" style="margin-top:14px"><div class="crumb">بعد الإرسال</div>' +
      '<p style="color:var(--muted);font-size:13.5px;margin:0">الطلب بيروح للإدارة، وحالته تفضل «قيد المراجعة». بنأكد الطلب خلال ١٢ ساعة كأقصى مدة، وأول ما يتأكد المسار بيتفتح على حسابك — تقدر تتابع الحالة من «طلباتي».</p>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;align-items:center">' +
      '<span class="crumb">محتاج مساعدة؟ واتساب <b dir="ltr" style="font-family:var(--mono)">01558288143</b></span>' +
      '<a class="btn btn-ghost btn-sm" href="https://wa.me/201558288143" target="_blank" rel="noopener">كلّمنا على واتساب</a></div></div>' +
      '</section>';

    var copyBtn = a.querySelector('#cCopy');
    if (copyBtn) copyBtn.onclick = async function () {
      try { await navigator.clipboard.writeText(String(w.number || '')); copyBtn.textContent = 'اتنسخ ✓'; }
      catch (e) { copyBtn.textContent = 'انسخه بإيدك'; }
      setTimeout(function () { copyBtn.textContent = 'انسخ الرقم'; }, 1800);
    };

    var send = a.querySelector('#cSend');
    if (send) send.onclick = async function () {
      var out = a.querySelector('#cOut');
      var from = (a.querySelector('#cFrom').value || '').replace(/\D/g, '');
      if (!/^01\d{9}$/.test(from)) { out.innerHTML = '<span style="color:#f87171">اكتب رقم المحفظة اللي حوّلت منه صح — ١١ رقم ويبدأ بـ ٠١.</span>'; return; }
      send.disabled = true; send.textContent = 'بيبعت…';
      out.innerHTML = '';
      var body = { product_id: bundle ? 'bundle:all' : ('track:' + target), sender_phone: from };
      /* مفيش مرجع من الطالب: بنبعت من غير reference، ولو السيرفر لسه بيرفضه نبعت مرجع داخلي تلقائي */
      var sendOrder = function (b) { return call('/me/orders', { method: 'POST', body: b }); };
      try {
        var j;
        try { j = await sendOrder(body); }
        catch (e1) {
          if (e1 && (e1.code === 'invalid_reference' || e1.code === 'missing_reference')) { body.reference = autoRef(); j = await sendOrder(body); }
          else throw e1;
        }
        var o = (j && j.order) || j || {};
        orders = null;
        out.innerHTML = '<div class="card" style="border:1px solid rgba(74,222,128,.4);color:#4ade80;margin-top:6px">تم إرسال الطلب ✓ رقم الطلب <b dir="ltr">' + esc(o.id || '') + '</b> — ' + money(o.price_egp || price) + ' جنيه' +
          (o.discount_percent ? ' <span style="color:#a78bfa">(بعد خصم ' + o.discount_percent + '% من ' + money(o.list_price_egp) + ')</span>' : '') +
          ' · ' + pill(o.status || 'pending') + '</div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">' +
          '<a class="btn btn-ghost btn-sm" href="#/courses/orders">شوف طلباتي</a>' +
          '<a class="btn btn-ghost btn-sm" href="https://wa.me/201558288143?text=' + encodeURIComponent('تحويل اشتراك — رقم الطلب ' + (o.id || '') + ' — ' + name + ' — ' + money(o.price_egp || price) + ' جنيه') + '" target="_blank" rel="noopener">ابعت صورة التحويل</a></div>';
        tracks = null;
      } catch (e) {
        var msg = e.message || 'مش قادر أبعت الطلب.';
        if (e.code === 'invalid_sender_phone' || e.code === 'invalid_from_wallet') msg = 'رقم المحفظة اللي حوّلت منه مش صح — ١١ رقم ويبدأ بـ ٠١.';
        else if (e.code === 'already_owned') msg = 'المسار ده مفتوح على حسابك بالفعل.';
        else if (e.code === 'bundle_unavailable') msg = 'الباقة مش متاحة دلوقتي.';
        else if (e.code === 'invalid_items' || e.code === 'unknown_item') msg = 'المسار ده مش متاح للاشتراك.';
        else if (e.status === 401) msg = 'جلستك انتهت — سجّل دخول تاني.';
        out.innerHTML = '<span style="color:#f87171">' + esc(msg) + '</span>';
      }
      send.disabled = false; send.textContent = 'حوّلت — ابعت الطلب';
    };
  }

  /* ---------------- my orders ---------------- */
  function drawOrders() {
    var a = app();
    if (!a) return;
    if (!orders) {
      if (ordersErr) {
        a.innerHTML = '<section class="sec" style="padding-top:20px"><div class="card" style="text-align:center;padding:26px">' +
          '<div style="font-size:30px;line-height:1">📡</div><h3 style="margin:10px 0 6px">' + esc(ordersErr) + '</h3>' +
          '<button class="btn btn-primary btn-sm" id="oRetry">جرّب تاني</button></div></section>';
        var ob = a.querySelector('#oRetry');
        if (ob) ob.onclick = function () { ob.disabled = true; ob.textContent = 'بحاول…'; orders = null; ordersErr = ''; drawOrders(); loadOrders(true).then(function () { render(); }); };
        return;
      }
      a.innerHTML = '<section class="sec" style="padding-top:20px"><div class="card">بجيب طلباتك…</div></section>';
      return;
    }
    if (!orders.length) {
      a.innerHTML = '<section class="sec" style="padding-top:20px"><div class="card" style="text-align:center;padding:26px">' +
        '<div style="font-size:30px;line-height:1">🧾</div><h3 style="margin:10px 0 6px">مفيش طلبات لسه</h3>' +
        '<p class="crumb" style="margin:0">أول ما تشترك في مسار، طلبك هيظهر هنا وحالته هتتحدّث أول ما الإدارة تأكده.</p>' +
        '<a class="btn btn-primary btn-sm" href="#/courses" style="margin-top:12px">شوف الكورسات</a></div></section>';
      return;
    }
    var rows = orders.map(function (p) {
      var rawItems = p.items && p.items.length ? p.items : (p.product_id ? [p.product_id] : []);
      var firstId = String(rawItems[0] || '').replace(/^track:/, '');
      var retarget = (firstId === 'bundle' || firstId === 'bundle:all') ? 'bundle' : firstId;
      var items = rawItems.map(function (i) {
        var id = String(i).replace(/^track:/, '');
        return (id === 'bundle' || id === 'bundle:all') ? 'الباقة الشاملة' : window.mcTrackTitle(id, p.title || id);
      }).join(' · ');
      return '<div class="card" style="margin-bottom:10px">' +
        '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">' +
        '<div style="flex:1;min-width:170px"><div style="font-weight:700">' + esc(items || '—') + '</div>' +
        '<div class="crumb">' + money(p.price_egp || p.amount) + ' جنيه' + (p.discount_percent ? ' (خصم ' + p.discount_percent + '%)' : '') + ' · ' + (p.created_at ? new Date(p.created_at).toLocaleString('ar-EG') : '') + (p.sender_phone || p.from_wallet ? ' · من ' + esc(p.sender_phone || p.from_wallet) : '') + '</div>' +
'' +
        (p.reject_reason ? '<div style="color:#f87171;font-size:13px;margin-top:4px">سبب الرفض: ' + esc(p.reject_reason) + '</div>' : '') +
        (p.status === 'rejected' ? '<div style="margin-top:6px"><a class="btn btn-ghost btn-sm" href="#/courses/pay/' + esc(retarget) + '">إعادة الإرسال</a></div>' : '') +
        '</div>' + pill(p.status) + '</div></div>';
    }).join('');
    a.innerHTML = '<section class="sec" style="padding-top:10px">' +
      '<div class="sec-head"><div><h2>طلباتي</h2><p>كل تحويلاتك وحالتها.</p></div><a class="btn btn-ghost btn-sm" href="#/courses">الكورسات</a></div>' +
      (orders.length ? rows : '<div class="card">مفيش طلبات لسه. اختار مسار من <a href="#/courses">الكورسات</a> وابعت تحويلك.</div>') +
      '</section>';
  }

  /* ---------------- referrals ---------------- */
  function nameHtml(t) {
    var n = title(t);
    return /[\u0600-\u06FF]/.test(n) ? esc(n) : '<bdi dir="ltr" style="unicode-bidi:isolate">' + esc(n) + '</bdi>';
  }

  function shareLink(d) {
    var code = String((d && d.code) || '').trim();
    if (!code) return (d && d.link) || '';
    var base = location.origin + location.pathname.replace(/index\.html$/, '').replace(/\/?$/, '/');
    return base + '?ref=' + encodeURIComponent(code);
  }

  function drawRefs() {
    var a = app();
    if (!a) return;
    if (!refs) { a.innerHTML = '<section class="sec" style="padding-top:20px"><div class="card">بجيب إحالاتك…</div></section>'; return; }
    var d = refs;
    d.link = shareLink(d);
    /* الموديل الجديد: أرقام مسطحة من السيرفر — مفيش سلّم خطوات */
    var arNum = function (v) { return String(v).replace(/[0-9]/g, function (x) { return '٠١٢٣٤٥٦٧٨٩'[Number(x)]; }); };
    var mine = Number(d.my_discount_percent || 0);
    var referrer = Number(d.referrer_percent || 0);
    var invitee = Number(d.invitee_discount_percent || 0);
    var max = Number(d.max_percent || d.max_discount_percent || 0);
    var verified = Number(d.verified_referrals != null ? d.verified_referrals : (d.verified_invites || 0));
    var pending = Number(d.pending_referrals != null ? d.pending_referrals : (d.pending_invites || 0));
    var invites = verified + pending;
    var list = d.invites_list || [];
    a.innerHTML = '<section class="sec" style="padding-top:10px">' +
      '<div class="sec-head"><div><h2>الإحالات</h2><p>كل صاحب يسجّل بلينكك ويتحقق = خصم على اشتراكك.</p></div>' +
      '<a class="btn btn-ghost btn-sm" href="#/courses">الكورسات</a></div>' +
      '<div class="card" style="border:1px solid rgba(124,92,255,.5);background:linear-gradient(160deg,rgba(124,92,255,.14),rgba(10,10,20,.6));margin-bottom:14px">' +
      '<div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap">' +
      '<div style="flex:1;min-width:180px"><div class="crumb">خصمك دلوقتي</div>' +
      '<div style="font-size:30px;font-weight:900;color:#a78bfa"><bdi>' + (mine > 0 ? arNum(mine) + '٪' : '—') + '</bdi></div>' +
      '<div class="crumb">' + arNum(verified) + ' إحالة اتحققت · ' + arNum(pending) + ' لسه بتتحقق' + (max ? ' · السقف ' + arNum(max) + '٪' : '') + '</div>' +
      '<div style="margin-top:8px;font-size:13px;line-height:1.9">بتاخد <b>' + arNum(referrer) + '٪</b> على كل إحالة بتتحقق' + (max ? ' لحد <b>' + arNum(max) + '٪</b>' : '') + '، وصاحبك بياخد <b>' + arNum(invitee) + '٪</b> على أول طلب.</div></div>' +
      '<div style="min-width:200px"><div class="crumb">كودك</div>' +
      '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">' +
      '<b style="font-family:var(--mono);font-size:20px;direction:ltr">' + esc(d.code || '—') + '</b>' +
      '<button class="btn btn-ghost btn-sm" id="refCopyCode">انسخ الكود</button></div>' +
      '<div class="crumb" style="margin-top:6px">اللينك</div>' +
      '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">' +
      '<span dir="ltr" style="font-size:12px;color:var(--muted);word-break:break-all">' + esc(d.link || '') + '</span>' +
      '<button class="btn btn-ghost btn-sm" id="refCopyLink">انسخ اللينك</button></div></div></div>' +
      (d.note ? '<div class="crumb" style="margin-top:10px;line-height:1.8">' + esc(arNum(d.note)) + '</div>' : '') + '</div>' +
      '<div class="card"><div class="crumb">المدعوين (' + invites + ')</div>' +
      (list.length ? list.map(function (r) {
        return '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;border-top:1px solid var(--line);padding:8px 0">' +
          '<div style="flex:1;min-width:140px;font-weight:700">' + esc(r.name || 'مدعو') + '</div>' +
          '<div class="crumb">' + (r.joined_at ? new Date(r.joined_at).toLocaleDateString('ar-EG') : '') + '</div>' +
          (r.verified ? '<span class="pill" style="background:rgba(74,222,128,.16);color:#4ade80">اتحقق</span>' : '<span class="pill" style="background:rgba(251,191,36,.14);color:#fbbf24">مستني التحقق</span>') +
          (r.status === 'canceled' ? '<span class="pill" style="background:rgba(248,113,113,.14);color:#f87171">ملغي</span>' : '') +
          '</div>';
      }).join('') : '<div class="crumb" style="margin-top:8px">لسه مفيش حد سجل بكودك. ابعت اللينك لأصحابك.</div>') +
      (d.note ? '' : '<div class="crumb" style="margin-top:8px">الإحالة بتتحقق بعد ٤٨ ساعة و٣ دروس مختلفة ومحاولة امتحان — قبل كده بتفضل «مستني التحقق».</div>') +
      '</div></section>';
    var cc = a.querySelector('#refCopyCode'), cl = a.querySelector('#refCopyLink');
    function copy(text, btn, label) {
      if (!btn) return;
      btn.onclick = async function () {
        try { await navigator.clipboard.writeText(text); btn.textContent = 'اتنسخ ✓'; }
        catch (e) { btn.textContent = 'انسخه بإيدك'; }
        setTimeout(function () { btn.textContent = label; }, 1600);
      };
    }
    copy(d.code || '', cc, 'انسخ الكود');
    copy(d.link || '', cl, 'انسخ اللينك');
  }

  /* ---------------- lesson lock (server decides) ---------------- */
  var lockCache = {};
  function lessonId() {
    var h = hash();
    if (h.indexOf('lesson/') !== 0) return '';
    return decodeURIComponent(h.slice(7).split('?')[0]);
  }
  function lockScreen(info) {
    var a = app();
    if (!a) return;
    try { document.body.classList.remove('mc-scenes-mode'); } catch (e) { }
    try { document.body.classList.add('mc-locked-lesson'); } catch (e) {}
    var price = info.price ? money(info.price) + ' جنيه' : '';
    a.innerHTML = '<section class="sec" style="padding-top:36px" id="mcLockScreen">' +
      '<div class="card" style="max-width:640px;margin:0 auto;text-align:center;border:1px solid rgba(124,92,255,.45)">' +
      '<div style="font-size:38px">🔒</div>' +
      '<h2 style="margin:8px 0">الدرس ده جوه ' + esc(info.trackTitle || 'مسار مدفوع') + '</h2>' +
      '<p style="color:var(--muted)">أول درس في كل مسار مجاني تجربه. باقي الدروس بتتفتح بعد الاشتراك في المسار' + (price ? ' — ' + price : '') + ' أو الباقة الشاملة.</p>' +
      '<div id="mcLockMsg" style="margin-top:10px;font-size:13px;color:var(--muted)"></div>' +
      '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:14px">' +
      '<button class="btn btn-primary" id="mcLockRefresh">حدّث الصلاحية</button>' +
      (info.track ? '<a class="btn btn-ghost" href="#/courses/pay/' + esc(info.track) + '">اشترك في المسار</a>' : '') +
      '<a class="btn btn-ghost" href="#/courses/pay/bundle">الباقة الشاملة</a>' +
      (info.preview ? '<a class="btn btn-ghost" href="#/lesson/' + esc(info.preview) + '">درس المعاينة المجاني</a>' : '') +
      '</div></div></section>';
    wireLockRefresh(info);
  }

  /* بعد موافقة الأدمن على الدفع: الشاشة دي لازم تلاحظ لوحدها من غير ريفريش من الطالب */
  function wireLockRefresh(info) {
    var a = app();
    if (!a) return;
    var btn = a.querySelector('#mcLockRefresh');
    var note = a.querySelector('#mcLockMsg');
    var id = lessonId();
    var busy = false;
    function say(t, color) { if (note) { note.textContent = t; note.style.color = color || 'var(--muted)'; } }
    function refresh(silent) {
      if (busy || !id) return;
      busy = true;
      if (!silent) { if (btn) { btn.disabled = true; btn.textContent = 'بنسأل…'; } say('بنسأل السيرفر على صلاحيتك…'); }
      var p = (window.__mcRefreshAccess ? window.__mcRefreshAccess() : Promise.resolve());
      p.then(function () {
        return fetch(API + '/lessons/' + encodeURIComponent(id), { headers: token() ? { authorization: 'Bearer ' + token() } : {} });
      }).then(function (r) {
        busy = false;
        if (r && r.ok) {
          say('اتفتح ✓ — بنحدّث الصفحة…', '#4ade80');
          try { document.body.classList.remove('mc-locked-lesson'); } catch (e) { }
          if (window.__mcLockObs) { try { window.__mcLockObs.disconnect(); } catch (e) { } window.__mcLockObs = null; }
          try { delete lockCache[id]; } catch (e) { }
          setTimeout(function () { location.reload(); }, 450);
          return;
        }
        if (btn) { btn.disabled = false; btn.textContent = 'حدّث الصلاحية'; }
        if (!silent) say('لسه مقفول. لو الموافقة لسه حاصلة دلوقتي، استنى دقيقة وجرّب تاني.');
      }).catch(function () {
        busy = false;
        if (btn) { btn.disabled = false; btn.textContent = 'حدّث الصلاحية'; }
        if (!silent) say('مش قادر أوصل للسيرفر — اتأكد من النت وجرّب تاني.', '#f87171');
      });
    }
    if (btn) btn.onclick = function () { refresh(false); };
    setTimeout(function () { if (lessonId() === id) refresh(true); }, 12000);    /* محاولة تلقائية */
    setTimeout(function () { if (lessonId() === id) refresh(true); }, 45000);
    /* لو عنده طلب دفع متوافق لسه مش فاتح المسار: نقوله ونحاول على طول */
    if (token() && info.track) {
      fetch(API + '/me/orders', { headers: { authorization: 'Bearer ' + token() } }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
        var list = (j && j.orders) || [];
        if (lessonId() !== id) return;
        var mine = function (o) { return o.track_id === info.track || (o.items || []).indexOf(info.track) >= 0; };
        var ts = function (o) { return String(o.reviewed_at || o.created_at || ''); };
        /* الأحدث الأول: مرفوض (أحمر) ← معتمد (أخضر) ← مستني (محايد) */
        var pick = function (states) {
          return list.filter(function (o) {
            return states.indexOf(String(o.status || '').toLowerCase()) >= 0 && mine(o);
          }).sort(function (a, b) { return ts(b).localeCompare(ts(a)); })[0];
        };
        /* الرفض ما يتنفّذش غير لو هو أحدث طلب في المسار — عشان طلب قديم مرفوض ما يقفلش على طالب دافع */
        var newest = list.filter(mine).sort(function (a, b) { return ts(b).localeCompare(ts(a)); })[0];
        var newestStatus = newest ? String(newest.status || '').toLowerCase() : '';
        var rej = newestStatus === 'rejected' ? newest : null;
        if (rej) {
          var why = String(rej.reject_reason || '').trim() || 'التحويل مش واضح';
          say('طلبك اترفض — السبب: ' + why, '#f87171');
          var box = a.querySelector('#mcLockMsg');
          if (box && !a.querySelector('#mcLockResend')) {
            var again = document.createElement('a');
            again.id = 'mcLockResend';
            again.className = 'btn btn-primary btn-sm';
            again.href = '#/courses/pay/' + encodeURIComponent(info.track);
            again.textContent = 'ابعت طلب تاني';
            again.style.cssText = 'margin-top:8px;display:inline-block';
            box.parentNode.insertBefore(again, box.nextSibling);
          }
          return;
        }
        var hit = pick(['approved', 'paid', 'active']);
        if (hit) { say('طلبك اتوافق ✓ — بنفتح المسار دلوقتي…', '#4ade80'); refresh(true); return; }
        var pend = pick(['pending', 'review', 'waiting']);
        if (pend) { say('طلبك وصل ومستني موافقة — عادةً خلال ساعات. مش محتاج تدفع تاني.', '#64748b'); return; }
      }).catch(function () { });
    }
  }
  async function gateLesson() {
    var id = lessonId();
    if (!id) return;
    if (!tracks) await loadTracks(false);
    var info = lockCache[id];
    if (!info) {
      try {
        var r = await fetch(API + '/lessons/' + encodeURIComponent(id), { headers: token() ? { authorization: 'Bearer ' + token() } : {} });
        if (r.status === 402 || r.status === 403) {
          var j = await r.json().catch(function () { return {}; });
          var er = (j && j.error) || j || {};
          var t = ((tracks && tracks.tracks) || []).filter(function (x) { return x.id === er.track_id; })[0];
          info = {
            locked: true,
            track: er.track_id || '',
            trackTitle: t ? title(t) : '',
            price: er.price_egp || (t ? t.price_egp : 0),
            preview: er.preview_lesson_id || (t && t.preview_lesson_id) || ''
          };
        } else { info = { locked: false }; }
      } catch (e) { return; }
      lockCache[id] = info;
    }
    if (!info.locked) {
      try { document.body.classList.remove('mc-locked-lesson'); } catch (e) { }
      try { if (window.__mcLockObs) { window.__mcLockObs.disconnect(); window.__mcLockObs = null; } } catch (e) { }
      return;
    }
    if (lessonId() !== id) return;
    lockScreen(info);
    /* the app router and lazy lesson chunks repaint #app; keep the lock on top */
    try {
      if (window.__mcLockObs) window.__mcLockObs.disconnect();
      var host = app();
      if (host) {
        var obs = new MutationObserver(function () {
          if (lessonId() !== id) { obs.disconnect(); window.__mcLockObs = null; return; }
          if (!document.getElementById('mcLockScreen')) lockScreen(info);
        });
        obs.observe(host, { childList: true });
        window.__mcLockObs = obs;
      }
    } catch (e) { /* no observer: fall back to the timer below */ }
    var n = 0;
    var t = setInterval(function () {
      if (lessonId() !== id || n++ > 40) { clearInterval(t); return; }
      if (!document.getElementById('mcLockScreen')) lockScreen(info);
    }, 300);
  }

  /* ---------------- routing ---------------- */
  async function render() {
    if (staff()) {
      document.body.classList.add('mc-staff');
      if (isOrders()) { location.replace('#/courses'); return; }
      if (hash().split('?')[0] === 'admin') adminQueueCard();
    }
    if (!mine() && !lessonId()) return;
    if (isStore()) { drawStore(); if (!tracks) { await loadTracks(false); if (isStore()) drawStore(); } await loadOrders(false); if (isStore()) drawStore(); return; }
    if (isPay()) { if (!tracks) await loadTracks(false); await loadPricing(); if (!refs) await loadRefs(false); if (isPay()) drawPay(); return; }
    if (isOrders()) { if (!tracks) await loadTracks(false); await loadOrders(true); if (isOrders()) drawOrders(); return; }
    if (isRefs()) { drawRefs(); if (!refs) { await loadRefs(true); if (isRefs()) drawRefs(); } return; }
    gateLesson();
  }

  function addNav() {
    var nav = document.getElementById('mainnav');
    if (!nav || staff() || nav.querySelector('[data-nav="courses"]')) return;
    var a = document.createElement('a');
    a.href = '#/courses'; a.dataset.nav = 'courses'; a.textContent = 'الكورسات';
    var before = nav.querySelector('[data-nav="exams"]') || nav.querySelector('[data-nav="forum"]');
    nav.insertBefore(a, before || null);
  }

  window.addEventListener('hashchange', function () {
    setTimeout(function () {
      if (!lessonId()) { try { document.body.classList.remove('mc-locked-lesson'); } catch (e) {} }
      addNav(); render();
    }, 200);
    setTimeout(render, 900);
  });
  setTimeout(function () { addNav(); render(); }, 700);
  setTimeout(function () { if (!staff()) return; if (hash().split('?')[0] === 'admin') adminQueueCard(); }, 1500);
  setTimeout(function () { if (!staff()) return; if (hash().split('?')[0] === 'admin') adminQueueCard(); }, 2600);
  if (window.mcRoute) { window.mcRoute('courses', render); }
  async function adminQueueCard() {
    var host = app();
    if (!host || document.getElementById('mcAdmQueue')) return;
    var j = null;
    try { j = await call('/admin/payments?status=pending&limit=5'); } catch (e) { return; }
    if (hash().split('?')[0] !== 'admin') return;
    host = app();
    if (!host || document.getElementById('mcAdmQueue')) return;
    var rows = j.payments || [];
    var box = document.createElement('div');
    box.id = 'mcAdmQueue';
    box.className = 'card';
    box.style.cssText = 'margin-bottom:16px;border:1px solid rgba(251,191,36,.45);background:linear-gradient(160deg,rgba(251,191,36,.10),rgba(10,10,20,.6))';
    box.innerHTML = '<div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap">' +
      '<div style="flex:1;min-width:170px"><div class="crumb">طابور الدفع</div>' +
      '<div style="font-size:22px;font-weight:900;color:#fbbf24">' + (j.total != null ? j.total : rows.length) + ' طلب مستني</div></div>' +
      '<a class="btn btn-primary btn-sm" href="#/admin-pay">افتح طابور الدفع</a>' +
      '<a class="btn btn-ghost btn-sm" href="#/courses">معاينة كطالب</a></div>' +
      (rows.length ? rows.map(function (p) {
        var stu = p.student || {};
        var rawItems = p.items && p.items.length ? p.items : (p.product_id ? [p.product_id] : []);
      var firstId = String(rawItems[0] || '').replace(/^track:/, '');
      var retarget = (firstId === 'bundle' || firstId === 'bundle:all') ? 'bundle' : firstId;
      var items = rawItems.map(function (i) {
        var id = String(i).replace(/^track:/, '');
        return (id === 'bundle' || id === 'bundle:all') ? 'الباقة الشاملة' : window.mcTrackTitle(id, p.title || id);
      }).join(' · ');
        return '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;border-top:1px solid var(--line);padding:8px 0;margin-top:8px">' +
          '<div style="min-width:150px"><div style="font-weight:700">' + esc(stu.name || '—') + '</div>' +
          '<div class="crumb">' + esc(items || '') + ' · ' + money(p.amount) + ' جنيه</div></div>' +
          '<div style="font-family:var(--mono);direction:ltr;font-size:19px;font-weight:800;color:#e9e5ff">' + esc(p.from_wallet || '—') + '</div>' +
          '<div class="crumb">' + (p.created_at ? new Date(p.created_at).toLocaleString('ar-EG') : '') + '</div></div>';
      }).join('') : '<div class="crumb" style="margin-top:8px">مفيش طلبات مستنية دلوقتي.</div>');
    host.insertBefore(box, host.firstChild);
  }

  window.__mcCourses = { reload: function () { tracks = null; orders = null; pricing = null; lockCache = {}; return render(); } };
})();
