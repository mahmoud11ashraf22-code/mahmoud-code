/* MAHMOUD CODE — module 17: learning tools */
(function () {
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  var TABS = [
    { id: 'terminal', ico: '💻', title: 'Terminal' },
    { id: 'regex', ico: '🔍', title: 'Regex' },
    { id: 'color', ico: '🎨', title: 'ألوان' },
    { id: 'markdown', ico: '📝', title: 'Markdown' },
    { id: 'notes', ico: '🗒', title: 'ملاحظات' },
    { id: 'focus', ico: '⏱', title: 'تركيز' },
    { id: 'responsive', ico: '📐', title: 'شاشات' },
    { id: 'api', ico: '🔌', title: 'API' }
  ];
  var tab = 'terminal';
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function ls(k, d) { try { var v = localStorage.getItem('mc.' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function ss(k, v) { try { localStorage.setItem('mc.' + k, JSON.stringify(v)); } catch (e) {} }

  /* ---- terminal ---- */
  var FS = { '/': ['home'], '/home': ['student'] };
  function termRun(cmd) {
    var p = ['/home/student'], out = [];
    var c = String(cmd || '').trim();
    if (!c) return '';
    var parts = c.split(/\s+/), b = parts[0];
    if (b === 'help') return 'الأوامر: pwd · ls · cd · mkdir · touch · cat · echo · whoami · date · clear';
    if (b === 'pwd') return '/home/student';
    if (b === 'whoami') return 'student';
    if (b === 'date') return new Date().toLocaleString('ar-EG');
    if (b === 'ls') return 'notes.txt  practice.js';
    if (b === 'cat') return parts[1] === 'notes.txt' ? 'أول ملاحظة في الترمنال 🐧' : parts[1] === 'practice.js' ? 'console.log("hello");' : 'cat: ' + (parts[1] || '') + ': No such file';
    if (b === 'echo') return parts.slice(1).join(' ');
    if (b === 'mkdir' || b === 'touch') return '';
    if (b === 'git') return parts[1] === 'status' ? 'On branch main — nothing to commit, working tree clean' : 'git: ' + (parts[1] || '') + ' مدعوم جزئيًا (status/branch/log)';
    if (b === 'clear') return '__CLEAR__';
    return b + ': command not found — جرّب help';
  }
  function toolTerminal() {
    var hist = ls('termhist', []);
    return '<div class="card"><div class="crumb">Terminal محاكي — آمن تمامًا، بيشتغل جوه المتصفح</div>' +
      '<div id="tmOut" style="margin-top:10px;background:#05050b;border:1px solid var(--line);border-radius:10px;padding:12px;min-height:180px;max-height:300px;overflow:auto;font-family:var(--mono);font-size:12.5px;direction:ltr;text-align:left">' +
      hist.map(function (h) { return '<div>' + esc(h) + '</div>'; }).join('') + '</div>' +
      '<div style="display:flex;gap:8px;margin-top:10px;direction:ltr"><span dir="ltr" style="font-family:var(--mono);font-size:12.5px;color:var(--muted);white-space:nowrap">student:~$</span>' +
      '<input id="tmIn" dir="ltr" placeholder="help" style="flex:1;background:#0a0a14;border:1px solid var(--line);border-radius:8px;padding:8px;color:#eee;font-family:var(--mono)"></div></div>';
  }

  /* ---- regex ---- */
  function toolRegex() {
    return '<div class="card"><div class="crumb">Regex Playground</div>' +
      '<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><input id="rxPat" value="\\d+" dir="ltr" placeholder="pattern" style="flex:1;min-width:160px;background:#0a0a14;border:1px solid var(--line);border-radius:8px;padding:9px;color:#eee;font-family:var(--mono)">' +
      '<input id="rxFlags" value="g" dir="ltr" placeholder="flags" style="width:80px;background:#0a0a14;border:1px solid var(--line);border-radius:8px;padding:9px;color:#eee;font-family:var(--mono)"></div>' +
      '<textarea id="rxText" rows="4" dir="ltr" style="width:100%;margin-top:10px;background:#0a0a14;border:1px solid var(--line);border-radius:10px;padding:10px;color:#eee;font-family:var(--mono)">order 123 shipped on 2026-12-27, total 450 EGP</textarea>' +
      '<div id="rxOut" style="margin-top:10px;font-size:13px"></div></div>';
  }

  /* ---- color ---- */
  function toolColor() {
    return '<div class="card"><div class="crumb">Color Playground</div>' +
      '<div style="display:flex;gap:12px;margin-top:10px;flex-wrap:wrap;align-items:center">' +
      '<input type="color" id="clr" value="#7c5cff" style="width:64px;height:64px;border:none;background:none">' +
      '<div id="clrOut" style="font-family:var(--mono);font-size:13px"></div></div>' +
      '<div id="clrPal" style="display:flex;gap:6px;margin-top:12px;flex-wrap:wrap"></div></div>';
  }

  /* ---- markdown ---- */
  function mdToHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/^### (.*)$/gm, '<h4>$1</h4>')
      .replace(/^## (.*)$/gm, '<h3>$1</h3>')
      .replace(/^# (.*)$/gm, '<h2>$1</h2>')
      .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/^- (.*)$/gm, '<li>$1</li>')
      .replace(/(<li>[\s\S]*?<\/li>)/g, '<ul>$1</ul>')
      .replace(/\n{2,}/g, '<br><br>')
      .replace(/\n/g, '<br>');
  }
  function toolMarkdown() {
    return '<div class="card"><div class="crumb">Markdown Editor</div>' +
      '<div class="grid g2" style="gap:10px;margin-top:10px"><textarea id="mdIn" rows="12" dir="ltr" style="background:#0a0a14;border:1px solid var(--line);border-radius:10px;padding:10px;color:#eee;font-family:var(--mono)"># عنوان\n\n- نقطة أولى\n- نقطة تانية\n\n**نص عريض** و`كود`</textarea>' +
      '<div id="mdOut" style="background:rgba(255,255,255,.03);border:1px solid var(--line);border-radius:10px;padding:12px;min-height:200px;font-size:14px"></div></div></div>';
  }

  /* ---- notes / journal ---- */
  async function notesApi(p, o) {
    o = o || {};
    var tok = '';
    try { tok = localStorage.getItem('mcode.token') || ''; } catch (e) {}
    var r = await fetch(API + p, {
      method: o.method || 'GET',
      headers: Object.assign({ 'content-type': 'application/json' }, tok ? { authorization: 'Bearer ' + tok } : {}),
      body: o.body ? JSON.stringify(o.body) : undefined
    });
    var j = await r.json().catch(function () { return {}; });
    if (!r.ok || j.ok === false) throw new Error((j.error && (j.error.message || j.error.code)) || ('HTTP ' + r.status));
    return j;
  }
  function toolNotes() {
    var n = [];
    return '<div class="card"><div class="crumb">ملاحظات ومذكرات التعلم (على جهازك)</div>' +
      '<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><input id="jnTitle" placeholder="عنوان الملاحظة" style="flex:1;min-width:140px;background:#0a0a14;border:1px solid var(--line);border-radius:10px;padding:9px;color:#eee">' +
      '<button class="btn btn-primary btn-sm" id="jnAdd">احفظ</button></div>' +
      '<textarea id="jnBody" rows="3" placeholder="اكتب اللي فهمته…" style="width:100%;margin-top:8px;background:#0a0a14;border:1px solid var(--line);border-radius:10px;padding:10px;color:#eee"></textarea>' +
      '<div id="jnList" style="margin-top:12px"><span class="crumb">بجيب ملاحظاتك…</span></div></div>';
  }

  /* ---- focus ---- */
  function toolFocus() {
    return '<div class="card" style="text-align:center"><div class="crumb">وضع التركيز (بومودورو)</div>' +
      '<h2 id="fcTime" style="font-size:44px;margin:14px 0;font-family:var(--mono)">25:00</h2>' +
      '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><button class="btn btn-primary btn-sm" id="fcStart">ابدأ</button>' +
      '<button class="btn btn-ghost btn-sm" id="fcReset">تصفير</button>' +
      '<button class="btn btn-ghost btn-sm" data-min="50">50 دقيقة</button><button class="btn btn-ghost btn-sm" data-min="5">5 دقايق</button></div>' +
      '<div id="fcMsg" style="margin-top:10px;font-size:13px;color:var(--muted)"></div></div>';
  }

  /* ---- responsive ---- */
  function toolResponsive() {
    return '<div class="card"><div class="crumb">Responsive Tester</div>' +
      '<div style="display:flex;gap:6px;margin-top:10px;flex-wrap:wrap"><button class="btn btn-ghost btn-sm" data-w="390">390 موبايل</button><button class="btn btn-ghost btn-sm" data-w="768">768 تابلت</button><button class="btn btn-ghost btn-sm" data-w="1280">1280 لابتوب</button></div>' +
      '<div id="rsBox" style="margin-top:12px;display:flex;justify-content:center"><iframe id="rsFrame" src="index.html#/tracks" style="width:100%;max-width:100%;height:420px;border:1px solid var(--line);border-radius:12px;background:#fff"></iframe></div></div>';
  }

  /* ---- api ---- */
  function toolApi() {
    return '<div class="card"><div class="crumb">API Playground — نقرأ من API المنصة (قراءة فقط)</div>' +
      '<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><select id="apPath" style="flex:1;min-width:180px;background:#0a0a14;border:1px solid var(--line);border-radius:10px;padding:9px;color:#eee">' +
      ['/stats', '/tracks', '/pricing', '/forum/threads?limit=3', '/skills/tree', '/career/paths', '/leaderboard'].map(function (p) { return '<option value="' + p + '">GET ' + p + '</option>'; }).join('') + '</select>' +
      '<button class="btn btn-primary btn-sm" id="apSend">ابعت</button></div>' +
      '<pre id="apOut" dir="ltr" style="margin-top:10px;background:#05050b;border:1px solid var(--line);border-radius:10px;padding:12px;max-height:320px;overflow:auto;font-size:12px;color:#cfe">اختار endpoint وابعت.</pre></div>';
  }

  function render() {
    var app = document.getElementById('app');
    app.innerHTML = '<section class="sec" style="padding-top:28px">' +
      '<div class="sec-head"><div><h2>أدوات التعلم</h2><p>8 أدوات بتشتغل جوه المتصفح — من غير أي إعداد.</p></div><a class="btn btn-ghost btn-sm" href="#/playground">مختبر البرمجة</a></div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px">' + TABS.map(function (t) {
        return '<button class="btn ' + (t.id === tab ? 'btn-primary' : 'btn-ghost') + ' btn-sm" data-tab="' + t.id + '">' + t.ico + ' ' + t.title + '</button>';
      }).join('') + '</div><div id="labBox"></div></section>';
    var box = app.querySelector('#labBox');
    box.innerHTML = tab === 'terminal' ? toolTerminal() : tab === 'regex' ? toolRegex() : tab === 'color' ? toolColor() :
      tab === 'markdown' ? toolMarkdown() : tab === 'notes' ? toolNotes() : tab === 'focus' ? toolFocus() :
      tab === 'responsive' ? toolResponsive() : toolApi();
    app.querySelectorAll('[data-tab]').forEach(function (b) { b.onclick = function () { tab = b.dataset.tab; render(); }; });

    if (tab === 'terminal') {
      var hist = ls('termhist', []);
      var out = box.querySelector('#tmOut');
      var input = box.querySelector('#tmIn');
      input.focus();
      input.onkeydown = function (ev) {
        if (ev.key !== 'Enter') return;
        var cmd = input.value.trim();
        var res = termRun(cmd);
        var h = ls('termhist', []);
        h.push('student:~$ ' + cmd);
        if (res === '__CLEAR__') h = [];
        else if (res) h.push(res);
        if (h.length > 60) h = h.slice(-60);
        ss('termhist', h);
        input.value = '';
        render();
      };
    }
    if (tab === 'regex') {
      var run = function () {
        var pat = box.querySelector('#rxPat').value, flags = box.querySelector('#rxFlags').value, txt = box.querySelector('#rxText').value;
        var o = box.querySelector('#rxOut');
        try {
          var re = new RegExp(pat, flags.indexOf('g') >= 0 ? flags : flags + 'g');
          var m = txt.match(re) || [];
          o.innerHTML = '<b>' + m.length + '</b> نتيجة: ' + (m.length ? m.slice(0, 12).map(function (x) { return '<code style="background:rgba(124,92,255,.18);padding:2px 6px;border-radius:6px;margin:0 3px">' + esc(x) + '</code>'; }).join('') : '<span style="color:var(--muted)">مفيش</span>');
        } catch (e) { o.innerHTML = '<span style="color:#f87171">' + esc(e.message) + '</span>'; }
      };
      ['#rxPat', '#rxFlags', '#rxText'].forEach(function (s) { box.querySelector(s).oninput = run; });
      run();
    }
    if (tab === 'color') {
      var clr = box.querySelector('#clr');
      var show = function () {
        var v = clr.value;
        var r = parseInt(v.slice(1, 3), 16), g = parseInt(v.slice(3, 5), 16), b = parseInt(v.slice(5, 7), 16);
        var lum = Math.round((0.2126 * r + 0.7152 * g + 0.0722 * b));
        box.querySelector('#clrOut').innerHTML = 'HEX <b>' + v + '</b><br>RGB <b>' + r + ',' + g + ',' + b + '</b><br>Luminance <b>' + lum + '</b> · ' + (lum > 140 ? 'فاتح (نص غامق)' : 'غامق (نص فاتح)');
        var pal = box.querySelector('#clrPal');
        pal.innerHTML = '';
        for (var i = 9; i >= 1; i--) {
          var f = i / 10;
          var rr = Math.round(255 + (r - 255) * f), gg = Math.round(255 + (g - 255) * f), bb = Math.round(255 + (b - 255) * f);
          var d = document.createElement('div');
          d.style.cssText = 'flex:1;height:38px;border-radius:8px;background:rgb(' + rr + ',' + gg + ',' + bb + ');border:1px solid var(--line)';
          pal.appendChild(d);
        }
      };
      clr.oninput = show; show();
    }
    if (tab === 'markdown') {
      var src = box.querySelector('#mdIn'), dst = box.querySelector('#mdOut');
      var upd = function () { dst.innerHTML = mdToHtml(src.value); };
      src.oninput = upd; upd();
    }
    if (tab === 'notes') {
      var host = box.querySelector('#jnList');
      var paint = async function () {
        try {
          var j = await notesApi('/me/notes');
          var list = j.notes || [];
          host.innerHTML = list.length ? list.map(function (x) {
            return '<div style="padding:9px 0;border-top:1px solid var(--line)"><b style="font-size:13.5px">' + esc(x.title || 'ملاحظة') + '</b>' +
              '<div class="crumb">' + esc(String(x.updated_at || x.created_at || '').slice(0, 16).replace('T', ' ')) + (x.lesson_id ? ' · ' + esc(x.lesson_id) : '') + '</div>' +
              '<p style="margin:4px 0 0;font-size:13px;color:var(--muted);white-space:pre-wrap">' + esc(x.text) + '</p>' +
              '<button class="btn btn-ghost btn-sm" data-jdel="' + esc(x.id) + '" style="margin-top:6px">حذف</button></div>';
          }).join('') : '<p style="color:var(--muted);margin:0">مفيش ملاحظات لسه.</p>';
          host.querySelectorAll('[data-jdel]').forEach(function (b) {
            b.onclick = async function () { try { await notesApi('/me/notes/' + encodeURIComponent(b.dataset.jdel), { method: 'DELETE' }); paint(); } catch (e) {} };
          });
        } catch (e) { host.innerHTML = '<p style="color:#f87171;margin:0">' + esc(e.message) + '</p>'; }
      };
      paint();
      box.querySelector('#jnAdd').onclick = async function () {
        var t = box.querySelector('#jnTitle').value.trim(), b = box.querySelector('#jnBody').value.trim();
        if (!t && !b) return;
        try { await notesApi('/me/notes', { method: 'POST', body: { text: b || t, title: t || undefined } }); box.querySelector('#jnTitle').value = ''; box.querySelector('#jnBody').value = ''; paint(); }
        catch (e) { alert(e.message); }
      };
    }
    if (tab === 'focus') {
      var left = 25 * 60, timer = null;
      var disp = box.querySelector('#fcTime'), msg = box.querySelector('#fcMsg');
      var paint = function () { disp.textContent = String(Math.floor(left / 60)).padStart(2, '0') + ':' + String(left % 60).padStart(2, '0'); };
      paint();
      box.querySelector('#fcStart').onclick = function () {
        if (timer) { clearInterval(timer); timer = null; msg.textContent = 'اتوقف — كمّل لما تكون جاهز.'; return; }
        msg.textContent = 'مركّز… سيب الشاشة دي مفتوحة.';
        timer = setInterval(function () {
          left--;
          paint();
          if (left <= 0) {
            clearInterval(timer); timer = null;
            msg.innerHTML = 'خلصت! سجّل الجلسة من <a href="#/focus">صفحة التركيز</a> عشان تتحسب.';
          }
        }, 1000);
      };
      box.querySelector('#fcReset').onclick = function () { if (timer) { clearInterval(timer); timer = null; } left = 25 * 60; paint(); msg.textContent = ''; };
      box.querySelectorAll('[data-min]').forEach(function (b) {
        b.onclick = function () { if (timer) { clearInterval(timer); timer = null; } left = Number(b.dataset.min) * 60; paint(); msg.textContent = ''; };
      });
    }
    if (tab === 'responsive') {
      box.querySelectorAll('[data-w]').forEach(function (b) {
        b.onclick = function () {
          var f = box.querySelector('#rsFrame');
          f.style.width = b.dataset.w + 'px';
          f.style.maxWidth = '100%';
        };
      });
    }
    if (tab === 'api') {
      box.querySelector('#apSend').onclick = async function () {
        var p = box.querySelector('#apPath').value;
        var o = box.querySelector('#apOut');
        o.textContent = 'ببعت…';
        try {
          var r = await fetch(API + p);
          var j = await r.json();
          o.textContent = 'HTTP ' + r.status + '\n\n' + JSON.stringify(j, null, 2).slice(0, 4000);
        } catch (e) { o.textContent = 'خطأ: ' + e.message; }
      };
    }
  }

  function handle() {
    var p = (location.hash || '#/').slice(2).split('?')[0].split('/')[0];
    if (p === 'tools') render();
  }
  window.addEventListener('hashchange', function () { [0, 120, 350, 700, 1200, 2000, 3000, 4200].forEach(function (t) { setTimeout(handle, t); }); });
  setTimeout(function () {
    var nav = document.getElementById('mainnav');
    if (nav && !nav.querySelector('[data-nav="tools"]')) {
      var a = document.createElement('a');
      a.href = '#/tools'; a.dataset.nav = 'tools'; a.textContent = 'أدوات';
      nav.insertBefore(a, nav.querySelector('[data-nav="pricing"]'));
    }
    [0, 300, 700, 1400, 2200, 3200, 4400].forEach(function (t) { setTimeout(handle, t); });
  }, 560);
  if (window.mcRoute) window.mcRoute('tools', handle);
})();
