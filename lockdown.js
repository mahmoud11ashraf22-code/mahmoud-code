/* MAHMOUD CODE — paid-content lockdown: no local lesson content for tracks the student does not own */
(function () {
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  var owned = null;          /* {all:bool, ids:{track:true}} */
  var stripped = false;

  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function isLockedPaywall() { try { return document.body.classList.contains('mc-locked-lesson'); } catch (e) { return false; } }

  /* remove every field that could show paid content */
  function scrubLesson(l) {
    if (!l) return;
    delete l.blocks; delete l.solution; delete l.checks; delete l.checks_js; delete l.code;
    delete l.starter; delete l.answer; delete l.explain; delete l.explanation; delete l.tests;
    delete l.content; delete l.body; delete l.html;
  }

  function applyAccess(acc) {
    if (!acc) return;
    var all = !!acc.all;
    var ids = {};
    (acc.tracks || []).forEach(function (t) { ids[String(t)] = true; });
    owned = { all: all, ids: ids };
    var tracks = window.CURRICULUM || [];
    tracks.forEach(function (t) {
      var mine = all || ids[String(t.id)];
      (t.lessons || []).forEach(function (l, k) {
        var preview = k === 0;                 /* the first lesson of every track is the free preview */
        if (!mine && !preview) scrubLesson(l);
      });
    });
    stripped = true;
    try { window.__mcContentLocked = !all; } catch (e) {}
  }

  async function loadAccess() {
    if (!token()) { applyAccess({ all: false, tracks: [] }); return; }   /* guests: previews only */
    try {
      var r = await fetch(API + '/me/access', { headers: { authorization: 'Bearer ' + token() } });
      if (r.ok) { applyAccess(await r.json()); return; }
    } catch (e) {}
    try {
      var r2 = await fetch(API + '/tracks', { headers: { authorization: 'Bearer ' + token() } });
      if (r2.ok) {
        var j = await r2.json();
        var list = (j.tracks || []).filter(function (t) { return t.owned; }).map(function (t) { return t.id; });
        applyAccess({ all: list.length === (j.tracks || []).length && list.length > 0, tracks: list });
        return;
      }
    } catch (e) {}
    applyAccess({ all: false, tracks: [] });
  }

  /* any 402 from the lesson/scenes endpoints: wipe local content, never fall back */
  var origFetch = window.fetch;
  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : (input && input.url) || '';
    return origFetch.apply(this, arguments).then(function (res) {
      try {
        if (res && res.status === 402 && /\/lessons\//.test(url)) {
          var prose = document.getElementById('lessonProse');
          if (prose) prose.innerHTML = '';
          var app = document.getElementById('app');
          if (app) {
            var keep = document.getElementById('mcLockScreen');
            Array.prototype.slice.call(app.children).forEach(function (ch) { if (ch !== keep) ch.remove(); });
          }
          try { document.body.classList.add('mc-locked-lesson'); } catch (e) {}
        }
      } catch (e) {}
      return res;
    });
  };

  /* if the lesson page paints while the paywall is up, clear the prose again */
  setInterval(function () {
    if (!isLockedPaywall()) return;
    var prose = document.getElementById('lessonProse');
    if (prose && prose.innerHTML) prose.innerHTML = '';
  }, 500);

  loadAccess();
  window.addEventListener('hashchange', function () { if (!stripped) loadAccess(); });
  window.__mcLockdown = { reload: loadAccess, owned: function () { return owned; } };
})();
