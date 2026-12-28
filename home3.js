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
  setInterval(function () { swapIcons(); swapTextNodes(); }, 1100);

  /* emoji chips render as empty boxes on devices without an emoji font: swap in inline SVG */
  var ICONS = {
    '\u26A1': '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M13 2 4 14h6l-1 8 9-12h-6l1-8z"/></svg>',
    '\uD83D\uDD25': '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M12 2c1 4-3 5-3 9a3 3 0 0 0 6 0c0-1-.3-1.8-.7-2.6C16.6 10 18 12.4 18 15a6 6 0 1 1-12 0c0-5 4-7 6-13z"/></svg>',
    '\uD83D\uDC64': '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm0 2c-4 0-7 2-7 5v1h14v-1c0-3-3-5-7-5z"/></svg>',
    '\uD83D\uDD14': '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M12 2a6 6 0 0 0-6 6v3l-2 4h16l-2-4V8a6 6 0 0 0-6-6zm0 20a3 3 0 0 0 3-3H9a3 3 0 0 0 3 3z"/></svg>'
  };
  function fixChipIcons() { swapIcons(); }
  setInterval(fixChipIcons, 1200);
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
    var n = 0;
    var t = setInterval(function () {
      if (!isHome() || n++ > 12) { clearInterval(t); return; }
      if (!document.getElementById('mcHome2')) draw();
    }, 400);
  }

  window.addEventListener('hashchange', function () { setTimeout(render, 250); setTimeout(render, 1100); });
  setTimeout(render, 800);
})();
