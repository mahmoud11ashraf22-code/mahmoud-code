/* MAHMOUD CODE — module 04: skill tree (server tree + mastery quizzes) */
(function () {
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  var T = null, MY = null, NEXT = null, PASS = 80;
  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function toast(m, k) { if (window.toast) window.toast(m, k); }
  async function api(p, o) {
    o = o || {};
    var r = await fetch(API + p, {
      method: o.method || 'GET',
      headers: Object.assign({ 'content-type': 'application/json' }, token() ? { authorization: 'Bearer ' + token() } : {}),
      body: o.body ? JSON.stringify(o.body) : undefined
    });
    var j = await r.json().catch(function () { return {}; });
    if (!r.ok || j.ok === false) {
      var e = new Error((j.error && (j.error.message || j.error.code)) || ('HTTP ' + r.status));
      e.code = (j.error && j.error.code) || '';
      throw e;
    }
    return j;
  }
  function stateOf(id) {
    if (MY && MY.nodes) {
      for (var i = 0; i < MY.nodes.length; i++) if (MY.nodes[i].skill_id === id) return MY.nodes[i];
    }
    return null;
  }
  var STYLE = {
    mastered: { bg: 'rgba(74,222,128,.16)', br: '#4ade8044', fg: '#d6ffe6', ico: '✔' },
    open: { bg: 'rgba(34,225,255,.16)', br: '#22e1ff55', fg: '#e6fbff', ico: '▶' },
    locked: { bg: 'rgba(255,255,255,.04)', br: '#ffffff12', fg: '#8b8b9a', ico: '🔒' }
  };

  async function load() {
    if (!T) T = await api('/skills/tree');
    PASS = T.pass_score || 80;
    MY = null; NEXT = null;
    if (token()) {
      try { MY = await api('/me/skills'); } catch (e) { MY = null; }
      try { NEXT = await api('/me/skills/next'); } catch (e) { NEXT = null; }
    }
  }

  function nodeChip(n) {
    var st = stateOf(n.id);
    var state = st ? st.state : (n.parent_id ? 'locked' : 'open');
    var s = STYLE[state] || STYLE.locked;
    var score = st && st.score != null ? ' · ' + st.score + '%' : '';
    var owned = st && st.track_owned === false;
    return '<button data-skill="' + esc(n.id) + '" data-state="' + state + '" title="' + esc(n.title) + (owned ? ' — المسار مقفول' : '') + '" ' +
      'style="display:inline-flex;align-items:center;gap:5px;padding:6px 9px;border-radius:9px;font-size:11.5px;cursor:pointer;color:' + s.fg + ';background:' + s.bg + ';border:1px solid ' + s.br + '">' +
      '<span>' + s.ico + '</span><span>' + (n.position + 1) + '</span>' + (score ? '<span style="opacity:.7">' + score + '</span>' : '') + '</button>';
  }

  function renderTree(app) {
    var byTrack = {};
    (T.nodes || []).forEach(function (n) { (byTrack[n.track_id] = byTrack[n.track_id] || []).push(n); });
    var total = (T.totals && T.totals.nodes) || (T.nodes || []).length;
    var mastered = MY && MY.totals ? MY.totals.mastered : 0;
    var open = MY && MY.totals ? MY.totals.open : 0;
    var pct = total ? Math.round((mastered / total) * 100) : 0;
    var nextNode = NEXT && NEXT.skill ? NEXT.skill : null;
    app.innerHTML = '<section class="sec" style="padding-top:28px">' +
      '<div class="sec-head"><div><h2>شجرة المهارات</h2><p>' + total + ' مهارة في ' + ((T.tracks || []).length) + ' مسار — كل مهارة بتفتح لما اللي قبلها تتقن، والإتقان من اختبار ' + PASS + '%.</p></div>' +
      '<a class="btn btn-ghost btn-sm" href="#/roadmap">المسارات</a></div>' +
      '<div class="grid g3" style="margin-bottom:14px">' +
        '<div class="card" style="text-align:center"><div class="crumb">متقنة</div><h3 style="margin:6px 0 0">' + mastered + ' من ' + total + '</h3>' +
          '<div class="bar" style="margin-top:8px"><i style="width:' + pct + '%"></i></div>' +
          (MY ? '<div class="crumb" style="margin-top:6px">مفتوحة دلوقتي: ' + open + '</div>' : '<div class="crumb" style="margin-top:6px">سجّل دخول عشان تشوف حالتك</div>') + '</div>' +
        '<div class="card"><div class="crumb">الخطوة الجاية</div>' + (nextNode
          ? '<div style="font-size:14px;margin-top:8px">' + esc(nextNode.title) + '</div><div class="crumb">' + esc(nextNode.track_title || '') + '</div>' +
            '<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn btn-primary btn-sm" data-skill="' + esc(nextNode.id) + '" data-state="open">اختبر إتقاني</button>' +
            '<a class="btn btn-ghost btn-sm" href="#/lesson/' + esc(nextNode.id) + '">الدرس</a></div>'
          : (MY ? '<p style="color:var(--muted);margin:8px 0 0">' + esc((NEXT && NEXT.reason) || 'خلصت كل المتاح 🎉') + '</p>' : '<p style="color:var(--muted);margin:8px 0 0">سجّل دخول عشان نحدد خطوتك الجاية.</p>')) + '</div>' +
        '<div class="card"><div class="crumb">إزاي بتتقن</div><p style="color:var(--muted);font-size:13px;margin:8px 0 0">افتح الدرس، وبعدها «اختبر إتقاني» — ' + PASS + '% أو أكتر = المهارة متقنة والمهارة اللي بعدها بتفتح.</p></div>' +
      '</div>' +
      (T.tracks || []).map(function (tr) {
        var nodes = (byTrack[tr.id] || []).sort(function (a, b) { return a.position - b.position; });
        if (!nodes.length) return '';
        var m = nodes.filter(function (n) { var s = stateOf(n.id); return s && s.state === 'mastered'; }).length;
        return '<div class="card" style="margin-bottom:12px">' +
          '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><a href="#/track/' + esc(tr.id) + '" style="flex:1;font-size:14.5px;font-weight:700;color:inherit;text-decoration:none">' + esc(tr.title) + '</a>' +
          '<span class="crumb">' + m + ' من ' + nodes.length + '</span></div>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px;align-items:center">' +
          nodes.map(function (n) { return nodeChip(n); }).join('<span style="color:#3a3a4a;font-size:10px">—</span>') + '</div></div>';
      }).join('') +
      '</section>';
  }

  async function render() {
    var app = document.getElementById('app');
    app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="card">بجيب شجرة المهارات…</div></section>';
    try { await load(); } catch (e) {
      app.innerHTML = '<section class="sec" style="padding-top:28px"><div class="card" style="color:#f87171">' + esc(e.message) + '</div></section>';
      return;
    }
    renderTree(app);
    app.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-skill]');
      if (!b) return;
      openSkill(b.dataset.skill, b.dataset.state);
    });
  }

  /* ---------- mastery quiz ---------- */
  async function openSkill(id, state) {
    if (!token()) { toast('سجّل دخول عشان تختبر إتقانك', 'err'); location.hash = '#/account'; return; }
    var st = stateOf(id);
    if (state === 'locked' || (st && st.state === 'locked')) {
      toast(st && st.track_owned === false ? 'المسار ده مش مفتوح لحسابك' : 'لازم تتقن المهارة اللي قبلها الأول', 'err');
      return;
    }
    var q;
    try { q = await api('/skills/' + encodeURIComponent(id) + '/quiz'); }
    catch (e) { toast(e.code === 'quiz_not_available' ? 'الاختبار مش متاح للمهارة دي' : e.message, 'err'); return; }
    var qs = q.questions || [];
    var body = '<h3>' + esc((q.skill && q.skill.title) || 'اختبار إتقان') + '</h3>' +
      '<p class="crumb">' + qs.length + ' أسئلة · لازم ' + (q.pass_score || PASS) + '% للنجاح</p>' +
      qs.map(function (x, i) {
        return '<div style="margin-top:12px"><div style="font-size:13.5px;margin-bottom:6px">' + (i + 1) + '. ' + esc(x.prompt) + '</div>' +
          x.choices.map(function (c, ci) {
            return '<label style="display:flex;gap:8px;align-items:center;padding:6px 0;font-size:13px;cursor:pointer"><input type="radio" name="q_' + esc(x.id) + '" value="' + ci + '"> ' + esc(c) + '</label>';
          }).join('') + '</div>';
      }).join('') +
      '<div style="display:flex;gap:8px;margin-top:14px;align-items:center;flex-wrap:wrap"><button class="btn btn-primary btn-sm" id="qSend">سلّم</button>' +
      '<a class="btn btn-ghost btn-sm" href="#/lesson/' + esc(id) + '">افتح الدرس</a><span id="qMsg" style="font-size:13px"></span></div>';
    if (!window.modal) { toast('محتاج أفتح الاختبار', 'err'); return; }
    window.modal(body);
    var send = document.getElementById('qSend');
    send.onclick = async function () {
      var answers = [], missing = 0;
      qs.forEach(function (x) {
        var el = document.querySelector('input[name="q_' + x.id + '"]:checked');
        if (!el) { missing++; return; }
        answers.push({ question_id: x.id, choice: Number(el.value) });
      });
      var msg = document.getElementById('qMsg');
      if (missing) { msg.style.color = '#f87171'; msg.textContent = 'جاوب على كل الأسئلة (' + missing + ' ناقص)'; return; }
      send.disabled = true; msg.style.color = 'var(--muted)'; msg.textContent = 'بصحّح…';
      try {
        var r = await api('/me/skills/' + encodeURIComponent(id) + '/check', { method: 'POST', body: { answers: answers } });
        msg.style.color = r.passed ? '#4ade80' : '#f87171';
        msg.textContent = r.passed ? 'نجحت ✔ ' + r.score + '% — ' + (r.state === 'mastered' ? 'المهارة اتقنت' : '') : 'النتيجة ' + r.score + '% — محتاج ' + r.pass_score + '%';
        if (r.unlocked && r.unlocked.length) {
          var extra = document.createElement('div');
          extra.style.cssText = 'margin-top:8px;font-size:13px;color:#22e1ff';
          extra.textContent = 'اتفتح لك: ' + r.unlocked.length + ' مهارة جديدة';
          msg.parentNode.appendChild(extra);
        }
        setTimeout(function () { if (window.closeModal) window.closeModal(); T = null; render(); }, 1400);
      } catch (e) {
        send.disabled = false; msg.style.color = '#f87171';
        msg.textContent = e.code === 'skill_locked' ? 'المتطلبات لسه ما اتقنتش' : e.code === 'track_locked' ? 'المسار مش مفتوح لحسابك' : e.message;
      }
    };
  }

  function handle() {
    var p = (location.hash || '#/').slice(2).split('?')[0].split('/')[0];
    if (p === 'skills') render();
  }
  window.addEventListener('hashchange', function () { [0, 120, 350, 700, 1200, 2000, 3000, 4200].forEach(function (t) { setTimeout(handle, t); }); });
  setTimeout(function () {
    var nav = document.getElementById('mainnav');
    if (nav && !nav.querySelector('[data-nav="skills"]')) {
      var a = document.createElement('a');
      a.href = '#/skills'; a.dataset.nav = 'skills'; a.textContent = 'شجرة المهارات';
      nav.insertBefore(a, nav.querySelector('[data-nav="pricing"]'));
    }
    [0, 300, 700, 1400, 2200, 3200, 4400].forEach(function (t) { setTimeout(handle, t); });
  }, 560);
  if (window.mcRoute) window.mcRoute('skills', handle);
})();
