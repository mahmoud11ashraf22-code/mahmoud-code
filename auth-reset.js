/* MAHMOUD CODE — module 22: password reset inside the auth screen (email + code, then a new password) */
(function () {
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  var st = { view: '', email: '', code: '', reset: '', busy: false };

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
      throw e;
    }
    return j;
  }

  function errText(e, phase) {
    var c = (e && e.code) || '';
    var map = {
      invalid_code: 'الكود غلط — راجع الرسالة اللي وصلك.',
      code_expired: 'الكود انتهت صلاحيته — اطلب كود جديد.',
      invalid_reset_token: 'الجلسة انتهت — ارجع للخطوة الأولى واطلب كود تاني.',
      reset_token_expired: 'الجلسة انتهت — ارجع للخطوة الأولى واطلب كود تاني.',
      user_not_found: 'مفيش حساب بالبريد الإلكتروني أو الرقم ده.',
      email_not_found: 'مفيش حساب بالبريد الإلكتروني أو الرقم ده.',
      invalid_email: 'اكتب إيميل صحيح.',
      weak_password: 'كلمة السر ضعيف — 8 حروف على الأقل ومعاه أرقام.',
      rate_limited: 'حاولت كتير — استنى شوية وجرّب تاني.',
      too_many_attempts: 'حاولت كتير — استنى شوية وجرب تاني.'
    };
    if (map[c]) return map[c]; var extra = { missing_identifier: 'اكتب البريد الإلكتروني أو رقم الموبايل الأول.', invalid_identifier: 'اكتب بريد إلكتروني صحيح أو رقم موبايل صحيح.', invalid_phone: 'رقم الموبايل مش صحيح.', invalid_token: 'الجلسة انتهت — ابدأ من الأول.', code_used: 'الكود ده اتستخدم قبل كده — اطلب كود جديد.' }; if (extra[c]) return extra[c];
    if (e && e.status === 404) return phase === 'start' ? 'مفيش حساب بالبريد الإلكتروني أو الرقم ده.' : 'الجلسة انتهت — ابدأ من الأول.';
    if (e && e.status === 400) return phase === 'start' ? 'البيانات مش مظبوطة — راجع البريد الإلكتروني والكود.' : 'كلمة السر مش مقبول — جرّب واحد أقوى.';
    if (e && e.status === 429) return 'حاولت كتير — استنى شوية وجرّب تاني.';
    return (e && e.message) || 'حصلت مشكلة — جرّب تاني.';
  }

  function hideBase(flag) {
    var c = card();
    if (!c) return;
    Array.prototype.forEach.call(c.children, function (el) {
      if (el.getAttribute('data-mc-reset')) return;
      el.style.display = flag ? 'none' : '';
    });
  }

  function clearReset() {
    var c = card();
    if (!c) return;
    Array.prototype.forEach.call(c.querySelectorAll('[data-mc-reset]'), function (el) { el.parentNode.removeChild(el); });
    hideBase(false);
  }

  function field(id, label, type, extra) {
    return '<label class="mcauth-f" data-mc-reset="1"><span>' + label + '</span>' +
      '<input id="' + id + '" type="' + type + '"' + (extra || '') + '>' +
      '<div class="mcauth-e" id="' + id + 'E"></div></label>';
  }

  function setErr(id, text) { var e = document.getElementById(id + 'E'); if (e) e.textContent = text || ''; }

  function openReset() {
    st.view = 'start'; st.email = ''; st.code = ''; st.reset = ''; st.busy = false;
    hideBase(true);
    var c = card();
    if (!c) return;
    Array.prototype.forEach.call(c.querySelectorAll('[data-mc-reset]'), function (el) { el.parentNode.removeChild(el); });
    var wrap = document.createElement('div');
    wrap.setAttribute('data-mc-reset', '1');
    wrap.innerHTML = '<h3 style="margin:0 0 4px;font-size:17px">استرجاع كلمة السر</h3>' +
      '<p style="color:var(--muted);font-size:12.5px;margin:0 0 14px">اكتب إيميل حسابك أو رقم موبايلك، والكود اللي وصلك، وبعدها تختار باسورد جديد.</p>' +
      field('rsEmail', 'البريد الإلكتروني أو رقم الموبايل', 'text', ' dir="ltr" autocomplete="username" placeholder="you@example.com أو 01xxxxxxxxx"') +
      field('rsCode', 'الكود', 'text', ' dir="ltr" autocomplete="one-time-code" placeholder="الكود اللي في الرسالة"') +
      '<button class="mcauth-go" id="rsGo" data-mc-reset="1">تحقق</button>' +
      '<a href="#" class="mcauth-alt" id="rsBack" data-mc-reset="1">رجوع للدخول</a>';
    c.appendChild(wrap);
    var go = document.getElementById('rsGo');
    if (go) go.onclick = startReset;
    var back = document.getElementById('rsBack');
    if (back) back.onclick = function (ev) { ev.preventDefault(); st.view = ''; clearReset(); };
    var email = document.getElementById('rsEmail');
    if (email) {
      email.focus();
      email.onkeydown = function (ev) { if (ev.key === 'Enter') startReset(); };
    }
    var code = document.getElementById('rsCode');
    if (code) code.onkeydown = function (ev) { if (ev.key === 'Enter') startReset(); };
  }

  async function startReset() {
    if (st.busy) return;
    var email = (document.getElementById('rsEmail') || {}).value || '';
    var code = (document.getElementById('rsCode') || {}).value || '';
    email = email.trim(); code = code.trim();
    setErr('rsEmail', ''); setErr('rsCode', '');
    var isMail = email.indexOf('@') > 0 && email.indexOf('.') > 2; var isPhone = email.replace(/[^0-9]/g, '').length >= 8 && /^[+0-9 ]+$/.test(email); if (!email || (!isMail && !isPhone)) { setErr('rsEmail', 'اكتب بريد إلكتروني صحيح أو رقم موبايل صحيح.'); return; }
    if (code.length < 4) { setErr('rsCode', 'اكتب الكود اللي وصلك.'); return; }
    var btn = document.getElementById('rsGo');
    st.busy = true;
    if (btn) { btn.disabled = true; btn.textContent = '…'; }
    try {
      var j = await post('/auth/reset/start', { identifier: email, code: code });
      st.email = email; st.code = code;
      st.reset = j.reset_token || (j.data && j.data.reset_token) || '';
      if (!st.reset) { setErr('rsCode', 'السيرفر رجّع رد غير متوقع — جرّب تاني.'); return; }
      st.busy = false; drawNewPassword();
      return;
    } catch (e) {
      if (e.code === 'invalid_code' || /code/i.test(e.code || '')) setErr('rsCode', errText(e, 'start'));
      else setErr('rsEmail', errText(e, 'start'));
    }
    st.busy = false;
    if (btn) { btn.disabled = false; btn.textContent = 'تحقق'; }
  }

  function drawNewPassword() {
    var c = card();
    if (!c) return;
    Array.prototype.forEach.call(c.querySelectorAll('[data-mc-reset]'), function (el) { el.parentNode.removeChild(el); });
    hideBase(true);
    var wrap = document.createElement('div');
    wrap.setAttribute('data-mc-reset', '1');
    wrap.innerHTML = '<h3 style="margin:0 0 4px;font-size:17px">باسورد جديد</h3>' +
      '<p style="color:var(--muted);font-size:12.5px;margin:0 0 14px">اختار باسورد جديد لحساب ' + esc(st.email) + '.</p>' +
      field('rsPass', 'كلمة السر الجديد', 'password', ' autocomplete="new-password" placeholder="8 حروف على الأقل"') +
      field('rsPass2', 'تأكيد كلمة السر', 'password', ' autocomplete="new-password" placeholder="نفس كلمة السر"') +
      '<button class="mcauth-go" id="rsSave" data-mc-reset="1">احفظ كلمة السر</button>' +
      '<a href="#" class="mcauth-alt" id="rsCancel" data-mc-reset="1">إلغاء</a>';
    c.appendChild(wrap);
    var save = document.getElementById('rsSave');
    if (save) save.onclick = finishReset;
    var cancel = document.getElementById('rsCancel');
    if (cancel) cancel.onclick = function (ev) { ev.preventDefault(); st.view = ''; clearReset(); };
    var p = document.getElementById('rsPass');
    if (p) {
      p.focus();
      p.onkeydown = function (ev) { if (ev.key === 'Enter') finishReset(); };
    }
    var p2 = document.getElementById('rsPass2');
    if (p2) p2.onkeydown = function (ev) { if (ev.key === 'Enter') finishReset(); };
  }

  async function finishReset() {
    if (st.busy) return;
    var p = (document.getElementById('rsPass') || {}).value || '';
    var p2 = (document.getElementById('rsPass2') || {}).value || '';
    setErr('rsPass', ''); setErr('rsPass2', '');
    if (p.length < 8) { setErr('rsPass', 'كلمة السر ضعيف — 8 حروف على الأقل ومعاه أرقام.'); return; }
    if (p !== p2) { setErr('rsPass2', 'كلمتا السر مش متطابقتين.'); return; }
    var btn = document.getElementById('rsSave');
    st.busy = true;
    if (btn) { btn.disabled = true; btn.textContent = '…'; }
    try {
      await post('/auth/reset/finish', { reset_token: st.reset, password: p });
      st.view = ''; st.busy = false;
      clearReset();
      done();
      return;
    } catch (e) {
      if (e.code === 'weak_password') setErr('rsPass', errText(e, 'finish'));
      else setErr('rsPass', errText(e, 'finish'));
    }
    st.busy = false;
    if (btn) { btn.disabled = false; btn.textContent = 'احفظ كلمة السر'; }
  }

  function done() {
    var c = card();
    if (!c) return;
    var old = c.querySelector('#mcResetDone');
    if (old) old.parentNode.removeChild(old);
    var n = document.createElement('div');
    n.id = 'mcResetDone';
    n.style.cssText = 'margin-top:12px;padding:9px 11px;border-radius:10px;background:rgba(74,222,128,.12);border:1px solid rgba(74,222,128,.35);color:#4ade80;font-size:12.5px;text-align:center';
    n.textContent = 'كلمة السر اتغير — ادخل بكلمة السر الجديد.';
    var go = c.querySelector('#auGo');
    if (go && go.parentNode) go.parentNode.insertBefore(n, go.nextSibling);
    else c.appendChild(n);
    var phone = document.getElementById('auPhone');
    if (phone) phone.focus();
    setTimeout(function () { var x = document.getElementById('mcResetDone'); if (x) x.style.opacity = '1'; }, 10);
  }

  function paint() {
    var c = card();
    if (!c) return;
    var loginTab = document.getElementById('auTabLogin');
    var go = document.getElementById('auGo');
    if (!loginTab || !go) return;
    var isLogin = /on/.test(loginTab.className);
    var link = document.getElementById('mcForgot');
    if (!isLogin) { if (link) link.style.display = 'none'; return; }
    if (link) { link.style.display = ''; return; }
    if (st.view) return;
    var a = document.createElement('a');
    a.id = 'mcForgot';
    a.href = '#/account/reset';
    a.className = 'mcauth-alt';
    a.style.cssText = 'display:block;text-align:center;margin-top:10px;color:rgba(255,255,255,.5);font-size:12px;text-decoration:none';
    a.textContent = 'نسيت كلمة السر؟';
    a.setAttribute('data-mc-rp-link', '1');
    var alt = c.querySelector('#auMail');
    if (alt && alt.parentNode) alt.parentNode.insertBefore(a, alt.nextSibling);
    else if (go.parentNode) go.parentNode.insertBefore(a, go.nextSibling);
  }

  setInterval(paint, 400);
  window.addEventListener('hashchange', function () { setTimeout(paint, 300); setTimeout(paint, 900); });
  setTimeout(paint, 200);
  window.__mcReset = { open: openReset };
})();
