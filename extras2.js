/* MAHMOUD CODE — vs the AI (daily challenge) + skills card */
(function () {
  const API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function state() {
    try { return JSON.parse(localStorage.getItem('mcode.v1') || '{}'); } catch (e) { return {}; }
  }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function el(html) { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstElementChild; }

  /* ---------- vs the AI ---------- */
  const CHALLENGES = [
    { id: 'c1', title: 'اعكس نص', prompt: 'اكتب دالة بتاخد نص وبترجعه معكوس. مثال: "كود" → "دوك".' },
    { id: 'c2', title: 'عدّ الكلمات', prompt: 'اكتب دالة بتاخد جملة وبترجع عدد كلماتها (الكلمات مفصولة بمسافة).' },
    { id: 'c3', title: 'أكبر رقم', prompt: 'اكتب دالة بتاخد مصفوفة أرقام وبترجع أكبر رقم فيها من غير ما تستخدم Math.max.' },
    { id: 'c4', title: 'حروف متكررة', prompt: 'اكتب دالة بتاخد نص وبترجع الحرف اللي بيتكرر أكتر من غيره.' },
    { id: 'c5', title: 'مجموع زوجي', prompt: 'اكتب دالة بتاخد مصفوفة أرقام وبترجع مجموع الأرقام الزوجية بس.' },
    { id: 'c6', title: 'فريد بس', prompt: 'اكتب دالة بتاخد مصفوفة وبترجع مصفوفة من غير تكرار، بنفس الترتيب.' },
    { id: 'c7', title: 'تحقق إيميل', prompt: 'اكتب دالة بترجع true لو النص شكله إيميل صحيح (فيه @ ونقطة بعدها).' },
    { id: 'c8', title: 'فبوناتشي', prompt: 'اكتب دالة بترجع أول n رقم في متتابعة فيبوناتشي في مصفوفة.' }
  ];
  function todayChallenge() {
    const d = new Date();
    const start = new Date(d.getFullYear(), 0, 0);
    const day = Math.floor((d - start) / 86400000);
    return CHALLENGES[day % CHALLENGES.length];
  }

  function renderVsAi() {
    const app = document.getElementById('app');
    if (!app) return;
    const ch = todayChallenge();
    const key = 'mc_vsai_' + ch.id;
    let hist = [];
    try { hist = JSON.parse(localStorage.getItem(key) || '[]'); } catch (e) {}
    app.innerHTML = `
    <section class="sec" style="padding-top:28px">
      <div class="sec-head"><div><h2>أنت ضد الذكاء الاصطناعي</h2><p>تحدي اليوم — حلّه الأول، وبعدها شوف حل الـAI والفرق بينهم.</p></div>
        <span class="pill">${new Date().toLocaleDateString('ar-EG')}</span></div>
      <div class="grid g2">
        <div class="card">
          <div class="crumb">تحدي اليوم</div>
          <h3>${esc(ch.title)}</h3>
          <p style="color:var(--muted);font-size:14px;line-height:1.9">${esc(ch.prompt)}</p>
          <label class="field"><span>حلك (JavaScript)</span>
            <textarea id="vsCode" rows="8" style="width:100%;font-family:var(--mono);font-size:13px;direction:ltr;text-align:left;background:#0a0a14;color:#d8d3f5;border:1px solid var(--line);border-radius:10px;padding:10px" placeholder="function solve(x) {\n  // كودك هنا\n}"></textarea></label>
          <button class="btn btn-primary" id="vsGo" style="width:100%;justify-content:center">قارن حلي بحل الـAI</button>
          <div id="vsOut" style="margin-top:12px;font-size:13.5px"></div>
          <p style="margin:12px 0 0;font-size:12.5px;color:var(--muted)">${hist.length ? 'جربت التحدي ده ' + hist.length + ' مرة.' : 'أول محاولة ليك في التحدي ده.'}</p>
        </div>
        <div class="card" id="vsAiCard" hidden>
          <div class="crumb">حل الذكاء الاصطناعي والفرق</div>
          <div id="vsAi" style="font-size:13.5px;line-height:1.95;color:#ded9f7;white-space:pre-wrap"></div>
        </div>
      </div>
    </section>`;
    const out = app.querySelector('#vsOut');
    app.querySelector('#vsGo').onclick = async () => {
      const code = app.querySelector('#vsCode').value.trim();
      if (code.length < 10) { out.innerHTML = '<span style="color:#f87171">اكتب حل الأول (10 حروف على الأقل).</span>'; return; }
      if (!token()) { out.innerHTML = '<span style="color:#fbbf24">المقارنة بالـAI محتاجة تسجيل دخول.</span>'; return; }
      out.innerHTML = 'بنجهّز حل الـAI…';
      try {
        const r = await fetch(API + '/mentor', {
          method: 'POST',
          headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token() },
          body: JSON.stringify({
            message: 'تحدي برمجة: ' + ch.prompt + '\n\nحل الطالب:\n```js\n' + code + '\n```\n\nاكتب بالترتيب وبنفس العناوين: (١) حلك أنت في كود قصير، (٢) ثلاث فروق بين الحلين، (٣) نصيحة واحدة للطالب. بالعربي المصري المبسط ومتطولش.',
            context: {}
          })
        });
        const j = await r.json();
        if (!r.ok || j.ok === false) throw new Error((j.error && j.error.message) || 'HTTP ' + r.status);
        const card = app.querySelector('#vsAiCard');
        card.hidden = false;
        app.querySelector('#vsAi').textContent = j.reply || '';
        hist.push({ at: Date.now(), code: code });
        try { localStorage.setItem(key, JSON.stringify(hist.slice(-10))); } catch (e) {}
        out.innerHTML = '<span style="color:#4ade80">تم — بص على العمود اللي جنبك.</span>';
      } catch (e) {
        out.innerHTML = '<span style="color:#f87171">' + esc(e.message) + '</span>';
      }
    };
  }

  /* ---------- skills card ---------- */
  function cardData() {
    const s = state();
    const C = window.CURRICULUM || [];
    const tracks = C.filter((t) => t.id !== 'challenges' && t.id !== 'debuglab');
    const done = s.done || {};
    let totalLessons = 0, doneLessons = 0;
    const skills = [];
    tracks.forEach((t) => {
      const ls = t.lessons || [];
      totalLessons += ls.length;
      const d = ls.filter((l) => done[l.id]).length;
      doneLessons += d;
      if (ls.length && d / ls.length >= 0.5) skills.push({ title: t.title, pct: Math.round((d / ls.length) * 100) });
    });
    const name = (s.name || (JSON.parse(localStorage.getItem('mcode.user') || '{}') || {}).name || 'طالب على المنصة');
    return { name: name, xp: s.xp || 0, doneLessons: doneLessons, totalLessons: totalLessons, tracksDone: tracks.filter((t) => (t.lessons || []).length && (t.lessons || []).every((l) => done[l.id])).length, skills: skills.slice(0, 6) };
  }

  function drawCard(canvas, d) {
    const w = 1080, h = 1350;
    canvas.width = w; canvas.height = h;
    const x = canvas.getContext('2d');
    const g = x.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#0b0718'); g.addColorStop(0.55, '#150f2e'); g.addColorStop(1, '#0a1622');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(167,139,250,.55)'; x.lineWidth = 6; x.strokeRect(24, 24, w - 48, h - 48);
    x.fillStyle = '#a78bfa'; x.font = 'bold 40px system-ui, sans-serif'; x.textAlign = 'right';
    x.fillText('MAHMOUD CODE', w - 70, 120);
    x.fillStyle = '#8b86a8'; x.font = '28px system-ui, sans-serif';
    x.fillText('كارت المهارات', w - 70, 170);
    x.fillStyle = '#ffffff'; x.font = 'bold 62px system-ui, sans-serif';
    x.fillText(d.name, w - 70, 290);
    const stats = [
      ['دروس مكتملة', d.doneLessons + ' من ' + d.totalLessons],
      ['نقاط الخبرة', String(d.xp)],
      ['مسارات مكتملة', String(d.tracksDone)]
    ];
    let y = 400;
    stats.forEach((s) => {
      x.fillStyle = '#8b86a8'; x.font = '30px system-ui, sans-serif';
      x.fillText(s[0], w - 70, y);
      x.fillStyle = '#22d3ee'; x.font = 'bold 54px system-ui, sans-serif';
      x.fillText(s[1], w - 70, y + 62);
      y += 150;
    });
    x.fillStyle = '#8b86a8'; x.font = '30px system-ui, sans-serif';
    x.fillText('مهاراتي', w - 70, y + 20);
    y += 80;
    if (!d.skills.length) {
      x.fillStyle = '#6f6a8a'; x.font = '32px system-ui, sans-serif';
      x.fillText('لسه في البداية — كمّل درس في أي مسار', w - 70, y + 40);
    }
    d.skills.forEach((s) => {
      x.fillStyle = '#ded9f7'; x.font = '34px system-ui, sans-serif';
      x.fillText(s.title, w - 70, y + 30);
      x.fillStyle = '#2a2450'; x.fillRect(w - 70 - 520, y + 44, 520, 16);
      x.fillStyle = '#a78bfa'; x.fillRect(w - 70 - 520, y + 44, 520 * (s.pct / 100), 16);
      x.fillStyle = '#8b86a8'; x.font = '26px system-ui, sans-serif';
      x.fillText(s.pct + '%', w - 70 - 560, y + 58);
      y += 100;
    });
    x.fillStyle = '#6f6a8a'; x.font = '26px system-ui, sans-serif';
    x.fillText('mahmoud11ashraf22-code.github.io/mahmoud-code', w - 70, h - 70);
  }

  function renderCard(arg) {
    const app = document.getElementById('app');
    if (!app) return;
    let d = null;
    const m = (location.hash || '').match(/card\?d=([^&]+)/);
    if (m) { try { d = JSON.parse(decodeURIComponent(escape(atob(decodeURIComponent(m[1]))))); } catch (e) { d = null; } }
    const shared = !!d;
    if (!d) d = cardData();
    app.innerHTML = `
    <section class="sec" style="padding-top:28px">
      <div class="sec-head"><div><h2>${shared ? 'كارت مهارات' : 'كارت المهارات بتاعك'}</h2>
        <p>${shared ? 'الكارت ده متولد من تقدم حقيقي على المنصة.' : 'بيتولد من تقدمك الحقيقي — مش من بيانات مكتوبة بإيدك.'}</p></div>
        <a class="btn btn-ghost btn-sm" href="#/roadmap">المسارات</a></div>
      <div class="card" style="max-width:560px;margin:0 auto">
        <canvas id="cardCv" style="width:100%;height:auto;border-radius:14px"></canvas>
        ${shared ? '' : `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px">
          <button class="btn btn-primary btn-sm" id="cardDl">حمّل الصورة</button>
          <button class="btn btn-ghost btn-sm" id="cardLink">انسخ لينك الكارت</button>
        </div>
        <div id="cardOut" style="margin-top:10px;font-size:13px"></div>`}
      </div>
    </section>`;
    const cv = app.querySelector('#cardCv');
    drawCard(cv, d);
    if (shared) return;
    app.querySelector('#cardDl').onclick = () => {
      cv.toBlob((b) => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(b);
        a.download = 'mahmoud-code-card.png';
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 3000);
      }, 'image/png');
    };
    app.querySelector('#cardLink').onclick = async () => {
      const payload = btoa(unescape(encodeURIComponent(JSON.stringify(d))));
      const url = location.origin + location.pathname + '#/card?d=' + encodeURIComponent(payload);
      try { await navigator.clipboard.writeText(url); app.querySelector('#cardOut').textContent = 'اتنسخ اللينك ✓'; }
      catch (e) { app.querySelector('#cardOut').textContent = url; }
    };
  }

  function handle() {
    const h = (location.hash || '#/').slice(2);
    const page = h.split('?')[0].split('/')[0];
    if (page === 'vs-ai') renderVsAi();
    if (page === 'card') renderCard();
  }
  window.addEventListener('hashchange', function () { [0, 120, 350, 700, 1200, 2000, 3000, 4200].forEach(function (t) { setTimeout(handle, t); }); });
  setTimeout(() => {
    const nav = document.getElementById('mainnav');
    if (nav && !nav.querySelector('[data-nav="vs-ai"]')) {
      const a = document.createElement('a');
      a.href = '#/vs-ai'; a.dataset.nav = 'vs-ai'; a.textContent = 'ضد الـAI';
      nav.insertBefore(a, nav.querySelector('[data-nav="pricing"]'));
    }
    handle();
  }, 460);
  if (window.mcRoute) { window.mcRoute('vs-ai', handle); window.mcRoute('card', handle); }
})();
