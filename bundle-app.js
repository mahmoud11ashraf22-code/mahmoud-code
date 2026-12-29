/* MAHMOUD CODE bundle — bundle-app.js — 15 ملفات */

/* ===== cat2.js ===== */
/* MAHMOUD CODE — catalog entries for the new tracks + label fixes (loaded after app2.js) */
(function () {
  const cat = (window.TRACK_CATALOG = window.TRACK_CATALOG || []);
  const extras = [
    { id: 'gamedev', n: 18, level: 'متوسط', title: 'تطوير الألعاب', ico: '🎮', desc: 'حلقة اللعبة، فيزياء، تصادم، ونقاط.' },
    { id: 'data', n: 19, level: 'متقدم', title: 'علم البيانات', ico: '📊', desc: 'تنظيف، تلخيص، شذوذ، وتجميع وارتباط.' },
    { id: 'mobile', n: 20, level: 'متوسط', title: 'تطوير الموبايل', ico: '📱', desc: 'React Native: شاشات، حالة، تخزين، وAPI.' },
    { id: 'career', n: 21, level: 'مبتدئ', title: 'المسار الوظيفي', ico: '💼', desc: 'CV، لينكدإن، مقابلات، وتفاوض على العرض.' },
    { id: 'debuglab', n: 22, level: 'متوسط', title: 'معمل تصحيح الأخطاء', ico: '🐞', desc: '٥ أخطاء حقيقية: حلقة، دالة، مقارنة، عنصر مش موجود، ونسخ مصفوفة.' },
    { id: 'challenges', n: 24, level: 'مبتدئ', title: 'تمارين ومسائل', ico: '🧩', desc: 'تمارين قصيرة على الأساسيات: مسألة، حل، وتصحيح خطوة بخطوة.' },
    { id: 'webdesign', n: 23, level: 'مبتدئ', title: 'تصميم المواقع وقواعد البيانات', ico: '🎨', desc: 'مشروع واحد من الأول للآخر: موقع مطعم — هيكل، تنسيق، شبكات، فورمز، وقاعدة بيانات.' }
  ];
  extras.forEach(function (e) { if (!cat.some(function (x) { return x.id === e.id; })) cat.push(e); });
  cat.forEach(function (x) {
    if (x.id === 'algorithms') x.desc = 'التفكير الخوارزمي للمقابلات: تكلفة، بحث، وترتيب.';
    if (x.id === 'uiux') { x.desc = 'تباين، مسافات، رحلة المستخدم، واختبار قابلية الاستخدام.'; x.level = 'متوسط'; }
  });
})();


