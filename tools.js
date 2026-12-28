/* MAHMOUD CODE — learning tools: glossary, flashcards (Leitner), quick quiz, concept map.
   Loaded after app.js; adds routes and nav links without touching the core router. */
(function () {
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const KEY = 'mc.cards.v1', QKEY = 'mc.quiz.v1';

  function loadCards() { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } }
  function saveCards(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { } }
  function loadQuiz() { try { return JSON.parse(localStorage.getItem(QKEY) || '{}'); } catch (e) { return {}; } }
  function saveQuiz(o) { try { localStorage.setItem(QKEY, JSON.stringify(o)); } catch (e) { } }

  const INTERVAL = { 1: 1, 2: 2, 3: 4, 4: 8, 5: 16 };
  const DAY = 86400000;

  function allLessons() { return (window.CURRICULUM || []).reduce((a, t) => a.concat((t.lessons || []).map((l) => Object.assign({ track: t.id, trackTitle: t.title }, l))), []); }
  function trackOf(id) { return (window.CURRICULUM || []).find((t) => t.id === id); }
  function lessonById(id) { return allLessons().find((l) => l.id === id); }
  function doneMap() { return (window.S && window.S.done) || {}; }

  /* ---------- cards ---------- */
  function buildCards() {
    const cards = [];
    (window.GLOSSARY || []).forEach((g) => {
      cards.push({ id: 't:' + g.en, kind: 'term', front: g.en, back: g.ar + ' — ' + g.d, lesson: g.l });
    });
    allLessons().forEach((l) => {
      if (!l.goal) return;
      cards.push({ id: 'l:' + l.id, kind: 'lesson', front: 'درس: ' + l.title, back: l.goal, lesson: l.id });
    });
    return cards;
  }
  function cardState(map, id) {
    const st = map[id];
    if (!st) return { box: 1, due: 0, reviews: 0, correct: 0 };
    return st;
  }
  function dueCards() {
    const map = loadCards(), now = Date.now();
    return buildCards().filter((c) => cardState(map, c.id).due <= now);
  }
  function reviewCard(id, ok) {
    const map = loadCards();
    const st = cardState(map, id);
    const box = ok ? Math.min(5, st.box + 1) : 1;
    map[id] = { box: box, due: Date.now() + (INTERVAL[box] || 1) * DAY, reviews: st.reviews + 1, correct: st.correct + (ok ? 1 : 0) };
    saveCards(map);
    if (window.Data && Data.online() && Data.flashReview) { Data.flashReview(id, ok).catch(() => { }); }
    return map[id];
  }

  function serverCards() {
    if (!(window.Data && Data.online() && Data.flashcards)) return Promise.resolve(null);
    return Data.flashcards(true).then((r) => {
      const map = loadCards();
      (r.cards || []).forEach((c) => {
        map[c.card_id] = { box: c.box || 1, due: c.due_at ? new Date(c.due_at).getTime() : 0, reviews: c.reviews || 0, correct: c.correct || 0 };
      });
      saveCards(map);
      return r;
    }).catch(() => null);
  }

  function renderCards() {
    const due = dueCards();
    const map = loadCards();
    const total = buildCards().length;
    const learned = Object.keys(map).filter((k) => map[k].box >= 4).length;
    const app = document.getElementById('app');
    app.innerHTML = `<div class="sec-head" style="margin-top:8px"><div><h2>بطاقات المراجعة</h2>
      <p>بطاقات بتتولد من دروسك ومصطلحات المنصة. النظام بسيط: صح → البطاقة تتباعد، غلط → ترجع من الأول.</p></div>
      <span class="pill">${due.length} مستحقة من ${total}</span></div>
      <div class="grid g3" style="margin-bottom:14px">
        <div class="stat"><b>${total}</b><span>بطاقة</span></div>
        <div class="stat"><b>${Object.keys(map).length}</b><span>اتعرفت</span></div>
        <div class="stat"><b>${learned}</b><span>محفوظة (مستوى 4+)</span></div>
      </div>
      <div id="cardBox"></div>`;
    const box = document.getElementById('cardBox');
    let i = 0, flipped = false;
    function draw() {
      if (!due.length) {
        box.innerHTML = '<div class="card" style="text-align:center;padding:30px"><h3>مفيش بطاقات مستحقة النهاردة ✓</h3><p style="color:var(--muted)">ارجع بكرة، أو راجع درس جديد عشان تفتح بطاقات أكتر.</p><a class="btn btn-primary btn-sm" href="#/roadmap">اختار مسار</a></div>';
        return;
      }
      if (i >= due.length) {
        box.innerHTML = '<div class="card" style="text-align:center;padding:30px"><h3>خلصت الجلسة 🎉</h3><p style="color:var(--muted)">راجعت ' + due.length + ' بطاقة. البطاقات اللي عرفتها هترجع بعد أيام، واللي غلطت فيها هترجع بكرة.</p><button class="btn btn-primary btn-sm" id="again">جلسة تانية</button></div>';
        const ag = document.getElementById('again');
        if (ag) ag.onclick = () => { i = 0; draw(); };
        return;
      }
      const c = due[i];
      box.innerHTML = `<div class="card" style="min-height:190px;display:flex;flex-direction:column;justify-content:center;text-align:center">
        <div class="crumb">${i + 1} / ${due.length} · ${c.kind === 'term' ? 'مصطلح' : 'درس'}</div>
        <h2 style="margin:14px 0;font-size:26px">${esc(c.front)}</h2>
        <div id="back" style="color:var(--muted);font-size:15px;min-height:44px"></div>
        <div style="display:flex;gap:8px;justify-content:center;margin-top:16px;flex-wrap:wrap">
          <button class="btn btn-ghost btn-sm" id="flip">${flipped ? 'اخفي الجواب' : 'اظهر الجواب'}</button>
          <button class="btn btn-ghost btn-sm" id="openLesson">افتح الدرس</button>
        </div>
        <div id="rate" style="display:${flipped ? 'flex' : 'none'};gap:8px;justify-content:center;margin-top:14px">
          <button class="btn btn-primary btn-sm" id="good">عرفتها</button>
          <button class="btn btn-ghost btn-sm" id="bad" style="color:var(--red)">مش متأكد</button>
        </div></div>`;
      const back = document.getElementById('back');
      document.getElementById('flip').onclick = () => { flipped = !flipped; draw(); };
      document.getElementById('openLesson').onclick = () => { location.hash = '#/lesson/' + c.lesson; };
      if (flipped) back.innerHTML = esc(c.back);
      const good = document.getElementById('good'), bad = document.getElementById('bad');
      if (good) good.onclick = () => { reviewCard(c.id, true); i++; flipped = false; draw(); };
      if (bad) bad.onclick = () => { reviewCard(c.id, false); i++; flipped = false; draw(); };
    }
    draw();
  }

  /* ---------- quiz ---------- */
  function shuffle(arr, seed) {
    const a = arr.slice();
    let s = seed || 7;
    for (let i = a.length - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor((s / 233280) * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function quizFor(lessonId) {
    const L = lessonById(lessonId);
    if (!L) return [];
    const g = window.GLOSSARY || [];
    const inTrack = g.filter((x) => { const l = lessonById(x.l); return l && l.track === L.track; });
    const pool = inTrack.length >= 5 ? inTrack : g;
    const seed = lessonId.split('').reduce((s, ch) => s + ch.charCodeAt(0), 0);
    const picked = shuffle(pool, seed).slice(0, Math.min(5, pool.length));
    return picked.map((term, idx) => {
      const others = shuffle(g.filter((x) => x.en !== term.en), seed + idx + 3).slice(0, 3).map((x) => x.d);
      const opts = shuffle([term.d].concat(others), seed + idx + 11);
      return { q: 'إيه معنى «' + term.ar + '» (' + term.en + ')؟', opts: opts, right: opts.indexOf(term.d), lesson: term.l };
    });
  }
  function renderQuiz(lessonId) {
    const L = lessonById(lessonId) || allLessons()[0];
    if (window.Data && Data.online() && Data.quizResults) {
      Data.quizResults().then((r) => {
        const s2 = loadQuiz();
        (r.results || []).forEach((x) => { s2[x.lesson_id] = { best: x.best_score || 0, total: x.total || 5, tries: x.attempts || 0, at: x.last_at ? new Date(x.last_at).getTime() : Date.now() }; });
        saveQuiz(s2);
      }).catch(() => { });
    }
    const qs = quizFor(L.id);
    const app = document.getElementById('app');
    const saved = loadQuiz();
    const prev = saved[L.id];
    app.innerHTML = `<div class="sec-head" style="margin-top:8px"><div><h2>اختبار سريع</h2>
      <p>5 أسئلة على مفاهيم ${esc(L.trackTitle || '')} — مش بديل عن الدرس، ده تأكيد إن الفكرة وصلت.</p></div>
      <span class="pill">${prev ? 'أفضل نتيجة: ' + prev.best + '/' + prev.total : 'أول محاولة'}</span></div>
      <div id="qz"></div>`;
    const box = document.getElementById('qz');
    if (!qs.length) { box.innerHTML = '<div class="card"><p>مفيش أسئلة للمسار ده لسه.</p></div>'; return; }
    let answers = new Array(qs.length).fill(-1);
    function draw() {
      box.innerHTML = qs.map((q, i) => `<div class="card" style="margin-bottom:10px">
        <div class="crumb">سؤال ${i + 1}</div>
        <h4 style="margin:8px 0 12px">${esc(q.q)}</h4>
        ${q.opts.map((o, j) => `<label style="display:block;padding:8px 10px;border:1px solid var(--line);border-radius:10px;margin-bottom:6px;cursor:pointer">
          <input type="radio" name="q${i}" value="${j}" ${answers[i] === j ? 'checked' : ''} style="margin-inline-end:8px">${esc(o)}</label>`).join('')}
      </div>`).join('') + `<div class="card" style="text-align:center"><button class="btn btn-primary" id="sub">صحّح الاختبار</button><div id="res" style="margin-top:12px"></div></div>`;
      box.querySelectorAll('input[type=radio]').forEach((r) => r.onchange = () => { answers[+r.name.slice(1)] = +r.value; });
      document.getElementById('sub').onclick = () => {
        const score = qs.reduce((s, q, i) => s + (answers[i] === q.right ? 1 : 0), 0);
        const res = document.getElementById('res');
        const detail = qs.map((q, i) => `<div style="text-align:start;margin-top:8px;font-size:13.5px">${answers[i] === q.right ? '✅' : '❌'} ${esc(q.q)}<div class="crumb">الصح: ${esc(q.opts[q.right])}</div></div>`).join('');
        res.innerHTML = `<h3>${score} / ${qs.length}</h3><p style="color:var(--muted)">${score >= 4 ? 'تمام، الفكرة وصلت.' : 'راجع الدرس تاني قبل ما تكمل.'}</p>${detail}
          <div style="display:flex;gap:8px;justify-content:center;margin-top:12px"><a class="btn btn-ghost btn-sm" href="#/lesson/${L.id}">ارجع للدرس</a><button class="btn btn-primary btn-sm" id="retry">جرّب تاني</button></div>`;
        document.getElementById('retry').onclick = () => { answers = new Array(qs.length).fill(-1); draw(); };
        const s = loadQuiz(); const cur = s[L.id] || { best: 0, total: qs.length, tries: 0 };
        s[L.id] = { best: Math.max(cur.best, score), total: qs.length, tries: (cur.tries || 0) + 1, at: Date.now() };
        saveQuiz(s);
        if (window.Data && Data.online() && Data.quizSave) { Data.quizSave(L.id, score, qs.length).catch(() => { }); }
      };
    }
    draw();
  }

  /* ---------- glossary ---------- */
  function renderGlossary(q) {
    const app = document.getElementById('app');
    const terms = window.GLOSSARY || [];
    app.innerHTML = `<div class="sec-head" style="margin-top:8px"><div><h2>قاموس المصطلحات</h2>
      <p>${terms.length} مصطلح: الاسم الإنجليزي، العربي، والشرح — وكل واحد مفتاح لدرسه.</p></div></div>
      <div class="card" style="margin-bottom:14px"><input id="gq" placeholder="ابحث: variable، دالة، حلقة…" value="${esc(q || '')}" style="width:100%;padding:12px 14px;border-radius:12px;border:1px solid var(--line-2);background:rgba(255,255,255,.05);color:#fff;font-family:inherit"></div>
      <div id="glist" class="grid g2"></div>`;
    const list = document.getElementById('glist');
    const draw = (s) => {
      const needle = (s || '').trim().toLowerCase();
      const rows = terms.filter((t) => !needle || (t.en + ' ' + t.ar + ' ' + t.d).toLowerCase().includes(needle));
      list.innerHTML = rows.length ? rows.map((t) => `<div class="card">
        <div class="crumb">${esc(t.en)}</div>
        <h4 style="margin:6px 0 8px">${esc(t.ar)}</h4>
        <p style="color:var(--muted);font-size:13.5px;margin:0 0 10px">${esc(t.d)}</p>
        <a class="btn btn-ghost btn-sm" href="#/lesson/${esc(t.l)}">افتح الدرس</a></div>`).join('') : '<div class="card"><p>مفيش مصطلح بالبحث ده.</p></div>';
    };
    draw(q);
    document.getElementById('gq').oninput = (e) => draw(e.target.value);
  }

  /* ---------- concept map ---------- */
  function renderMap() {
    const app = document.getElementById('app');
    const tracks = window.CURRICULUM || [];
    const done = doneMap();
    const parts = tracks.map((t) => {
      const ls = t.lessons || [];
      const doneCount = ls.filter((l) => done[l.id]).length;
      const firstUndone = ls.find((l) => !done[l.id]);
      return `<div class="card" style="margin-bottom:12px">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
          <h4 style="margin:0">${esc(t.title)}</h4>
          <span class="pill">${doneCount} / ${ls.length}</span>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:12px">
          ${ls.map((l) => {
            const isDone = !!done[l.id];
            const isNext = firstUndone && firstUndone.id === l.id;
            const bg = isDone ? 'rgba(46,230,168,.16)' : isNext ? 'rgba(124,92,255,.22)' : 'rgba(255,255,255,.04)';
            const bd = isDone ? 'rgba(46,230,168,.5)' : isNext ? 'rgba(124,92,255,.6)' : 'var(--line)';
            return `<a href="#/lesson/${esc(l.id)}" title="${esc(l.goal || '')}" style="padding:7px 11px;border-radius:10px;border:1px solid ${bd};background:${bg};font-size:12.5px;color:${isDone ? 'var(--green)' : isNext ? '#fff' : 'var(--muted)'};text-decoration:none">${isDone ? '✓ ' : isNext ? '▶ ' : ''}${esc(l.title)}</a>`;
          }).join('')}
        </div>
      </div>`;
    }).join('');
    app.innerHTML = `<div class="sec-head" style="margin-top:8px"><div><h2>خريطة المفاهيم</h2>
      <p>كل عقدة درس. الأبيض = اللي جاي، الأخضر = خلصته، الرمادي = لسه. اضغط أي عقدة تفتح الدرس.</p></div>
      <span class="pill">${Object.keys(done).length} درس مكتمل</span></div>${parts}`;
  }






  /* ---------- drag and build ---------- */
  function buildPanel() {
    const app = document.getElementById('app');
    if (!app || app.querySelector('#buildBox')) return;
    let code = currentCode() || '';
    let lines = code.split('\n').filter(function (l) { return l.trim(); });
    if (lines.length < 3) {
      const m = (location.hash || '').match(/lesson\/([a-z0-9-]+)/i);
      const lid = m ? m[1].toLowerCase() : '';
      const tr = (window.CURRICULUM || []).filter(function (t) {
        return (t.lessons || []).some(function (l) { return (l.id || '').toLowerCase() === lid; });
      })[0];
      if (tr) {
        const ls = tr.lessons.filter(function (l) { return (l.id || '').toLowerCase() === lid; })[0];
        if (ls && ls.solution) { code = ls.solution; lines = code.split('\n').filter(function (l) { return l.trim(); }); }
      }
    }
    if (lines.length < 3 || lines.length > 14) return;
    const box = document.createElement('div');
    box.className = 'card';
    box.id = 'buildBox';
    box.style.marginTop = '16px';
    box.innerHTML = '<div class="crumb">اسحب وركّب</div>' +
      '<p style="color:var(--muted);font-size:13.5px;margin:8px 0 12px">سطور الكود مبعترة. رتّبها بالترتيب الصح (اسحب بالفأرة، أو استخدم ▲ ▼ على الموبايل)، وبعدها دوس تحقّق.</p>' +
      '<ul id="buildList" style="list-style:none;margin:0 0 12px;padding:0"></ul>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-primary btn-sm" id="buildCheck">تحقّق</button>' +
      '<button class="btn btn-ghost btn-sm" id="buildShuffle">رتّب من جديد</button></div>' +
      '<div id="buildOut" style="margin-top:12px;font-size:13.5px"></div>';
    app.appendChild(box);
    const list = box.querySelector('#buildList');
    const out = box.querySelector('#buildOut');
    let order = [];
    function paint() {
      list.innerHTML = '';
      order.forEach(function (item, idx) {
        const li = document.createElement('li');
        li.draggable = true;
        li.dataset.idx = idx;
        li.style.cssText = 'display:flex;gap:8px;align-items:center;background:#0a0a14;border:1px solid var(--line);border-radius:10px;padding:8px 10px;margin-bottom:6px;cursor:grab';
        li.innerHTML = '<span style="color:var(--muted);font-size:12px">' + (idx + 1) + '</span>' +
          '<code style="flex:1;font-family:var(--mono);font-size:12.5px;direction:ltr;text-align:left;color:#cfc9ee;white-space:pre-wrap">' + esc(item.l) + '</code>' +
          '<span style="display:flex;flex-direction:column;gap:2px"><button class="btn btn-ghost btn-sm" data-up="' + idx + '" style="padding:0 6px;line-height:1.1">▲</button>' +
          '<button class="btn btn-ghost btn-sm" data-down="' + idx + '" style="padding:0 6px;line-height:1.1">▼</button></span>';
        li.addEventListener('dragstart', function (e) { e.dataTransfer.setData('text/plain', String(idx)); });
        li.addEventListener('dragover', function (e) { e.preventDefault(); });
        li.addEventListener('drop', function (e) {
          e.preventDefault();
          const from = Number(e.dataTransfer.getData('text/plain'));
          const to = idx;
          if (isNaN(from) || from === to) return;
          const moved = order.splice(from, 1)[0];
          order.splice(to, 0, moved);
          paint();
        });
        list.appendChild(li);
      });
      list.querySelectorAll('[data-up]').forEach(function (b) {
        b.onclick = function () { const i = +b.dataset.up; if (i > 0) { const t = order[i - 1]; order[i - 1] = order[i]; order[i] = t; paint(); } };
      });
      list.querySelectorAll('[data-down]').forEach(function (b) {
        b.onclick = function () { const i = +b.dataset.down; if (i < order.length - 1) { const t = order[i + 1]; order[i + 1] = order[i]; order[i] = t; paint(); } };
      });
    }
    function reset() {
      order = lines.map(function (l, i) { return { l: l, i: i }; });
      for (let k = order.length - 1; k > 0; k--) {
        const j = Math.floor(Math.random() * (k + 1));
        const t = order[k]; order[k] = order[j]; order[j] = t;
      }
      out.innerHTML = '';
      paint();
    }
    box.querySelector('#buildShuffle').onclick = reset;
    box.querySelector('#buildCheck').onclick = function () {
      const wrong = [];
      order.forEach(function (item, idx) { if (item.i !== idx) wrong.push(idx + 1); });
      if (!wrong.length) {
        out.innerHTML = '<span style="color:#4ade80">صح ١٠٠٪ — الترتيب مظبوط زي ما الكود بيتنفذ.</span>';
        try { localStorage.setItem('mc_build_ok', String(Date.now())); } catch (e) {}
      } else {
        out.innerHTML = '<span style="color:#f87171">مش مظبوط لسه. أول سطر غلط عند رقم ' + wrong[0] + '.</span>' +
          '<div style="color:var(--muted);margin-top:6px">سيبك من الباقي دلوقتي: بص على السطر رقم ' + wrong[0] + ' وإيه اللي لازم يسبقه.</div>';
      }
    };
    reset();
  }

  /* ---------- explain it five ways ---------- */
  const WAYS = [
    ['child', 'لطفل عنده 8 سنين', '🧒'],
    ['life', 'تشبيه من الحياة', '🏠'],
    ['example', 'مثال بالكود', '💻'],
    ['tech', 'التعريف التقني', '🎓'],
    ['mistake', 'غلطة شائعة', '⚠️']
  ];
  function explainPanel() {
    const app = document.getElementById('app');
    if (!app || app.querySelector('#exBox')) return;
    const all = window.EXPLAIN5 || [];
    if (!all.length) return;
    const h = app.querySelector('h1, h2, .lesson-title, .crumb');
    const title = (h ? h.innerText : '') + ' ' + (document.title || '');
    const byId = {};
    all.forEach(function (c) { byId[c.id] = c; });
    const route = (location.hash || '');
    const m = route.match(/lesson\/([a-z0-9-]+)/i);
    const lid = m ? m[1].toLowerCase() : '';
    const OVER = window.LESSON_CONCEPTS || {};
    let picks = [];
    (OVER[lid] || []).forEach(function (id) { if (byId[id]) picks.push(byId[id]); });
    if (!picks.length) {
      const t = title.toLowerCase();
      picks = all.filter(function (c) {
        return c.keys.some(function (k) {
          const kk = k.toLowerCase().trim();
          if (kk.length < 4) return false;
          return t.indexOf(kk) !== -1;
        });
      });
    }
    if (!picks.length) picks = [all[0]];
    picks = picks.slice(0, 2);
    const box = document.createElement('div');
    box.className = 'card';
    box.id = 'exBox';
    box.style.marginTop = '16px';
    box.innerHTML = '<div class="crumb">اشرحها بخمس طرق</div>' +
      '<p style="color:var(--muted);font-size:13.5px;margin:8px 0 12px">نفس الفكرة بخمس زوايا: طفل، تشبيه من الحياة، كود، تعريف تقني، وغلطة شائعة.</p>' +
      '<div id="exChips" style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px"></div>' +
      '<div id="exBody"></div>';
    app.appendChild(box);
    const chips = box.querySelector('#exChips');
    const body = box.querySelector('#exBody');
    function render(i) {
      const c = picks[i];
      body.innerHTML = WAYS.map(function (w) {
        const v = c.w[w[0]] || '';
        const isCode = w[0] === 'example';
        return '<div class="ex-way"><div class="ex-t">' + w[2] + ' ' + w[1] + '</div>' +
          (isCode ? '<pre>' + esc(v) + '</pre>' : '<p>' + esc(v) + '</p>') + '</div>';
      }).join('');
      [].forEach.call(chips.children, function (b, j) { b.className = 'btn btn-sm ' + (j === i ? 'btn-primary' : 'btn-ghost'); });
    }
    picks.forEach(function (c, i) {
      const b = document.createElement('button');
      b.className = 'btn btn-ghost btn-sm';
      b.textContent = c.name;
      b.onclick = function () { render(i); };
      chips.appendChild(b);
    });
    render(0);
  }

  /* ---------- arabic line-by-line translator ---------- */
  const AR = [
    [/^\s*\/\//, function (m, line) { return 'تعليق — الكود اللي بعده مش بيتنفذ، ده شرح للبني آدمين.'; }],
    [/^\s*let\s+([A-Za-z_$][\w$]*)\s*=\s*(.+?);?\s*$/, function (m) { return 'بنعمل متغير اسمه «' + m[1] + '» ونحط فيه القيمة ' + m[2] + '. المتغير ده ممكن نغيّره بعدين.'; }],
    [/^\s*const\s+([A-Za-z_$][\w$]*)\s*=\s*(.+?);?\s*$/, function (m) { return 'بنعرّف ثابت اسمه «' + m[1] + '» بقيمة ' + m[2] + '. الثابت مش بيتغير بعد كده.'; }],
    [/^\s*var\s+([A-Za-z_$][\w$]*)/, function (m) { return 'الطريقة القديمة لتعريف متغير اسمه «' + m[1] + '». الأفضل تستخدم let.'; }],
    [/^\s*([A-Za-z_$][\w$]*)\s*\+=\s*(.+?);?\s*$/, function (m) { return 'زوّد على «' + m[1] + '» القيمة ' + m[2] + ' (يعني ' + m[1] + ' = ' + m[1] + ' + ' + m[2] + ').'; }],
    [/^\s*([A-Za-z_$][\w$]*)\s*=\s*(.+?);?\s*$/, function (m) { return 'غيّر قيمة «' + m[1] + '» وخليها ' + m[2] + '.'; }],
    [/^\s*for\s*\((.*)\)/, function (m) { return 'حلقة تكرار: هتلف على الأوامر اللي جواها. الجزء جوه الأقواس بيقول: ' + m[1] + ' — ابدأ، وكرر طالما الشرط صح، وحدّث العداد كل لفة.'; }],
    [/^\s*while\s*\((.*)\)/, function (m) { return 'حلقة بتفضل تلف طالما الشرط «' + m[1] + '» صح.'; }],
    [/^\s*if\s*\((.*)\)/, function (m) { return 'شرط: لو «' + m[1] + '» طلع صح، نفّذ اللي جوه الأقواس.'; }],
    [/^\s*else\s+if\s*\((.*)\)/, function (m) { return 'شرط بديل: لو اللي قبله مش صح، جرّب «' + m[1] + '».'; }],
    [/^\s*else\b/, function () { return 'الحالة الأخيرة: لو كل الشروط اللي فوق مش صح، نفّذ ده.'; }],
    [/^\s*function\s+([A-Za-z_$][\w$]*)\s*\(([^)]*)\)/, function (m) { return 'بنعرّف دالة اسمها «' + m[1] + '» بتاخد (' + (m[2] || 'مفيش مدخلات') + ') ولما تناديها بتنفّذ الأوامر اللي جواها.'; }],
    [/^\s*return\s*(.*?);?\s*$/, function (m) { return 'بترجع القيمة ' + (m[1] || '(فاضية)') + ' للكود اللي نادى الدالة، وتوقف الدالة عند السطر ده.'; }],
    [/console\.log\s*\((.*)\)/, function (m) { return 'بنطبع في الكونسول: ' + m[1] + '.'; }],
    [/^\s*\}\s*else\s*\{/, function () { return 'قفل بلوك الـ if وافتح بلوك else.'; }],
    [/^\s*\}\s*$/, function () { return 'قفل البلوك اللي كان مفتوح.'; }],
    [/^\s*\{\s*$/, function () { return 'افتح بلوك — الأوامر اللي جواه بتتنفذ مع بعض.'; }],
    [/\.push\s*\((.*)\)/, function (m) { return 'ضيف ' + m[1] + ' في آخر المصفوفة.'; }],
    [/\.length\b/, function () { return 'عدد العناصر في المصفوفة أو حروف النص.'; }],
    [/^\s*[A-Za-z_$][\w$]*\s*\+\+\s*;?\s*$/, function () { return 'زوّد العداد واحد.'; }],
    [/^\s*[A-Za-z_$][\w$]*\s*--\s*;?\s*$/, function () { return 'قلّل العداد واحد.'; }],
    [/^\s*[A-Za-z_$][\w$]*\s*\(.*\)\s*;?\s*$/, function (m, line) { return 'نادي دالة: ' + line.trim().replace(/;$/, '') + ' — يعني نفّذ الأوامر اللي جواها.'; }],
    [/^\s*$/, function () { return ''; }]
  ];
  function explainLine(line) {
    for (const [re, fn] of AR) {
      const m = line.match(re);
      if (m) { try { return fn(m, line); } catch (e) { return ''; } }
    }
    return 'سطر تنفيذ: ' + line.trim();
  }
  function openXtra(kind) {
    if (!window.modal) return;
    var host = window.modal('<div id="mcXtraHost"></div>');
    host = document.getElementById('mcXtraHost') || host;
    if (!host) return;
    /* محرر صغير جوه النافذة: الأدوات بتشتغل على كود المشهد، وتقدر تعدّله قبل ما تجرّب */
    var startCode = currentCode();   /* قبل ما المحرر يتضاف للصفحة، وإلا هيقرا نفسه وهو فاضي */
    var edWrap = document.createElement('div');
    edWrap.style.cssText = 'margin-bottom:12px';
    edWrap.innerHTML = '<div class="crumb" style="margin-bottom:6px">الكود اللي هتشتغل عليه — تقدر تعدّله</div>' +
      '<textarea id="mcXtraEd" spellcheck="false" dir="ltr" placeholder="اكتب كود هنا…" style="width:100%;min-height:120px;padding:10px;border-radius:10px;border:1px solid var(--line-2);background:#08080f;color:#e5e7eb;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:13px;direction:ltr;text-align:left"></textarea>';
    host.appendChild(edWrap);
    var edTa = edWrap.querySelector('#mcXtraEd');
    if (edTa) edTa.value = startCode;
    try {
      if (kind === 'predict') predictPanel(host);
      else if (kind === 'trace') tracePanel(host);
      else translatorPanel(host);
    } catch (e) { }
  }
  window.__mcXtra = { open: openXtra };

  function xtraSlot() {
    /* one fixed slot at the end of #app for the extra panels: they stack inside it, so adding
       a panel never moves the ones already on screen (that was the 0.46 CLS on lesson pages) */
    var app = document.getElementById('app');
    if (!app) return null;
    var slot = document.getElementById('mcXtra');
    if (!slot) {
      slot = document.createElement('div');
      slot.id = 'mcXtra';
      app.appendChild(slot);
    }
    return slot;
  }

  function translatorPanel(host) {
    const app = host || document.getElementById('app');
    if (!app || (!host && app.querySelector('#arBox'))) return;
    const box = document.createElement('div');
    box.className = 'card';
    box.id = 'arBox';
    box.style.marginTop = '16px';
    box.innerHTML = '<div class="crumb">الكود بالعربي — سطر بسطر</div>' +
      '<p style="color:var(--muted);font-size:13.5px;margin:8px 0 12px">كل سطر في المحرر وجنبه معناه بالعربي المبسط. بيتحدّث مع الكود اللي في المحرر.</p>' +
      '<button class="btn btn-ghost btn-sm" id="arGo">اشرح الكود اللي في المحرر</button>' +
      '<div id="arOut" style="margin-top:12px"></div>';
    (host || xtraSlot() || app).appendChild(box);
    box.querySelector('#arGo').onclick = () => {
      const code = currentCode();
      const lines = code.split('\n');
      box.querySelector('#arOut').innerHTML = lines.map((ln) => {
        const ex = explainLine(ln);
        return '<div class="ar-line"><code>' + esc(ln || ' ') + '</code>' + (ex ? '<p>' + esc(ex) + '</p>' : '') + '</div>';
      }).join('');
    };
  }

  /* ---------- zero confusion: step execution + predict ---------- */
  (function xtraCss() {
    /* نافذة الأدوات على الموبايل: الكود الطويل بيمدّد النافذة برّه الشاشة — نمنعه */
    var st = document.createElement('style');
    st.textContent = '#mcXtraHost,#mcXtraHost .card{max-width:100%;min-width:0}' +
      '#mcXtraHost{overflow-x:hidden}' +
      '#mcXtraHost pre{max-width:100%;overflow-x:auto;white-space:pre}' +
      '#mcXtraHost code{word-break:normal}' +
      '#mcXtraHost textarea{box-sizing:border-box;max-width:100%;width:100%}' +
      /* النافذة نفسها كانت بتتوسّع برّه الشاشة لما جواها كود طويل */
      '.modal{min-width:0;max-width:100%}' +
      '#modalBody{min-width:0;max-width:100%;overflow-x:hidden}' +
      '#modalBody pre{max-width:100%;overflow-x:auto}';
    document.head.appendChild(st);
  })();

  function currentCode() {
    const mine = document.getElementById('mcXtraEd');       /* المحرر اللي جوه نافذة الأداة نفسها */
    if (mine) return mine.value;
    const wrap = document.querySelector('.CodeMirror');
    if (wrap && wrap.CodeMirror && typeof wrap.CodeMirror.getValue === 'function') {
      try { return wrap.CodeMirror.getValue(); } catch (e) { }
    }
    const ta = document.querySelector('#editor');
    if (ta) return ta.value;
    if (typeof window.__mcCurrentCode === 'function') {     /* كود المشهد الحالي في مشغّل الدروس */
      try { const c = window.__mcCurrentCode(); if (c) return c; } catch (e) { }
    }
    const pre = document.querySelector('#scCodeCard pre code, #scRunCard pre code');
    return pre ? pre.textContent : '';
  }
  function norm(s) { return String(s || '').replace(/\r/g, '').split('\n').map((x) => x.trim()).filter(Boolean).join('\n'); }

  /* المفسّر اللي بنستخدمه بيفهم JavaScript بس — لازم نقول ده للطالب بدل ما نطلّع خطأ غريب */
  function langOf(code) {
    const c = String(code || '');
    if (/#include|std::|cout\s*<<|cin\s*>>/.test(c)) return 'cpp';
    if (/^\s*(def\s+\w+\s*\(|import\s+\w+|from\s+\w+\s+import|print\s*\()/m.test(c)) return 'python';
    if (/System\.out\.println|public\s+static\s+void\s+main/.test(c)) return 'java';
    return 'js';
  }
  const LANG_NAME = { js: 'JavaScript', cpp: 'C++', python: 'Python', java: 'Java' };

  function renderTrace(host, code, line) {
    const r = window.MCTrace.run(code);
    if (!r.ok) { host.innerHTML = '<div class="callout warn">مش قادر أتبع الكود: ' + esc(r.error) + '</div>'; return null; }
    const steps = r.steps;
    if (!steps.length) { host.innerHTML = '<div class="callout warn">مفيش خطوات — اكتب كود فيه أوامر.</div>'; return null; }
    let at = 0;
    const lines = code.split('\n');
    function draw() {
      const st = steps[at];
      const vars = Object.keys(st.vars || {});
      host.innerHTML =
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px" class="trace-grid">' +
        '<div><div class="crumb">الكود — السطر الحالي مضيء</div><div class="trace-code">' +
        lines.map((ln, i) => '<div class="' + (i + 1 === st.line ? 'on' : '') + '"><span class="n">' + (i + 1) + '</span>' + esc(ln || ' ') + '</div>').join('') +
        '</div></div>' +
        '<div><div class="crumb">المتغيرات في الذاكرة</div><div class="trace-vars">' +
        (vars.length ? vars.map((k) => '<div><b>' + esc(k) + '</b><span>' + esc(window.MCTrace.fmt(st.vars[k])) + '</span></div>').join('') : '<div class="crumb">لسه مفيش متغيرات</div>') +
        '</div><div class="crumb" style="margin-top:12px">المخرجات</div><div class="trace-out">' + (st.out.length ? st.out.map((o) => '<div>' + esc(o) + '</div>').join('') : '<span class="crumb">مفيش طباعة لسه</span>') + '</div></div></div>' +
        '<div style="display:flex;gap:8px;align-items:center;margin-top:12px;flex-wrap:wrap">' +
        '<button class="btn btn-ghost btn-sm" id="trPrev">◀ السابق</button>' +
        '<button class="btn btn-primary btn-sm" id="trNext">التالي ▶</button>' +
        '<button class="btn btn-ghost btn-sm" id="trPlay">تشغيل تلقائي</button>' +
        '<span class="crumb">خطوة ' + (at + 1) + ' من ' + steps.length + '</span></div>';
      host.querySelector('#trPrev').onclick = () => { at = Math.max(0, at - 1); draw(); };
      host.querySelector('#trNext').onclick = () => { at = Math.min(steps.length - 1, at + 1); draw(); };
      host.querySelector('#trPlay').onclick = () => {
        let k = at;
        const t = setInterval(() => {
          k++;
          if (k >= steps.length) { clearInterval(t); return; }
          at = k; draw();
        }, 700);
      };
    }
    draw();
    return { steps: steps, logs: r.logs };
  }

  function tracePanel(host) {
    const app = host || document.getElementById('app');
    if (!app || (!host && app.querySelector('#traceBox'))) return;
    const box = document.createElement('div');
    box.className = 'card';
    box.id = 'traceBox';
    box.style.marginTop = '16px';
    box.innerHTML = '<div class="crumb">تنفيذ خطوة بخطوة + الذاكرة</div>' +
      '<p style="color:var(--muted);font-size:13.5px;margin:8px 0 12px">شوف الكود وهو بيشتغل: السطر اللي بيتنفذ دلوقتي، وقيم المتغيرات بعد كل خطوة.</p>' +
      '<div style="display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap"><button class="btn btn-primary btn-sm" id="trRun">شغّل خطوة بخطوة</button>' +
      '<span class="crumb" id="trHint">بيشتغل على الكود اللي فوق</span></div>' +
      '<div id="trHost"></div>';
    (host || xtraSlot() || app).appendChild(box);
    box.querySelector('#trRun').onclick = () => {
      const code = currentCode();
      if (!code.trim()) { box.querySelector('#trHost').innerHTML = '<div class="callout warn">مفيش كود في المستطيل اللي فوق — اكتب سطرين وجرّب تاني.</div>'; return; }
      const lg = langOf(code);
      if (lg !== 'js') {
        box.querySelector('#trHost').innerHTML = '<div class="callout warn">التتبع خطوة بخطوة شغال على دروس JavaScript. الكود ده ' + LANG_NAME[lg] + ' — شوف «الناتج» في المشهد، أو استخدم «شرح إضافي» لشرح السطر بسطر.</div>';
        return;
      }
      renderTrace(box.querySelector('#trHost'), code);
    };
  }

  function predictPanel(host) {
    const app = host || document.getElementById('app');
    if (!app || (!host && app.querySelector('#predBox'))) return;
    const h = (location.hash || '').slice(2).split('/');
    const lessonId = h[1];
    const box = document.createElement('div');
    box.className = 'card';
    box.id = 'predBox';
    box.style.marginTop = '16px';
    box.innerHTML = '<div class="crumb">توقّع قبل التشغيل</div>' +
      '<p style="color:var(--muted);font-size:13.5px;margin:8px 0 10px">اكتب اللي متوقع يطبعه الكود قبل ما تشغّله. التوقع الصح بيعلّم أكتر من التشغيل.</p>' +
      '<textarea id="predIn" placeholder="الناتج المتوقع… (سطر لكل طباعة)" style="width:100%;min-height:70px;padding:10px;border-radius:10px;border:1px solid var(--line-2);background:rgba(255,255,255,.05);color:#fff;font-family:inherit"></textarea>' +
      '<div style="display:flex;gap:8px;align-items:center;margin-top:8px;flex-wrap:wrap"><button class="btn btn-primary btn-sm" id="predGo">شغّل وقارن</button><span id="predMsg" class="crumb"></span></div>';
    (host || xtraSlot() || app).appendChild(box);
    try {
      const saved = JSON.parse(localStorage.getItem('mc.predict') || '{}');
      if (saved[lessonId] && saved[lessonId].last) box.querySelector('#predIn').value = saved[lessonId].last;
    } catch (e) { }
    box.querySelector('#predGo').onclick = () => {
      const guess = box.querySelector('#predIn').value;
      const code = currentCode();
      if (!code.trim()) { box.querySelector('#predMsg').textContent = 'مفيش كود في المستطيل اللي فوق — اكتب كود الأول.'; return; }
      let actual;
      if (langOf(code) === 'js') {
        const r = window.MCTrace.run(code);
        if (!r.ok) { box.querySelector('#predMsg').textContent = 'مش قادر أشغّل الكود: ' + r.error; return; }
        actual = r.logs.join('\n');
      } else {
        const exp = (typeof window.__mcExpectedOutput === 'function') ? String(window.__mcExpectedOutput() || '') : '';
        if (!exp.trim()) { box.querySelector('#predMsg').textContent = 'المشهد ده مفيهوش ناتج متوقع، فمفيش حاجة أقارن بيها. جرّب مشهد فيه ناتج.'; return; }
        actual = exp;
      }
      const ok = norm(guess) === norm(actual);
      const msg = box.querySelector('#predMsg');
      msg.innerHTML = ok
        ? '<span style="color:var(--green)">توقعك مظبوط ✓</span>'
        : '<span style="color:var(--red)">مش مظبوط</span> <span class="crumb">الناتج الحقيقي: ' + esc(actual || '(مفيش طباعة)') + '</span>';
      try {
        const saved = JSON.parse(localStorage.getItem('mc.predict') || '{}');
        const cur = saved[lessonId] || { right: 0, total: 0 };
        saved[lessonId] = { right: cur.right + (ok ? 1 : 0), total: cur.total + 1, last: guess };
        localStorage.setItem('mc.predict', JSON.stringify(saved));
        const s2 = saved[lessonId];
        msg.innerHTML += ' <span class="crumb">(' + s2.right + ' صح من ' + s2.total + ')</span>';
      } catch (e) { }
    };
  }

  /* ---------- review sheet ---------- */
  function strip(html) { return String(html || '').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, ' ').trim(); }
  function sheetText(track) {
    const lines = [];
    lines.push('# ' + track.title + ' — شيت مراجعة');
    lines.push('');
    lines.push('> ' + strip(track.desc || track.subtitle || ''));
    lines.push('');
    (track.lessons || []).forEach((l, i) => {
      lines.push('## ' + (i + 1) + '. ' + l.title + '  (' + (l.minutes || 8) + ' دقايق)');
      lines.push('**الهدف:** ' + strip(l.goal));
      (l.blocks || []).forEach((b) => {
        if (b.p) lines.push('- ' + strip(b.p));
        else if (b.list) b.list.forEach((x) => lines.push('  - ' + strip(x)));
        else if (b.code) { lines.push('```'); lines.push(b.code); lines.push('```'); }
        else if (b.tip) lines.push('* نصيحة: ' + strip(b.tip));
        else if (b.warn) lines.push('* خد بالك: ' + strip(b.warn));
        else if (b.note) lines.push('* ملاحظة: ' + strip(b.note));
      });
      lines.push('**التمرين:** ' + strip(l.task));
      lines.push('');
    });
    return lines.join('\n');
  }
  function renderSheet(trackId) {
    const t = trackOf(trackId) || (window.CURRICULUM || [])[0];
    const app = document.getElementById('app');
    if (!t) { app.innerHTML = '<div class="card"><p>المسار مش موجود.</p></div>'; return; }
    const text = sheetText(t);
    app.innerHTML = `<div class="sec-head" style="margin-top:8px"><div><h2>شيت مراجعة — ${esc(t.title)}</h2>
      <p>كل دروس المسار مختصرة في صفحة واحدة: الهدف، الفكرة، والتمرين. نزّله أو اطبعه.</p></div>
      <div style="display:flex;gap:8px"><button class="btn btn-primary btn-sm" id="dl">نزّل الملف</button><button class="btn btn-ghost btn-sm" id="pr">طباعة</button></div></div>
      <div class="card" style="white-space:pre-wrap;font-size:13.5px;line-height:1.9">${esc(text)}</div>`;
    document.getElementById('dl').onclick = () => {
      const blob = new Blob([text], { type: 'text/markdown;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'mahmoud-code-' + t.id + '-review.md';
      document.body.appendChild(a); a.click(); a.remove();
    };
    document.getElementById('pr').onclick = () => window.print();
  }

  /* ---------- routing ---------- */
  const pages = { cards: renderCards, quiz: renderQuiz, glossary: renderGlossary, map: renderMap, sheet: renderSheet };
  const origRoute = window.route;
  window.route = function () {
    const h = (location.hash || '#/').slice(2);
    const seg = h.split('/');
    const p = seg[0] || '';
    if (pages[p]) { pages[p](seg.slice(1).join('/')); return; }
    return origRoute.apply(this, arguments);
  };

  /* ---------- lesson extras: quiz link + notes ---------- */
  function trackHook() {
    const h = (location.hash || '').slice(2);
    if (h.indexOf('track/') !== 0) return;
    const id = h.split('/')[1];
    const app = document.getElementById('app');
    if (!app || app.querySelector('#sheetLink')) return;
    const head = app.querySelector('.sec-head') || app;
    const a = document.createElement('a');
    a.id = 'sheetLink'; a.className = 'btn btn-ghost btn-sm'; a.href = '#/sheet/' + id;
    a.textContent = 'شيت مراجعة المسار';
    a.style.marginInlineStart = '8px';
    head.appendChild(a);
  }

  function lessonHook() {
    const h = (location.hash || '').slice(2);
    if (h.indexOf('lesson/') !== 0) return;
    const id = h.split('/')[1];
    const app = document.getElementById('app');
    if (!app) return;
    /* scenes pages: the tools live behind a button in the player, so nothing is injected after paint */
    if (window.__mcScenesPlayer) {
      window.__mcToolsOpen = function () {
        if (!window.modal) return;
        window.modal('<div id="mcToolsHost"></div>');
        const host = document.getElementById('mcToolsHost');
        if (host) buildTools(host, id);
      };
      return;
    }
    if (app.querySelector('#lessonTools')) return;
    buildTools(app, id);
  }

  function buildTools(host, id) {
    const app = host;
    const box = document.createElement('div');
    box.id = 'lessonTools';
    box.className = 'card';
    box.style.marginTop = '16px';
    box.innerHTML = '<div class="crumb">أدوات الدرس</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">' +
      '<a class="btn btn-primary btn-sm" href="#/quiz/' + esc(id) + '">اختبار سريع (5 أسئلة)</a>' +
      '<a class="btn btn-ghost btn-sm" href="#/cards">بطاقات المراجعة</a>' +
      '<button class="btn btn-ghost btn-sm" id="noteToggle">ملاحظاتي على الدرس</button></div>' +
      '<div id="noteWrap" style="display:none;margin-top:12px">' +
      '<textarea id="noteBox" placeholder="اكتب ملاحظاتك هنا… (بتتحفظ على حسابك)" style="width:100%;min-height:90px;padding:10px;border-radius:10px;border:1px solid var(--line-2);background:rgba(255,255,255,.05);color:#fff;font-family:inherit"></textarea>' +
      '<div style="display:flex;gap:8px;margin-top:8px;align-items:center"><button class="btn btn-primary btn-sm" id="noteSave">حفظ</button><span id="noteMsg" class="crumb"></span></div></div>';
    app.appendChild(box);
    if (!window.__mcScenesPlayer) {
      tracePanel();
      predictPanel();
      translatorPanel();
    }
    explainPanel();
    buildPanel();
    const toggle = box.querySelector('#noteToggle'), wrap = box.querySelector('#noteWrap');
    const ta = box.querySelector('#noteBox'), save = box.querySelector('#noteSave'), msg = box.querySelector('#noteMsg');
    toggle.onclick = () => {
      wrap.style.display = wrap.style.display === 'none' ? 'block' : 'none';
      if (wrap.style.display === 'block' && !ta.dataset.loaded) {
        ta.dataset.loaded = '1';
        try { const local = JSON.parse(localStorage.getItem('mc.notes') || '{}'); if (local[id]) ta.value = local[id]; } catch (e) { }
        if (window.Data && Data.online() && Data.notes) {
          Data.notes(id).then((r) => {
            const n = (r.notes || [])[0];
            if (n && n.text) { ta.value = n.text; const l = JSON.parse(localStorage.getItem('mc.notes') || '{}'); l[id] = n.text; localStorage.setItem('mc.notes', JSON.stringify(l)); }
          }).catch(() => { });
        }
      }
    };
    save.onclick = () => {
      const text = ta.value.trim();
      const l = JSON.parse(localStorage.getItem('mc.notes') || '{}');
      if (text) l[id] = text; else delete l[id];
      localStorage.setItem('mc.notes', JSON.stringify(l));
      msg.textContent = 'اتحفظت على الجهاز';
      if (window.Data && Data.online() && Data.noteSave) {
        Data.noteSave(id, text).then(() => { msg.textContent = 'اتحفظت على حسابك ✓'; }).catch((e) => { msg.textContent = 'مش قادر أحفظ على السيرفر: ' + Data.err(e); });
      }
    };
  }

  /* ---------- nav links ---------- */
  function addNav() {
    const nav = document.getElementById('mainnav');
    if (!nav || nav.querySelector('[data-tools]')) return;
    const links = [['#/map', 'الخريطة'], ['#/cards', 'البطاقات'], ['#/glossary', 'القاموس']];
    links.forEach(([href, label]) => {
      const a = document.createElement('a');
      a.href = href; a.textContent = label; a.setAttribute('data-tools', '1');
      nav.appendChild(a);
    });
  }
  function boot() { addNav(); setTimeout(lessonHook, 150); setTimeout(trackHook, 180); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(boot, 60));
  else setTimeout(boot, 60);
  window.addEventListener('hashchange', () => setTimeout(boot, 150));
})();
