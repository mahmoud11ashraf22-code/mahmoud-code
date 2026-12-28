/* MAHMOUD CODE — app engine */
/* QA hooks: in-page error + failed-request log (no network, no storage) */
window.__mcErrs = window.__mcErrs || [];
window.__mcFails = window.__mcFails || [];
window.addEventListener('error', function (e) {
  try { window.__mcErrs.push('ERR ' + (e.message || '') + ' @' + String(e.filename || '').split('/').pop() + ':' + (e.lineno || 0)); } catch (x) {}
});
window.addEventListener('unhandledrejection', function (e) {
  var r = e.reason;
  try { window.__mcErrs.push('REJ ' + ((r && (r.message || r.code)) || String(r))); } catch (x) {}
});
(function () {
  if (window.__mcFetchWrapped) return;
  window.__mcFetchWrapped = 1;
  var f = window.fetch;
  window.fetch = function (u, o) {
    var url = typeof u === 'string' ? u : (u && u.url) || '';
    var short = url.replace('https://mahmoud-code-api.mahmoud11ashraf2.workers.dev', '');
    return f.apply(this, arguments).then(function (r) {
      if (r && r.status >= 400) window.__mcFails.push(r.status + ' ' + short);
      return r;
    }, function (e) {
      window.__mcFails.push('NET ' + short);
      throw e;
    });
  };
})();
window.CURRICULUM = window.CURRICULUM || [];
window.EXAM = window.EXAM || null;

const KEY = 'mcode.v1';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function loadState() {
  const base = { name: '', xp: 0, streak: { last: '', count: 0, best: 0 }, done: {}, code: {}, tries: {}, exam: null, firstDay: '' };
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '{}');
    return Object.assign(base, raw, { streak: Object.assign(base.streak, raw.streak || {}) });
  } catch (e) { return base; }
}
let S = Data.state;
function save() { Data.persist(); }

const ALL = () => CURRICULUM.flatMap((t) => t.lessons.map((l) => ({ ...l, track: t.id, trackTitle: t.title, trackColor: t.color, trackIco: t.ico })));
const CORE = () => ALL().filter((l) => { const t = trackOf(l.track); return !t || !t.hidden; });
function findLesson(id) { return ALL().find((l) => l.id === id); }
function trackOf(id) { return CURRICULUM.find((t) => t.id === id); }
function trackLessons(t) { return t.lessons.filter((l) => l.kind !== 'project' || true); }
function doneCount(t) { return t.lessons.filter((l) => S.done[l.id]).length; }
function totalDone() { return ALL().filter((l) => S.done[l.id]).length; }
function pct(a, b) { return b ? Math.round((a / b) * 100) : 0; }

/* عدد الدروس: مصدر واحد للحقيقة هو /v1/tracks. الملفات المحلية بتحمل نسخة ناقصة،
   فبنعرض الرقم اللي جاي من السيرفر وأي حاجة مش موجودة على السيرفر بترجع للمحلي. */
const SRV_LESSONS = {};
function lessonTotal(t) {
  if (!t) return 0;
  const s = SRV_LESSONS[t.id];
  if (s && s > 0) return s;
  return (t.lessons || []).length;
}
async function loadCurriculum() {
  try {
    const r = await Promise.race([
      fetch('https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1/curriculum', { headers: { accept: 'application/json' } }),
      new Promise((_, rej) => setTimeout(() => rej(new Error('curriculum timeout')), 2500))
    ]);
    if (!r.ok) return false;
    const j = await r.json();
    const tracks = (j && j.tracks) || [];
    if (!tracks.length) return false;
    tracks.forEach((tr) => {
      const t = trackOf(tr.id);
      const srvLessons = (tr.lessons || []).slice().sort((a, b) => (a.position || 0) - (b.position || 0));
      if (!srvLessons.length) return;
      if (t) {
        const localById = {};
        (t.lessons || []).forEach((l) => { localById[l.id] = l; });
        t.lessons = srvLessons.map((x) => {
          const base = localById[x.id] || {};
          const id = x.id;
          const kind = x.kind || base.kind || 'lesson';
          let goal = base.goal;
          if (!goal) {
            if (/-review$/.test(id)) goal = 'مراجعة شاملة لكل اللي في المسار — أسئلة وتدريبات على الحاجات المهمة.';
            else if (/-cap$/.test(id)) goal = 'مشروع تخرّج المسار: تبني حاجة كاملة بنفسك من غير خطوات مرقّمة.';
            else goal = '';
          }
          return Object.assign({}, base, {
            id: id,
            title: x.title || base.title || id,
            minutes: Number(x.minutes) || base.minutes || 0,
            xp: Number(x.xp) || base.xp || 25,
            kind: kind,
            goal: goal,
            track: tr.id
          });
        });
        SRV_LESSONS[tr.id] = t.lessons.length;
      } else {
        SRV_LESSONS[tr.id] = srvLessons.length;
      }
    });
    window.SRV_LESSONS = SRV_LESSONS;
    window.SRV_CURRICULUM = tracks;
    return true;
  } catch (e) { return false; }
}
async function loadTrackCounts() {
  try {
    const r = await Promise.race([
      fetch('https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1/tracks', { headers: { accept: 'application/json' } }),
      new Promise((_, rej) => setTimeout(() => rej(new Error('tracks timeout')), 2500))
    ]);
    if (!r.ok) return false;
    const j = await r.json();
    const list = Array.isArray(j) ? j : (j.tracks || []);
    let n = 0;
    list.forEach((x) => { if (x && x.id && Number(x.lessons) > 0) { SRV_LESSONS[x.id] = Number(x.lessons); n++; } });
    window.SRV_LESSONS = SRV_LESSONS;
    return n > 0;
  } catch (e) { return false; }
}

const LEVELS = [
  { n: 1, name: 'مبتدئ', xp: 0 }, { n: 2, name: 'متعلّم', xp: 120 }, { n: 3, name: 'مبتدئ+', xp: 300 },
  { n: 4, name: 'متوسط', xp: 600 }, { n: 5, name: 'متقدم', xp: 1000 }, { n: 6, name: 'محترف', xp: 1600 },
  { n: 7, name: 'أسطورة', xp: 2400 }
];
function levelInfo() {
  let cur = LEVELS[0], next = null;
  for (let i = 0; i < LEVELS.length; i++) { if (S.xp >= LEVELS[i].xp) cur = LEVELS[i]; else { next = LEVELS[i]; break; } }
  const span = next ? next.xp - cur.xp : 1;
  const into = next ? S.xp - cur.xp : 1;
  return { ...cur, next, progress: Math.min(100, Math.round((into / span) * 100)) };
}

const MEDALS = [
  { id: 'first', icon: '🚀', name: 'أول خطوة', test: () => totalDone() >= 1 },
  { id: 'five', icon: '⚡', name: '5 دروس', test: () => totalDone() >= 5 },
  { id: 'ten', icon: '🔥', name: '10 دروس', test: () => totalDone() >= 10 },
  { id: 'html', icon: '🧱', name: 'HTML مكتمل', test: () => { const t = trackOf('html'); return t && doneCount(t) === t.lessons.length; } },
  { id: 'css', icon: '🎨', name: 'CSS مكتمل', test: () => { const t = trackOf('css'); return t && doneCount(t) === t.lessons.length; } },
  { id: 'js', icon: '⚙️', name: 'JavaScript مكتمل', test: () => { const t = trackOf('js'); return t && doneCount(t) === t.lessons.length; } },
  { id: 'py', icon: '🐍', name: 'Python مكتمل', test: () => { const t = trackOf('python'); return t && doneCount(t) === t.lessons.length; } },
  { id: 'backend', icon: '🗄️', name: 'باك اند مكتمل', test: () => { const t = trackOf('backend'); return t && doneCount(t) === t.lessons.length; } },
  { id: 'streak3', icon: '📅', name: 'ستريك 3 أيام', test: () => S.streak.best >= 3 },
  { id: 'streak7', icon: '🏅', name: 'ستريك 7 أيام', test: () => S.streak.best >= 7 },
  { id: 'exam', icon: '🎓', name: 'نجحت في الاختبار', test: () => S.exam && S.exam.passed },
  { id: 'half', icon: '💎', name: 'نص المسار', test: () => totalDone() >= Math.ceil(ALL().length / 2) }
];

function toast(msg, kind = '') {
  const w = $('#toastWrap');
  const t = document.createElement('div');
  t.className = 'toast ' + kind;
  t.textContent = msg;
  w.appendChild(t);
  setTimeout(() => { t.style.opacity = '0'; t.style.transform = 'translateY(10px)'; t.style.transition = '.3s'; }, 2600);
  setTimeout(() => t.remove(), 3000);
}
function xpBurst(n, x, y) {
  const b = $('#xpBurst');
  b.textContent = '+' + n + ' XP';
  b.style.left = (x || window.innerWidth / 2) + 'px';
  b.style.top = (y || window.innerHeight / 2) + 'px';
  b.classList.remove('go'); void b.offsetWidth; b.classList.add('go');
}
function addXp(n, x, y) {
  S.xp += n; save(); paintStats();
  xpBurst(n, x, y);
}
function paintStats() {
  const lv = levelInfo();
  $('#xpVal').textContent = S.xp;
  $('#streakVal').textContent = S.streak.count;
  $('#userVal').textContent = S.name || 'ضيف';
  $('#chipXp').title = `المستوى ${lv.n} — ${lv.name} (${lv.progress}% للمستوى التالي)`;
}
function touchDay() {
  const today = new Date().toISOString().slice(0, 10);
  if (S.streak.last === today) return;
  const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
  S.streak.count = S.streak.last === y ? S.streak.count + 1 : 1;
  S.streak.last = today;
  S.streak.best = Math.max(S.streak.best, S.streak.count);
  if (!S.firstDay) S.firstDay = today;
  save();
}

function modal(html) {
  const root = $('#modalRoot');
  $('#modalBody').innerHTML = html;
  root.hidden = false;
  $$('[data-close]', root).forEach((b) => b.onclick = closeModal);
  return $('#modalBody');
}
function closeModal() { $('#modalRoot').hidden = true; }

function askName(cb) {
  const body = modal(`
    <h3>اسمك إيه؟</h3>
    <p>الاسم بيظهر في شهادة الإنجاز آخر المسار. تقدر تغيّره في أي وقت.</p>
    <label class="field"><span>الاسم</span><input id="nameInput" placeholder="مثال: محمود أشرف" value="${esc(S.name)}" maxlength="40"></label>
    <button class="btn btn-primary" id="saveName" style="width:100%;justify-content:center">حفظ</button>`);
  $('#saveName', body).onclick = () => {
    const v = $('#nameInput', body).value.trim();
    if (v) { S.name = v; save(); paintStats(); }
    closeModal(); if (cb) cb();
  };
  $('#nameInput', body).focus();
}

/* ---------- router ---------- */
function route() {
  const h = (location.hash || '#/').slice(2);
  const [page, arg] = h.split('/');
  $$('#mainnav a').forEach((a) => a.classList.toggle('active', a.dataset.nav === (page || 'home')));
  $('#mainnav').classList.remove('open');
  window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  if (!page) return renderHome();
  if (page === 'roadmap') return renderRoadmap();
  if (page === 'playground') return renderPlayground();
  if (page === 'challenges') { location.replace('#/daily'); return; }
  if (page === 'debug') return renderDebug();
  if (page === 'review') return renderReviewPage();
  if (page === 'interview') return renderInterview();
  if (page === 'mentor') return renderMentor();
  if (page === 'leaderboard') return renderLeaderboard();
  if (page === 'forum') return renderForum();
  if (page === 'preview-quiz') {
    if (window.__mcOnboardPaint) { try { window.__mcOnboardPaint(); } catch (e) { } }
    else $('#app').innerHTML = '<section class="sec" style="padding-top:20px"><div class="card"><span class="loader"></span> بجيب اختبار المعاينة…</div></section>';
    return;
  }
  if (page === 'account') { if (!Data.online() && window.__mcAuthMount) { window.__mcAuthMount(); return; } return renderAccount(); }
  if (page === 'verify') return renderVerify(arg);
  if (page === 'track') return renderTrack(arg);
  if (page === 'lesson') {
    if (window.__mcScenesPlayer) {
      const A = $('#app');
      /* reserve the space on #app itself: nothing to move when the player paints over it */
      A.innerHTML = '';
      try { A.style.minHeight = '1470px'; } catch (e) { }
      /* if the player has nothing to draw (a lesson without scenes), fall back to the classic page */
      /* نسقط للنسخة القديمة في حالة واحدة بس: الدرس فعلاً من غير مشاهد.
         لو المشاهد موجودة ولسه بتحمّل أو فشلت، المشغّل بيعرض كارت المحاولة بتاعه. */
      const arm = (delay) => setTimeout(() => {
        if ((location.hash || '').indexOf('#/lesson/' + arg) !== 0) return;
        if (document.getElementById('mcScenes')) return;
        if (window.__mcScenesEmpty === true) {
          try { A.style.minHeight = ''; } catch (e) { }
          A.innerHTML = '';
          renderLesson(arg);
          return;
        }
        if (window.__mcScenesFails) { arm(4000); return; }   /* المشغّل بيحاول تاني — منقفش في طريقه */
        if (window.__mcScenesErr) {
          const msg = window.__mcScenesErr;
          A.innerHTML = '<section class="sec" style="padding-top:20px"><div class="card" style="text-align:center;padding:26px">' +
            '<div style="font-size:30px;line-height:1">📡</div>' +
            '<h3 style="margin:10px 0 6px">' + msg + '</h3>' +
            '<button class="btn btn-primary btn-sm" id="mcLessonRetry">جرّب تاني</button></div></section>';
          const rb = document.getElementById('mcLessonRetry');
          if (rb) rb.onclick = () => { window.__mcScenesErr = ''; window.__mcScenesFails = 0; rb.disabled = true; rb.textContent = 'بحاول…'; route(); };
          return;
        }
        arm(6000);
      }, delay);
      arm(6000);
      return;
    }
    return renderLesson(arg);
  }
  if (page === 'exam') return renderExam();
  if (page === 'certificate' && arg === 'print') return renderCertificate();
  if (page === 'certificate') return renderCertificates();
  if (page === 'thread') return renderThread(arg);
  if (page === 'admin') return renderAdmin();
  if (page === 'gallery') return renderGallery();
  if (page === 'focus') return renderFocus();
  if (page === 'battles') return renderBattles();
  if (page === 'portfolio') return renderPortfolio(arg);
  renderHome();
}

/* ---------- home ---------- */
function nextLesson() {
  const all = CORE();
  return all.find((l) => !S.done[l.id]) || all[all.length - 1];
}
function renderHome() {
  const all = CORE(), done = all.filter((l) => S.done[l.id]).length, lv = levelInfo();
  const nl = nextLesson();
  const started = done > 0;
  const html = `
  <section class="hero">
    <span class="eyebrow">✦ MAHMOUD CODE — أكاديمية برمجة رقمية</span>
    <h1>ابدأ من الصفر.. <span class="grad">واصنع مستقبلك بالكود</span></h1>
    <p class="lead">كل درس قصير بالعربي، وفيه محرر كود جوه الصفحة: تكتب، تشغّل، والمنصة تصحّح لوحدها وتقولك الغلط فين بالظبط. من أول وسم HTML لحد باك اند وقواعد بيانات ومشروع حقيقي.</p>
    <div class="hero-cta">
      <a class="btn btn-primary" href="#/lesson/${nl.id}">${started ? 'كمّل من حيث وقفت' : 'ابدأ أول درس مجانًا'} ←</a>
      <a class="btn btn-ghost" href="#/roadmap">شوف المسار كامل</a>
    </div>
    <div class="hero-meta">
      <div><b>${all.length}</b> درس ومشروع</div>
      <div><b>${roadmapCat().length}</b> مسار</div>
      <div><b>${done}</b> خلصتهم</div>
      <div><b>${lv.name}</b> مستواك الحالي</div>
    </div>
  </section>

  <section class="sec">
    <div class="card glow continue">
      <div>
        <div class="crumb">درسك الجاي</div>
        <h3>${esc(nl.title)}</h3>
        <p>${esc(nl.trackTitle)} · ${nl.minutes} دقايق · ${esc(nl.goal || '')}</p>
      </div>
      <a class="btn btn-primary" href="#/lesson/${nl.id}">ابدأ الدرس</a>
    </div>
  </section>

  <section class="sec">
    <div class="sec-head"><div><h2>مراحل المسار</h2><p>كل مرحلة تبني على اللي قبلها — بالترتيب ده توصل للاحتراف.</p></div>
      <a class="btn btn-ghost btn-sm" href="#/roadmap">المسار الكامل</a></div>
    <div class="grid g3">
      ${CURRICULUM.map((t) => {
        const tot = lessonTotal(t), d = doneCount(t), p = pct(d, tot);
        return `<a class="track" href="#/track/${t.id}">
          <div class="track-top">
            <div class="track-ico" style="background:linear-gradient(135deg,${t.color},var(--violet))">${t.ico}</div>
            <div><h4>${esc(t.title)}</h4><div class="sub">${esc(t.subtitle)}</div></div>
          </div>
          <p class="desc">${esc(t.desc)}</p>
          <div class="bar"><i style="width:${p}%"></i></div>
          <div class="track-foot"><span>${d} / ${tot} درس</span><span>${p}%</span></div>
        </a>`;
      }).join('')}
    </div>
  </section>

  <section class="sec">
    <div class="sec-head"><div><h2>بتتعلم هنا إزاي؟</h2><p>4 خطوات في كل درس — مفيش فيديوهات تتفرج عليها وخلاص.</p></div></div>
    <div class="grid g4">
      <div class="card"><div class="step"><div class="sn">1</div><div><h4>اقرا الدرس</h4><p>شرح قصير بالعربي، والمصطلح الإنجليزي جنبه، وأمثلة كود بتتكتب قدامك.</p></div></div></div>
      <div class="card"><div class="step"><div class="sn">2</div><div><h4>اكتب الكود</h4><p>محرر كود حقيقي جوه الصفحة، بتكتب فيه بنفسك من غير كوبي.</p></div></div></div>
      <div class="card"><div class="step"><div class="sn">3</div><div><h4>شغّل وصحّح</h4><p>زر تشغيل يوريك الناتج أو الخطأ، وزر تحقق بيقولك الشرط الناقص بالظبط.</p></div></div></div>
      <div class="card"><div class="step"><div class="sn">4</div><div><h4>خد نقاطك</h4><p>كل درس ناجح = XP وستريك. المشاريع والاختبار النهائي بيقفلوا المرحلة.</p></div></div></div>
    </div>
  </section>

  <section class="sec">
    <div class="grid g3">
      <div class="stat"><b>${S.xp}</b><span>نقطة XP</span></div>
      <div class="stat"><b>${S.streak.count}</b><span>يوم متواصل</span></div>
      <div class="stat"><b>${pct(done, all.length)}%</b><span>من المسار خلص</span></div>
    </div>
  </section>

  <section class="sec">
    <div class="sec-head"><div><h2>أدوات التدريب</h2><p>مشاهدة مش تعلّم — هنا بتتدرب.</p></div></div>
    <div class="grid g4">
      <a class="track" href="#/playground"><div class="track-top"><div class="track-ico" style="background:linear-gradient(135deg,#FACC15,#6C2BD9)">⌨</div><div><h4>مساحة التجربة</h4><div class="sub">مساحة حرة</div></div></div><p class="desc">اكتب HTML و CSS و JS وشوف الناتج فورًا.</p></a>
      <a class="track" href="#/debug"><div class="track-top"><div class="track-ico" style="background:linear-gradient(135deg,#ff5470,#6C2BD9)">🐞</div><div><h4>مختبر الأخطاء</h4><div class="sub">تصليح أكواد</div></div></div><p class="desc">كود مكسور ومهمتك تصلّحه.</p></a>
      <a class="track" href="#/review"><div class="track-top"><div class="track-ico" style="background:linear-gradient(135deg,#2563EB,#6C2BD9)">👀</div><div><h4>مراجعة الكود</h4><div class="sub">Code Review</div></div></div><p class="desc">اكتشف المشاكل في أكواد حقيقية.</p></a>
      <a class="track" href="#/interview"><div class="track-top"><div class="track-ico" style="background:linear-gradient(135deg,#2ee6a8,#2563EB)">💼</div><div><h4>محاكاة مقابلات</h4><div class="sub">مقابلات عمل</div></div></div><p class="desc">أسئلة مقابلات بإجابات نموذجية.</p></a>
      <a class="track" href="#/gallery"><div class="track-top"><div class="track-ico" style="background:linear-gradient(135deg,#FACC15,#ff3ea5)">🖼</div><div><h4>المعرض</h4><div class="sub">أعمال الطلاب</div></div></div><p class="desc">أعمال الطلاب — كود بيشتغل.</p></a>
      <a class="track" href="#/focus"><div class="track-top"><div class="track-ico" style="background:linear-gradient(135deg,#6C2BD9,#2ee6a8)">⏱</div><div><h4>جلسة تركيز</h4><div class="sub">25 دقيقة تركيز</div></div></div><p class="desc">25 دقيقة تركيز بتتسجل على حسابك.</p></a>
      <a class="track" href="#/battles"><div class="track-top"><div class="track-ico" style="background:linear-gradient(135deg,#ff5470,#6C2BD9)">⚔</div><div><h4>تحديات 1 ضد 1</h4><div class="sub">مبارزات</div></div></div><p class="desc">نفس التحدي، أول واحد ينجح ياخد النقاط.</p></a>
    </div>
  </section>

  <section class="sec">
    <div class="sec-head"><div><h2>أوسمة بتفتحها</h2><p>${MEDALS.filter((m) => m.test()).length} من ${MEDALS.length} وسام مفتوح</p></div>
      <a class="btn btn-ghost btn-sm" href="#/certificate">شهاداتي</a></div>
    <div class="medals">${MEDALS.map((m) => `<div class="medal ${m.test() ? 'on' : ''}"><span class="mi">${m.icon}</span>${m.name}</div>`).join('')}</div>
  </section>`;
  $('#app').innerHTML = html + footer();
}

