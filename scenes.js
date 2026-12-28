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
    /* keep the player on top of the app router's repaints */
    var n = 0;
    var t = setInterval(function () {
      if (lessonId() !== id || n++ > 20) { clearInterval(t); return; }
      if (!document.getElementById('mcScenes')) draw();
    }, 400);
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
