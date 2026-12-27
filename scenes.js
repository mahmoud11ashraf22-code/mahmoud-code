/* MAHMOUD CODE — lesson scenes player (GET /v1/lessons/:id/scenes) */
(function () {
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  var st = { id: '', data: null, i: 0, shown: 0, timer: null, playing: false, err: '' };

  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function app() { return document.getElementById('app'); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function hash() { return (location.hash || '#/').slice(2); }
  function lessonId() { var h = hash(); return h.indexOf('lesson/') === 0 ? decodeURIComponent(h.slice(7).split('?')[0]) : ''; }
  (function css() {
    var st = document.createElement('style');
    st.textContent = 'body.mc-scenes-mode #app > *:not(#mcScenes){display:none!important}';
    document.head.appendChild(st);
  })();
  function minutes(m) { return (!m || Number(m) < 1) ? 'دقايق قليلة' : Math.round(Number(m)) + ' دقيقة'; }

  async function load(id) {
    if (st.data && st.id === id) return st.data;
    st.err = '';
    try {
      var r = await fetch(API + '/lessons/' + encodeURIComponent(id) + '/scenes', { headers: token() ? { authorization: 'Bearer ' + token() } : {} });
      if (r.status === 402 || r.status === 403) return null;   /* store.js shows the paywall */
      if (!r.ok) throw new Error('HTTP ' + r.status);
      var j = await r.json();
      if (!j || !j.scenes || !j.scenes.length) return null;
      st.data = j; st.id = id; st.i = 0; st.shown = 0;
      return j;
    } catch (e) { st.err = e.message || 'مش قادر أجيب المشاهد.'; return null; }
  }

  function scene() { return (st.data.scenes || [])[st.i] || {}; }

  function lineText(n) { return String((n && (n.t != null ? n.t : (n.text != null ? n.text : n.line))) || ''); }
  function narrationHtml(s, shown) {
    var lines = s.narration || [];
    if (!lines.length) return '<p class="crumb" style="margin:0">المشهد ده من غير شرح نصي.</p>';
    var reveal = shown > 0;                  /* 0 = show the whole scene, >0 = progressive reveal while playing */
    return lines.map(function (n, k) {
      var on = !reveal || k < shown;
      return '<p class="sc-line" style="margin:0 0 8px;opacity:' + (on ? 1 : 0) + ';transition:opacity .25s;font-size:15px;line-height:1.85">' + esc(lineText(n)) + '</p>';
    }).join('');
  }

  function quizHtml(s) {
    var q = s.quiz;
    if (!q || !q.question) return '';
    var opts = q.options || [];
    return '<div class="card" style="margin-top:14px" id="scQuiz"><div class="crumb">سؤال سريع</div>' +
      '<div style="font-weight:700;margin:6px 0 10px">' + esc(q.question) + '</div>' +
      opts.map(function (o, k) {
        return '<button class="btn btn-ghost btn-sm" data-opt="' + k + '" style="display:block;width:100%;text-align:right;margin-bottom:6px">' + esc(o) + '</button>';
      }).join('') +
      '<div id="scQuizOut" style="margin-top:8px;font-size:13.5px"></div></div>';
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
      '<button class="btn btn-ghost btn-sm" id="scText">الشرح النصي</button></div></div>' +
      '<div class="card">' +
      '<div style="font-size:17px;font-weight:800;margin-bottom:10px">' + esc(s.title || '') + '</div>' +
      '<div id="scNarr">' + narrationHtml(s, st.shown) + '</div>' +
      (s.audio_url ? '<audio id="scAudio" controls preload="none" src="' + esc(s.audio_url) + '" style="width:100%;margin-top:10px"></audio>' : '') +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">' +
      '<button class="btn btn-primary btn-sm" id="scPlay">' + (st.playing ? 'وقّف' : 'شغّل الشرح') + '</button>' +
      '<button class="btn btn-ghost btn-sm" id="scShowAll">اعرض الكلام كله</button></div>' +
      '</div>' +
      (s.code ? '<div class="card" style="margin-top:12px"><div class="crumb">الكود</div>' +
        '<pre style="direction:ltr;text-align:left;overflow:auto;background:#08080f;border:1px solid var(--line);border-radius:12px;padding:12px;font-size:13px;margin:8px 0 0"><code>' + esc(s.code) + '</code></pre></div>' : '') +
      (s.result_html ? '<div class="card" style="margin-top:12px"><div class="crumb">النتيجة</div>' +
        '<iframe sandbox="allow-scripts" style="width:100%;height:260px;border:1px solid var(--line);border-radius:12px;background:#fff;margin-top:8px" srcdoc="' + esc(s.result_html) + '"></iframe></div>' : '') +
      (s.illustration ? '<div class="card" style="margin-top:12px"><img src="' + esc(s.illustration) + '" alt="" style="width:100%;border-radius:12px"></div>' : '') +
      quizHtml(s) +
      '<div style="display:flex;gap:8px;justify-content:space-between;margin-top:16px;flex-wrap:wrap">' +
      '<button class="btn btn-ghost btn-sm" id="scPrev"' + (st.i === 0 ? ' disabled' : '') + '>المشهد السابق</button>' +
      (done ? '<a class="btn btn-primary btn-sm" href="#/track/' + esc((st.data.lesson && st.data.lesson.track_id) || '') + '">خلصت الدرس — رجوع للمسار</a>'
            : '<button class="btn btn-primary btn-sm" id="scNext">المشهد التالي</button>') +
      '</div></section>';

    var play = a.querySelector('#scPlay');
    if (play) play.onclick = function () { st.playing ? stop() : start(); };
    var all = a.querySelector('#scShowAll');
    if (all) all.onclick = function () { st.shown = (scene().narration || []).length; draw(); };
    var nx = a.querySelector('#scNext');
    if (nx) nx.onclick = function () { stop(); st.i++; st.shown = 0; draw(); };
    var pv = a.querySelector('#scPrev');
    if (pv) pv.onclick = function () { stop(); st.i = Math.max(0, st.i - 1); st.shown = 0; draw(); };
    var tx = a.querySelector('#scText');
    if (tx) tx.onclick = function () { st.data = null; st.id = ''; render(); };
    var q = a.querySelector('#scQuiz');
    if (q) {
      var out = a.querySelector('#scQuizOut');
      var correct = (scene().quiz || {}).correct_index;
      q.querySelectorAll('[data-opt]').forEach(function (b) {
        b.onclick = function () {
          var k = Number(b.dataset.opt);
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
  async function render() {
    var id = lessonId();
    if (!id) return;
    if (busy) return;
    busy = true;
    var data = st.data && st.id === id ? st.data : await load(id);
    busy = false;
    if (!data || lessonId() !== id) return;
    if (st.playing) return;
    draw();
    /* keep the player on top of the app router's repaints */
    var n = 0;
    var t = setInterval(function () {
      if (lessonId() !== id || n++ > 20) { clearInterval(t); return; }
      if (!document.getElementById('mcScenes')) draw();
    }, 400);
  }

  window.addEventListener('hashchange', function () {
    stop();
    setTimeout(function () { if (!lessonId()) { try { document.body.classList.remove('mc-scenes-mode'); } catch (e) {} } render(); }, 300);
    setTimeout(render, 1200);
  });
  setTimeout(render, 900);
})();