function footer() {
  var signedIn = false;
  try { signedIn = !!(window.Data && Data.online && Data.online()) || !!localStorage.getItem('mcode.token'); } catch (e) { }
  if (signedIn) {
    return `<div class="footer">صُنعت بـ <b>MAHMOUD CODE</b> — منصة تعليم برمجة عربية.
    <br>اقتراح أو مشكلة؟ قولها لمحمود في الشات.</div>`;
  }
  return `<div class="footer">صُنعت بـ <b>MAHMOUD CODE</b> — منصة تعليم برمجة عربية. تقدّمك محفوظ على جهازك، مفيش تسجيل ولا رسوم.
  <br>اقتراح أو مشكلة؟ قولها لمحمود في الشات.</div>`;
}

/* عنوان فيه لاتيني وعربي: plaintext بيخلي الترتيب المنطقي هو المعروض */
function mixTitle(t) {
  return '<bdi dir="auto" style="unicode-bidi:plaintext">' + esc(t) + '</bdi>';
}
/* ---------- roadmap ---------- */
/* قايمة المسارات = كل المسارات الحقيقية (مش 17 مكتوبة في الكاتالوج).
   المصدر: CURRICULUM بعد استبعاد المخفي، وموسومة ببيانات الكاتالوج لو موجودة. */
function roadmapCat() {
  const meta = {};
  (window.TRACK_CATALOG || []).forEach((c) => { meta[c.id] = c; });
  const all = (window.CURRICULUM || []).filter((t) => t && t.id);
  /* السيرفر هو اللي بيحدد المسارات المنشورة (بقى ٢٢ وفيهم debuglab) — المحلي بيخفي بعضها بالغلط */
  const srvIds = (window.SRV_CURRICULUM || []).filter((t) => t && t.id).map((t) => t.id);
  const baseIds = srvIds.length ? srvIds : all.filter((t) => !t.hidden).map((t) => t.id);
  const order = (window.TRACK_CATALOG || []).map((c) => c.id);
  const ids = order.filter((id) => baseIds.indexOf(id) >= 0)
    .concat(baseIds.filter((id) => order.indexOf(id) < 0));
  return ids.map((id) => {
    const c = meta[id] || {}, t = all.filter((x) => x.id === id)[0] || {};
    return {
      id: id,
      title: c.title || t.title || id,
      ico: c.ico || t.ico || '',
      desc: c.desc || t.desc || '',
      level: c.level || '',
      n: c.n || 0
    };
  });
}

/* مجموع دروس المنصة من السيرفر (بيشمل المسارات اللي المحلي معلّمها مخفي) */
function srvTrack(id) {   /* مسار موجود على السيرفر بس مش في الملفات المحلية (زي webdesign) */
  return (window.SRV_CURRICULUM || []).find((t) => t && t.id === id) || null;
}
function allLessonsTotal() {
  const ids = roadmapCat().map((c) => c.id);
  let n = 0;
  ids.forEach((id) => { n += lessonTotal(trackOf(id) || srvTrack(id) || {}); });
  return n || CORE().length;
}

function renderRoadmap() {
  const cat = roadmapCat();
  const html = `
  <div class="sec-head" style="margin-top:8px">
    <div><h2>المسارات — <span id="mcTrackCount">${cat.length}</span> مسار</h2><p>من الصفر للاحتراف. كل مسار فيه دروس بتفتح بالترتيب، وكل مسار مبني على اللي قبله.</p></div>
    <span class="pill">${CORE().filter((l) => S.done[l.id]).length} / ${allLessonsTotal()} درس مكتمل</span>
  </div>
  <div class="path">
    ${cat.map((c, ci) => {
      const t = trackOf(c.id);
      const d = t ? doneCount(t) : 0, total = t ? lessonTotal(t) : 0;
      const full = t && d === total && total > 0;
      return `<div class="path-item ${full ? 'done' : ''}" style="${t ? 'cursor:pointer' : 'opacity:.6'}" ${t ? `onclick="location.hash='#/track/${c.id}'"` : ''}>
        <div class="path-num">${full ? '✓' : String(c.n || (ci + 1)).padStart(2, '0')}</div>
        <div>
          <h4>${c.ico || ''} ${mixTitle(c.title)} ${t ? '' : '<span class="badge-soon">قيد الإنشاء</span>'}
            ${c.level ? `<span class="pill" style="font-size:10.5px;padding:2px 8px">${c.level}</span>` : ''}</h4>
          <p>${esc(c.desc)}</p>
          ${t ? `<div class="bar" style="margin-top:9px;max-width:320px"><i style="width:${pct(d, total)}%"></i></div>` : '<p style="margin-top:6px;color:var(--dim);font-size:12px">المحتوى بيتنزل مسار ورا مسار — المسار ده لسه مش منشور.</p>'}
        </div>
        <div class="crumb">${t ? `${d}/${total}` : '—'}</div>
      </div>`;
    }).join('')}
  </div>
  <div class="card" style="margin-top:22px">
    <h4 style="margin:0 0 6px">بعد المسار ده هتكون قادر على:</h4>
    <div class="prose" style="margin:0"><ul style="margin-bottom:0">
      <li>تبني صفحة ويب كاملة متجاوبة من الصفر بدون أطر جاهزة.</li>
      <li>تكتب JavaScript وتتعامل مع DOM والأحداث وطلبات الشبكة.</li>
      <li>تكتب Python وتفهم المتغيرات والدوال والملفات والأخطاء.</li>
      <li>تبني API وتصمّم قاعدة بيانات وتوصلها بالواجهة.</li>
      <li>تستخدم Git وترفع مشروعك على GitHub وتنشره لينك شغال.</li>
    </ul></div>
  </div>`;
  $('#app').innerHTML = html + footer();
}

/* ---------- track ---------- */
function renderTrack(id) {
  const t = trackOf(id);
  if (!t) return renderRoadmap();
  const d = doneCount(t);
  $('#app').innerHTML = `
  <div class="sec-head" style="margin-top:8px">
    <div>
      <div class="crumb"><a href="#/roadmap" style="color:var(--cyan)">المسار</a> / ${esc(t.title)}</div>
      <h2>${esc(t.title)} — ${esc(t.subtitle)}</h2>
      <p>${esc(t.desc)}</p>
    </div>
    <div style="text-align:center"><div style="font-size:26px;font-weight:900">${pct(d, lessonTotal(t))}%</div><div class="crumb">${d}/${lessonTotal(t)}</div></div>
  </div>
  <div class="grid g2">
    ${t.lessons.map((l, i) => {
      const done = !!S.done[l.id];
      return `<a class="path-item ${done ? 'done' : ''}" href="#/lesson/${l.id}" style="grid-template-columns:52px 1fr auto">
        <div class="path-num">${done ? '✓' : i + 1}</div>
        <div><h4>${esc(l.title)} ${l.kind === 'project' ? '<span class="badge-soon" style="background:rgba(46,230,168,.12);color:var(--green);border-color:rgba(46,230,168,.4)">مشروع</span>' : ''}</h4>
        <p>${esc(l.goal || '')}</p></div>
        <div class="crumb">${l.minutes}د</div>
      </a>`;
    }).join('')}
  </div>` + footer();
}

