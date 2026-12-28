/* MAHMOUD CODE — lesson audio v2
   (١) ملف صوتي حقيقي لو موجود: audio/manifest.json ← وإلا خريطة LESSON_AUDIO
   (٢) زرار «اسمع الدرس» بصوت المتصفح (speechSynthesis) لما مفيش ملف
   كل حاجة بارتفاع محجوز من الأول، ومفيش أي setInterval — المونت مرة واحدة لكل مسار. */
(function () {
  window.LESSON_AUDIO = window.LESSON_AUDIO || {
    'fun-01': 'audio/fun-01.ogg',
    'html-01': 'audio/html-01.ogg',
    'css-01': 'audio/css-01.ogg',
    'js-01': 'audio/js-01.ogg'
  };
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  var MANIFEST_URL = 'audio/manifest.json';
  var manifest = null, manifestAsked = false;
  var KEY = function (id) { return 'mc_audio_' + id; };
  var SPEEDS = [1, 1.25, 1.5, 0.75];
  var speechOn = false, speechQueue = [], speechText = '';

  function tok() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function fmt(s) { if (!isFinite(s)) return '--:--'; var m = Math.floor(s / 60), r = Math.floor(s % 60); return m + ':' + (r < 10 ? '0' : '') + r; }
  function lessonId() { var m = (location.hash || '').match(/lesson\/([a-z0-9-]+)/i); return m ? m[1].toLowerCase() : ''; }

  function audioFor(id) {
    if (manifest) {
      var e = manifest[id];
      if (typeof e === 'string') return e;
      if (e && e.src) return e.src;
    }
    return (window.LESSON_AUDIO || {})[id] || null;
  }
  function loadManifest() {
    if (manifestAsked) return Promise.resolve(manifest);
    manifestAsked = true;
    return fetch(MANIFEST_URL, { cache: 'no-cache' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        if (j && j.lessons && typeof j.lessons === 'object') manifest = j.lessons;
        else if (j && typeof j === 'object') manifest = j;
        return manifest;
      })
      .catch(function () { return null; });
  }

  /* ---------- صوت المتصفح ---------- */
  function arabicVoice() {
    try {
      var vs = window.speechSynthesis.getVoices() || [];
      for (var i = 0; i < vs.length; i++) { if (/^ar/i.test(vs[i].lang || '')) return vs[i]; }
    } catch (e) { }
    return null;
  }
  function stopSpeech() {
    speechOn = false;
    try { window.speechSynthesis.cancel(); } catch (e) { }
    var b = document.getElementById('auSpeak'); if (b) { b.textContent = '🔊 اسمع الدرس'; }
  }
  function speak(text) {
    if (!('speechSynthesis' in window)) { say('المتصفح ده مش بيدعم القراءة الصوتية.'); return; }
    var v = arabicVoice();
    if (!v) { say('جهازك مفيهوش صوت عربي — نزّل صوت عربي من إعدادات الجهاز الأول.'); return; }
    try { window.speechSynthesis.cancel(); } catch (e) { }
    speechText = text;
    speechOn = true;
    var b = document.getElementById('auSpeak'); if (b) b.textContent = '⏹ وقّف القراءة';
    var parts = text.split(/\n+/).filter(function (s) { return s.trim().length; });
    parts.forEach(function (p, i) {
      var u = new SpeechSynthesisUtterance(p);
      u.voice = v; u.lang = v.lang; u.rate = 0.95; u.pitch = 1;
      if (i === parts.length - 1) u.onend = function () { speechOn = false; var bb = document.getElementById('auSpeak'); if (bb) bb.textContent = '🔊 اسمع الدرس'; };
      speechQueue.push(u);
      window.speechSynthesis.speak(u);
    });
  }
  function say(t) { var el = document.getElementById('auMsg'); if (el) el.textContent = t; }

  function lessonScript(id, fallback) {
    return fetch(API + '/lessons/' + encodeURIComponent(id) + '/scenes', { headers: tok() ? { authorization: 'Bearer ' + tok() } : {} })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        if (!j || !j.scenes) return fallback;
        var out = [];
        if (j.lesson && j.lesson.title) out.push(j.lesson.title + '.');
        j.scenes.forEach(function (s) {
          if (s.title) out.push(s.title + '.');
          (s.narration || []).forEach(function (n) { if (n && n.t) out.push(n.t); });
          if (s.quiz && s.quiz.question) {
            out.push('سؤال: ' + s.quiz.question);
            (s.quiz.options || []).forEach(function (o, i) { out.push((i + 1) + '. ' + o); });
          }
        });
        return out.join('\n') || fallback;
      })
      .catch(function () { return fallback; });
  }

  /* ---------- الكارت ---------- */
  function mount() {
    var app = document.getElementById('app');
    if (!app) return;
    var id = lessonId();
    var old = document.getElementById('audioBox');
    if (!id) { if (old) old.remove(); return; }
    if (old && old.getAttribute('data-lesson') === id) return;
    if (old) old.remove();
    if (!app.querySelector('#lessonTop') && !app.querySelector('#mcScenes') && !/lesson/.test(location.hash)) return;

    var src = audioFor(id);
    var card = document.createElement('div');
    card.className = 'card';
    card.id = 'audioBox';
    card.setAttribute('data-lesson', id);
    /* ارتفاع محجوز: الكارت مش بيتغير حجمه بعد التحميل */
    card.style.cssText = 'margin-top:16px;min-height:' + (src ? 118 : 96) + 'px;contain:layout style';
    card.innerHTML =
      '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">' +
        '<button class="btn btn-primary btn-sm" id="auSpeak" style="min-width:132px">🔊 اسمع الدرس</button>' +
        (src ? '<button class="btn btn-ghost btn-sm" id="auPlay" style="min-width:104px">▶ الملف الصوتي</button>' : '') +
        '<span id="auMsg" style="font-size:12.5px;color:var(--muted);flex:1;min-width:120px"></span>' +
      '</div>' +
      (src ?
        '<div style="display:flex;align-items:center;gap:10px;margin-top:10px">' +
          '<span id="auCur" style="font-size:12px;color:var(--muted);font-variant-numeric:tabular-nums;min-width:38px">0:00</span>' +
          '<input type="range" id="auSeek" min="0" max="100" value="0" step="0.5" style="flex:1">' +
          '<span id="auDur" style="font-size:12px;color:var(--muted);font-variant-numeric:tabular-nums;min-width:38px">--:--</span>' +
          '<button class="btn btn-ghost btn-sm" id="auSpeed">1×</button>' +
        '</div>' +
        '<audio id="auEl" preload="metadata" src="' + src + '"></audio>'
        : '<p style="margin:8px 0 0;font-size:12.5px;color:var(--muted)">مفيش ملف صوتي للدرس ده لسه — استخدم «اسمع الدرس» وهيقراه بصوت جهازك.</p>') +
      '<p id="auHint" style="margin:6px 0 0;font-size:11.5px;color:var(--dim)">الصوت بيحفظ مكانه، فلو قفلت الصفحة ترجع تكمل من نفس النقطة.</p>';
    /* في وضع المشاهد بيخفي كل حاجة في #app ما عدا #mcScenes — فالكارت لازم يتولد جوه المشاهد */
    var scenes = document.getElementById('mcScenes');
    if (scenes) {
      /* في الآخر مش في الأول: الإدخال فوق المحتوى بيزحزح الصفحة كلها لتحت (CLS) */
      scenes.appendChild(card);
    } else {
      var anchor = app.querySelector('#lessonTop') || app.firstElementChild;
      if (anchor && anchor.parentNode === app) anchor.insertAdjacentElement('afterend', card);
      else app.insertBefore(card, app.firstChild);
    }

    var speakBtn = card.querySelector('#auSpeak');
    speakBtn.onclick = function () {
      if (speechOn) { stopSpeech(); return; }
      var fb = ((document.querySelector('#mcScenes') || app).innerText || '').slice(0, 4000);
      say('بنجهّز الشرح…');
      lessonScript(id, fb).then(function (txt) { say(''); speak(txt); });
    };

    if (!src) return;
    var au = card.querySelector('#auEl');
    var playBtn = card.querySelector('#auPlay');
    var seek = card.querySelector('#auSeek');
    var cur = card.querySelector('#auCur');
    var dur = card.querySelector('#auDur');
    var spd = card.querySelector('#auSpeed');
    var si = 0;
    function save() { try { localStorage.setItem(KEY(id), JSON.stringify({ t: au.currentTime, rate: au.playbackRate })); } catch (e) { } }
    function restore() {
      try {
        var saved = JSON.parse(localStorage.getItem(KEY(id)) || 'null');
        if (saved && saved.t > 2) {
          au.currentTime = saved.t;
          if (saved.rate) { si = Math.max(0, SPEEDS.indexOf(saved.rate)); au.playbackRate = SPEEDS[si]; spd.textContent = SPEEDS[si] + '×'; }
        }
      } catch (e) { }
    }
    au.addEventListener('loadedmetadata', function () { dur.textContent = fmt(au.duration); restore(); });
    au.addEventListener('timeupdate', function () {
      cur.textContent = fmt(au.currentTime);
      if (au.duration) seek.value = String((au.currentTime / au.duration) * 100);
      save();
    });
    au.addEventListener('ended', function () { playBtn.textContent = '▶ تاني'; });
    playBtn.onclick = function () {
      if (au.paused) { au.play(); playBtn.textContent = '⏸ وقّف'; } else { au.pause(); playBtn.textContent = '▶ كمّل'; }
    };
    seek.oninput = function () { if (au.duration) au.currentTime = (Number(seek.value) / 100) * au.duration; };
    spd.onclick = function () { si = (si + 1) % SPEEDS.length; au.playbackRate = SPEEDS[si]; spd.textContent = SPEEDS[si] + '×'; save(); };
  }

  function boot() { loadManifest().then(mount); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('hashchange', function () { stopSpeech(); setTimeout(mount, 300); });
  try {
    var pend = false;
    var mo = new MutationObserver(function () {
      if (pend || !lessonId()) return;
      if (document.getElementById('audioBox')) return;
      pend = true;
      setTimeout(function () { pend = false; if (lessonId() && !document.getElementById('audioBox')) mount(); }, 150);
    });
    function watch() {
      var a = document.getElementById('app');
      if (a) mo.observe(a, { childList: true });
      var sc = document.getElementById('mcScenes');
      if (sc) mo.observe(sc, { childList: true, subtree: true });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else watch();
    window.addEventListener('hashchange', function () { setTimeout(watch, 400); });
  } catch (e) { }
})();
