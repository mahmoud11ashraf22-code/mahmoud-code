/* MAHMOUD CODE — lesson page: read from the API, fall back to the bundled curriculum */
(function () {
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';

  /* ---------- reading comfort ---------- */
  (function css() {
    var st = document.createElement('style');
    st.textContent = [
      '.lesson-title{font-size:clamp(22px,3.2vw,32px);line-height:1.35;margin:6px 0 10px}',
      '#lessonProse{max-width:720px;line-height:1.85;font-size:15.5px}',
      '#lessonProse p{margin:0 0 14px}',
      '#lessonProse h3{margin:26px 0 10px;font-size:17px;color:#c9b8ff;line-height:1.5}',
      '#lessonProse h3:first-child{margin-top:0}',
      '#lessonProse pre{background:#08080f;border:1px solid var(--line);border-radius:12px;padding:14px 16px;overflow:auto;margin:14px 0;direction:ltr;text-align:left;font-size:13px;line-height:1.7}',
      '#lessonProse code{background:rgba(255,255,255,.07);padding:2px 6px;border-radius:6px;font-size:.92em}',
      '#lessonProse pre code{background:none;padding:0}',
      '#lessonProse ul,#lessonProse ol{margin:0 0 14px;padding-inline-start:22px}',
      '#lessonProse li{margin:0 0 6px}',
      '#lessonProse details{background:rgba(124,92,255,.08);border:1px solid rgba(124,92,255,.32);border-radius:12px;padding:10px 14px;margin:14px 0}',
      '#lessonProse summary{cursor:pointer;font-weight:700;color:#c9b8ff;list-style:none}',
      '#lessonProse summary::-webkit-details-marker{display:none}',
      '#lessonProse summary::before{content:"▸ ";color:#a78bfa}',
      '#lessonProse details[open] summary::before{content:"▾ "}',
      '#lessonProse details[open] summary{margin-bottom:8px}',
      '#lessonProse ul li,#lessonProse ol li{margin:0 0 6px}',
      '#lessonProse .lead{background:rgba(124,92,255,.10);border:1px solid rgba(124,92,255,.35);border-radius:12px;padding:14px 16px;margin:0 0 18px;font-size:15px}'
    ].join('');
    document.head.appendChild(st);
  })();

  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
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


  /* split a plain-text lesson body into readable blocks */
  /* Latin words / code inside Arabic prose flip under RTL — isolate each run (LRI…PDI) */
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

  function toBlocks(text) {
    var lines = String(text || '').split(/\r?\n/);
    var out = [], buf = [], code = null;
    function flushP() { if (buf.length) { out.push('<p>' + esc(isolate(buf.join(' '))) + '</p>'); buf = []; } }
    for (var i = 0; i < lines.length; i++) {
      var ln = lines[i];
      if (/^\s*```/.test(ln)) {
        flushP();
        if (code === null) { code = []; } else { out.push('<pre><code>' + codeHtml(code.join('\n')) + '</code></pre>'); code = null; }
        continue;
      }
      if (code !== null) { code.push(ln); continue; }
      if (!ln.trim()) { flushP(); continue; }
      if (/^\s*(▸|#{1,3}\s|—\s)/.test(ln)) { flushP(); out.push('<h3>' + esc(ln.replace(/^\s*(▸|#{1,3})\s*/, '')) + '</h3>'); continue; }
      buf.push(ln.trim());
    }
    if (code !== null && code.length) out.push('<pre><code>' + codeHtml(code.join('\n')) + '</code></pre>');
    flushP();
    return out.join('');
  }

  function looksHtml(t) {
    return /<\/?(h[1-6]|p|ul|ol|li|pre|code|details|summary|strong|em|b|i|blockquote|table|tr|td|th|br|hr|a)\b/i.test(String(t || ''));
  }
  function sanitize(html) {
    return String(html || '')
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<style[\s\S]*?<\/style>/gi, '')
      .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
      .replace(/javascript:/gi, '');
  }

  function enhanceProse() {
    var prose = document.getElementById('lessonProse');
    if (!prose || prose.dataset.mcEnhanced) return;
    var raw = prose.innerText || '';
    if (raw.length < 40) return;
    if (prose.querySelector('h3, pre')) { prose.dataset.mcEnhanced = '1'; return; }
    prose.dataset.mcEnhanced = '1';
    prose.innerHTML = toBlocks(raw);
  }

  /* deleted lessons (404 unknown_lesson) are remembered for the session so no page keeps asking */
  (function guardDeletedLessons() {
    var BAD_KEY = 'mc.badLessons';
    function badMap() { try { return JSON.parse(sessionStorage.getItem(BAD_KEY) || '{}') || {}; } catch (e) { return {}; } }
    function markBad(id) { try { var m = badMap(); if (!m[id]) { m[id] = 1; sessionStorage.setItem(BAD_KEY, JSON.stringify(m)); } } catch (e) { } }
    function idOf(url) {
      var m = /\/v1\/lessons\/([^\/?]+)/.exec(url || '');
      if (!m) return '';
      try { return decodeURIComponent(m[1]); } catch (e) { return m[1]; }
    }
    function gone() {
      var body = JSON.stringify({ ok: false, error: { code: 'unknown_lesson', message: 'this lesson does not exist' } });
      return new Response(body, { status: 404, headers: { 'content-type': 'application/json' } });
    }
    var orig = window.fetch;
    window.fetch = function (input, init) {
      var url = typeof input === 'string' ? input : (input && input.url) || '';
      var id = idOf(url);
      if (id && badMap()[id]) return Promise.resolve(gone());
      return orig.apply(this, arguments).then(function (res) {
        try { if (id && res && res.status === 404) markBad(id); } catch (e) { }
        return res;
      });
    };
  })();

  function currentId() {
    var h = location.hash || '';
    if (h.indexOf('#/lesson/') !== 0) return '';
    return decodeURIComponent(h.slice(9).split('?')[0]);
  }

  async function sync() {
    var id = currentId();
    if (!id) return;
    var titleEl = document.querySelector('h1.lesson-title');
    var prose = document.getElementById('lessonProse');
    if (!titleEl || !prose) return;
    try {
      var r = await fetch(API + '/lessons/' + encodeURIComponent(id), { headers: token() ? { authorization: 'Bearer ' + token() } : {} });
      if (!r.ok) return;                       // 403 = locked lesson: keep the local copy
      var j = await r.json();
      var L = j.lesson || j;
      if (!L || !L.title) return;
      if (L.title && L.title !== titleEl.textContent.trim()) titleEl.textContent = L.title;
      if (L.content && L.content.trim().length > 40) {
        var fmt = j.content_format || L.content_format || '';
        var html = looksHtml(L.content) ? sanitize(L.content) : toBlocks(L.content);
        if (prose.innerHTML.trim() !== html.trim()) { prose.innerHTML = html; prose.dataset.mcEnhanced = '1'; }
      }
    } catch (e) { /* offline or blocked: the bundled lesson stays */ }
  }

  function run() {
    var tries = 0;
    (function tick() {
      var prose = document.getElementById('lessonProse');
      if (!prose && tries < 12) { tries++; return setTimeout(tick, 300); }
      enhanceProse();
      sync();
    })();
  }

  window.addEventListener('hashchange', function () { setTimeout(run, 900); setTimeout(run, 2600); });
  setTimeout(run, 1200);
})();