/* ---------- syntax highlight for prose code blocks ---------- */
function hl(code) {
  const t = esc(code);
  const re = /(&lt;!--[\s\S]*?--&gt;|\/\/[^\n]*|#[^\n]*)|(&quot;[\s\S]*?&quot;|'[^'\n]*')|\b(const|let|var|function|return|if|else|for|while|class|new|import|from|def|print|async|await|try|catch|True|False|None|null|true|false|SELECT|FROM|WHERE|INSERT|INTO|CREATE|TABLE|export|default)\b|\b(\d+(?:\.\d+)?)\b/g;
  return t.replace(re, (m, c, str, k, n) =>
    c ? '<span class="c">' + c + '</span>' :
    str ? '<span class="s">' + str + '</span>' :
    k ? '<span class="k">' + k + '</span>' : '<span class="n">' + n + '</span>');
}
function blockHTML(b) {
  if (b.h) return `<h3>${b.h}</h3>`;
  if (b.p) return `<p>${b.p}</p>`;
  if (b.code) return `<pre class="code" dir="ltr"><button class="copy-code">نسخ</button>${hl(b.code)}</pre>`;
  if (b.list) return `<ul>${b.list.map((i) => `<li>${i}</li>`).join('')}</ul>`;
  if (b.note) return `<div class="callout"><span class="ci">◆</span><div>${b.note}</div></div>`;
  if (b.tip) return `<div class="callout tip"><span class="ci">✓</span><div>${b.tip}</div></div>`;
  if (b.warn) return `<div class="callout warn"><span class="ci">!</span><div>${b.warn}</div></div>`;
  return '';
}

/* ---------- lesson ---------- */
let CM = null, curLesson = null;
function renderLesson(id) {
  const L = findLesson(id);
  if (!L) { location.hash = '#/'; return; }
  curLesson = L;
  const idx = ALL().findIndex((l) => l.id === id);
  const all = ALL();
  const prev = all[idx - 1], next = all[idx + 1];
  const done = !!S.done[L.id];
  const mode = L.mode || 'js';
  const file = mode === 'html' ? 'index.html' : mode === 'js' ? 'script.js' : mode === 'python' ? 'main.py' : mode === 'sql' ? 'query.sql' : 'terminal';
  $('#app').innerHTML = `
  <div class="lesson-head">
    <span class="pill">${esc(L.trackTitle)}</span>
    <span class="pill">⏱ ${L.minutes} دقايق</span>
    ${done ? '<span class="pill ok">✓ مكتمل</span>' : '<span class="pill">جديد</span>'}
    ${L.kind === 'project' ? '<span class="pill warn">مشروع</span>' : ''}
    <a href="#/track/${L.track}" class="pill" style="margin-inline-start:auto">كل دروس ${esc(L.trackTitle)}</a>
  </div>
  <h1 class="lesson-title">${esc(L.title)}</h1>
  <p class="lesson-goal">${esc(L.goal || '')}</p>
  <div class="workbench">
    <div class="card prose" id="lessonProse">
      ${(L.blocks || []).map(blockHTML).join('')}
      <div class="callout tip" style="margin-top:16px"><span class="ci">▸</span><div><b>المطلوب منك:</b> ${L.task}</div></div>
    </div>
    <div class="editor-panel">
      <div class="editor-top">
        <div class="dots"><i></i><i></i><i></i></div>
        <span class="file-name">${file}</span>
        <div class="editor-tools">
          <button class="icon-btn" id="edReset" title="إرجاع الكود الأصلي">↺</button>
          <button class="icon-btn" id="edBig" title="تكبير المحرر">⤢</button>
        </div>
      </div>
      <textarea id="editor"></textarea>
      <div class="tabs">
        <div class="tab active" data-tab="out">${mode === 'html' ? 'المعاينة' : 'الناتج'}</div>
        <div class="tab" data-tab="checks">التحقق <span id="chkCount"></span></div>
      </div>
      <div class="tab-body active" id="tab-out">
        ${mode === 'html' ? '<iframe class="preview" id="preview" sandbox="allow-same-origin" title="preview"></iframe>' : '<div class="console" id="console"><span class="muted">اضغط «تشغيل» عشان تشوف الناتج هنا.</span></div>'}
      </div>
      <div class="tab-body" id="tab-checks"><div class="checks" id="checks"></div></div>
      <div id="pyProg" style="display:none;margin:10px 0 0">
        <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--muted);margin-bottom:5px"><span>بيجهّز بايثون…</span><span id="pyPct"></span></div>
        <div style="height:7px;background:rgba(255,255,255,.08);border-radius:6px;overflow:hidden"><i style="display:block;height:100%;width:0;background:linear-gradient(90deg,#7c5cff,#22e1ff);transition:width .2s"></i></div>
      </div>
      <div class="editor-actions">
        <button class="btn btn-sm btn-run" id="btnRun">▶ تشغيل</button>
        <button class="btn btn-sm btn-check" id="btnCheck">✓ تحقق</button>
        <button class="btn btn-sm btn-clear" id="btnHint">مساعدة</button>
        <span class="kbd">Ctrl + Enter = تشغيل وتحقّق</span>
      </div>
      <div id="verdict"></div>
    </div>
  </div>
  <div class="lesson-nav">
    ${prev ? `<a class="btn btn-ghost btn-sm" href="#/lesson/${prev.id}">→ السابق: ${esc(prev.title)}</a>` : '<span></span>'}
    ${next ? `<a class="btn btn-ghost btn-sm" id="nextBtn" href="#/lesson/${next.id}">التالي: ${esc(next.title)} ←</a>` : '<span></span>'}
  </div>` + footer();

  // copy buttons
  $$('.copy-code').forEach((b) => b.onclick = () => {
    const code = b.parentElement.innerText.replace('نسخ', '');
    navigator.clipboard.writeText(code).then(() => toast('اتنسخ ✓', 'ok'));
  });

  initEditor(L, mode, file);
  bindLessonButtons(L, mode);
  if (S.done[L.id]) markChecks(L, L.checks ? L.checks.map(() => true) : []);
}

function initEditor(L, mode, file) {
  const saved = S.code[L.id];
  const start = saved != null ? saved : (L.starter || '');
  const ta = $('#editor');
  ta.value = start;
  /* reserve the editor box before CodeMirror lands, so mounting cannot move the page */
  const cmH = Math.max(240, Math.min(430, (start.split('\n').length + 2) * 22));
  try { ta.style.height = cmH + 'px'; ta.style.minHeight = cmH + 'px'; ta.style.width = '100%'; } catch (e) { }
  const cmMode = mode === 'html' ? 'htmlmixed' : mode === 'js' ? 'javascript' : mode === 'python' ? 'python' : mode === 'cpp' ? 'clike' : null;
  if (!window.CodeMirror) {
    /* CM loads on demand: mount into this same textarea when it lands, without re-rendering the page */
    var wantId = L.id;
    window.__mcMountCM = function () {
      if (!window.CodeMirror || CM) return;
      if ((location.hash || '').indexOf('#/lesson/' + wantId) !== 0 && (location.hash || '').indexOf('#/playground') !== 0) return;
      if (!document.getElementById('editor')) return;
      try { initEditor(L, mode, file); } catch (e) { }
    };
    if (window.__mcLoadCM) window.__mcLoadCM();
    return;
  }
  if (window.CodeMirror) {
    CM = CodeMirror.fromTextArea(ta, {
      mode: cmMode, lineNumbers: true, theme: 'default', lineWrapping: true,
      autoCloseBrackets: true, matchBrackets: true, indentUnit: 2, tabSize: 2,
      extraKeys: {
        'Ctrl-Enter': () => { runAndCheck(); },
        'Cmd-Enter': () => { runAndCheck(); },
        Tab: (cm) => cm.replaceSelection('  ', 'end')
      }
    });
    CM.setSize(null, cmH);
    CM.on('change', () => { S.code[L.id] = CM.getValue(); save(); });
  } else {
    ta.style.cssText = 'width:100%;height:300px;background:#0a0a14;color:#e6e2ff;border:0;padding:14px;font-family:var(--mono);direction:ltr';
    ta.addEventListener('input', () => { S.code[L.id] = ta.value; save(); });
  }
  $('#edReset').onclick = () => {
    if (!confirm('ترجّع الكود للنسخة الأصلية؟ اللي كتبته هيتمسح.')) return;
    setCode(L.starter || ''); runPreview();
  };
  $('#edBig').onclick = () => {
    const h = CM ? CM.getWrapperElement().offsetHeight : 300;
    if (CM) CM.setSize(null, h > 400 ? 280 : 560);
  };
  $$('.tab').forEach((t) => t.onclick = () => {
    $$('.tab').forEach((x) => x.classList.toggle('active', x === t));
    $$('.tab-body').forEach((b) => b.classList.toggle('active', b.id === 'tab-' + t.dataset.tab));
  });
  if (mode === 'html') setTimeout(runPreview, 60);
}
function getCode() { return CM ? CM.getValue() : ($('#editor') ? $('#editor').value : ''); }
function setCode(v) { if (CM) CM.setValue(v); else $('#editor').value = v; S.code[curLesson.id] = v; save(); }

/* ---------- runners ---------- */
function runPreview() {
  const f = $('#preview');
  if (!f) return;
  f.srcdoc = `<!DOCTYPE html><html dir="rtl"><head><meta charset="utf-8"><style>body{font-family:system-ui,'Segoe UI',Tahoma,sans-serif;padding:14px;color:#111;background:#fff;line-height:1.6}img{max-width:100%}</style></head><body>${getCode()}</body></html>`;
}
function outLine(text, cls) {
  const c = $('#console');
  if (!c) return;
  const d = document.createElement('div');
  if (cls) d.className = cls;
  d.textContent = text;
  c.appendChild(d);
  c.scrollTop = c.scrollHeight;
}
function clearConsole() { const c = $('#console'); if (c) c.innerHTML = ''; }

function runJSInSandbox(code, exprs, fixture) {
  return new Promise((resolve) => {
    const id = 'sb' + Math.random().toString(36).slice(2);
    const probes = exprs.map((ex, i) =>
      `try{ __vals[${i}]=__ser((${ex})); }catch(e){ __errs[${i}]=String(e&&e.message||e); }`).join('\n');
    const src = `
      const __vals={}, __errs={}, __logs=[];
      const __ser=(v)=>{ if(v===undefined) return '__undefined__'; try{ return JSON.stringify(v); }catch(e){ return String(v); } };
      ['log','info','warn','error'].forEach(k=>{ console[k]=(...a)=>{ __logs.push(a.map(x=>typeof x==='string'?x:__ser(x)).join(' ')); }; });
      let __fatal=null;
      function __run(){
        ${code}
        ${probes}
      }
      try{ __run(); }catch(e){ __fatal=String(e&&e.message||e); }
      parent.postMessage({__sb:'${id}', logs:__logs, vals:__vals, errs:__errs, fatal:__fatal}, '*');
    `;
    const f = document.createElement('iframe');
    f.setAttribute('sandbox', 'allow-scripts');
    f.style.display = 'none';
    f.srcdoc = '<!DOCTYPE html><html dir="rtl"><body>' + (fixture || '') + '<script>' + src.replace(/<\/script>/g, '<\\/script>') + '<\/script></body></html>';
    const done = (data) => { window.removeEventListener('message', onMsg); f.remove(); resolve(data); };
    const onMsg = (e) => { if (e.data && e.data.__sb === id) done(e.data); };
    window.addEventListener('message', onMsg);
    document.body.appendChild(f);
    setTimeout(() => { if (f.isConnected) done({ logs: ['⏱ انتهى الوقت — يمكن الكود فيه لوب لا نهائي؟'], vals: {}, errs: {}, fatal: 'timeout' }); }, 4000);
  });
}

let pyPromise = null;
/* ---------- python runner (web worker + progress + timeout) ---------- */
const PY_BASE = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';
const PY_FILES = ['pyodide.js', 'pyodide-lock.json', 'python_stdlib.zip', 'pyodide.asm.wasm'];
let pyW = null, pySeq = 0, pyPending = {}, pyLoaded = false, pyPre = null, pyProgressCb = null, pyProgressPct = 0;

function pySetProgress(p) {
  pyProgressPct = p;
  if (typeof pyProgressCb === 'function') { try { pyProgressCb(p); } catch (e) {} }
  const el = document.getElementById('pyProg');
  if (el) {
    el.style.display = 'block';
    const bar = el.querySelector('i'), lbl = el.querySelector('span');
    if (bar) bar.style.width = Math.round(p * 100) + '%';
    if (lbl) lbl.textContent = p >= 1 ? 'بايثون جاهز ✓' : 'بيجهّز بايثون… ' + Math.round(p * 100) + '%';
  }
}

function pyWorker() {
  if (pyW) return pyW;
  pyW = new Worker('py-worker.js?v=mc16w2');
  pyW.onmessage = (e) => {
    const d = e.data || {};
    if (d.type === 'ready') pyLoaded = true;
    const w = pyPending[d.id];
    if (w) { delete pyPending[d.id]; w(d); }
  };
  pyW.onerror = () => {
    Object.keys(pyPending).forEach((k) => { try { pyPending[k]({ type: 'error', message: 'worker' }); } catch (e) {} delete pyPending[k]; });
    pyKill();
  };
  return pyW;
}

function pyKill() {
  if (pyW) { try { pyW.terminate(); } catch (e) {} }
  pyW = null; pyLoaded = false;
}

function pyCall(msg, timeoutMs) {
  const w = pyWorker();
  const id = 'p' + (++pySeq);
  return new Promise((resolve) => {
    let done = false;
    pyPending[id] = (d) => { if (done) return; done = true; clearTimeout(t); resolve(d); };
    const t = setTimeout(() => { if (done) return; done = true; delete pyPending[id]; pyKill(); resolve({ type: 'timeout' }); }, timeoutMs);
    w.postMessage(Object.assign({ id: id }, msg));
  });
}

/* preload the 5MB payload once, with real byte progress, warmed into the HTTP cache */
function pyPreload(onProgress) {
  if (onProgress) pyProgressCb = onProgress;
  if (pyPre) return pyPre;
  pyPre = (async () => {
    let sizes = [];
    try {
      sizes = await Promise.all(PY_FILES.map((f) => fetch(PY_BASE + f, { method: 'HEAD' }).then((r) => Number(r.headers.get('content-length')) || 0).catch(() => 0)));
    } catch (e) { sizes = PY_FILES.map(() => 0); }
    const total = sizes.reduce((a, b) => a + b, 0) || 1;
    let done = 0;
    for (let i = 0; i < PY_FILES.length; i++) {
      try {
        const r = await fetch(PY_BASE + PY_FILES[i], { cache: 'force-cache' });
        if (!r.body || !r.body.getReader) { done += sizes[i] || total / PY_FILES.length; pySetProgress(Math.min(0.99, done / total)); continue; }
        const reader = r.body.getReader();
        while (true) {
          const step = await reader.read();
          if (step.done) break;
          done += (step.value && step.value.length) || 0;
          pySetProgress(Math.min(0.99, done / total));
        }
      } catch (e) {
        done += sizes[i] || 0;
      }
    }
    pySetProgress(1);
  })().catch(() => { pyPre = null; });
  return pyPre;
}

async function pyEnsure() {
  if (pyLoaded && pyW) return true;
  await pyPreload();
  let r = await pyCall({ type: 'init' }, 60000);
  if (r && r.type === 'ready') { pyLoaded = true; return true; }
  pyKill(); pyPre = null;
  await pyPreload();
  r = await pyCall({ type: 'init' }, 60000);
  if (r && r.type === 'ready') { pyLoaded = true; return true; }
  pyKill();
  return false;
}

async function runPython(code, exprs = []) {
  const ok = await pyEnsure();
  if (!ok) {
    const e = new Error('مش قادر أشغّل محرك بايثون دلوقتي.');
    e.pyDown = true;
    throw e;
  }
  const r = await pyCall({ type: 'run', code: code, exprs: exprs }, 10000);
  if (r && r.type === 'timeout') {
    const e = new Error('الكود واخد وقت طويل (أكتر من 10 ثواني) — شكلك عملت حلقة لا نهائية.');
    e.pyTimeout = true;
    throw e;
  }
  if (r && r.type === 'error') {
    const e = new Error('محرك بايثون وقع: ' + (r.message || ''));
    e.pyDown = true;
    throw e;
  }
  return { logs: r.logs || [], vals: r.vals || {}, errs: r.errs || {}, fatal: r.fatal || null };
}

/* structural check when the runtime can't start: keeps the lesson unblocked */
function pyStructCheck(code, L) {
  const src = String(code || '');
  const res = [];
  const need = [];
  (L.checks || []).forEach((c) => {
    const m = String(c.expr || '').match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*\(/);
    if (m && need.indexOf(m[1]) < 0) need.push(m[1]);
  });
  if (!src.trim()) return (L.checks || []).map((c) => ({ label: c.label, ok: false, msg: 'الكود فاضي.' }));
  need.forEach((fn) => {
    res.push({ label: 'في دالة ' + fn, ok: new RegExp('def\\s+' + fn + '\\s*\\(').test(src), msg: 'محتاج تعريف def ' + fn + '(…)' });
  });
  res.push({ label: 'في return جوه الدالة', ok: /\breturn\b/.test(src), msg: 'الدالة لازم ترجّع قيمة بـ return' });
  const open = (src.match(/\(/g) || []).length, close = (src.match(/\)/g) || []).length;
  res.push({ label: 'الأقواس متوازنة', ok: open === close, msg: 'في قوس ناقص أو زيادة' });
  return res;
}

/* ---------- mini SQL engine (learning sandbox) ---------- */
const DB = {
  students: [
    { id: 1, name: 'محمود', score: 92, city: 'القاهرة' },
    { id: 2, name: 'سارة', score: 85, city: 'الإسكندرية' },
    { id: 3, name: 'أحمد', score: 70, city: 'أسيوط' },
    { id: 4, name: 'مريم', score: 95, city: 'القاهرة' },
    { id: 5, name: 'يوسف', score: 60, city: 'أسيوط' },
    { id: 6, name: 'نور', score: 78, city: 'الإسكندرية' }
  ]
};
function runSQL(sql) {
  const q = String(sql).replace(/--[^\n]*/g, '').replace(/\s+/g, ' ').trim().replace(/;+$/, '');
  const m = q.match(/^select\s+(.+?)\s+from\s+(\w+)(?:\s+where\s+(.+?))?(?:\s+order\s+by\s+(\w+)(\s+desc|\s+asc)?)?(?:\s+limit\s+(\d+))?$/i);
  if (!m) return { error: 'مش فاهم الاستعلام. الشكل: SELECT الأعمدة FROM الجدول WHERE شرط ORDER BY عمود' };
  const [, colsRaw, table, where, orderCol, orderDir, limit] = m;
  const rows = DB[table.toLowerCase()];
  if (!rows) return { error: 'الجدول «' + table + '» مش موجود. المتاح: students' };
  let out = rows.slice();
  if (where) {
    const conds = where.split(/\s+and\s+/i);
    for (const c of conds) {
      const mm = c.match(/^(\w+)\s*(=|>=|<=|>|<|!=|like)\s*'?([^']*)'?$/i);
      if (!mm) return { error: 'شرط مش مفهوم: ' + c };
      const [, col, op, rawVal] = mm;
      const val = isNaN(Number(rawVal)) ? rawVal : Number(rawVal);
      out = out.filter((r) => {
        const v = r[col];
        if (v === undefined) return false;
        switch (op.toLowerCase()) {
          case '=': return v == val;
          case '!=': return v != val;
          case '>': return v > val;
          case '<': return v < val;
          case '>=': return v >= val;
          case '<=': return v <= val;
          case 'like': return String(v).includes(String(rawVal).replace(/%/g, ''));
          default: return false;
        }
      });
    }
  }
  if (orderCol) {
    out.sort((a, b) => {
      const x = a[orderCol], y = b[orderCol];
      const r = typeof x === 'number' ? x - y : String(x).localeCompare(String(y), 'ar');
      return /desc/i.test(orderDir || '') ? -r : r;
    });
  }
  if (limit) out = out.slice(0, Number(limit));
  const isCount = /^count\s*\(\s*\*\s*\)$/i.test(colsRaw.trim());
  if (isCount) return { cols: ['COUNT(*)'], rows: [[out.length]] };
  let cols = colsRaw.trim() === '*' ? Object.keys(rows[0]) : colsRaw.split(',').map((c) => c.trim());
  const bad = cols.find((c) => !(c in rows[0]));
  if (bad) return { error: 'العمود «' + bad + '» مش موجود. الأعمدة: ' + Object.keys(rows[0]).join(', ') };
  return { cols, rows: out.map((r) => cols.map((c) => r[c])) };
}

/* ---------- shell simulator ---------- */
function shellRun(cmds) {
  const lines = cmds.split('\n').map((s) => s.trim()).filter(Boolean);
  const out = [];
  let inited = false, staged = false, committed = false, branch = 'main';
  for (const c of lines) {
    const cmd = c.replace(/\s+/g, ' ');
    if (/^git init$/i.test(cmd)) { inited = true; out.push('Initialized empty Git repository in /home/you/project/.git/'); continue; }
    if (/^git status$/i.test(cmd)) {
      if (!inited) { out.push('fatal: not a git repository (or any of the parent directories): .git'); continue; }
      out.push(branch === 'main' ? 'On branch main' : `On branch ${branch}`);
      out.push(staged ? 'Changes to be committed:\n  (use "git restore --staged <file>..." to unstage)\n\tnew file:   index.html' : 'nothing to commit, working tree clean');
      continue;
    }
    if (/^git add (\.|-A|index\.html)$/i.test(cmd)) { staged = true; out.push(''); continue; }
    if (/^git commit -m .+$/i.test(cmd)) {
      if (!inited) { out.push('fatal: not a git repository'); continue; }
      if (!staged) { out.push('On branch main\nnothing added to commit but untracked files present'); continue; }
      committed = true; staged = false;
      out.push(`[main ${Math.random().toString(16).slice(2, 9)}] ${cmd.replace(/^git commit -m\s*/i, '').replace(/^["']|["']$/g, '')}`);
      out.push(' 1 file changed, 12 insertions(+)');
      continue;
    }
    if (/^git log( --oneline)?$/i.test(cmd)) {
      out.push(committed ? 'a1b2c3d (HEAD -> main) ' + 'أول كوميت' : 'fatal: your current branch \'main\' does not have any commits yet');
      continue;
    }
    if (/^git checkout -b \w+$/i.test(cmd)) { branch = cmd.split(' ').pop(); out.push(`Switched to a new branch '${branch}'`); continue; }
    if (/^git branch$/i.test(cmd)) { out.push('* ' + branch); continue; }
    if (/^git remote add origin .+$/i.test(cmd)) { out.push(''); continue; }
    if (/^git push/i.test(cmd)) { out.push('Enumerating objects: 5, done.\nTo github.com:you/project.git\n * [new branch]      main -> main'); continue; }
    if (/^ls$/i.test(cmd)) { out.push('index.html  style.css  script.js'); continue; }
    if (/^pwd$/i.test(cmd)) { out.push('/home/you/project'); continue; }
    if (/^clear$/i.test(cmd)) { out.length = 0; continue; }
    out.push(`bash: ${cmd.split(' ')[0]}: command not found`);
  }
  return out;
}

