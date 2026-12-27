/* MAHMOUD CODE — phase 2: in-lesson tutor + playground upgrades (share link, error explain) */
(function () {
  const API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function el(h) { const d = document.createElement('div'); d.innerHTML = h.trim(); return d.firstElementChild; }
  async function mentor(message, context) {
    const r = await fetch(API + '/mentor', {
      method: 'POST',
      headers: Object.assign({ 'content-type': 'application/json' }, token() ? { authorization: 'Bearer ' + token() } : {}),
      body: JSON.stringify({ message: message, context: context || {} })
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || j.ok === false) {
      const code = (j.error && j.error.code) || ('http_' + r.status);
      const map = { authentication_required: 'لازم تسجل دخول عشان المدرّس يرد.', auth_required: 'لازم تسجل دخول عشان المدرّس يرد.', unauthorized: 'لازم تسجل دخول عشان المدرّس يرد.', rate_limited: 'وصلت لحد الرسايل النهاردة — جرّب بكرة.', quota_exceeded: 'وصلت لحد الرسايل النهاردة — جرّب بكرة.' };
      if (r.status === 401) throw new Error('لازم تسجل دخول عشان المدرّس يرد.');
      throw new Error(map[code] || (j.error && j.error.message) || 'مش قدرنا نوصل للمدرّس');
    }
    return j;
  }
  function lessonId() {
    const m = (location.hash || '').match(/lesson\/([a-z0-9-]+)/i);
    return m ? m[1].toLowerCase() : '';
  }
  function lessonInfo() {
    const id = lessonId();
    const C = window.CURRICULUM || [];
    for (const t of C) {
      const l = (t.lessons || []).filter((x) => x.id === id)[0];
      if (l) return { lesson: l, track: t };
    }
    return null;
  }
  function currentCode() {
    const cm = document.querySelector('.CodeMirror');
    if (cm && cm.CodeMirror) return cm.CodeMirror.getValue();
    const ta = document.getElementById('editor');
    return ta ? ta.value : '';
  }

  /* ---------- in-lesson tutor ---------- */
  function mountTutor() {
    const app = document.getElementById('app');
    if (!app || app.querySelector('#tutBox')) return;
    const info = lessonInfo();
    if (!info) return;
    if (!document.getElementById('lessonProse')) return;
    const card = document.createElement('div');
    card.className = 'card';
    card.id = 'tutBox';
    card.style.marginTop = '16px';
    card.innerHTML = `
      <div class="tutor-head"><div><div class="crumb">🧠 المدرّس — في الدرس ده</div>
        <p>بيشوف الدرس الحالي والكود اللي في المحرر، ويشرح على طول.</p></div>
        <button class="btn btn-ghost btn-sm" id="tutToggle">اسأل</button></div>
      <div id="tutBody" hidden>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">
          <button class="btn btn-ghost btn-sm" data-q="اشرحلي الدرس ده ببساطة في 3 نقاط، وبعدها مثال صغير.">اشرح الدرس</button>
          <button class="btn btn-ghost btn-sm" data-q="اشرحلي الكود اللي كتبته سطر سطر، وقولي إيه الغلط لو فيه غلط.">اشرح كودي سطر سطر</button>
          <button class="btn btn-ghost btn-sm" data-q="الكود بتاعي مش بيشتغل. إيه أشهر سبب، وإزاي أتأكد منه؟">كودي مش شغال</button>
          <button class="btn btn-ghost btn-sm" data-q="اديني تمرين صغير زيادة على نفس الفكرة، ومتحلّهوش ليّا.">تمرين زيادة</button>
        </div>
        <div style="display:flex;gap:8px"><input id="tutQ" placeholder="اسأل أي حاجة عن الدرس…" style="flex:1;padding:10px 12px;border-radius:10px;border:1px solid var(--line);background:#0a0a14;color:#eee">
          <button class="btn btn-primary btn-sm" id="tutAsk">اسأل</button></div>
        <div id="tutOut" style="margin-top:12px;font-size:13.5px;line-height:1.9;white-space:pre-wrap;color:#ded9f7"></div>
      </div>`;
    const anchor = document.getElementById('tutorBox') || document.getElementById('audioBox');
    if (anchor && anchor.parentNode === app) anchor.insertAdjacentElement('afterend', card);
    else app.appendChild(card);
    const body = card.querySelector('#tutBody');
    const out = card.querySelector('#tutOut');
    card.querySelector('#tutToggle').onclick = () => {
      body.hidden = !body.hidden;
      card.querySelector('#tutToggle').textContent = body.hidden ? 'اسأل' : 'إخفاء';
    };
    async function ask(q) {
      out.textContent = 'بيفكر…';
      try {
        const j = await mentor(q, { lesson_id: info.lesson.id, code: currentCode().slice(0, 4000) });
        out.textContent = j.reply || '';
      } catch (e) { out.textContent = '⚠️ ' + e.message; }
    }
    card.querySelectorAll('[data-q]').forEach((b) => { b.onclick = () => ask(b.dataset.q); });
    card.querySelector('#tutAsk').onclick = () => {
      const v = card.querySelector('#tutQ').value.trim();
      if (v) ask(v);
    };
    card.querySelector('#tutQ').onkeydown = (e) => { if (e.key === 'Enter') card.querySelector('#tutAsk').click(); };
  }

  /* ---------- playground upgrades ---------- */
  function mountPlayground() {
    const app = document.getElementById('app');
    if (!app || app.querySelector('#pgExtra')) return;
    if (!document.getElementById('pgRun')) return;
    const head = app.querySelector('.sec-head');
    const box = el(`<div class="card" id="pgExtra" style="margin-top:14px">
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
        <button class="btn btn-ghost btn-sm" id="pgShare">انسخ لينك التجربة</button>
        <button class="btn btn-ghost btn-sm" id="pgExplain">المدرّس يشرح الغلط</button>
        <span id="pgExtraOut" style="font-size:12.5px;color:var(--muted)"></span>
      </div>
      <div id="pgExplainOut" style="margin-top:10px;font-size:13.5px;line-height:1.9;white-space:pre-wrap;color:#ded9f7"></div>
    </div>`);
    app.appendChild(box);
    const out = box.querySelector('#pgExtraOut');
    const pm = (location.hash || '').match(/playground\/([^&?]+)/);
    if (pm) {
      try {
        const d = JSON.parse(decodeURIComponent(escape(atob(decodeURIComponent(pm[1])))));
        document.getElementById('pgHtml').value = d.h || '';
        document.getElementById('pgCss').value = d.c || '';
        document.getElementById('pgJs').value = d.j || '';
        const run = document.getElementById('pgRun');
        if (run) run.click();
        out.textContent = 'التجربة دي محمّلة من لينك مشترك.';
      } catch (e) { out.textContent = 'اللينك مش سليم.'; }
    }
    box.querySelector('#pgShare').onclick = async () => {
      const data = {
        h: document.getElementById('pgHtml').value,
        c: document.getElementById('pgCss').value,
        j: document.getElementById('pgJs').value
      };
      const payload = btoa(unescape(encodeURIComponent(JSON.stringify(data))));
      const url = location.origin + location.pathname + '#/playground/' + encodeURIComponent(payload);
      try { await navigator.clipboard.writeText(url); out.textContent = 'اتنسخ اللينك ✓'; }
      catch (e) { out.textContent = url.slice(0, 80); }
    };
    box.querySelector('#pgExplain').onclick = async () => {
      const res = box.querySelector('#pgExplainOut');
      const err = (document.getElementById('pgConsole') || {}).innerText || '';
      const code = 'HTML:\n' + document.getElementById('pgHtml').value + '\nCSS:\n' + document.getElementById('pgCss').value + '\nJS:\n' + document.getElementById('pgJs').value;
      res.textContent = 'بيفكر…';
      try {
        const j = await mentor('ده كودي في مساحة التجربة. رسايل الكونسول/الأخطاء:\n' + (err || '(مفيش أخطاء)') + '\n\nاشرح المشكلة بالعربي، وإيه السطر المسؤول، وإزاي أصلحها. متكتبش الحل كامل، خليك على التوجيه.', { code: code.slice(0, 4000) });
        res.textContent = j.reply || '';
      } catch (e) { res.textContent = '⚠️ ' + e.message; }
    };
  }

  function handle() {
    const h = (location.hash || '#/').slice(2);
    const page = h.split('?')[0].split('/')[0];
    if (page === 'lesson') setTimeout(mountTutor, 60);
    if (page === 'playground') setTimeout(mountPlayground, 60);
  }
  window.addEventListener('hashchange', function () { [0, 120, 350, 700, 1200, 2000, 3000, 4200].forEach(function (t) { setTimeout(handle, t); }); });
  setTimeout(handle, 700);
})();
