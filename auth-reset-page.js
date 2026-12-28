/* MAHMOUD CODE — module 23: standalone password reset page (#/account/reset, #/reset redirects here) */
(function () {
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  var busy = false;

  if (/^#\/reset(\?|$)/.test(location.hash || '')) {
    try { location.replace('#/account/reset'); } catch (e) { }
  }

  function isRoute() { return (location.hash || '').indexOf('#/account/reset') === 0; }
  function card() { return document.querySelector('.mcauth-card'); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  async function post(path, body) {
    var r = await fetch(API + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    var j = {};
    try { j = await r.json(); } catch (e) { j = {}; }
    if (!r.ok || j.ok === false) {
      var e = new Error((j && j.error && j.error.message) || ('HTTP ' + r.status));
      e.status = r.status;
      e.code = (j && j.error && j.error.code) || '';
      e.server = (j && j.error && (j.error.message || j.error.message_en)) || '';
      throw e;
    }
    return j;
  }

  var MSG = {
    missing_identifier: ['rpId', 'اكتب البريد الإلكتروني أو رقم الموبايل الأول.'],
    invalid_identifier: ['rpId', 'اكتب إيميل أو رقم موبايل صح.'],
    invalid_email: ['rpId', 'البريد الإلكتروني مش صحيح.'],
    invalid_phone: ['rpId', 'رقم الموبايل مش صحيح.'],
    user_not_found: ['rpId', 'مفيش حساب بالبريد الإلكتروني أو الرقم ده.'],
    email_not_found: ['rpId', 'مفيش حساب بالبريد الإلكتروني ده.'],
    phone_not_found: ['rpId', 'مفيش حساب بالرقم ده.'],
    invalid_code: ['rpCode', 'الكود غلط — راجع الرسالة اللي وصلك.'],
    code_expired: ['rpCode', 'الكود انتهت صلاحيته — اطلب كود جديد.'],
    code_used: ['rpCode', 'الكود ده اتستخدم قبل كده — اطلب كود جديد.'],
    missing_code: ['rpCode', 'اكتب الكود اللي وصلك.'],
    weak_password: ['rpPass', 'كلمة السر ضعيف — ٨ حروف على الأقل ومعاه أرقام.'],
    password_mismatch: ['rpPass2', 'كلمتا السر مش متطابقتين.'],
    invalid_token: ['rpCode', 'الجلسة انتهت — ابدأ من الأول بكود جديد.'],
    invalid_reset_token: ['rpCode', 'الجلسة انتهت — ابدأ من الأول بكود جديد.'],
    reset_token_expired: ['rpCode', 'الجلسة انتهت — ابدأ من الأول بكود جديد.'],
    rate_limited: ['rpAll', 'محاولات كتير — استنى شوية وجرّب تاني.'],
    too_many_requests: ['rpAll', 'محاولات كتير — استنى شوية وجرّب تاني.']
  };

  function showError(e) {
    var hit = MSG[e.code] || (e.status === 429 ? MSG.rate_limited : null);
    if (hit) { setErr(hit[0], hit[1]); return; }
    if (e.status === 404) { setErr('rpId', 'مفيش حساب بالبريد الإلكتروني أو الرقم ده.'); return; }
    if (e.status === 400) { setErr('rpAll', e.server || 'البيانات مش مظبوطة — راجع اللي كتبته.'); return; }
    if (!e.status || /failed to fetch|networkerror|load failed/i.test(e.message || '')) { setErr('rpAll', 'مش قادر أوصل للسيرفر. اتأكد من النت وجرّب تاني.'); return; }
    if (e.status >= 500) { setErr('rpAll', 'السيرفر مش متاح دلوقتي — جرّب تاني بعد لحظة.'); return; }
    setErr('rpAll', e.server || 'حصلت مشكلة — جرّب تاني.');
  }

  function setErr(id, text) {
    var el = document.getElementById(id + 'E');
    if (el) { el.textContent = text || ''; el.style.color = '#f87171'; }
  }
  function clearErrs() {
    ['rpId', 'rpCode', 'rpPass', 'rpPass2', 'rpAll'].forEach(function (id) { setErr(id, ''); });
  }

  function field(id, label, type, extra) {
    return '<label class="mcauth-f" data-mc-rp="1"><span>' + label + '</span>' +
      '<input id="' + id + '" type="' + type + '"' + (extra || '') + '>' +
      '<div class="mcauth-e" id="' + id + 'E"></div></label>';
  }

  function hideBase(c, flag) {
    Array.prototype.forEach.call(c.children, function (el) {
      if (el.getAttribute('data-mc-rp')) return;
      el.style.display = flag ? 'none' : '';
    });
  }

  function clearPage() {
    var c = card();
    if (!c) return;
    Array.prototype.forEach.call(c.querySelectorAll('[data-mc-rp]'), function (el) { el.parentNode.removeChild(el); });
    hideBase(c, false);
  }

  function paint() {
    if (!isRoute()) return;
    var c = card();
    if (!c) return;
    if (c.querySelector('#rpForm')) return;
    hideBase(c, true);
    var w = document.createElement('div');
    w.setAttribute('data-mc-rp', '1');
    w.id = 'rpForm';
    w.innerHTML = '<h3 style="margin:0 0 4px;font-size:18px">استرجاع كلمة السر</h3>' +
      '<p style="color:var(--muted);font-size:12.5px;margin:0 0 12px">الخطوة الواحدة: رقمك أو بريدك + كود الاسترجاع + كلمة السر الجديدة. الكود مش بيوصلك في رسالة — هو اللي ظهرلك وقت التسجيل، شكله <b dir="ltr">RC-XXXX-XXXX-XXXX</b>.</p>' +
      field('rpId', 'البريد الإلكتروني أو رقم الموبايل', 'text', ' dir="ltr" autocomplete="username" placeholder="you@example.com أو 01xxxxxxxxx"') +
      field('rpCode', 'كود الاسترجاع', 'text', ' dir="ltr" autocomplete="one-time-code" placeholder="RC-XXXX-XXXX-XXXX"') +
      field('rpPass', 'كلمة السر الجديد', 'password', ' autocomplete="new-password" placeholder="٨ حروف على الأقل"') +
      field('rpPass2', 'تأكيد كلمة السر', 'password', ' autocomplete="new-password" placeholder="نفس كلمة السر"') +
      '<div class="mcauth-e" id="rpAllE" style="margin-bottom:6px"></div>' +
      '<button class="mcauth-go" id="rpGo" data-mc-rp="1">غيّر كلمة السر</button>' +
      '<div data-mc-rp="1" style="margin:12px 0 0;padding:10px 12px;border-radius:10px;background:rgba(255,255,255,.04);border:1px solid var(--line)">' +
        '<div style="font-size:12.5px;color:var(--muted);line-height:1.75"><b style="color:var(--fg)">مش معاك الكود؟</b> لو دخلت حسابك قبل كده: إعدادات الحساب ← «كود استرجاع جديد». ولو الكود ضاع خالص، كلّمنا على واتساب ونبعتلك واحد جديد بعد ما نتأكد من حسابك.</div>' +
        '<a class="btn btn-ghost btn-sm" data-mc-rp="1" style="margin-top:8px" href="https://wa.me/201558288143?text=' + encodeURIComponent('عايز أستعيد كلمة السر في MAHMOUD CODE — محتاج كود استرجاع') + '" target="_blank" rel="noopener">اطلب كود من واتساب</a>' +
      '</div>' +
      '<a href="#/account" class="mcauth-alt" id="rpBack" data-mc-rp="1">رجوع للدخول</a>';
    c.appendChild(w);
    var go = document.getElementById('rpGo');
    if (go) go.onclick = submit;
    var back = document.getElementById('rpBack');
    if (back) back.onclick = function (ev) { ev.preventDefault(); clearPage(); location.hash = '#/account'; };
    var first = document.getElementById('rpId');
    if (first) first.focus();
    ['rpId', 'rpCode', 'rpPass', 'rpPass2'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.onkeydown = function (ev) { if (ev.key === 'Enter') submit(); };
    });
  }

  async function submit() {
    if (busy) return;
    var idEl = document.getElementById('rpId'), codeEl = document.getElementById('rpCode');
    var pEl = document.getElementById('rpPass'), p2El = document.getElementById('rpPass2');
    if (!idEl || !codeEl || !pEl || !p2El) return;
    var id = idEl.value.trim(), code = codeEl.value.trim(), pass = pEl.value, pass2 = p2El.value;
    clearErrs();
    var isMail = id.indexOf('@') > 0 && id.indexOf('.') > 2;
    var digits = id.replace(/[^0-9]/g, '');
    var isPhone = digits.length >= 8 && /^[+0-9 ]+$/.test(id);
    if (!id) { setErr('rpId', 'اكتب البريد الإلكتروني أو رقم الموبايل.'); return; }
    if (!isMail && !isPhone) { setErr('rpId', 'اكتب إيميل أو رقم موبايل صح.'); return; }
    if (code.length < 4) { setErr('rpCode', 'اكتب كود الاسترجاع (RC-XXXX-XXXX-XXXX).'); return; }
    if (pass.length < 8) { setErr('rpPass', 'كلمة السر ضعيف — ٨ حروف على الأقل ومعاه أرقام.'); return; }
    if (pass !== pass2) { setErr('rpPass2', 'كلمتا السر مش متطابقتين.'); return; }
    var btn = document.getElementById('rpGo');
    busy = true;
    if (btn) { btn.disabled = true; btn.textContent = '…'; }
    try {
      var j = await post('/auth/reset/start', { identifier: id, code: code });
      var rt = j.reset_token || (j.data && j.data.reset_token) || '';
      if (!rt) { setErr('rpAll', 'السيرفر رجّع رد غير متوقع — جرّب تاني.'); busy = false; if (btn) { btn.disabled = false; btn.textContent = 'غيّر كلمة السر'; } return; }
      await post('/auth/reset/finish', { reset_token: rt, password: pass });
      busy = false;
      success(id);
      return;
    } catch (e) {
      showError(e);
    }
    busy = false;
    if (btn) { btn.disabled = false; btn.textContent = 'غيّر كلمة السر'; }
  }

  function success(identifier) {
    clearPage();
    var c = card();
    if (!c) return;
    var n = document.createElement('div');
    n.setAttribute('data-mc-rp', '1');
    n.style.cssText = 'margin:0 0 12px;padding:10px 12px;border-radius:10px;background:rgba(74,222,128,.12);border:1px solid rgba(74,222,128,.35);color:#4ade80;font-size:13px;text-align:center';
    n.textContent = '✓ كلمة السر اتغير — ادخل بكلمة السر الجديد.';
    c.insertBefore(n, c.firstChild);
    var phone = document.getElementById('auPhone');
    if (phone) { phone.value = identifier; phone.focus(); }
    try { history.replaceState(null, '', '#/account'); } catch (e) { location.hash = '#/account'; }
  }

  setInterval(paint, 350);
  window.addEventListener('hashchange', function () { setTimeout(paint, 120); setTimeout(paint, 600); });
  setTimeout(paint, 150);
  window.__mcResetPage = { paint: paint };
})();
