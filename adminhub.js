/* MAHMOUD CODE — admin hub (#/admin-hub): sidebar, grouped sections, live counters */
(function () {
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  var st = { counts: null, pending: null, err: '', busy: false };

  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function app() { return document.getElementById('app'); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function money(n) { return Number(n || 0).toLocaleString('en-US'); }
  function hash() { return (location.hash || '#/').slice(2).split('?')[0]; }
  function isHub() { return hash() === 'admin-hub'; }
  function staff() { return !!(window.mcStaff && window.mcStaff()); }

  (function css() {
    var st = document.createElement('style');
    st.textContent = 'body.mc-hub #app > *:not(#mcHub){display:none!important}' +
      '#mcHub .hub{display:grid;grid-template-columns:200px 1fr;gap:14px;align-items:start}' +
      '@media(max-width:720px){#mcHub .hub{grid-template-columns:1fr}}' +
      '#mcHub .hub-side{position:sticky;top:8px}' +
      '#mcHub .hub-side a{display:block;padding:9px 10px;border-radius:10px;color:inherit;text-decoration:none;font-size:13.5px;border:1px solid transparent}' +
      '#mcHub .hub-side a:hover{background:rgba(124,92,255,.14);border-color:rgba(124,92,255,.35)}' +
      '#mcHub .hub-side .grp{font-size:11.5px;color:var(--dim);margin:12px 0 4px;letter-spacing:.5px}' +
      '@media(max-width:720px){#mcHub .hub-side{position:static;display:flex;gap:6px;overflow:auto;padding-bottom:6px}' +
      '#mcHub .hub-side .grp{display:none}#mcHub .hub-side a{white-space:nowrap;border:1px solid var(--line)}}';
    document.head.appendChild(st);
  })();

  async function get(path) {
    var r = await fetch(API + path, { headers: token() ? { authorization: 'Bearer ' + token() } : {} });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  }
  async function load() {
    if (st.counts || st.busy || !token()) return;
    st.busy = true;
    try { st.counts = await get('/admin/overview'); } catch (e) { st.err = e.message || 'مش قادر أجيب الإحصائيات.'; }
    try { st.pending = (await get('/admin/orders?status=pending&limit=5')).orders || []; } catch (e) { st.pending = []; }
    st.busy = false;
  }

  function draw() {
    var a = app();
    if (!a) return;
    if (!staff()) {
      a.innerHTML = '<section class="sec" style="padding-top:30px"><div class="card" style="text-align:center">الصفحة دي للإدارة بس.<br><a class="btn btn-primary btn-sm" href="#/courses" style="margin-top:10px">الكورسات</a></div></section>';
      return;
    }
    try { document.body.classList.add('mc-hub'); } catch (e) {}
    var c = (st.counts && (st.counts.counts || st.counts)) || {};
    var pend = st.pending || [];
    var groups = [
      ['الدفع', [['#/admin-pay', 'طلبات الدفع'], ['#/admin-refs', 'الإحالات'], ['#/admin-settings', 'إعدادات التحويل'], ['#/admin-wallet', 'محافظ الطلبة']]],
      ['المحتوى', [['#/admin-content', 'الدروس والاختبارات'], ['#/admin-tools', 'أدوات المحتوى']]],
      ['الطلاب', [['#/admin', 'المستخدمين والإحصائيات'], ['#/dashboard', 'لوحة طالب (معاينة)']]]
    ];
    a.innerHTML = '<section class="sec" style="padding-top:12px" id="mcHub">' +
      '<div class="sec-head"><div><h1 style="margin:0;font-size:clamp(19px,5vw,25px)">لوحة الإدارة</h1>' +
      '<p class="crumb" style="margin:6px 0 0">كل حاجة متجمعة في مكان واحد</p></div>' +
      '<a class="btn btn-ghost btn-sm" href="#/courses">معاينة كطالب</a></div>' +
      '<div class="hub">' +
      '<nav class="hub-side card" style="padding:10px">' + groups.map(function (g) {
        return '<div class="grp">' + g[0] + '</div>' + g[1].map(function (l) {
          return '<a href="' + l[0] + '">' + l[1] + '</a>';
        }).join('');
      }).join('') + '</nav>' +
      '<div>' +
      '<div class="grid g3" style="margin-bottom:12px">' +
      '<div class="stat"><b>' + (c.users != null ? c.users : '—') + '</b><span>مستخدم</span></div>' +
      '<div class="stat"><b>' + (pend.length) + '</b><span>طلب دفع مستني</span></div>' +
      '<div class="stat"><b>' + (c.certificates != null ? c.certificates : '—') + '</b><span>شهادة</span></div>' +
      '</div>' +
      '<div class="card"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">' +
      '<div class="crumb">آخر طلبات الدفع</div><a class="btn btn-ghost btn-sm" href="#/admin-pay">افتح الطابور</a></div>' +
      (st.err ? '<div style="color:#f87171;font-size:13px;margin-top:8px">' + esc(st.err) + '</div>' : '') +
      (pend.length ? pend.map(function (p) {
        var stu = p.student || {};
        var items = (p.items || []).map(function (i) { return String(i).replace(/^track:/, ''); }).join(' · ');
        return '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;border-top:1px solid var(--line);padding:8px 0;margin-top:6px">' +
          '<div style="min-width:130px"><b>' + esc(stu.name || '—') + '</b><div class="crumb">' + esc(items) + '</div></div>' +
          '<div style="font-family:var(--mono);direction:ltr;font-size:17px;font-weight:800">' + esc(p.sender_phone || p.from_wallet || '—') + '</div>' +
          '<div class="crumb">' + money(p.price_egp || p.amount) + ' جنيه</div>' +
          '</div>';
      }).join('') : '<div class="crumb" style="margin-top:8px">مفيش طلبات مستنية.</div>') +
      '</div></div></div></section>';
  }

  async function render() {
    if (!isHub()) { try { document.body.classList.remove('mc-hub'); } catch (e) {} return; }
    draw();
    await load();
    if (isHub()) draw();
  }

  window.addEventListener('hashchange', function () { setTimeout(render, 250); setTimeout(render, 1100); });
  setTimeout(render, 900);
  if (window.mcRoute) window.mcRoute('admin-hub', render);
})();