/* ---------- checks ---------- */
function deepEq(a, b) {
  if (a === b) return true;
  try { return JSON.stringify(norm(a)) === JSON.stringify(norm(b)); } catch (e) { return false; }
}
function norm(v) {
  if (Array.isArray(v)) return v.map(norm);
  if (v && typeof v === 'object') { const o = {}; Object.keys(v).sort().forEach((k) => o[k] = norm(v[k])); return o; }
  return v;
}
function htmlCtx(doc, code) {
  const q = (s) => doc.querySelector(s);
  const qa = (s) => Array.from(doc.querySelectorAll(s));
  return {
    doc, code, q, qa,
    txt: (s) => { const e = q(s); return e ? e.textContent.trim().replace(/\s+/g, ' ') : ''; },
    attr: (s, a) => { const e = q(s); return e ? (e.getAttribute(a) || '') : ''; },
    css: (s, p) => { const e = q(s); return e ? getComputedStyle(e)[p] : ''; },
    count: (s) => qa(s).length
  };
}
function renderChecks(L, res) {
  const box = $('#checks');
  box.innerHTML = res.map((r) => `<div class="check ${r.ok ? 'pass' : 'fail'}">
    <span class="mark">${r.ok ? '✓' : '✕'}</span>
    <span><b>${esc(r.label)}</b>${r.msg ? `<span class="msg">${esc(r.msg)}</span>` : ''}</span></div>`).join('');
  const passed = res.filter((r) => r.ok).length;
  $('#chkCount').textContent = `(${passed}/${res.length})`;
}
function markChecks(L, arr) {
  if (!L.checks) return;
  renderChecks(L, L.checks.map((c, i) => ({ label: c.label, ok: !!arr[i] })));
}
function bindLessonButtons(L, mode) {
  $('#btnRun').onclick = () => doRun(L, mode);
  $('#btnCheck').onclick = () => runAndCheck(L, mode);
  if (mode === 'python') {
    const p = document.getElementById('pyProg');
    if (p) p.style.display = 'block';
    pyPreload((pct) => { const el = document.getElementById('pyPct'); if (el) el.textContent = pct >= 1 ? 'جاهز ✓' : Math.round(pct * 100) + '%'; });
  }
  $('#btnHint').onclick = () => showHint(L);
  if (mode === 'html') { const e = $('#editor'); if (e) e.addEventListener('input', () => { }); }
}
async function doRun(L, mode) {
  const code = getCode();
  const btn = $('#btnRun');
  btn.disabled = true;
  try {
    if (mode === 'html') { runPreview(); toast('اتحدّثت المعاينة', 'ok'); }
    else if (mode === 'js') {
      clearConsole();
      const r = await runJSInSandbox(code, [], L.fixture);
      r.logs.forEach((l) => outLine(l));
      if (r.fatal) outLine('✕ ' + r.fatal, 'err');
      if (!r.logs.length && !r.fatal) outLine('(مفيش طباعة — استخدم console.log عشان تشوف ناتج)', 'muted');
    } else if (mode === 'python') {
      clearConsole();
      outLine('⏳ بحمّل Python أول مرة (ثواني)…', 'muted');
      const r = await runPython(code);
      clearConsole();
      r.logs.forEach((l) => outLine(l));
      if (r.fatal) outLine('✕ ' + r.fatal, 'err');
      if (!r.logs.length && !r.fatal) outLine('(مفيش طباعة — استخدم print عشان تشوف ناتج)', 'muted');
    } else if (mode === 'cpp' || mode === 'text') {
      results = (L.checks || []).map((c) => {
        const missing = (c.must || []).filter((pat) => !new RegExp(pat, 'm').test(code));
        const banned = (c.not || []).filter((pat) => new RegExp(pat, 'm').test(code));
        const ok = missing.length === 0 && banned.length === 0;
        return {
          label: c.label, ok,
          msg: ok ? '' : (missing.length ? 'ناقص في كودك: ' + missing.join(' / ') : 'شيل من كودك: ' + banned.join(' / '))
        };
      });
    } else if (mode === 'sql') {
      clearConsole();
      const r = runSQL(code);
      if (r.error) outLine('✕ ' + r.error, 'err');
      else {
        outLine(r.cols.join(' | '), 'ok');
        outLine('-'.repeat(Math.min(50, r.cols.join(' | ').length)), 'muted');
        r.rows.forEach((row) => outLine(row.join(' | ')));
        outLine(`(${r.rows.length} صف)`, 'muted');
      }
    } else if (mode === 'shell') {
      clearConsole();
      shellRun(code).forEach((l) => outLine(l || ' ', l.startsWith('fatal') || l.startsWith('bash') ? 'err' : ''));
    }
  } catch (e) { clearConsole(); outLine('✕ ' + (e.message || e), 'err'); }
  btn.disabled = false;
}
async function runAndCheck(L, mode) {
  const code = getCode();
  if (!code.trim()) return toast('اكتب كود الأول 🙂', 'err');
  const btn = $('#btnCheck');
  btn.disabled = true; btn.innerHTML = '<span class="loader"></span> بتحقق…';
  let results = [];
  try {
    if (mode === 'html') {
      results = await checkHTML(L, code);
    } else if (mode === 'js' || mode === 'python') {
      const exprs = (L.checks || []).filter((c) => c.expr).map((c) => c.expr);
      const r = mode === 'js' ? await runJSInSandbox(code, exprs, L.fixture) : await runPython(code, exprs);
      if (mode === 'js') { clearConsole(); r.logs.forEach((l) => outLine(l)); if (r.fatal) outLine('✕ ' + r.fatal, 'err'); }
      else { clearConsole(); r.logs.forEach((l) => outLine(l)); if (r.fatal) outLine('✕ ' + r.fatal, 'err'); }
      let ei = 0;
      results = (L.checks || []).map((c) => {
        if (c.logs) {
          const ok = (r.logs || []).length > 0;
          return { label: c.label, ok, msg: ok ? '' : 'مفيش أي طباعة — استخدم console.log' };
        }
        if (c.stdout != null) {
          const joined = (r.logs || []).join('\n');
          const ok = c.mode === 'contains' ? joined.includes(c.stdout) : joined.trim() === String(c.stdout).trim();
          return { label: c.label, ok, msg: ok ? '' : (r.fatal ? 'الكود وقع: ' + r.fatal : `المطلوب يطلع: ${c.stdout}`) };
        }
        const i = ei++;
        if (r.fatal) return { label: c.label, ok: false, msg: 'الكود وقع قبل ما نوصل للاختبار: ' + r.fatal };
        if (r.errs[i] != null) return { label: c.label, ok: false, msg: 'مش لاقي القيمة المطلوبة: ' + r.errs[i] };
        const actual = r.vals[i];
        const ok = typeof c.expect === 'string' && c.expect.startsWith('re:')
          ? new RegExp(c.expect.slice(3)).test(String(actual))
          : deepEq(actual === '__undefined__' ? undefined : safeParse(actual), c.expect);
        return { label: c.label, ok, msg: ok ? '' : `النتيجة كانت ${fmtVal(actual)} والمطلوب ${fmtVal(typeof c.expect === 'string' ? JSON.stringify(c.expect) : JSON.stringify(c.expect))}` };
      });
    } else if (mode === 'sql') {
      const r = runSQL(code);
      results = (L.checks || []).map((c) => {
        if (r.error) return { label: c.label, ok: false, msg: r.error };
        const ok = JSON.stringify(r.rows) === JSON.stringify(c.expect);
        return { label: c.label, ok, msg: ok ? '' : `الترتيب مختلف عن المطلوب — راجع ترتيب العناصر (${r.rows.length} صف بدل ${c.expect.length})` };
      });
    } else if (mode === 'shell') {
      const outs = shellRun(code);
      const joined = outs.join('\n');
      results = (L.checks || []).map((c) => {
        const ok = (c.any || []).some((p) => new RegExp(p, 'im').test(code));
        const outOk = c.output ? new RegExp(c.output, 'i').test(joined) : true;
        return { label: c.label, ok: ok && outOk, msg: ok ? (outOk ? '' : 'الأمر صح بس محتاج تشغّله في نفس السطر الصح') : 'الأمر لسه مش مظبوط' };
      });
    }
  } catch (e) {
    results = (L.checks || []).map((c) => ({ label: c.label, ok: false, msg: String(e.message || e) }));
    if (e && (e.pyDown || e.pyTimeout)) {
      results.__pyIssue = e.pyDown ? 'down' : 'timeout';
    }
  }
  btn.disabled = false; btn.textContent = '✓ تحقق';
  renderChecks(L, results);
  if (results.__pyIssue) {
    const box = document.getElementById('checks');
    if (box) {
      const d = document.createElement('div');
      d.style.cssText = 'margin-top:10px;display:flex;gap:8px;flex-wrap:wrap';
      d.innerHTML = '<button class="btn btn-primary btn-sm" id="pyRetry">حاول تاني</button><button class="btn btn-ghost btn-sm" id="pyStruct">تحقق من غير تشغيل</button>';
      box.appendChild(d);
      const rb = document.getElementById('pyRetry'), sb = document.getElementById('pyStruct');
      if (rb) rb.onclick = () => { pyKill(); pyPre = null; pySetProgress(0); runAndCheck(L, mode); };
      if (sb) sb.onclick = () => {
        const res = pyStructCheck(getCode(), L);
        renderChecks(L, res);
        toast('فحص شكلي بس — المحرك مش شغال، فمفيش تنفيذ حقيقي.', 'err');
      };
    }
  }
  const allPass = results.length > 0 && results.every((r) => r.ok);
  const v = $('#verdict');
  if (allPass) {
    v.className = 'verdict win show';
    v.innerHTML = `🎉 تمام! الدرس خلص. ${S.done[L.id] ? '' : 'خدت +' + (L.xp || 25) + ' XP.'} <a href="#" id="goNext" style="color:#fff;text-decoration:underline">الدرس اللي بعده ←</a>`;
    if (!S.done[L.id]) {
      S.done[L.id] = { t: Date.now() };
      if (Data.online()) Data.complete(L.id, results.filter((r) => r.ok).length, results.length).then((r) => {
        if (!r) return;
        /* XP is a server ledger: take the server total when it comes back so the chip never drifts */
        if (r.user && typeof r.user.xp === 'number') { S.xp = r.user.xp; save(); paintStats(); }
        if (r.xp_awarded) toast('+' + r.xp_awarded + ' XP على السيرفر', 'ok');
      }).catch(() => { });
      addXp(L.xp || 25, window.innerWidth / 2, window.innerHeight * 0.4);
      touchDay();
      toast('درس مكتمل ✓', 'ok');
      paintStats();
    }
    /* اللينك بيتظبط في الحالتين: درس جديد أو درس متكرر — قبل كده كان بيموت لو الدرس متسجل خلاص */
    const g = $('#goNext');
    if (g) g.onclick = (e) => { e.preventDefault(); const nx = ALL()[ALL().findIndex((l) => l.id === L.id) + 1]; location.hash = nx ? '#/lesson/' + nx.id : '#/exam'; };
  } else {
    v.className = 'verdict lose show';
    const fail = results.filter((r) => !r.ok).length;
    v.innerHTML = `فيه ${fail} شرط محتاج تعديل. بص على الشرط الأحمر فوق، وعدّل الكود وجرب تاني.`;
    S.tries[L.id] = (S.tries[L.id] || 0) + 1; save();
    if (Data.online()) { const first = results.find((r) => !r.ok); if (first) Data.addMistake(L.id, (first.label + ' — ' + (first.msg || '')).slice(0, 380), getCode().slice(0, 4000)); }
    if (S.tries[L.id] >= 2) $('#btnHint').textContent = 'مساعدة 💡';
  }
}
function safeParse(s) { try { return JSON.parse(s); } catch (e) { return s; } }
function fmtVal(v) { const s = String(v); return s.length > 60 ? s.slice(0, 60) + '…' : s; }

function checkHTML(L, code) {
  return new Promise((resolve) => {
    const f = document.createElement('iframe');
    f.setAttribute('sandbox', 'allow-same-origin');
    f.style.cssText = 'position:fixed;left:-9999px;top:0;width:900px;height:700px;opacity:0';
    f.srcdoc = `<!DOCTYPE html><html dir="rtl"><head><meta charset="utf-8"><style>body{font-family:system-ui,sans-serif;padding:14px}</style></head><body>${code}</body></html>`;
    const finish = () => {
      let res;
      try {
        const ctx = htmlCtx(f.contentDocument, code);
        res = (L.checks || []).map((c) => {
          try { const r = c.fn(ctx); return r === true ? { label: c.label, ok: true } : { label: c.label, ok: false, msg: typeof r === 'string' ? r : 'الشرط مش متحقق' }; }
          catch (e) { return { label: c.label, ok: false, msg: 'حصل خطأ في الصفحة: ' + (e.message || e) }; }
        });
      } catch (e) { res = [{ label: 'الصفحة اشتغلت', ok: false, msg: 'مش قادر أقرا الصفحة: ' + (e.message || e) }]; }
      f.remove(); resolve(res);
    };
    f.onload = () => setTimeout(finish, 80);
    document.body.appendChild(f);
    setTimeout(() => { if (f.isConnected) finish(); }, 2500);
  });
}

function showHint(L) {
  const hints = L.hints || [];
  if (!hints.length) return toast('مفيش مساعدة إضافية — بص على الشرط اللي فشل وجرب تعدّل سطر واحد بس.', '');
  const n = Math.min(hints.length, (S.tries[L.id] || 0) >= 2 ? hints.length : 1);
  const box = $('#tab-checks');
  $$('.tab').forEach((x) => x.classList.toggle('active', x.dataset.tab === 'checks'));
  $$('.tab-body').forEach((b) => b.classList.toggle('active', b.id === 'tab-checks'));
  box.querySelector('.hints')?.remove();
  const d = document.createElement('div');
  d.className = 'hints';
  d.innerHTML = hints.slice(0, n).map((h) => `<div class="hint-item">💡 ${h}</div>`).join('') +
    (n < hints.length ? '<div class="hint-item" style="opacity:.7">فيه مساعدة تانية لو جربت تاني.</div>' : '') +
    (L.solution ? `<button class="btn btn-sm btn-ghost" id="showSol" style="margin-top:6px">شوف الحل الكامل</button>` : '');
  box.appendChild(d);
  const b = $('#showSol');
  if (b) b.onclick = () => { setCode(L.solution); toast('الحل اتحط في المحرر — اقراه وافهمه وبعدين جرّب تكتبه بنفسك', 'ok'); };
}

/* ---------- exam ---------- */
let examState = null;
function renderExam() {
  /* the old bundled exam is gone: exams live on the server now */
  if (!window.EXAM) { location.replace('#/exams'); return; }
  const E = EXAM;
  if (S.exam && S.exam.passed && !examState) {
    $('#app').innerHTML = `
      <div class="sec-head" style="margin-top:8px"><div><h2>الاختبار النهائي</h2><p>خلصته بنجاح ✓</p></div></div>
      <div class="card glow" style="text-align:center;padding:34px">
        <div style="font-size:44px">🎓</div>
        <h3 style="margin:8px 0">نتيجتك: ${S.exam.score}%</h3>
        <p style="color:var(--muted)">نجحت في ${S.exam.date} — شهادتك جاهزة.</p>
        <a class="btn btn-primary" href="#/certificate">شوف شهادتك</a>
        <button class="btn btn-ghost" id="retake" style="margin-inline-start:8px">أعد الاختبار</button>
      </div>` + footer();
    $('#retake').onclick = () => { examState = { answers: {}, submitted: false }; renderExam(); };
    return;
  }
  if (!examState) examState = { answers: {}, submitted: false };
  const st = examState;
  $('#app').innerHTML = `
  <div class="sec-head" style="margin-top:8px"><div><h2>الاختبار النهائي</h2>
    <p>${E.questions.length} سؤال على كل المسار. النجاح من ${E.pass}% — تقدر تعيده كذا مرة.</p></div>
    <span class="pill">${Object.keys(st.answers).length} / ${E.questions.length} مجاوب</span></div>
  <div id="quizWrap">
    ${E.questions.map((q, i) => `
      <div class="quiz-q" data-q="${i}">
        <div class="qhead"><span class="pill">سؤال ${i + 1}</span>${q.tag ? `<span class="pill">${esc(q.tag)}</span>` : ''}</div>
        <div class="qtext">${q.q}</div>
        <div class="opts">${q.opts.map((o, j) => `<div class="opt" data-q="${i}" data-o="${j}"><span class="ol">${'أبجد'[j] || j + 1}</span><span>${o}</span></div>`).join('')}</div>
      </div>`).join('')}
  </div>
  <button class="btn btn-primary" id="submitExam" style="width:100%;justify-content:center;margin-top:10px">سلّم الاختبار</button>
  <div id="examResult"></div>` + footer();

  $$('.opt').forEach((o) => o.onclick = () => {
    if (st.submitted) return;
    const qi = +o.dataset.q, oi = +o.dataset.o;
    st.answers[qi] = oi;
    $$(`.opt[data-q="${qi}"]`).forEach((x) => x.classList.toggle('sel', x === o));
    $('.sec-head .pill').textContent = `${Object.keys(st.answers).length} / ${E.questions.length} مجاوب`;
  });
  if (st.submitted) paintExamResult();
  $('#submitExam').onclick = submitExam;
}
function submitExam() {
  const E = EXAM, st = examState;
  const answered = Object.keys(st.answers).length;
  if (answered < E.questions.length && !confirm(`لسه فاضل ${E.questions.length - answered} سؤال من غير إجابة. تسلّم برضه؟`)) return;
  st.submitted = true;
  let right = 0;
  E.questions.forEach((q, i) => { if (st.answers[i] === q.a) right++; });
  const score = Math.round((right / E.questions.length) * 100);
  st.score = score; st.passed = score >= E.pass;
  const today = new Date().toISOString().slice(0, 10);
  const prev = S.exam && S.exam.score || 0;
  if (score >= prev) S.exam = { score, passed: st.passed, date: today };
  save(); paintStats();
  if (Data.online()) Data.submitExam(score, st.passed).then((r) => {
    if (!r) return;
    if (typeof r.xp_awarded === 'number' && r.xp_awarded > 0) { S.xp += r.xp_awarded; save(); paintStats(); }
    if (r.certificate && r.verified !== false) toast('شهادة الأكاديمية اتصدرت ✓', 'ok');
    else if (r.curriculum && r.curriculum.done != null) toast('خلصت ' + r.curriculum.done + ' من ' + r.curriculum.total + ' درس — الشهادة بتفتح بعد ما تخلص المسار كله', 'info');
    else if (r.verified === false) toast('النتيجة اتسجلت — الشهادة والـXP بعد ما تخلّص دروس المسار', 'info');
  }).catch(() => { });
  paintExamResult();
  $('#examResult').scrollIntoView({ behavior: 'smooth', block: 'center' });
}
function paintExamResult() {
  const E = EXAM, st = examState;
  E.questions.forEach((q, i) => {
    $$(`.opt[data-q="${i}"]`).forEach((o) => {
      const oi = +o.dataset.o;
      o.classList.remove('sel');
      if (oi === q.a) o.classList.add('right');
      else if (st.answers[i] === oi) o.classList.add('wrong');
    });
  });
  $('#examResult').innerHTML = `<div class="card ${st.passed ? 'glow' : ''}" style="margin-top:18px;text-align:center">
    <div style="font-size:40px">${st.passed ? '🎓' : '💪'}</div>
    <h3 style="margin:6px 0">${st.score}% — ${st.passed ? 'نجحت!' : 'مش كفاية لسه'}</h3>
    <p style="color:var(--muted)">${st.passed ? 'شهادتك اتفعلت. ' : `محتاج ${E.pass}% على الأقل. `}راجع الإجابات الصح فوق (بالأخضر) وارجع للدروس اللي غلطت فيها.</p>
    ${st.passed ? '<a class="btn btn-primary" href="#/certificate">شوف شهادتك</a>' : '<button class="btn btn-ghost" onclick="location.reload()">جرّب تاني</button>'}
  </div>`;
}

/* ---------- certificate ---------- */
function renderCertificate() {
  const allArr = CORE(), done = allArr.filter((l) => S.done[l.id]).length, all = allLessonsTotal(), passed = S.exam && S.exam.passed;
  if (!passed) {
    $('#app').innerHTML = `
    <div class="sec-head" style="margin-top:8px"><div><h2>شهادتك</h2><p>بتتفتح لما تنجح في الاختبار النهائي.</p></div></div>
    <div class="card glow" style="text-align:center;padding:40px">
      <div style="font-size:48px">🔒</div>
      <h3 style="margin:10px 0 6px">الشهادة لسه مقفولة</h3>
      <p style="color:var(--muted);max-width:520px;margin:0 auto 18px">خلصت ${done} من ${all} درس. لما تخلص المسار وتنجح في الاختبار النهائي، هنا هتلاقي شهادة باسمك تقدر تحمّلها وتشاركها.</p>
      <div class="bar" style="max-width:320px;margin:0 auto 18px"><i style="width:${pct(done, all)}%"></i></div>
      <a class="btn btn-primary" href="#/exam">ادخل الاختبار</a>
      <a class="btn btn-ghost" href="#/lesson/${nextLesson().id}" style="margin-inline-start:8px">كمّل الدروس</a>
    </div>` + footer();
    return;
  }
  const name = S.name || 'طالب MAHMOUD CODE';
  $('#app').innerHTML = `
  <div class="sec-head" style="margin-top:8px"><div><h2>شهادتك</h2><p>مبارك! دي شهادة إتمام مسار البرمجة.</p></div>
    <div style="display:flex;gap:8px"><button class="btn btn-ghost btn-sm" id="editName">تعديل الاسم</button>
    <button class="btn btn-primary btn-sm" id="printCert">تحميل / طباعة</button></div></div>
  <div class="cert-wrap"><div class="cert" id="cert">
    <div class="seal">MAHMOUD<br>CODE<br>✓</div>
    <div>
      <div class="crumb" style="letter-spacing:3px">MAHMOUD CODE — CERTIFICATE OF COMPLETION</div>
      <h2>شهادة إتمام مسار تعلم البرمجة</h2>
      <div class="cname">${esc(name)}</div>
      <p style="color:var(--muted);margin:0;font-size:14px;line-height:1.9">أكمل مسار «من الصفر للاحتراف»: صفحات الويب وتنسيقها، وجافاسكريبت، وبايثون، والباك اند وقواعد البيانات، وجيت، والمشاريع التطبيقية — ونجح في الاختبار النهائي.</p>
    </div>
    <div class="cmeta">
      <div>التاريخ<b><bdi>${S.exam.date}</bdi></b></div>
      <div>النتيجة<b><bdi>${S.exam.score}%</bdi></b></div>
      <div>الدروس<b><bdi>${done} / ${all}</bdi></b></div>
      <div>الخبرة<b><bdi>${S.xp} XP</bdi></b></div>
      <div>رقم التحقق<b style="font-family:var(--mono);font-size:13px"><bdi>${certCode()}</bdi></b></div>
    </div>
  </div></div>
  <p style="text-align:center;color:var(--dim);font-size:12.5px;margin-top:14px">للتأكيد: الشهادة مرتبطة بتقدمك المحفوظ على هذا الجهاز.</p>` + footer();
  $('#editName').onclick = () => askName(() => renderCertificate());
  $('#printCert').onclick = () => window.print();
}

