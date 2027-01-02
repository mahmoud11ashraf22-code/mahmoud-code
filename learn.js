/* MAHMOUD CODE — محرك الشرح بالحوار بين شخصيتين (خبير + طالب) مع صوتين، ماسات، ومستويات.
   المحتوى في dlg/<track>.json، والفهرس في dlg/index.json. التقدم/XP على السيرفر زي ما هو. */
(function () {
  'use strict';
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  var LEVEL_NAMES = ['مبتدئ', 'مبتدئ متقدم', 'متوسط', 'متوسط متقدم', 'متقدم', 'محترف'];
  var IDX = null, CUR = null, DATA = {};
  var st = {
    id: '', track: '', d: null, l: 0, sent: 0, playing: false, visual: false, rate: 1, vol: 1,
    vA: null, vB: null, voiceMsg: '', timer: null, quiz: {}, chal: false, steps: {}, done: false, err: ''
  };

  /* ---------- أدوات ---------- */
  function tok() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function userKey() {
    try {
      var u = JSON.parse(localStorage.getItem('mcode.user') || 'null');
      if (u && (u.id || u.phone || u.username)) return String(u.id || u.phone || u.username);
    } catch (e) { }
    return tok() ? 'u' + tok().slice(-10) : 'guest';
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  var LTR_RUN = /[A-Za-z][A-Za-z0-9_$@#.\-:;()\[\]{}<>=+\/*%!&|'"?, ]*[A-Za-z0-9_$@#)}\]\].;:?!'"]/g;
  var CODEY = /[(){}[\]=<>]|::|;\s*$|\b(int|double|float|char|bool|void|string|vector|const|return|for|while|if|else|def|print|let|var|function|class|import|from|async|await|true|false|null|True|False|None|std)\b/;
  function latDigits(t) {
    return String(t).replace(/[\u0660-\u0669]/g, function (c) { return String(c.charCodeAt(0) - 0x0660); })
      .replace(/[\u06F0-\u06F9]/g, function (c) { return String(c.charCodeAt(0) - 0x06F0); });
  }
  /* الكود اللاتيني جوه النص العربي بيتقلب — نعزل كل مقطع: كود بين ` ` أو أي مقطع شبيه بالكود يبقى شيب، والكلام اللاتيني العادي bdi */
  function iso(txt) {
    var s = String(txt == null ? '' : txt);
    var segs = [], last = 0, m;
    var CODE = /`([^`]+)`/g;
    CODE.lastIndex = 0;
    while ((m = CODE.exec(s))) {
      if (m.index > last) segs.push([0, s.slice(last, m.index)]);
      segs.push([1, m[1]]);
      last = m.index + m[0].length;
    }
    if (last < s.length) segs.push([0, s.slice(last)]);
    if (!segs.length) segs = [[0, s]];
    var out = '';
    segs.forEach(function (sg) {
      if (sg[0]) { out += '<code class="mcIc" dir="ltr">' + esc(latDigits(sg[1])) + '</code>'; return; }
      var t = sg[1], o = '', l = 0, mm;
      LTR_RUN.lastIndex = 0;
      while ((mm = LTR_RUN.exec(t))) {
        var run = mm[0].replace(/[.:?!,\s]+$/, '');
        /* علامة تنصيص فردية في الآخر = بتاعة النص العربي حواليه، مش من الكود */
        ['"', "'"].forEach(function (q) {
          if (run.slice(-1) !== q) return;
          var cnt = run.split(q).length - 1;
          if (cnt % 2 === 1) run = run.slice(0, -1);
        });
        /* قوس مقفول من غير فاتح جوه المقطع = جزء من النص العربي حواليه، مش من الكود */
        var pairs = [[/\)+$/, '(', ')'], [/\]+$/, '[', ']'], [/}+$/, '{', '}']];
        pairs.forEach(function (pr) {
          var tm = run.match(pr[0]);
          if (!tm) return;
          var close = tm[0].length;
          var open = (run.match(new RegExp('\\' + pr[1], 'g')) || []).length;
          var shut = (run.match(new RegExp('\\' + pr[2], 'g')) || []).length;
          if (shut > open) run = run.slice(0, run.length - Math.min(close, shut - open));
        });
        if (!run) continue;
        var inner = esc(latDigits(run));
        o += esc(t.slice(l, mm.index)) + (CODEY.test(run)
          ? '<code class="mcIc" dir="ltr">' + inner + '</code>'
          : '<bdi class="ltr" dir="ltr">' + inner + '</bdi>');
        l = mm.index + run.length;
        LTR_RUN.lastIndex = l;
      }
      o += esc(t.slice(l));
      out += o;
    });
    return out;
  }
  function hash() { return (location.hash || '#/').slice(2); }
  function app() { return document.getElementById('app'); }
  function mount() {
    var n = document.getElementById('mcDlg');
    if (!n) { n = document.createElement('div'); n.id = 'mcDlg'; document.body.appendChild(n); }
    return n;
  }
  function api(path, opts) {
    opts = opts || {};
    return fetch(API + path, {
      method: opts.method || 'GET',
      headers: Object.assign({ 'content-type': 'application/json' }, tok() ? { authorization: 'Bearer ' + tok() } : {}),
      body: opts.body ? JSON.stringify(opts.body) : undefined
    }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) { var e = new Error('http'); e.status = r.status; throw e; } return j; }); });
  }

  /* أيقونات SVG بدل الإيموجي: بعض الأجهزة وموديولات الموقع بتحوّل الإيموجي لمربعات فاضية */
  var ICONS = {
    gem: '<path d="M6 3h12l3 6-9 12L3 9l3-6z"/><path d="M3 9h18M9 3l3 6 3-6M12 9v12"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8"/>',
    book: '<path d="M4 4h9a3 3 0 0 1 3 3v13H7a3 3 0 0 1-3-3V4z"/><path d="M16 7h4v13H8"/>',
    code: '<path d="M9 7 4 12l5 5M15 7l5 5-5 5"/>',
    flask: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/><path d="M7 15h10"/>',
    warn: '<path d="M12 3 2.5 20h19L12 3z"/><path d="M12 9v5M12 17h.01"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0V4z"/><path d="M8 5H4v2a4 4 0 0 0 4 4M16 5h4v2a4 4 0 0 1-4 4M12 13v5M8 21h8M10 18h4"/>',
    pin: '<path d="M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    quiz: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1"/>'
  };
  function ico(name, size) {
    var d = ICONS[name] || ICONS.code;
    var sz = size || 16;
    return '<svg viewBox="0 0 24 24" width="' + sz + '" height="' + sz + '" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-0.15em">' + d + '</svg>';
  }

  var EMO2ICO = { '\uD83C\uDF99': 'mic', '\uD83D\uDCD6': 'book', '\uD83D\uDCBB': 'code', '\uD83E\uDDEA': 'flask', '\u26A0': 'warn', '\uD83C\uDFC6': 'trophy', '\uD83D\uDCCC': 'pin', '\uD83D\uDCDD': 'quiz', '\uD83D\uDC8E': 'gem' };
  /* الموقع فيه موديول بيحوّل الإيموجي لأيقونات فاضية — بنستبدله بـ SVG قبل ما يلمسه */
  function fixIcons(root) {
    if (!root) return;
    var els = root.querySelectorAll('.ic, .av');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      var t = (el.textContent || '').replace(/\uFE0F/g, '').trim();
      if (!t || t.length > 3) continue;
      var key = EMO2ICO[t] || EMO2ICO[t.charAt(0)] || (t.indexOf('\uD83C\uDF99') === 0 ? 'mic' : '');
      if (key) { el.innerHTML = ico(key, el.classList.contains('av') ? 15 : 16); }
    }
  }

  /* ---------- الماسات: سجل على السيرفر مربوط بالحساب ---------- */
  var GEMS = { total: 0, entries: [], loaded: false, offline: false };
  function gCacheKey() { return 'mc.gems.cache.' + userKey(); }
  function gCacheLoad() {
    try {
      var c = JSON.parse(localStorage.getItem(gCacheKey()) || 'null');
      if (c) { GEMS.total = c.total || 0; GEMS.entries = c.entries || []; GEMS.loaded = true; }
    } catch (e) { }
  }
  function gCacheSave() {
    try { localStorage.setItem(gCacheKey(), JSON.stringify({ total: GEMS.total, entries: GEMS.entries.slice(0, 150) })); } catch (e) { }
  }
  function gTotal() { return GEMS.total; }
  function gEntries() { return GEMS.entries; }
  function paintGems() {
    var v = document.getElementById('mcGemVal');
    if (v) v.textContent = String(GEMS.total);
  }
  /* الماسات القديمة اللي اتسجلت على الجهاز قبل ما السيرفر يبقى فيه سجل: تترفع مرة واحدة */
  function migrateLocalLedger() {
    if (!tok()) return Promise.resolve();
    var old = {};
    try { old = JSON.parse(localStorage.getItem('mc.gems.v1.' + userKey()) || '{"e":{}}').e || {}; } catch (e) { old = {}; }
    var ids = Object.keys(old);
    if (!ids.length) return Promise.resolve();
    var jobs = ids.map(function (id) {
      return api('/me/gems', { method: 'POST', body: { activity_id: id, gems: old[id].n, source: old[id].src || '' } }).catch(function () { });
    });
    return Promise.all(jobs).then(function () {
      try { localStorage.removeItem('mc.gems.v1.' + userKey()); } catch (e) { }
    });
  }
  function gemsLoad() {
    gCacheLoad();
    paintGems();
    if (!tok()) { GEMS.loaded = true; return Promise.resolve(GEMS); }
    return migrateLocalLedger().then(function () {
      return api('/me/gems').then(function (j) {
        GEMS.total = j.total || 0;
        GEMS.entries = j.entries || [];
        GEMS.loaded = true; GEMS.offline = false;
        gCacheSave(); paintGems();
        return GEMS;
      });
    }).catch(function () { GEMS.offline = true; GEMS.loaded = true; return GEMS; });
  }
  function gAward(id, n, src) {
    if (!id || !n || !tok()) return 0;
    api('/me/gems', { method: 'POST', body: { activity_id: id, gems: n, source: src || '' } }).then(function (j) {
      GEMS.total = j.total || GEMS.total;
      if (j.awarded) {
        GEMS.entries.unshift({ activity_id: id, gems: n, source: src || '', created_at: new Date().toISOString() });
        burst(n);
      }
      gCacheSave(); paintGems();
    }).catch(function () {
      /* النت قطع: بنحفظها ونرفعها أول ما يرجع */
      try {
        var q = JSON.parse(localStorage.getItem('mc.gems.pending.' + userKey()) || '[]');
        q.push({ activity_id: id, gems: n, source: src || '' });
        localStorage.setItem('mc.gems.pending.' + userKey(), JSON.stringify(q.slice(-60)));
      } catch (e) { }
    });
    return n;
  }
  function flushPending() {
    if (!tok()) return;
    var q = [];
    try { q = JSON.parse(localStorage.getItem('mc.gems.pending.' + userKey()) || '[]'); } catch (e) { q = []; }
    if (!q.length) return;
    localStorage.removeItem('mc.gems.pending.' + userKey());
    q.forEach(function (x) {
      api('/me/gems', { method: 'POST', body: x }).catch(function () { });
    });
  }
  function burst(n) {
    try {
      var box = document.createElement('div');
      box.className = 'mcGemsBurst';
      box.innerHTML = '<span>+' + n + ' 💎</span>';
      document.body.appendChild(box);
      for (var i = 0; i < 14; i++) {
        var d = document.createElement('i');
        d.style.left = (40 + Math.random() * 20) + '%';
        d.style.animationDelay = (Math.random() * .25) + 's';
        d.style.transform = 'rotate(' + Math.random() * 360 + 'deg)';
        box.appendChild(d);
      }
      setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); }, 1900);
      paintGems();
    } catch (e) { }
  }

  /* ---------- الأصوات ---------- */
  var MALEV = /(naayf|shakir|tarik|hamza|ali|khalid|khaled|majed|yasser|maged|basel|omar|hadi|male|رجل)/i;
  var FEMALEV = /(hoda|laila|layla|salma|zeina|amany|amani|sara|maryam|hala|iman|female|امرأة)/i;
  function allVoices() { try { return window.speechSynthesis.getVoices() || []; } catch (e) { return []; } }
  function pickVoices() {
    var vs = allVoices().filter(function (v) { return /^ar/i.test(v.lang || ''); });
    if (!vs.length) {
      st.vA = st.vB = null;
      st.voiceMsg = 'جهازك مفيهوش صوت عربي — الشرح بيتقري كتابة، وتقدر تسمعه لو ضفت صوت عربي من إعدادات الجهاز.';
      return;
    }
    var male = vs.filter(function (v) { return MALEV.test(v.name || ''); });
    var female = vs.filter(function (v) { return FEMALEV.test(v.name || ''); });
    var a = male[0] || vs[0];
    var b = null;
    for (var i = 0; i < vs.length; i++) { if (vs[i] !== a) { b = vs[i]; break; } }
    if (female.length && female[0] !== a) b = female[0];
    st.vA = a; st.vB = b;
    st.voiceMsg = b ? 'صوت الخبير والطالب مختلفين على جهازك.' : 'جهازك فيه صوت عربي واحد — بنفرّق بين الشخصيتين بنبرة وسرعة مختلفة.';
  }
  function speechOK() { return !!window.speechSynthesis && !!st.vA; }

  function splitSentences(t) {
    var out = [], cur = '';
    var s = String(t || ''), inCode = false;
    for (var i = 0; i < s.length; i++) {
      cur += s[i];
      if (s[i] === '`') { inCode = !inCode; continue; }
      if (inCode) continue;
      if (/[.!؟?…]/.test(s[i])) {
        var rest = s.slice(i + 1);
        if (!rest.trim().length || /^\s/.test(rest)) { out.push(cur.trim()); cur = ''; }
      }
      if (cur.length > 220 && /[\s،,]/.test(s[i])) { out.push(cur.trim()); cur = ''; }
    }
    if (cur.trim()) out.push(cur.trim());
    return out.length ? out : [s];
  }

  function clearTimer() { if (st.timer) { clearTimeout(st.timer); st.timer = null; } }
  function stopSpeech() {
    st.playing = false; st.visual = false; clearTimer();
    try { window.speechSynthesis.cancel(); } catch (e) { }
    paintPlayer();
  }

  /* يشغّل من (st.l, st.sent) ويكمّل لآخر الحوار */
  function playFrom(line, sent) {
    var L = lesson(); if (!L) return;
    var turns = L.dlg || [];
    if (line >= turns.length) { stopSpeech(); return; }
    st.l = Math.max(0, line); st.sent = sent || 0;
    st.playing = true;
    clearTimer();
    if (!speechOK()) { st.visual = true; speakVisual(); return; }
    st.visual = false;
    say();
  }
  function say() {
    if (!st.playing) return;
    var turns = (lesson() || {}).dlg || [];
    if (st.l >= turns.length) { stopSpeech(); return; }
    var turn = turns[st.l] || ['x', ''];
    var parts = splitSentences(turn[1]);
    if (st.sent >= parts.length) { st.l++; st.sent = 0; say(); return; }
    var text = parts[st.sent];
    var u = new SpeechSynthesisUtterance(text);
    var isX = turn[0] === 'x';
    var v = isX ? st.vA : (st.vB || st.vA);
    u.voice = v; u.lang = (v && v.lang) || 'ar-EG';
    u.rate = Math.max(.5, Math.min(1.6, st.rate * (isX ? .97 : 1.03)));
    u.pitch = (st.vA && st.vB) ? (isX ? .95 : 1.12) : (isX ? .75 : 1.35);
    u.volume = st.vol;
    highlight(st.l, st.sent);
    u.onend = function () { if (!st.playing) return; st.sent++; say(); };
    u.onerror = function (e) {
      if (!st.playing) return;
      if (e && /interrupted|canceled/.test(e.error || '')) return;
      st.visual = true; speakVisual();
    };
    try { window.speechSynthesis.speak(u); } catch (e) { st.visual = true; speakVisual(); }
  }
  function speakVisual() {
    if (!st.playing) return;
    var turns = (lesson() || {}).dlg || [];
    if (st.l >= turns.length) { stopSpeech(); return; }
    var turn = turns[st.l] || ['x', ''];
    var parts = splitSentences(turn[1]);
    if (st.sent >= parts.length) { st.l++; st.sent = 0; speakVisual(); return; }
    highlight(st.l, st.sent);
    var ms = Math.max(1600, Math.min(9000, parts[st.sent].length * 62));
    clearTimer();
    st.timer = setTimeout(function () { if (!st.playing) return; st.sent++; speakVisual(); }, ms);
  }
  function highlight(l, s) {
    st.l = l; st.sent = s || 0;
    var box = document.getElementById('mcDlgTurns');
    if (box) {
      box.querySelectorAll('.mcTurn').forEach(function (el) {
        el.classList.toggle('on', Number(el.dataset.i) === l);
      });
      box.querySelectorAll('.mcSent').forEach(function (el) {
        var on = Number(el.dataset.i) === l && Number(el.dataset.s) === s;
        el.classList.toggle('cur', on);
      });
      var cur = box.querySelector('.mcTurn.on');
      if (cur && box.parentNode) {
        var top = cur.offsetTop - box.parentNode.offsetTop;
        var sc = box.parentNode;
        if (top < sc.scrollTop || top > sc.scrollTop + sc.clientHeight - 120) {
          try { sc.scrollTo({ top: Math.max(0, top - 80), behavior: 'smooth' }); } catch (e) { sc.scrollTop = top - 80; }
        }
      }
    }
    paintPlayer();
    savePos();
  }

  /* ---------- التقدم ---------- */
  function posKey() { return 'mc.dlg.v1.' + st.id + '.' + userKey(); }
  function loadPos() {
    try {
      var p = JSON.parse(localStorage.getItem(posKey()) || '{}');
      st.l = p.l || 0; st.quiz = p.quiz || {}; st.chal = !!p.chal; st.steps = p.steps || {}; st.done = !!p.done;
    } catch (e) { st.l = 0; st.quiz = {}; st.chal = false; st.steps = {}; st.done = false; }
  }
  function savePos() {
    if (!st.id) return;
    try { localStorage.setItem(posKey(), JSON.stringify({ l: st.l, quiz: st.quiz, chal: st.chal, steps: st.steps, done: st.done, at: Date.now() })); } catch (e) { }
  }
  var started = {};
  function postStart() {
    if (!tok() || started[st.id]) return;
    started[st.id] = 1;
    api('/me/progress', { method: 'POST', body: { lesson_id: st.id, status: 'started' } }).catch(function () { });
  }
  function postDone() {
    if (!tok()) return Promise.resolve(null);
    var L = lesson(), q = (L && L.quiz) || [];
    var pass = 0; q.forEach(function (x, i) { if (st.quiz[i] === x.a) pass++; });
    var total = q.length + (L && L.chal ? 1 : 0);
    var got = pass + (st.chal ? 1 : 0);
    return api('/me/progress', { method: 'POST', body: { lesson_id: st.id, status: 'completed', checks_passed: got, checks_total: total } });
  }

  /* ---------- التحميل ---------- */
  function loadIndex() {
    if (IDX) return Promise.resolve(IDX);
    return fetch('dlg/index.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : { tracks: {} }; })
      .then(function (j) { IDX = j && j.tracks ? j : { tracks: {} }; try { localStorage.setItem('mc.dlg.idx', JSON.stringify(IDX)); } catch (e) { } return IDX; })
      .catch(function () { IDX = { tracks: {} }; return IDX; });
  }
  function loadCur() {
    if (CUR) return Promise.resolve(CUR);
    return fetch(API + '/curriculum').then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { CUR = (j && j.tracks) || []; return CUR; }).catch(function () { CUR = []; return CUR; });
  }
  function cachedIdx() {
    try { return JSON.parse(localStorage.getItem('mc.dlg.idx') || 'null'); } catch (e) { return null; }
  }
  function inIdx(idx, id) {
    if (!idx || !idx.tracks) return false;
    for (var k in idx.tracks) if ((idx.tracks[k] || []).indexOf(id) >= 0) return true;
    return false;
  }
  function findTrack(id) {
    var t = IDX && IDX.tracks ? IDX.tracks : {};
    for (var k in t) if ((t[k] || []).indexOf(id) >= 0) return k;
    return '';
  }
  function loadTrack(tr) {
    if (DATA[tr]) return Promise.resolve(DATA[tr]);
    return fetch('dlg/' + tr + '.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { DATA[tr] = j; return j; }).catch(function () { return null; });
  }
  function lesson() { return st.d && st.d.lessons ? st.d.lessons[st.id] : null; }

  /* ---------- واجهة ---------- */
  function css() {
    if (document.getElementById('mcDlgCss')) return;
    var s = document.createElement('style');
    s.id = 'mcDlgCss';
    s.textContent = [
      '#mcDlg{display:none}',
      'body.mc-dlg-mode #app{display:none!important}',
      'body.mc-dlg-mode #mcDlg{display:block}',
      'body.mc-dlg-mode{padding-bottom:96px}',
      '.mcWrap{max-width:940px;margin:0 auto;padding:16px clamp(12px,3vw,26px) 34px;color:var(--mc-txt,var(--txt))}',
      '.mcHead{display:flex;gap:10px;align-items:flex-start;flex-wrap:wrap;margin-bottom:12px}',
      '.mcHead h1{font-size:clamp(19px,3.4vw,26px);margin:0;line-height:1.4}',
      '.mcCrumb{font-size:12px;color:var(--mc-dim,var(--dim));margin-bottom:4px}',
      '.mcCrumb a{color:var(--mc-brand-soft,var(--cyan))}',
      '.mcMeta{display:flex;gap:7px;flex-wrap:wrap;margin-top:8px}',
      '.mcTag.mcGoal{white-space:normal;overflow:visible;text-overflow:clip;line-height:1.75;border-radius:14px;font-weight:700}',
      '.mcTag{font-size:11.5px;font-weight:800;padding:4px 10px;border-radius:999px;border:1px solid var(--mc-line,var(--line));background:var(--mc-fill-2,rgba(255,255,255,.05));color:var(--mc-muted,var(--muted));max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.mcTag.lv{color:var(--mc-brand,#c9b8ff);border-color:rgba(124,92,255,.42);background:rgba(124,92,255,.12)}',
      '.mcTag.gem{color:var(--mc-gold,#ffe9a3);border-color:rgba(250,204,21,.42);background:rgba(250,204,21,.12)}',
      '.mcGrid{display:grid;grid-template-columns:minmax(0,1fr);gap:12px}',
      '.mcCard{background:var(--mc-surface,var(--panel));border:1px solid var(--mc-line,var(--line));border-radius:var(--r);padding:14px;box-shadow:var(--mc-shadow-sm,none)}',
      '.mcCard h3{margin:0 0 10px;font-size:15.5px;display:flex;align-items:center;gap:8px;color:var(--mc-txt,var(--txt))}',
      '.mcCard h3 .ic{font-size:16px}',
      '.mcCard h3 .mcTag{margin-inline-start:auto;font-weight:700}',
      '.mcTurns{max-height:min(56vh,500px);overflow:auto;padding:4px 2px;scroll-behavior:smooth}',
      '@media(max-width:560px){.mcTurns{max-height:min(62vh,560px)}.mcTurn .bub{font-size:15px}}',
      '.mcTurn{display:flex;gap:9px;margin:0 0 12px;align-items:flex-start}',
      '.mcTurn .av{flex:0 0 34px;width:34px;height:34px;border-radius:12px;display:grid;place-items:center;font-size:15px;font-weight:900;line-height:1}',
      '.mcTurn .bub{border-radius:14px;padding:10px 13px;font-size:14.6px;line-height:1.9;max-width:100%;min-width:0}',
      '.mcTurn.x .av{background:rgba(108,43,217,.16);border:1px solid rgba(124,92,255,.42)}',
      '.mcTurn.x .bub{background:rgba(124,92,255,.10);border:1px solid rgba(124,92,255,.26);border-start-start-radius:5px}',
      '.mcTurn.s{flex-direction:row-reverse}',
      '.mcTurn.s .av{background:rgba(250,204,21,.18);border:1px solid rgba(250,204,21,.42)}',
      '.mcTurn.s .bub{background:rgba(250,204,21,.10);border:1px solid rgba(250,204,21,.32);border-start-end-radius:5px}',
      '.mcTurn .nm{font-size:11px;font-weight:800;color:var(--mc-dim,var(--dim));margin-bottom:3px;display:flex;gap:8px;align-items:center}',
      '.mcTurn.on .bub{box-shadow:0 0 0 1.5px rgba(124,92,255,.55),0 10px 26px -18px rgba(124,92,255,.75)}',
      '.mcTurn .spk{border:0;background:transparent;color:var(--mc-dim,var(--dim));cursor:pointer;font-size:12px;padding:2px 4px}',
      '.mcSent{transition:background .18s;border-radius:5px;padding:0 1px;cursor:pointer}',
      '.mcSent.cur{background:rgba(124,92,255,.24);box-shadow:inset 0 -2px 0 rgba(124,92,255,.55)}',
      '.mcIc{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:.9em;background:rgba(124,92,255,.16);border:1px solid rgba(124,92,255,.3);border-radius:6px;padding:0 5px;direction:ltr;unicode-bidi:isolate;white-space:pre-wrap;overflow-wrap:break-word;color:inherit;font-variant-numeric:lining-nums tabular-nums;display:inline-block;vertical-align:baseline;max-width:100%}',
      'bdi.ltr{unicode-bidi:isolate}', 
      '.mcSent:hover{background:rgba(124,92,255,.13)}',
      '.mcBar{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:10px;padding-top:10px;border-top:1px solid var(--mc-line,var(--line))}',
      '.mcBtn{border:1px solid var(--mc-line,var(--line));background:var(--mc-fill,rgba(255,255,255,.06));color:var(--mc-txt,var(--txt));border-radius:10px;padding:8px 12px;font-size:13px;font-weight:700;cursor:pointer;transition:.16s;display:inline-flex;align-items:center;gap:5px}',
      '.mcBtn:hover{background:var(--mc-fill-3,rgba(255,255,255,.12))}',
      '.mcBtn.p{background:linear-gradient(135deg,var(--violet),var(--blue));border-color:transparent;color:#fff}',
      '.mcBtn.p:hover{filter:brightness(1.08)}',
      '.mcBtn:disabled{opacity:.55;cursor:default}',
      '.mcRange{width:84px;accent-color:var(--violet-2)}',
      '.mcSel{background:var(--mc-input-bg,#0d0d18);color:var(--mc-txt,var(--txt));border:1px solid var(--mc-line,var(--line));border-radius:9px;padding:6px 8px;font-size:12.5px}',
      '.mcNote{font-size:12px;color:var(--mc-dim,var(--dim));margin-top:6px}',
      '.mcCode{direction:ltr;text-align:left;background:#06060d;color:#e6e6f0;border:1px solid rgba(255,255,255,.09);border-radius:12px;padding:0;margin:8px 0 0;overflow:auto;font-family:var(--mono);font-size:12.6px;line-height:1.8}',
      '.mcCode .ln{display:block;padding:1px 10px;white-space:pre;transition:background .2s,opacity .2s}',
      '.mcCode .ln .no{display:inline-block;width:26px;color:#4b4a63;user-select:none}',
      '.mcCode .ln.hl{background:rgba(34,225,255,.13)}',
      '.mcCode .ln.dim{opacity:.28}',
      '.mcCodeHead{display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin-top:8px}',
      '.mcCodeHead .f{font-size:11.5px;color:var(--mc-dim,var(--dim));font-family:var(--mono);direction:ltr}',
      '.mcTerm{display:grid;grid-template-columns:auto 1fr;gap:10px;padding:9px 0;border-top:1px solid var(--mc-line,var(--line));font-size:14px;align-items:start}',
      '.mcTerm b{color:var(--mc-brand,#d9ccff);font-family:var(--mono);direction:ltr;unicode-bidi:isolate;font-size:12.5px;padding-top:2px}',
      '.mcStep{padding:10px 0;border-top:1px solid var(--mc-line,var(--line))}',
      '.mcStep .t{font-size:14px;margin-bottom:6px}',
      '.mcStep .t b{color:var(--mc-gold,var(--amber))}',
      '.mcErr{padding:9px 0;border-top:1px solid var(--mc-line,var(--line));font-size:14px}',
      '.mcErr .bad{font-family:var(--mono);direction:ltr;unicode-bidi:isolate;background:rgba(255,84,112,.10);border:1px solid rgba(255,84,112,.32);border-radius:8px;padding:1px 7px;font-size:12.5px;color:var(--mc-red,#ff8fa3)}',
      '.mcOpt{display:block;width:100%;text-align:start;margin:0 0 7px;border:1px solid var(--mc-line,var(--line));background:var(--mc-fill-2,rgba(255,255,255,.04));color:var(--mc-txt,var(--txt));border-radius:11px;padding:10px 12px;font-size:14px;cursor:pointer;transition:.14s}',
      '.mcOpt:hover{border-color:var(--mc-line-2,var(--line-2));background:var(--mc-fill,rgba(255,255,255,.07))}',
      '.mcOpt.ok{border-color:rgba(46,230,168,.6);background:rgba(46,230,168,.14)}',
      '.mcOpt.no{border-color:rgba(255,84,112,.6);background:rgba(255,84,112,.1)}',
      '.mcOut{font-size:13px;margin-top:6px}',
      '.mcStepsNav{display:flex;gap:6px;flex-wrap:wrap;margin:12px 0}',
      '.mcStepsNav a{font-size:12px;padding:6px 10px;border-radius:999px;border:1px solid var(--mc-line,var(--line));color:var(--mc-muted,var(--muted));background:var(--mc-fill-2,rgba(255,255,255,.03))}',
      '.mcStepsNav a:hover{color:var(--mc-txt,var(--txt));border-color:var(--mc-line-2,var(--line-2))}',
      '.mcPlayer{position:fixed;inset-inline:0;bottom:0;z-index:60;background:var(--mc-surface,#0b0918);border-top:1px solid var(--mc-line,var(--line));padding:9px clamp(10px,3vw,24px);display:flex;gap:8px;align-items:center;flex-wrap:wrap;box-shadow:0 -8px 24px -18px rgba(0,0,0,.6)}',
      '.mcPlayer .pg{flex:1;min-width:70px;height:5px;border-radius:99px;background:var(--mc-fill-3,rgba(255,255,255,.12));overflow:hidden}',
      '.mcPlayer .pg i{display:block;height:100%;background:linear-gradient(90deg,var(--cyan),var(--violet-2))}',
      '.mcPlayer .who{font-size:11.5px;color:var(--mc-dim,var(--dim));min-width:66px}',
      '.mcPlayer .vol{display:flex;align-items:center;gap:4px}',
      '@media(max-width:560px){.mcPlayer .who{display:none}.mcPlayer .vol{display:none}.mcPlayer{padding:8px 10px;gap:6px}.mcBtn{padding:8px 10px;font-size:12.5px}}',
      '.mcGemsBurst{position:fixed;left:50%;top:36%;transform:translateX(-50%);z-index:9999;pointer-events:none;font-size:26px;font-weight:900;color:var(--mc-gold,#ffe9a3);text-shadow:0 6px 30px rgba(250,204,21,.6);animation:mcPop 1.7s ease forwards}',
      '.mcGemsBurst i{position:absolute;top:6px;width:7px;height:7px;background:#FACC15;border-radius:2px;animation:mcFall 1.5s ease-in forwards}',
      '@keyframes mcPop{0%{opacity:0;transform:translateX(-50%) scale(.7)}18%{opacity:1;transform:translateX(-50%) scale(1.08)}80%{opacity:1}100%{opacity:0;transform:translateX(-50%) translateY(-26px) scale(1)}}',
      '@keyframes mcFall{0%{opacity:1;transform:translateY(0) rotate(0)}100%{opacity:0;transform:translateY(90px) rotate(240deg)}}',
      '.mcTa{width:100%;min-height:110px;background:#06060d;color:#e6e6f0;border:1px solid rgba(255,255,255,.1);border-radius:11px;padding:10px;font-family:var(--mono);font-size:12.8px;direction:ltr;text-align:left}',
      'html:not([data-theme="dark"]) .mcTurn.on .bub{box-shadow:0 0 0 1.5px rgba(91,63,214,.5),0 10px 24px -20px rgba(24,26,60,.5)}',
      'html:not([data-theme="dark"]) .mcSent.cur{background:rgba(124,92,255,.18);box-shadow:inset 0 -2px 0 rgba(91,63,214,.5)}'
    ].join('\n');
    document.head.appendChild(s);
  }

  /* ---------- رسم الدرس ---------- */
  function secChips() {
    var rows = [['dlg', 'الحوار'], ['terms', 'المصطلحات'], ['ex', 'أمثلة كود'], ['steps', 'تطبيق عملي'], ['errs', 'أخطاء شائعة'], ['chal', 'تحدي'], ['sum', 'ملخص'], ['quiz', 'اختبار']];
    var L = lesson() || {};
    return '<div class="mcStepsNav">' + rows.filter(function (r) {
      var k = r[0];
      if (k === 'terms') return (L.terms || []).length;
      if (k === 'ex') return (L.ex || []).length;
      if (k === 'steps') return (L.steps || []).length;
      if (k === 'errs') return (L.errs || []).length;
      if (k === 'chal') return !!L.chal;
      if (k === 'sum') return (L.sum || []).length;
      if (k === 'quiz') return (L.quiz || []).length;
      return true;
    }).map(function (r) { return '<a href="#mc-' + r[0] + '">' + r[1] + '</a>'; }).join('') + '</div>';
  }

  function turnsHtml() {
    var L = lesson(), turns = (L && L.dlg) || [];
    return turns.map(function (t, i) {
      var who = t[0] === 's' ? 's' : 'x';
      var parts = splitSentences(t[1]);
      var body = parts.map(function (p, j) {
        return '<span class="mcSent" data-i="' + i + '" data-s="' + j + '">' + iso(p) + ' </span>';
      }).join('');
      return '<div class="mcTurn ' + who + (i === st.l ? ' on' : '') + '" data-i="' + i + '">' +
        '<div class="av" title="' + (who === 'x' ? 'المبرمج الخبير' : 'الطالب المبتدئ') + '">' + (who === 'x' ? 'خ' : 'ط') + '</div>' +
        '<div class="bub"><div class="nm">' + (who === 'x' ? 'المبرمج الخبير' : 'الطالب المبتدئ') +
        '<button class="spk" data-spk="' + i + '" title="اسمع من هنا">🔊</button></div>' + body + '</div></div>';
    }).join('');
  }

  function codeHtml(code, file, hl, reveal) {
    var lines = String(code || '').split('\n');
    return '<div class="mcCode" data-code>' + lines.map(function (ln, i) {
      var cls = 'ln';
      if (hl && hl.indexOf(i + 1) >= 0) cls += ' hl';
      if (reveal && i + 1 > reveal) cls += ' dim';
      return '<span class="' + cls + '"><span class="no">' + (i + 1) + '</span>' + esc(ln) + '</span>';
    }).join('') + '</div>';
  }

  function exHtml() {
    var L = lesson(), ex = (L && L.ex) || [];
    if (!ex.length) return '';
    return '<div class="mcCard" id="mc-ex"><h3><span class="ic">💻</span>أمثلة برمجية حقيقية</h3>' + ex.map(function (e, i) {
      var hl = e.hl || null;
      return '<div style="margin-bottom:14px">' +
        '<div style="font-size:13.5px;font-weight:800;margin-bottom:2px">' + iso(e.t || '') + '</div>' +
        '<div class="mcCodeHead"><span class="f">' + esc(e.lang || '') + '</span>' +
        '<button class="mcBtn" data-copy="' + i + '">نسخ الكود</button></div>' +
        codeHtml(e.code, e.file, hl, e.reveal) +
        (e.out ? '<div class="mcNote">الناتج: <code dir="ltr" style="unicode-bidi:isolate">' + esc(e.out) + '</code></div>' : '') +
        '</div>';
    }).join('') + '</div>';
  }

  function stepsHtml() {
    var L = lesson(), ss = (L && L.steps) || [];
    if (!ss.length) return '';
    return '<div class="mcCard" id="mc-steps"><h3><span class="ic">🧪</span>تطبيق عملي خطوة بخطوة</h3>' + ss.map(function (s, i) {
      var done = !!st.steps[i];
      return '<div class="mcStep"><div class="t"><b>خطوة ' + (i + 1) + '.</b> ' + iso(s.t || '') + '</div>' +
        (s.code ? codeHtml(s.code, s.file) : '') +
        (s.out ? '<div class="mcNote">المفروض يطلع: <code dir="ltr" style="unicode-bidi:isolate">' + esc(s.out) + '</code></div>' : '') +
        '<div class="mcBar"><button class="mcBtn ' + (done ? '' : 'p') + '" data-step="' + i + '"' + (done ? ' disabled' : '') + '>' + (done ? 'اتعمل ✓' : 'نفّذت الخطوة') + '</button>' +
        (runnable(s) ? '<button class="mcBtn" data-run="' + i + '">شغّل الكود</button>' : '') + '</div>' +
        (runnable(s) ? '<pre class="mcCode" id="mcRunOut' + i + '" dir="ltr" style="padding:8px 10px;min-height:34px;font-size:12.4px"><span class="no" style="width:auto;color:#5a5872">الناتج هيظهر هنا</span></pre>' : '') +
        '</div>';
    }).join('') + '</div>';
  }

  /* الزرار بيظهر بس لو الكود كامل وقابل للتشغيل فعلًا — مفيش زرار ميت */
  function runnable(s) {
    return !!(s && s.lang === 'js' && /console\.log\s*\(/.test(s.code || ''));
  }

  function errsHtml() {
    var L = lesson(), es = (L && L.errs) || [];
    if (!es.length) return '';
    return '<div class="mcCard" id="mc-errs"><h3><span class="ic">⚠️</span>أخطاء شائعة</h3>' + es.map(function (e) {
      return '<div class="mcErr"><div><span class="bad">' + esc(e.bad || '') + '</span></div>' +
        '<div style="margin-top:5px">' + iso(e.why || '') + '</div>' +
        '<div style="color:var(--muted);margin-top:4px">الصح: ' + iso(e.fix || '') + '</div></div>';
    }).join('') + '</div>';
  }

  function chalHtml() {
    var L = lesson(), c = L && L.chal;
    if (!c) return '';
    return '<div class="mcCard" id="mc-chal"><h3><span class="ic">🏆</span>تحدي صغير</h3>' +
      '<div style="font-size:14.5px;font-weight:700;margin-bottom:10px">' + iso(c.q || '') + '</div>' +
      '<div id="mcChalBox">' + (c.opts || []).map(function (o, i) {
        return '<button class="mcOpt" data-chal="' + i + '">' + iso(o) + '</button>';
      }).join('') + '</div>' +
      '<div class="mcOut" id="mcChalOut"></div></div>';
  }

  function sumHtml() {
    var L = lesson(), s = (L && L.sum) || [];
    if (!s.length) return '';
    return '<div class="mcCard" id="mc-sum"><h3><span class="ic">📌</span>ملخص الدرس</h3><ul style="margin:0;padding-inline-start:20px;font-size:14px;line-height:1.95">' +
      s.map(function (x) { return '<li>' + iso(x) + '</li>'; }).join('') + '</ul></div>';
  }

  function quizHtml() {
    var L = lesson(), q = (L && L.quiz) || [];
    if (!q.length) return '';
    return '<div class="mcCard" id="mc-quiz"><h3><span class="ic">📝</span>اختبار قصير</h3>' + q.map(function (x, i) {
      var chosen = st.quiz[i];
      var answered = chosen !== undefined;
      return '<div style="margin-bottom:16px" data-q="' + i + '">' +
        '<div style="font-size:14.5px;font-weight:700;margin-bottom:8px">' + (i + 1) + '. ' + iso(x.q || '') + '</div>' +
        (x.opts || []).map(function (o, k) {
          var cls = 'mcOpt';
          if (answered) {
            if (k === x.a) cls += ' ok';
            else if (k === chosen) cls += ' no';
          }
          return '<button class="' + cls + '" data-q="' + i + '" data-o="' + k + '"' + (answered ? ' disabled' : '') + '>' + iso(o) + '</button>';
        }).join('') +
        '<div class="mcOut">' + (answered ? (chosen === x.a ? '<span style="color:#4ade80">صح ✓</span> ' : '<span style="color:#f87171">الإجابة الصح: ' + iso(x.opts[x.a]) + '</span> ') + (x.why ? '<span style="color:var(--muted)">' + iso(x.why) + '</span>' : '') : '') + '</div>' +
        '</div>';
    }).join('') + '</div>';
  }

  /* آخر درس في مستواه جوه المسار؟ يظهر زر اختبار المستوى */
  function levelCta() {
    var d = st.d, L = lesson();
    if (!d || !L) return '';
    var lv = L.level || 1, ids = [], pos = -1;
    for (var id in d.lessons) { if ((d.lessons[id].level || 1) === lv) ids.push(id); }
    var cur = (CUR || []).filter(function (t) { return t.id === st.track; })[0];
    var order = (cur && cur.lessons || []).map(function (l) { return l.id; });
    var keys = Object.keys(d.lessons || {});
    var tail = order.length ? order[order.length - 1] : keys[keys.length - 1];
    var isLastOfTrack = (st.id === tail);
    if (ids.length < 2 && !isLastOfTrack) return '';
    var lastInLevel = ids[ids.length - 1];
    if (order.length) {
      var lastPos = -1, last = lastInLevel;
      ids.forEach(function (id) { var i = order.indexOf(id); if (i > lastPos) { lastPos = i; last = id; } });
      lastInLevel = last;
    }
    if (st.id !== lastInLevel && !isLastOfTrack) return '';
    var qn = Math.min(8, examQuestions(st.track, lv).length);
    if (!qn) return '';
    return '<div class="mcCard" style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">' +
      '<div style="flex:1;min-width:180px"><div style="font-size:14px;font-weight:800">خلصت دروس المستوى ' + lv + ' — ' + LEVEL_NAMES[lv - 1] + '</div>' +
      '<div class="mcNote" style="margin-top:2px">اختبار المستوى ' + qn + ' أسئلة، والنجاح من 80% بيفتح شارة المستوى و10 ماسات.</div></div>' +
      '<a class="mcBtn p" href="#/level-exam/' + esc(st.track) + '/' + lv + '">اختبار المستوى ' + lv + '</a></div>';
  }

  function headerHtml() {
    var L = lesson() || {}, lv = (L.level || 1);
    var cur = CUR || [];
    var tr = null;
    for (var i = 0; i < cur.length; i++) if (cur[i].id === st.track) tr = cur[i];
    var idx = -1, ls = (tr && tr.lessons) || [];
    for (var j = 0; j < ls.length; j++) if (ls[j].id === st.id) idx = j;
    var prev = idx > 0 ? ls[idx - 1] : null, next = (idx >= 0 && idx < ls.length - 1) ? ls[idx + 1] : null;
    return '<div class="mcHead"><div style="flex:1;min-width:220px">' +
      '<div style="font-size:12px;color:var(--dim);margin-bottom:4px"><a href="#/track/' + esc(st.track) + '" style="color:var(--cyan)">' + esc((tr && tr.title) || st.track) + '</a> / الدرس ' + (idx + 1) + '</div>' +
      '<h1>' + iso(L.title || '') + '</h1>' +
      '<div class="mcMeta">' +
      '<span class="mcTag lv">المستوى ' + lv + ' · ' + LEVEL_NAMES[lv - 1] + '</span>' +
      '<span class="mcTag gem" id="mcGemChip">' + ico('gem', 13) + ' <b id="mcGemVal">' + gTotal() + '</b></span>' +
      (L.goal ? '<span class="mcTag mcGoal">' + iso(L.goal) + '</span>' : '') +
      '</div></div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap">' +
      '<a class="mcBtn" href="#/track/' + esc(st.track) + '">المسار</a>' +
      (prev ? '<a class="mcBtn" href="#/lesson/' + esc(prev.id) + '">السابق</a>' : '') +
      (next ? '<a class="mcBtn" href="#/lesson/' + esc(next.id) + '">التالي</a>' : '') +
      '</div></div>';
  }

  function playerHtml() {
    var L = lesson(), turns = (L && L.dlg) || [];
    var pct = turns.length ? Math.round(((st.l + (st.playing ? .5 : 0)) / turns.length) * 100) : 0;
    var who = st.playing ? (turns[st.l] && turns[st.l][0] === 's' ? 'الطالب' : 'الخبير') : '';
    return '<div class="mcPlayer" id="mcPlayer">' +
      '<button class="mcBtn p" id="mcPlay">' + (st.playing ? '⏸ وقّف' : '▶ شغّل الشرح') + '</button>' +
      '<button class="mcBtn" id="mcRep" title="أعد الجملة">↺ الجملة</button>' +
      '<div class="pg"><i style="width:' + pct + '%"></i></div>' +
      '<span class="who">' + (who ? 'بيتكلم: ' + who : '') + '</span>' +
      '<select class="mcSel" id="mcRate" title="سرعة الكلام">' +
      [.75, .9, 1, 1.15, 1.3].map(function (r) { return '<option value="' + r + '"' + (Math.abs(r - st.rate) < .01 ? ' selected' : '') + '>' + r + '×</option>'; }).join('') +
      '</select>' +
      '<span class="vol" title="مستوى الصوت">🔊<input class="mcRange" id="mcVol" type="range" min="0" max="1" step="0.05" value="' + st.vol + '"></span>' +
      '</div>';
  }

  function paintPlayer() {
    var L = lesson(), turns = (L && L.dlg) || [];
    var el = document.getElementById('mcPlay');
    if (el) el.textContent = st.playing ? '⏸ وقّف' : (st.l > 0 ? '▶ كمّل الشرح' : '▶ شغّل الشرح');
    var pg = document.querySelector('#mcPlayer .pg i');
    if (pg) pg.style.width = (turns.length ? Math.round((st.l / turns.length) * 100) : 0) + '%';
    var who = document.querySelector('#mcPlayer .who');
    if (who) who.textContent = st.playing ? ('بيتكلم: ' + (turns[st.l] && turns[st.l][0] === 's' ? 'الطالب' : 'الخبير')) : '';
  }

  function draw() {
    var L = lesson();
    var box = mount();
    if (!L) {
      box.innerHTML = '<div class="mcWrap"><div class="mcCard">الدرس ده لسه بالنظام القديم — هيظهر بالحوار قريب.</div></div>';
      return;
    }
    box.innerHTML = '<div class="mcWrap">' + headerHtml() +
      '<div class="mcGrid">' +
        '<div>' +
          '<div class="mcCard">' +
            '<h3><span class="ic">' + ico('mic') + '</span>حوار الدرس <span class="mcTag" style="margin-inline-start:auto">' + ((L.dlg || []).length) + ' جملة</span></h3>' +
            '<div class="mcTurns" id="mcDlgTurns">' + turnsHtml() + '</div>' +
            '<div class="mcBar">' +
              '<button class="mcBtn p" id="mcPlay2">' + (st.playing ? '⏸ وقّف' : '▶ شغّل الشرح') + '</button>' +
              '<button class="mcBtn" id="mcFromStart">من الأول</button>' +
              '<button class="mcBtn" id="mcShowAll">اعرض الكلام كله</button>' +
              '<span class="mcNote" style="margin:0">' + esc(st.voiceMsg || '') + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="mcCard mcSide" id="mc-terms"><h3><span class="ic">📖</span>شرح المصطلحات الجديدة</h3>' +
            ((L.terms || []).length ? (L.terms).map(function (t) {
              return '<div class="mcTerm"><b>' + esc(t[0]) + '</b><div>' + iso(t[1]) + '</div></div>';
            }).join('') : '<p style="color:var(--muted);margin:0">مفيش مصطلحات جديدة في الدرس ده.</p>') +
          '</div>' +
          secChips() +
          exHtml() + stepsHtml() + errsHtml() + chalHtml() + sumHtml() + quizHtml() +
          '<div class="mcCard" style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">' +
            '<button class="mcBtn p" id="mcDone">' + (st.done ? 'الدرس اتسجل ✓' : 'خلصت الدرس') + '</button>' +
            '<span class="mcNote" id="mcDoneMsg" style="margin:0"></span>' +
          '</div>' +
          levelCta() +
        '</div>' +
      '</div></div>' + playerHtml();

    wire();
    fixIcons(box);
    highlight(st.l, st.sent);
  }

  function wire() {
    var box = document.getElementById('mcDlg');
    if (!box) return;
    function play(btn) { if (st.playing) stopSpeech(); else { if (st.l >= ((lesson() || {}).dlg || []).length) { st.l = 0; st.sent = 0; } playFrom(st.l, st.sent); } }
    var b1 = box.querySelector('#mcPlay2'), b2 = box.querySelector('#mcPlay');
    if (b1) b1.onclick = function () { play(); };
    if (b2) b2.onclick = function () { play(); };
    var fs = box.querySelector('#mcFromStart');
    if (fs) fs.onclick = function () { stopSpeech(); st.l = 0; st.sent = 0; highlight(0, 0); playFrom(0, 0); };
    var rep = box.querySelector('#mcRep');
    if (rep) rep.onclick = function () { var l = st.l, s = st.sent; stopSpeech(); st.l = l; st.sent = s; playFrom(l, s); };
    var rate = box.querySelector('#mcRate');
    if (rate) rate.onchange = function () { st.rate = Number(rate.value); if (st.playing) { var l = st.l, s = st.sent; stopSpeech(); st.l = l; st.sent = s; playFrom(l, s); } };
    var vol = box.querySelector('#mcVol');
    if (vol) vol.oninput = function () { st.vol = Number(vol.value); };
    var sa = box.querySelector('#mcShowAll');
    if (sa) sa.onclick = function () { st.l = ((lesson() || {}).dlg || []).length - 1; highlight(st.l, 0); };
    box.querySelectorAll('[data-spk]').forEach(function (b) {
      b.onclick = function (e) { e.stopPropagation(); var i = Number(b.dataset.spk); stopSpeech(); highlight(i, 0); playFrom(i, 0); };
    });
    box.querySelectorAll('.mcSent').forEach(function (el) {
      el.onclick = function () { var i = Number(el.dataset.i), s = Number(el.dataset.s); stopSpeech(); highlight(i, s); playFrom(i, s); };
    });
    box.querySelectorAll('[data-copy]').forEach(function (b) {
      b.onclick = function () {
        var L = lesson(), e = (L.ex || [])[Number(b.dataset.copy)] || {};
        try { navigator.clipboard.writeText(e.code || ''); b.textContent = 'اتنسخ ✓'; setTimeout(function () { b.textContent = 'نسخ الكود'; }, 1400); } catch (err) { }
      };
    });
    box.querySelectorAll('[data-step]').forEach(function (b) {
      b.onclick = function () {
        var i = Number(b.dataset.step);
        st.steps[i] = true; savePos();
        b.disabled = true; b.textContent = 'اتعمل ✓';
        gAward('l:' + st.id + ':st' + i, 1, 'تطبيق عملي — خطوة ' + (i + 1));
      };
    });
    box.querySelectorAll('[data-run]').forEach(function (b) {
      b.onclick = function () { runStep(Number(b.dataset.run), b); };
    });
    box.querySelectorAll('[data-chal]').forEach(function (b) {
      b.onclick = function () {
        var L = lesson(), c = L.chal, k = Number(b.dataset.chal);
        if (st.chal) return;
        var out = document.getElementById('mcChalOut');
        if (k === c.a) {
          st.chal = true; savePos();
          out.innerHTML = '<span style="color:#4ade80">صح ✓</span> ' + iso(c.why || '');
          gAward('l:' + st.id + ':chal', c.gems || 4, 'تحدي — ' + (L.title || st.id));
        } else {
          out.innerHTML = '<span style="color:#f87171">مش صح — جرّب تاني.</span>';
        }
      };
    });
    box.querySelectorAll('[data-q]').forEach(function (b) {
      if (b.tagName !== 'BUTTON') return;
      b.onclick = function () {
        var L = lesson(), i = Number(b.dataset.q), o = Number(b.dataset.o);
        if (st.quiz[i] !== undefined) return;
        st.quiz[i] = o; savePos();
        if (o === L.quiz[i].a) gAward('l:' + st.id + ':q' + i, 1, 'سؤال صح — ' + (L.title || st.id));
        draw();
        var el = document.querySelector('[data-q="' + i + '"]');
        if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
      };
    });
    var dn = box.querySelector('#mcDone');
    if (dn) dn.onclick = function () {
      if (dn.disabled) return;
      dn.disabled = true; dn.textContent = 'بنسجّل…';
      var msg = document.getElementById('mcDoneMsg');
      postDone().then(function (j) {
        st.done = true; savePos();
        dn.textContent = 'الدرس اتسجل ✓';
        var bonus = gAward('l:' + st.id + ':done', (lesson().kind === 'project' ? 15 : 5), 'إكمال درس — ' + (lesson().title || st.id));
        if (msg) {
          msg.style.color = '#4ade80';
          msg.textContent = 'اتسجل' + (j && j.xp_awarded ? ' +' + j.xp_awarded + ' XP' : '') + (bonus ? ' · +' + bonus + ' 💎' : '');
        }
      }).catch(function () {
        dn.disabled = false; dn.textContent = 'جرّب تاني';
        if (msg) { msg.style.color = '#f87171'; msg.textContent = 'التسجيل ماحصلش — اتأكد من النت وجرّب تاني.'; }
      });
    };
  }

  /* تشغيل كود JS في صندوق معزول */
  function runStep(i, btn) {
    var L = lesson(), s = (L.steps || [])[i] || {};
    var out = document.getElementById('mcRunOut' + i);
    if (!out) return;
    var code = String(s.code || '');
    var src = "var post=function(t){try{self.postMessage({mc:1,text:String(t)})}catch(e){}};" +
      "['log','info','warn','error'].forEach(function(k){console[k]=function(){post(Array.prototype.map.call(arguments,function(x){try{return (typeof x==='object')?JSON.stringify(x):String(x)}catch(e){return String(x)}}).join(' '))}});" +
      "self.onerror=function(m){post('خطأ: '+m);return true};" +
      "try{\n" + code + "\n}catch(e){post('خطأ: '+((e&&e.message)||e))}";
    var url, w;
    try { url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' })); w = new Worker(url); } catch (e) { out.textContent = 'التشغيل مش متاح هنا'; return; }
    var lines = [];
    out.innerHTML = '<span class="no" style="width:auto;color:#5a5872">بيشتغل…</span>';
    var done = false;
    function finish() {
      if (done) return; done = true;
      try { w.terminate(); } catch (e) { }
      try { URL.revokeObjectURL(url); } catch (e) { }
      out.textContent = lines.length ? lines.join('\n') : '(مفيش ناتج)';
    }
    w.onmessage = function (ev) { lines.push(ev.data && ev.data.text); };
    w.onerror = function (ev) { lines.push('خطأ: ' + ((ev && ev.message) || '')); finish(); };
    setTimeout(finish, 1500);
  }

  /* ---------- صفحة اختبار المستوى ---------- */
  function examQuestions(track, level) {
    var d = DATA[track]; if (!d) return [];
    var pool = [], rest = [];
    for (var id in d.lessons) {
      var L = d.lessons[id], lv = L.level || 1;
      var bag = (lv === level) ? pool : rest;
      (L.quiz || []).forEach(function (q, i) { bag.push({ id: id, i: i, q: q, lv: lv }); });
    }
    /* اختبار المستوى لازم يبقى 8 أسئلة: لو أسئلة المستوى أقل، نكمّل من أقرب المستويات */
    if (pool.length < 8) {
      rest.sort(function (a, b) { return Math.abs((a.lv || 1) - level) - Math.abs((b.lv || 1) - level); });
      for (var k = 0; k < rest.length && pool.length < 8; k++) pool.push(rest[k]);
    }
    return pool;
  }
  function renderExam(track, level) {
    var box = mount();
    loadTrack(track).then(function () {
      var pool = examQuestions(track, level);
      var qs = pool.slice(0, Math.min(8, pool.length));
      var key = 'mc.exam.v1.' + track + '.' + level + '.' + userKey();
      var best = 0;
      try { best = (JSON.parse(localStorage.getItem(key) || '{}').best) || 0; } catch (e) { }
      box.innerHTML = '<div class="mcWrap"><div class="mcHead"><div style="flex:1"><div style="font-size:12px;color:var(--dim)"><a href="#/track/' + esc(track) + '" style="color:var(--cyan)">' + esc(track) + '</a> / اختبار المستوى</div>' +
        '<h1>اختبار المستوى ' + level + ' — ' + LEVEL_NAMES[level - 1] + '</h1>' +
        '<div class="mcMeta"><span class="mcTag lv">' + qs.length + ' أسئلة</span><span class="mcTag gem">أفضل نتيجة: ' + best + '%</span></div></div>' +
        '<a class="mcBtn" href="#/achievements">إنجازاتي</a></div>' +
        '<div class="mcCard" id="mcExamBox">' + (qs.length ? qs.map(function (x, i) {
          return '<div style="margin-bottom:16px" data-eq="' + i + '"><div style="font-size:14.5px;font-weight:700;margin-bottom:8px">' + (i + 1) + '. ' + iso(x.q.q) + '</div>' +
            (x.q.opts || []).map(function (o, k) { return '<button class="mcOpt" data-eq="' + i + '" data-eo="' + k + '">' + iso(o) + '</button>'; }).join('') + '</div>';
        }).join('') + '<button class="mcBtn p" id="mcExamGo">صحّح الاختبار</button><div class="mcOut" id="mcExamOut"></div>' : '<p style="color:var(--muted);margin:0">مفيش أسئلة للمستوى ده لسه.</p>') + '</div></div>';
      var picks = {};
      box.querySelectorAll('[data-eo]').forEach(function (b) {
        b.onclick = function () {
          var i = Number(b.dataset.eq), o = Number(b.dataset.eo);
          picks[i] = o;
          box.querySelectorAll('[data-eq="' + i + '"]').forEach(function (x) { if (x.tagName === 'BUTTON') x.classList.remove('ok'); });
          b.classList.add('ok');
        };
      });
      var go = box.querySelector('#mcExamGo');
      if (go) go.onclick = function () {
        var right = 0;
        qs.forEach(function (x, i) { if (picks[i] === x.q.a) right++; });
        var pct = Math.round((right / qs.length) * 100);
        try {
          var prev = JSON.parse(localStorage.getItem(key) || '{}');
          localStorage.setItem(key, JSON.stringify({ best: Math.max(pct, prev.best || 0), at: Date.now() }));
        } catch (e) { }
        var out = document.getElementById('mcExamOut');
        var pass = pct >= 80;
        out.innerHTML = '<div style="font-size:15px;font-weight:800;color:' + (pass ? '#4ade80' : '#fbbf24') + '">' + (pass ? 'نجحت ✓ ' : 'لسه محتاج مراجعة — ') + pct + '%</div>' +
          '<div class="mcNote">' + (pass ? 'المستوى اتقفل بنجاح — خدت شارة المستوى والماسات.' : 'راجع دروس المستوى وجرّب تاني. النجاح من 80%.') + '</div>';
        if (pass) gAward('lv:' + track + ':' + level, 10, 'اختبار المستوى ' + level + ' — ' + track);
      };
    });
  }

  /* ---------- إضافة كارت الماسات والمستويات في صفحة الإنجازات ---------- */
  var gemsAsked = false;
  function injectAchievements() {
    if ((location.hash || '').indexOf('#/achievements') !== 0) { gemsAsked = false; return; }
    if (!gemsAsked) { gemsAsked = true; gemsLoad().then(function () { var c = document.getElementById('mcGemsCard'); if (c && c.parentNode) c.parentNode.removeChild(c); injectAchievements(); }); }
    var a = app(); if (!a) return;
    if (document.getElementById('mcGemsCard')) return;
    var first = a.querySelector('.card'); if (!first) return;
    var total = GEMS.total;
    var ent = GEMS.entries.slice(0, 8);
    var levels = {};
    GEMS.entries.forEach(function (e) {
      var m = /^lv:([^:]+):(\d+)$/.exec(e.activity_id || '');
      if (m) levels[m[1] + ':' + m[2]] = true;
    });
    var card = document.createElement('div');
    card.className = 'card'; card.id = 'mcGemsCard';
    card.innerHTML = '<div class="crumb">الماسات 💎</div>' +
      '<div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin-top:8px">' +
      '<div style="font-size:34px;font-weight:900;color:#ffe9a3">' + total + '</div>' +
      '<div style="flex:1;min-width:180px;color:var(--muted);font-size:13px">كل ماسة هنا من نشاط حقيقي: اختبار، تحدي، تطبيق، أو درس مكتمل — ومفيش مكافأة بتتكرر مرتين.</div></div>' +
      (ent.length ? '<div style="margin-top:12px">' + ent.map(function (e) {
        return '<div style="display:flex;gap:8px;align-items:center;padding:6px 0;border-top:1px solid var(--line);font-size:13px">' +
          '<span style="color:#ffe9a3;font-weight:800;white-space:nowrap">+' + (e.gems || e.n) + ' 💎</span>' +
          '<span style="flex:1;min-width:0;color:var(--muted)">' + esc(e.source || e.src || e.activity_id || '') + '</span>' +
          '<span class="crumb" style="white-space:nowrap">' + new Date(e.created_at || e.t || Date.now()).toLocaleDateString('ar-EG') + '</span></div>';
      }).join('') + '</div>' : '<div class="crumb" style="margin-top:10px">لسه مفيش ماسات — افتح أي درس وابدأ.</div>') +
      '<div style="margin-top:12px"><div class="crumb">المستويات</div><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">' +
      LEVEL_NAMES.map(function (n, i) {
        var any = Object.keys(levels).some(function (x) { return x.split(':')[1] === String(i + 1); });
        return '<span class="mcTag ' + (any ? 'lv' : '') + '" style="' + (any ? '' : 'opacity:.55') + '">' + (i + 1) + ' · ' + n + (any ? ' ✓' : '') + '</span>';
      }).join('') + '</div>' +
      '<div class="crumb" style="margin-top:8px">شارة المستوى بتفتح بعد اختبار المستوى (80% على الأقل) من صفحة الدرس.</div></div>';
    first.parentNode.insertBefore(card, first.nextSibling);
  }

  /* ---------- التوجيه ---------- */
  function isMine(id) { return !!(IDX && IDX.tracks && findTrack(id)); }

  function route() {
    var h = hash();
    var mLesson = /^lesson\/([a-z0-9_-]+)/i.exec(h);
    var mExam = /^level-exam\/([a-z0-9_-]+)\/([1-6])/i.exec(h);
    css();
    if (!mLesson && !mExam) {
      document.body.classList.remove('mc-dlg-mode');
      stopSpeech();
      var n = document.getElementById('mcDlg'); if (n) n.innerHTML = '';
      return;
    }
    if (mLesson && !document.getElementById('mcDlgTurns')) {
      var cid0 = mLesson[1].toLowerCase();
      if (inIdx(cachedIdx(), cid0)) {
        document.body.classList.add('mc-dlg-mode');
        var b0 = mount();
        if (!b0.innerHTML) b0.innerHTML = '<div class="mcWrap"><div class="mcCard">بيتجهّز الشرح…</div></div>';
      }
    }
    loadIndex().then(function () {
      loadCur();
      if (mExam) {
        document.body.classList.add('mc-dlg-mode');
        renderExam(mExam[1], Number(mExam[2]));
        return;
      }
      var id = mLesson[1].toLowerCase();
      if (!isMine(id)) {
        /* درس لسه بالنظام القديم — مش بنلمس الصفحة */
        document.body.classList.remove('mc-dlg-mode');
        return;
      }
      var tr = findTrack(id);
      if (st.id === id && st.d && document.getElementById('mcDlgTurns')) { document.body.classList.add('mc-dlg-mode'); return; }
      st.id = id; st.track = tr; st.d = null; st.err = '';
      loadTrack(tr).then(function (d) {
        if (!d || !d.lessons || !d.lessons[id]) {
          document.body.classList.remove('mc-dlg-mode');
          return;
        }
        st.d = d;
        document.body.classList.add('mc-dlg-mode');
        pickVoices();
        loadPos();
        gemsLoad();
        flushPending();
        try { draw(); } catch (e) {
          /* لو حصل أي خطأ في الرسم: منقفلش الدرس على الطالب — نرجّع النسخة القديمة */
          try { document.body.classList.remove('mc-dlg-mode'); } catch (e2) { }
          try { console.error('[mc-learn]', e); } catch (e3) { }
          return;
        }
        postStart();
        setTimeout(function () { if (isMine(id) && document.body.classList.contains('mc-dlg-mode') && !document.getElementById('mcDlgTurns')) draw(); }, 500);
      });
    });
  }

  window.addEventListener('hashchange', function () { setTimeout(route, 60); setTimeout(route, 700); });
  window.addEventListener('load', function () { setTimeout(route, 120); setTimeout(route, 900); });
  try {
    if (window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = function () { if (st.d) pickVoices(); };
    }
  } catch (e) { }
  setInterval(function () { injectAchievements(); }, 1200);
  setTimeout(route, 150);
  /* بعض التنقلات بتحصل من غير حدث hashchange (replaceState) — فنتابع العنوان كل فترة قصيرة */
  setInterval(function () {
    var h = hash();
    var m = /^lesson\/([a-z0-9_-]+)/i.exec(h);
    var me = /^level-exam\//i.test(h);
    if (!m && !me) return;
    if (!IDX) { loadIndex(); return; }
    if (m) {
      var id = m[1].toLowerCase();
      if (isMine(id) && (st.id !== id || !document.getElementById('mcDlgTurns'))) route();
    } else if (!document.querySelector('.mcWrap')) route();
  }, 900);
  window.MCLearn = {
    gemsTotal: gTotal, gemsEntries: gEntries, levels: LEVEL_NAMES,
    open: function (id) { location.hash = '#/lesson/' + id; }
  };
})();