/* ===== app.js ===== */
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
function trackOf(id) {
  /* السيرفر أولًا: المسارات الجديدة (webdesign/challenges) مش في الملفات المحلية */
  const srv = (window.SRV_CURRICULUM || []).find((t) => t && t.id === id);
  if (srv && (srv.lessons || []).length) return srv;
  return CURRICULUM.find((t) => t.id === id);
}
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
  if (page === 'practice') { try { $('#app').style.minHeight = ''; } catch (e) { } return renderLesson(arg); }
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
  const srvPos = {};
  (window.SRV_CURRICULUM || []).forEach((t, i) => { if (t && t.id) srvPos[t.id] = (typeof t.position === 'number' ? t.position : i); });
  const ids = order.filter((id) => baseIds.indexOf(id) >= 0)
    .concat(baseIds.filter((id) => order.indexOf(id) < 0))
    .sort((a, b) => {
      /* الترتيب برقم الكارت في الكتالوج الأول (ثابت ومش معتمد على تحميل السيرفر)، وبعده position السيرفر */
      const na = (meta[a] && meta[a].n) || 0, nb = (meta[b] && meta[b].n) || 0;
      if (na !== nb) return na - nb;
      const pa = (a in srvPos) ? srvPos[a] : 999, pb = (b in srvPos) ? srvPos[b] : 999;
      return pa - pb;
    });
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
    <div style="text-align:center"><div style="font-size:26px;font-weight:900">${pct(d, lessonTotal(t))}%</div><div class="crumb">${d}/${lessonTotal(t)}</div>
      <div class="crumb" style="margin-top:6px">✏️ ${t.lessons.filter(hasPractice).length} درس فيه تمرين</div></div>
  </div>
  <div class="grid g2">
    ${t.lessons.map((l, i) => {
      const done = !!S.done[l.id];
      return `<a class="path-item ${done ? 'done' : ''}" href="#/lesson/${l.id}" style="grid-template-columns:52px 1fr auto">
        <div class="path-num">${done ? '✓' : i + 1}</div>
        <div><h4>${esc(l.title)} ${l.kind === 'project' ? '<span class="badge-soon" style="background:rgba(46,230,168,.12);color:var(--green);border-color:rgba(46,230,168,.4)">مشروع</span>' : ''}</h4>
        <p>${esc(l.goal || '')}</p></div>
        <div class="crumb" style="display:flex;gap:8px;align-items:center">${hasPractice(l) ? `<span data-practice="${esc(l.id)}" title="اتمرن على الدرس ده" style="cursor:pointer;font-size:15px">✏️</span>` : ''}<span>${l.minutes}د</span></div>
      </a>`;
    }).join('')}
  </div>` + footer();
  $$('[data-practice]').forEach((b) => {
    b.onclick = (e) => { e.preventDefault(); e.stopPropagation(); location.hash = '#/practice/' + b.getAttribute('data-practice'); };
  });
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
function hasPractice(l) { return !!(l && (l.task || (l.checks && l.checks.length))); }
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
  if (!hasPractice(L)) {
    /* درس شرح من غير تمرين كود — منعرضش محرر فاضي */
    $('#app').innerHTML = `
    <div class="lesson-head">
      <span class="pill">${esc(L.trackTitle)}</span>
      <span class="pill">⏱ ${L.minutes} دقايق</span>
      ${done ? '<span class="pill ok">✓ مكتمل</span>' : '<span class="pill">جديد</span>'}
      <a href="#/track/${L.track}" class="pill" style="margin-inline-start:auto">كل دروس ${esc(L.trackTitle)}</a>
    </div>
    <h1 class="lesson-title">${esc(L.title)}</h1>
    <p class="lesson-goal">${esc(L.goal || '')}</p>
    <div class="card prose">
      ${(L.blocks || []).map(blockHTML).join('')}
      <div class="callout tip" style="margin-top:16px"><span class="ci">▸</span><div><b>الدرس ده شرح.</b> مفيش تمرين كود مخصوص عليه — الشرح التفاعلي فيه المشاهد والصوت، ومساحة التجربة مفتوحة لو عايز تكتب كود.</div></div>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px">
      <a class="btn btn-primary btn-sm" href="#/lesson/${esc(L.id)}">▶ الشرح التفاعلي</a>
      ${next ? `<a class="btn btn-ghost btn-sm" href="#/lesson/${esc(next.id)}">التالي: ${esc(next.title)} ←</a>` : ''}
      <a class="btn btn-ghost btn-sm" href="#/playground">مساحة التجربة</a>
    </div>` + footer();
    return;
  }
  $('#app').innerHTML = `
  <div class="lesson-head">
    <span class="pill">${esc(L.trackTitle)}</span>
    <span class="pill">⏱ ${L.minutes} دقايق</span>
    ${done ? '<span class="pill ok">✓ مكتمل</span>' : '<span class="pill">جديد</span>'}
    ${L.kind === 'project' ? '<span class="pill warn">مشروع</span>' : ''}
    <a href="#/lesson/${esc(L.id)}" class="pill" style="margin-inline-start:auto" title="المشاهد والشرح والصوت">▶ الشرح التفاعلي</a>
    <a href="#/track/${L.track}" class="pill">كل دروس ${esc(L.trackTitle)}</a>
  </div>
  <h1 class="lesson-title">${esc(L.title)}</h1>
  <p class="lesson-goal">${esc(L.goal || '')}</p>
  <div class="workbench">
    <div class="card prose" id="lessonProse">
      ${(L.blocks || []).map(blockHTML).join('')}
      <div class="callout tip" style="margin-top:16px"><span class="ci">▸</span><div><b>المطلوب منك:</b> ${L.task}</div></div>
      ${(L.checks || []).length ? `<div class="callout" style="margin-top:10px"><span class="ci">✓</span><div><b>هيتحقق منك على ${String((L.checks || []).length).replace(/[0-9]/g, (x) => '٠١٢٣٤٥٦٧٨٩'[Number(x)])} حاجات:</b><ul style="margin:6px 0 0;padding-inline-start:18px">${(L.checks || []).map((c) => `<li>${esc(c.label)}</li>`).join('')}</ul></div></div>` : ''}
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
    /* المحرر الاحتياطي قبل ما CodeMirror يوصل — بنفس ستايل المحرر الغامق */
    try { ta.style.cssText = 'width:100%;background:#0a0a14;color:#e6e2ff;border:0;padding:14px;font-family:var(--mono);direction:ltr'; ta.style.height = cmH + 'px'; } catch (e) { }
    ta.addEventListener('input', function () { S.code[L.id] = ta.value; save(); });
    /* CM loads on demand: mount into this same textarea when it lands, without re-rendering the page */
    var wantId = L.id;
    window.__mcMountCM = function () {
      if (!window.CodeMirror || CM) return;
      var hh = location.hash || '';
      if (hh.indexOf('#/lesson/' + wantId) !== 0 && hh.indexOf('#/practice/' + wantId) !== 0 && hh.indexOf('#/playground') !== 0) return;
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
    } else if (mode === 'cpp' || mode === 'text') {
      /* C++ مش بيتنفّذ في المتصفح: بنفحص الكود نصيًا على اللي مطلوب */
      results = (L.checks || []).map((c) => {
        const missing = (c.must || []).filter((p) => !new RegExp(p, 'm').test(code));
        const banned = (c.not || []).filter((p) => new RegExp(p, 'm').test(code));
        const ok = missing.length === 0 && banned.length === 0;
        return { label: c.label, ok, msg: ok ? '' : (missing.length ? ('ناقص في كودك: ' + missing.join(' / ')) : ('شيل من كودك: ' + banned.join(' / '))) };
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
        /* رقم السيرفر مرجعي، بس منخليش الـXP المحلي يرجع لورا (كان بيمسح XP الدرس اللي لسه اتاخد) */
        if (r.user && typeof r.user.xp === 'number' && r.user.xp > (S.xp || 0)) { S.xp = r.user.xp; save(); paintStats(); }
        if (r.xp_awarded) toast('+' + r.xp_awarded + ' XP على السيرفر', 'ok');
      }).catch(() => { });
      addXp(L.xp || 25, window.innerWidth / 2, window.innerHeight * 0.4);
      touchDay();
      toast('درس مكتمل ✓', 'ok');
      paintStats();
    }
    /* اللينك بيتظبط في الحالتين: درس جديد أو درس متكرر — قبل كده كان بيموت لو الدرس متسجل خلاص */
    const g = $('#goNext');
    if (g) g.onclick = (e) => {
      e.preventDefault();
      const list = ALL();
      const nx = list[list.findIndex((l) => l.id === L.id) + 1];
      if (!nx) { location.hash = '#/exam'; return; }
      /* لو إحنا في التمرين: كمّل على تمرين الدرس اللي بعده لو ليه تمرين */
      const inPractice = location.hash.indexOf('#/practice/') === 0;
      location.hash = (inPractice && hasPractice(nx)) ? ('#/practice/' + nx.id) : ('#/lesson/' + nx.id);
    };
  } else {
    v.className = 'verdict lose show';
    const fail = results.filter((r) => !r.ok).length;
    const tries = (S.tries[L.id] || 0) + 1;
    const inPractice = location.hash.indexOf('#/practice/') === 0;
    v.innerHTML = `فيه ${fail} شرط محتاج تعديل. بص على الشرط الأحمر فوق، وعدّل الكود وجرب تاني.` +
      `<div style="margin-top:6px;font-size:12.5px;opacity:.85">المحاولة رقم ${tries}` +
      (inPractice ? ' · <a href="#/lesson/' + esc(L.id) + '" style="color:#fff;text-decoration:underline">راجع الشرح</a>' : '') +
      '</div>' +
      (tries >= 3 && L.solution ? '<div style="margin-top:8px"><button class="btn btn-sm btn-ghost" id="solNow">مش عارف تعملها؟ شوف الحل</button></div>' : '');
    S.tries[L.id] = tries; save();
    const solBtn = document.getElementById('solNow');
    if (solBtn) solBtn.onclick = () => { setCode(L.solution); toast('الحل اتحط في المحرر — اقراه سطر سطر وبعدين جرّب تكتبه لوحدك', 'ok'); };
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
          try {
            if (typeof c.fn === 'function') { const r = c.fn(ctx); return r === true ? { label: c.label, ok: true } : { label: c.label, ok: false, msg: typeof r === 'string' ? r : 'الشرط مش متحقق' }; }
            /* فحص DOM بمواصفات جاهزة (من غير eval — الـCSP بيمنعه) */
            if (c.dom && typeof c.dom === 'object') {
              const d = c.dom, doc = f.contentDocument;
              let ok = false, why = 'الشرط مش متحقق';
              try {
                if (d.exists != null) { ok = !!doc.querySelector(d.exists); why = 'محتاج عنصر ' + d.exists; }
                else if (d.count != null) { const n = doc.querySelectorAll(d.sel || '*').length; ok = n === d.count; why = 'لقيت ' + n + ' والمطلوب ' + d.count + ' من ' + (d.sel || '*'); }
                else if (d.text != null) { const el = doc.querySelector(d.sel || '*'); const t = el ? el.textContent.replace(/\s+/g, ' ').trim() : ''; ok = !!el && t === d.text; why = 'النص كان «' + t + '» والمطلوب «' + d.text + '»'; }
                else if (d.attr != null) { const el = doc.querySelector(d.sel || '*'); const v = el ? el.getAttribute(d.attr) : null; ok = !!el && v === d.value; why = 'الخاصية ' + d.attr + ' كانت ' + v; }
                else if (d.style != null) {
                  const el = doc.querySelector(d.sel || '*');
                  const cs = el ? f.contentWindow.getComputedStyle(el) : null;
                  const v = cs ? String(cs.getPropertyValue(d.style)).trim().toLowerCase() : '';
                  const want = String(d.value == null ? '' : d.value).trim().toLowerCase();
                  if (d.parts != null) { const n = v ? v.trim().split(/\s+/).length : 0; ok = !!el && n === d.parts; why = 'عدد القيم كان ' + n + ' والمطلوب ' + d.parts; }
                  else { ok = !!el && (d.includes ? v.indexOf(want) > -1 : v === want); why = 'الستايل ' + d.style + ' كان «' + v + '» والمطلوب «' + want + '»'; }
                }
              } catch (e) { ok = false; why = 'مش قادر أفحص: ' + (e.message || e); }
              return { label: c.label, ok, msg: ok ? '' : why };
            }
            /* فحص نصي على الكود (must / any / not) */
            if (c.must || c.any || c.not) {
              const missing = (c.must || []).filter((p) => !new RegExp(p, 'im').test(code));
              const anyOk = !c.any || c.any.some((p) => new RegExp(p, 'im').test(code));
              const banned = (c.not || []).filter((p) => new RegExp(p, 'im').test(code));
              const ok = missing.length === 0 && anyOk && banned.length === 0;
              return { label: c.label, ok, msg: ok ? '' : (missing.length ? ('ناقص: ' + missing.join(' / ')) : (banned.length ? ('شيل: ' + banned.join(' / ')) : 'الشرط مش متحقق')) };
            }
            return { label: c.label, ok: false, msg: 'الفحص مش معرّف للدرس ده' };
          } catch (e) { return { label: c.label, ok: false, msg: 'حصل خطأ في الصفحة: ' + (e.message || e) }; }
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
  ${(() => {
    /* تمارين جربتها ولسه مخلصتهاش — عشان ترجع لها بسرعة */
    const stuck = ALL().filter((l) => S.tries[l.id] && !S.done[l.id]).sort((a, b) => S.tries[b.id] - S.tries[a.id]).slice(0, 6);
    if (!stuck.length) return '';
    return `<div class="card" style="margin-top:14px">
      <div class="crumb">تمارين محتاجة مراجعة</div>
      <p style="color:var(--muted);font-size:13px;margin:6px 0 10px">جربتها ومخلصتهاش — ارجع لها لما تكون فاضي الذهن.</p>
      <div class="grid" style="gap:8px">
        ${stuck.map((l) => `<a class="btn btn-ghost btn-sm" style="justify-content:space-between;text-align:start" href="#/practice/${esc(l.id)}"><span>${esc(l.title)}</span><span class="crumb">${S.tries[l.id]} محاولة · ${esc(l.trackTitle)}</span></a>`).join('')}
      </div></div>`;
  })()}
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


/* ===== exam-admin.js?v=mc18e2 ===== */
/* MAHMOUD CODE — module 20: admin exam editor (create / edit exams, questions, answers, explanations) */
(function () {
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  var cur = null;          /* { id, exam, msg, busy } */
  var mountedAt = 0;

  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function app() { return document.getElementById('app'); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function isAdmin() { return (window.mcRole && window.mcRole()) === 'admin'; }
  function hash() { return (location.hash || '').slice(2).split('?')[0]; }

  async function api(path, opts) {
    opts = opts || {};
    var r = await fetch(API + path, {
      method: opts.method || 'GET',
      headers: Object.assign({ 'content-type': 'application/json' }, token() ? { authorization: 'Bearer ' + token() } : {}),
      body: opts.body ? JSON.stringify(opts.body) : undefined
    });
    var j = {};
    try { j = await r.json(); } catch (e) { j = {}; }
    if (!r.ok || j.ok === false) {
      var m = (j && j.error && j.error.message) || (j && j.error && j.error.code) || ('HTTP ' + r.status);
      var err = new Error(m);
      err.status = r.status;
      err.code = j && j.error && j.error.code;
      throw err;
    }
    return j;
  }

  function blankQuestion() {
    return { text: '', options: ['', ''], correct_index: 0, explain: '' };
  }
  function blankExam() {
    return { slug: '', title: '', track_id: '', minutes: 20, questions: [blankQuestion()] };
  }
  function slugify(t) {
    return String(t || '').toLowerCase().trim().replace(/[^a-z0-9\u0600-\u06FF]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
  }

  /* ---------------- list patching ---------------- */
  function paintList() {
    if (!isAdmin()) return;
    if (cur) return;                                  /* editor open */
    var h = hash();
    if (h !== 'admin-content') return;
    var box = document.getElementById('acBox');
    if (!box) return;
    var exBtn = document.querySelector('[data-tab="exams"]');
    if (!exBtn || !exBtn.className.match('btn-primary')) return;   /* exams tab not active */
    if (!document.getElementById('mcExamBar')) {
      var bar = document.createElement('div');
      bar.id = 'mcExamBar';
      bar.style.cssText = 'display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:10px 12px;border-bottom:1px solid var(--line)';
      bar.innerHTML = '<button class="btn btn-primary btn-sm" id="mcExamNew">اختبار جديد</button>' +
        '<span class="crumb">اضغط «تعديل» على أي اختبار لتغيير أسئلته والإجابة الصح</span>';
      var card = box.querySelector('.card') || box;
      card.insertBefore(bar, card.firstChild);
      bar.querySelector('#mcExamNew').onclick = function () { openEditor(null); };
    }
    box.querySelectorAll('[data-ex]').forEach(function (b) {
      var row = b.parentNode;
      if (!row || row.querySelector('[data-mc-edit]')) return;
      var eb = document.createElement('button');
      eb.className = 'btn btn-primary btn-sm';
      eb.setAttribute('data-mc-edit', '1');
      eb.textContent = 'تعديل';
      eb.onclick = function () { openEditor(b.dataset.ex); };
      row.insertBefore(eb, b);
    });
  }

  /* ---------------- editor ---------------- */
  function openEditor(id) {
    cur = { id: id || null, exam: blankExam(), msg: '', busy: false, tracks: [] };
    drawEditor('بجيب الاختبار…');
    loadEditor(id);
  }

  async function loadEditor(id) {
    var tracks = [];
    try {
      var t = await api('/skills/tree');
      tracks = (t.tracks || []).map(function (x) { return { id: x.id, title: x.title || x.id }; });
    } catch (e) { tracks = []; }
    if (!cur) return;
    cur.tracks = tracks;
    if (!id) { drawEditor(); return; }
    try {
      var j = await api('/admin/exams/' + encodeURIComponent(id));
      var x = j.exam || {};
      cur.exam = {
        slug: x.slug || '',
        title: x.title || '',
        track_id: x.track_id || '',
        minutes: x.minutes || 20,
        questions: (x.questions || []).map(function (q) {
          return {
            text: q.text || '',
            options: (q.options || []).slice(),
            correct_index: typeof q.correct_index === 'number' ? q.correct_index : 0,
            explain: q.explain || ''
          };
        })
      };
      if (!cur.exam.questions.length) cur.exam.questions = [blankQuestion()];
      drawEditor();
    } catch (e) {
      drawEditor('مش قادر أجيب الاختبار: ' + (e.message || ''));
    }
  }

  function collect() {
    var root = document.getElementById('mcExForm');
    if (!root || !cur) return;
    cur.exam.title = (root.querySelector('#mcTitle') || {}).value || '';
    cur.exam.slug = (root.querySelector('#mcSlug') || {}).value || '';
    cur.exam.track_id = (root.querySelector('#mcTrack') || {}).value || '';
    cur.exam.minutes = Number((root.querySelector('#mcMin') || {}).value || 0);
    root.querySelectorAll('[data-q]').forEach(function (card, i) {
      var q = cur.exam.questions[i];
      if (!q) return;
      q.text = (card.querySelector('[data-qtext]') || {}).value || '';
      q.explain = (card.querySelector('[data-qexp]') || {}).value || '';
      var opts = [];
      card.querySelectorAll('[data-opt]').forEach(function (inp, k) {
        opts.push(inp.value);
        if (inp.checked) q.correct_index = k;
      });
      card.querySelectorAll('[data-optval]').forEach(function (inp, k) { opts[k] = inp.value; });
      q.options = opts;
    });
  }

  function drawEditor(err) {
    if (!cur) return;
    var e = cur.exam;
    var tracks = cur.tracks || [];
    var dl = tracks.length ? '<datalist id="mcTracks">' + tracks.map(function (t) { return '<option value="' + esc(t.id) + '">' + esc(t.title) + '</option>'; }).join('') + '</datalist>' : '';
    var html = '<section class="sec" style="padding-top:10px"><div class="sec-head"><div><h2>' + (cur.id ? 'تعديل اختبار' : 'اختبار جديد') + '</h2>' +
      '<p>' + (cur.id ? 'الأسئلة والإجابة الصح والشرح — والحفظ بيحدّث الاختبار للطلاب فورًا.' : 'اكتب الاختبار وأسئلته، وحدّد الإجابة الصح لكل سؤال.') + '</p></div>' +
      '<div style="display:flex;gap:8px"><button class="btn btn-ghost btn-sm" id="mcBack">رجوع</button>' +
      '<button class="btn btn-primary btn-sm" id="mcSave">حفظ</button></div></div>' +
      (err ? '<div class="card" style="color:#f87171;margin-bottom:12px">' + esc(err) + '</div>' : '') +
      '<div id="mcExForm">' +
      '<div class="card" style="margin-bottom:14px">' +
      '<label class="field"><span>عنوان الاختبار</span><input id="mcTitle" value="' + esc(e.title) + '" placeholder="مثال: HTML — أساسيات الصفحة"></label>' +
      '<div class="grid g3" style="gap:10px">' +
      '<label class="field"><span>المعرّف (slug)</span><input id="mcSlug" value="' + esc(e.slug) + '" dir="ltr" placeholder="html-basics-1"></label>' +
      '<label class="field"><span>المسار (track)</span><input id="mcTrack" list="mcTracks" value="' + esc(e.track_id) + '" dir="ltr" placeholder="html"></label>' +
      '<label class="field"><span>الدقائق</span><input id="mcMin" type="number" min="1" value="' + (e.minutes || 20) + '"></label></div>' + dl + '</div>' +
      e.questions.map(questionCard).join('') +
      '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:4px 0 18px">' +
      '<button class="btn btn-ghost btn-sm" id="mcAddQ">+ إضافة سؤال</button>' +
      '<button class="btn btn-primary btn-sm" id="mcSave2">حفظ الاختبار</button>' +
      (cur.id ? '<button class="btn btn-ghost btn-sm" id="mcDel" style="color:#f87171;margin-inline-start:auto">حذف الاختبار</button>' : '') +
      '<span id="mcMsg" style="font-size:13px;color:' + (cur.msg.indexOf('✓') >= 0 ? '#4ade80' : '#f87171') + '">' + esc(cur.msg) + '</span></div>' +
      '</div></section>';
    app().innerHTML = html;
    document.getElementById('mcBack').onclick = function () { backToList(); };
    document.getElementById('mcSave').onclick = function () { save(); };
    document.getElementById('mcSave2').onclick = function () { save(); };
    var addQ = document.getElementById('mcAddQ');
    if (addQ) addQ.onclick = function () { collect(); cur.exam.questions.push(blankQuestion()); drawEditor(); };
    var del = document.getElementById('mcDel');
    if (del) del.onclick = function () { removeExam(); };
    document.querySelectorAll('[data-qdel]').forEach(function (b) {
      b.onclick = function () { collect(); cur.exam.questions.splice(Number(b.dataset.qdel), 1); if (!cur.exam.questions.length) cur.exam.questions.push(blankQuestion()); drawEditor(); };
    });
    document.querySelectorAll('[data-qup]').forEach(function (b) {
      b.onclick = function () { moveQ(Number(b.dataset.qup), -1); };
    });
    document.querySelectorAll('[data-qdn]').forEach(function (b) {
      b.onclick = function () { moveQ(Number(b.dataset.qdn), 1); };
    });
    document.querySelectorAll('[data-optadd]').forEach(function (b) {
      b.onclick = function () {
        collect();
        var q = cur.exam.questions[Number(b.dataset.optadd)];
        if (q.options.length >= 8) { cur.msg = 'الحد الأقصى ٨ اختيارات للسؤال.'; drawEditor(); return; }
        q.options.push('');
        drawEditor();
      };
    });
    document.querySelectorAll('[data-optdel]').forEach(function (b) {
      b.onclick = function () {
        collect();
        var parts = b.dataset.optdel.split(':');
        var q = cur.exam.questions[Number(parts[0])];
        if (!q || q.options.length <= 2) { cur.msg = 'السؤال لازم يكون فيه اختيارين على الأقل.'; drawEditor(); return; }
        q.options.splice(Number(parts[1]), 1);
        if (q.correct_index >= q.options.length) q.correct_index = 0;
        drawEditor();
      };
    });
    var title = document.getElementById('mcTitle');
    var slug = document.getElementById('mcSlug');
    if (title && slug) title.onblur = function () { if (!slug.value.trim() && title.value.trim()) slug.value = slugify(title.value); };
  }

  function questionCard(q, i) {
    return '<div class="card" data-q="' + i + '" style="margin-bottom:12px">' +
      '<div style="display:flex;gap:8px;align-items:center;margin-bottom:8px;flex-wrap:wrap">' +
      '<b style="font-size:14px">سؤال ' + (i + 1) + '</b>' +
      '<span class="crumb">اختار الإجابة الصح بالدايرة</span>' +
      '<span style="margin-inline-start:auto;display:flex;gap:6px">' +
      '<button class="btn btn-ghost btn-sm" data-qup="' + i + '" title="فوق">↑</button>' +
      '<button class="btn btn-ghost btn-sm" data-qdn="' + i + '" title="تحت">↓</button>' +
      '<button class="btn btn-ghost btn-sm" data-qdel="' + i + '" style="color:#f87171">حذف</button></span></div>' +
      '<label class="field"><span>نص السؤال</span><textarea data-qtext rows="2" style="width:100%;background:#0a0a14;border:1px solid var(--line);border-radius:10px;padding:10px;color:#eee;font-family:inherit">' + esc(q.text) + '</textarea></label>' +
      '<div style="margin:10px 0 4px;font-size:12.5px;color:var(--muted)">الاختيارات</div>' +
      q.options.map(function (o, k) {
        return '<div style="display:flex;gap:8px;align-items:center;margin-bottom:6px">' +
          '<input type="radio" name="correct_' + i + '" data-opt="' + k + '" ' + (k === q.correct_index ? 'checked' : '') + ' title="الإجابة الصح">' +
          '<input data-optval="' + k + '" value="' + esc(o) + '" dir="auto" style="flex:1;background:#0a0a14;border:1px solid var(--line);border-radius:9px;padding:8px;color:#eee">' +
          '<button class="btn btn-ghost btn-sm" data-optdel="' + i + ':' + k + '" title="احذف الاختيار">✕</button></div>';
      }).join('') +
      '<button class="btn btn-ghost btn-sm" data-optadd="' + i + '">+ اختيار</button>' +
      '<label class="field" style="margin-top:10px"><span>شرح الإجابة (يظهر للطالب بعد التسليم)</span>' +
      '<textarea data-qexp rows="2" style="width:100%;background:#0a0a14;border:1px solid var(--line);border-radius:10px;padding:10px;color:#eee;font-family:inherit">' + esc(q.explain) + '</textarea></label></div>';
  }

  function moveQ(i, dir) {
    collect();
    var j = i + dir;
    if (j < 0 || j >= cur.exam.questions.length) return;
    var q = cur.exam.questions[i];
    cur.exam.questions[i] = cur.exam.questions[j];
    cur.exam.questions[j] = q;
    drawEditor();
  }

  function validate(e) {
    if (!String(e.title || '').trim()) return 'اكتب عنوان الاختبار.';
    if (!String(e.slug || '').trim()) return 'اكتب معرّف الاختبار (slug) بالإنجليزي.';
    if (!/^[a-z0-9][a-z0-9-]*$/.test(e.slug)) return 'المعرّف لازم حروف إنجليزي صغيرة وأرقام وشرطات بس.';
    if (!e.questions.length) return 'الاختبار لازم يكون فيه سؤال واحد على الأقل.';
    for (var i = 0; i < e.questions.length; i++) {
      var q = e.questions[i];
      if (!String(q.text || '').trim()) return 'سؤال ' + (i + 1) + ': اكتب نص السؤال.';
      var opts = (q.options || []).map(function (o) { return String(o || '').trim(); });
      var filled = opts.filter(function (o) { return o; });
      if (opts.length < 2) return 'سؤال ' + (i + 1) + ': لازم اختيارين على الأقل.';
      if (filled.length !== opts.length) return 'سؤال ' + (i + 1) + ': فيه اختيار فاضي — اكتبه أو احذفه.';
      if (q.correct_index < 0 || q.correct_index >= opts.length) return 'سؤال ' + (i + 1) + ': حدّد الإجابة الصح.';
      var same = opts.filter(function (o) { return o === opts[q.correct_index]; }).length;
      if (same > 1) return 'سؤال ' + (i + 1) + ': فيه اختيارين بنفس النص — خليهم مختلفين.';
    }
    return '';
  }

  async function save() {
    collect();
    if (cur.busy) return;
    var e = cur.exam;
    e.questions = e.questions.map(function (q) {
      return { text: String(q.text || '').trim(), options: q.options.map(function (o) { return String(o || '').trim(); }), correct_index: q.correct_index, explain: String(q.explain || '').trim() };
    });
    var bad = validate(e);
    if (bad) { cur.msg = bad; drawEditor(); return; }
    cur.busy = true;
    cur.msg = 'بحفظ…';
    drawEditor();
    var body = { slug: e.slug, title: e.title.trim(), track_id: e.track_id || null, minutes: Number(e.minutes) || 20, questions: e.questions };
    try {
      if (cur.id) {
        await api('/admin/exams/' + encodeURIComponent(cur.id), { method: 'PATCH', body: body });
        cur.msg = '✓ اتحفظ — التعديل ظاهر للطلاب.';
      } else {
        var r = await api('/admin/exams', { method: 'POST', body: body });
        var created = (r && (r.exam && r.exam.id)) || (r && r.id) || '';
        if (created) cur.id = created;
        cur.msg = '✓ الاختبار اتعمل ونشر — ظاهر للطلاب دلوقتي.';
      }
    } catch (err) {
      cur.msg = 'مش قادر أحفظ: ' + (err.code === 'slug_taken' ? 'المعرّف ده مستخدم قبل كده' : (err.message || ''));
    }
    cur.busy = false;
    drawEditor();
  }

  async function removeExam() {
    if (!cur || !cur.id) return;
    if (!confirm('حذف الاختبار ده نهائي؟ الطلاب مش هيشوفوه تاني.')) return;
    cur.busy = true;
    try {
      await api('/admin/exams/' + encodeURIComponent(cur.id), { method: 'DELETE' });
      cur = null;
      backToList();
      return;
    } catch (e) {
      cur.busy = false;
      cur.msg = 'مش قادر أحذف: ' + (e.message || '');
      drawEditor();
    }
  }

  function backToList() {
    cur = null;
    mountedAt = 0;
    location.hash = '#/admin-content?r=' + Date.now();
    var tries = 0;
    var t = setInterval(function () {
      tries++;
      var tabBtn = document.querySelector('[data-tab="exams"]');
      if (tabBtn && !/btn-primary/.test(tabBtn.className)) tabBtn.click();
      paintList();
      if (document.getElementById('mcExamBar') || tries > 30) clearInterval(t);
    }, 200);
  }

  /* ---------------- mounting ---------------- */
  function tick() { if (cur && !document.getElementById('mcExForm')) cur = null;
    if (cur) return;
    paintList();
  }
  window.addEventListener('hashchange', function () { setTimeout(tick, 500); setTimeout(tick, 1400); });
  setInterval(tick, 900);
  window.__mcExamEditor = { open: openEditor, list: paintList };
})();


/* ===== exams-student.js ===== */
/* MAHMOUD CODE — module 21: student exams (list, take, timer, submit, review) */
(function () {
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  var st = { id: '', exam: null, answers: [], idx: 0, endsAt: 0, timer: null, submitted: false, loading: false, track: '' };

  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function app() { return document.getElementById('app'); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function hash() { return (location.hash || '').slice(2).split('?')[0]; }
  function page() { return hash().split('/')[0]; }
  function arg() { return hash().split('/')[1] || ''; }
  function toast(m, k) { if (window.toast) window.toast(m, k); }

  /* أي فشل شبكة أو سيرفر يتحوّل لرسالة عربي مفهومة — ممنوع "Failed to fetch" توصل للطالب */
  function friendly(e) {
    var m = (e && e.message) || '';
    if (!e || e.status === 0 || /failed to fetch|networkerror|load failed|network request failed/i.test(m)) return 'مش قادر أوصل للسيرفر. اتأكد من النت وجرّب تاني.';
    if (e.status === 401 || e.code === 'unauthorized') return 'جلستك انتهت — سجّل دخول تاني.';
    if (e.status === 429 || e.code === 'rate_limited') return 'وصلت لحد المحاولات — جرّب تاني بعد شوية.';
    if (e.status >= 500) return 'السيرفر مش متاح دلوقتي — جرّب تاني بعد لحظة.';
    if (/^HTTP \d+$/.test(m)) return 'حصلت مشكلة في السيرفر — جرّب تاني.';
    return m || 'حصلت مشكلة — جرّب تاني.';
  }

  /* نسبة النجاح بتيجي من السيرفر لو موجودة؛ 80٪ مجرد fallback لو الـAPI مبعتش حقل */
  function passPct(exam) {
    var x = exam || {};
    var v = x.pass_percent != null ? x.pass_percent : (x.passing_score != null ? x.passing_score : (x.pass_mark != null ? x.pass_mark : null));
    var n = Number(v);
    return (isFinite(n) && n > 0) ? n : 80;
  }

  /* حماية من الدبل-كليك: نفس طلب الـPOST مبيتبعتش مرتين وهو في الطريق */
  var __inflight = {};
  async function api(path, opts) {
    opts = opts || {};
    var post = String(opts.method || 'GET').toUpperCase() === 'POST';
    var k = post ? (path + '|' + (opts.body ? JSON.stringify(opts.body) : '')) : '';
    if (post && __inflight[k]) { var de = new Error('الطلب ده اتبعت خلاص — استنى رد السيرفر لحظة.'); de.code = 'duplicate_inflight'; throw de; }
    if (post) __inflight[k] = 1;
    try { return await apiRaw(path, opts); } finally { if (post) delete __inflight[k]; }
  }
  async function apiRaw(path, opts) {
    opts = opts || {};
    var r = await fetch(API + path, {
      method: opts.method || 'GET',
      headers: Object.assign({ 'content-type': 'application/json' }, token() ? { authorization: 'Bearer ' + token() } : {}),
      body: opts.body ? JSON.stringify(opts.body) : undefined
    });
    var j = {};
    try { j = await r.json(); } catch (e) { j = {}; }
    if (!r.ok || j.ok === false) {
      var e = new Error((j && j.error && j.error.message) || (j && j.error && j.error.code) || ('HTTP ' + r.status));
      e.status = r.status;
      e.code = j && j.error && j.error.code;
      throw e;
    }
    return j;
  }

  function shell(inner, title, sub, actions) {
    var a = app();
    if (!a) return null;
    a.innerHTML = '<section class="sec" style="padding-top:10px"><div class="sec-head"><div><h2>' + esc(title) + '</h2><p>' + esc(sub || '') + '</p></div>' + (actions || '') + '</div>' + inner + '</section>';
    return a;
  }

  /* ---------------- list ---------------- */
  async function renderList() {
    st.id = ''; st.exam = null; st.submitted = false;
    if (st.timer) { clearInterval(st.timer); st.timer = null; }
    if (!token()) {
      shell('<div class="card" style="text-align:center;padding:34px"><h3>لازم تسجل دخول</h3><p style="color:var(--muted)">الاختبارات بتفتح بعد تسجيل الدخول عشان نصحّح ونحفظ نتيجتك.</p><a class="btn btn-primary btn-sm" href="#/account">تسجيل الدخول</a></div>', 'الاختبارات', 'اختبارات قصيرة على كل مسار — بتتصحح على السيرفر.');
      return;
    }
    var a = shell('<div class="card">بجيب الاختبارات…</div>', 'الاختبارات', 'اختبارات قصيرة على كل مسار — بتتصحح على السيرفر.', '<a class="btn btn-ghost btn-sm" href="#/roadmap">المسارات</a>');
    if (!a) return;
    var j;
    try { j = await api('/exams?limit=50&offset=0' + (st.track ? '&track=' + encodeURIComponent(st.track) : '')); }
    catch (e) {
      a.innerHTML = '<section class="sec" style="padding-top:10px"><div class="card" style="text-align:center;padding:30px">' +
        '<h3 style="margin:0">' + esc(friendly(e)) + '</h3>' +
        '<p style="color:var(--muted);margin:8px 0 16px">الاختبارات محتاجة اتصال بالسيرفر عشان نعرف المتاح والنتايج.</p>' +
        '<button class="btn btn-primary btn-sm" data-ere="1">جرّب تاني</button>' +
        (e.code === 'unauthorized' ? ' <a class="btn btn-ghost btn-sm" href="#/account">تسجيل الدخول</a>' : '') +
        '</div></section>';
      var rb = a.querySelector('[data-ere]');
      if (rb) rb.addEventListener('click', function () { rb.disabled = true; rb.textContent = 'بجيب…'; renderList(); });
      return;
    }
    var rows = j.exams || [];
    idsCache = { at: Date.now(), ids: rows.map(function (x) { return x.id; }) };
    var tracks = [];
    rows.forEach(function (x) { if (x.track_id && tracks.indexOf(x.track_id) < 0) tracks.push(x.track_id); });
    var chips = '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px">' +
      '<button class="btn btn-sm ' + (st.track ? 'btn-ghost' : 'btn-primary') + '" data-tr="">الكل</button>' +
      tracks.map(function (t) { return '<button class="btn btn-sm ' + (st.track === t ? 'btn-primary' : 'btn-ghost') + '" data-tr="' + esc(t) + '">' + esc(t) + '</button>'; }).join('') + '</div>';
    var body = rows.length ? rows.map(function (x) {
      return '<div class="card" style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-bottom:10px">' +
        '<div style="flex:1;min-width:180px"><div style="font-size:15px;font-weight:700">' + esc(x.title) + '</div>' +
        '<div class="crumb">' + esc(x.track_id || 'عام') + ' · ' + (x.questions_count || 0) + ' سؤال · ' + (x.minutes || 0) + ' دقيقة</div></div>' +
        '<a class="btn btn-primary btn-sm" href="#/exams/' + esc(x.id) + '">ابدأ الاختبار</a></div>';
    }).join('') : '<div class="card" style="text-align:center;padding:34px"><h3>مفيش اختبارات متاحة</h3><p style="color:var(--muted);margin:6px 0 0">' + (st.track ? 'مفيش اختبارات على المسار ده لسه — جرّب «الكل».' : 'لسه مفيش اختبارات منشورة. ارجع قريب.') + '</p></div>';
    a.innerHTML = '<section class="sec" style="padding-top:10px"><div class="sec-head"><div><h2>الاختبارات</h2><p>اختبارات قصيرة على كل مسار — بتتصحح على السيرفر.</p></div><a class="btn btn-ghost btn-sm" href="#/roadmap">المسارات</a></div>' + chips + body + '</section>';
    a.querySelectorAll('[data-tr]').forEach(function (b) {
      b.onclick = function () { st.track = b.dataset.tr; renderList(); };
    });
  }

  /* ---------------- open one exam ---------------- */
  var badIds = {};
  var idsCache = { at: 0, ids: null };
  var opening = '';

  function notFoundCard() {
    shell('<div class="card" style="text-align:center;padding:30px"><h3>الاختبار ده مش موجود.</h3>' +
      '<p style="color:var(--muted);margin:6px 0 14px">يمكن اللينك قديم أو الاختبار اتشال.</p>' +
      '<a class="btn btn-primary btn-sm" href="#/exams">كل الاختبارات</a></div>', 'الاختبار', '');
  }

  async function knownIds() {
    if (idsCache.ids && Date.now() - idsCache.at < 60000) return idsCache.ids;
    try {
      var j = await api('/exams?limit=100');
      var rows = j.exams || [];
      idsCache = { at: Date.now(), ids: rows.map(function (x) { return x.id; }) };
    } catch (e) { idsCache = { at: Date.now(), ids: null }; }
    return idsCache.ids;
  }

  async function openExam(id) {
    if (st.id === id && st.exam && !st.submitted) { if (st.endsAt > Date.now()) drawQuestion(); else drawStart(); return; }
    if (badIds[id]) { st.id = id; st.exam = null; notFoundCard(); return; }
    if (opening === id) return;
    opening = id;
    st.id = id; st.exam = null; st.answers = []; st.idx = 0; st.submitted = false; st.endsAt = 0;
    if (st.timer) { clearInterval(st.timer); st.timer = null; }
    shell('<div class="card">بجيب الاختبار…</div>', 'الاختبار', '');
    var j;
    var ids = await knownIds();
    if (ids && ids.indexOf(id) < 0) { opening = ''; badIds[id] = 1; notFoundCard(); return; }
    try { j = await api('/exams/' + encodeURIComponent(id)); }
    catch (e) {
      opening = '';
      if (e.code === 'exam_not_found') { badIds[id] = 1; notFoundCard(); return; }
      if (e.status === 429 || e.code === 'rate_limited') { shell('<div class="card" style="text-align:center;padding:30px"><h3>وصلت لحد ٥ محاولات النهاردة</h3><p style="color:var(--muted);margin:6px 0 14px">جرّب تاني بكرة، أو راجع دروس المسار الأول.</p><a class="btn btn-ghost btn-sm" href="#/exams">رجوع للاختبارات</a></div>', 'الاختبار', ''); return; }
      var msg = e.code === 'exam_empty' ? 'الاختبار ده لسه من غير أسئلة.' : friendly(e);
      var ca = shell('<div class="card" style="text-align:center;padding:30px"><h3 style="margin:0">' + esc(msg) + '</h3>' +
        '<p style="color:var(--muted);margin:8px 0 16px">الاختبار مش هيتفتح غير لما الاتصال يرجع.</p>' +
        '<button class="btn btn-primary btn-sm" data-ore="1">جرّب تاني</button> <a class="btn btn-ghost btn-sm" href="#/exams">رجوع للاختبارات</a></div>', 'الاختبار', '');
      var orb = ca && ca.querySelector('[data-ore]');
      if (orb) orb.addEventListener('click', function () { orb.disabled = true; orb.textContent = 'بفتح…'; st.id = ''; openExam(id); });
      return;
    }
    var x = j.exam || {};
    var qs = x.questions || [];
    if (!qs.length) { opening = ''; shell('<div class="card" style="text-align:center;padding:30px"><h3>الاختبار ده لسه من غير أسئلة.</h3><a class="btn btn-ghost btn-sm" href="#/exams">رجوع للاختبارات</a></div>', 'الاختبار', ''); return; }
    opening = '';
    st.exam = x;
    st.answers = qs.map(function () { return null; });
    drawStart();
  }

  function drawStart() {
    var x = st.exam, qs = x.questions || [];
    var a = shell('<div class="card" style="max-width:560px;margin:0 auto;text-align:center;padding:28px 20px">' +
      '<div style="font-size:34px">📝</div>' +
      '<h3 style="margin:10px 0 6px">' + esc(x.title) + '</h3>' +
      (x.description ? '<p style="color:var(--muted);margin:0 0 10px;font-size:13.5px">' + esc(x.description) + '</p>' : '') +
      '<div class="grid g3" style="gap:8px;margin:14px 0">' +
      '<div class="stat"><b>' + qs.length + '</b><span>سؤال</span></div>' +
      '<div class="stat"><b>' + (x.minutes || 0) + '</b><span>دقيقة</span></div>' +
      '<div class="stat"><b>' + passPct(st.exam) + '%</b><span>النجاح</span></div></div>' +
      '<p style="color:var(--muted);font-size:13px;margin:0 0 16px">الوقت بيبدأ أول ما تدوس «ابدأ». الإجابات بتتصحح على السيرفر، والنتيجة والشرح بيظهروا بعد التسليم.</p>' +
      '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><button class="btn btn-primary" id="exStart">ابدأ</button>' +
      '<a class="btn btn-ghost" href="#/exams">رجوع</a></div></div>', 'الاختبار', esc(x.track_id || ''));
    if (!a) return;
    var b = document.getElementById('exStart');
    if (b) b.onclick = function () { begin(); };
  }

  function begin() {
    var mins = Number(st.exam.minutes) || 15;
    st.endsAt = Date.now() + mins * 60000;
    st.idx = 0;
    drawQuestion();
  }

  function fmt(ms) {
    var s = Math.max(0, Math.round(ms / 1000));
    var m = Math.floor(s / 60), r = s % 60;
    return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r;
  }

  /* نص فيه سطر جديد = كود: نحافظ على السطور ونعرضه LTR بخط المونو، وغير كده نسيب العربي RTL */
  function codeStyle(t) {
    return /\n/.test(String(t == null ? '' : t))
      ? 'white-space:pre-wrap;font-family:var(--mono);direction:ltr;text-align:left;'
      : '';
  }
  function drawQuestion() {
    var x = st.exam;
    if (!x) return;
    var qs = x.questions || [];
    if (st.idx < 0) st.idx = 0;
    if (st.idx >= qs.length) st.idx = qs.length - 1;
    var q = qs[st.idx];
    var chosen = st.answers[st.idx];
    var dots = qs.map(function (_, i) {
      var done = st.answers[i] !== null && st.answers[i] !== undefined;
      return '<button data-go="' + i + '" title="سؤال ' + (i + 1) + '" style="width:26px;height:26px;border-radius:8px;font-size:11.5px;cursor:pointer;border:1px solid ' + (i === st.idx ? '#7c5cff' : 'var(--line)') + ';background:' + (done ? 'rgba(74,222,128,.18)' : 'rgba(255,255,255,.04)') + ';color:' + (done ? '#d6ffe6' : 'var(--muted)') + '">' + (i + 1) + '</button>';
    }).join('');
    var html = '<section class="sec" style="padding-top:10px;max-width:760px;margin:0 auto">' +
      '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:10px">' +
      '<a class="crumb" href="#/exams" style="color:var(--cyan)">← الاختبارات</a>' +
      '<b style="font-size:13.5px;flex:1">' + esc(x.title) + '</b>' +
      '<span id="exClock" class="pill" style="font-family:var(--mono)">' + fmt(st.endsAt - Date.now()) + '</span></div>' +
      '<div class="card">' +
      '<div class="crumb" style="margin-bottom:6px">سؤال ' + (st.idx + 1) + ' من ' + qs.length + '</div>' +
      '<div style="font-size:16px;line-height:1.8;margin-bottom:14px;' + codeStyle(q.text) + '">' + esc(q.text) + '</div>' +
      '<div id="exOpts">' + (q.options || []).map(function (o, k) {
        var on = chosen === k;
        return '<button data-opt="' + k + '" style="display:block;width:100%;text-align:start;white-space:pre-wrap;margin-bottom:8px;padding:11px 13px;border-radius:11px;cursor:pointer;font:inherit;font-size:14px;color:#fff;border:1px solid ' + (on ? '#7c5cff' : 'var(--line)') + ';background:' + (on ? 'rgba(124,92,255,.22)' : 'rgba(255,255,255,.03)') + ';' + codeStyle(o) + '">' + esc(o) + '</button>';
      }).join('') + '</div>' +
      '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:12px">' +
      '<button class="btn btn-ghost btn-sm" id="exPrev">السابق</button>' +
      '<button class="btn btn-ghost btn-sm" id="exNext">التالي</button>' +
      '<span style="flex:1"></span>' +
      '<span id="exMsg" style="font-size:12.5px;color:var(--muted)"></span>' +
      '<button class="btn btn-primary btn-sm" id="exSubmit">سلّم الاختبار</button></div></div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:12px">' + dots + '</div></section>';
    app().innerHTML = html;
    var opts = app().querySelectorAll('[data-opt]');
    opts.forEach(function (b) {
      b.onclick = function () { st.answers[st.idx] = Number(b.dataset.opt); drawQuestion(); };
    });
    app().querySelectorAll('[data-go]').forEach(function (b) {
      b.onclick = function () { st.idx = Number(b.dataset.go); drawQuestion(); };
    });
    var prev = document.getElementById('exPrev'), next = document.getElementById('exNext');
    if (prev) { prev.disabled = st.idx === 0; prev.onclick = function () { st.idx--; drawQuestion(); }; }
    if (next) { next.disabled = st.idx >= qs.length - 1; next.onclick = function () { st.idx++; drawQuestion(); }; }
    var sub = document.getElementById('exSubmit');
    if (sub) sub.onclick = function () { submit(); };
    startClock();
  }

  function startClock() {
    if (st.timer) clearInterval(st.timer);
    st.timer = setInterval(function () {
      var left = st.endsAt - Date.now();
      var el = document.getElementById('exClock');
      if (el) {
        el.textContent = fmt(left);
        el.style.color = left < 60000 ? '#f87171' : '';
      }
      if (left <= 0) {
        clearInterval(st.timer); st.timer = null;
        toast('الوقت خلص — بنسلّم إجاباتك', 'err');
        submit(true);
      }
    }, 1000);
  }

  async function submit(auto) {
    if (st.submitted || !st.exam) return;
    var qs = st.exam.questions || [];
    var answered = st.answers.filter(function (v) { return v !== null && v !== undefined; }).length;
    if (!auto && answered < qs.length) {
      if (!confirm('فيه ' + (qs.length - answered) + ' سؤال من غير إجابة. تسلّم برضه؟')) return;
    }
    st.submitted = true;
    if (st.timer) { clearInterval(st.timer); st.timer = null; }
    var msg = document.getElementById('exMsg');
    if (msg) { msg.textContent = 'بسلّم…'; msg.style.color = 'var(--muted)'; }
    var btn = document.getElementById('exSubmit');
    if (btn) btn.disabled = true;
    var r;
    try {
      r = await api('/me/exams/' + encodeURIComponent(st.exam.id) + '/submit', { method: 'POST', body: { answers: st.answers } });
    } catch (e) {
      st.submitted = false;
      var m = e.code === 'exam_empty' ? 'الاختبار ده من غير أسئلة.' : e.code === 'invalid_answers' ? 'الإجابات مش مظبوطة — جرّب حدّث الصفحة.' : (e.status === 429 || e.code === 'rate_limited') ? 'وصلت لحد ٥ محاولات النهاردة للاختبار ده — جرّب تاني بكرة.' : friendly(e);
      if (msg) { msg.textContent = m; msg.style.color = '#f87171'; }
      if (btn) btn.disabled = false;
      return;
    }
    drawResult(r);
  }

  function drawResult(r) {
    var pct = Number(r.percent || 0);
    var passed = !!r.passed;
    var rows = r.results || [];
    var a = shell('<div class="card" style="text-align:center;padding:26px 18px;margin-bottom:14px">' +
      '<div style="font-size:40px">' + (passed ? '🏆' : '💪') + '</div>' +
      '<div style="font-size:42px;font-weight:800;margin:6px 0 0;color:' + (passed ? '#4ade80' : '#fbbf24') + '">' + pct + '%</div>' +
      '<div class="crumb" style="margin-top:4px">' + Number(r.correct || 0) + ' صح من ' + Number(r.total || rows.length) + '</div>' +
      '<div class="pill ' + (passed ? 'ok' : '') + '" style="margin-top:10px">' + (passed ? 'نجحت' : 'محتاج ' + passPct(st.exam) + '٪ — جرّب تاني') + '</div>' +
      '<div style="display:flex;gap:8px;justify-content:center;margin-top:16px;flex-wrap:wrap">' +
      '<a class="btn btn-primary btn-sm" href="#/exams">اختبارات تانية</a>' +
      '<a class="btn btn-ghost btn-sm" href="#/exams/' + esc(st.exam.id) + '" id="exRetry">حاول تاني</a></div></div>' +
      '<div class="sec-head"><div><h2>مراجعة الأسئلة</h2><p>الأسئلة اللي جاوبتها ونتيجتها.</p></div></div>' +
      rows.map(function (x, i) {
        var opts = (st.exam.questions[i] && st.exam.questions[i].options) || [];
        return '<div class="card" style="margin-bottom:10px">' +
          '<div style="display:flex;gap:8px;align-items:flex-start"><div style="flex:1;font-size:14.5px;line-height:1.7">' + (i + 1) + '. ' + esc(x.text) + '</div>' +
          '<span class="pill" style="background:' + (x.correct ? 'rgba(74,222,128,.2)' : 'rgba(248,113,113,.18)') + ';color:' + (x.correct ? '#4ade80' : '#f87171') + '">' + (x.correct ? 'صح' : 'غلط') + '</span></div>' +
          opts.map(function (o, k) {
            var keyKnown = x.correct_index != null && x.correct_index !== '';
            var isCorrect = keyKnown && k === x.correct_index;
            var isChosen = k === x.chosen;
            var col = isCorrect ? '#4ade80' : (isChosen ? '#f87171' : 'var(--muted)');
            var mark = isCorrect ? '✓ ' : (isChosen ? '✕ ' : '· ');
            return '<div class="crumb" style="color:' + col + ';margin-top:4px">' + mark + esc(o) + (isChosen && !isCorrect ? ' (اختيارك)' : '') + '</div>';
          }).join('') +
          (x.explain ? '<div style="margin-top:8px;font-size:13px;color:var(--muted);border-top:1px solid var(--line);padding-top:8px">الشرح: ' + esc(x.explain) + '</div>' : '') +
          (x.correct_index == null ? '<div class="crumb" style="margin-top:8px">الإجابة الصح والشرح بيظهروا بعد محاولة ناجحة.</div>' : '') +
          '</div>';
      }).join(''), 'النتيجة', '');
    var retry = document.getElementById('exRetry');
    if (retry) retry.onclick = function (ev) { ev.preventDefault(); st.id = ''; st.exam = null; st.submitted = false; location.hash = '#/exams'; setTimeout(function () { location.hash = '#/exams/' + st.lastId; }, 60); };
  }

  /* ---------------- routing ---------------- */
  function handle() {
    var p = page();
    if (p !== 'exams') return;
    var id = arg();
    if (id) { st.lastId = id; if (st.submitted && document.getElementById('exRetry')) return; openExam(id); return; }
    renderList();
  }

  function addNav() {
    var nav = document.getElementById('mainnav');
    if (!nav || nav.querySelector('[data-nav="exams"]')) return;
    var a = document.createElement('a');
    a.href = '#/exams'; a.dataset.nav = 'exams'; a.textContent = 'الاختبارات';
    var before = nav.querySelector('[data-nav="forum"]') || nav.querySelector('[data-nav="certificate"]');
    nav.insertBefore(a, before || null);
  }

  window.addEventListener('hashchange', function () { [0, 150, 400, 800, 1500, 2500].forEach(function (t) { setTimeout(handle, t); }); });
  setTimeout(function () { addNav(); [0, 300, 800, 1600].forEach(function (t) { setTimeout(handle, t); }); }, 600);
  window.addEventListener('hashchange', function () { setTimeout(addNav, 500); });
  if (window.mcRoute) window.mcRoute('exams', handle);
})();


/* ===== auth-reset.js?v=mc18r6 ===== */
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


/* ===== auth-reset-page.js?v=mc18p3 ===== */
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


/* ===== store4.js ===== */
/* MAHMOUD CODE — module 24: courses store, Vodafone Cash subscription, my orders, lesson lock */
(function () {
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';

  /* Arabic display names for tracks whose server title is still English */
  var AR = {
    fullstack: 'Full Stack',
    apis: 'واجهات API والتكامل',
    cpp: '++C',
    ai: 'الذكاء الاصطناعي',
    security: 'الأمن السيبراني',
    data: 'علم البيانات',
    algorithms: 'الخوارزميات وهياكل البيانات',
    gamedev: 'تطوير الألعاب',
    mobile: 'تطوير الموبايل',
    uiux: 'تصميم الواجهات UI/UX'
  };
  function title(t) { return AR[t.id] || t.title || t.id; }
  window.mcTrackTitle = function (id, fallback) { return AR[id] || fallback || id; };

  var tracks = null, pricing = null, orders = null, refs = null, showAll = false, ordersErr = '';
  var busy = false, err = '';

  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function app() { return document.getElementById('app'); }
  function staff() { return !!(window.mcStaff && window.mcStaff()); }

  /* staff accounts manage the platform: no student chips, no student store */
  (function staffCSS() {
    var st = document.createElement('style');
    st.textContent = 'body.mc-staff #chipXp,body.mc-staff #chipStreak{display:none!important}' +
      'body.mc-locked-lesson #app > *:not(#mcLockScreen){display:none!important}';
    document.head.appendChild(st);
    try { if (staff()) document.body.classList.add('mc-staff'); } catch (e) {}
  })();
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function money(n) { return Number(n || 0).toLocaleString('en-US'); }
  function hash() { return (location.hash || '#/').slice(2); }
  function parts() { return hash().split('/'); }
  function isStore() { var p = parts(); return p[0] === 'courses' && !p[1]; }
  function isPay() { var p = parts(); return p[0] === 'courses' && p[1] === 'pay'; }
  function isOrders() { var p = parts(); return p[0] === 'courses' && p[1] === 'orders'; }
  function isRefs() { var p = parts(); return p[0] === 'courses' && p[1] === 'referrals'; }
  function mine() { return isStore() || isPay() || isOrders() || isRefs(); }

  /* حماية من الدبل-كليك: نفس طلب الـPOST مبيتبعتش مرتين وهو في الطريق */
  var __inflight = {};
  async function call(path, opts) {
    opts = opts || {};
    var post = String(opts.method || 'GET').toUpperCase() === 'POST';
    var k = post ? (path + '|' + (opts.body ? JSON.stringify(opts.body) : '')) : '';
    if (post && __inflight[k]) { var de = new Error('الطلب ده اتبعت خلاص — استنى رد السيرفر لحظة.'); de.code = 'duplicate_inflight'; throw de; }
    if (post) __inflight[k] = 1;
    try { return await callRaw(path, opts); } finally { if (post) delete __inflight[k]; }
  }
  async function callRaw(path, opts) {
    opts = opts || {};
    var auth = (token() && !opts.anon) ? { authorization: 'Bearer ' + token() } : {};
    var r = await fetch(API + path, {
      method: opts.method || 'GET',
      headers: Object.assign({ 'content-type': 'application/json' }, auth),
      body: opts.body ? JSON.stringify(opts.body) : undefined
    });
    var j = await r.json().catch(function () { return {}; });
    if (!r.ok) {
      var e = new Error((j && j.error && j.error.message) || ('HTTP ' + r.status));
      e.code = (j && j.error && j.error.code) || '';
      e.status = r.status;
      e.body = j;
      throw e;
    }
    return j;
  }

  async function loadTracks(force) {
    if (tracks && !force) return tracks;
    if (busy) return null;
    busy = true;
    try {
      tracks = staff() ? await call('/tracks', { anon: true }) : await call('/tracks');
      err = '';
    } catch (e) {
      err = e.status === 401 ? 'جلستك انتهت — سجّل دخول تاني.' : 'مش قادر أجيب الكورسات دلوقتي — اتأكد من الاتصال وجرّب تاني.';
      tracks = null;
    }
    busy = false;
    return tracks;
  }
  async function loadPricing() {
    if (pricing) return pricing;
    try { pricing = await call('/pricing'); } catch (e) { pricing = null; }
    return pricing;
  }
  async function loadRefs(force) {
    if (refs && !force) return refs;
    try { refs = await call('/me/referrals'); } catch (e) { refs = null; }
    return refs;
  }
  async function loadOrders(force) {
    if (orders && !force) return orders;
    try { var j = await call('/me/orders'); orders = j.orders || j.payments || []; ordersErr = ''; }
    catch (e) { orders = null; ordersErr = e && e.status === 401 ? 'جلستك انتهت — سجّل دخول تاني.' : 'مش قادر أجيب طلباتك دلوقتي — اتأكد من الاتصال وجرّب تاني.'; }
    return orders;
  }

  /* كل حاجة دفع بتتحكم من /v1/pricing (payments_enabled) */
  function payOff() { return !(window.mcPaymentsEnabled && window.mcPaymentsEnabled()); }

  var STATUS = {
    pending: ['قيد المراجعة', '#fbbf24', 'rgba(251,191,36,.14)'],
    approved: ['متفعّل', '#4ade80', 'rgba(74,222,128,.16)'],
    rejected: ['مرفوض', '#f87171', 'rgba(248,113,113,.14)']
  };
  function pill(st) {
    var s = STATUS[st] || [st || '—', '#c9b8ff', 'rgba(124,92,255,.14)'];
    return '<span class="pill" style="background:' + s[2] + ';color:' + s[1] + '">' + esc(s[0]) + '</span>';
  }

  /* ---------------- store ---------------- */
  function card(t) {
    if (payOff()) t = Object.assign({}, t, { price_egp: 0, purchasable: false });   /* مفيش سعر ولا اشتراك */
    var owned = !!t.owned;
    var known = !!tracks;                       /* prices are unknown until /tracks lands */
    var free = known && (!t.price_egp || Number(t.price_egp) <= 0);
    var state = owned ? ['مفتوح لك', '#4ade80', 'rgba(74,222,128,.16)'] : (!known ? ['…', '#8b8fa3', 'rgba(255,255,255,.08)'] : (free ? ['مجاني', '#22e1ff', 'rgba(34,225,255,.14)'] : ['مقفول', '#fbbf24', 'rgba(251,191,36,.14)']));
    var price = owned ? 'مفتوح' : (!known ? '…' : (free ? 'مجاني' : money(t.price_egp) + ' جنيه'));
    var actions = owned
      ? '<a class="btn btn-ghost btn-sm" href="#/track/' + esc(t.id) + '">افتح المسار</a>'
      : (free
        ? '<a class="btn btn-primary btn-sm" href="#/track/' + esc(t.id) + '">ابدأ المسار</a>'
        : '<a class="btn btn-primary btn-sm" href="#/courses/pay/' + esc(t.id) + '">اشترك</a>' +
          (t.preview_lesson_id ? '<a class="btn btn-ghost btn-sm" href="#/lesson/' + esc(t.preview_lesson_id) + '">درس معاينة</a>' : ''));
    var col = t.color || '#6C2BD9';
    var letter = String(t.title || t.id || '').trim().charAt(0);
    return '<div class="track" style="margin-bottom:12px">' +
      '<div class="track-top" style="display:flex;align-items:center;gap:11px">' +
        '<div class="track-ico" style="background:linear-gradient(135deg,' + col + '33,' + col + '18);color:' + col + ';border-color:' + col + '55;flex:0 0 auto">' + esc(letter) + '</div>' +
        '<div style="flex:1;min-width:0"><h4 style="margin:0">' + nameHtml(t) + '</h4>' +
          '<div class="sub" style="margin-top:3px">' + (t.lessons || 0) + ' درس' + (t.subtitle ? ' · ' + esc(t.subtitle) : '') + '</div></div>' +
        '<span class="pill" style="background:' + state[2] + ';color:' + state[1] + ';flex:0 0 auto">' + state[0] + '</span>' +
      '</div>' +
      '<div class="track-foot" style="display:flex;justify-content:space-between;align-items:center;margin-top:12px">' +
        '<span style="font-weight:800;font-size:16px;color:' + (owned || free ? '#4ade80' : 'inherit') + '">' + price + '</span>' +
        '<span>' + (owned ? 'المسار مفتوح على حسابك' : (free ? 'متاح مجانًا' : 'دفع مرة واحدة')) + '</span>' +
      '</div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px">' + actions + '</div>' +
      ((owned || free) ? '' : '<div class="crumb" style="font-size:11.5px;margin-top:8px">بعد التحويل اكتب الرقم اللي حوّلت منه — بنأكد الطلب خلال ١٢ ساعة كأقصى مدة.</div>') +
      '</div>';
  }

  function bundleCard(list, b) {
    var total = list.reduce(function (s, t) { return s + Number(t.price_egp || 0); }, 0);
    var price = Number(b.price_egp || 0);
    var save = Math.max(0, total - price);
    var ownedBundle = list.length > 0 && list.every(function (t) { return t.owned; });
    return '<div class="card" style="margin-bottom:16px;border:2px solid rgba(124,92,255,.75);background:linear-gradient(165deg,rgba(124,92,255,.22),rgba(10,10,20,.75));box-shadow:0 10px 30px rgba(124,92,255,.18)">' +
      '<div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap">' +
      '<div style="flex:1;min-width:190px">' +
      '<div style="font-size:19px;font-weight:900;line-height:1.4">الباقة الشاملة — كل المسارات</div>' +
      '<div style="color:var(--muted);font-size:13px;margin-top:6px;line-height:1.7">' + list.length + ' مسار · كل الدروس والامتحانات · أي مسار جديد يتضاف يبقى لك</div>' +
      '</div>' +
      (ownedBundle
        ? '<div style="text-align:center;min-width:150px"><div style="font-size:20px;font-weight:900;color:#4ade80">الباقة مفعّلة ✓</div>' +
          '<div class="crumb" style="margin-top:4px">كل المسارات مفتوحة على حسابك</div></div>'
        : '<div style="text-align:center;min-width:150px">' +
          '<div style="font-size:34px;font-weight:900;color:#c4b5fd;line-height:1.1">' + money(price) + '<span style="font-size:14px;font-weight:600;color:var(--muted)"> جنيه</span></div>' +
          '<div class="crumb" style="margin-top:6px">لو اشتريت كل مسار لوحده: ' + money(total) + ' جنيه</div>' +
          (save ? '<div class="crumb" style="color:#4ade80;font-weight:700">توفير ' + money(save) + ' جنيه</div>' : '') +
          '<a class="btn btn-primary btn-sm" style="margin-top:10px" href="#/courses/pay/bundle">اشترك في الباقة</a></div>') +
      '</div></div>';
  }

  function autoRef() {
    var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; };
    return 'MC' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes()) + p(d.getSeconds()) + '-' + Math.random().toString(36).slice(2, 6).toUpperCase();
  }

  function guestHero(list) {
    if (token()) return '';
    var n = (list && list.length) || 0;
    return '<div class="card" style="margin-bottom:14px;border:1px solid rgba(124,92,255,.45);background:linear-gradient(160deg,rgba(124,92,255,.16),rgba(10,10,20,.5))">' +
      '<h2 style="margin:0 0 6px;font-size:clamp(19px,5vw,26px)">اتعلم برمجة من الصفر — بالعربي</h2>' +
      '<p class="crumb" style="margin:0 0 12px">' + (n ? n + ' مسار مرتبين' : 'مسارات مرتبة') + ': من أول سطر كود لحد مشروع كامل. ' + (payOff() ? 'كل المسارات مفتوحة مجانًا دلوقتي.' : 'أول درس في كل مسار مجاني تجربه قبل ما تدفع.') + '</p>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
      '<a class="btn btn-primary btn-sm" href="#/account">اعمل حساب مجاني</a>' +
      '<a class="btn btn-ghost btn-sm" href="#/roadmap">شوف المسارات</a>' +
      '<a class="btn btn-ghost btn-sm" href="#/lesson/html-01">جرّب درس مجاني</a></div></div>';
  }

  function drawStore() {
    var a = app();
    if (!a) return;
    if (!tracks && !err) { a.innerHTML = '<section class="sec" style="padding-top:20px"><div class="card">بجيب الكورسات…</div></section>'; return; }
    if (err) {
      a.innerHTML = '<section class="sec" style="padding-top:20px"><div class="card" style="text-align:center;padding:26px">' +
        '<div style="font-size:30px;line-height:1">📡</div>' +
        '<h3 style="margin:10px 0 6px">' + esc(err) + '</h3>' +
        '<button class="btn btn-primary btn-sm" id="cRetry">جرّب تاني</button></div></section>';
      var rb = a.querySelector('#cRetry');
      if (rb) rb.onclick = function () { rb.disabled = true; rb.textContent = 'بحاول…'; tracks = null; err = ''; drawStore(); loadTracks(true).then(function () { render(); }); };
      return;
    }
    var list = tracks.tracks || [];
    if (!list.length) {
      a.innerHTML = '<section class="sec" style="padding-top:20px"><div class="card" style="text-align:center;padding:26px">' +
        '<div style="font-size:30px;line-height:1">📚</div>' +
        '<h3 style="margin:10px 0 6px">مفيش كورسات متاحة دلوقتي</h3>' +
        '<p class="crumb" style="margin:0">بنجهّز المسارات — جرّب تحديث الصفحة بعد شوية.</p>' +
        '<button class="btn btn-primary btn-sm" id="cRetry" style="margin-top:12px">جرّب تاني</button></div></section>';
      var rb0 = a.querySelector('#cRetry');
      if (rb0) rb0.onclick = function () { tracks = null; drawStore(); loadTracks(true).then(function () { render(); }); };
      return;
    }
    var b = tracks.bundle || {};
    var w = tracks.wallet || {};
    var total = list.reduce(function (s, t) { return s + Number(t.price_egp || 0); }, 0);
    var ownedList = list.filter(function (t) { return t.owned; });
    var ownedCount = ownedList.length;
    var allOwned = ownedCount === list.length && list.length > 0;
    var myOnly = ownedCount > 0 && !allOwned && !showAll;
    var pending = (orders || []).filter(function (p) { return p.status === 'pending'; });
    a.innerHTML = '<section class="sec" style="padding-top:10px">' + guestHero(list) +
      (staff() ? '<div class="card" style="margin-bottom:12px;border:1px solid rgba(251,191,36,.45);color:#fbbf24;font-size:13.5px">' +
        'معاينة كطالب جديد — الأرقام والحالة اللي الطالب بيشوفها. مفيش صلاحياتك كأدمن هنا.' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">' +
        '<a class="btn btn-ghost btn-sm" href="#/admin-pay">طابور الدفع</a>' +
        '<a class="btn btn-ghost btn-sm" href="#/admin">لوحة الإدارة</a></div></div>' : '') +
      '<div class="sec-head"><div><h2>الكورسات</h2><p>' + (payOff() ? 'كل المسارات مفتوحة مجانًا — اختار اللي يناسبك وابدأ.' : 'كل مسار بسعره — بتفتحه بتحويل فودافون كاش على رقم المنصة.') + '</p></div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap"><a class="btn btn-ghost btn-sm" href="#/courses/referrals">الإحالات والخصم</a>' +
      '<a class="btn btn-ghost btn-sm" href="#/courses/orders">طلباتي' + (pending.length ? ' (' + pending.length + ')' : '') + '</a></div></div>' +
      (b.price_egp && !payOff() ? bundleCard(list, b) : '') +
      (ownedCount > 0
        ? '<div class="sec-head" style="margin:6px 0 10px"><div><h3 style="margin:0">كورساتك (' + ownedCount + ')</h3><p class="crumb" style="margin:4px 0 0">دي المسارات اللي اشتركت فيها</p></div></div>'
        : '<div class="crumb" style="margin-bottom:10px">' + list.length + ' مسار متاح — اختار اللي يناسبك</div>') +
      (ownedCount > 0 ? ownedList.map(card).join('') : list.map(card).join('')) +
      (ownedCount > 0 && !allOwned
        ? (showAll
          ? '<div class="sec-head" style="margin:18px 0 10px"><div><h3 style="margin:0">كل المسارات (' + list.length + ')</h3></div>' +
            '<button class="btn btn-ghost btn-sm" id="cHideAll">اقفل القائمة</button></div>' +
            list.filter(function (t) { return !t.owned; }).map(card).join('')
          : (payOff()
            ? '<div class="sec-head" style="margin:18px 0 10px"><div><h3 style="margin:0">كل المسارات (' + list.length + ')</h3></div></div>' + list.filter(function (t) { return !t.owned; }).map(card).join('')
            : '<button class="btn btn-primary" id="cMore" style="width:100%;justify-content:center;margin:6px 0 14px">اشترك في كورس إضافي</button>'))
        : '') +
      (w.number && !payOff() ? '<div class="card" style="margin-top:14px"><div class="crumb">التحويل</div><p style="margin:6px 0 0;font-size:13.5px">فودافون كاش على <b style="font-family:var(--mono);direction:ltr">' + esc(w.number) + '</b>' + (w.name ? ' (' + esc(w.name) + ')' : '') + ' — وبعد التحويل اختار المسار وسجّل رقمك، والإدارة بتفعّله.</p></div>' : '') +
      '</section>';
    var moreBtn = a.querySelector('#cMore');
    if (moreBtn) moreBtn.onclick = function () { showAll = true; drawStore(); };
    var hideBtn = a.querySelector('#cHideAll');
    if (hideBtn) hideBtn.onclick = function () { showAll = false; drawStore(); };
  }

  /* ---------------- subscribe ---------------- */
  function payTarget() { return parts()[2] || ''; }

  function drawPay() {
    var a = app();
    if (!a) return;
    var target = payTarget();
    if (payOff()) {
      a.innerHTML = '<section class="sec" style="padding-top:22px"><div class="card" style="text-align:center;padding:30px">' +
        '<div style="font-size:30px;line-height:1">🎉</div>' +
        '<h2 style="margin:10px 0 6px">المنصة مجانية دلوقتي</h2>' +
        '<p style="color:var(--muted);margin:0 0 16px">مفيش اشتراك ولا دفع — كل المسارات والدروس مفتوحة على حسابك. ادخل من صفحة الكورسات وابدأ.</p>' +
        '<a class="btn btn-primary btn-sm" href="#/courses">روح للكورسات</a> <a class="btn btn-ghost btn-sm" href="#/roadmap">المسارات</a>' +
        '</div></section>';
      return;
    }
    var bundle = target === 'bundle';
    var list = (tracks && tracks.tracks) || [];
    var t = bundle ? null : list.filter(function (x) { return x.id === target; })[0];
    var price = bundle ? Number((tracks && tracks.bundle && tracks.bundle.price_egp) || 0) : (t ? Number(t.price_egp || 0) : 0);
    var name = bundle ? ((tracks && tracks.bundle && tracks.bundle.title) || 'الباقة الشاملة') : (t ? title(t) : target);
    var nameH = /[\u0600-\u06FF]/.test(String(name)) ? esc(name) : '<bdi dir="ltr" style="unicode-bidi:isolate">' + esc(name) + '</bdi>';
    var w = (tracks && tracks.wallet) || (pricing && pricing.wallet) || {};
    /* the server's how-to still tells the student to grab a transaction id — that step is gone from the flow */
    var steps = ((pricing && pricing.how_to_pay) || []).filter(function (x) { return !/رقم العملية|Transaction ID|tx_ref|reference/i.test(String(x || '')); });
    var refPct = (refs && refs.discount_percent) || 0;
    var netPrice = refPct ? Math.max(0, Math.round(price * (100 - refPct) / 100)) : price;
    if (!tracks) { a.innerHTML = '<section class="sec" style="padding-top:20px"><div class="card">بجهّز الطلب…</div></section>'; return; }
    if (!bundle && !t) { a.innerHTML = '<section class="sec" style="padding-top:20px"><div class="card" style="color:#f87171">المسار ده مش موجود.</div><a class="btn btn-ghost btn-sm" href="#/courses">رجوع للكورسات</a></section>'; return; }
    if ((bundle && !price) || (!bundle && (!t.purchasable && !price))) {
      a.innerHTML = '<section class="sec" style="padding-top:20px"><div class="card">الاشتراك في ده مش متاح دلوقتي.</div><a class="btn btn-ghost btn-sm" href="#/courses">رجوع للكورسات</a></section>';
      return;
    }
    if (t && t.owned) { a.innerHTML = '<section class="sec" style="padding-top:20px"><div class="card" style="color:#4ade80">المسار ده مفتوح على حسابك بالفعل ✓</div><a class="btn btn-ghost btn-sm" href="#/courses">رجوع للكورسات</a></section>'; return; }
    a.innerHTML = '<section class="sec" style="padding-top:22px">' +
      '<div class="sec-head"><div><h2>الاشتراك</h2><p>' + esc(name) + ' — ' + money(price) + ' جنيه</p></div>' +
      '<a class="btn btn-ghost btn-sm" href="#/courses">غيّر الاختيار</a></div>' +
      '<div class="grid g2">' +
      '<div class="card"><div class="crumb">الخطوة 1</div><h3 style="margin:6px 0">حوّل ' + money(netPrice) + ' جنيه على المحفظة</h3>' +
      (refPct ? '<div class="crumb" style="color:#a78bfa">خصم إحالات ' + refPct + '% مطبّق: ' + money(price) + ' → ' + money(netPrice) + ' جنيه (السيرفر هو اللي بيحسبه)</div>' : '') +
      '<p style="color:var(--muted);font-size:13.5px">حوّل من فودافون كاش على الرقم ده بالظبط:</p>' +
      '<div class="wallet-box"><b id="cWallet" dir="ltr">' + esc(w.number || '—') + '</b>' +
      '<button class="btn btn-ghost btn-sm" id="cCopy">انسخ الرقم</button></div>' +
      (w.name ? '<div class="crumb" style="margin-top:8px">باسم ' + esc(w.name) + '</div>' : '') +
      (steps.length ? '<ol style="margin:12px 0 0;padding-inline-start:20px;color:var(--muted);font-size:13px;line-height:1.9">' + steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>' : '') +
      '</div>' +
      '<div class="card"><div class="crumb">الخطوة 2</div><h3 style="margin:6px 0">سجّل التحويل</h3>' +
      '<label class="field"><span>الرقم اللي حوّلت منه (١١ رقم)</span>' +
      '<input id="cFrom" placeholder="01xxxxxxxxx" dir="ltr" inputmode="numeric" maxlength="11"></label>' +
      '<button class="btn btn-primary" id="cSend" style="width:100%;justify-content:center"' + (staff() ? ' disabled' : '') + '>حوّلت — ابعت الطلب</button>' +
      (staff() ? '<div class="crumb" style="margin-top:8px;color:#fbbf24">وضع المعاينة: الزرار متوقف، مفيش طلب هيتسجل من حسابك.</div>' : '') +
      '<div class="crumb" style="margin-top:10px">الدفع مرة واحدة، والمسار مفتوح على طول.</div>' +
      '<div id="cOut" style="margin-top:12px;font-size:13.5px"></div>' +
      '</div></div>' +
      '<div class="card" style="margin-top:14px"><div class="crumb">بعد الإرسال</div>' +
      '<p style="color:var(--muted);font-size:13.5px;margin:0">الطلب بيروح للإدارة، وحالته تفضل «قيد المراجعة». بنأكد الطلب خلال ١٢ ساعة كأقصى مدة، وأول ما يتأكد المسار بيتفتح على حسابك — تقدر تتابع الحالة من «طلباتي».</p>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;align-items:center">' +
      '<span class="crumb">محتاج مساعدة؟ واتساب <b dir="ltr" style="font-family:var(--mono)">01558288143</b></span>' +
      '<a class="btn btn-ghost btn-sm" href="https://wa.me/201558288143" target="_blank" rel="noopener">كلّمنا على واتساب</a></div></div>' +
      '</section>';

    var copyBtn = a.querySelector('#cCopy');
    if (copyBtn) copyBtn.onclick = async function () {
      try { await navigator.clipboard.writeText(String(w.number || '')); copyBtn.textContent = 'اتنسخ ✓'; }
      catch (e) { copyBtn.textContent = 'انسخه بإيدك'; }
      setTimeout(function () { copyBtn.textContent = 'انسخ الرقم'; }, 1800);
    };

    var send = a.querySelector('#cSend');
    if (send) send.onclick = async function () {
      var out = a.querySelector('#cOut');
      var from = (a.querySelector('#cFrom').value || '').replace(/\D/g, '');
      if (!/^01\d{9}$/.test(from)) { out.innerHTML = '<span style="color:#f87171">اكتب رقم المحفظة اللي حوّلت منه صح — ١١ رقم ويبدأ بـ ٠١.</span>'; return; }
      send.disabled = true; send.textContent = 'بيبعت…';
      out.innerHTML = '';
      var body = { product_id: bundle ? 'bundle:all' : ('track:' + target), sender_phone: from };
      /* مفيش مرجع من الطالب: بنبعت من غير reference، ولو السيرفر لسه بيرفضه نبعت مرجع داخلي تلقائي */
      var sendOrder = function (b) { return call('/me/orders', { method: 'POST', body: b }); };
      try {
        var j;
        try { j = await sendOrder(body); }
        catch (e1) {
          if (e1 && (e1.code === 'invalid_reference' || e1.code === 'missing_reference')) { body.reference = autoRef(); j = await sendOrder(body); }
          else throw e1;
        }
        var o = (j && j.order) || j || {};
        orders = null;
        out.innerHTML = '<div class="card" style="border:1px solid rgba(74,222,128,.4);color:#4ade80;margin-top:6px">تم إرسال الطلب ✓ رقم الطلب <b dir="ltr">' + esc(o.id || '') + '</b> — ' + money(o.price_egp || price) + ' جنيه' +
          (o.discount_percent ? ' <span style="color:#a78bfa">(بعد خصم ' + o.discount_percent + '% من ' + money(o.list_price_egp) + ')</span>' : '') +
          ' · ' + pill(o.status || 'pending') + '</div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">' +
          '<a class="btn btn-ghost btn-sm" href="#/courses/orders">شوف طلباتي</a>' +
          '<a class="btn btn-ghost btn-sm" href="https://wa.me/201558288143?text=' + encodeURIComponent('تحويل اشتراك — رقم الطلب ' + (o.id || '') + ' — ' + name + ' — ' + money(o.price_egp || price) + ' جنيه') + '" target="_blank" rel="noopener">ابعت صورة التحويل</a></div>';
        tracks = null;
      } catch (e) {
        var msg = e.message || 'مش قادر أبعت الطلب.';
        if (e.code === 'invalid_sender_phone' || e.code === 'invalid_from_wallet') msg = 'رقم المحفظة اللي حوّلت منه مش صح — ١١ رقم ويبدأ بـ ٠١.';
        else if (e.code === 'already_owned') msg = 'المسار ده مفتوح على حسابك بالفعل.';
        else if (e.code === 'bundle_unavailable') msg = 'الباقة مش متاحة دلوقتي.';
        else if (e.code === 'invalid_items' || e.code === 'unknown_item') msg = 'المسار ده مش متاح للاشتراك.';
        else if (e.status === 401) msg = 'جلستك انتهت — سجّل دخول تاني.';
        out.innerHTML = '<span style="color:#f87171">' + esc(msg) + '</span>';
      }
      send.disabled = false; send.textContent = 'حوّلت — ابعت الطلب';
    };
  }

  /* ---------------- my orders ---------------- */
  function drawOrders() {
    var a = app();
    if (!a) return;
    if (!orders) {
      if (ordersErr) {
        a.innerHTML = '<section class="sec" style="padding-top:20px"><div class="card" style="text-align:center;padding:26px">' +
          '<div style="font-size:30px;line-height:1">📡</div><h3 style="margin:10px 0 6px">' + esc(ordersErr) + '</h3>' +
          '<button class="btn btn-primary btn-sm" id="oRetry">جرّب تاني</button></div></section>';
        var ob = a.querySelector('#oRetry');
        if (ob) ob.onclick = function () { ob.disabled = true; ob.textContent = 'بحاول…'; orders = null; ordersErr = ''; drawOrders(); loadOrders(true).then(function () { render(); }); };
        return;
      }
      a.innerHTML = '<section class="sec" style="padding-top:20px"><div class="card">بجيب طلباتك…</div></section>';
      return;
    }
    if (!orders.length) {
      a.innerHTML = '<section class="sec" style="padding-top:20px"><div class="card" style="text-align:center;padding:26px">' +
        '<div style="font-size:30px;line-height:1">🧾</div><h3 style="margin:10px 0 6px">مفيش طلبات لسه</h3>' +
        '<p class="crumb" style="margin:0">' + (payOff() ? 'المنصة مجانية دلوقتي — مفيش طلبات دفع ولا اشتراكات.' : 'أول ما تشترك في مسار، طلبك هيظهر هنا وحالته هتتحدّث أول ما الإدارة تأكده.') + '</p>' +
        '<a class="btn btn-primary btn-sm" href="#/courses" style="margin-top:12px">شوف الكورسات</a></div></section>';
      return;
    }
    var rows = orders.map(function (p) {
      var rawItems = p.items && p.items.length ? p.items : (p.product_id ? [p.product_id] : []);
      var firstId = String(rawItems[0] || '').replace(/^track:/, '');
      var retarget = (firstId === 'bundle' || firstId === 'bundle:all') ? 'bundle' : firstId;
      var items = rawItems.map(function (i) {
        var id = String(i).replace(/^track:/, '');
        return (id === 'bundle' || id === 'bundle:all') ? 'الباقة الشاملة' : window.mcTrackTitle(id, p.title || id);
      }).join(' · ');
      return '<div class="card" style="margin-bottom:10px">' +
        '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">' +
        '<div style="flex:1;min-width:170px"><div style="font-weight:700">' + esc(items || '—') + '</div>' +
        '<div class="crumb">' + money(p.price_egp || p.amount) + ' جنيه' + (p.discount_percent ? ' (خصم ' + p.discount_percent + '%)' : '') + ' · ' + (p.created_at ? new Date(p.created_at).toLocaleString('ar-EG') : '') + (p.sender_phone || p.from_wallet ? ' · من ' + esc(p.sender_phone || p.from_wallet) : '') + '</div>' +
'' +
        (p.reject_reason ? '<div style="color:#f87171;font-size:13px;margin-top:4px">سبب الرفض: ' + esc(p.reject_reason) + '</div>' : '') +
        (p.status === 'rejected' ? '<div style="margin-top:6px"><a class="btn btn-ghost btn-sm" href="#/courses/pay/' + esc(retarget) + '">إعادة الإرسال</a></div>' : '') +
        '</div>' + pill(p.status) + '</div></div>';
    }).join('');
    a.innerHTML = '<section class="sec" style="padding-top:10px">' +
      '<div class="sec-head"><div><h2>طلباتي</h2><p>كل تحويلاتك وحالتها.</p></div><a class="btn btn-ghost btn-sm" href="#/courses">الكورسات</a></div>' +
      (orders.length ? rows : '<div class="card">مفيش طلبات لسه. اختار مسار من <a href="#/courses">الكورسات</a> وابعت تحويلك.</div>') +
      '</section>';
  }

  /* ---------------- referrals ---------------- */
  function nameHtml(t) {
    var n = title(t);
    return /[\u0600-\u06FF]/.test(n) ? esc(n) : '<bdi dir="ltr" style="unicode-bidi:isolate">' + esc(n) + '</bdi>';
  }

  function shareLink(d) {
    var code = String((d && d.code) || '').trim();
    if (!code) return (d && d.link) || '';
    var base = location.origin + location.pathname.replace(/index\.html$/, '').replace(/\/?$/, '/');
    return base + '?ref=' + encodeURIComponent(code);
  }

  function drawRefs() {
    var a = app();
    if (!a) return;
    if (!refs) { a.innerHTML = '<section class="sec" style="padding-top:20px"><div class="card">بجيب إحالاتك…</div></section>'; return; }
    var d = refs;
    d.link = shareLink(d);
    /* الموديل الجديد: أرقام مسطحة من السيرفر — مفيش سلّم خطوات */
    var arNum = function (v) { return String(v).replace(/[0-9]/g, function (x) { return '٠١٢٣٤٥٦٧٨٩'[Number(x)]; }); };
    var mine = Number(d.my_discount_percent || 0);
    var referrer = Number(d.referrer_percent || 0);
    var invitee = Number(d.invitee_discount_percent || 0);
    var max = Number(d.max_percent || d.max_discount_percent || 0);
    var verified = Number(d.verified_referrals != null ? d.verified_referrals : (d.verified_invites || 0));
    var pending = Number(d.pending_referrals != null ? d.pending_referrals : (d.pending_invites || 0));
    var invites = verified + pending;
    var list = d.invites_list || [];
    a.innerHTML = '<section class="sec" style="padding-top:10px">' +
      '<div class="sec-head"><div><h2>الإحالات</h2><p>كل صاحب يسجّل بلينكك ويتحقق = خصم على اشتراكك.</p></div>' +
      '<a class="btn btn-ghost btn-sm" href="#/courses">الكورسات</a></div>' +
      '<div class="card" style="border:1px solid rgba(124,92,255,.5);background:linear-gradient(160deg,rgba(124,92,255,.14),rgba(10,10,20,.6));margin-bottom:14px">' +
      '<div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap">' +
      '<div style="flex:1;min-width:180px"><div class="crumb">خصمك دلوقتي</div>' +
      '<div style="font-size:30px;font-weight:900;color:#a78bfa"><bdi>' + (mine > 0 ? arNum(mine) + '٪' : '—') + '</bdi></div>' +
      '<div class="crumb">' + arNum(verified) + ' إحالة اتحققت · ' + arNum(pending) + ' لسه بتتحقق' + (max ? ' · السقف ' + arNum(max) + '٪' : '') + '</div>' +
      '<div style="margin-top:8px;font-size:13px;line-height:1.9">بتاخد <b>' + arNum(referrer) + '٪</b> على كل إحالة بتتحقق' + (max ? ' لحد <b>' + arNum(max) + '٪</b>' : '') + '، وصاحبك بياخد <b>' + arNum(invitee) + '٪</b> على أول طلب.</div></div>' +
      '<div style="min-width:200px"><div class="crumb">كودك</div>' +
      '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">' +
      '<b style="font-family:var(--mono);font-size:20px;direction:ltr">' + esc(d.code || '—') + '</b>' +
      '<button class="btn btn-ghost btn-sm" id="refCopyCode">انسخ الكود</button></div>' +
      '<div class="crumb" style="margin-top:6px">اللينك</div>' +
      '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">' +
      '<span dir="ltr" style="font-size:12px;color:var(--muted);word-break:break-all">' + esc(d.link || '') + '</span>' +
      '<button class="btn btn-ghost btn-sm" id="refCopyLink">انسخ اللينك</button></div></div></div>' +
      (d.note ? '<div class="crumb" style="margin-top:10px;line-height:1.8">' + esc(arNum(d.note)) + '</div>' : '') + '</div>' +
      '<div class="card"><div class="crumb">المدعوين (' + invites + ')</div>' +
      (list.length ? list.map(function (r) {
        return '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;border-top:1px solid var(--line);padding:8px 0">' +
          '<div style="flex:1;min-width:140px;font-weight:700">' + esc(r.name || 'مدعو') + '</div>' +
          '<div class="crumb">' + (r.joined_at ? new Date(r.joined_at).toLocaleDateString('ar-EG') : '') + '</div>' +
          (r.verified ? '<span class="pill" style="background:rgba(74,222,128,.16);color:#4ade80">اتحقق</span>' : '<span class="pill" style="background:rgba(251,191,36,.14);color:#fbbf24">مستني التحقق</span>') +
          (r.status === 'canceled' ? '<span class="pill" style="background:rgba(248,113,113,.14);color:#f87171">ملغي</span>' : '') +
          '</div>';
      }).join('') : '<div class="crumb" style="margin-top:8px">لسه مفيش حد سجل بكودك. ابعت اللينك لأصحابك.</div>') +
      (d.note ? '' : '<div class="crumb" style="margin-top:8px">الإحالة بتتحقق بعد ٤٨ ساعة و٣ دروس مختلفة ومحاولة امتحان — قبل كده بتفضل «مستني التحقق».</div>') +
      '</div></section>';
    var cc = a.querySelector('#refCopyCode'), cl = a.querySelector('#refCopyLink');
    function copy(text, btn, label) {
      if (!btn) return;
      btn.onclick = async function () {
        try { await navigator.clipboard.writeText(text); btn.textContent = 'اتنسخ ✓'; }
        catch (e) { btn.textContent = 'انسخه بإيدك'; }
        setTimeout(function () { btn.textContent = label; }, 1600);
      };
    }
    copy(d.code || '', cc, 'انسخ الكود');
    copy(d.link || '', cl, 'انسخ اللينك');
  }

  /* ---------------- lesson lock (server decides) ---------------- */
  var lockCache = {};
  function lessonId() {
    var h = hash();
    if (h.indexOf('lesson/') !== 0) return '';
    return decodeURIComponent(h.slice(7).split('?')[0]);
  }
  function lockScreen(info) {
    var a = app();
    if (!a) return;
    try { document.body.classList.remove('mc-scenes-mode'); } catch (e) { }
    try { document.body.classList.add('mc-locked-lesson'); } catch (e) {}
    var price = info.price ? money(info.price) + ' جنيه' : '';
    a.innerHTML = '<section class="sec" style="padding-top:36px" id="mcLockScreen">' +
      '<div class="card" style="max-width:640px;margin:0 auto;text-align:center;border:1px solid rgba(124,92,255,.45)">' +
      '<div style="font-size:38px">🔒</div>' +
      '<h2 style="margin:8px 0">' + (payOff() ? 'سجّل دخول عشان تفتح الدرس' : 'الدرس ده جوه ' + esc(info.trackTitle || 'مسار مدفوع')) + '</h2>' +
      '<p style="color:var(--muted)">' + (payOff() ? 'كل الدروس مجانية — سجّل دخول أو اعمل حساب جديد.' : 'أول درس في كل مسار مجاني تجربه. باقي الدروس بتتفتح بعد الاشتراك في المسار' + (price ? ' — ' + price : '') + ' أو الباقة الشاملة.') + '</p>' +
      '<div id="mcLockMsg" style="margin-top:10px;font-size:13px;color:var(--muted)"></div>' +
      '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:14px">' +
      '<button class="btn btn-primary" id="mcLockRefresh">حدّث الصلاحية</button>' +
      (payOff() ? '' : (info.track ? '<a class="btn btn-ghost" href="#/courses/pay/' + esc(info.track) + '">اشترك في المسار</a>' : '') +
      '<a class="btn btn-ghost" href="#/courses/pay/bundle">الباقة الشاملة</a>') +
      (info.preview ? '<a class="btn btn-ghost" href="#/lesson/' + esc(info.preview) + '">درس المعاينة المجاني</a>' : '') +
      '</div></div></section>';
    wireLockRefresh(info);
  }

  /* بعد موافقة الأدمن على الدفع: الشاشة دي لازم تلاحظ لوحدها من غير ريفريش من الطالب */
  function wireLockRefresh(info) {
    var a = app();
    if (!a) return;
    var btn = a.querySelector('#mcLockRefresh');
    var note = a.querySelector('#mcLockMsg');
    var id = lessonId();
    var busy = false;
    function say(t, color) { if (note) { note.textContent = t; note.style.color = color || 'var(--muted)'; } }
    function refresh(silent) {
      if (busy || !id) return;
      busy = true;
      if (!silent) { if (btn) { btn.disabled = true; btn.textContent = 'بنسأل…'; } say('بنسأل السيرفر على صلاحيتك…'); }
      var p = (window.__mcRefreshAccess ? window.__mcRefreshAccess() : Promise.resolve());
      p.then(function () {
        return fetch(API + '/lessons/' + encodeURIComponent(id), { headers: token() ? { authorization: 'Bearer ' + token() } : {} });
      }).then(function (r) {
        busy = false;
        if (r && r.ok) {
          say('اتفتح ✓ — بنحدّث الصفحة…', '#4ade80');
          try { document.body.classList.remove('mc-locked-lesson'); } catch (e) { }
          if (window.__mcLockObs) { try { window.__mcLockObs.disconnect(); } catch (e) { } window.__mcLockObs = null; }
          try { delete lockCache[id]; } catch (e) { }
          setTimeout(function () { location.reload(); }, 450);
          return;
        }
        if (btn) { btn.disabled = false; btn.textContent = 'حدّث الصلاحية'; }
        if (!silent) say('لسه مقفول. لو الموافقة لسه حاصلة دلوقتي، استنى دقيقة وجرّب تاني.');
      }).catch(function () {
        busy = false;
        if (btn) { btn.disabled = false; btn.textContent = 'حدّث الصلاحية'; }
        if (!silent) say('مش قادر أوصل للسيرفر — اتأكد من النت وجرّب تاني.', '#f87171');
      });
    }
    if (btn) btn.onclick = function () { refresh(false); };
    setTimeout(function () { if (lessonId() === id) refresh(true); }, 12000);    /* محاولة تلقائية */
    setTimeout(function () { if (lessonId() === id) refresh(true); }, 45000);
    /* لو عنده طلب دفع متوافق لسه مش فاتح المسار: نقوله ونحاول على طول */
    if (token() && info.track) {
      fetch(API + '/me/orders', { headers: { authorization: 'Bearer ' + token() } }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
        var list = (j && j.orders) || [];
        if (lessonId() !== id) return;
        var mine = function (o) { return o.track_id === info.track || (o.items || []).indexOf(info.track) >= 0; };
        var ts = function (o) { return String(o.reviewed_at || o.created_at || ''); };
        /* الأحدث الأول: مرفوض (أحمر) ← معتمد (أخضر) ← مستني (محايد) */
        var pick = function (states) {
          return list.filter(function (o) {
            return states.indexOf(String(o.status || '').toLowerCase()) >= 0 && mine(o);
          }).sort(function (a, b) { return ts(b).localeCompare(ts(a)); })[0];
        };
        /* الرفض ما يتنفّذش غير لو هو أحدث طلب في المسار — عشان طلب قديم مرفوض ما يقفلش على طالب دافع */
        var newest = list.filter(mine).sort(function (a, b) { return ts(b).localeCompare(ts(a)); })[0];
        var newestStatus = newest ? String(newest.status || '').toLowerCase() : '';
        var rej = newestStatus === 'rejected' ? newest : null;
        if (rej) {
          var why = String(rej.reject_reason || '').trim() || 'التحويل مش واضح';
          say('طلبك اترفض — السبب: ' + why, '#f87171');
          var box = a.querySelector('#mcLockMsg');
          if (box && !a.querySelector('#mcLockResend')) {
            var again = document.createElement('a');
            again.id = 'mcLockResend';
            again.className = 'btn btn-primary btn-sm';
            again.href = '#/courses/pay/' + encodeURIComponent(info.track);
            again.textContent = 'ابعت طلب تاني';
            again.style.cssText = 'margin-top:8px;display:inline-block';
            box.parentNode.insertBefore(again, box.nextSibling);
          }
          return;
        }
        var hit = pick(['approved', 'paid', 'active']);
        if (hit) { say('طلبك اتوافق ✓ — بنفتح المسار دلوقتي…', '#4ade80'); refresh(true); return; }
        var pend = pick(['pending', 'review', 'waiting']);
        if (pend) { say('طلبك وصل ومستني موافقة — عادةً خلال ساعات. مش محتاج تدفع تاني.', '#64748b'); return; }
      }).catch(function () { });
    }
  }
  async function gateLesson() {
    var id = lessonId();
    if (!id) return;
    if (!tracks) await loadTracks(false);
    var info = lockCache[id];
    if (!info) {
      try {
        var r = await fetch(API + '/lessons/' + encodeURIComponent(id), { headers: token() ? { authorization: 'Bearer ' + token() } : {} });
        if (r.status === 402 || r.status === 403) {
          var j = await r.json().catch(function () { return {}; });
          var er = (j && j.error) || j || {};
          var t = ((tracks && tracks.tracks) || []).filter(function (x) { return x.id === er.track_id; })[0];
          info = {
            locked: true,
            track: er.track_id || '',
            trackTitle: t ? title(t) : '',
            price: er.price_egp || (t ? t.price_egp : 0),
            preview: er.preview_lesson_id || (t && t.preview_lesson_id) || ''
          };
        } else { info = { locked: false }; }
      } catch (e) { return; }
      lockCache[id] = info;
    }
    if (!info.locked) {
      try { document.body.classList.remove('mc-locked-lesson'); } catch (e) { }
      try { if (window.__mcLockObs) { window.__mcLockObs.disconnect(); window.__mcLockObs = null; } } catch (e) { }
      return;
    }
    if (lessonId() !== id) return;
    lockScreen(info);
    /* the app router and lazy lesson chunks repaint #app; keep the lock on top */
    try {
      if (window.__mcLockObs) window.__mcLockObs.disconnect();
      var host = app();
      if (host) {
        var obs = new MutationObserver(function () {
          if (lessonId() !== id) { obs.disconnect(); window.__mcLockObs = null; return; }
          if (!document.getElementById('mcLockScreen')) lockScreen(info);
        });
        obs.observe(host, { childList: true });
        window.__mcLockObs = obs;
      }
    } catch (e) { /* no observer: fall back to the timer below */ }
    var n = 0;
    var t = setInterval(function () {
      if (lessonId() !== id || n++ > 40) { clearInterval(t); return; }
      if (!document.getElementById('mcLockScreen')) lockScreen(info);
    }, 300);
  }

  /* ---------------- routing ---------------- */
  async function render() {
    if (staff()) {
      document.body.classList.add('mc-staff');
      if (isOrders()) { location.replace('#/courses'); return; }
      if (hash().split('?')[0] === 'admin') adminQueueCard();
    }
    if (!mine() && !lessonId()) return;
    if (isStore()) { drawStore(); if (!tracks) { await loadTracks(false); if (isStore()) drawStore(); } await loadOrders(false); if (isStore()) drawStore(); return; }
    if (isPay()) { if (!tracks) await loadTracks(false); await loadPricing(); if (!refs) await loadRefs(false); if (isPay()) drawPay(); return; }
    if (isOrders()) { if (!tracks) await loadTracks(false); await loadOrders(true); if (isOrders()) drawOrders(); return; }
    if (isRefs()) { drawRefs(); if (!refs) { await loadRefs(true); if (isRefs()) drawRefs(); } return; }
    gateLesson();
  }

  function addNav() {
    var nav = document.getElementById('mainnav');
    if (!nav || staff() || nav.querySelector('[data-nav="courses"]')) return;
    var a = document.createElement('a');
    a.href = '#/courses'; a.dataset.nav = 'courses'; a.textContent = 'الكورسات';
    var before = nav.querySelector('[data-nav="exams"]') || nav.querySelector('[data-nav="forum"]');
    nav.insertBefore(a, before || null);
  }

  window.addEventListener('hashchange', function () {
    setTimeout(function () {
      if (!lessonId()) { try { document.body.classList.remove('mc-locked-lesson'); } catch (e) {} }
      addNav(); render();
    }, 200);
    setTimeout(render, 900);
  });
  setTimeout(function () { addNav(); render(); }, 700);
  setTimeout(function () { if (!staff()) return; if (hash().split('?')[0] === 'admin') adminQueueCard(); }, 1500);
  setTimeout(function () { if (!staff()) return; if (hash().split('?')[0] === 'admin') adminQueueCard(); }, 2600);
  if (window.mcRoute) { window.mcRoute('courses', render); }
  async function adminQueueCard() {
    var host = app();
    if (!host || document.getElementById('mcAdmQueue')) return;
    var j = null;
    try { j = await call('/admin/payments?status=pending&limit=5'); } catch (e) { return; }
    if (hash().split('?')[0] !== 'admin') return;
    host = app();
    if (!host || document.getElementById('mcAdmQueue')) return;
    var rows = j.payments || [];
    var box = document.createElement('div');
    box.id = 'mcAdmQueue';
    box.className = 'card';
    box.style.cssText = 'margin-bottom:16px;border:1px solid rgba(251,191,36,.45);background:linear-gradient(160deg,rgba(251,191,36,.10),rgba(10,10,20,.6))';
    box.innerHTML = '<div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap">' +
      '<div style="flex:1;min-width:170px"><div class="crumb">طابور الدفع</div>' +
      '<div style="font-size:22px;font-weight:900;color:#fbbf24">' + (j.total != null ? j.total : rows.length) + ' طلب مستني</div></div>' +
      '<a class="btn btn-primary btn-sm" href="#/admin-pay">افتح طابور الدفع</a>' +
      '<a class="btn btn-ghost btn-sm" href="#/courses">معاينة كطالب</a></div>' +
      (rows.length ? rows.map(function (p) {
        var stu = p.student || {};
        var rawItems = p.items && p.items.length ? p.items : (p.product_id ? [p.product_id] : []);
      var firstId = String(rawItems[0] || '').replace(/^track:/, '');
      var retarget = (firstId === 'bundle' || firstId === 'bundle:all') ? 'bundle' : firstId;
      var items = rawItems.map(function (i) {
        var id = String(i).replace(/^track:/, '');
        return (id === 'bundle' || id === 'bundle:all') ? 'الباقة الشاملة' : window.mcTrackTitle(id, p.title || id);
      }).join(' · ');
        return '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;border-top:1px solid var(--line);padding:8px 0;margin-top:8px">' +
          '<div style="min-width:150px"><div style="font-weight:700">' + esc(stu.name || '—') + '</div>' +
          '<div class="crumb">' + esc(items || '') + ' · ' + money(p.amount) + ' جنيه</div></div>' +
          '<div style="font-family:var(--mono);direction:ltr;font-size:19px;font-weight:800;color:#e9e5ff">' + esc(p.from_wallet || '—') + '</div>' +
          '<div class="crumb">' + (p.created_at ? new Date(p.created_at).toLocaleString('ar-EG') : '') + '</div></div>';
      }).join('') : '<div class="crumb" style="margin-top:8px">مفيش طلبات مستنية دلوقتي.</div>');
    host.insertBefore(box, host.firstChild);
  }

  window.__mcCourses = { reload: function () { tracks = null; orders = null; pricing = null; lockCache = {}; return render(); } };
})();


/* ===== track2.js ===== */
/* MAHMOUD CODE — track details page v2: stages, lesson states, progress, price */
(function () {
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  var prog = null, apiTracks = null, curId = '', busy = false;

  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function app() { return document.getElementById('app'); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function hash() { return (location.hash || '#/').slice(2); }
  function trackId() { var h = hash(); return h.indexOf('track/') === 0 ? decodeURIComponent(h.slice(6).split('?')[0]) : ''; }
  function money(n) { return Number(n || 0).toLocaleString('en-US'); }
  function staff() { return !!(window.mcStaff && window.mcStaff()); }

  (function css() {
    var st = document.createElement('style');
    st.textContent = '#mcTrack .tr-lesson{display:flex;gap:10px;align-items:center;flex-wrap:wrap;border-top:1px solid var(--line);padding:9px 0}' +
      '#mcTrack .tr-bar{height:8px;border-radius:8px;background:rgba(255,255,255,.09);overflow:hidden;margin-top:10px}' +
      '#mcTrack .tr-bar i{display:block;height:100%;border-radius:8px;background:linear-gradient(90deg,#7c5cff,#22e1ff)}' +
      'body.mc-track2 #app > *:not(#mcTrack){display:none!important}';
    document.head.appendChild(st);
  })();

  async function get(path) {
    var r = await fetch(API + path, { headers: token() ? { authorization: 'Bearer ' + token() } : {} });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  }
  async function load() {
    if (prog && apiTracks) return;
    if (busy || !token()) return;
    busy = true;
    try { prog = (await get('/me/progress')).lessons || {}; } catch (e) { prog = {}; }
    try { apiTracks = (await get('/tracks')).tracks || []; } catch (e) { apiTracks = null; }
    busy = false;
  }

  /* الدروس اللي ليها تمرين كود — من الكوريكولم المحلي */
  var practiceSet = null;
  function hasPractice(id) {
    if (!practiceSet) {
      practiceSet = {};
      try {
        (window.CURRICULUM || []).forEach(function (t) {
          (t.lessons || []).forEach(function (l) {
            if (l && (l.task || (l.checks && l.checks.length))) practiceSet[l.id] = true;
          });
        });
      } catch (e) { }
    }
    return !!practiceSet[id];
  }

  function stateOf(id) {
    var p = prog && prog[id];
    if (p && p.status === 'completed') return ['مكتمل', '#4ade80', 'rgba(74,222,128,.16)'];
    if (p && (p.status === 'started' || p.attempts)) return ['قيد التعلم', '#fbbf24', 'rgba(251,191,36,.14)'];
    return ['لسه ما بدأش', '#9aa0b5', 'rgba(255,255,255,.06)'];
  }

  function draw() {
    var a = app();
    if (!a) return;
    var id = trackId();
    /* مسارات السيرفر الجديدة (زي webdesign) مش موجودة في الملفات المحلية — نرجع لسكيولا السيرفر */
    var t = (window.CURRICULUM || []).filter(function (x) { return x.id === id; })[0] ||
            (window.SRV_CURRICULUM || []).filter(function (x) { return x && x.id === id; })[0];
    if (!t) return;
    try { document.body.classList.add('mc-track2'); } catch (e) {}
    var api = (apiTracks || []).filter(function (x) { return x.id === id; })[0] || {};
    var lessons = t.lessons || [];
    var done = lessons.filter(function (l) { return stateOf(l.id)[0] === 'مكتمل'; }).length;
    var total = Number(api.lessons) > 0 ? Number(api.lessons) : lessons.length;
    var pct = total ? Math.round(done * 100 / total) : 0;
    var payOff = !(window.mcPaymentsEnabled && window.mcPaymentsEnabled());
    var price = payOff ? 0 : Number(api.price_egp || 0);
    var owned = !!api.owned || staff() || payOff;
    var size = 5;
    var stages = [];
    for (var i = 0; i < lessons.length; i += size) stages.push(lessons.slice(i, i + size));

    a.innerHTML = '<section class="sec" style="padding-top:10px" id="mcTrack">' +
      '<div class="sec-head"><div><h1 style="margin:0;font-size:clamp(20px,5vw,28px)">' + esc(t.title || id) + '</h1>' +
      '<p class="crumb" style="margin:6px 0 0">' + total + ' درس · ' + done + ' مكتمل · ' + pct + '% · ✏️ ' + lessons.filter(function (l) { return hasPractice(l.id); }).length + ' درس فيه تمرين</p></div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap">' +
      '<a class="btn btn-ghost btn-sm" href="#/courses">الكورسات</a>' +
      (owned ? '' : (price > 0
        ? '<a class="btn btn-primary btn-sm" href="#/courses/pay/' + esc(id) + '">اشترك — ' + money(price) + ' جنيه</a>'
        : '<a class="btn btn-primary btn-sm" href="#/courses">اشترك من صفحة الكورسات</a>')) +
      '</div></div>' +
      '<div class="card">' +
      '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">' +
      '<div style="flex:1;min-width:170px;color:var(--muted);font-size:13.5px;line-height:1.8">' + esc(t.desc || t.subtitle || 'مسار كامل من الصفر — كل درس قصير ومعاه تدريب.') + '</div>' +
      '<span class="pill" style="background:' + (owned ? 'rgba(74,222,128,.16)' : 'rgba(251,191,36,.14)') + ';color:' + (owned ? '#4ade80' : '#fbbf24') + '">' + (owned ? 'مفتوح لك' : 'مقفول') + '</span>' +
      '</div><div class="tr-bar">' + (pct > 0 ? '<i style="width:' + pct + '%"></i>' : '') + '</div></div>' +
      stages.map(function (st, k) {
        return '<div class="card" style="margin-top:12px"><div class="crumb">المرحلة ' + (k + 1) + '</div>' +
          st.map(function (l) {
            var s = stateOf(l.id);
            var open = owned || k === 0 && st.indexOf(l) === 0;
            return '<div class="tr-lesson">' +
              '<span class="pill" style="background:' + s[2] + ';color:' + s[1] + '">' + s[0] + '</span>' +
              '<div style="flex:1;min-width:150px;font-size:14px">' + esc(l.title || l.id) + '<div class="crumb">' + (l.minutes || 6) + ' دقايق</div></div>' +
              (open ? '<a class="btn btn-ghost btn-sm" href="#/lesson/' + esc(l.id) + '">افتح</a>' : '<span class="crumb">مقفول</span>') +
              (open && hasPractice(l.id) ? '<a class="btn btn-ghost btn-sm" href="#/practice/' + esc(l.id) + '" title="اكتب الكود بنفسك واختبر نفسك">✏️ اتمرن</a>' : '') +
              '</div>';
          }).join('') + '</div>';
      }).join('') +
      '</section>';
  }

  async function render() {
    if (!trackId()) { try { document.body.classList.remove('mc-track2'); } catch (e) {} return; }
    draw();
    await load();
    if (trackId()) draw();
    var n = 0;
    var t = setInterval(function () {
      if (!trackId() || n++ > 12) { clearInterval(t); return; }
      if (!document.getElementById('mcTrack')) draw();
    }, 400);
  }

  window.addEventListener('hashchange', function () { setTimeout(render, 250); setTimeout(render, 1100); });
  setTimeout(render, 800);
})();


/* ===== lesson2.js?v=mc33l2 ===== */
/* MAHMOUD CODE — lesson page chrome: collapsible lessons drawer + prev/next bar */
(function () {
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  var prog = null, busy = false;

  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function hash() { return (location.hash || '#/').slice(2); }
  function lessonId() { var h = hash(); return h.indexOf('lesson/') === 0 ? decodeURIComponent(h.slice(7).split('?')[0]) : ''; }
  function findLesson(id) {
    var ts = window.CURRICULUM || [];
    for (var i = 0; i < ts.length; i++) {
      var ls = ts[i].lessons || [];
      for (var k = 0; k < ls.length; k++) if (ls[k].id === id) return { track: ts[i], idx: k, lessons: ls };
    }
    return null;
  }
  function stateOf(id) {
    var p = prog && prog[id];
    if (p && p.status === 'completed') return ['مكتمل', '#4ade80'];
    if (p && (p.status === 'started' || p.attempts)) return ['قيد التعلم', '#fbbf24'];
    return ['لسه ما بدأش', '#9aa0b5'];
  }

  (function css() {
    var st = document.createElement('style');
    st.textContent = '#mcLessonsBar{position:sticky;bottom:0;z-index:40;display:flex;gap:8px;flex-wrap:wrap;align-items:center;' +
      'padding:10px 12px;margin-top:18px;border-top:1px solid var(--line);background:rgba(8,8,16,.92);backdrop-filter:blur(8px);border-radius:14px}' +
      '#mcLessonsDrawer{position:fixed;inset:0;z-index:80;display:none;background:rgba(4,4,10,.72)}' +
      '#mcLessonsDrawer.on{display:block}' +
      '#mcLessonsDrawer .box{position:absolute;inset-inline-start:0;top:0;bottom:0;width:min(88vw,360px);overflow:auto;' +
      'background:#0b0b16;border-inline-end:1px solid var(--line);padding:14px}' +
      '#mcLessonsDrawer a{display:flex;gap:8px;align-items:center;padding:9px 0;border-top:1px solid var(--line);text-decoration:none;color:inherit;font-size:13.5px}';
    document.head.appendChild(st);
  })();

  async function load() {
    if (prog || busy || !token()) return;
    busy = true;
    try { prog = (await (await fetch(API + '/me/progress', { headers: { authorization: 'Bearer ' + token() } })).json()).lessons || {}; } catch (e) { prog = {}; }
    busy = false;
  }

  function drawer(found, current) {
    var d = document.getElementById('mcLessonsDrawer');
    if (d) d.remove();
    var box = document.createElement('div');
    box.id = 'mcLessonsDrawer';
    box.innerHTML = '<div class="box"><div style="display:flex;gap:8px;align-items:center;justify-content:space-between;margin-bottom:8px">' +
      '<div><div class="crumb">دروس المسار</div><div style="font-weight:800">' + esc(found.track.title || '') + '</div></div>' +
      '<button class="btn btn-ghost btn-sm" id="mcDrawerClose">إغلاق</button></div>' +
      found.lessons.map(function (l, k) {
        var s = stateOf(l.id);
        var cur = l.id === current;
        return '<a href="#/lesson/' + esc(l.id) + '"' + (cur ? ' style="background:rgba(124,92,255,.16);border-radius:10px;padding-inline:8px"' : '') + '>' +
          '<span class="crumb" style="min-width:22px">' + (k + 1) + '</span>' +
          '<span style="flex:1">' + esc(l.title || l.id) + '</span>' +
          '<span style="color:' + s[1] + ';font-size:12px">' + s[0] + '</span></a>';
      }).join('') + '</div>';
    document.body.appendChild(box);
    box.classList.add('on');
    box.querySelector('#mcDrawerClose').onclick = function () { box.remove(); };
    box.onclick = function (ev) { if (ev.target === box) box.remove(); };
  }

  function bar(found, current) {
    var old = document.getElementById('mcLessonsBar');
    if (old) old.remove();
    var i = found.lessons.findIndex(function (l) { return l.id === current; });
    var prev = i > 0 ? found.lessons[i - 1] : null;
    var next = i >= 0 && i < found.lessons.length - 1 ? found.lessons[i + 1] : null;
    var el = document.createElement('div');
    el.id = 'mcLessonsBar';
    el.innerHTML = '<button class="btn btn-ghost btn-sm" id="mcDrawerOpen">دروس المسار (' + (i + 1) + '/' + found.lessons.length + ')</button>' +
      (hasPractice(found.lessons[i]) ? '<a class="btn btn-ghost btn-sm" href="#/practice/' + esc(current) + '" title="اكتب الكود بنفسك واختبر نفسك">✏️ اتمرن</a>' : '') +
      '<div style="flex:1"></div>' +
      (prev ? '<a class="btn btn-ghost btn-sm" href="#/lesson/' + esc(prev.id) + '">السابق</a>' : '') +
      (next ? '<a class="btn btn-primary btn-sm" href="#/lesson/' + esc(next.id) + '">الدرس التالي</a>'
            : '<a class="btn btn-primary btn-sm" href="#/track/' + esc(found.track.id) + '">خلصت — رجوع للمسار</a>');
    var a = document.getElementById('app');
    if (!a) return;
    a.appendChild(el);
    el.querySelector('#mcDrawerOpen').onclick = function () { drawer(found, current); };
  }

  function run() {
    var id = lessonId();
    if (!id) return;
    var found = findLesson(id);
    if (!found) return;
    bar(found, id);
    load().then(function () { if (lessonId() === id) bar(found, id); });
  }

  window.addEventListener('hashchange', function () { setTimeout(run, 400); setTimeout(run, 1400); });
  setTimeout(run, 1000);
})();


/* ===== dashboard2.js?v=mc35d3 ===== */
/* MAHMOUD CODE — student dashboard (#/dashboard): stats, skills, badges, shortcuts */
(function () {
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  var me = null, prog = null, busy = false, meErr = false, progErr = false;

  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function app() { return document.getElementById('app'); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function hash() { return (location.hash || '#/').slice(2).split('?')[0]; }
  function isDash() { return hash() === 'dashboard'; }
  function money(n) { return Number(n || 0).toLocaleString('en-US'); }

  (function css() {
    var st = document.createElement('style');
    st.textContent = '#mcDash .d-bar{height:7px;border-radius:7px;background:rgba(255,255,255,.09);overflow:hidden;margin-top:6px}' +
      '#mcDash .d-bar i{display:block;height:100%;border-radius:7px;background:linear-gradient(90deg,#7c5cff,#22e1ff)}' +
      'body.mc-dash #app > *:not(#mcDash){display:none!important}';
    document.head.appendChild(st);
  })();

  async function get(path) {
    var r = await fetch(API + path, { headers: token() ? { authorization: 'Bearer ' + token() } : {} });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  }
  var retrying = false;
  async function load() {
    if ((me && prog) || busy || !token()) return;
    if ((meErr || progErr) && !retrying) return;   /* فشل قبل كده: نستنى المستخدم يدوس «جرّب تاني» */
    busy = true;
    try { me = await get('/me'); meErr = false; } catch (e) { me = null; meErr = true; }
    try { prog = (await get('/me/progress')).lessons || {}; progErr = false; } catch (e) { prog = {}; progErr = true; }
    busy = false;
  }

  function draw() {
    var a = app();
    if (!a) return;
    try { document.body.classList.add('mc-dash'); } catch (e) {}
    var u = (me && (me.user || (me.data && me.data.user))) || {};
    var done = Object.keys(prog || {}).filter(function (k) { return prog[k] && prog[k].status === 'completed'; }).length;
    var badges = (me && (me.badges || (me.data && me.data.badges))) || [];
    var lvl = u.level || 1, lvlName = u.level_name || '', nextXp = u.next_level_xp || 0, xp = u.xp || 0;
    var pct = nextXp ? Math.min(100, Math.round(xp * 100 / nextXp)) : 0;
    var tracks = (window.CURRICULUM || []).map(function (t) {
      var ls = t.lessons || [];
      var d = ls.filter(function (l) { return prog && prog[l.id] && prog[l.id].status === 'completed'; }).length;
      return { id: t.id, title: t.title || t.id, d: d, n: ls.length, pct: ls.length ? Math.round(d * 100 / ls.length) : 0 };
    }).filter(function (t) { return t.n; }).sort(function (x, y) { return y.pct - x.pct; });

    a.innerHTML = '<section class="sec" style="padding-top:12px" id="mcDash">' +
      '<div class="sec-head"><div><h1 style="margin:0;font-size:clamp(20px,5vw,26px)">لوحة الطالب</h1>' +
      '<p class="crumb" style="margin:6px 0 0">' + esc(u.name || '') + (lvlName ? ' · ' + esc(lvlName) : '') + '</p></div>' +
      '<a class="btn btn-ghost btn-sm" href="#/courses">الكورسات</a></div>' +
      ((meErr || progErr) ? '<div class="card" style="border-color:rgba(248,113,113,.45)"><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">' +
        '<div style="flex:1;min-width:180px"><b style="font-size:15px">مش قادر أجيب بياناتك دلوقتي</b>' +
        '<div class="crumb" style="margin:4px 0 0">يمكن النت قطع. الأرقام تحت مش ظاهرة لحد ما الاتصال يرجع.</div></div>' +
        '<button class="btn btn-primary btn-sm" data-dretry="1">جرّب تاني</button></div></div>' : '') +
      '<div class="card"><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">' +
      '<div style="flex:1;min-width:150px"><div class="crumb">المستوى ' + (meErr ? '—' : lvl) + '</div>' +
      '<div style="font-weight:800;font-size:16px">' + (meErr ? '—' : xp + ' XP' + (nextXp ? ' <span style="font-weight:400;color:var(--muted);font-size:12.5px">من ' + nextXp + '</span>' : '')) + '</div>' +
      '<div class="d-bar">' + (pct > 0 ? '<i style="width:' + pct + '%"></i>' : '') + '</div></div>' +
      '<div class="stat" style="min-width:96px"><b>' + (progErr ? '—' : done) + '</b><span>درس مكتمل</span></div>' +
      '<div class="stat" style="min-width:96px"><b>' + (meErr ? '—' : (u.streak && u.streak.count != null ? u.streak.count : 0)) + '</b><span>يوم ستريك</span></div>' +
      '</div></div>' +
      '<div class="sec-head" style="margin-top:18px"><div><h3 style="margin:0">مهاراتك</h3><p class="crumb" style="margin:4px 0 0">أعلى 5 مسارات في التقدم</p></div>' +
      '<a class="btn btn-ghost btn-sm" href="#/roadmap">كل المسارات</a></div>' +
      '<div class="card">' + (progErr ? '<div class="crumb">مش قادر أجيب تقدمك دلوقتي — جرّب تاني بعد شوية.</div>' : tracks.slice(0, 5).map(function (t) {
        return '<div style="border-top:1px solid var(--line);padding:9px 0">' +
          '<div style="display:flex;justify-content:space-between;gap:8px;font-size:14px"><b>' + esc(t.title) + '</b><span class="crumb">' + t.d + '/' + t.n + '</span></div>' +
          '<div class="d-bar">' + (t.pct > 0 ? '<i style="width:' + t.pct + '%"></i>' : '') + '</div></div>';
      }).join('') || '<div class="crumb">لسه مفيش تقدم — ابدأ من الكورسات.</div>') + '</div>' +
      '<div class="sec-head" style="margin-top:18px"><div><h3 style="margin:0">إنجازاتك</h3></div></div>' +
      '<div class="card">' + (badges.length
        ? '<div style="display:flex;gap:8px;flex-wrap:wrap">' + badges.map(function (b) {
            var name = typeof b === 'string' ? b : (b.title || b.name || '');
            return '<span class="pill" style="background:rgba(124,92,255,.16);color:#c9b8ff">' + esc(name) + '</span>';
          }).join('') + '</div>'
        : '<div class="crumb">أول شارة بتيجي مع أول درس تخلصه.</div>') + '</div>' +
      '<div class="sec-head" style="margin-top:18px"><div><h3 style="margin:0">روابط سريعة</h3></div></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
      ['#/wallet|المحفظة', '#/certificate|شهاداتي', '#/courses/referrals|الإحالات والخصم', '#/courses/orders|طلباتي', '#/account|إعدادات الحساب'].map(function (s) {
        var p = s.split('|');
        return '<a class="btn btn-ghost btn-sm" href="' + p[0] + '">' + p[1] + '</a>';
      }).join('') + '</div></section>';

    var rb = a.querySelector('[data-dretry]');
    if (rb) rb.addEventListener('click', function () {
      meErr = false; progErr = false; me = null; prog = null; retrying = true;
      rb.disabled = true; rb.textContent = 'بجيب…';
      draw();
      load().then(function () { retrying = false; if (isDash()) draw(); });
    });
  }

  async function render() {
    if (!isDash()) { try { document.body.classList.remove('mc-dash'); } catch (e) {} return; }
    draw();
    await load();
    if (isDash()) draw();
    var n = 0;
    var t = setInterval(function () {
      if (!isDash() || n++ > 12) { clearInterval(t); return; }
      if (!document.getElementById('mcDash')) draw();
    }, 400);
  }

  window.addEventListener('hashchange', function () { setTimeout(render, 250); setTimeout(render, 1100); });
  setTimeout(render, 900);
  if (window.mcRoute) window.mcRoute('dashboard', render);
})();


/* ===== adminhub.js?v=mc36a1 ===== */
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
    if (!staff()) return;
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


/* ===== walletadmin2.js?v=mc37w1 ===== */
/* MAHMOUD CODE — admin student balances (#/admin-balance). Additive page: search a student, add credit, see movements. */
(function () {
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  var st = { q: '', list: null, sel: null, student: null, tx: [], flash: '', err: '', reqId: '', reqKey: '' };

  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function app() { return document.getElementById('app'); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function money(n) { return Number(n || 0).toLocaleString('en-US'); }
  function hash() { return (location.hash || '#/').slice(2).split('?')[0]; }
  function isPage() { return hash() === 'admin-balance'; }
  function staff() { try { if (window.mcStaff) return !!window.mcStaff(); } catch (e) {}
    try { var u = JSON.parse(localStorage.getItem('mcode.user') || '{}'); return u.role === 'admin' || u.role === 'teacher'; } catch (e) { return false; } }
  function uuid() {
    try { if (window.crypto && crypto.randomUUID) return crypto.randomUUID(); } catch (e) {}
    return 'req-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  }
  function fmtDate(v) {
    try { var d = new Date(v); if (isNaN(d.getTime())) return String(v);
      var p = function (n) { return (n < 10 ? '0' : '') + n; };
      return p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + d.getFullYear() + ' · ' + p(d.getHours()) + ':' + p(d.getMinutes());
    } catch (e) { return String(v); }
  }

  var KIND = { topup: 'إيداع', purchase: 'شراء كورس', refund: 'إضافة رصيد', adjustment: 'خصم' };

  (function css() {
    var s = document.createElement('style');
    s.textContent = 'body.mc-bal #app > *:not(#mcBal){display:none!important}' +
      '#mcBal .bal-row{display:flex;gap:10px;align-items:center;flex-wrap:wrap;border-top:1px solid var(--line);padding:9px 0;cursor:pointer}' +
      '#mcBal .bal-row:hover{background:rgba(124,92,255,.10)}' +
      '#mcBal .bal-in{background:#0a0a14;border:1px solid var(--line);border-radius:10px;padding:9px 11px;color:#fff;font-size:14px}';
    document.head.appendChild(s);
  })();

  async function call(path, opts) {
    opts = opts || {};
    var r = await fetch(API + path, {
      method: opts.method || 'GET',
      headers: Object.assign({ 'content-type': 'application/json' }, token() ? { authorization: 'Bearer ' + token() } : {}),
      body: opts.body ? JSON.stringify(opts.body) : undefined
    });
    var j = await r.json().catch(function () { return {}; });
    if (!r.ok) {
      var e = new Error((j && j.error && j.error.message) || ('HTTP ' + r.status));
      e.code = (j && j.error && j.error.code) || '';
      e.status = r.status;
      throw e;
    }
    return j;
  }

  function pick(j, keys) { for (var i = 0; i < keys.length; i++) { if (j && j[keys[i]] != null) return j[keys[i]]; } return null; }

  async function loadList(force) {
    if (st.list && !force) return st.list;
    try {
      var q = encodeURIComponent((st.q || '').trim());
      var j = await call('/admin/students?limit=30' + (q ? '&q=' + q : ''));
      st.list = pick(j, ['students', 'items', 'users', 'data']) || [];
      st.err = '';
    } catch (e) {
      st.list = [];
      st.err = e.status === 403 ? 'الحساب ده مش أدمن.' : ('مش قادر أجيب الطلبة: ' + (e.message || 'خطأ'));
    }
    return st.list;
  }

  async function openStudent(id, keepFlash) {
    st.sel = id; st.student = null; st.tx = []; if (!keepFlash) st.flash = '';
    draw();
    try {
      var j = await call('/admin/students/' + encodeURIComponent(id));
      st.student = pick(j, ['student', 'user']) || j;
      st.tx = pick(j, ['transactions', 'movements', 'history']) || [];
      if (st.student.balance_egp == null && j.balance_egp != null) st.student.balance_egp = j.balance_egp;
      st.err = '';
    } catch (e) {
      st.err = 'مش قادر أجيب بيانات الطالب: ' + (e.message || 'خطأ');
    }
    if (isPage()) draw();
  }

  function kindLabel(t, amt) {
    var k = t.type || t.kind || '';
    if (k === 'topup') return 'إيداع';
    if (k === 'purchase') return 'شراء كورس';
    if (k === 'refund') return 'إضافة رصيد';
    return amt >= 0 ? 'إضافة رصيد' : 'خصم';
  }

  function txRow(t) {
    var amt = Number(t.amount_egp || t.amount || 0);
    var meta = [];
    if (t.note) meta.push('<span style="unicode-bidi:isolate">' + esc(t.note) + '</span>');
    if (t.created_at) meta.push('<span dir="ltr" style="unicode-bidi:isolate">' + esc(fmtDate(t.created_at)) + '</span>');
    if (t.by && t.by.name) meta.push('<span style="unicode-bidi:isolate">بواسطة ' + esc(t.by.name) + '</span>');
    if (t.balance_after != null) meta.push('<span style="unicode-bidi:isolate">الرصيد: ' + money(t.balance_after) + '</span>');
    return '<div style="border-top:1px solid var(--line);padding:9px 0">' +
      '<div style="display:flex;gap:8px;align-items:center;justify-content:space-between">' +
      '<b style="font-size:14px;color:' + (amt >= 0 ? '#4ade80' : '#f87171') + '">' + (amt > 0 ? '+' : '') + money(amt) + ' جنيه</b>' +
      '<span class="pill" style="background:rgba(124,92,255,.14);color:#c9b8ff">' + esc(kindLabel(t, amt)) + '</span></div>' +
      (meta.length ? '<div class="crumb" style="margin-top:5px;line-height:1.7">' + meta.join(' · ') + '</div>' : '') + '</div>';
  }

  function draw() {
    var a = app();
    if (!a) return;
    if (!staff()) { a.innerHTML = '<section class="sec" style="padding-top:30px"><div class="card" style="text-align:center">الصفحة دي للإدارة بس.</div></section>'; return; }
    try { document.body.classList.add('mc-bal'); } catch (e) {}
    var u = st.student || {};
    var bal = u.balance_egp;

    a.innerHTML = '<section class="sec" style="padding-top:12px" id="mcBal">' +
      '<div class="sec-head"><div><h1 style="margin:0;font-size:clamp(19px,5vw,25px)">محافظ الطلبة</h1>' +
      '<p class="crumb" style="margin:6px 0 0">ابحث بالاسم أو رقم الموبايل، اختار الطالب، وزوّد رصيده.</p></div>' +
      '<a class="btn btn-ghost btn-sm" href="#/admin-hub">لوحة الإدارة</a></div>' +
      (st.err ? '<div class="card" style="color:#f87171;margin-bottom:10px">' + esc(st.err) + '</div>' : '') +
      '<div class="card">' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
      '<input id="balQ" class="bal-in" placeholder="اسم الطالب أو رقم الموبايل" value="' + esc(st.q) + '" style="flex:1;min-width:170px">' +
      '<button class="btn btn-primary btn-sm" id="balSearch">بحث</button></div>' +
      '<div id="balList" style="margin-top:10px">' +
      (st.list === null ? '<div class="crumb">بجيب الطلبة…</div>'
        : (st.list.length ? st.list.map(function (x) {
            return '<div class="bal-row" data-user="' + esc(x.id) + '">' +
              '<div style="flex:1;min-width:120px"><b>' + esc(x.name || '—') + '</b>' +
              '<div class="crumb" dir="ltr">' + esc(x.phone || x.email || '') + '</div></div>' +
              '<span class="pill" style="background:rgba(124,92,255,.14);color:#c9b8ff">' + money(x.balance_egp) + ' جنيه</span>' +
              '<span class="crumb">›</span></div>';
          }).join('') : '<div class="crumb">مفيش نتايج.</div>')) +
      '</div></div>' +
      (st.sel ? ('<div class="card" style="margin-top:12px">' +
        '<div class="crumb">الطالب</div>' +
        '<div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-top:6px">' +
        '<div style="flex:1;min-width:140px"><b style="font-size:16px">' + esc(u.name || '…') + '</b>' +
        '<div class="crumb" dir="ltr">' + esc(u.phone || u.email || '') + '</div></div>' +
        '<div class="stat" style="min-width:118px"><b>' + (bal == null ? '…' : money(bal)) + '</b><span>الرصيد الحالي</span></div></div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;align-items:center">' +
        '<input id="balAmount" class="bal-in" placeholder="المبلغ" inputmode="numeric" dir="ltr" style="width:120px">' +
        '<input id="balNote" class="bal-in" placeholder="ملاحظة (اختياري)" value="' + esc(st.note || '') + '" style="flex:1;min-width:150px">' +
        '<button class="btn btn-primary btn-sm" id="balAdd">أضف رصيد</button></div>' +
        '<div class="crumb" style="margin-top:7px">موجب = إضافة · سالب = خصم · الحد 10,000 جنيه للحركة.</div>' +
        '<div id="balOut" style="margin-top:10px;font-size:13.5px">' + st.flash + '</div>' +
        '<div class="crumb" style="margin-top:14px">آخر الحركات</div>' +
        (st.tx.length ? st.tx.map(txRow).join('') : '<div class="crumb" style="margin-top:6px">مفيش حركات لسه.</div>') +
        '</div>') : '') +
      '</section>';

    var btn = a.querySelector('#balSearch');
    if (btn) btn.onclick = async function () {
      st.q = a.querySelector('#balQ').value || '';
      st.list = null; st.sel = null; st.student = null; st.tx = []; st.flash = '';
      draw(); await loadList(true); if (isPage()) draw();
    };
    var qInp = a.querySelector('#balQ');
    if (qInp) qInp.onkeydown = function (ev) { if (ev.key === 'Enter' && btn) btn.click(); };
    Array.prototype.forEach.call(a.querySelectorAll('[data-user]'), function (r) {
      r.onclick = function () { st.flash = ''; openStudent(r.getAttribute('data-user')); };
    });

    var add = a.querySelector('#balAdd');
    if (add) add.onclick = async function () {
      var out = a.querySelector('#balOut');
      function fail(html) { st.flash = html; out.innerHTML = html; }
      var raw = String(a.querySelector('#balAmount').value || '').replace(/[^\d.-]/g, '');
      var amt = Number(raw);
      var note = (a.querySelector('#balNote').value || '').trim();
      if (!raw || !isFinite(amt) || Math.round(amt) === 0) { fail('<span style="color:#f87171">اكتب مبلغ أكبر من صفر.</span>'); return; }
      amt = Math.round(amt);
      if (Math.abs(amt) > 10000) { fail('<span style="color:#f87171">الحد الأقصى للحركة الواحدة 10,000 جنيه.</span>'); return; }
      if (amt < 0 && bal != null && Math.abs(amt) > Number(bal)) { fail('<span style="color:#f87171">الرصيد مش كفاية للطلب للخصم ده.</span>'); return; }
      if (Math.abs(amt) >= 5000 && !window.confirm('متأكد إنك عايز تحرّك ' + money(amt) + ' جنيه لـ' + (u.name || 'الطالب') + '؟')) return;

      var key = st.sel + '|' + amt + '|' + note;
      if (st.reqKey !== key || !st.reqId) { st.reqId = uuid(); st.reqKey = key; }

      add.disabled = true; add.textContent = 'بيحفظ…';
      try {
        var j = await call('/admin/students/' + encodeURIComponent(st.sel) + '/credit', {
          method: 'POST',
          body: { amount: amt, note: note || undefined, request_id: st.reqId }
        });
        var nb = pick(j, ['balance_egp']);
        if (nb == null) { var s2 = pick(j, ['student', 'user']); if (s2) nb = s2.balance_egp; }
        st.flash = '<div class="card" style="border:1px solid rgba(74,222,128,.4);color:#4ade80">تم ✓ الرصيد الجديد: <b>' +
          (nb == null ? '—' : money(nb)) + ' جنيه</b>' + (j && j.idempotent ? ' <span class="crumb">(الحركة دي متسجلة قبل كده)</span>' : '') + '</div>';
        st.reqId = ''; st.reqKey = '';
        st.list = null;
        await loadList(true);
        await openStudent(st.sel, true);
      } catch (e) {
        var msg = e.message || 'مش قادر أسجّل الحركة.';
        if (e.code === 'insufficient_balance') msg = 'الرصيد مش كفاية للطلب للخصم ده.';
        else if (e.code === 'invalid_amount' || e.code === 'invalid_amount_egp') msg = 'المبلغ مش صح.';
        else if (e.status === 403) msg = 'الحساب ده مش مسموح له يعدّل أرصدة.';
        else if (e.status === 409) msg = 'حصل تعارض، جرّب تاني.';
        fail('<span style="color:#f87171">' + esc(msg) + '</span>');
        add.disabled = false; add.textContent = 'أضف رصيد';
      }
    };
  }

  async function render() {
    if (!isPage()) { try { document.body.classList.remove('mc-bal'); } catch (e) {} return; }
    draw();
    if (st.list === null) { await loadList(false); if (isPage()) draw(); }
  }

  /* self-register the sidebar link inside the admin hub, without editing adminhub.js */
  function sidebarLink() {
    try {
      if (document.getElementById('mcBalLink')) return;
      var a = document.querySelector('a[href="#/admin-wallet"]');
      if (!a || !a.parentNode) return;
      var n = a.cloneNode(true);
      n.id = 'mcBalLink';
      n.href = '#/admin-balance';
      n.textContent = 'أرصدة الطلبة';
      n.className = (a.className || '').replace(/\bactive\b/g, '').trim();
      a.parentNode.insertBefore(n, a.nextSibling);
    } catch (e) {}
  }
  setInterval(sidebarLink, 900);

  window.addEventListener('hashchange', function () { setTimeout(render, 250); setTimeout(render, 1100); });
  setTimeout(render, 900);
  if (window.mcRoute) window.mcRoute('admin-balance', render);
})();


/* ===== admin-refs.js?v=mc25a1 ===== */
/* MAHMOUD CODE — admin referrals + transfer settings (adds to the payments console) */
(function () {
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  var refs = null, refTab = 'active', settings = null, note = '', busy = false;

  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function app() { return document.getElementById('app'); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function money(n) { return Number(n || 0).toLocaleString('en-US'); }
  function hash() { return (location.hash || '#/').slice(2).split('?')[0]; }
  function staff() { return !!(window.mcStaff && window.mcStaff()); }
  function isRefs() { return hash() === 'admin-refs'; }
  function isSettings() { return hash() === 'admin-settings'; }

  async function call(path, opts) {
    opts = opts || {};
    var r = await fetch(API + path, {
      method: opts.method || 'GET',
      headers: Object.assign({ 'content-type': 'application/json' }, token() ? { authorization: 'Bearer ' + token() } : {}),
      body: opts.body ? JSON.stringify(opts.body) : undefined
    });
    var j = await r.json().catch(function () { return {}; });
    if (!r.ok) { var e = new Error((j && j.error && j.error.message) || ('HTTP ' + r.status)); e.code = (j && j.error && j.error.code) || ''; e.status = r.status; throw e; }
    return j;
  }

  async function loadRefs(tab) {
    try { var j = await call('/admin/referrals?status=' + encodeURIComponent(tab || refTab) + '&limit=50'); refs = j.referrals || []; }
    catch (e) { refs = []; note = 'مش قادر أجيب الإحالات: ' + (e.message || 'خطأ'); }
    return refs;
  }
  async function loadSettings() {
    try { var j = await call('/admin/settings'); settings = j.settings || {}; } catch (e) { settings = null; }
    return settings;
  }

  function refRow(r) {
    var a = r.referrer || {}, b = r.referred || {};
    return '<div class="card" style="margin-bottom:10px"><div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap">' +
      '<div style="flex:1;min-width:140px"><div class="crumb">صاحب الكود</div><div style="font-weight:700">' + esc(a.name || '—') + '</div><div class="crumb" dir="ltr">' + esc(a.phone || '') + '</div></div>' +
      '<div style="flex:1;min-width:140px"><div class="crumb">المدعو</div><div style="font-weight:700">' + esc(b.name || '—') + '</div><div class="crumb" dir="ltr">' + esc(b.phone || '') + '</div></div>' +
      '<div style="min-width:100px"><div class="crumb">الكود</div><b dir="ltr" style="font-family:var(--mono)">' + esc(r.code || '') + '</b></div>' +
      '<div>' + (r.verified ? '<span class="pill" style="background:rgba(74,222,128,.16);color:#4ade80">مؤكد</span>' : '<span class="pill" style="background:rgba(251,191,36,.14);color:#fbbf24">مش مؤكد</span>') +
      (r.status === 'canceled' ? ' <span class="pill" style="background:rgba(248,113,113,.14);color:#f87171">ملغي</span>' : '') + '</div>' +
      '<div>' + (r.status === 'canceled' ? '' : '<button class="btn btn-ghost btn-sm" data-cancel="' + esc(r.id) + '">إلغاء الإحالة</button>') + '</div>' +
      '</div></div>';
  }

  function drawRefs() {
    var a = app(); if (!a) return;
    a.innerHTML = '<section class="sec" style="padding-top:12px">' +
      '<div class="sec-head"><div><h2>الإحالات</h2><p>كل إحالة مؤكدة = ٢٥٪ خصم لصاحب الكود، بحد أقصى ٤٠٪. والمدعو بياخد ١٠٪ على أول طلب.</p></div>' +
      '<a class="btn btn-ghost btn-sm" href="#/admin-pay">طلبات الدفع</a></div>' +
      (note ? '<div class="card" style="margin-bottom:10px;color:#f87171">' + esc(note) + '</div>' : '') +
      '<div style="display:flex;gap:6px;margin-bottom:12px">' +
      '<button class="btn ' + (refTab === 'active' ? 'btn-primary' : 'btn-ghost') + ' btn-sm" data-tab="active">نشطة</button>' +
      '<button class="btn ' + (refTab === 'canceled' ? 'btn-primary' : 'btn-ghost') + ' btn-sm" data-tab="canceled">ملغية</button></div>' +
      (refs ? (refs.length ? refs.map(refRow).join('') : '<div class="card" style="color:var(--muted)">مفيش إحالات في التاب ده.</div>') : '<div class="card">بجيب الإحالات…</div>') +
      '</section>';
    a.querySelectorAll('[data-tab]').forEach(function (b) {
      b.onclick = async function () { refTab = b.dataset.tab; refs = null; drawRefs(); await loadRefs(refTab); if (isRefs()) drawRefs(); };
    });
    a.querySelectorAll('[data-cancel]').forEach(function (b) {
      b.onclick = async function () {
        var reason = window.prompt('سبب إلغاء الإحالة (اختياري):', 'إحالة مشبوهة');
        if (reason === null) return;
        note = '';
        try {
          await call('/admin/referrals/' + encodeURIComponent(b.dataset.cancel) + '/cancel', { method: 'POST', body: reason ? { reason: reason } : {} });
          note = 'اتلغت الإحالة والخصم اتقلّل ✓';
        } catch (e) { note = 'مش قادر ألغي: ' + (e.code === 'already_canceled' ? 'الإحالة ملغية بالفعل.' : (e.message || 'خطأ')); }
        refs = null;
        await loadRefs(refTab);
        if (isRefs()) drawRefs();
      };
    });
  }

  function drawSettings() {
    var a = app(); if (!a) return;
    var s = settings || {};
    a.innerHTML = '<section class="sec" style="padding-top:12px">' +
      '<div class="sec-head"><div><h2>إعدادات التحويل</h2><p>الرقم اللي الطالب بيحوّل عليه — بيظهر في صفحة الدفع على طول.</p></div>' +
      '<a class="btn btn-ghost btn-sm" href="#/admin-pay">طلبات الدفع</a></div>' +
      (note ? '<div class="card" style="margin-bottom:10px;color:#4ade80">' + esc(note) + '</div>' : '') +
      '<div class="card"><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">' +
      '<label class="field" style="margin:0"><span>رقم المحفظة</span>' +
      '<input id="arNum" dir="ltr" inputmode="numeric" value="' + esc(s.wallet_number || '') + '" placeholder="01xxxxxxxxx" style="width:170px;background:#0a0a14;border:1px solid var(--line);border-radius:10px;padding:8px 10px;color:#fff;font-family:var(--mono)"></label>' +
      '<label class="field" style="margin:0"><span>اسم صاحب المحفظة</span>' +
      '<input id="arName" value="' + esc(s.wallet_name || '') + '" placeholder="محمود أشرف" style="width:190px;background:#0a0a14;border:1px solid var(--line);border-radius:10px;padding:8px 10px;color:#fff"></label>' +
      '<button class="btn btn-primary btn-sm" id="arSave">حفظ</button></div>' +
      '<div class="crumb" style="margin-top:10px">النوع: فودافون كاش' + (s.updated_at ? ' · آخر تحديث ' + new Date(s.updated_at).toLocaleString('ar-EG') : '') + '</div></div>' +
      '</section>';
    var btn = a.querySelector('#arSave');
    if (btn) btn.onclick = async function () {
      var num = (a.querySelector('#arNum').value || '').replace(/[^0-9]/g, '');
      var nm = (a.querySelector('#arName').value || '').trim();
      note = '';
      try {
        await call('/admin/settings', { method: 'PUT', body: { wallet_number: num, wallet_name: nm } });
        note = 'اتحفظ رقم التحويل: ' + num + ' ✓';
      } catch (e) {
        note = 'مش قادر أحفظ: ' + (e.code === 'invalid_wallet_number' ? 'رقم مش صح (٦–٢٠ رقم).' : (e.code === 'nothing_to_update' ? 'مفيش حاجة اتغيرت.' : (e.message || 'خطأ')));
      }
      await loadSettings();
      if (isSettings()) drawSettings();
    };
  }

  /* links at the top of the payments console */
  function injectLinks() {
    if (hash() !== 'admin-pay') return;
    var a = app(); if (!a || a.querySelector('#arLinks')) return;
    var box = document.createElement('div');
    box.id = 'arLinks';
    box.className = 'card';
    box.style.cssText = 'margin-bottom:12px;display:flex;gap:8px;flex-wrap:wrap;align-items:center';
    box.innerHTML = '<span class="crumb" style="flex:1;min-width:120px">إدارة الاشتراكات</span>' +
      '<a class="btn btn-ghost btn-sm" href="#/admin-refs">الإحالات</a>' +
      '<a class="btn btn-ghost btn-sm" href="#/admin-settings">إعدادات التحويل</a>';
    a.insertBefore(box, a.firstChild);
  }

  async function render() {
    if (!staff()) return;
    if (isRefs()) { if (!refs) { drawRefs(); await loadRefs(refTab); if (isRefs()) drawRefs(); return; } drawRefs(); return; }
    if (isSettings()) { if (!settings) { drawSettings(); await loadSettings(); if (isSettings()) drawSettings(); return; } drawSettings(); return; }
    injectLinks();
  }

  window.addEventListener('hashchange', function () { setTimeout(render, 250); setTimeout(render, 1000); });
  setTimeout(render, 600);
  if (window.mcRoute) { window.mcRoute('admin-refs', render); window.mcRoute('admin-settings', render); }
})();


/* ===== scenes.js ===== */
/* MAHMOUD CODE — lesson scenes player (GET /v1/lessons/:id/scenes) */
(function () {
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  var st = { id: '', data: null, i: 0, shown: 0, timer: null, playing: false, err: '' };
  window.__mcScenesPlayer = true;   /* the scenes player owns #/lesson/:id — the app router keeps its hands off */

  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }

  /* تسجيل التقدم على السيرفر — الدرس مبيبقاش «خلصت» غير لما السيرفر يقبل */
  var progSent = {};
  function authed() { return token() ? { 'content-type': 'application/json', authorization: 'Bearer ' + token() } : null; }
  async function postProgress(id, status, extra) {
    var h = authed();
    if (!h || !id) return null;
    var k = id + ':' + status;
    if (progSent[k]) return progSent[k];
    var body = { lesson_id: id, status: status };
    if (extra) { body.checks_passed = extra.passed; body.checks_total = extra.total; }
    var r = await fetch(API + '/me/progress', { method: 'POST', headers: h, body: JSON.stringify(body) });
    var j = await r.json().catch(function () { return {}; });
    if (!r.ok || j.ok === false) throw new Error((j.error && (j.error.message || j.error.code)) || ('HTTP ' + r.status));
    progSent[k] = j;
    return j;
  }
  async function postPosition(id) {
    var h = authed();
    if (!h || !id) return;
    try { await fetch(API + '/me/position', { method: 'POST', headers: h, body: JSON.stringify({ lesson_id: id }) }); } catch (e) { }
  }
  function app() { return document.getElementById('app'); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function hash() { return (location.hash || '#/').slice(2); }
  function lessonId() { var h = hash(); return h.indexOf('lesson/') === 0 ? decodeURIComponent(h.slice(7).split('?')[0]) : ''; }
  (function css() {
    var st = document.createElement('style');
    st.textContent = 'body.mc-scenes-mode #app > *:not(#mcScenes):not(#mcScenesErr){display:none!important}';
    document.head.appendChild(st);
  })();
  /* مش كل مشهد عنده صورة حقيقية: بعض المشاهد فيها placeholder زي "file-to-browser" — منعرضهوش */
  function imgOk(u) {
    var v = String(u == null ? '' : u).trim();
    if (!v || v === 'file-to-browser' || v === 'null' || v === 'undefined') return false;
    return /^(https?:\/\/|data:image\/|\/|\.\/)/i.test(v);
  }
  /* العربي جوه الكود: الكود كله LTR، فأي مقطع عربي جواه لازم يبقى RTL run لوحده
     وإلا الكلمات والرموز حواليه بتتقلب (cout << "أهلاً" كانت بتطلع مقلوبة) */
  var AR_RUN = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]+(?:[ \t]+[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]+)*/g;
  function codeHtml(txt) {
    var s = String(txt == null ? '' : txt);
    var out = '', last = 0, m;
    AR_RUN.lastIndex = 0;
    while ((m = AR_RUN.exec(s))) {
      out += esc(s.slice(last, m.index));
      out += '<bdi dir="rtl">' + esc(m[0]) + '</bdi>';
      last = m.index + m[0].length;
    }
    out += esc(s.slice(last));
    return out;
  }

  function minutes(m) { return (!m || Number(m) < 1) ? 'دقايق قليلة' : Math.round(Number(m)) + ' دقيقة'; }

  async function load(id) {
    if (st.data && st.id === id) return st.data;
    st.err = '';
    try {
      var r = await fetch(API + '/lessons/' + encodeURIComponent(id) + '/scenes', { headers: token() ? { authorization: 'Bearer ' + token() } : {} });
      if (r.status === 402 || r.status === 403) { clearMode(); return null; }   /* store.js shows the paywall */
      if (r.status >= 500) { st.err = 'السيرفر مش بيرد دلوقتي — جرّب تاني بعد لحظة.'; window.__mcScenesErr = st.err; clearMode(); return null; }
      if (!r.ok) throw new Error('HTTP ' + r.status);
      var j = await r.json();
      if (!j || !j.scenes || !j.scenes.length) { window.__mcScenesEmpty = true; clearMode(); return null; }
      window.__mcScenesEmpty = false; window.__mcScenesFails = 0;
      st.data = j; st.id = id; st.i = 0; st.shown = 0;
      postProgress(id, 'started').catch(function () { });   /* البداية تتسجل في الخلفية — مش بتوقف عرض الدرس */
      postPosition(id);
      return j;
    } catch (e) {
      st.err = 'مش قادر أحمّل الدرس دلوقتي — اتأكد من الاتصال وجرّب تاني.';
      try { window.__mcScenesErr = st.err; } catch (e2) { }
      return null;
    }
  }

  function scene() { return (st.data.scenes || [])[st.i] || {}; }
  /* المقدمة الصوتية موجودة لأربع دروس بس؛ لو مفيش ملف مفيش زرار خالص */
  function introSrc() {
    try { return (window.LESSON_AUDIO || {})[st.id] || ''; } catch (e) { return ''; }
  }
  /* أدوات الدرس (توقّع الناتج / التتبع / شرح إضافي) بتشتغل على كود المشهد الحالي */
  window.__mcCurrentCode = function () { try { return String(scene().code || ''); } catch (e) { return ''; } };
  window.__mcExpectedOutput = function () { try { var s = scene(); return String((s && (s.expected_output != null ? s.expected_output : s.expected)) || ''); } catch (e) { return ''; } };

  /* Latin words and code inside Arabic text get flipped by RTL. Wrap each run in LRI…PDI isolates. */
  function isolate(txt) {
    var s = String(txt == null ? '' : txt).replace(/[#@]?[A-Za-z][A-Za-z0-9_.:#<>\/=+\-*(){}\[\];:'"]*/g, function (m) {
      var tail = '';
      var t = m.match(/[.,;:]+$/);
      if (t) { tail = t[0]; m = m.slice(0, -tail.length); }   /* sentence punctuation stays outside the isolate */
      return '\u2066' + m + '\u2069' + tail;
    });
    /* merge runs separated by spaces only: "return 0" / "using namespace std" stay one LTR block */
    return s.replace(/\u2069([ \t]+)\u2066/g, '$1');
  }

  function lineText(n) { return String((n && (n.t != null ? n.t : (n.text != null ? n.text : n.line))) || ''); }
  function narrationHtml(s, shown) {
    var lines = s.narration || [];
    if (!lines.length) return '<p class="crumb" style="margin:0">المشهد ده من غير شرح نصي.</p>';
    var reveal = shown > 0;                  /* 0 = show the whole scene, >0 = progressive reveal while playing */
    return lines.map(function (n, k) {
      var on = !reveal || k < shown;
      /* كل سطر بيتعامل لوحده: RLM في الأول يثبّت اتجاه السطر عربي (حتى لو بدأ بكود إنجليزي)،
         والمقاطع اللاتينية جوّاه معزولة، و plaintext بيخلي المتصفح يحسب ترتيب كل سطر من نفسه */
      var body = '\u200F' + isolate(lineText(n));
      return '<p class="sc-line" style="margin:0 0 8px;opacity:' + (on ? 1 : 0) + ';transition:opacity .25s;font-size:15px;line-height:1.85;unicode-bidi:plaintext;text-align:start">' + esc(body) + '</p>';
    }).join('');
  }

  /* ترتيب خيارات الكويز: بنخلطها وقت العرض بس، والترتيب ثابت لنفس المشهد
     (مفتاحه lesson + رقم المشهد) عشان ميتغيرش لو الطالب رجع للمشهد تاني. */
  var shuffleCache = {};
  function quizOrder(lessonId, idx, n) {
    var key = String(lessonId) + '#' + idx + '#' + n;
    if (shuffleCache[key]) return shuffleCache[key];
    var order = [];
    for (var i = 0; i < n; i++) order.push(i);
    var seed = 0;
    for (var c = 0; c < key.length; c++) seed = (seed * 31 + key.charCodeAt(c)) % 2147483647;
    var rnd = function () { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
    for (var j = n - 1; j > 0; j--) { var k = Math.floor(rnd() * (j + 1)); var t = order[j]; order[j] = order[k]; order[k] = t; }
    shuffleCache[key] = order;
    return order;
  }
  /* الإجابة الصح مش هتقع في أول خيار — بنبدّلها بمكان تاني لو الخلط حطها في الأول */
  function quizOrderFixed(lessonId, idx, n, correct) {
    var order = quizOrder(lessonId, idx, n);
    if (n > 1 && correct >= 0 && order[0] === correct) {
      var swapWith = 1 + (Math.abs(Number(correct) * 7 + idx * 13 + n * 3) % (n - 1));
      var t = order[0]; order[0] = order[swapWith]; order[swapWith] = t;
    }
    return order;
  }

  function quizHtml(s) {
    var q = s.quiz;
    if (!q || !q.question) return '';
    var opts = q.options || [];
    var correct = Number(q.correct_index);
    var order = quizOrderFixed(st.id || st.id === 0 ? st.id : '', st.i, opts.length, correct);
    return '<div class="card" style="margin-top:14px" id="scQuiz">' +
      '<div class="crumb">سؤال سريع' + (opts.length > 1 ? ' · الخيارات مخلوطة' : '') + '</div>' +
      '<div style="font-weight:700;margin:6px 0 10px">' + esc(isolate(q.question)) + '</div>' +
      order.map(function (orig, k) {
        return '<button class="btn btn-ghost btn-sm" data-opt="' + k + '" data-orig="' + orig + '" style="display:block;width:100%;text-align:right;margin-bottom:6px">' + esc(isolate(opts[orig])) + '</button>';
      }).join('') +
      '<div id="scQuizOut" style="margin-top:8px;font-size:13.5px"></div></div>';
  }

  /* ---- console preview: run the scene's JS in a sandboxed iframe ---- */
  function isConsole(s) { return String((s && s.preview) || '').toLowerCase() === 'console'; }
  function isCodePreview(s) { return String((s && s.preview) || '').toLowerCase() === 'code'; }
  /* only real HTML pages get a live iframe; SQL / terminal / anything else shows the expected result */
  function isStaticPreview(s) {
    if (!s) return false;
    var f = String(s.file || '').trim();
    if (!f) return false;
    return !/\.html?$/i.test(f);
  }

  /* result_html goes inside an iframe: force RTL so bullets, numbers and Arabic text align right */
  function resultDoc(html) {
    var body = String(html == null ? '' : html);
    var style = '<style>html,body{direction:rtl;text-align:right}body{margin:0;padding:14px;font-family:system-ui,Segoe UI,Tahoma,sans-serif;line-height:1.75;color:#111;background:#fff}ul,ol{padding-inline-start:22px;padding-inline-end:0;margin-inline-start:0;text-align:right}li{text-align:right}img{max-width:100%}pre,code{direction:ltr;text-align:left;unicode-bidi:isolate}</style>';
    if (/<html[\s>]/i.test(body)) {
      if (/<\/head>/i.test(body)) return body.replace(/<\/head>/i, style + '</head>');
      body = body.replace(/<html([^>]*)>/i, '<html$1 dir="rtl">');
      if (/<body([^>]*)>/i.test(body)) return body.replace(/<body([^>]*)>/i, '<body$1>' + style);
      return style + body;
    }
    return '<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8">' + style + '</head><body>' + body + '</body></html>';
  }

  /* Python console scenes: the JS worker can't run them, so show the code with its expected result */
  function needsStaticRun(s) {
    if (!isConsole(s)) return false;
    return /\.py$/i.test(String((s && s.file) || ''));
  }
  /* JS console scenes whose output comes from a Promise: run in the iframe (it awaits), not the worker */
  function isAsyncScene(s) {
    if (!isConsole(s) || needsStaticRun(s)) return false;
    return /\bawait\b|\basync\b|\bPromise\b/.test(String((s && s.code) || ''));
  }

  function previewDoc(code) {
    return '<!doctype html><html dir="rtl"><head><meta charset="utf-8">' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data:">' +
      '<style>body{font-family:system-ui,Segoe UI,Tahoma,sans-serif;margin:14px;color:#111;background:#fff;line-height:1.7}img{max-width:100%}ul,ol{padding-inline-start:22px;padding-inline-end:0;margin-inline-start:0;text-align:right}pre,code{direction:ltr;text-align:left;unicode-bidi:isolate}</style>' +
      '</head><body>' + String(code || '') + '</body></html>';
  }

  function codeCard(s, staticOnly) {
    var sql = staticOnly || isStaticPreview(s);
    var file = String(s.file || '');
    var head = '<div style="display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap">' +
      '<span class="crumb"' + (file ? ' dir="ltr"' : '') + ' style="margin:0">' + esc(file || 'الكود') + '</span>' +
      (sql ? '' : '<button class="btn btn-ghost btn-sm" id="scReRun">شغّل تاني</button>') + '</div>';
    var code = '<pre style="direction:ltr;text-align:left;overflow:auto;background:#08080f;border:1px solid var(--line);border-radius:12px;padding:12px;font-size:13px;margin:8px 0 0"><code>' + codeHtml(s.code) + '</code></pre>';
    if (sql) {
      var out = s.expected_output != null ? s.expected_output : (s.expected || '');
      return '<div class="card" style="margin-top:12px" id="scCodeCard">' + head + code +
        '<div class="crumb" style="margin-top:12px">النتيجة</div>' +
        '<pre dir="ltr" style="text-align:left;overflow:auto;background:#05050a;border:1px solid var(--line);border-radius:12px;padding:10px;font-size:12.5px;margin:6px 0 0;white-space:pre-wrap;color:#e5e7eb">' +
        (out ? esc(out) : '<span class="crumb">مفيش نتيجة متوقعة للمشهد ده.</span>') + '</pre>' +
        '<div class="crumb" style="margin-top:8px">' + (staticOnly
          ? 'دي النتيجة المتوقعة — تقدر تشغّلها بنفسك في المحرر تحت.'
          : 'مفيش تنفيذ هنا — دي النتيجة المتوقعة للأمر ده.') + '</div>' +
        '</div>';
    }
    return '<div class="card" style="margin-top:12px" id="scCodeCard">' + head + code +
      '<div class="crumb" style="margin-top:12px">المعاينة</div>' +
      '<iframe id="scFrame" sandbox="allow-scripts" title="preview" style="width:100%;height:260px;border:1px solid var(--line);border-radius:12px;background:#fff;margin-top:6px"></iframe>' +
      '</div>';
  }

  function wireCode(s) {
    if (isStaticPreview(s)) return;
    var frame = document.getElementById('scFrame');
    var btn = document.getElementById('scReRun');
    if (!frame) return;
    function run() { try { frame.srcdoc = previewDoc(s.code); } catch (e) { } }
    if (btn) btn.onclick = run;
    run();
  }


  function workerSrc(code) {
    var src = String(code || '').replace(/<\/script/gi, '<\\/script');
    return [
      "var post=function(k,t){try{self.postMessage({mc:'scOut',kind:k,text:String(t)})}catch(e){}};",
      "['log','info','warn','error'].forEach(function(k){var o=console[k];console[k]=function(){",
      "  var t=Array.prototype.map.call(arguments,function(x){try{return (typeof x==='object'&&x!==null)?JSON.stringify(x):String(x)}catch(e){return String(x)}}).join(' ');",
      "  post(k,t); try{o.apply(console,arguments)}catch(e){} }; });",
      "self.onerror=function(m){post('error',String(m));return true};",
      "try{ fetch=function(){throw new Error('الشبكة مقفولة في صندوق التشغيل')}; }catch(e){}",
      "try{ XMLHttpRequest=function(){throw new Error('الشبكة مقفولة في صندوق التشغيل')}; }catch(e){}",
      "try{ importScripts=function(){throw new Error('الشبكة مقفولة في صندوق التشغيل')}; }catch(e){}",
      "try{ WebSocket=function(){throw new Error('الشبكة مقفولة في صندوق التشغيل')}; }catch(e){}",
      "try{ EventSource=function(){throw new Error('الشبكة مقفولة في صندوق التشغيل')}; }catch(e){}",
      "try{\n" + src + "\n}catch(e){post('error',(e&&e.name?e.name+': ':'')+((e&&e.message)||String(e)))}",
      "try{self.postMessage({mc:'scDone'})}catch(e){}"
    ].join('\n');
  }

  function iframeDoc(code) {
    var src = String(code || '').replace(/<\/script/gi, '<\\/script');
    return '<!doctype html><html><head><meta charset="utf-8">' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'">' +
      '</head><body><scr' + 'ipt>' +
      'var post=function(k,t){try{parent.postMessage({mc:"scOut",kind:k,text:String(t)},"*")}catch(e){}};' +
      '["log","info","warn","error"].forEach(function(k){var o=console[k];console[k]=function(){' +
      'post(k,Array.prototype.map.call(arguments,function(x){try{return (typeof x==="object"&&x!==null)?JSON.stringify(x):String(x)}catch(e){return String(x)}}).join(" "));try{o.apply(console,arguments)}catch(e){}}});' +
      'window.onerror=function(m){post("error",String(m));return true};' +
      'try{\n' + src + '\n}catch(e){post("error",((e&&e.name)?e.name+": ":"")+((e&&e.message)||String(e)))}' +
      'try{parent.postMessage({mc:"scDone"},"*")}catch(e){}' +
      '</scr' + 'ipt></body></html>';
  }

  function consoleCard(s) {
    var exp = s.expected_output != null ? s.expected_output : (s.expected || '');
    return '<div class="card" style="margin-top:12px" id="scRunCard">' +
      '<div class="crumb">الكود</div>' +
      '<pre style="direction:ltr;text-align:left;overflow:auto;background:#08080f;border:1px solid var(--line);border-radius:12px;padding:12px;font-size:13px;margin:8px 0 0"><code>' + codeHtml(s.code) + '</code></pre>' +
      '<div class="crumb" style="margin-top:12px">الناتج</div>' +
      '<pre id="scOut" dir="ltr" style="text-align:left;min-height:56px;overflow:auto;background:#05050a;border:1px solid var(--line);border-radius:12px;padding:10px;font-size:12.5px;margin:6px 0 0;white-space:pre-wrap"><span class="crumb">بيشتغل…</span></pre>' +
      (exp ? '<div class="crumb" style="margin-top:10px">المفروض يطلع</div>' +
        '<pre dir="ltr" style="text-align:left;overflow:auto;background:#0a0a12;border:1px dashed var(--line);border-radius:12px;padding:10px;font-size:12.5px;margin:6px 0 0;white-space:pre-wrap;color:var(--muted)">' + esc(exp) + '</pre>' : '') +
      '<div style="display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap">' +
      '<button class="btn btn-ghost btn-sm" id="scRerun">شغّل تاني</button>' +
      '<span class="crumb" id="scRunNote"></span></div></div>';
  }

  function wireConsole(s) {
    var out = document.getElementById('scOut');
    var card = document.getElementById('scRunCard');
    if (!out || !card) return;
    var worker = null, url = null, timer = null, done = false, lines = [], frame = null;
    var note = document.getElementById('scRunNote');
    var rerun = card.querySelector('#scRerun');
    function paint() {
      if (!lines.length) { out.innerHTML = '<span class="crumb">مفيش ناتج</span>'; return; }
      out.innerHTML = lines.map(function (l) {
        var col = l.kind === 'error' ? '#f87171' : l.kind === 'warn' ? '#fbbf24' : '#e5e7eb';
        return '<div style="color:' + col + '">' + esc(l.text) + '</div>';
      }).join('');
    }
    function kill() {
      clearTimeout(timer);
      if (worker) { try { worker.terminate(); } catch (e) { } worker = null; }
      if (url) { try { URL.revokeObjectURL(url); } catch (e) { } url = null; }
      if (frame && frame.parentNode) { frame.parentNode.removeChild(frame); frame = null; }
    }
    function finish(msg) { if (done) return; done = true; kill(); if (msg && note) note.textContent = msg; paint(); }
    function onMsg(e) {
      var d = e.data;
      if (!d || typeof d !== 'object') return;
      if (d.mc === 'scOut') { lines.push({ kind: d.kind || 'log', text: String(d.text == null ? '' : d.text) }); paint(); }
      else if (d.mc === 'scDone') {
        if (isAsyncScene(s)) { clearTimeout(timer); timer = setTimeout(function () { finish(''); }, 1500); }
        else finish('');
      }
    }
    window.addEventListener('message', onMsg);
    function runFrame() {
      lines = []; done = false; kill();
      out.innerHTML = '<span class="crumb">بيشتغل…</span>';
      frame = document.createElement('iframe');
      frame.setAttribute('sandbox', 'allow-scripts');
      frame.style.cssText = 'width:0;height:0;border:0;position:absolute;left:-9999px;top:0';
      frame.srcdoc = iframeDoc(s.code);
      document.body.appendChild(frame);
    }
    function run() {
      lines = []; done = false; kill();
      out.innerHTML = '<span class="crumb">بيشتغل…</span>';
      if (note) note.textContent = '';
      if (isAsyncScene(s)) { runFrame(); timer = setTimeout(function () { finish(''); }, 6000); return; }
      if (window.Worker && window.Blob && window.URL) {
        try {
          url = URL.createObjectURL(new Blob([workerSrc(s.code)], { type: 'text/javascript' }));
          worker = new Worker(url);
        } catch (e) { worker = null; }
      }
      if (!worker) {
        out.innerHTML = '<span class="crumb">التشغيل الآمن مش متاح — تقدر تجرّبه في صندوق من غير سقف زمني.</span>';
        if (rerun) { rerun.textContent = 'شغّل في صندوق'; rerun.onclick = function () { rerun.textContent = 'شغّل تاني'; rerun.onclick = run; runFrame(); }; }
        return;
      }
      worker.onmessage = function (ev) {
        var d = ev.data || {};
        if (d.mc === 'scOut') { lines.push({ kind: d.kind || 'log', text: String(d.text == null ? '' : d.text) }); paint(); }
        else if (d.mc === 'scDone') finish('');
      };
      var startedAt = Date.now();
      worker.onerror = function (ev) {
        var msg = (ev && ev.message) || '';
        if (!lines.length && !msg && Date.now() - startedAt < 1500) {
          try { worker.terminate(); } catch (e) { }
          worker = null; done = true;
          out.innerHTML = '<span class="crumb">التشغيل الآمن مش متاح في الصفحة دي — تقدر تجرّبه في صندوق من غير سقف زمني.</span>';
          if (rerun) { rerun.textContent = 'شغّل في صندوق'; rerun.onclick = function () { rerun.textContent = 'شغّل تاني'; rerun.onclick = run; runFrame(); }; }
          return;
        }
        if (!lines.length) lines.push({ kind: 'error', text: msg || 'خطأ في الكود' });
        finish('الكود وقف بسبب خطأ');
      };
      timer = setTimeout(function () { finish('اتوقف بعد ثانيتين — يمكن الكود فيه حلقة لا نهائية'); }, 2000);
    }
    if (rerun) rerun.onclick = run;
    run();
  }

  function draw() {
    var a = app();
    if (!a || !st.data) return;
    try { document.body.classList.add('mc-scenes-mode'); } catch (e) {}
    var s = scene();
    var total = st.data.count || (st.data.scenes || []).length;
    var done = st.i + 1 >= total;
    a.innerHTML = '<section class="sec" style="padding-top:10px" id="mcScenes">' +
      '<div class="sec-head"><div><h2 style="margin:0">' + esc((st.data.lesson && st.data.lesson.title) || 'الدرس') + '</h2>' +
      '<p class="crumb" style="margin:4px 0 0">مشهد ' + (st.i + 1) + ' من ' + total + ' · ' + minutes(st.data.est_minutes) + '</p></div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap">' +
      '<a class="btn btn-ghost btn-sm" href="#/track/' + esc((st.data.lesson && st.data.lesson.track_id) || '') + '">المسار</a>' +
      (introSrc() ? '<button class="btn btn-ghost btn-sm" id="scIntro">▶ مقدمة صوتية</button>' : '') +
      '<button class="btn btn-ghost btn-sm" id="scText">الشرح النصي</button></div></div>' +
      (introSrc() ? '<div class="crumb" style="margin:-4px 0 8px">مقدمة صوتية قصيرة (أقل من دقيقة) — مش شرح الدرس كامل.</div>' : '') +
      '<div class="card">' +
      '<div style="font-size:17px;font-weight:800;margin-bottom:10px">' + esc(isolate(s.title || '')) + '</div>' +
      '<div id="scNarr">' + narrationHtml(s, st.shown) + '</div>' +
      (s.audio_url ? '<audio id="scAudio" controls preload="none" src="' + esc(s.audio_url) + '" style="width:100%;margin-top:10px"></audio>' : '') +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">' +
      '<button class="btn btn-primary btn-sm" id="scPlay">' + (st.playing ? 'وقّف' : 'شغّل الشرح') + '</button>' +
      '<button class="btn btn-ghost btn-sm" id="scShowAll">اعرض الكلام كله</button></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px" id="mcXtraBar">' +
      '<button class="btn btn-ghost btn-sm" id="mcXtPred">توقّع الناتج</button>' +
      '<button class="btn btn-ghost btn-sm" id="mcXtTrace">التتبع</button>' +
      '<button class="btn btn-ghost btn-sm" id="mcXtAr">شرح إضافي</button>' +
      '<button class="btn btn-ghost btn-sm" id="mcXtTools">أدوات الدرس</button></div>' +
      '</div>' +
      ((s.code && String(s.code).trim()) ? (isConsole(s) ? (needsStaticRun(s) ? codeCard(s, true) : consoleCard(s))
        : isCodePreview(s) ? codeCard(s)
        : '<div class="card" style="margin-top:12px"><div class="crumb">الكود</div>' +
        '<pre style="direction:ltr;text-align:left;overflow:auto;background:#08080f;border:1px solid var(--line);border-radius:12px;padding:12px;font-size:13px;margin:8px 0 0"><code>' + codeHtml(s.code) + '</code></pre></div>') : '') +
      ((s.result_html && String(s.result_html).trim()) ? '<div class="card" style="margin-top:12px" dir="rtl"><div class="crumb">النتيجة</div>' +
        '<iframe sandbox="allow-scripts" title="النتيجة" dir="rtl" style="width:100%;height:280px;border:1px solid var(--line);border-radius:12px;background:#fff;margin-top:8px;direction:rtl" srcdoc="' + esc(resultDoc(s.result_html)) + '"></iframe></div>' : '') +
      (imgOk(s.illustration) ? '<div class="card" style="margin-top:12px"><img src="' + esc(s.illustration) + '" alt="" loading="lazy" style="width:100%;border-radius:12px" onerror="this.parentNode.style.display=\'none\'"></div>' : '') +
      quizHtml(s) +
      '<div style="display:flex;gap:8px;justify-content:space-between;margin-top:16px;flex-wrap:wrap">' +
      '<button class="btn btn-ghost btn-sm" id="scPrev"' + (st.i === 0 ? ' disabled' : '') + '>المشهد السابق</button>' +
      (done ? (authed()
            ? '<span style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><button class="btn btn-primary btn-sm" id="scDone">خلصت الدرس</button><span id="scDoneMsg" class="crumb"></span></span>'
            : '<a class="btn btn-primary btn-sm" href="#/track/' + esc((st.data.lesson && st.data.lesson.track_id) || '') + '">خلصت الدرس — رجوع للمسار</a>')
            : '<button class="btn btn-primary btn-sm" id="scNext">المشهد التالي</button>') +
      '</div></section>';

    if (isConsole(s) && s.code && !needsStaticRun(s)) wireConsole(s);
    if (isCodePreview(s) && s.code) wireCode(s);
    var play = a.querySelector('#scPlay');
    if (play) play.onclick = function () { st.playing ? stop() : start(); };
    var toolsBtn = a.querySelector('#mcXtTools');
    if (toolsBtn) toolsBtn.onclick = function () { try { window.__mcToolsOpen && window.__mcToolsOpen(); } catch (e) { } };
    var XK = { Pred: 'predict', Trace: 'trace', Ar: 'ar' };
    Object.keys(XK).forEach(function (k) {
      var b = a.querySelector('#mcXt' + k);
      if (b) b.onclick = function () { try { window.__mcXtra && window.__mcXtra.open(XK[k]); } catch (e) { } };
    });
    var all = a.querySelector('#scShowAll');
    if (all) all.onclick = function () { st.shown = (scene().narration || []).length; draw(); };
    var dbtn = a.querySelector('#scDone');
    if (dbtn) dbtn.onclick = async function () {
      if (dbtn.disabled) return;
      var trackHref = '#/track/' + esc((st.data.lesson && st.data.lesson.track_id) || '');
      dbtn.disabled = true; dbtn.textContent = 'بنسجّل…';
      var msg = a.querySelector('#scDoneMsg');
      if (msg) { msg.textContent = ''; msg.style.color = ''; }
      try {
        var j = await postProgress(st.id, 'completed');
        dbtn.textContent = 'اتسجّل ✓';
        var back = document.createElement('a');
        back.className = 'btn btn-ghost btn-sm';
        back.href = trackHref;
        back.textContent = 'رجوع للمسار';
        dbtn.parentNode.insertBefore(back, dbtn.nextSibling);
        if (msg) {
          var xp = j && j.xp_awarded ? ('+' + j.xp_awarded + ' XP') : '';
          var sk = j && j.streak && j.streak.count ? (' · ' + j.streak.count + ' يوم متتالي') : '';
          msg.textContent = (xp ? 'اتسجل ' + xp : 'الدرس اتسجل في تقدمك') + sk;
          msg.style.color = '#4ade80';
        }
        if (window.toast) window.toast('الدرس اتسجل في تقدمك', 'ok');
      } catch (e) {
        dbtn.disabled = false; dbtn.textContent = 'جرّب تاني';
        if (msg) { msg.textContent = 'التسجيل ماحصلش — اتأكد من النت وجرّب تاني.'; msg.style.color = '#f87171'; }
      }
    };
    /* ضغطتين بسرعة على «التالي» كانوا بيعدّوا مشهدين — قفل صغير ٣٥٠ms */
    var navLock = false;
    function navGuard(fn) {
      return function () {
        if (navLock) return;
        navLock = true;
        setTimeout(function () { navLock = false; }, 350);
        fn();
      };
    }
    var nx = a.querySelector('#scNext');
    if (nx) nx.onclick = navGuard(function () { stop(); st.i++; st.shown = 0; draw(); });
    var pv = a.querySelector('#scPrev');
    if (pv) pv.onclick = navGuard(function () { stop(); st.i = Math.max(0, st.i - 1); st.shown = 0; draw(); });
    var intro = a.querySelector('#scIntro');
    if (intro) {
      var au = document.getElementById('scIntroEl');
      if (!au) {
        au = document.createElement('audio');
        au.id = 'scIntroEl'; au.preload = 'none'; au.src = introSrc();
        document.body.appendChild(au);
      }
      au.onended = function () { intro.textContent = '▶ مقدمة صوتية'; };
      intro.onclick = function () {
        if (au.paused) { au.play().then(function () { intro.textContent = '⏸ وقّف المقدمة'; }).catch(function () { intro.textContent = '▶ مقدمة صوتية'; }); }
        else { au.pause(); intro.textContent = '▶ مقدمة صوتية'; }
      };
    }
    var tx = a.querySelector('#scText');
    if (tx) tx.onclick = function () { st.data = null; st.id = ''; render(); };
    var q = a.querySelector('#scQuiz');
    if (q) {
      var out = a.querySelector('#scQuizOut');
      var correct = (scene().quiz || {}).correct_index;
      q.querySelectorAll('[data-opt]').forEach(function (b) {
        b.onclick = function () {
          var k = b.dataset.orig != null ? Number(b.dataset.orig) : Number(b.dataset.opt);   /* نقارن بالـindex الأصلي مش المعروض */
          out.innerHTML = k === correct
            ? '<span style="color:#4ade80">صح ✓</span>' + ((scene().quiz || {}).explain ? ' <span style="color:var(--muted)">' + esc(scene().quiz.explain) + '</span>' : '')
            : '<span style="color:#f87171">مش صح</span>' + ((scene().quiz || {}).explain ? ' <span style="color:var(--muted)">' + esc(scene().quiz.explain) + '</span>' : '');
        };
      });
    }
  }

  function start() {
    st.playing = true;
    st.shown = 1;
    var audio = document.getElementById('scAudio');
    if (audio) { try { audio.play(); } catch (e) {} }
    step();
    draw();
  }
  function step() {
    clearTimeout(st.timer);
    var lines = scene().narration || [];
    if (!st.playing || st.shown >= lines.length) { st.playing = false; draw(); return; }
    var line = lines[st.shown] || {};
    st.shown++;
    draw();
    var chars = lineText(line).length;
    st.timer = setTimeout(step, Math.max(1500, Math.min(9000, chars * 55)));
  }
  function stop() { st.playing = false; clearTimeout(st.timer); var audio = document.getElementById('scAudio'); if (audio) { try { audio.pause(); } catch (e) {} } }

  var busy = false;
  async function render(force) {
    var id = lessonId();
    if (!id) return;
    if (busy) return;
    if (force) { st.data = null; st.id = ''; st.err = ''; }
    busy = true;
    var data = st.data && st.id === id ? st.data : await load(id);
    busy = false;
    if (!data) {
      /* فشل تحميل: نفضل في المشغّل ونعرض كارت المحاولة — مش ننزل للنسخة القديمة */
      if (st.err) { window.__mcScenesFails = (window.__mcScenesFails || 0) + 1; drawError(); return; }
      clearMode(); return;
    }
    if (lessonId() !== id) { clearMode(); return; }
    if (st.playing) return;
    draw();
    /* كان كل 400ms بيفحص إذا المشغّل اتشال — بقى مراقب على #app (حدث مش مؤقت) */
    try {
      var pend = false;
      var mo = new MutationObserver(function () {
        if (pend) return;
        pend = true;
        setTimeout(function () {
          pend = false;
          if (lessonId() !== id) { try { mo.disconnect(); } catch (e) { } return; }
          if (!document.getElementById('mcScenes')) draw();
        }, 120);
      });
      var host = app();
      if (host) mo.observe(host, { childList: true });
    } catch (e) { }
  }

  function drawError() {
    var a = app();
    if (!a) return;
    try { document.body.classList.add('mc-scenes-mode'); } catch (e) { }
    var trackId = (st.data && st.data.lesson && st.data.lesson.track_id) || '';
    a.innerHTML = '<section class="sec" style="padding-top:20px" id="mcScenesErr"><div class="card" style="text-align:center;padding:28px">' +
      '<div style="font-size:26px;line-height:1;color:var(--muted)">⌁</div>' +
      '<h3 style="margin:10px 0 6px">' + esc(st.err || 'مش قادر أحمّل الدرس دلوقتي — اتأكد من الاتصال وجرّب تاني.') + '</h3>' +
      '<p style="color:var(--muted);margin:0 0 14px">الدرس هيفضل زي ما هو — مش محتاج تخرج منه.</p>' +
      '<button class="btn btn-primary btn-sm" id="scRetry">جرّب تاني</button>' +
      (trackId ? '<a class="btn btn-ghost btn-sm" href="#/track/' + esc(trackId) + '" style="margin-inline-start:8px">المسار</a>' : '') +
      '</div></section>';
    var rb = a.querySelector('#scRetry');
    if (rb) rb.onclick = function () {
      rb.disabled = true; rb.textContent = 'بحاول…';
      window.__mcScenesErr = ''; st.err = '';
      render(true);
    };
    /* موديولات تانية (شريط الدروس، كارت الصوت) بترسم في #app وبتكنس الكارت —
       بنتأكد إن كارت الخطأ فاضل ظاهر طول ما إحنا في الدرس ده */
    var id = lessonId();
    if (errTimer) { clearInterval(errTimer); errTimer = null; }
    var n = 0;
    errTimer = setInterval(function () {
      if (lessonId() !== id || !st.err || n++ > 40) { clearInterval(errTimer); errTimer = null; return; }
      if (!document.getElementById('mcScenesErr') && !document.getElementById('mcScenes')) drawError();
    }, 400);
  }
  var errTimer = null;

  function clearMode() {
    try { document.body.classList.remove('mc-scenes-mode'); } catch (e) { }
    if (errTimer) { try { clearInterval(errTimer); } catch (e) { } errTimer = null; }
  }
  function syncMode() {
    var id = lessonId();
    if (!id || (st.id && st.id !== id)) clearMode();
  }

  window.addEventListener('hashchange', function () {
    stop();
    syncMode();
    setTimeout(function () { syncMode(); render(); }, 300);
    setTimeout(function () { syncMode(); render(); }, 1200);
  });
  setTimeout(render, 900);
})();


/* ===== home3.js ===== */
/* MAHMOUD CODE — home v2: short welcome, real stats, continue, tracks, shortcuts */
(function () {
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  var prog = null, me = null, apiTracks = null, busy = false;

  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function app() { return document.getElementById('app'); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  /* عنوان فيه لاتيني وعربي (زي «Git و GitHub»): plaintext بيخلي الترتيب المنطقي هو المعروض */
  function mix(t) {
    return '<bdi dir="auto" style="unicode-bidi:plaintext">' + esc(t) + '</bdi>';
  }
  function hash() { return (location.hash || '#/').slice(2); }
  function isHome() { var h = hash().split('?')[0]; return h === '' || h === 'home'; }
  function staff() { return !!(window.mcStaff && window.mcStaff()); }

  (function css() {
    var st = document.createElement('style');
    st.textContent = 'body.mc-home2 #app > *:not(#mcHome2){display:none!important}' +
      '#mcHome2 .h2-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}' +
      '#mcHome2 .h2-track{display:block;text-decoration:none;color:inherit}' +
      '#mcHome2 .h2-bar{height:6px;border-radius:6px;background:rgba(255,255,255,.09);overflow:hidden;margin-top:8px}' +
      '#mcHome2 .h2-bar i{display:block;height:100%;border-radius:6px;background:linear-gradient(90deg,#7c5cff,#22e1ff)}' +
      '#mcHome2 details{margin-top:10px}#mcHome2 summary{cursor:pointer;color:#c9b8ff;font-weight:700}' +
      '.chip .ico{display:inline-flex;align-items:center;justify-content:center;line-height:0}' +
      '#mainnav a[data-nav="home"]{display:none!important}';
    document.head.appendChild(st);
  })();

  /* emoji icons render as empty boxes on devices without an emoji font: swap in inline SVG */
  function svg(name, fill) {
    var P = {
      code: '<path d="M9 7 4 12l5 5M15 7l5 5-5 5"/>',
      gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5 5l2.1 2.1M16.9 16.9 19 19M19 5l-2.1 2.1M7.1 16.9 5 19"/>',
      atom: '<circle cx="12" cy="12" r="2"/><ellipse cx="12" cy="12" rx="9" ry="3.8"/><ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(-60 12 12)"/>',
      pencil: '<path d="M4 20h4l10-10-4-4L4 16v4zM14.5 5.5 18 9"/>',
      plus: '<path d="M12 5v14M5 12h14"/>',
      leaf: '<path d="M20 4C9 4 4 9 4 15a5 5 0 0 0 5 5c6 0 11-5 11-16zM8 16c2-3 5-5 8-6"/>',
      palette: '<path d="M12 3a9 9 0 1 0 0 18h1.5a2 2 0 0 0 0-4H13a2 2 0 0 1 0-4h5a3 3 0 0 0 3-3 7 7 0 0 0-9-7z"/><circle cx="8" cy="9" r="1"/><circle cx="12" cy="7" r="1"/><circle cx="7" cy="13" r="1"/>',
      gamepad: '<rect x="2.5" y="7" width="19" height="10" rx="4"/><path d="M7 10v4M5 12h4"/><circle cx="16" cy="11" r="1"/><circle cx="18" cy="14" r="1"/>',
      target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
      bug: '<rect x="7" y="7" width="10" height="12" rx="5"/><path d="M12 3v4M4 11h3M17 11h3M4 16h3M17 16h3M6 6l2 2M18 6l-2 2"/>',
      briefcase: '<rect x="3" y="7.5" width="18" height="12" rx="2"/><path d="M9 7.5V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.5M3 13h18"/>',
      chart: '<path d="M4 20V9M10 20V4M16 20v-7M22 20H2"/>',
      phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
      plug: '<path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0V8zM12 17v4"/>',
      db: '<ellipse cx="12" cy="6" rx="7.5" ry="3"/><path d="M4.5 6v12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3V6M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3"/>',
      tools: '<path d="M6 3 3 6l3 3 2-2 6 6-2 2 3 3 3-3-3-3-6-6 2-2-3-3z"/>',
      shield: '<path d="M12 2.5 4.5 5.5v6c0 4.5 3 8 7.5 10 4.5-2 7.5-5.5 7.5-10v-6L12 2.5z"/><path d="m8.8 12 2.2 2.2 4.2-4.4"/>',
      robot: '<rect x="4" y="7" width="16" height="12" rx="3"/><circle cx="9" cy="13" r="1.3"/><circle cx="15" cy="13" r="1.3"/><path d="M12 7V3M9.5 16.5h5"/>',
      brain: '<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-1 5.7V15a3 3 0 0 0 4 2.8V4zM15 4a3 3 0 0 1 3 3 3 3 0 0 1 1 5.7V15a3 3 0 0 1-4 2.8V4z"/>',
      puzzle: '<path d="M10 3.5a2 2 0 1 1 4 0V5h3a1 1 0 0 1 1 1v3h1.5a2 2 0 1 1 0 4H18v3a1 1 0 0 1-1 1h-3v1.5a2 2 0 1 1-4 0V17H7a1 1 0 0 1-1-1v-3H4.5a2 2 0 1 1 0-4H6V6a1 1 0 0 1 1-1h3V3.5z"/>',
      calc: '<rect x="5" y="2.5" width="14" height="19" rx="2.5"/><path d="M8.5 7h7M8.5 12h1M12 12h1M15.5 12h.5M8.5 16h1M12 16h1M15.5 16h.5"/>',
      bolt: '<path d="M13 2 4 14h6l-1 8 9-12h-6l1-8z"/>'
    };
    var body = P[name] || P.code;
    return '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="' + (fill ? 'currentColor' : 'none') +
      '" stroke="' + (fill ? 'none' : 'currentColor') + '" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-0.15em">' + body + '</svg>';
  }
  var EMO = {
    '\u26A1': svg('bolt', 1), '\uD83D\uDD25': svg('bolt', 1), '\uD83D\uDC64': svg('robot', 0), '\uD83D\uDD14': svg('target', 0),
    '\u2699': svg('gear', 0), '\u269B': svg('atom', 0), '\u270F': svg('pencil', 0), '\u2795': svg('plus', 0),
    '\uD83C\uDF3F': svg('leaf', 0), '\uD83C\uDFA8': svg('palette', 0), '\uD83C\uDFAE': svg('gamepad', 0),
    '\uD83C\uDFAF': svg('target', 0), '\uD83D\uDC0D': svg('code', 0), '\uD83D\uDC1E': svg('bug', 0),
    '\uD83D\uDCBC': svg('briefcase', 0), '\uD83D\uDCCA': svg('chart', 0), '\uD83D\uDCF1': svg('phone', 0),
    '\uD83D\uDD0C': svg('plug', 0), '\uD83D\uDDC4': svg('db', 0), '\uD83D\uDEE0': svg('tools', 0),
    '\uD83D\uDEE1': svg('shield', 0), '\uD83E\uDD16': svg('robot', 0), '\uD83E\uDDE0': svg('brain', 0),
    '\uD83E\uDDE9': svg('puzzle', 0), '\uD83E\uDDEE': svg('calc', 0), '\uD83D\uDCBB': svg('code', 0),
    '\uD83D\uDCE6': svg('briefcase', 0), '\uD83D\uDD27': svg('tools', 0), '\uD83D\uDD11': svg('shield', 0), '\uD83C\uDF10': svg('code', 0), '\uD83D\uDCDA': svg('chart', 0), '\uD83D\uDCBB': svg('code', 0)
  };
  function emojiKey(t) { return String(t || '').replace(/\uFE0F/g, '').trim(); }
  function swapIcons() {
    try {
      var nodes = document.querySelectorAll('.ico, .h2-track span, .card span, .track-ico, .t-ico');
      Array.prototype.forEach.call(nodes, function (el) {
        if (el.querySelector('svg')) return;
        if (el.children && el.children.length) return;
        var raw = (el.textContent || '').trim();
        if (!raw || raw.length > 4) return;
        var key = emojiKey(raw);
        if (!key) return;
        var out = EMO[key];
        if (!out) {
          if (/^[\u2000-\u2BFF\uD800-\uDFFF]+$/.test(key)) out = svg('code', 0); else return;
        }
        el.innerHTML = out;
      });
    } catch (e) { }
  }
  var EMO_RE = null, EMO_TEST = null;
  function buildRe() {
    var keys = Object.keys(EMO).map(function (k) { return k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); });
    EMO_RE = new RegExp('(' + keys.join('|') + ')\\uFE0F?', 'g');
    EMO_TEST = new RegExp('(' + keys.join('|') + ')\\uFE0F?');
  }
  function swapTextNodes() {
    try {
      if (!EMO_RE) buildRe();
      var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
      var nodes = [], n;
      while ((n = walker.nextNode())) {
        var p = n.parentNode;
        if (!p) continue;
        var tag = p.nodeName;
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEXTAREA' || tag === 'OPTION' || tag === 'TITLE') continue;
        if (p.closest && p.closest('pre,code,#scRunCard,#scNarr')) continue;
        if (!n.nodeValue) continue;
        if (!EMO_TEST.test(n.nodeValue) && !/[\u2600-\u27BF\u2B00-\u2BFF\uD83C-\uD83E]/.test(n.nodeValue)) continue;
        nodes.push(n);
      }
      nodes.forEach(function (node) {
        var txt = node.nodeValue, frag = document.createDocumentFragment(), last = 0, m;
        EMO_RE.lastIndex = 0;
        while ((m = EMO_RE.exec(txt))) {
          if (m.index > last) frag.appendChild(document.createTextNode(txt.slice(last, m.index)));
          var sp = document.createElement('span');
          sp.className = 'mc-ico';
          sp.style.cssText = 'display:inline-flex;align-items:center;vertical-align:-0.15em;margin:0 2px';
          sp.innerHTML = EMO[m[1]] || svg('code', 0);
          frag.appendChild(sp);
          last = m.index + m[0].length;
        }
        if (!last) {
          var only = txt.replace(/[\uFE0F\u200D\s]/g, '');
          if (only.length && only.length <= 3) {
            var sp2 = document.createElement('span');
            sp2.className = 'mc-ico';
            sp2.style.cssText = 'display:inline-flex;align-items:center;vertical-align:-0.15em';
            sp2.innerHTML = svg('code', 0);
            if (node.parentNode) node.parentNode.replaceChild(sp2, node);
          }
          return;
        }
        if (last < txt.length) frag.appendChild(document.createTextNode(txt.slice(last)));
        if (node.parentNode) node.parentNode.replaceChild(frag, node);
      });
    } catch (e) { }
  }

  setTimeout(function () { swapIcons(); swapTextNodes(); }, 500);
  /* قبل كده كان فيه مؤقت كل 1.1 ثانية بيلف على كل نصوص الصفحة (TreeWalker) — ده كان بياكل المين ثريد
     أثناء التمرير. بقى: مرة واحدة بعد الرسم + MutationObserver على الإضافات الجديدة بس، وبحد أقصى كل 400ms. */
  var _icoT = 0, _icoScheduled = false;
  function runIconsSoon() {
    if (_icoScheduled) return;
    _icoScheduled = true;
    setTimeout(function () {
      _icoScheduled = false;
      var now = Date.now();
      if (now - _icoT < 400) return;
      _icoT = now;
      swapIcons(); swapTextNodes();
    }, 200);
  }
  try {
    var _icoMo = new MutationObserver(function (list) {
      for (var i = 0; i < list.length; i++) { if (list[i].addedNodes && list[i].addedNodes.length) { runIconsSoon(); return; } }
    });
    document.addEventListener('DOMContentLoaded', function () {
      runIconsSoon();
      var appEl = document.getElementById('app');
      if (appEl) _icoMo.observe(appEl, { childList: true, subtree: true });
    });
  } catch (e) { }

  /* emoji chips render as empty boxes on devices without an emoji font: swap in inline SVG */
  var ICONS = {
    '\u26A1': '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M13 2 4 14h6l-1 8 9-12h-6l1-8z"/></svg>',
    '\uD83D\uDD25': '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M12 2c1 4-3 5-3 9a3 3 0 0 0 6 0c0-1-.3-1.8-.7-2.6C16.6 10 18 12.4 18 15a6 6 0 1 1-12 0c0-5 4-7 6-13z"/></svg>',
    '\uD83D\uDC64': '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm0 2c-4 0-7 2-7 5v1h14v-1c0-3-3-5-7-5z"/></svg>',
    '\uD83D\uDD14': '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M12 2a6 6 0 0 0-6 6v3l-2 4h16l-2-4V8a6 6 0 0 0-6-6zm0 20a3 3 0 0 0 3-3H9a3 3 0 0 0 3 3z"/></svg>'
  };
  function fixChipIcons() { swapIcons(); }
  /* كان فيه مؤقتين (1200ms + 400ms) بيعملوا نفس الشغل — اتشالوا، والمراقب فوق بيغطيهم */
  setTimeout(fixChipIcons, 400);

  async function get(path) {
    var r = await fetch(API + path, { headers: token() ? { authorization: 'Bearer ' + token() } : {} });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  }
  async function load() {
    if (prog && me) return;
    if (!token()) return;
    if (busy) return;
    busy = true;
    try { prog = (await get('/me/progress')).lessons || {}; } catch (e) { prog = {}; }
    try { me = await get('/me'); } catch (e) { me = null; }
    try { var tj = await get('/tracks'); apiTracks = (tj.tracks || []).length || null; } catch (e) { apiTracks = null; }
    busy = false;
  }

  function firstMins() {
    var tl = window.CURRICULUM || [];
    for (var i = 0; i < tl.length; i++) {
      if (tl[i].id !== 'basics') continue;
      var l = (tl[i].lessons || [])[0];
      if (l && Number(l.minutes) > 0) return ' — ' + Math.round(Number(l.minutes)) + ' دقايق';
    }
    return '';
  }
  function tracks() {
    var all = (window.CURRICULUM || []).filter(function (t) { return (t.lessons || []).length; });
    var srv = (window.SRV_CURRICULUM || []).map(function (t) { return t && t.id; }).filter(Boolean);
    if (srv.length) return all.filter(function (t) { return srv.indexOf(t.id) >= 0; });   /* السيرفر بيقول المنشور إيه */
    return all.filter(function (t) { return !t.hidden; });
  }
  function doneCount(t) { return (t.lessons || []).filter(function (l) { return prog && prog[l.id] && prog[l.id].status === 'completed'; }).length; }
  function totalDone() { var n = 0; tracks().forEach(function (t) { n += doneCount(t); }); return n; }
  function lastLesson() {
    var best = null;
    Object.keys(prog || {}).forEach(function (id) {
      var p = prog[id];
      if (!p || p.status !== 'completed' || !p.completed_at) return;
      if (!best || String(p.completed_at) > String(best.at)) best = { id: id, at: p.completed_at };
    });
    if (!best) return null;
    for (var i = 0; i < tracks().length; i++) {
      var ls = tracks()[i].lessons || [];
      for (var k = 0; k < ls.length; k++) {
        if (ls[k].id === best.id) return { track: tracks()[i], lesson: ls[k + 1] || ls[k], last: ls[k] };
      }
    }
    return null;
  }

  function draw() {
    var a = app();
    if (!a) return;
    try { document.body.classList.add('mc-home2'); } catch (e) {}
    var u = (me && (me.user || (me.data && me.data.user))) || {};
    var name = (u && u.name) ? u.name : '';   /* الزائر: مفيش اسم وهمي */
    var xp = u.xp != null ? u.xp : 0;
    var streak = (u.streak && u.streak.count != null) ? Number(u.streak.count) || 0 : 0;
    var done = totalDone();
    var next = lastLesson();
    var ts = tracks();
    var allTotal = (function () { var n = 0; ts.forEach(function (t) { n += (t.lessons || []).length; }); return n; })();
    var allDone = allTotal > 0 && totalDone() >= allTotal;   /* خلّص كل حاجة: مفيش «كمّل آخر درس» */
    if (allDone) next = null;
    function reviewHref() {   /* آخر درس خلصه فعلاً، وإلا خريطة المسارات */
      var best = null;
      Object.keys(prog || {}).forEach(function (id) {
        var p = prog[id];
        if (!p || p.status !== 'completed' || !p.completed_at) return;
        if (!best || String(p.completed_at) > String(best.at)) best = { id: id, at: p.completed_at };
      });
      return best ? '#/lesson/' + best.id : '#/roadmap';
    }
    var shown = ts.slice(0, 6);
    var shortcuts = [
      ['#/courses', 'الكورسات'], ['#/roadmap', 'المسارات'], ['#/exams', 'الاختبارات'],
      ['#/playground', 'مساحة التجربة'], ['#/leaderboard', 'لوحة المتصدرين'], ['#/account', 'حسابي']
    ];
    var more = [
      ['#/forum', 'المنتدى'], ['#/daily', 'تحدي اليوم'], ['#/mentor', 'المدرّس الذكي'],
      ['#/certificate', 'شهاداتي'], ['#/gallery', 'المعرض'], ['#/glossary', 'القاموس'],
      ['#/battles', 'المعارك'], ['#/review', 'المراجعة'], ['#/focus', 'وضع التركيز']
    ];
    a.innerHTML = '<section class="sec" style="padding-top:14px" id="mcHome2">' +
      '<div class="card" style="background:linear-gradient(160deg,rgba(124,92,255,.16),rgba(10,10,20,.6));border:1px solid rgba(124,92,255,.35)">' +
      '<div class="crumb">أهلاً بيك</div>' +
      '<h1 style="margin:6px 0 4px;font-size:clamp(22px,5vw,30px)">' + (name ? esc(name) : 'MAHMOUD CODE') + '</h1>' +
      '<p style="color:var(--muted);margin:0;font-size:14px">كمّل من حيث وقفت — كل درس قصير وبيمشي معاك خطوة خطوة.</p>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px">' +
      '<div class="stat" style="flex:1;min-width:90px"><b>' + done + '</b><span>درس خلصته</span></div>' +
      '<div class="stat" style="flex:1;min-width:90px"><b>' + xp + '</b><span>XP</span></div>' +
      '<div class="stat" style="flex:1;min-width:90px"><b>' + streak + '</b><span>يوم ستريك</span></div>' +
      '<div class="stat" style="flex:1;min-width:90px"><b>' + practiceCount() + '</b><span>تمرين كود</span></div>' +
      '</div></div>' +
      (allDone
        ? '<div class="card" style="margin-top:12px"><div class="crumb">خلصت كل الدروس</div>' +
          '<div style="font-weight:700;margin-top:6px">' + done + ' من ' + allTotal + ' درس مكتمل — فاضل بس اختبار المسار</div>' +
          '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px">' +
          '<a class="btn btn-primary btn-sm" href="#/exams">جرّب اختبار المسار</a>' +
          '<a class="btn btn-ghost btn-sm" href="' + reviewHref() + '">راجع درس</a></div></div>'
        : next
        ? '<div class="card" style="margin-top:12px"><div class="crumb">كمّل آخر درس</div>' +
          '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:6px">' +
          '<div style="flex:1;min-width:160px"><div style="font-weight:800;font-size:15px">' + esc(next.lesson.title || '') + '</div>' +
          '<div class="crumb">' + mix(next.track.title || '') + '</div></div>' +
          '<a class="btn btn-primary btn-sm" href="#/lesson/' + esc(next.lesson.id) + '">كمّل الدرس</a></div></div>'
        : '<div class="card" style="margin-top:12px"><div class="crumb">ابدأ من هنا</div>' +
          '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:6px">' +
          '<div style="flex:1;min-width:160px;font-weight:700">أول درس في أساسيات البرمجة مجاني' + firstMins() + '</div>' +
          '<a class="btn btn-primary btn-sm" href="#/roadmap">اختار مسارك</a></div></div>') +
      quickPracticeCard() +
      '<div class="sec-head" style="margin-top:20px"><div><h2 style="margin:0">المسارات</h2><p class="crumb" style="margin:4px 0 0">' + (apiTracks || ts.length) + ' مسار — من الصفر للاحتراف</p></div>' +
      '<a class="btn btn-ghost btn-sm" href="#/roadmap">الكل</a></div>' +
      '<div class="h2-grid">' + shown.map(function (t) {
        var d = doneCount(t), n = (t.lessons || []).length, pct = n ? Math.round(d * 100 / n) : 0;
        return '<a class="card h2-track" href="#/track/' + esc(t.id) + '">' +
          '<div style="font-weight:800;font-size:14px">' + mix(t.title || t.id) + '</div>' +
          '<div class="crumb" style="margin-top:2px">' + d + ' من ' + n + ' درس</div>' +
          '<div class="h2-bar">' + (pct > 0 ? '<i style="width:' + pct + '%"></i>' : '') + '</div></a>';
      }).join('') + '</div>' +
      '<div class="sec-head" style="margin-top:20px"><div><h2 style="margin:0">اختصارات</h2></div></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' + shortcuts.map(function (s) {
        return '<a class="btn btn-ghost btn-sm" href="' + s[0] + '">' + s[1] + '</a>';
      }).join('') + '</div>' +
      '<details><summary>كل المميزات</summary><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">' +
      more.map(function (s) { return '<a class="btn btn-ghost btn-sm" href="' + s[0] + '">' + s[1] + '</a>'; }).join('') +
      (staff() ? '<a class="btn btn-ghost btn-sm" href="#/admin">لوحة الإدارة</a>' : '') +
      '</div></details></section>';
  }

  /* كارت «تمرين سريع»: أول درس فيه تمرين ولسه مخلصتوش */
  function quickPracticeCard() {
    var pick = null;
    try {
      var lists = window.CURRICULUM || [];
      var isDone = function (id) { return !!(prog && prog[id] && prog[id].status === 'completed'); };
      var hasPr = function (l) { return !!(l && (l.task || (l.checks && l.checks.length))); };
      for (var i = 0; i < lists.length && !pick; i++) {
        var ls = lists[i].lessons || [];
        for (var j = 0; j < ls.length; j++) { if (hasPr(ls[j]) && !isDone(ls[j].id)) { pick = { l: ls[j], t: lists[i] }; break; } }
      }
      if (!pick) {
        for (var a = 0; a < lists.length && !pick; a++) {
          var ls2 = lists[a].lessons || [];
          for (var b = 0; b < ls2.length; b++) { if (hasPr(ls2[b])) { pick = { l: ls2[b], t: lists[a] }; break; } }
        }
      }
    } catch (e) { }
    if (!pick) return '';
    return '<div class="card" style="margin-top:12px"><div class="crumb">تمرين سريع</div>' +
      '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:6px">' +
      '<div style="flex:1;min-width:160px"><div style="font-weight:800;font-size:15px">' + esc(pick.l.title || '') + '</div>' +
      '<div class="crumb">' + mix(pick.t.title || '') + ' · تكتب الكود والمنصة تصحّحه في ثانية</div></div>' +
      '<a class="btn btn-ghost btn-sm" href="#/practice/' + esc(pick.l.id) + '">✏️ اتمرن</a></div></div>';
  }

  /* عدد الدروس اللي فيها تمرين كود — رقم حقيقي من المنهج */
  function practiceCount() {
    var n = 0;
    try {
      (window.CURRICULUM || []).forEach(function (t) {
        (t.lessons || []).forEach(function (l) { if (l && (l.task || (l.checks && l.checks.length))) n++; });
      });
    } catch (e) { }
    return n;
  }

  async function render() {
    if (!isHome()) { try { document.body.classList.remove('mc-home2'); } catch (e) {} return; }
    /* الأدمن بس هو اللي بيتحوّل — أي حد تاني بيشوف الرئيسية فعلًا */
    try {
      var u = null; try { u = JSON.parse(localStorage.getItem('mcode.user') || 'null'); } catch (e) {}
      var staff = u && (u.role === 'admin' || u.role === 'teacher');
      if (staff) { location.replace('#/admin-hub'); return; }
    } catch (e) {}
    draw();
    await load();
    if (isHome()) draw();
    /* مفيش حلقة إعادة رسم كل 400ms: لو المحتوى مش موجود بعد التحميل نرسمه مرة واحدة بس */
    if (isHome() && !document.getElementById('mcHome2')) draw();
  }

  window.addEventListener('hashchange', function () { setTimeout(render, 250); });
  setTimeout(render, 800);
})();
