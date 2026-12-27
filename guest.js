/* MAHMOUD CODE — guest gate: pages that need an account say so instead of loading forever */
(function () {
  var NEED = {
    wallet: 1, profile: 1, cv: 1, career: 1, center: 1, insights: 1, achievements: 1,
    notifications: 1, groups: 1, group: 1, class: 1, classroom: 1, gigs: 1, gig: 1,
    smart: 1, card: 1, 'my-applications': 1, 'my-reviews': 1, followers: 1, following: 1,
    room: 1, staff: 1, 'admin-pay': 1, 'admin-tools': 1, 'admin-wallet': 1, 'track-quiz': 1
  };
  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function gate(app) {
    app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="card" style="text-align:center;padding:34px">' +
      '<div class="crumb">محتاج حساب</div>' +
      '<h3 style="margin:10px 0">الصفحة دي بتفتح بعد ما تسجّل دخول</h3>' +
      '<p style="color:var(--muted);font-size:13px">تقدّمك ومحفظتك وإشعاراتك محفوظة على حسابك — دخول أو حساب جديد في ٣٠ ثانية.</p>' +
      '<div style="display:flex;gap:8px;justify-content:center;margin-top:14px;flex-wrap:wrap">' +
      '<a class="btn btn-primary btn-sm" href="#/account">دخول / حساب جديد</a>' +
      '<a class="btn btn-ghost btn-sm" href="#/">الرئيسية</a></div></div></section>';
  }
  var orig = window.mcRoute;
  if (!orig) return;
  window.mcRoute = function (page, fn) {
    if (!NEED[page]) return orig(page, fn);
    return orig(page, function () {
      if (!token()) { var app = document.getElementById('app'); if (app) gate(app); return; }
      return fn.apply(this, arguments);
    });
  };
})();
