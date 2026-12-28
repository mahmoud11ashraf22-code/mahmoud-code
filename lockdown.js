/* MAHMOUD CODE — paid-content lockdown: no local lesson content for tracks the student does not own */
(function () {
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  var owned = null;          /* {all:bool, ids:{track:true}} */
  var stripped = false;
  var trackInfo = {};        /* trackId -> {owned, preview, price} — from /tracks, so a locked lesson is never requested */
  var accessOk = false;      /* true only when the access map really loaded: never fake a paywall on a network failure */

  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function isLockedPaywall() { try { return document.body.classList.contains('mc-locked-lesson'); } catch (e) { return false; } }

  /* remove every field that could show paid content */
  function scrubLesson(l) {
    if (!l) return;
    delete l.blocks; delete l.solution; delete l.checks; delete l.checks_js; delete l.code;
    delete l.starter; delete l.answer; delete l.explain; delete l.explanation; delete l.tests;
    delete l.content; delete l.body; delete l.html;
  }

  function lessonTrackId(id) {
    var t = window.CURRICULUM || [];
    for (var i = 0; i < t.length; i++) {
      var ls = t[i].lessons || [];
      for (var k = 0; k < ls.length; k++) { if (ls[k] && ls[k].id === id) return t[i].id; }
    }
    var sc = window.SRV_CURRICULUM || [];
    for (var j = 0; j < sc.length; j++) {
      var l2 = sc[j].lessons || [];
      for (var m = 0; m < l2.length; m++) { if (l2[m] && l2[m].id === id) return sc[j].id; }
    }
    return '';
  }

  function jsonRes(status, body) {
    try { return new Response(JSON.stringify(body), { status: status, headers: { 'content-type': 'application/json' } }); }
    catch (e) { return null; }
  }

  function paywallFor(trackId) {
    var info = trackInfo[trackId] || {};
    return jsonRes(402, { ok: false, error: { code: 'payment_required', message: 'المحتوى ده جوه مسار مدفوع — فعّل المسار الأول وبعدها هيتفتح', message_en: 'this lesson is part of a paid track', track_id: trackId, preview_lesson_id: info.preview || '', price_egp: Number(info.price || 0) } });
  }

  function loadCurriculumOnce() {
    if ((window.SRV_CURRICULUM || []).length) return Promise.resolve();
    return (window.__mcOrigFetch || window.fetch)(API + '/curriculum').then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (j && j.tracks && j.tracks.length) { try { window.SRV_CURRICULUM = j.tracks; } catch (e) { } }
    }).catch(function () { });
  }

  function loadTrackInfo() {
    if (!token()) return Promise.resolve();
    return (window.__mcOrigFetch || window.fetch)(API + '/tracks', { headers: { authorization: 'Bearer ' + token() } }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j) return;
      (j.tracks || []).forEach(function (t) {
        trackInfo[String(t.id)] = { owned: !!t.owned, preview: t.preview_lesson_id || '', price: t.price_egp || 0 };
      });
      try { window.__mcTrackInfo = trackInfo; } catch (e) {}
    }).catch(function () { });
  }

  var accessP = null;
  function accessReady() {
    if (!accessP) accessP = Promise.all([loadCurriculumOnce(), loadTrackInfo()]).then(loadAccess, loadAccess);
    return accessP;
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
      if (r.ok) { applyAccess(await r.json()); accessOk = true; return; }
    } catch (e) {}
    try {
      var r2 = await fetch(API + '/tracks', { headers: { authorization: 'Bearer ' + token() } });
      if (r2.ok) {
        var j = await r2.json();
        var list = (j.tracks || []).filter(function (t) { return t.owned; }).map(function (t) { return t.id; });
        applyAccess({ all: list.length === (j.tracks || []).length && list.length > 0, tracks: list });
        accessOk = true;
        return;
      }
    } catch (e) {}
    applyAccess({ all: false, tracks: [] });
  }

  /* إعادة جلب الصلاحيات: بعد موافقة الأدمن على الدفع، الصفحة المفتوحة لازم تلاحظ من غير ريفريش */
  var lastAccessAt = 0;
  window.__mcRefreshAccess = function () {
    accessP = null; accessOk = false;
    return loadAccess().catch(function () { });
  };
  window.addEventListener('hashchange', function () {
    var head = (location.hash || '').slice(2).split('/')[0];
    if (['lesson', 'track', 'dashboard', 'exams', 'courses', 'wallet'].indexOf(head) < 0) return;
    if (Date.now() - lastAccessAt < 4000) return;      /* مش هنضرب السيرفر مع كل تنقّل */
    lastAccessAt = Date.now();
    accessP = null;
    loadAccess().catch(function () { });
  });

  /* any 402 from the lesson/scenes endpoints: wipe local content, never fall back */
  var origFetch = window.fetch;
  try { window.__mcOrigFetch = origFetch; } catch (e) { }
  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : (input && input.url) || '';
    /* never ask the server for a lesson we already know is locked, and never call /lessons with no id */
    var lm = url.match(/\/v1\/lessons(?:\/([^\/?]*))?(?:\/|\?|$)/);
    if (lm) {
      var lid = '';
      try { lid = decodeURIComponent(lm[1] || ''); } catch (e) { lid = lm[1] || ''; }
      if (!lid) return Promise.resolve(jsonRes(404, { ok: false, error: { code: 'unknown_lesson', message: 'الدرس مش موجود' } }));
      /* wait for the access map once, then decide locally: a locked or unknown lesson is never requested */
      return accessReady().then(function () {
        var known = (window.CURRICULUM || []).length > 0 || (window.SRV_CURRICULUM || []).length > 0;
        var tid = lessonTrackId(lid);
        if (known && !tid) return jsonRes(404, { ok: false, error: { code: 'unknown_lesson', message: 'الدرس ده مش موجود في المنهج الحالي' } });
        if (accessOk && owned && !owned.all && tid) {
          var info = trackInfo[tid] || {};
          if (!owned.ids[tid] && lid !== info.preview) return paywallFor(tid);
        }
        return origFetch.apply(window, [input, init]);
      });
    }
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

  accessReady();
  window.addEventListener('hashchange', function () { if (!stripped) loadAccess(); });
  window.__mcLockdown = { reload: loadAccess, owned: function () { return owned; } };
})();
