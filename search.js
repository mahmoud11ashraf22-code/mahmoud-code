/* MAHMOUD CODE — بحث سريع في كل الدروس والمسارات (من غير أي طلب شبكة) */
(function () {
  if (window.__mcSearchReady) return;
  window.__mcSearchReady = 1;

  var MAX = 12;

  function norm(s) {
    s = String(s == null ? '' : s).toLowerCase();
    try {
      s = s.normalize('NFKD').replace(/[\u064B-\u0652\u0670\u0640]/g, '');
    } catch (e) { }
    return s
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function tracks() {
    var a = (window.SRV_CURRICULUM && window.SRV_CURRICULUM.length) ? window.SRV_CURRICULUM : (window.CURRICULUM || []);
    return a || [];
  }

  function index() {
    if (window.__mcSearchIndex) return window.__mcSearchIndex;
    var out = [];
    tracks().forEach(function (t) {
      if (!t || !t.id) return;
      out.push({ kind: 'track', id: t.id, title: t.title || t.id, track: t.title || t.id, ico: t.ico || '📚', n: norm((t.title || '') + ' ' + (t.subtitle || '') + ' ' + (t.desc || '')) });
      (t.lessons || []).forEach(function (l) {
        if (!l || !l.id) return;
        out.push({
          kind: 'lesson', id: l.id, title: l.title || l.id, track: t.title || '', ico: t.ico || '📘',
          minutes: l.minutes || 0,
          n: norm((l.title || '') + ' ' + (t.title || '') + ' ' + (l.goal || ''))
        });
      });
    });
    window.__mcSearchIndex = out;
    return out;
  }

  function search(q) {
    var nq = norm(q);
    if (!nq) return [];
    var words = nq.split(' ').filter(Boolean);
    var hits = [];
    index().forEach(function (it) {
      var score = 0;
      var title = norm(it.title);
      if (title === nq) score += 100;
      else if (title.indexOf(nq) === 0) score += 70;
      else if (title.indexOf(nq) > -1) score += 45;
      if (it.n.indexOf(nq) > -1) score += 20;
      var all = true;
      for (var i = 0; i < words.length; i++) {
        var w = words[i];
        if (it.n.indexOf(w) === -1) { all = false; break; }
        if (title.indexOf(w) > -1) score += 8;
      }
      if (!all) return;
      if (it.kind === 'track') score += 6;
      if (it.kind === 'lesson' && it.minutes && it.minutes <= 8) score += 1;
      hits.push({ it: it, score: score });
    });
    hits.sort(function (a, b) { return b.score - a.score; });
    return hits.slice(0, MAX).map(function (h) { return h.it; });
  }

  var root = null, input = null, list = null, sel = 0, lastFocus = null, results = [];

  function build() {
    if (root) return root;
    root = document.createElement('div');
    root.className = 'mcSearch';
    root.id = 'mcSearch';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-label', 'ابحث في دروس المنصة');
    root.hidden = true;
    root.innerHTML =
      '<div class="mcSearch-backdrop" data-close="1"></div>' +
      '<div class="mcSearch-panel">' +
      '<div class="mcSearch-bar">' +
      '<span class="mcSearch-ico" aria-hidden="true">🔍</span>' +
      '<input id="mcSearchInput" type="search" autocomplete="off" spellcheck="false" placeholder="ابحث عن درس أو مسار… مثال: الحلقات، Flexbox، Python" aria-label="ابحث عن درس أو مسار" aria-controls="mcSearchList">' +
      '<button type="button" class="mcSearch-close" data-close="1" aria-label="إغلاق البحث">✕</button>' +
      '</div>' +
      '<div class="mcSearch-meta" id="mcSearchMeta">180 درس و24 مسار — اكتب حاجة واختار بـ↑↓ وEnter</div>' +
      '<div class="mcSearch-list" id="mcSearchList" role="listbox" aria-label="نتايج البحث"></div>' +
      '</div>';
    document.body.appendChild(root);
    input = root.querySelector('#mcSearchInput');
    list = root.querySelector('#mcSearchList');
    root.addEventListener('click', function (e) {
      if (e.target.closest('[data-close]')) close();
    });
    input.addEventListener('input', function () { render(); });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
      else if (e.key === 'Enter') { e.preventDefault(); open_(results[sel]); }
      else if (e.key === 'Escape') { e.preventDefault(); close(); }
    });
    list.addEventListener('click', function (e) {
      var row = e.target.closest('[data-idx]');
      if (row) open_(results[+row.getAttribute('data-idx')]);
    });
    list.addEventListener('mousemove', function (e) {
      var row = e.target.closest('[data-idx]');
      if (row && +row.getAttribute('data-idx') !== sel) { sel = +row.getAttribute('data-idx'); paint(); }
    });
    return root;
  }

  function render() {
    var q = input.value;
    results = search(q);
    sel = 0;
    var meta = root.querySelector('#mcSearchMeta');
    if (!q.trim()) {
      var t = tracks();
      var lessons = 0;
      t.forEach(function (x) { lessons += (x.lessons || []).length; });
      meta.textContent = lessons + ' درس في ' + t.length + ' مسار — اكتب حاجة واختار بـ↑↓ وEnter';
    } else if (!results.length) {
      meta.textContent = 'مفيش نتيجة لـ«' + q.trim() + '» — جرّب كلمة تانية أو افتح المسارات.';
    } else {
      meta.textContent = results.length + ' نتيجة';
    }
    if (!results.length) {
      list.innerHTML = q.trim()
        ? '<div class="mcSearch-empty">مفيش درس بالاسم ده.<br><a href="#/roadmap" data-close="1">شوف كل المسارات</a></div>'
        : '';
      return;
    }
    list.innerHTML = results.map(function (it, i) {
      var sub = it.kind === 'track'
        ? 'مسار كامل · اضغط تفتح دروسه'
        : (it.track || '') + (it.minutes ? ' · ' + it.minutes + ' دقايق' : '');
      return '<button type="button" class="mcSearch-row" role="option" data-idx="' + i + '" aria-selected="' + (i === sel) + '">' +
        '<span class="mcSearch-row-ico" aria-hidden="true">' + (it.ico || '📘') + '</span>' +
        '<span class="mcSearch-row-txt"><b>' + esc(it.title) + '</b><i>' + esc(sub) + '</i></span>' +
        (it.kind === 'track' ? '<span class="mcSearch-tag">مسار</span>' : '') +
        '</button>';
    }).join('');
  }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; });
  }

  function paint() {
    var rows = list.querySelectorAll('[data-idx]');
    for (var i = 0; i < rows.length; i++) {
      var on = i === sel;
      rows[i].classList.toggle('on', on);
      rows[i].setAttribute('aria-selected', on ? 'true' : 'false');
      if (on && rows[i].scrollIntoView) { try { rows[i].scrollIntoView({ block: 'nearest' }); } catch (e) { } }
    }
  }

  function move(d) {
    if (!results.length) return;
    sel = (sel + d + results.length) % results.length;
    paint();
  }

  function open_(it) {
    if (!it) return;
    close();
    location.hash = it.kind === 'track' ? ('#/track/' + it.id) : ('#/lesson/' + it.id);
  }

  function open() {
    build();
    lastFocus = document.activeElement;
    root.hidden = false;
    document.documentElement.classList.add('mc-search-open');
    input.value = '';
    render();
    setTimeout(function () { try { input.focus(); } catch (e) { } }, 30);
  }

  function close() {
    if (!root || root.hidden) return;
    root.hidden = true;
    document.documentElement.classList.remove('mc-search-open');
    try { if (lastFocus && lastFocus.focus) lastFocus.focus(); } catch (e) { }
  }

  window.mcOpenSearch = open;

  /* زرار البحث في الهيدر */
  function wire() {
    var btn = document.getElementById('searchBtn');
    if (btn && !btn.__wired) { btn.__wired = 1; btn.addEventListener('click', function (e) { e.preventDefault(); open(); }); }
  }

  document.addEventListener('keydown', function (e) {
    var k = e.key;
    var typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '') || (e.target && e.target.isContentEditable);
    if ((e.ctrlKey || e.metaKey) && (k === 'k' || k === 'K')) { e.preventDefault(); open(); return; }
    if (k === 'Escape') { close(); return; }
    if (!typing && (k === '/' || k === '؟')) { e.preventDefault(); open(); }
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire); else wire();
  window.addEventListener('hashchange', function () { close(); wire(); });
  setTimeout(wire, 800);
  setTimeout(wire, 2500);
})();