/* ---------- init ---------- */
async function init() {
  paintStats();
  const curOk = await loadCurriculum();
  if (!curOk) await loadTrackCounts();
  if (Data.online()) { try { await Data.me(); paintStats(); } catch (e) { } }
  try {
    if (localStorage.getItem('mcode.expired')) { localStorage.removeItem('mcode.expired'); toast('جلستك انتهت — سجّل دخول تاني', 'err'); }
  } catch (e) { }
  route();
  window.addEventListener('hashchange', route);
  $('#menuBtn').onclick = () => $('#mainnav').classList.toggle('open');
  $('#chipUser').onclick = () => { location.hash = '#/account'; };
  $('#chipXp').onclick = () => {
    const lv = levelInfo();
    modal(`<h3>مستواك: ${lv.name}</h3>
      <p>عندك <b>${S.xp} XP</b>. ${lv.next ? `فاضل ${lv.next.xp - S.xp} نقطة توصل لمستوى «${lv.next.name}».` : 'وصلت لأعلى مستوى 🏆'}</p>
      <div class="bar" style="margin-bottom:14px"><i style="width:${lv.progress}%"></i></div>
      <p style="font-size:13px">كل درس بياخد XP حسب طوله في المنهج، والمشروع بيدّي أكتر، والاختبار النهائي 150 XP.</p>`);
  };
  $('#chipStreak').onclick = () => modal(`<h3>ستريك ${S.streak.count} يوم 🔥</h3>
    <p>أفضل ستريك ليك: <b>${S.streak.best} يوم</b>. ادخل كل يوم وخلّص درس واحد على الأقل عشان السلسلة متتقطعش.</p>`);
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); if (curLesson && location.hash.startsWith('#/lesson/')) runAndCheck(curLesson, curLesson.mode || 'js'); }
    if (e.key === 'Escape') closeModal();
  });
  touchDay();
  paintStats();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

/* ---------- playground ---------- */
let PG = { html: '<h1>Hello 👋</h1>\n<p>Write any HTML here and see the result.</p>', css: 'body{font-family:sans-serif;padding:16px;background:#0b0b16;color:#fff}\nh1{color:#FACC15}', js: 'console.log("ready!");' };

/* ---- playground: multiple files + autosave + version history ---- */
function pgState() {
  try {
    const v = JSON.parse(localStorage.getItem('mcode.pg.files') || 'null');
    if (v && v.files && v.files.length) { v.versions = v.versions || {}; return v; }
  } catch (e) {}
  let old = null;
  try { old = JSON.parse(localStorage.getItem('mcode.pg') || 'null'); } catch (e) {}
  const base = old || PG;
  return { active: 'f1', seq: 2, files: [{ id: 'f1', name: 'main', html: base.html, css: base.css, js: base.js }], versions: {} };
}
function pgSave(st) { try { localStorage.setItem('mcode.pg.files', JSON.stringify(st)); } catch (e) {} }
const PG_API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
function pgToken() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
async function pgApi(p, o) {
  o = o || {};
  const r = await fetch(PG_API + p, { method: o.method || 'GET', headers: Object.assign({ 'content-type': 'application/json' }, pgToken() ? { authorization: 'Bearer ' + pgToken() } : {}), body: o.body ? JSON.stringify(o.body) : undefined });
  const j = await r.json().catch(function () { return {}; });
  if (!r.ok || j.ok === false) { const e = new Error((j.error && j.error.message) || ('HTTP ' + r.status)); e.code = j.error && j.error.code; throw e; }
  return j;
}
let pgPushTimer = null;
function pgPush(st) {
  if (!pgToken()) return;
  clearTimeout(pgPushTimer);
  pgPushTimer = setTimeout(async function () {
    try {
      await pgApi('/me/playground/files', { method: 'PUT', body: { files: st.files.map(function (f) { return { name: f.name, html: f.html, css: f.css, js: f.js }; }) } });
      const el = document.getElementById('pgSaved');
      if (el) el.textContent = 'محفوظ على حسابك ✓ ' + pgTime(Date.now());
    } catch (e) {
      const el = document.getElementById('pgSaved');
      if (el) el.textContent = 'محفوظ على الجهاز (السيرفر مش متاح)';
    }
  }, 1200);
}
async function pgPull(st) {
  if (!pgToken()) return st;
  try {
    const j = await pgApi('/me/playground/files');
    const files = (j.files || []).map(function (f, i) { return { id: 's' + (i + 1), name: f.name, html: f.html || '', css: f.css || '', js: f.js || '' }; });
    if (!files.length) return st;
    st.files = files;
    st.active = files[0].id;
    st.seq = files.length + 1;
    pgSave(st);
    return st;
  } catch (e) { return st; }
}
function pgFile(st) { return st.files.filter((f) => f.id === st.active)[0] || st.files[0]; }
function pgTime(t) { const d = new Date(t); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }

