/* MAHMOUD CODE — Upgrade layer: lesson video slot, prev/next navigation, copy-code buttons.
   Additive only: never alters existing bundles; safe to remove by deleting its tags. */
(function () {
  'use strict';
  if (window.__mcUpgrade) return;
  window.__mcUpgrade = true;

  /* فيديو الدرس: window.LESSON_VIDEOS = { 'html-01': 'https://www.youtube.com/watch?v=XXXX' } */
  window.LESSON_VIDEOS = window.LESSON_VIDEOS || {};

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function lessonId() {
    var m = (location.hash || '').match(/lesson\/([a-z0-9-]+)/i);
    return m ? m[1].toLowerCase() : null;
  }
  function findLesson(id) {
    var cur = window.CURRICULUM || [];
    for (var t = 0; t < cur.length; t++) {
      var ls = cur[t].lessons || [];
      for (var i = 0; i < ls.length; i++) if (ls[i].id === id) return { track: cur[t], lesson: ls[i], index: i };
    }
    return null;
  }
  function videoFor(id) {
    var map = window.LESSON_VIDEOS || {};
    if (map[id]) return map[id];
    try {
      var saved = JSON.parse(localStorage.getItem('mcode.lessonVideos') || '{}');
      if (saved[id]) return saved[id];
    } catch (e) {}
    return null;
  }
  function ytId(url) {
    if (!url) return null;
    var m = String(url).match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
    return m ? m[1] : null;
  }

  function enhance() {
    var id = lessonId();
    var app = document.getElementById('app');
    if (!id || !app || app.querySelector('#mcUpgradeBox')) return;
    var found = findLesson(id);
    var box = document.createElement('section');
    box.id = 'mcUpgradeBox'; box.className = 'card mc-upgrade';

    var html = '';
    var yid = ytId(videoFor(id));
    if (yid) {
      html += '<div class="mc-video-wrap"><iframe title="فيديو شرح الدرس" loading="lazy" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" src="https://www.youtube-nocookie.com/embed/' + esc(yid) + '?rel=0"></iframe></div>';
    } else {
      html += '<div class="mc-video-empty">🎬 الفيديو قريبًا</div>';
    }

    box.innerHTML = html;

    /* the lesson page hides every direct child of #app except the scenes container,
       so the box has to live inside #mcScenes (right under the lesson title) */
    var host = document.getElementById('mcScenes') || app;
    var anchor = host.querySelector('.sec-head') || host.querySelector('.lesson-head') || host.firstElementChild;
    if (anchor && anchor.parentNode === host) anchor.insertAdjacentElement('afterend', box);
    else host.insertBefore(box, host.firstChild);

  }

  function attachNav() {
    var id = lessonId();
    var app = document.getElementById('app');
    if (!id || !app) return;
    var host = document.getElementById('mcScenes') || app;
    if (host.querySelector('.mc-lesson-nav')) return;
    var found = findLesson(id);
    if (!found) return;
    var ls = found.track.lessons || [];
    var prev = ls[found.index - 1], next = ls[found.index + 1];
    if (!prev && !next) return;
    var nav = document.createElement('nav');
    nav.className = 'mc-lesson-nav'; nav.setAttribute('aria-label', 'التنقل بين الدروس');
    nav.innerHTML =
      (prev ? '<a class="btn btn-ghost btn-sm" href="#/lesson/' + esc(prev.id) + '">‹ الدرس السابق: ' + esc(prev.title) + '</a>' : '<span></span>') +
      (next ? '<a class="btn btn-primary btn-sm" href="#/lesson/' + esc(next.id) + '">الدرس التالي: ' + esc(next.title) + ' ›</a>' : '<span></span>');
    host.appendChild(nav);
  }

  function attachCopy() {
    var app = document.getElementById('app');
    if (!app) return;
    app.querySelectorAll('pre').forEach(function (pre) {
      /* سطور محرر CodeMirror مش بلوكات كود — منحطش فيها زرار نسخ */
      if (pre.closest('.CodeMirror') || pre.classList.contains('CodeMirror-line') || pre.closest('.cm-editor')) return;
      if (pre.querySelector('.mc-copy')) return;
      var btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'btn btn-ghost btn-sm mc-copy'; btn.textContent = 'نسخ الكود';
      btn.setAttribute('aria-label', 'نسخ الكود');
      btn.addEventListener('click', function () {
        var txt = pre.innerText || pre.textContent || '';
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).then(function () {
            btn.textContent = 'اتنسخ ✓';
            setTimeout(function () { btn.textContent = 'نسخ الكود'; }, 1500);
          });
        }
      });
      pre.style.position = 'relative';
      pre.appendChild(btn);
    });
  }

  /* re-run when the SPA renders a lesson */
  var deb = null;
  function schedule() { clearTimeout(deb); deb = setTimeout(function () { enhance(); attachNav(); attachCopy(); }, 60); }
  window.addEventListener('hashchange', schedule);
  document.addEventListener('DOMContentLoaded', function () {
    var app = document.getElementById('app');
    if (app && window.MutationObserver) new MutationObserver(schedule).observe(app, { childList: true, subtree: true });
    schedule();
  });
})();
