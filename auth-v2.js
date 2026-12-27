/* MAHMOUD CODE — auth screen v2: phone + password, single centred card.
   Falls back to the email form until /v1/auth/* (phone) is live. */
(function () {
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  var READY = null;   /* null = unknown, true = phone auth live */

  function app() { return document.getElementById('app'); }
  function tok() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  function card(inner) {
    return '<section class="sec" style="padding-top:24px"><div style="max-width:440px;margin:0 auto"><div class="card">' + inner + '</div></div></section>';
  }

  function form(mode) {
    var isSignup = mode === 'signup';
    return card(
      '<h2 style="margin:0 0 4px;font-size:22px;text-align:center">' + (isSignup ? 'إنشاء حساب' : 'تسجيل الدخول') + '</h2>' +
      '<p style="color:var(--muted);font-size:13px;margin:0 0 18px;text-align:center">' +
      (isSignup ? 'برقم تليفونك وكلمة سر. مفيش إيميل.' : 'ادخل برقم تليفونك وكلمة السر.') + '</p>' +
      (isSignup ? '<label class="field"><span>الاسم</span><input id="auName" maxlength="40" placeholder="اسمك"></label>' : '') +
      '<label class="field"><span>رقم التليفون</span><input id="auPhone" type="tel" inputmode="tel" dir="ltr" placeholder="01xxxxxxxxx"></label>' +
      '<label class="field"><span>كلمة السر</span><input id="auPass" type="password" placeholder="8 حروف على الأقل"></label>' +
      (isSignup ? '<label class="field"><span>تأكيد كلمة السر</span><input id="auPass2" type="password" placeholder="اكتبها تاني"></label>' : '') +
      '<button class="btn btn-primary" id="auGo" style="width:100%;justify-content:center">' + (isSignup ? 'إنشاء الحساب' : 'دخول') + '</button>' +
      '<div id="auMsg" style="margin-top:10px;font-size:13px;text-align:center"></div>' +
      '<p style="text-align:center;margin:14px 0 0"><a href="#/account" id="auSwitch" style="color:var(--cyan);font-size:13px">' +
      (isSignup ? 'عندك حساب؟ سجّل دخول' : 'معندكش حساب؟ اعمل واحد') + '</a></p>' +
      (!isSignup ? '<p style="text-align:center;margin:8px 0 0"><a href="#/account" id="auMail" style="color:var(--muted);font-size:12.5px">الدخول بالبريد الإلكتروني</a></p>' : '')
    );
  }

  function msg(t, bad) {
    var m = document.getElementById('auMsg');
    if (!m) return;
    m.textContent = t;
    m.style.color = bad ? '#f87171' : '#4ade80';
  }

  function normPhone(v) { return String(v || '').replace(/[^\d+]/g, ''); }

  async function phoneAuth(path, body) {
    var r = await fetch(API + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    var j = {};
    try { j = await r.json(); } catch (e) {}
    if (!r.ok) {
      var e = new Error((j && j.error && j.error.message) || ('HTTP ' + r.status));
      e.status = r.status;
      throw e;
    }
    return j;
  }

  function saveSession(j) {
    var t = j.token || (j.data && j.data.token) || '';
    if (!t) return false;
    try {
      localStorage.setItem('mcode.token', t);
      localStorage.setItem('mcode.user', JSON.stringify(j.user || (j.data && j.data.user) || {}));
    } catch (e) {}
    return true;
  }

  function mount(mode) {
    app().innerHTML = form(mode);
    var go = document.getElementById('auGo');
    var sw = document.getElementById('auSwitch');
    if (sw) sw.onclick = function (e) { e.preventDefault(); mount(mode === 'signup' ? 'login' : 'signup'); };
    var mail = document.getElementById('auMail');
    if (mail) mail.onclick = function (e) {
      e.preventDefault();
      try { sessionStorage.setItem('mc.authLegacy', '1'); } catch (er) {}
      window.__mcAuthLegacy = true;
      try { location.reload(); } catch (er) {}
    };
    go.onclick = async function () {
      var phone = normPhone(document.getElementById('auPhone').value);
      var pass = document.getElementById('auPass').value;
      var name = document.getElementById('auName') ? document.getElementById('auName').value.trim() : '';
      var p2 = document.getElementById('auPass2') ? document.getElementById('auPass2').value : null;
      if (phone.length < 10) return msg('اكتب رقم تليفون صح (١١ رقم).', true);
      if (pass.length < 8) return msg('كلمة السر لازم ٨ حروف على الأقل.', true);
      if (p2 !== null && p2 !== pass) return msg('كلمتين السر مش متطابقتين.', true);
      go.disabled = true;
      msg(mode === 'signup' ? 'بنعمل الحساب…' : 'بندخل…', false);
      try {
        var j = await phoneAuth(mode === 'signup' ? '/auth/register' : '/auth/login',
          mode === 'signup' ? { phone: phone, password: pass, password_confirm: p2, name: name } : { phone: phone, password: pass });
        if (saveSession(j)) {
          msg('تمام ✓', false);
          try { if (mode === 'signup') { localStorage.setItem('mc.onboard', 'pending'); localStorage.removeItem('mc.onboardAt'); } } catch (e) {}
          location.hash = mode === 'signup' ? '#/welcome' : '#/';
          setTimeout(function () { location.reload(); }, 200);
          return;
        }
        msg('السيرفر رجّع رد غير متوقع.', true);
      } catch (e) {
        if (e.status === 404 || e.status === 405 || e.status === 501) {
          msg('الدخول بالرقم لسه مش متاح على السيرفر — استخدم «الدخول بالبريد» تحت.', true);
        } else {
          msg(e.message || 'مش قادر أدخّلك دلوقتي.', true);
        }
      }
      go.disabled = false;
    };
  }

  /* take over #/account only when the legacy renderer is not explicitly requested */
  function legacyMode() {
    try { return sessionStorage.getItem('mc.authLegacy') === '1'; } catch (e) { return false; }
  }
  function currentIsAccount() { return (location.hash || '').indexOf('#/account') === 0; }

  /* ---- gate: no account, no entry (except the sign-in screen itself) ---- */
  function gate() {
    if (tok()) return;
    if (currentIsAccount()) return;
    var h = location.hash || '#/';
    if (h === '#/' || h === '' ) { /* home is public-looking but still gated per product decision */ }
    location.replace('#/account');
  }
  function maybeMount() {
    gate();
    if (!currentIsAccount() || window.__mcAuthLegacy || legacyMode()) return;
    if (document.getElementById('auGo')) return;
    var a = app();
    if (!a) return;
    /* wait for the legacy renderer to finish, then replace it */
    setTimeout(function () {
      if (!currentIsAccount() || window.__mcAuthLegacy) return;
      if (document.getElementById('auGo')) return;
      mount('login');
    }, 900);
  }

  window.addEventListener('hashchange', function () { setTimeout(maybeMount, 700); });
  window.addEventListener('load', function () { setTimeout(gate, 60); });
  setTimeout(maybeMount, 1200);
  setTimeout(gate, 150);
})();
