/* MAHMOUD CODE — pricing, wallet transfer, subscription lock, admin payment review */
(function () {
  const API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  const WALLET = '01558288143';

  /* prices come from the platform owner; the server becomes the source of truth when PAY.ready */
  window.PRICING = [
    { id: 'basics', title: 'أساسيات البرمجة', price: 50 },
    { id: 'html', title: 'HTML', price: 35 },
    { id: 'css', title: 'CSS', price: 40 },
    { id: 'js', title: 'JavaScript', price: 80 },
    { id: 'react', title: 'React', price: 60 },
    { id: 'backend', title: 'تطوير الباك اند', price: 70 },
    { id: 'fullstack', title: 'فول ستاك', price: 90 },
    { id: 'apis', title: 'APIs والتكامل', price: 45 },
    { id: 'python', title: 'Python', price: 60 },
    { id: 'cpp', title: 'C++', price: 60 },
    { id: 'git', title: 'Git و GitHub', price: 30 },
    { id: 'databases', title: 'قواعد البيانات', price: 40 },
    { id: 'ai', title: 'الذكاء الاصطناعي', price: 70 },
    { id: 'security', title: 'الأمان السيبراني', price: 60 },
    { id: 'data', title: 'علم البيانات', price: 70 },
    { id: 'algorithms', title: 'الخوارزميات وهياكل البيانات', price: 60 },
    { id: 'gamedev', title: 'تطوير الألعاب', price: 60 },
    { id: 'mobile', title: 'تطوير الموبايل', price: 70 },
    { id: 'uiux', title: 'UI/UX', price: 60 },
    { id: 'projects', title: 'مختبر المشاريع', price: 60 },
    { id: 'career', title: 'المسار الوظيفي', price: 40 }
  ];
  const BUNDLE = 250;
  const SECTIONS = [
    { ico: '💻', title: 'مسارات تطوير الويب', ids: ['basics', 'html', 'css', 'js', 'react', 'backend', 'fullstack', 'apis'] },
    { ico: '🐍', title: 'لغات البرمجة', ids: ['python', 'cpp', 'git', 'databases'] },
    { ico: '🧠', title: 'التخصصات المتقدمة', ids: ['ai', 'security', 'data', 'algorithms'] },
    { ico: '🎮', title: 'التخصصات الإبداعية', ids: ['gamedev', 'mobile', 'uiux'] },
    { ico: '🚀', title: 'التطبيق والتطوير المهني', ids: ['projects', 'career'] }
  ];
  const ORDER = ['basics','html','css','js','react','backend','fullstack','apis','python','cpp','git','databases','ai','security','data','algorithms','gamedev','mobile','uiux','projects','career'];
  function byOrder(a, b) {
    const ia = ORDER.indexOf(a.id), ib = ORDER.indexOf(b.id);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
  }

  window.PAY = {
    ready: false,
    wallet: WALLET,
    bundle: BUNDLE,
    access: { all: true, tracks: [] },
    cart() { try { return JSON.parse(localStorage.getItem('mc_cart') || '[]'); } catch (e) { return []; } },
    setCart(v) { localStorage.setItem('mc_cart', JSON.stringify(v)); },
    priceOf(id) { const p = (window.PRICING || []).filter((x) => x.id === id)[0]; return p ? p.price : 0; },
    total(ids) { return ids.reduce((a, id) => a + window.PAY.priceOf(id), 0); }
  };

  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  async function call(path, opts) {
    opts = opts || {};
    const r = await fetch(API + path, {
      method: opts.method || 'GET',
      headers: Object.assign({ 'content-type': 'application/json' }, token() ? { authorization: 'Bearer ' + token() } : {}),
      body: opts.body ? JSON.stringify(opts.body) : undefined
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error((j && j.error && j.error.message) || ('HTTP ' + r.status));
    return j;
  }

  function money(n) { return n + ' جنيه'; }
  function el(html) { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstElementChild; }

  /* ---------- pricing page ---------- */
  function renderPricing() {
    const app = document.getElementById('app');
    if (!app) return;
    const ids = window.PRICING.map((p) => p.id);
    const sum = window.PAY.total(ids);
    app.innerHTML = `
    <section class="hero">
      <span class="eyebrow">✦ الاشتراك في المسارات</span>
      <h1>اختار المسار اللي <span class="grad">يوصلك لهدفك</span></h1>
      <p class="lead">كل مسار بيتفتح لوحده. أول درس في كل مسار مجاني تجربه قبل ما تدفع، والباقي بيتفتح بعد تأكيد التحويل.</p>
      <div class="hero-cta">
        <a class="btn btn-primary" href="#/pay/bundle">الباقة الشاملة — ${money(window.PAY.bundle || BUNDLE)}</a>
        <a class="btn btn-ghost" href="#/roadmap">شوف المسارات</a>
      </div>
    </section>
    <section class="sec" id="priceSections"></section>
    <section class="sec">
      <div class="card glow" style="display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap">
        <div>
          <div class="crumb">👑 ALL ACCESS</div>
          <h3>كل الـ<span id="bundleTracks">21</span> مسار + <span id="bundleLessons">155</span> درس + أي مسار جديد ينزل بعد كده</h3>
          <p>السعر الفردي <b id="bundleList">—</b> · سعر الإطلاق <b id="bundleNow">—</b> · توفير <b id="bundleSave">—</b></p>
        </div>
        <a class="btn btn-primary" href="#/pay/bundle">اشترك في الباقة</a>
      </div>
    </section>
    <section class="sec">
      <div class="sec-head"><div><h2>أسعار المسارات</h2><p>دفع لمرة واحدة لكل مسار، من غير تجديد شهري.</p></div></div>
      <div class="grid g3" id="priceGrid"></div>
    </section>`;
    const grid = app.querySelector('#priceGrid');
    window.PRICING.forEach((p) => {
      const cat = (window.TRACK_CATALOG || []).filter((c) => c.id === p.id)[0] || {};
      const cur = CURRICULUM.filter((t) => t.id === p.id)[0] || {};
      const n = (cur.lessons || []).length;
      const card = el(`<div class="card price-card">
        <div class="crumb">${cat.ico || '✦'} ${cat.level || ''}</div>
        <h3>${p.title}</h3>
        <p>${n} درس${n === 1 ? '' : 'ثاني'}${cat.desc ? ' · ' + cat.desc : ''}</p>
        <div class="price-num">${money(p.price)}</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
          <a class="btn btn-primary btn-sm" href="#/pay/${p.id}">اشترك</a>
          <a class="btn btn-ghost btn-sm" href="#/track/${p.id}">شوف المسار</a>
        </div>
      </div>`);
      grid.appendChild(card);
    });
    renderSections(app, sum);
  }

  function renderSections(app, sum) {
    const host = app.querySelector('#priceSections');
    if (!host) return;
    const byId = {};
    (window.PRICING || []).forEach((p) => { byId[p.id] = p; });
    const lessonsOf = (id) => {
      const t = (window.CURRICULUM || []).filter((x) => x.id === id)[0];
      return t ? (t.lessons || []).length : 0;
    };
    let totalLessons = 0;
    SECTIONS.forEach((sec) => sec.ids.forEach((id) => { totalLessons += lessonsOf(id); }));
    host.innerHTML = SECTIONS.map((sec) => {
      const rows = sec.ids.filter((id) => byId[id]).map((id) => {
        const p = byId[id];
        const n = lessonsOf(id);
        return '<div class="price-row"><div class="pr-name">' + p.title + '<span>' + n + ' درس</span></div>' +
          '<div class="pr-price">' + money(p.price) + '</div>' +
          '<a class="btn btn-ghost btn-sm" href="#/pay/' + id + '">اشترك</a></div>';
      }).join('');
      return '<div class="card price-sec"><div class="ps-head">' + sec.ico + ' ' + sec.title + '</div>' + rows + '</div>';
    }).join('');

    const listEl = app.querySelector('#bundleList');
    const nowEl = app.querySelector('#bundleNow');
    const saveEl = app.querySelector('#bundleSave');
    const bundle = window.PAY.bundle || BUNDLE;
    if (listEl) listEl.textContent = money(sum);
    if (nowEl) nowEl.textContent = money(bundle);
    if (saveEl) saveEl.textContent = money(Math.max(0, sum - bundle));
    const bt = app.querySelector('#bundleTracks');
    const bl = app.querySelector('#bundleLessons');
    if (bt) bt.textContent = String((window.PRICING || []).length);
    if (bl) bl.textContent = String(totalLessons);
  }

  /* ---------- pay screen ---------- */
  function renderPay(arg) {
    const app = document.getElementById('app');
    if (!app) return;
    const bundle = arg === 'bundle';
    const WALLET_NUM = window.PAY.wallet || WALLET;
    const BUNDLE_PRICE = window.PAY.bundle || BUNDLE;
    const ids = bundle ? [] : [arg].filter(Boolean);
    const amount = bundle ? BUNDLE_PRICE : window.PAY.total(ids);
    const title = bundle ? 'الباقة الشاملة' : ((window.PRICING.filter((p) => p.id === arg)[0] || {}).title || 'مسار');
    app.innerHTML = `
    <section class="sec" style="padding-top:28px">
      <div class="sec-head"><div><h2>إتمام الاشتراك</h2><p>${title} — ${money(amount)}</p></div>
        <a class="btn btn-ghost btn-sm" href="#/pricing">غيّر الاختيار</a></div>
      <div class="grid g2">
        <div class="card">
          <div class="crumb">الخطوة 1</div>
          <h3>حوّل ${money(amount)} على المحفظة</h3>
          <p style="color:var(--muted);font-size:13.5px">حوّل من أي محفظة (فودافون كاش / إنستاباي / تحويل بنكي) على الرقم ده بالظبط:</p>
          <div class="wallet-box"><b id="walletNum" dir="ltr">${WALLET_NUM}</b>
            <button class="btn btn-ghost btn-sm" id="copyWallet">انسخ الرقم</button></div>
          <p style="color:var(--muted);font-size:13px;margin-top:10px">بعد التحويل هتوصلك رسالة فيها <b>رقم العملية</b>. رقم العملية هو اللي بيثبت الدفع، فخليه معاك.</p>
        </div>
        <div class="card">
          <div class="crumb">الخطوة 2</div>
          <h3>حط رقم العملية</h3>
          <label class="field"><span>رقم العملية من رسالة التحويل</span>
            <input id="txNum" placeholder="مثال: 123456789012" dir="ltr" maxlength="40"></label>
          <label class="field"><span>رقم المحفظة اللي حوّلت منها (اختياري)</span>
            <input id="txFrom" placeholder="01xxxxxxxxx" dir="ltr" maxlength="20"></label>
          <button class="btn btn-primary" id="sendTx" style="width:100%;justify-content:center">أرسل الطلب للمراجعة</button>
          <div id="payOut" style="margin-top:12px;font-size:13.5px"></div>
        </div>
      </div>
      <div class="card" style="margin-top:16px">
        <div class="crumb">بعد الإرسال</div>
        <p style="color:var(--muted);font-size:13.5px;margin:0">طلبك بيتحوّل للمراجعة، وحالته تفضل <b>«مستني الموافقة»</b> لحد ما يتم التأكيد. أول ما يتم، المسار بيتفتح على حسابك وكل دروسه تبقى متاحة.</p>
      </div>
    </section>`;
    const copyBtn = app.querySelector('#copyWallet');
    copyBtn.onclick = async () => {
      try { await navigator.clipboard.writeText(WALLET_NUM); copyBtn.textContent = 'اتنسخ ✓'; }
      catch (e) { copyBtn.textContent = 'انسخه بإيدك'; }
      setTimeout(() => { copyBtn.textContent = 'انسخ الرقم'; }, 1800);
    };
    app.querySelector('#sendTx').onclick = async () => {
      const out = app.querySelector('#payOut');
      const tx = app.querySelector('#txNum').value.trim();
      const from = app.querySelector('#txFrom').value.trim();
      if (!tx) { out.innerHTML = '<span style="color:#f87171">اكتب رقم العملية الأول.</span>'; return; }
      if (!window.PAY.ready) {
        out.innerHTML = '<span style="color:#fbbf24">المراجعة لسه مش متوصلة بالسيرفر. رقم العملية اللي كتبته محفوظ على الجهاز — متحوّلش تاني، وهنأكد الطلب أول ما الاتصال يتفتح.</span>';
        try { localStorage.setItem('mc_pending_tx', JSON.stringify({ tx, from, ids: bundle ? ['bundle'] : ids, amount, at: Date.now() })); } catch (e) {}
        return;
      }
      out.innerHTML = 'بنجهّز الطلب…';
      try {
        await call('/me/payments', { method: 'POST', body: { tx_ref: tx, from_wallet: from, items: bundle ? ['bundle'] : ids, amount } });
        out.innerHTML = '<span style="color:#4ade80">تم إرسال الطلب — حالته: مستني الموافقة.</span>';
      } catch (e) { out.innerHTML = '<span style="color:#f87171">' + (e.message || 'مش قدرنا نرسل الطلب') + '</span>'; }
    };
  }

  /* ---------- admin payment review ---------- */
  function renderAdminPay() {
    const app = document.getElementById('app');
    if (!app) return;
    if (!window.mcStaff || !window.mcStaff()) {
      app.innerHTML = '<section class="sec" style="padding-top:36px"><div class="card" style="max-width:520px;margin:0 auto;text-align:center"><h3>الصفحة دي للإدارة بس</h3><p style="color:var(--muted)">مراجعة طلبات الدفع للأدمن والمدرّسين.</p><a class="btn btn-primary btn-sm" href="#/pricing">الأسعار</a></div></section>';
      return;
    }
    app.innerHTML = `
    <section class="sec" style="padding-top:28px">
      <div class="sec-head"><div><h2>طلبات الدفع</h2><p>راجع رقم العملية، وبعدها اقبل أو ارفض.</p></div>
        <a class="btn btn-ghost btn-sm" href="#/admin">لوحة الإدارة</a></div>
      <div class="card" id="payAdminBox"><p style="color:var(--muted)">بنجيب الطلبات…</p></div>
    </section>`;
    const box = app.querySelector('#payAdminBox');
    if (!window.PAY.ready) { box.innerHTML = '<p style="color:var(--muted);margin:0">مراجعة الطلبات بتشتغل أول ما السيرفر يوصّل endpoint الدفع. الواجهة جاهزة ومستنية الاتصال.</p>'; return; }
    call('/admin/payments?status=pending').then((r) => {
      const rows = r.payments || [];
      if (!rows.length) { box.innerHTML = '<p style="color:var(--muted);margin:0">مفيش طلبات مستنية.</p>'; return; }
      box.innerHTML = '';
      rows.forEach((p) => {
        const row = el(`<div class="pay-row">
          <div><b>${p.tx_ref}</b><div style="color:var(--muted);font-size:12.5px">${(p.items || []).join(', ')} · ${money(p.amount)} · ${new Date(p.created_at).toLocaleString('ar-EG')}</div></div>
          <div style="display:flex;gap:8px"><button class="btn btn-primary btn-sm" data-ok="${p.id}">قبول</button>
          <button class="btn btn-ghost btn-sm" data-no="${p.id}">رفض</button></div>
        </div>`);
        box.appendChild(row);
      });
      box.querySelectorAll('[data-ok]').forEach((b) => { b.onclick = () => review(b.dataset.ok, 'approved'); });
      box.querySelectorAll('[data-no]').forEach((b) => { b.onclick = () => review(b.dataset.no, 'rejected'); });
    }).catch((e) => { box.innerHTML = '<p style="color:#f87171;margin:0">' + e.message + '</p>'; });
    function review(id, status) {
      call('/admin/payments/' + id, { method: 'POST', body: { status } }).then(() => renderAdminPay()).catch((e) => alert(e.message));
    }
  }

  /* ---------- lesson lock ---------- */
  window.isLessonLocked = function (trackId, lessonId) {
    if (!window.PAY || window.PAY.access.all) return false;
    const tr = (window.CURRICULUM || []).filter((t) => t.id === trackId)[0];
    if (!tr) return false;
    const idx = (tr.lessons || []).findIndex((l) => l.id === lessonId);
    if (idx === 0) return false;
    return (window.PAY.access.tracks || []).indexOf(trackId) === -1;
  };
  function lockScreen(trackId) {
    const tr = (window.CURRICULUM || []).filter((t) => t.id === trackId)[0] || {};
    const p = (window.PRICING || []).filter((x) => x.id === trackId)[0];
    const app = document.getElementById('app');
    if (!app) return;
    app.innerHTML = `<section class="sec" style="padding-top:36px">
      <div class="card glow" style="max-width:640px;margin:0 auto;text-align:center">
        <div style="font-size:38px">🔒</div>
        <h2 style="margin:8px 0">الدرس ده جوه ${tr.title || 'المسار'}</h2>
        <p style="color:var(--muted)">أول درس في المسار مجاني جربته. باقي الدروس بتتفتح بعد الاشتراك في المسار${p ? ' — ' + money(p.price) : ''}.</p>
        <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:14px">
          <a class="btn btn-primary" href="#/pay/${trackId}">اشترك في المسار</a>
          <a class="btn btn-ghost" href="#/pay/bundle">الباقة الشاملة</a>
        </div>
      </div>
    </section>`;
  }

  /* ---------- lesson gate: ask the server before showing a lesson ---------- */
  async function gateLesson(id) {
    try {
      const r = await fetch(API + '/lessons/' + id + '?cb=' + Date.now(), {
        cache: 'no-store',
        headers: token() ? { authorization: 'Bearer ' + token() } : {}
      });
      if (r.status === 403) {
        const j = await r.json().catch(() => ({}));
        return { locked: true, track: (j && j.error && j.error.track_id) || trackOf(id) };
      }
      if (r.ok) { const j = await r.json().catch(() => null); return { locked: false, content: j && j.content }; }
    } catch (e) { /* offline: keep the page working from local data */ }
    return { locked: false };
  }
  function injectContent(html) {
    const prose = document.getElementById('lessonProse');
    if (!prose || !html) return;
    const callout = prose.querySelector('.callout');
    prose.innerHTML = html + (callout ? callout.outerHTML : '');
  }
  function trackOf(id) {
    const t = (window.CURRICULUM || []).filter(function (x) {
      return (x.lessons || []).some(function (l) { return l.id === id; });
    })[0];
    return t ? t.id : '';
  }

  /* ---------- router hook ---------- */
  function mine(page) { return page === 'pricing' || page === 'pay' || page === 'admin-pay'; }
  function handle() {
    const h = (location.hash || '#/').slice(2);
    const parts = h.split('/');
    const page = parts[0], arg = parts[1];
    if (page === 'pricing') return renderPricing();
    if (page === 'pay') return renderPay(arg);
    if (page === 'admin-pay') return renderAdminPay();
    if (page === 'lesson') {
      if (window.isLessonLocked(trackOf(arg), arg)) { lockScreen(trackOf(arg)); return; }
      gateLesson(arg).then(function (g) {
        const cur = (location.hash || '').match(/lesson\/([a-z0-9-]+)/i);
        if (!cur || cur[1].toLowerCase() !== arg) return;
        if (g.locked) { lockScreen(g.track); return; }
        if (g.content) injectContent(g.content);
      });
    }
  }
  window.addEventListener('hashchange', function () { [0, 120, 350, 700, 1200, 2000, 3000, 4200].forEach(function (t) { setTimeout(handle, t); }); });
  setTimeout(() => {
    const nav = document.getElementById('mainnav');
    if (nav && !nav.querySelector('[data-nav="pricing"]')) {
      const a = document.createElement('a');
      a.href = '#/pricing'; a.dataset.nav = 'pricing'; a.textContent = 'الأسعار';
      nav.appendChild(a);
    }
    handle();
  }, 400);

  /* load real access + prices from the server when the contract is live */
  window.PAY.load = async function () {
    try {
      const [pr, acc] = await Promise.all([call('/pricing'), token() ? call('/me/access') : Promise.resolve(null)]);
      if (pr && pr.tracks && pr.tracks.length) {
        window.PRICING = pr.tracks.map(function (t) { return { id: t.id, title: t.title, price: t.price }; }).sort(byOrder);
        if (window.TRACK_CATALOG) window.TRACK_CATALOG.sort(byOrder);
        if (pr.bundle) window.PAY.bundle = Number(pr.bundle) || window.PAY.bundle;
        if (pr.wallet) {
          window.PAY.wallet = (typeof pr.wallet === 'string') ? pr.wallet : (pr.wallet.number || pr.wallet.phone || WALLET);
          window.PAY.walletName = (pr.wallet && pr.wallet.name) || '';
        }
        if (pr.how_to_pay && pr.how_to_pay.length) window.PAY.howToPay = pr.how_to_pay;
        window.PAY.ready = true;
      }
      if (acc) window.PAY.access = { all: !!acc.all, tracks: acc.tracks || [] };
    } catch (e) { /* server side not live yet: keep the local defaults */ }
  };
  window.PAY.load();
  if (window.mcRoute) { window.mcRoute('pricing', handle); window.mcRoute('pay', handle); window.mcRoute('admin-pay', handle); }
})();