async function renderPlayground() {
  let st = pgState();
  st = await pgPull(st);
  const f = pgFile(st);
  $('#app').innerHTML = `
  <div class="sec-head" style="margin-top:8px"><div><h2>مساحة التجربة</h2><p>ملفات متعددة، حفظ تلقائي، وتاريخ نسخ — كله على جهازك.</p></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-ghost btn-sm" id="pgSnap">＋ نسخة</button><button class="btn btn-ghost btn-sm" id="pgHistBtn">التاريخ</button><button class="btn btn-primary btn-sm" id="pgRun">▶ تشغيل</button></div></div>
  <div class="card" style="margin-bottom:12px;display:flex;gap:8px;flex-wrap:wrap;align-items:center">
    <span class="crumb">الملف</span>
    <select id="pgFile" style="background:#0a0a14;border:1px solid var(--line);border-radius:10px;padding:8px;color:#eee;min-width:150px">
      ${st.files.map((x) => `<option value="${x.id}" ${x.id === f.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}
    </select>
    <button class="btn btn-ghost btn-sm" id="pgNew">＋ ملف جديد</button>
    <button class="btn btn-ghost btn-sm" id="pgRename">تسمية</button>
    <button class="btn btn-ghost btn-sm" id="pgDel">حذف</button>
    <span id="pgSaved" class="crumb" style="margin-inline-start:auto">اتحفظ ${pgTime(Date.now())}</span>
  </div>
  <div id="pgHist" class="card" style="margin-bottom:12px;display:none"></div>
  <div class="pg">
    <div class="pg-editors">
      <div class="pg-tabs">
        <button class="tab active" data-pg="html">HTML</button>
        <button class="tab" data-pg="css">CSS</button>
        <button class="tab" data-pg="js">JS</button>
      </div>
      <textarea id="pgHtml" class="pg-ta" data-lang="html"></textarea>
      <textarea id="pgCss" class="pg-ta hidden" data-lang="css"></textarea>
      <textarea id="pgJs" class="pg-ta hidden" data-lang="js"></textarea>
    </div>
    <div class="pg-preview">
      <div class="editor-top"><div class="dots"><i></i><i></i><i></i></div><span class="file-name">الناتج</span></div>
      <iframe id="pgFrame" class="pg-frame" sandbox="allow-scripts allow-modals" title="playground"></iframe>
      <div class="console" id="pgConsole" style="height:110px"></div>
    </div>
  </div>` + footer();

  const els = { html: $('#pgHtml'), css: $('#pgCss'), js: $('#pgJs') };
  els.html.value = f.html; els.css.value = f.css; els.js.value = f.js;

  $$('.pg-tabs .tab').forEach((t) => t.onclick = () => {
    $$('.pg-tabs .tab').forEach((x) => x.classList.toggle('active', x === t));
    ['html', 'css', 'js'].forEach((k) => els[k].classList.toggle('hidden', k !== t.dataset.pg));
  });

  let timer = null;
  const mark = (txt) => { const el = $('#pgSaved'); if (el) el.textContent = txt; };
  const commit = () => {
    const cur = pgFile(st);
    cur.html = els.html.value; cur.css = els.css.value; cur.js = els.js.value;
    pgSave(st);
    mark('اتحفظ ' + pgTime(Date.now()));
    pgPush(st);
  };
  ['html', 'css', 'js'].forEach((k) => els[k].addEventListener('input', () => {
    mark('بيتحفظ…');
    clearTimeout(timer);
    timer = setTimeout(commit, 600);
  }));

  const snap = (silent) => {
    commit();
    const cur = pgFile(st);
    const list = st.versions[cur.id] = st.versions[cur.id] || [];
    const last = list[list.length - 1];
    if (last && last.html === cur.html && last.css === cur.css && last.js === cur.js) { if (!silent) toast('مفيش تغيير يستاهل نسخة', 'err'); return; }
    list.push({ t: Date.now(), html: cur.html, css: cur.css, js: cur.js });
    while (list.length > 15) list.shift();
    pgSave(st);
    if (pgToken()) pgApi('/me/playground/files/' + encodeURIComponent(cur.name) + '/snapshots', { method: 'PUT', body: { html: cur.html, css: cur.css, js: cur.js } }).catch(function () {});
    if (!silent) { toast('اتحفظت نسخة ✓', 'ok'); paintHist(); }
  };
  const paintHist = () => {
    const box = $('#pgHist');
    if (!box || box.style.display === 'none') return;
    const list = (st.versions[pgFile(st).id] || []).slice().reverse();
    box.innerHTML = '<div class="crumb">نسخ الملف ده (آخر 15)</div>' + (list.length
      ? list.map((v, i) => `<div style="display:flex;gap:8px;align-items:center;padding:7px 0;border-top:1px solid var(--line);font-size:12.5px"><span style="flex:1">${pgTime(v.t)} · ${v.html.length + v.css.length + v.js.length} حرف</span><button class="btn btn-ghost btn-sm" data-restore="${i}">رجّع النسخة</button></div>`).join('')
      : '<p style="color:var(--muted);font-size:13px;margin:8px 0 0">مفيش نسخ محفوظة لسه — دوس «＋ نسخة» قبل أي تجربة كبيرة.</p>');
    box.querySelectorAll('[data-restore]').forEach((b) => b.onclick = () => {
      const v = list[Number(b.dataset.restore)];
      const cur = pgFile(st);
      cur.html = v.html; cur.css = v.css; cur.js = v.js;
      pgSave(st); renderPlayground(); toast('رجعت نسخة ' + pgTime(v.t), 'ok');
    });
  };

  $('#pgRun').onclick = () => { commit(); snap(true); runPlayground(); };
  $('#pgSnap').onclick = () => snap(false);
  $('#pgHistBtn').onclick = () => {
    const box = $('#pgHist');
    box.style.display = box.style.display === 'none' ? 'block' : 'none';
    paintHist();
  };
  $('#pgFile').onchange = (e) => { commit(); st.active = e.target.value; pgSave(st); renderPlayground(); };
  $('#pgNew').onclick = () => {
    commit();
    const id = 'f' + (st.seq++);
    st.files.push({ id: id, name: 'file ' + (st.files.length + 1), html: '<h1>New file</h1>', css: '', js: '' });
    st.active = id; pgSave(st); renderPlayground();
  };
  $('#pgRename').onclick = () => {
    const cur = pgFile(st);
    const name = prompt('اسم الملف', cur.name);
    if (!name) return;
    cur.name = String(name).slice(0, 24); pgSave(st); renderPlayground();
  };
  $('#pgDel').onclick = () => {
    if (st.files.length < 2) { toast('لازم يفضل ملف واحد على الأقل', 'err'); return; }
    if (!confirm('تحذف «' + pgFile(st).name + '»؟')) return;
    st.files = st.files.filter((x) => x.id !== st.active);
    delete st.versions[st.active];
    st.active = st.files[0].id; pgSave(st); renderPlayground();
  };

  runPlayground();
}
function runPlayground() {
  const html = $('#pgHtml').value, css = $('#pgCss').value, js = $('#pgJs').value;
  const con = $('#pgConsole'); con.innerHTML = '';
  const hook = `<script>
    (function(){ const send=(t)=>{ parent.postMessage({__pg:1, text:t}, '*'); };
      ['log','info','warn','error'].forEach(k=>{ console[k]=(...a)=>{ send(a.map(x=>{try{return typeof x==='object'?JSON.stringify(x):String(x)}catch(e){return String(x)}}).join(' ')); }; });
      window.onerror=(m)=>{ send('✕ '+m); };
    })();
  <\/script>`;
  $('#pgFrame').srcdoc = `<!DOCTYPE html><html dir="rtl"><head><meta charset="utf-8"><style>${css}</style>${hook}</head><body>${html}<script>${js.replace(/<\/script>/g, '<\\/script>')}<\/script></body></html>`;
}
window.addEventListener('message', (e) => {
  if (e.data && e.data.__pg) {
    const c = $('#pgConsole');
    if (!c) return;
    const d = document.createElement('div');
    d.textContent = e.data.text;
    if (String(e.data.text).startsWith('✕')) d.className = 'err';
    c.appendChild(d); c.scrollTop = c.scrollHeight;
  }
});

/* ---------- lists ---------- */
function listTrack(id) {
  const t = trackOf(id);
  if (!t) return '';
  return `<div class="grid g2">${t.lessons.map((l, i) => {
    const done = !!S.done[l.id];
    return `<a class="path-item ${done ? 'done' : ''}" href="#/lesson/${l.id}" style="grid-template-columns:48px 1fr auto">
      <div class="path-num">${done ? '✓' : i + 1}</div>
      <div><h4>${esc(l.title)}</h4><p>${esc(l.goal || '')}</p></div>
      <div class="crumb">${l.xp || 25} XP</div></a>`;
  }).join('')}</div>`;
}
async function renderChallenges() {
  const t = trackOf('challenges');
  const done = t.lessons.filter((l) => S.done[l.id]).length;
  $('#app').innerHTML = `<div class="sec-head" style="margin-top:8px"><div><h2>تحديات 🎯</h2>
    <p>تحديات قصيرة بتست كيسز. كل تحدي بيديك XP وبيحسّن ترتيبك.</p></div>
    <span class="pill">${done} / ${t.lessons.length} خلصت</span></div>
    <div id="liveCh" class="card" style="margin-bottom:16px"><span class="loader"></span></div>` + listTrack('challenges') + footer();
  try {
    const r = await Data.challenges();
    const list = r.challenges || [];
    $('#liveCh').innerHTML = list.length
      ? `<div class="crumb">تحديات الأسبوع (من السيرفر)</div>${list.map((c) => `<div class="path-item" style="grid-template-columns:1fr auto;padding:12px 16px;margin-top:8px">
          <div><h4>${esc(c.title)}</h4><p>${esc((c.description || '').slice(0, 90))} · ${c.points || 0} XP</p></div>
          <a class="btn btn-ghost btn-sm" href="#/playground">حلّها</a></div>`).join('')}`
      : `<div class="crumb">تحديات الأسبوع</div><p style="color:var(--muted);font-size:13px;margin:8px 0 0">مفيش تحدي نشط دلوقتي — التحديات تحت شغالة على جهازك.</p>`;
  } catch (e) { $('#liveCh').innerHTML = `<p style="color:var(--muted);font-size:13px">تحديات السيرفر مش متاحة دلوقتي (${esc(Data.err(e))}).</p>`; }
}
function renderDebug() {
  const t = trackOf('debuglab');
  const done = t.lessons.filter((l) => S.done[l.id]).length;
  $('#app').innerHTML = `<div class="sec-head" style="margin-top:8px"><div><h2>مختبر الأخطاء 🐞</h2>
    <p>كود مكسور ومهمتك تصلّحه. كل تمرين بيعلّمك نوع خطأ حقيقي هتقابله في شغل.</p></div>
    <span class="pill">${done} / ${t.lessons.length} خلصت</span></div>` + listTrack('debuglab') + footer();
}

/* ---------- code review ---------- */
function renderReviewPage() {
  $('#app').innerHTML = `<div class="sec-head" style="margin-top:8px"><div><h2>مراجعة الكود 👀</h2>
    <p>8 أكواد فيها مشاكل حقيقية. اختار المشكلة — ده تمرين على عين المراجع اللي الشركات بتدور عليها.</p></div></div>
    <div id="revWrap">${REVIEW.map((r, i) => `<div class="quiz-q" data-q="${i}">
      <div class="qhead"><span class="pill">${i + 1}</span></div>
      <pre class="code" dir="ltr" style="margin-bottom:12px">${hl(r.code)}</pre>
      <div class="qtext">${r.q}</div>
      <div class="opts">${r.opts.map((o, j) => `<div class="opt" data-q="${i}" data-o="${j}"><span class="ol">${'أبجد'[j] || j + 1}</span><span>${o}</span></div>`).join('')}</div>
      <div class="why" id="why${i}" style="display:none;margin-top:10px;color:var(--green);font-size:13px"></div>
    </div>`).join('')}</div>` + footer();
  $$('.opt').forEach((o) => o.onclick = () => {
    const qi = +o.dataset.q, oi = +o.dataset.o;
    $$(`.opt[data-q="${qi}"]`).forEach((x) => { x.classList.remove('right', 'wrong'); });
    o.classList.add(oi === REVIEW[qi].a ? 'right' : 'wrong');
    if (oi !== REVIEW[qi].a) $(`.opt[data-q="${qi}"][data-o="${REVIEW[qi].a}"]`).classList.add('right');
    const w = $('#why' + qi);
    w.style.display = 'block';
    w.textContent = REVIEW[qi].why;
  });
}

/* ---------- interview ---------- */
function renderInterview() {
  const saved = S.interview || {};
  const known = Object.values(saved).filter((v) => v === 'know').length;
  $('#app').innerHTML = `<div class="sec-head" style="margin-top:8px"><div><h2>محاكاة المقابلات 💼</h2>
    <p>${INTERVIEW.length} سؤال مقابلة حقيقية مع الإجابة النموذجية. قيّم نفسك بصراحة — التقييم بيتحفظ وبيوريك جاهزيتك.</p></div>
    <span class="pill">${known} / ${INTERVIEW.length} متمكن</span></div>
    ${INTERVIEW.map((q, i) => `<div class="card" style="margin-bottom:12px">
      <div class="qhead"><span class="pill">${esc(q.tag)}</span><span class="crumb">سؤال ${i + 1}</span></div>
      <h4 style="margin:6px 0 10px;font-size:16px">${q.q}</h4>
      <button class="btn btn-ghost btn-sm" data-ans="${i}">شوف الإجابة النموذجية</button>
      <div class="ans hidden" id="ans${i}" style="margin-top:10px;padding:12px 14px;border-radius:12px;background:rgba(46,230,168,.07);border:1px solid rgba(46,230,168,.25);font-size:14px;color:#c9ffe9">${q.a}</div>
      <div style="display:flex;gap:8px;margin-top:10px">
        <button class="btn btn-sm ${saved[i] === 'know' ? 'btn-primary' : 'btn-ghost'}" data-rate="know" data-i="${i}">أعرفها</button>
        <button class="btn btn-sm ${saved[i] === 'meh' ? 'btn-primary' : 'btn-ghost'}" data-rate="meh" data-i="${i}">مش متأكد</button>
        <button class="btn btn-sm ${saved[i] === 'no' ? 'btn-primary' : 'btn-ghost'}" data-rate="no" data-i="${i}">مش عارف</button>
      </div></div>`).join('')}` + footer();
  $$('[data-ans]').forEach((b) => b.onclick = () => $('#ans' + b.dataset.ans).classList.toggle('hidden'));
  $$('[data-rate]').forEach((b) => b.onclick = () => {
    S.interview = S.interview || {};
    S.interview[b.dataset.i] = b.dataset.rate;
    save(); renderInterview();
    if (Object.values(S.interview).filter((v) => v === 'know').length === INTERVIEW.length) {
      if (!S.done['interview-all']) { S.done['interview-all'] = { t: Date.now() }; addXp(80); toast('كل أسئلة المقابلة متمكن منها 💼 +80 XP', 'ok'); }
    }
  });
}

/* ---------- mentor ---------- */
function renderMentor() {
  const all = CORE(), done = all.filter((l) => S.done[l.id]).length, lv = levelInfo();
  const weak = all.filter((l) => S.tries[l.id] && !S.done[l.id]).sort((a, b) => S.tries[b.id] - S.tries[a.id]).slice(0, 4);
  const next = nextLesson();
  const ch = trackOf('challenges').lessons.filter((l) => !S.done[l.id]).slice(0, 2);
  const pctDone = pct(done, all.length);
  $('#app').innerHTML = `
  <div class="sec-head" style="margin-top:8px"><div><h2>المدرّس الذكي 🧠</h2>
    <p>${Data.online() ? "بيقرا سجلك على السيرفر — مستواك، دروسك، وأخطاءك المتكررة — ويبني عليه خطة." : "بيقرا سجل تعلمك على الجهاز ده، ويبني عليه خطة."}</p></div>
    <span class="pill">${lv.name} · ${S.xp} XP</span></div>
  <div class="grid g2">
    <div class="card glow">
      <div class="crumb">قراءة سجلك</div>
      <h3 style="margin:6px 0 10px">${S.name ? 'أهلاً ' + esc(S.name) : 'أهلاً بيك'} 👋</h3>
      <p style="color:var(--muted);font-size:14px">خلصت <b>${done}</b> من <b>${all.length}</b> درس (${pctDone}%)، وستريكك <b>${S.streak.count}</b> يوم. ${weak.length ? `فيه ${weak.length} درس جرّبتها ولسه مش مكتملة.` : 'مفيش دروس واقفة — تمام.'}</p>
      <div class="bar" style="margin:12px 0"><i style="width:${pctDone}%"></i></div>
      <a class="btn btn-primary btn-sm" href="#/lesson/${next.id}">خطوتك الجاية: ${esc(next.title)}</a>
    </div>
    <div class="card">
      <div class="crumb">خطتك النهاردة</div>
      <div class="step" style="margin-top:10px"><div class="sn">1</div><div><h4>${esc(next.title)}</h4><p>الدرس الجاي في ${esc(next.trackTitle)} — ${next.minutes} دقايق.</p></div></div>
      ${ch.map((c, i) => `<div class="step" style="margin-top:12px"><div class="sn">${i + 2}</div><div><h4>تحدي: ${esc(c.title)}</h4><p>${esc(c.goal)}</p></div></div>`).join('')}
    </div>
  </div>
  ${weak.length ? `<div class="sec" ><div class="sec-head"><div><h2>نقاط محتاجة شغل</h2><p>دروس جربتها ولسه مش مكتملة — دي أولويتك.</p></div></div>
    <div class="grid g2">${weak.map((l) => `<a class="path-item" href="#/lesson/${l.id}" style="grid-template-columns:48px 1fr auto">
      <div class="path-num" style="background:rgba(255,84,112,.14);color:var(--red);border-color:rgba(255,84,112,.4)">!</div>
      <div><h4>${esc(l.title)}</h4><p>جربته ${S.tries[l.id]} مرة</p></div><div class="crumb">${esc(l.trackTitle)}</div></a>`).join('')}</div></div>` : ''}
  <div class="sec"><div class="sec-head"><div><h2>اسأل عن أي مفهوم</h2><p>${Data.online() ? 'المدرّس بيجاوب من سجلك على السيرفر — مستوى، دروسك الأخيرة، والدروس اللي بتتكرر فيها الأخطاء.' : 'بيدور في محتوى المنصة ويرجعلك الدرس والشرح. سجّل حساب عشان المدرّس الذكي يجاوبك بحوار حر.'}</p></div>
    ${Data.online() ? '<span class="pill" id="mentorQuota">— رسالة النهاردة</span>' : '<a class="btn btn-ghost btn-sm" href="#/account">سجّل حساب</a>'}</div>
    <div class="card"><div style="display:flex;gap:8px"><input id="mentorQ" placeholder="مثال: إيه الفرق بين let و const؟" style="flex:1;padding:12px 14px;border-radius:12px;border:1px solid var(--line-2);background:rgba(255,255,255,.05);color:#fff;font-family:inherit">
      <button class="btn btn-primary" id="mentorAsk">اسأل</button></div>
      <div id="mentorOut" style="margin-top:14px"></div></div></div>` + footer();
  $('#mentorAsk').onclick = askMentor;
  $('#mentorQ').onkeydown = (e) => { if (e.key === 'Enter') askMentor(); };
  if (Data.online() && Data.mentorUsage) Data.mentorUsage().then((u) => { const qp = $('#mentorQuota'); if (qp && u && u.remaining_today != null) qp.textContent = u.remaining_today + ' رسالة متبقية النهاردة'; }).catch(() => {});
}
async function askMentor() {
  const q = ($('#mentorQ').value || '').trim();
  if (!q) return;
  const out = $('#mentorOut');
  const btn = $('#mentorAsk');
  if (Data.online()) {
    if (q.length < 2) { out.innerHTML = '<div class="callout warn">اكتب سؤالك كامل.</div>'; return; }
    btn.disabled = true; btn.textContent = 'بيفكر…';
    out.innerHTML = '<div class="card"><span class="loader"></span> بجهز الرد…</div>';
    try {
      const r = await Data.mentor(q.slice(0, 1200), { lesson_id: nextLesson().id });
      const local = r.engine === 'local' || r.remaining_today === 0;
      out.innerHTML = `<div class="card"><div class="crumb">المدرّس الذكي${r.engine ? ' · ' + esc(r.engine) : ''}</div>
        <p style="white-space:pre-wrap;margin:10px 0 0;font-size:14.5px;line-height:1.9">${esc(r.reply || '')}</p></div>` +
        (local ? '<div class="callout warn" style="margin-top:10px">كوتة الذكاء الاصطناعي خلصت النهاردة، فالرد ده جاي من المحرك المحلي المبني على سجلك. هترجع تتجدد بكرة.</div>' : '');
      const qp = $('#mentorQuota'); if (qp && r.remaining_today != null) qp.textContent = r.remaining_today + ' رسالة متبقية النهاردة';
    } catch (e) {
      const msg = String(e.message || '');
      out.innerHTML = `<div class="callout warn">${esc(/rate|limit|429/i.test(msg) ? 'وصلت لحد الرسايل المسموح (12 في الساعة / 30 في اليوم). جرّب بعد شوية.' : 'مش قادر أوصل للمدرّس دلوقتي: ' + msg)}</div>`;
    }
    btn.disabled = false; btn.textContent = 'اسأل';
    return;
  }
  const words = q.replace(/[؟?.,،]/g, ' ').split(/\s+/).filter((w) => w.length > 2);
  const scored = ALL().map((l) => {
    const text = [l.title, l.goal, (l.blocks || []).map((b) => (b.p || b.h || b.note || b.tip || b.warn || b.code || '')).join(' '), l.task].join(' ');
    const score = words.reduce((s, w) => s + (text.includes(w) ? 1 : 0), 0);
    return { l, score };
  }).filter((x) => x.score > 0).sort((a, b) => b.score - a.score).slice(0, 3);
  if (!scored.length) { out.innerHTML = `<div class="callout warn">ملقتش حاجة مطابقة في المنصة. جرّب كلمة أبسط (مثال: «حلقة»، «دالة»، «flex»).</div>`; return; }
  out.innerHTML = scored.map(({ l }) => `<div class="card" style="margin-bottom:10px">
    <div class="crumb">${esc(l.trackTitle)} · ${l.minutes} دقايق</div>
    <h4 style="margin:6px 0">${esc(l.title)}</h4>
    <p style="color:var(--muted);font-size:13.5px;margin:0 0 10px">${esc(l.goal || '')}</p>
    <a class="btn btn-ghost btn-sm" href="#/lesson/${l.id}">افتح الدرس</a></div>`).join('');
}

/* ---------- verify ---------- */
async function renderVerify(code) {
  if (Data.online() && code) {
    $('#app').innerHTML = '<div class="card" style="text-align:center;padding:30px"><span class="loader"></span></div>';
    try {
      const r = await Data.verify(code);
      $('#app').innerHTML = `<div class="sec-head" style="margin-top:8px"><div><h2>تحقق من شهادة</h2></div></div>
      <div class="card ${r.valid ? 'glow' : ''}" style="text-align:center;padding:34px">
        <div style="font-size:44px">${r.valid ? '✅' : '❌'}</div>
        <h3 style="margin:8px 0">${r.valid ? 'شهادة صحيحة' : 'الشهادة غير صالحة'}</h3>
        ${r.valid ? `<p style="color:var(--muted)">${esc(r.certificate.student_name)} — ${esc(r.certificate.title)}<br>${new Date(r.certificate.issued_at).toLocaleDateString('ar-EG')} · ${esc(r.certificate.id)}</p>` : `<p style="color:var(--muted)">السبب: ${esc(r.reason || '')}</p>`}
      </div>` + footer();
    } catch (e) {
      $('#app').innerHTML = `<div class="card" style="text-align:center;padding:30px"><h3>مش قادر أتحقق</h3><p style="color:var(--muted)">${esc(Data.err(e))}</p></div>`;
    }
    return;
  }
  const mine = S.exam && S.exam.passed ? certCode() : null;
  const ok = code && mine && code.toUpperCase() === mine;
  $('#app').innerHTML = `<div class="sec-head" style="margin-top:8px"><div><h2>تحقق من شهادة</h2><p>كل شهادة ليها رقم تحقق.</p></div></div>
  <div class="card" style="text-align:center;padding:34px">
    ${!code ? '<p style="color:var(--muted)">اكتب رقم التحقق في آخر اللينك: <code>#/verify/الرقم</code></p>' :
      ok ? `<div style="font-size:44px">✅</div><h3>شهادة صحيحة</h3><p style="color:var(--muted)">الرقم ${esc(code)} مسجل على هذا الجهاز.</p>` :
        `<div style="font-size:44px">❌</div><h3>مفيش شهادة بالرقم ده</h3><p style="color:var(--muted)">التحقق الشامل بين الأجهزة هيتفعل مع الباك اند.</p>`}
  </div>` + footer();
}
function certCode() {
  const base = (S.name || 'student') + '|' + (S.exam ? S.exam.date : '') + '|' + S.xp;
  let h = 0;
  for (let i = 0; i < base.length; i++) h = (h * 31 + base.charCodeAt(i)) >>> 0;
  return 'MC-' + h.toString(36).toUpperCase().padStart(6, '0');
}

/* ---------- account ---------- */
function renderAccount() {
  const u = Data.user();
  const online = Data.online();
  const st = (u && u.stats) || {};
  $('#app').innerHTML = `
  <div class="sec-head" style="margin-top:8px"><div><h2>حسابي</h2>
    <p>${online ? 'حسابك متصل — تقدّمك وXP بيتحفظوا على السيرفر.' : 'بتلعب كضيف: تقدّمك على الجهاز ده بس. اعمل حساب عشان يفضل معاك على أي جهاز ويظهر في الليدربورد.'}</p></div>
    <span class="pill ${online ? 'ok' : ''}">${online ? 'متصل' : 'ضيف'}</span></div>
  ${online ? `
  <div class="grid g2">
    <div class="card glow">
      <div class="crumb">${esc(u.role === 'admin' ? 'أدمن' : u.role === 'teacher' ? 'مدرّس' : 'طالب')}</div>
      <h3 style="margin:8px 0">${esc(u.name)}</h3>
      <p style="color:var(--muted);font-size:13px;margin:0 0 12px">${esc(u.email || '')}</p>
      <div class="grid g3" style="gap:8px">
        <div class="stat" style="padding:10px"><b>${u.xp || 0}</b><span>XP</span></div>
        <div class="stat" style="padding:10px"><b>${st.lessons_completed || 0}</b><span>درس</span></div>
        <div class="stat" style="padding:10px"><b>${(u.streak && u.streak.count) || 0}</b><span>ستريك</span></div>
      </div>
      <p style="color:var(--muted);font-size:13px;margin:12px 0 0">المستوى: <b>${esc(u.level_name || '')}</b>${st.rank ? ' · ترتيبك: ' + st.rank : ''}</p>
      <div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap">
        <button class="btn btn-ghost btn-sm" id="editName">تعديل الاسم</button>
        <button class="btn btn-ghost btn-sm" id="recBtn">كود استرجاع جديد</button>
        <button class="btn btn-ghost btn-sm" id="sessBtn">أجهزتي</button>
        <button class="btn btn-ghost btn-sm" id="logoutBtn">خروج</button>
      </div>
      <div id="accMsg" style="margin-top:10px;font-size:13px"></div>
    </div>
    <div class="card">
      <div class="crumb">أدواتك</div>
      <div class="grid" style="gap:8px;margin-top:10px">
        <a class="btn btn-ghost btn-sm" href="#/leaderboard">الليدربورد</a>
        <a class="btn btn-ghost btn-sm" href="#/forum">المنتدى</a>
        <a class="btn btn-ghost btn-sm" href="#/certificate">شهاداتي</a>
        ${u.role === 'admin' ? '<a class="btn btn-primary btn-sm" href="#/admin">لوحة الإدارة</a>' : ''}
      </div>
    </div>
  </div>
  <div class="card" id="accInvite" style="margin-top:14px">
    <div style="display:flex;gap:10px;justify-content:space-between;align-items:flex-start;flex-wrap:wrap">
      <div><h3 style="margin:0;font-size:17px">دعوة الأصدقاء واحصل على خصمك</h3>
      <p style="color:var(--muted);font-size:13px;margin:5px 0 0">كل صاحب يسجّل بلينكك ويتحقق = خصم على اشتراكك.</p></div>
      <a class="btn btn-ghost btn-sm" href="#/courses/referrals">التفاصيل</a>
    </div>
    <div id="accInvBox" style="margin-top:12px"><span class="crumb">بجيب بيانات الدعوة…</span></div>
  </div>` : `
  <div style="max-width:460px;margin:28px auto">
    <div class="card">
      <h2 style="margin:0 0 4px;font-size:22px;text-align:center">أهلاً بيك في MAHMOUD CODE</h2>
      <p style="color:var(--muted);font-size:13px;margin:0 0 18px;text-align:center">سجّل دخولك عشان تتقدّم من أي جهاز وتفتح دروسك.</p>
      <div style="display:flex;gap:8px;margin-bottom:16px">
        <button class="btn btn-primary btn-sm" id="tabLogin" style="flex:1;justify-content:center">تسجيل الدخول</button>
        <button class="btn btn-ghost btn-sm" id="tabSignup" style="flex:1;justify-content:center">إنشاء حساب</button>
      </div>
      <div id="paneLogin">
        <label class="field"><span>البريد الإلكتروني</span><input id="logEmail" type="email" placeholder="you@example.com"></label>
        <label class="field"><span>كلمة السر</span><input id="logPass" type="password"></label>
        <button class="btn btn-primary" id="doLogin" style="width:100%;justify-content:center">تسجيل الدخول</button>
        <p style="text-align:center;margin:14px 0 0;position:relative;z-index:5"><a href="#/account" id="toReset" style="color:var(--cyan);font-size:13.5px;display:inline-block;padding:8px 10px">نسيت كلمة السر؟</a></p>
        <div id="accMsg" style="margin-top:10px;font-size:13px"></div>
      </div>
      <div id="paneSignup" hidden>
        <label class="field"><span>الاسم</span><input id="accName" value="${esc(S.name)}" maxlength="40"></label>
        <label class="field"><span>البريد الإلكتروني</span><input id="accEmail" type="email" placeholder="you@example.com"></label>
        <label class="field"><span>كلمة السر (8 حروف على الأقل)</span><input id="accPass" type="password"></label>
        <button class="btn btn-primary" id="doSignup" style="width:100%;justify-content:center">إنشاء حساب</button>
        <p style="color:var(--muted);font-size:12.5px;margin:12px 0 0;text-align:center">مفيش بريد؟ الحساب بيشتغل عادي، وهتاخد كود استرجاع تحفظه.</p>
      </div>
      <div id="paneReset" hidden>
        <p style="color:var(--muted);font-size:13px;margin:0 0 12px">اكتب بريدك وكود الاسترجاع اللي أخدته وقت التسجيل (RC-XXXX-XXXX-XXXX).</p>
        <label class="field"><span>البريد</span><input id="rsEmail" type="email"></label>
        <label class="field"><span>كود الاسترجاع</span><input id="rsCode" placeholder="RC-XXXX-XXXX-XXXX"></label>
        <label class="field"><span>كلمة السر الجديدة</span><input id="rsPass" type="password"></label>
        <button class="btn btn-primary" id="doReset" style="width:100%;justify-content:center">تغيير كلمة السر</button>
        <p style="text-align:center;margin:12px 0 0"><a href="#/account" id="toLogin" style="color:var(--cyan);font-size:13px">رجوع لتسجيل الدخول</a></p>
        <div id="rsMsg" style="margin-top:10px;font-size:13px"></div>
      </div>
    </div>
  </div>`}` + footer();

  const msg = (sel, t, bad) => { const m = $(sel); if (m) { m.textContent = t; m.style.color = bad ? 'var(--red)' : 'var(--green)'; } };
  const busy = (b, on, label) => { b.disabled = on; b.textContent = on ? '…' : label; };
  const panes = { login: $('#paneLogin'), signup: $('#paneSignup'), reset: $('#paneReset') };
  const tabTo = (k) => {
    Object.keys(panes).forEach((n) => { if (panes[n]) panes[n].hidden = n !== k; });
    const tl = $('#tabLogin'), ts = $('#tabSignup');
    if (tl) tl.className = 'btn btn-sm ' + (k === 'login' ? 'btn-primary' : 'btn-ghost');
    if (ts) ts.className = 'btn btn-sm ' + (k === 'signup' ? 'btn-primary' : 'btn-ghost');
    if (tl) tl.style.cssText = 'flex:1;justify-content:center';
    if (ts) ts.style.cssText = 'flex:1;justify-content:center';
  };
  if ($('#tabLogin')) $('#tabLogin').onclick = () => tabTo('login');
  if ($('#tabSignup')) $('#tabSignup').onclick = () => tabTo('signup');
  if ($('#toReset')) $('#toReset').onclick = (e) => { e.preventDefault(); tabTo('reset'); };
  if ($('#toLogin')) $('#toLogin').onclick = (e) => { e.preventDefault(); tabTo('login'); };
  if ($('#doSignup')) $('#doSignup').onclick = async (e) => {
    const b = e.target; busy(b, true, 'إنشاء حساب');
    try {
      const r = await Data.register($('#accName').value.trim(), $('#accEmail').value.trim(), $('#accPass').value);
      toast('اتعمل الحساب ✓', 'ok');
      if (r.recovery_code) modal(`<h3>احفظ كود الاسترجاع</h3><p>ده الكود الوحيد اللي بترجّع بيه حسابك لو نسيت كلمة السر. مش هيظهر تاني.</p>
        <div class="card" style="text-align:center;font-family:var(--mono);font-size:20px;letter-spacing:1px">${esc(r.recovery_code)}</div>`);
      renderAccount();
    } catch (err) { msg('#accMsg', err.message, true); busy(b, false, 'إنشاء حساب'); }
  };
  if ($('#doLogin')) $('#doLogin').onclick = async (e) => {
    const b = e.target; busy(b, true, 'دخول');
    try { await Data.login($('#logEmail').value.trim(), $('#logPass').value); toast('دخلت ✓', 'ok'); renderAccount(); }
    catch (err) { msg('#accMsg', err.message, true); busy(b, false, 'دخول'); }
  };
  if ($('#doReset')) $('#doReset').onclick = async (e) => {
    const b = e.target; busy(b, true, 'تغيير كلمة السر');
    try {
      const r = await Data.resetStart($('#rsEmail').value.trim(), $('#rsCode').value.trim());
      await Data.resetFinish(r.reset_token, $('#rsPass').value);
      msg('#rsMsg', 'كلمة السر اتغيرت. سجّل دخول بكلمة السر الجديدة.', false);
    } catch (err) { msg('#rsMsg', err.message, true); }
    busy(b, false, 'تغيير كلمة السر');
  };
  if ($('#editName')) $('#editName').onclick = () => askName(() => { if (Data.online()) Data.me().catch(() => { }); renderAccount(); });
  if ($('#recBtn')) $('#recBtn').onclick = async () => {
    try { const r = await Data.newRecovery(); modal(`<h3>كود الاسترجاع الجديد</h3><p>الكود القديم اتبطل. احفظ ده:</p><div class="card" style="text-align:center;font-family:var(--mono);font-size:20px">${esc(r.recovery_code)}</div>`); }
    catch (e) { toast(Data.err(e), 'err'); }
  };
  if ($('#sessBtn')) $('#sessBtn').onclick = async () => {
    try {
      const list = await Data.authSessions();
      modal(`<h3>أجهزتك</h3>${list.map((x) => `<div class="path-item" style="grid-template-columns:1fr auto;padding:10px 12px;margin-bottom:8px">
        <div><b>${esc((x.user_agent || 'جهاز').slice(0, 40))}</b><div class="crumb">${new Date(x.created_at).toLocaleString('ar-EG')}${x.current ? ' · الجلسة الحالية' : ''}</div></div>
        ${x.current ? '' : `<button class="btn btn-ghost btn-sm" data-kill="${esc(x.id)}">خروج</button>`}</div>`).join('')}`);
      $$('[data-kill]').forEach((b) => b.onclick = async () => { try { await Data.killSession(b.dataset.kill); toast('اتقفلت', 'ok'); closeModal(); } catch (e) { toast(Data.err(e), 'err'); } });
    } catch (e) { toast(Data.err(e), 'err'); }
  };
  if ($('#accInvBox') && online) (function loadInvite() {
    const box = $('#accInvBox');
    if (!box) return;
    const copyText = async (text) => {
      try { await navigator.clipboard.writeText(text); return true; } catch (e) { }
      try {
        const ta = document.createElement('textarea');
        ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        const ok = document.execCommand('copy'); document.body.removeChild(ta); return ok;
      } catch (e) { return false; }
    };
    const fail = () => {
      box.innerHTML = '<div style="font-size:13px;color:#f87171">مش قادر أجيب بيانات الدعوة دلوقتي — يمكن النت قطع.</div>' +
        '<button class="btn btn-ghost btn-sm" id="invRetry" style="margin-top:8px">جرّب تاني</button>';
      const rb = $('#invRetry');
      if (rb) rb.onclick = () => { rb.disabled = true; rb.textContent = 'بجيب…'; loadInvite(); };
    };
    const arNum = (v) => String(v).replace(/[0-9]/g, (x) => '٠١٢٣٤٥٦٧٨٩'[Number(x)]);   /* أرقام عربية في النص */
    const paint = (d) => {
      const D = d || {};
      const code = String(D.code || '');
      const base = location.origin + location.pathname.replace(/index\.html$/, '').replace(/\/?$/, '/');
      const link = code ? base + '?ref=' + encodeURIComponent(code) : '';
      const referrer = Number(D.referrer_percent || 0);            /* انت بتاخد كام على كل إحالة بتتحقق */
      const invitee = Number(D.invitee_discount_percent || 0);     /* صاحبك بياخد كام */
      const maxPct = Number(D.max_percent || D.max_discount_percent || 0);
      const mine = Number(D.my_discount_percent || 0);             /* خصمك الحالي */
      const verified = Number(D.verified_referrals != null ? D.verified_referrals : (D.verified_invites || 0));
      const pending = Number(D.pending_referrals != null ? D.pending_referrals : (D.pending_invites || 0));
      const note = String(D.note || '');
      box.innerHTML =
        (mine > 0
          ? '<div style="display:flex;gap:10px;align-items:baseline;flex-wrap:wrap;margin-bottom:10px">' +
              '<div style="font-size:30px;font-weight:900;color:#a78bfa;line-height:1">' + arNum(mine) + '٪</div>' +
              '<div class="crumb">خصمك دلوقتي' + (maxPct ? ' — السقف ' + arNum(maxPct) + '٪' : '') + '</div></div>'
          : '') +
        '<div style="font-size:13.5px;line-height:1.9">' +
          'بتاخد <b>' + arNum(referrer) + '٪</b> على كل صاحب يسجّل بلينكك ويتحقق' + (maxPct ? ' — لحد <b>' + arNum(maxPct) + '٪</b>' : '') + '.' +
          '<br>وصاحبك بياخد <b>' + arNum(invitee) + '٪</b> على أول طلب.' +
        '</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:10px">' +
          '<span class="crumb">كودك</span>' +
          '<b style="font-family:var(--mono);font-size:17px;direction:ltr">' + esc(code || '—') + '</b>' +
        '</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:8px">' +
          '<span dir="ltr" style="font-size:12px;color:var(--muted);word-break:break-all;flex:1;min-width:150px">' + esc(link || '—') + '</span>' +
          '<button class="btn btn-primary btn-sm" id="invCopy">انسخ اللينك</button>' +
          '<button class="btn btn-ghost btn-sm" id="invShare">شارك</button>' +
        '</div>' +
        '<div class="grid g3" style="gap:8px;margin-top:12px">' +
          '<div class="stat" style="padding:10px"><b>' + verified + '</b><span>إحالة اتحققت</span></div>' +
          '<div class="stat" style="padding:10px"><b>' + pending + '</b><span>لسه بتتحقق</span></div>' +
          '<div class="stat" style="padding:10px"><b>' + (mine > 0 ? mine + '%' : '—') + '</b><span>خصمك</span></div>' +
        '</div>' +
        ((verified || pending) ? '' : '<div class="crumb" style="margin-top:10px">لسه محدش سجّل بلينكك — ابعت اللينك لأصحابك وابدأ.</div>') +
        (note ? '<div class="crumb" style="margin-top:8px;line-height:1.8">' + esc(arNum(note)) + '</div>' : '') +
        '<div id="invMsg" style="margin-top:8px;font-size:12.5px"></div>';
      const msg = (t, bad) => { const m = $('#invMsg'); if (m) { m.textContent = t; m.style.color = bad ? '#f87171' : '#4ade80'; } };
      const cb = $('#invCopy');
      if (cb) cb.onclick = async () => {
        if (!link) return msg('مفيش لينك دلوقتي — جرّب تحدّث الصفحة.', true);
        const ok = await copyText(link);
        msg(ok ? 'اللينك اتنسخ ✓' : 'مقدرتش أنسخ — اضغط مطوّل على اللينك وانسخه.', !ok);
      };
      const sb = $('#invShare');
      if (sb) sb.onclick = async () => {
        const text = 'اتعلم برمجة على MAHMOUD CODE معايا — ' + (link || '');
        if (navigator.share) { try { await navigator.share({ title: 'MAHMOUD CODE', text: text, url: link }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
        const ok = await copyText(text);
        msg(ok ? 'اللينك اتنسخ — الصقه في أي مكان ✓' : 'مقدرتش أنسخ — انسخ اللينك بإيدك.', !ok);
      };
    };
    Data.referrals().then(paint).catch(fail);
  })();
  if ($('#logoutBtn')) $('#logoutBtn').onclick = async () => { const b = $('#logoutBtn'); if (b) { b.disabled = true; b.textContent = 'بخرج…'; } await Data.logout(); try { sessionStorage.removeItem('mc.authLegacy'); localStorage.removeItem('mc.onboard'); } catch (e) { } if (window.__mcAuthToggle) window.__mcAuthToggle(); paintStats(); if ($('#userVal')) $('#userVal').textContent = 'حسابي'; toast('خرجت', 'ok'); location.hash = '#/account'; setTimeout(() => location.reload(), 80); };
}

/* ---------- leaderboard ---------- */
async function renderLeaderboard() {
  const scopes = [['all', 'الكل'], ['weekly', 'الأسبوع ده'], ['streak', 'أيام متتالية'], ['referrals', 'الإحالات']];
  $('#app').innerHTML = `<div class="sec-head" style="margin-top:8px"><div><h2>الليدربورد</h2>
    <p>ترتيب حقيقي من بيانات الطلاب المسجلين — مفيش أرقام مزيفة.</p></div></div>
    <div style="display:flex;gap:8px;margin-bottom:14px;flex-wrap:wrap">${scopes.map(([k, l], i) => `<button class="btn btn-sm ${i === 0 ? 'btn-primary' : 'btn-ghost'}" data-scope="${k}">${l}</button>`).join('')}</div>
    <div id="lbBox" class="card"><span class="loader"></span> بجيب البيانات…</div>` + footer();
  const draw = async (scope) => {
    const box = $('#lbBox');
    box.innerHTML = '<span class="loader"></span> بجيب البيانات…';
    try {
      const r = await Data.leaderboard(scope);
      const rows = r.leaderboard || [];
      if (!rows.length) { box.innerHTML = '<p style="text-align:center;color:var(--muted);padding:20px">مفيش بيانات لسه على السيرفر — كن أول واحد يخلّص درس.</p>'; return; }
      box.innerHTML = `<div class="grid" style="gap:8px">${rows.map((x) => `<div class="path-item" style="grid-template-columns:52px 1fr auto;padding:12px 16px">
        <div class="path-num">${x.rank}</div>
        <div><h4>${esc(x.name)} ${r.me && r.me.id === x.id ? '<span class="pill" style="font-size:10px">أنت</span>' : ''}</h4><p>${esc(x.level_name || '')}</p></div>
        <div class="crumb">${scope === 'referrals' ? x.invites + ' إحالة' : x.xp + ' XP'} · ${x.streak}🔥</div></div>`).join('')}</div>`;
    } catch (e) { box.innerHTML = `<p style="color:var(--red)">${esc(Data.err(e))}</p>`; }
  };
  $$('[data-scope]').forEach((b) => b.onclick = () => {
    $$('[data-scope]').forEach((x) => { x.className = 'btn btn-sm ' + (x === b ? 'btn-primary' : 'btn-ghost'); });
    draw(b.dataset.scope);
  });
  draw('all');
}

/* ---------- forum ---------- */
async function renderForum() {
  $('#app').innerHTML = `<div class="sec-head" style="margin-top:8px"><div><h2>المنتدى</h2><p>اسأل، جاوب، وشارك اللي بتتعلمه.</p></div>
    ${Data.online() ? '<button class="btn btn-primary btn-sm" id="newThread">موضوع جديد</button>' : '<a class="btn btn-ghost btn-sm" href="#/account">سجّل عشان تشارك</a>'}</div>
    <div id="forumBox" class="card"><span class="loader"></span> بجيب المواضيع…</div>` + footer();
  const box = $('#forumBox');
  const draw = async () => {
    try {
      const r = await Data.forum();
      const threads = r.threads || [];
      box.innerHTML = threads.length ? threads.map((t) => `<a class="path-item" href="#/thread/${t.id}" style="grid-template-columns:1fr auto;padding:12px 16px;margin-bottom:8px">
        <div><h4>${esc(t.title)}</h4><p>${esc(t.author_name || '')} · ${t.replies_count || 0} رد · ${esc(t.category || '')}</p></div>
        <div class="crumb">${new Date(t.created_at).toLocaleDateString('ar-EG')}</div></a>`).join('') :
        '<p style="text-align:center;color:var(--muted);padding:20px">مفيش مواضيع لسه.</p>';
    } catch (e) { box.innerHTML = `<p style="color:var(--red)">${esc(Data.err(e))}</p>`; }
  };
  await draw();
  if ($('#newThread')) $('#newThread').onclick = () => {
    modal(`<h3>موضوع جديد</h3>
      <label class="field"><span>العنوان</span><input id="thTitle" maxlength="120"></label>
      <label class="field"><span>التصنيف</span><select id="thCat"><option value="general">عام</option><option value="html">HTML</option><option value="css">CSS</option><option value="js">JavaScript</option><option value="python">Python</option><option value="backend">باك اند</option><option value="help">مساعدة</option><option value="showcase">أعمالي</option></select></label>
      <label class="field"><span>الموضوع</span><textarea id="thBody" rows="4" style="width:100%;padding:12px;border-radius:12px;border:1px solid var(--line-2);background:rgba(255,255,255,.05);color:#fff;font-family:inherit"></textarea></label>
      <button class="btn btn-primary" id="thSend" style="width:100%;justify-content:center">انشر</button>`);
    $('#thSend').onclick = async () => {
      try { await Data.newThread($('#thTitle').value.trim(), $('#thBody').value.trim(), $('#thCat').value); closeModal(); toast('اتنشر ✓', 'ok'); draw(); }
      catch (e) { toast(Data.err(e), 'err'); }
    };
  };
}

/* ---------- thread ---------- */
async function renderThread(id) {
  $('#app').innerHTML = `<div class="sec-head" style="margin-top:8px"><div><a class="crumb" href="#/forum" style="color:var(--cyan)">← المنتدى</a></div></div>
    <div id="thBox" class="card"><span class="loader"></span></div>` + footer();
  try {
    const r = await Data.thread(id);
    const t = r.thread, replies = r.replies || [];
    $('#thBox').innerHTML = `<h3 style="margin:0 0 6px">${esc(t.title)}</h3>
      <div class="crumb">${esc(t.author_name || '')} · ${new Date(t.created_at).toLocaleString('ar-EG')}</div>
      <p style="margin:14px 0 0;white-space:pre-wrap;font-size:14.5px">${esc(t.body)}</p>
      <hr style="border:0;border-top:1px solid var(--line);margin:18px 0">
      ${replies.map((x) => `<div style="padding:10px 0;border-bottom:1px solid var(--line)"><div class="crumb">${esc(x.author_name || '')}</div><p style="margin:4px 0 0;white-space:pre-wrap;font-size:14px">${esc(x.body)}</p></div>`).join('')}
      ${Data.online() ? `<div style="margin-top:14px"><textarea id="repBody" rows="3" style="width:100%;padding:12px;border-radius:12px;border:1px solid var(--line-2);background:rgba(255,255,255,.05);color:#fff;font-family:inherit"></textarea>
        <div style="display:flex;justify-content:flex-end;margin-top:8px"><button class="btn btn-primary btn-sm" id="repSend">رد</button></div></div>` : ''}`;
    if ($('#repSend')) $('#repSend').onclick = async () => {
      try { await Data.reply(id, $('#repBody').value.trim()); toast('اتنشر ✓', 'ok'); renderThread(id); } catch (e) { toast(Data.err(e), 'err'); }
    };
  } catch (e) { $('#thBox').innerHTML = `<p style="color:var(--red)">${esc(Data.err(e))}</p>`; }
}

/* ---------- admin ---------- */
async function renderAdmin() {
  const u = Data.user();
  if (!u || u.role !== 'admin') {
    $('#app').innerHTML = `<div class="card" style="text-align:center;padding:34px"><h3>الصفحة دي للأدمن بس</h3><p style="color:var(--muted)">سجّل بحساب أدمن.</p><a class="btn btn-primary btn-sm" href="#/account">الحساب</a></div>` + footer();
    return;
  }
  $('#app').innerHTML = `<div class="sec-head" style="margin-top:8px"><div><h2>لوحة الإدارة</h2><p>بيانات حقيقية من السيرفر.</p></div></div>
    <div id="admBox"><span class="loader"></span> بجيب البيانات…</div>` + footer();
  try {
    const o = await Data.adminOverview();
    const us = await Data.adminUsers('');
    const c = o.counts || o;
    $('#admBox').innerHTML = `
      <div class="grid g4" style="margin-bottom:16px">
        <div class="stat"><b>${c.users ?? c.students ?? 0}</b><span>مستخدم</span></div>
        <div class="stat"><b>${c.lessons_completed ?? 0}</b><span>درس مكتمل</span></div>
        <div class="stat"><b>${c.certificates ?? 0}</b><span>شهادة</span></div>
        <div class="stat"><b>${c.forum_threads ?? 0}</b><span>موضوع</span></div>
      </div>
      <div class="card"><div class="crumb">المستخدمين (${(us.users || []).length})</div>
      <div style="overflow:auto;margin-top:10px"><table style="width:100%;border-collapse:collapse;font-size:13px">
        <tr style="color:var(--dim);text-align:right"><th style="padding:6px">الاسم</th><th>الدور</th><th>XP</th><th>دروس</th><th>الحالة</th><th></th></tr>
        ${(us.users || []).map((x) => `<tr style="border-top:1px solid var(--line)">
          <td style="padding:6px">${esc(x.name)}<div class="crumb">${esc(x.email || '')}</div></td>
          <td>${esc(x.role === 'admin' ? 'أدمن' : x.role === 'teacher' ? 'مدرّس' : 'طالب')}</td><td>${x.xp ?? 0}</td><td>${lessonsOf(x)}</td><td>${esc(x.status === 'banned' ? 'موقوف' : x.status === 'deleted' ? 'محذوف' : 'نشط')}</td>
          <td style="white-space:nowrap"><button class="btn btn-ghost btn-sm" data-rc="${esc(x.id)}">كود استرجاع</button>
          <button class="btn btn-ghost btn-sm" data-role="${esc(x.id)}" data-cur="${esc(x.role)}">تبديل الدور</button>
          <button class="btn btn-ghost btn-sm" data-hide="${esc(x.id)}">إخفاء</button>
          <button class="btn btn-ghost btn-sm" data-del="${esc(x.id)}" style="color:var(--red)">حذف</button></td></tr>`).join('')}
      </table></div></div>
      <div class="card" style="margin-top:16px"><div class="crumb">أخطاء آخر 24 ساعة</div><div id="admErr" style="margin-top:8px;color:var(--muted)">بجيب…</div></div>
      <div class="card" style="margin-top:16px"><div class="crumb">نسخة احتياطية</div>
        <p style="color:var(--muted);margin:8px 0 12px">بتعمل نسخة من قاعدة البيانات على السيرفر.</p>
        <button class="btn btn-primary btn-sm" id="admBackup">اعمل نسخة دلوقتي</button></div>`;
    $$('[data-rc]').forEach((b) => b.onclick = async () => {
      try { const r = await Data.adminResetCode(b.dataset.rc); modal(`<h3>كود استرجاع</h3><p>صالح 24 ساعة. ابعته للطالب.</p><div class="card" style="text-align:center;font-family:var(--mono);font-size:20px">${esc(r.code)}</div>`); }
      catch (e) { toast(Data.err(e), 'err'); }
    });
    $$('[data-hide]').forEach((b) => b.onclick = async () => {
      if (!confirm('إخفاء المستخدم من الليدربورد؟')) return;
      try { await Data.adminHideUser(b.dataset.hide); toast('اتخفى', 'ok'); renderAdmin(); } catch (e) { toast(Data.err(e), 'err'); }
    });
    $$('[data-del]').forEach((b) => b.onclick = async () => {
      if (!confirm('حذف الحساب نهائيًا (soft delete)؟')) return;
      try { await Data.adminDeleteUser(b.dataset.del); toast('اتحذف', 'ok'); renderAdmin(); } catch (e) { toast(Data.err(e), 'err'); }
    });
    $$('[data-role]').forEach((b) => b.onclick = async () => {
      const next = b.dataset.cur === 'student' ? 'teacher' : b.dataset.cur === 'teacher' ? 'admin' : 'student';
      if (!confirm('تحويل الدور لـ ' + next + '؟')) return;
      try { await Data.adminPatchUser(b.dataset.role, { role: next }); toast('اتغير', 'ok'); renderAdmin(); } catch (e) { toast(Data.err(e), 'err'); }
    });
    Data.adminErrors(24).then((er) => {
      const rows = er.groups || er.errors || er.items || [];
      const total = er.total != null ? er.total : rows.length;
      const box = $('#admErr'); if (!box) return;
      box.innerHTML = total
        ? `<div style="font-size:13px;margin-bottom:6px">${total} خطأ في آخر ٢٤ ساعة</div>` + rows.slice(0, 8).map((x) => `<div class="crumb" style="padding:5px 0;border-top:1px solid var(--line)">${esc((x.method || '') + ' ' + (x.path || x.route || ''))} · ${esc(String(x.status || ''))} · ${esc(x.code || x.message || '')} · ${x.hits || 1} مرة</div>`).join('')
        : '<p style="color:var(--muted)">مفيش أخطاء مسجلة.</p>';
    }).catch(() => { const box = $('#admErr'); if (box) box.innerHTML = '<p style="color:var(--muted)">تعذر جلب الأخطاء.</p>'; });
    const bk = $('#admBackup');
    if (bk) bk.onclick = async () => {
      bk.disabled = true; bk.textContent = 'بشتغل…';
      try { const r = await Data.adminBackup(); toast('اتعملت النسخة' + (r.key || r.id ? ': ' + (r.key || r.id) : ''), 'ok'); }
      catch (e) { toast(Data.err(e), 'err'); }
      bk.disabled = false; bk.textContent = 'اعمل نسخة دلوقتي';
    };
  } catch (e) { $('#admBox').innerHTML = `<p style="color:var(--red)">${esc(Data.err(e))}</p>`; }
}

/* ---------- certificates (API) ---------- */
/* عمود «دروس» في لوحة الإدارة: السيرفر مش بيبعت نفس الاسم لكل الحسابات — بنقرا أي اسم موجود */
function lessonsOf(u) {
  if (!u) return '—';
  const cands = [u.lessons_done, u.lessons_completed, u.lessons, u.done, u.completed_lessons,
    u.stats && u.stats.lessons_completed, u.progress && u.progress.completed, u.progress_count];
  for (const v of cands) { if (v != null && v !== '' && !Number.isNaN(Number(v))) return Number(v); }
  return '—';
}

async function renderCertificates() {
  const lv = S.exam;
  const printable = !!(S.exam && S.exam.passed);
  $('#app').innerHTML = `<div class="sec-head" style="margin-top:8px"><div><h2>شهاداتي</h2><p>شهادات حقيقية بأرقام تحقق على السيرفر.</p></div>
    ${printable ? '<a class="btn btn-primary btn-sm" href="#/certificate/print">شهادتك القابلة للطباعة</a>' : ''}</div>
    <div id="certBox"><div class="card"><span class="loader"></span></div></div>` + footer();
  const box = $('#certBox');
  if (!Data.online()) {
    box.innerHTML = `<div style="text-align:center;padding:20px"><div style="font-size:34px">🔒</div>
      <h3 style="margin:8px 0">الشهادات محتاجة حساب</h3><p style="color:var(--muted);font-size:13.5px;max-width:440px;margin:0 auto 14px">سجّل حساب، خلّص مسار، وهتاخد شهادة برقم تحقق تقدر تشاركه مع أي حد.</p>
      <a class="btn btn-primary btn-sm" href="#/account">اعمل حساب</a></div>`;
    return;
  }
  try {
    const list = await Data.certificates();
    box.innerHTML = list.length ? `<div style="display:flex;flex-wrap:wrap;gap:12px;align-items:stretch">${list.map((c) => `<div class="card" style="flex:1 1 300px;max-width:520px;margin:0">
      <div class="crumb">${esc(c.kind === 'academy' ? 'شهادة الأكاديمية' : 'شهادة مسار')}</div>
      <h4 style="margin:6px 0">${esc(c.title)}</h4>
      <p style="color:var(--muted);font-size:13px;margin:0 0 10px"><bdi>${c.lessons_done}/${c.lessons_total}</bdi> درس · ${esc(c.student_name)} · <bdi>${new Date(c.issued_at).toLocaleDateString('ar-EG')}</bdi></p>
      <div class="pill" style="font-family:var(--mono)"><bdi>${esc(c.id)}</bdi></div>
      <div style="margin-top:12px"><a class="btn btn-ghost btn-sm" href="#/verify/${esc(c.id)}">تحقق</a></div></div>`).join('')}</div>` :
      `<div style="text-align:center;padding:20px"><div style="font-size:34px">🎓</div><h3 style="margin:8px 0">مفيش شهادات لسه</h3>
       <p style="color:var(--muted);font-size:13.5px;max-width:460px;margin:0 auto 14px">خلّص مسار كامل وهتاخد شهادته، أو خلّص الاختبار النهائي لشهادة الأكاديمية.</p>
       <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><a class="btn btn-primary btn-sm" href="#/exam">ابدأ الاختبار النهائي</a><a class="btn btn-ghost btn-sm" href="#/roadmap">اختار مسار</a></div></div>`;
  } catch (e) { box.innerHTML = `<p style="color:var(--red)">${esc(Data.err(e))}</p>`; }
}

/* ---------- gallery ---------- */
async function renderGallery() {
  $('#app').innerHTML = `<div class="sec-head" style="margin-top:8px"><div><h2>المعرض</h2><p>أعمال حقيقية من الطلاب — كود بيشتغل.</p></div>
    ${Data.online() ? '<button class="btn btn-primary btn-sm" id="galNew">انشر عملك</button>' : '<a class="btn btn-ghost btn-sm" href="#/account">سجّل عشان تنشر</a>'}</div>
    <div id="galBox" class="card"><span class="loader"></span></div>` + footer();
  const box = $('#galBox');
  const draw = async (sort) => {
    try {
      const r = await Data.gallery(sort || 'new');
      const items = r.entries || r.gallery || [];
      box.innerHTML = items.length ? `<div class="grid g2">${items.map((g) => `<div class="card">
        <div class="crumb">${esc(g.language || '')} · ${esc(g.author_name || '')}</div>
        <h4 style="margin:6px 0">${esc(g.title)}</h4>
        <p style="color:var(--muted);font-size:13px;margin:0 0 10px">${esc((g.description || '').slice(0, 120))}</p>
        <div style="display:flex;gap:8px;align-items:center"><button class="btn btn-ghost btn-sm" data-like="${esc(g.id)}">♥ ${g.likes || 0}</button>
        <button class="btn btn-ghost btn-sm" data-code="${esc(g.id)}">شوف الكود</button></div></div>`).join('')}</div>` :
        '<p style="text-align:center;color:var(--muted);padding:20px">المعرض فاضي — كن أول واحد ينشر عمله.</p>';
      $$('[data-like]').forEach((b) => b.onclick = async () => {
        if (!Data.online()) return toast('سجّل عشان تعمل لايك', 'err');
        try { await Data.likeGallery(b.dataset.like); draw(sort); } catch (e) { toast(Data.err(e), 'err'); }
      });
      $$('[data-code]').forEach((b) => b.onclick = async () => {
        try {
          const one = await Data.galleryItem(b.dataset.code);
          const g = one.entry || one;
          modal(`<h3>${esc(g.title)}</h3><pre class="code" dir="ltr" style="max-height:320px;overflow:auto">${esc(g.code)}</pre>`);
        } catch (e) { toast(Data.err(e), 'err'); }
      });
    } catch (e) { box.innerHTML = `<p style="color:var(--red)">${esc(Data.err(e))}</p>`; }
  };
  await draw('new');
  if ($('#galNew')) $('#galNew').onclick = () => {
    const pg = JSON.parse(localStorage.getItem('mcode.pg') || '{}');
    modal(`<h3>انشر عملك</h3>
      <label class="field"><span>العنوان</span><input id="gTitle" maxlength="80"></label>
      <label class="field"><span>وصف قصير</span><input id="gDesc" maxlength="200"></label>
      <label class="field"><span>اللغة</span><select id="gLang"><option value="html">HTML</option><option value="css">CSS</option><option value="js">JavaScript</option><option value="python">Python</option></select></label>
      <label class="field"><span>الكود</span><textarea id="gCode" rows="6" style="width:100%;padding:12px;border-radius:12px;border:1px solid var(--line-2);background:rgba(0,0,0,.3);color:#fff;font-family:var(--mono);direction:ltr">${esc((pg.html || '') + '\n' + (pg.css ? '<style>' + pg.css + '</style>\n' : '') + (pg.js ? '<script>' + pg.js + '<\/script>' : ''))}</textarea></label>
      <div class="card" style="margin:10px 0;padding:12px" id="gScore"><span class="crumb">جودة الكود</span><div id="gScoreBody" style="margin-top:6px;font-size:13px">…</div></div>
      <button class="btn btn-primary" id="gSend" style="width:100%;justify-content:center">انشر</button>`);
    const gcode = () => $('#gCode').value;
    const scoreNow = () => {
      const box = $('#gScoreBody');
      if (!box) return null;
      if (!window.MCReview) { box.textContent = 'المدقق الآلي مش محمّل'; return null; }
      const r = window.MCReview.review(gcode());
      const g = window.MCReview.grade(r.score);
      box.innerHTML = '<b style="font-size:22px;color:' + g.c + '">' + r.score + '</b><span class="crumb"> /100 · ' + g.t + (r.notes.length ? ' · ' + r.notes.length + ' ملاحظة' : ' · مفيش ملاحظات') + '</span>' +
        (r.notes.length ? '<div class="crumb" style="margin-top:6px">' + esc(r.notes[0].why) + '</div>' : '');
      return r.score;
    };
    scoreNow();
    $('#gCode').addEventListener('input', () => { clearTimeout(window.__gT); window.__gT = setTimeout(scoreNow, 500); });
    $('#gSend').onclick = async () => {
      const sc = scoreNow();
      if (sc != null && sc < 60 && !confirm('جودة الكود ' + sc + '/100 — تنشر كده برضه؟')) return;
      try { await Data.publishGallery($('#gTitle').value.trim(), $('#gDesc').value.trim(), $('#gLang').value, $('#gCode').value); closeModal(); toast('اتنشر ✓', 'ok'); draw('new'); }
      catch (e) { toast(Data.err(e), 'err'); }
    };
  };
}

/* ---------- focus (pomodoro) ---------- */
let focusTimer = null, focusLeft = 25 * 60;
function renderFocus() {
  const study = (Data.user() && Data.user().study) || {};
  $('#app').innerHTML = `<div class="sec-head" style="margin-top:8px"><div><h2>جلسة تركيز</h2><p>بومودورو 25 دقيقة، وكل جلسة بتتسجل على حسابك.</p></div></div>
    <div class="grid g2">
      <div class="card glow" style="text-align:center;padding:30px">
        <div id="focusClock" style="font-size:56px;font-weight:900;font-family:var(--mono);letter-spacing:2px">25:00</div>
        <div style="display:flex;gap:10px;justify-content:center;margin-top:18px;flex-wrap:wrap">
          <button class="btn btn-primary" id="fStart">ابدأ</button>
          <button class="btn btn-ghost" id="fPause">إيقاف مؤقت</button>
          <button class="btn btn-ghost" id="fDone">خلصت الجلسة</button>
        </div>
      </div>
      <div class="card">
        <div class="crumb">إحصائياتك</div>
        <div class="grid g3" style="gap:8px;margin-top:10px">
          <div class="stat" style="padding:10px"><b>${study.today_minutes || 0}</b><span>دقيقة النهاردة</span></div>
          <div class="stat" style="padding:10px"><b>${study.week_minutes || 0}</b><span>الأسبوع ده</span></div>
          <div class="stat" style="padding:10px"><b>${study.total_minutes || 0}</b><span>الإجمالي</span></div>
        </div>
        <p style="color:var(--muted);font-size:13px;margin-top:14px">${Data.online() ? 'الجلسات بتتحفظ على السيرفر.' : 'سجّل حساب عشان جلساتك تتحفظ.'}</p>
      </div>
    </div>` + footer();
  const paint = () => { const m = Math.floor(focusLeft / 60), s = focusLeft % 60; $('#focusClock').textContent = String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0'); };
  paint();
  $('#fStart').onclick = () => {
    if (focusTimer) return;
    focusTimer = setInterval(() => { focusLeft = Math.max(0, focusLeft - 1); paint(); if (!focusLeft) { clearInterval(focusTimer); focusTimer = null; toast('خلصت ٢٥ دقيقة 🎉', 'ok'); } }, 1000);
  };
  $('#fPause').onclick = () => { clearInterval(focusTimer); focusTimer = null; };
  $('#fDone').onclick = async () => {
    clearInterval(focusTimer); focusTimer = null;
    const done = Math.max(1, Math.round((25 * 60 - focusLeft) / 60));
    if (Data.online()) { try { await Data.session(done, 'pomodoro'); toast('اتسجلت ' + done + ' دقيقة', 'ok'); renderFocus(); } catch (e) { toast(Data.err(e), 'err'); } }
    else toast('سجّل حساب عشان الجلسة تتحفظ', 'err');
    focusLeft = 25 * 60; paint();
  };
}

/* ---------- battles ---------- */
async function renderBattles() {
  $('#app').innerHTML = `<div class="sec-head" style="margin-top:8px"><div><h2>تحديات 1 ضد 1</h2><p>نفس التحدي، أول واحد ينجح ياخد النقاط كاملة والتاني نصها.</p></div></div>
    <div id="btBox" class="card"><span class="loader"></span></div>` + footer();
  const box = $('#btBox');
  try {
    const r = await Data.battles();
    const list = r.battles || [];
    box.innerHTML = (list.length ? list.map((b) => `<div class="path-item" style="grid-template-columns:1fr auto;padding:12px 16px;margin-bottom:8px">
      <div><h4>${esc(b.challenge_title || b.challenge_id)}</h4><p>${(b.players || []).map((p) => esc(p.name || '')).join(' ضد ')} · ${esc(b.status || '')}</p></div>
      <div style="display:flex;gap:6px">${Data.online() && b.status === 'open' ? `<button class="btn btn-ghost btn-sm" data-join="${esc(b.id)}">انضم</button>` : ''}</div></div>`).join('')
      : '<p style="text-align:center;color:var(--muted);padding:20px">مفيش تحديات مفتوحة.</p>') +
      (Data.online() ? `<div style="margin-top:14px"><button class="btn btn-primary btn-sm" id="btNew">اعمل تحدي</button></div>` : '');
    $$('[data-join]').forEach((b) => b.onclick = async () => { try { await Data.joinBattle(b.dataset.join); toast('انضممت', 'ok'); renderBattles(); } catch (e) { toast(Data.err(e), 'err'); } });
    if ($('#btNew')) $('#btNew').onclick = async () => {
      try { const ch = await Data.challenges(); const list2 = ch.challenges || []; if (!list2.length) return toast('مفيش تحديات متاحة', 'err');
        await Data.createBattle(list2[0].id); toast('اتعمل', 'ok'); renderBattles(); } catch (e) { toast(Data.err(e), 'err'); }
    };
  } catch (e) { box.innerHTML = `<p style="color:var(--red)">${esc(Data.err(e))}</p>`; }
}

/* ---------- portfolio ---------- */
async function renderPortfolio(username) {
  if (!username) {
    const u = Data.user();
    if (u && u.username) username = u.username;
    else if (u && u.id) {
      $('#app').innerHTML = '<div class="card" style="text-align:center;padding:30px"><h3>اختار اسم مستخدم الأول</h3><p style="color:var(--muted)">البورتفوليو بيشتغل باسم المستخدم، ومحسابك لسه من غير اسم.</p><a class="btn btn-primary btn-sm" href="#/profile/settings">اختار اسم المستخدم</a> <a class="btn btn-ghost btn-sm" href="#/account">الحساب</a></div>' + footer();
      return;
    }
    else {
      $('#app').innerHTML = `<div class="card" style="text-align:center;padding:30px"><h3>مفيش بورتوفوليو لسه</h3><p style="color:var(--muted)">سجّل حساب وانشر أول مشروع، أو اختار طالب من المعرض.</p><a class="btn btn-primary btn-sm" href="#/gallery">المعرض</a> <a class="btn btn-ghost btn-sm" href="#/account">الحساب</a></div>` + footer();
      return;
    }
  }
  $('#app').innerHTML = `<div id="pfBox" class="card"><span class="loader"></span></div>` + footer();
  try {
    const p = await Data.portfolio(username);
    const pf = p.portfolio || p;
    $('#pfBox').innerHTML = `<div style="text-align:center;padding:12px">
      <div style="font-size:40px">👤</div>
      <h2 style="margin:8px 0 4px">${esc(pf.name)}</h2>
      <div class="crumb"><bdi dir="ltr">@${esc(pf.username)}</bdi> · ${esc(pf.level_name || '')} · ${pf.xp || 0} XP</div>
      ${pf.bio ? `<p style="color:var(--muted);margin-top:10px">${esc(pf.bio)}</p>` : ''}
      ${pf.stats ? `<div class="grid g3" style="gap:8px;margin-top:16px"><div class="stat"><b>${pf.stats.lessons_completed || 0}</b><span>درس</span></div><div class="stat"><b>${pf.stats.certificates || 0}</b><span>شهادة</span></div><div class="stat"><b>${pf.xp || 0}</b><span>XP</span></div></div>` : ''}
      ${(pf.certificates || []).length ? `<div style="margin-top:16px"><div class="crumb">الشهادات</div>${pf.certificates.map((c) => `<div class="pill" style="margin:6px 4px">${esc(c.id)}</div>`).join('')}</div>` : ''}
    </div>`;
  } catch (e) { $('#pfBox').innerHTML = `<p style="color:var(--red);text-align:center;padding:20px">${esc(Data.err(e))}</p>`; }
}
