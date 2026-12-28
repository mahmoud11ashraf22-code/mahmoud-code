function refCode() { try { var m = (location.search || "").match(/[?&]ref=([A-Za-z0-9]+)/) || (location.hash || "").match(/[?&]ref=([A-Za-z0-9]+)/); return m ? m[1] : ""; } catch (e) { return ""; } }
/* referral code from ?ref= or #/account?ref= */
window.mcRefCode = window.mcRefCode || function () { try { var m = (location.search || "").match(/[?&]ref=([A-Za-z0-9]+)/) || (location.hash || "").match(/[?&]ref=([A-Za-z0-9]+)/); return m ? m[1] : ""; } catch (e) { return ""; } };
function refCode() { return (window.mcRefCode ? window.mcRefCode() : ""); }
/* MAHMOUD CODE — auth screen: minimal, phone + password.
   Guests see the logo and the card only; the rest of the platform stays behind the gate. */
(function () {
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  var mode = 'login';

  function app() { return document.getElementById('app'); }
  function tok() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  var useEmail = false;
  function legacy() { return false; }

  /* ---------- styles ---------- */
  (function css() {
    var st = document.createElement('style');
    st.textContent = [
      'body.mc-locked header{display:none}',
      'body.mc-locked .app{padding:0}',
      '.mcauth{min-height:100dvh;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px 18px;box-sizing:border-box}',
      '.mcauth-logo{font-weight:900;font-size:17px;letter-spacing:.5px;color:#fff;display:flex;align-items:center;gap:8px;margin-bottom:22px;direction:ltr}',
      '.mcauth-logo i{font-style:normal;color:var(--cyan)}',
      '.mcauth-card{width:100%;max-width:380px;background:rgba(16,18,32,.92);border:1px solid rgba(255,255,255,.09);border-radius:18px;padding:22px 20px;box-shadow:0 24px 60px rgba(0,0,0,.45)}',
      '.mcauth-tabs{display:flex;gap:6px;background:rgba(255,255,255,.05);border-radius:11px;padding:4px;margin-bottom:18px}',
      '.mcauth-tabs button{flex:1;border:0;background:none;color:var(--muted);font:inherit;font-size:13px;padding:9px 0;border-radius:8px;cursor:pointer}',
      '.mcauth-tabs button.on{background:rgba(124,92,255,.9);color:#fff}',
      '.mcauth-f{display:block;margin-bottom:12px}',
      '.mcauth-f span{display:block;font-size:12.5px;color:var(--muted);margin-bottom:6px}',
      '.mcauth-f input{width:100%;box-sizing:border-box;background:#0a0b14;border:1px solid rgba(255,255,255,.12);border-radius:11px;padding:12px 13px;color:#fff;font:inherit;font-size:14px}',
      '.mcauth-f input:focus{outline:none;border-color:rgba(124,92,255,.8)}',
      '.mcauth-e{color:#f87171;font-size:12px;margin-top:5px;min-height:0}',
      '.mcauth-go{width:100%;border:0;border-radius:11px;padding:13px 0;font:inherit;font-size:14.5px;font-weight:700;color:#fff;background:linear-gradient(120deg,#7c5cff,#4f7bff);cursor:pointer;margin-top:4px}',
      '.mcauth-go:disabled{opacity:.6}',
      '.mcauth-note{color:rgba(255,255,255,.34);font-size:12px;margin:18px 0 0;text-align:center}',
      '.mcauth-alt{display:block;text-align:center;margin-top:12px;color:rgba(255,255,255,.45);font-size:12px;text-decoration:none}',
      '.mcauth.kb{justify-content:flex-start;padding-top:12px}',
      '.mcauth.kb .mcauth-logo{margin-bottom:12px}',
      '@media(max-height:640px){.mcauth{padding:14px 16px}.mcauth-logo{margin-bottom:12px}.mcauth-card{padding:16px}}'
    ].join('');
    document.head.appendChild(st);
  })();

  function field(id, label, type, placeholder, extra) {
    return '<label class="mcauth-f"><span>' + label + '</span>' +
      '<input id="' + id + '" type="' + type + '"' + (extra || '') + ' placeholder="' + esc(placeholder) + '">' +
      '<div class="mcauth-e" id="' + id + 'E"></div></label>';
  }

  function render() {
    var isSignup = mode === 'signup';
    document.body.classList.add('mc-locked');
    app().innerHTML =
      '<div class="mcauth">' +
        '<div class="mcauth-logo"><i>&lt;/&gt;</i> MAHMOUD CODE</div>' +
        '<div class="mcauth-card">' +
          '<div class="mcauth-tabs"><button id="auTabLogin" class="' + (isSignup ? '' : 'on') + '">دخول</button>' +
          '<button id="auTabSignup" class="' + (isSignup ? 'on' : '') + '">حساب جديد</button></div>' +
          (isSignup ? field('auName', 'الاسم', 'text', 'اسمك') : '') +
          (isSignup || !useEmail
            ? field('auPhone', 'رقم التليفون', 'tel', '01xxxxxxxxx', ' dir="ltr" inputmode="tel" autocomplete="tel"')
            : field('auEmail', 'البريد الإلكتروني', 'email', 'you@example.com', ' dir="ltr" inputmode="email" autocomplete="email"')) +
          field('auPass', 'كلمة السر', 'password', '••••••••', ' autocomplete="' + (isSignup ? 'new-password' : 'current-password') + '"') +
          (isSignup ? field('auPass2', 'تأكيد كلمة السر', 'password', '••••••••', ' autocomplete="new-password"') : '') +
          '<button class="mcauth-go" id="auGo">' + (isSignup ? 'إنشاء الحساب' : 'دخول') + '</button>' +
          (isSignup ? '' : '<a href="#/account" class="mcauth-alt" id="auMail">' + (useEmail ? 'الدخول بالرقم' : 'دخول بالبريد') + '</a>' +
            '<a href="#/account/reset" class="mcauth-alt" id="mcForgot" data-mc-rp-link="1">نسيت كلمة السر؟</a>') +
        '</div>' +
        '<p class="mcauth-note">' + (isSignup ? 'ابدأ من هنا.' : 'كمّل من حيث وقفت.') + '</p>' +
      '</div>';

    document.getElementById('auTabLogin').onclick = function () { mode = 'login'; render(); };
    document.getElementById('auTabSignup').onclick = function () { mode = 'signup'; render(); };
    var mailLink = document.getElementById('auMail');
    if (mailLink) mailLink.onclick = function (e) {
      e.preventDefault();
      useEmail = !useEmail;
      render();
    };
    document.getElementById('auGo').onclick = submit;
    document.querySelectorAll('.mcauth-f input').forEach(function (inp) {
      inp.onkeydown = function (ev) { if (ev.key === 'Enter') submit(); };
      inp.oninput = function () { var e = document.getElementById(inp.id + 'E'); if (e) e.textContent = ''; };
      inp.onfocus = function () {
        if (window.__mcAutoFocus) return;
        var w = document.querySelector('.mcauth');
        if (w) w.classList.add('kb');
        setTimeout(function () { try { inp.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) {} }, 220);
      };
      inp.onblur = function () {
        setTimeout(function () {
          if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
          var w = document.querySelector('.mcauth');
          if (w) w.classList.remove('kb');
        }, 120);
      };
    });
    refCode();   /* نمسك كود الإحالة بدري، وبنستخدمه وقت التسجيل بس */
    var first = document.querySelector('.mcauth-f input');
    if (first && window.innerWidth > 700) setTimeout(function () {
      window.__mcAutoFocus = true;
      try { first.focus({ preventScroll: true }); } catch (e) {}
      setTimeout(function () { window.__mcAutoFocus = false; }, 400);
    }, 250);
  }

  function setErr(id, text) {
    var e = document.getElementById(id + 'E');
    if (e) e.textContent = text || '';
  }

  function normPhone(v) { return String(v || '').replace(/[^\d+]/g, ''); }

  /* كود الإحالة: بنمسكه من اللينك وقت الزيارة ونحتفظ بيه لحد التسجيل نفسه بس.
     مفيش أي أثر ليه لو الشخص دخل بس أو عمل دخول بحساب موجود. */
  function refCode() {
    try {
      var m = (location.search || '').match(/[?&]ref=([A-Za-z0-9]{4,24})/) || (location.hash || '').match(/[?&]ref=([A-Za-z0-9]{4,24})/);
      if (m) { sessionStorage.setItem('mc.ref', m[1]); return m[1]; }
      return sessionStorage.getItem('mc.ref') || '';
    } catch (e) { return ''; }
  }

  async function phoneAuth(path, body) {
    var r = await fetch(API + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    var j = {};
    try { j = await r.json(); } catch (e) {}
    if (!r.ok) {
      var err = new Error((j && j.error && j.error.message) || ('HTTP ' + r.status));
      err.status = r.status;
      err.code = j && j.error && j.error.code;
      throw err;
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

  async function submit() {
    var isSignup = mode === 'signup';
    var go = document.getElementById('auGo');
    if (!go || go.disabled) return;                 /* دبل-كليك مبيبيعش تسجيل دخولين */
    var phoneEl = document.getElementById('auPhone');
    var emailEl = document.getElementById('auEmail');
    var phone = phoneEl ? normPhone(phoneEl.value) : '';
    var email = emailEl ? String(emailEl.value || '').trim() : '';
    var useMail = !isSignup && !!emailEl;           /* وضع «دخول بالبريد» */
    var pass = (document.getElementById('auPass') || {}).value || '';
    var name = document.getElementById('auName') ? document.getElementById('auName').value.trim() : '';
    var p2 = document.getElementById('auPass2') ? document.getElementById('auPass2').value : null;
    ['auPhone', 'auEmail', 'auPass', 'auPass2', 'auName'].forEach(function (id) { setErr(id, ''); });
    if (isSignup && !name) return setErr('auName', 'اكتب اسمك.');
    if (useMail) {
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(email)) return setErr('auEmail', 'اكتب بريد إلكتروني صح، زي you@example.com.');
    } else if (phone.length < 10) {
      return setErr('auPhone', 'رقم الموبايل لازم يكون 11 رقم ويبدأ بـ01.');
    }
    if (pass.length < 8) return setErr('auPass', 'كلمة السر ضعيفة — ٨ حروف على الأقل وفيها أرقام.');
    if (isSignup && p2 !== pass) return setErr('auPass2', 'كلمتا السر مش متطابقتين.');
    go.disabled = true;
    var label = go.textContent;
    go.textContent = '…';
    try {
      var creds = useMail ? { email: email, password: pass } : { phone: phone, password: pass };
      var j = await phoneAuth(isSignup ? '/auth/register' : '/auth/login',
        isSignup ? Object.assign({ phone: phone, password: pass, password_confirm: p2, name: name }, (refCode() ? { ref: refCode() } : {})) : creds);
      if (saveSession(j)) {
        try {
          if (isSignup) { localStorage.setItem('mc.onboard', 'pending'); localStorage.removeItem('mc.onboardAt'); sessionStorage.removeItem('mc.ref'); }
        } catch (e) {}
        document.body.classList.remove('mc-locked');
        location.hash = isSignup ? '#/dashboard' : '#/';
        setTimeout(function () { location.reload(); }, 200);
        return;
      }
      setErr('auPhone', 'السيرفر رجّع رد غير متوقع.');
    } catch (e) {
      var map = {
        invalid_phone: ['auPhone', 'رقم الموبايل لازم يكون 11 رقم ويبدأ بـ01.'],
        phone_taken: ['auPhone', 'الرقم ده متسجل عليه حساب بالفعل، جرّب تسجّل دخول'],
        password_mismatch: ['auPass2', 'كلمتا السر مش متطابقتين'],
        weak_password: ['auPass', 'كلمة السر ضعيفة — ٨ حروف على الأقل وفيها أرقام'],
        invalid_name: ['auName', 'اكتب اسمك صح']
      };
      if (e.status === 404 || e.status === 405 || e.status === 501) {
        if (useMail) setErr('auEmail', 'الدخول بالبريد مش متاح للحساب ده — جرّب الدخول بالرقم.');
        else setErr('auPhone', 'الدخول بالرقم لسه مش متاح — استخدم «دخول بالبريد».');
      } else if (e.code === 'invalid_email' || e.code === 'user_not_found') {
        setErr('auEmail', 'مفيش حساب بالبريد ده — اتأكد منه أو سجّل حساب جديد.');
      } else if (map[e.code] && !useMail) {
        setErr(map[e.code][0], map[e.code][1]);
      } else if (e.status === 401) {
        setErr(useMail ? 'auEmail' : 'auPass', useMail ? 'البريد أو كلمة السر غلط.' : 'الرقم أو كلمة السر غلط.');
      } else if (e.status === 429 || e.code === 'rate_limited') {
        setErr('auPass', 'محاولات كتير في وقت قصير — استنى شوية وجرّب تاني.');
      } else if (!e.status || /failed to fetch|networkerror|load failed/i.test(e.message || '')) {
        setErr('auPass', 'مش قادر أوصل للسيرفر. اتأكد من النت وجرّب تاني.');
      } else {
        setErr('auPass', 'مش قادر أدخّلك دلوقتي — جرّب تاني.');
      }
    }
    go.disabled = false;
    go.textContent = label;
  }

  /* ---------- routing + gate ---------- */
  function onAccount() { return (location.hash || '').indexOf('#/account') === 0; }

  /* nothing is public: a visitor sees the sign-in / sign-up screen only */
  /* الزائر يشوف الرئيسية والمسارات قبل ما نطلب منه حساب — الحاجات اللي محتاجة تسجيل بس هي اللي بتحوّل */
  function publicRoute() {
    var h = (location.hash || '#/');
    return /^#\/($|home\b|roadmap\b|courses\b|track\/|pricing\b|account(\/|$)|verify\/|reset\b)/.test(h);
  }

  function gate() {
    if (tok() || publicRoute()) { document.body.classList.remove('mc-locked'); return; }
    document.body.classList.add('mc-locked');
    if (!onAccount()) location.replace('#/account');
  }

  window.__mcAuthMount = maybeMount; function maybeMount() {
    try { sessionStorage.removeItem('mc.authLegacy'); } catch (e) { }
    gate(); if (tok()) return;
    if (!onAccount()) return;
    if (document.getElementById('auGo') && document.getElementById('auTabLogin')) return;
    render();
  }

  window.addEventListener('hashchange', function () { setTimeout(maybeMount, 260); setTimeout(maybeMount, 900); });
  window.addEventListener('load', function () { setTimeout(gate, 40); });
  [80, 300, 700, 1300, 2100, 3200, 4600].forEach(function (t) { setTimeout(maybeMount, t); });
})();
