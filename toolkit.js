/* MAHMOUD CODE — أدوات المذاكرة: ملاحظات على الدرس، دروس محفوظة، شريط تقدم، رابط فيديو.
   ملف إضافي مستقل: مايلمسش الباندلات ولا upgrade.js.
   بيتحط في index.html بعد upgrade.js، والستايل toolkit.css قبله.
   لو عايز تشيله: شيل السكربت والستايل بس، مفيش أي حاجة تانية بتتأثر. */
(function () {
  'use strict';
  if (window.__mcTools) return;
  window.__mcTools = true;

  var TOOLS_KEY = 'mcode.learningTools.v2';
  var FONT_KEY = 'mcode.readingFont.v1';
  var VIDEOS_KEY = 'mcode.lessonVideos'; /* نفس المفتاح اللي upgrade.js بيقرأ منه الفيديو */
  var data = load();
  var saveTimer = 0;
  var renderTimer = 0;

  function load() {
    try {
      var x = JSON.parse(localStorage.getItem(TOOLS_KEY) || '{}');
      return {
        notes: (x.notes && typeof x.notes === 'object') ? x.notes : {},
        bookmarks: Array.isArray(x.bookmarks) ? x.bookmarks : []
      };
    } catch (e) { return { notes: {}, bookmarks: [] }; }
  }
  function persist() {
    try { localStorage.setItem(TOOLS_KEY, JSON.stringify(data)); return true; }
    catch (e) { return false; }
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function lessonId() {
    var m = (location.hash || '').match(/lesson\/([a-z0-9-]+)/i);
    return m ? m[1].toLowerCase() : null;
  }
  function findLesson(id) {
    var tracks = Array.isArray(window.CURRICULUM) ? window.CURRICULUM : [];
    for (var t = 0; t < tracks.length; t++) {
      var ls = tracks[t].lessons || [];
      for (var i = 0; i < ls.length; i++) if (ls[i].id === id) return { track: tracks[t], lesson: ls[i] };
    }
    return null;
  }
  /* صفحة الدرس بتخفي كل الأبناء المباشرين لـ#app ما عدا حاوية المشاهد،
     فالبلوك لازم يتحط جوه #mcScenes زي ما upgrade.js بيعمل. */
  function host() { return document.getElementById('mcScenes') || document.getElementById('app'); }
  function videoMap() { try { return JSON.parse(localStorage.getItem(VIDEOS_KEY) || '{}'); } catch (e) { return {}; } }
  function videoFor(id) {
    var m = videoMap();
    return m[id] || (window.LESSON_VIDEOS && window.LESSON_VIDEOS[id]) || '';
  }
  function ytId(url) {
    var m = String(url || '').match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/i);
    return m ? m[1] : null;
  }
  function isSaved(id) { return data.bookmarks.indexOf(id) !== -1; }

  /* ---------- شريط التقدم + زر للأعلى + زر «دروسي» ---------- */
  var bar = document.createElement('div');
  bar.id = 'mcProgress'; bar.setAttribute('aria-hidden', 'true');
  var topBtn = document.createElement('button');
  topBtn.id = 'mcTopBtn'; topBtn.type = 'button'; topBtn.textContent = '↑';
  topBtn.setAttribute('aria-label', 'العودة لأعلى');
  topBtn.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  var savedBtn = document.createElement('button');
  savedBtn.id = 'mcSavedBtn'; savedBtn.type = 'button';
  savedBtn.innerHTML = '★ <span>دروسي</span>';
  savedBtn.setAttribute('aria-label', 'فتح الدروس المحفوظة');

  function attachGlobals() {
    if (!document.body) return;
    if (!bar.isConnected) document.body.appendChild(bar);
    if (!topBtn.isConnected) document.body.appendChild(topBtn);
    if (!savedBtn.isConnected) document.body.appendChild(savedBtn);
  }
  function onScroll() {
    var root = document.documentElement;
    var max = root.scrollHeight - root.clientHeight;
    bar.style.transform = 'scaleX(' + (max > 0 ? root.scrollTop / max : 0) + ')';
    topBtn.classList.toggle('mc-visible', root.scrollTop > 420);
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- درج الدروس المحفوظة ---------- */
  var drawer = document.createElement('div');
  drawer.id = 'mcDrawer'; drawer.className = 'mc-drawer'; drawer.hidden = true;
  drawer.innerHTML = '<div class="mc-drawer-backdrop" data-mc-close></div>' +
    '<section class="mc-drawer-panel" role="dialog" aria-modal="true" aria-labelledby="mcDrawerTitle" tabindex="-1">' +
    '<header><div><span class="mc-eyebrow">مساحة تعلّمك</span><h2 id="mcDrawerTitle">دروسي المحفوظة</h2></div>' +
    '<button type="button" class="mc-icon-btn" data-mc-close aria-label="إغلاق">×</button></header>' +
    '<div id="mcSavedList"></div>' +
    '<footer><button type="button" class="btn btn-ghost btn-sm" data-mc-export>تصدير ملاحظاتي</button>' +
    '<button type="button" class="btn btn-ghost btn-sm" data-mc-close>إغلاق</button></footer></section>';

  function renderSaved() {
    var list = drawer.querySelector('#mcSavedList');
    if (list) {
      var items = data.bookmarks.map(function (id) {
        var f = findLesson(id);
        var title = f ? f.lesson.title : id;
        var track = f ? f.track.title : '';
        return '<div class="mc-saved-item"><a href="#/lesson/' + esc(id) + '" data-mc-open>' +
          '<strong>' + esc(title) + '</strong>' + (track ? '<small>' + esc(track) + '</small>' : '') + '</a>' +
          '<button type="button" class="mc-icon-btn" data-mc-remove="' + esc(id) + '" aria-label="حذف من المحفوظات">×</button></div>';
      }).join('');
      list.innerHTML = items || '<div class="mc-empty-saved"><b>لسه مفيش دروس محفوظة</b><p>اضغط «احفظ الدرس» جوه أي درس وهتلاقيه هنا.</p></div>';
    }
    var label = savedBtn.querySelector('span');
    if (label) label.textContent = 'دروسي' + (data.bookmarks.length ? ' · ' + data.bookmarks.length : '');
  }
  function openDrawer() {
    attachGlobals();
    if (!drawer.isConnected) document.body.appendChild(drawer);
    renderSaved();
    drawer.hidden = false;
    document.body.classList.add('mc-drawer-open');
    var panel = drawer.querySelector('.mc-drawer-panel');
    if (panel) panel.focus();
  }
  function closeDrawer() {
    drawer.hidden = true;
    document.body.classList.remove('mc-drawer-open');
    savedBtn.focus();
  }
  savedBtn.addEventListener('click', openDrawer);
  drawer.addEventListener('click', function (ev) {
    if (ev.target.closest('[data-mc-close]')) { closeDrawer(); return; }
    var rm = ev.target.closest('[data-mc-remove]');
    if (rm) {
      data.bookmarks = data.bookmarks.filter(function (x) { return x !== rm.getAttribute('data-mc-remove'); });
      persist(); renderSaved(); enhance(); return;
    }
    if (ev.target.closest('[data-mc-export]')) exportNotes();
    if (ev.target.closest('[data-mc-open]')) closeDrawer();
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && !drawer.hidden) closeDrawer();
  });
  function exportNotes() {
    var blob = new Blob([JSON.stringify({
      exportedAt: new Date().toISOString(),
      notes: data.notes,
      bookmarks: data.bookmarks,
      videos: videoMap()
    }, null, 2)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = 'mahmoud-code-my-notes.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  /* ---------- بلوك الأدوات جوه صفحة الدرس ---------- */
  function markup(id, found) {
    var saved = isSaved(id);
    var hasVideo = !!ytId(videoFor(id));
    var note = data.notes[id] || '';
    return '<div class="mc-tools-head"><div><span class="mc-eyebrow">أدوات المذاكرة</span><h2>ذاكر بطريقتك</h2></div>' +
      '<button type="button" class="btn ' + (saved ? 'btn-primary' : 'btn-ghost') + ' btn-sm" data-mc-act="bookmark" aria-pressed="' + saved + '">' +
      (saved ? '★ محفوظ' : '☆ احفظ الدرس') + '</button></div>' +
      '<div class="mc-notes"><label for="mcNote"><span><b>ملاحظاتي على الدرس</b><small>بتتحفظ على الجهاز ده لوحده.</small></span>' +
      '<span id="mcNoteStatus" aria-live="polite">' + (note ? 'محفوظة' : '') + '</span></label>' +
      '<textarea id="mcNote" rows="4" maxlength="5000" placeholder="اكتب ملخصك، سؤال محتاج تراجعه، أو مثال خاص بيك…">' + esc(note) + '</textarea>' +
      '<div class="mc-note-footer"><small><span id="mcNoteCount">' + note.length + '</span>/5000</small>' +
      '<button type="button" class="btn btn-ghost btn-sm" data-mc-act="clearNote">مسح الملاحظة</button></div></div>' +
      '<div class="mc-video-entry"><label for="mcVideo">رابط فيديو الشرح على YouTube</label>' +
      '<div class="mc-video-row"><input id="mcVideo" type="url" dir="ltr" inputmode="url" placeholder="https://youtube.com/watch?v=..." value="' + esc(videoFor(id)) + '">' +
      '<button type="button" class="btn btn-primary btn-sm" data-mc-act="saveVideo">حفظ الرابط</button></div>' +
      '<small id="mcVideoHint">' + (hasVideo ? 'الفيديو بيظهر فوق الدرس على الجهاز ده.' : 'الرابط بيتحفظ على جهازك بس، مش بيوصل لبقية الطلاب.') + '</small></div>' +
      '<div class="mc-toolbar" role="toolbar" aria-label="أدوات القراءة">' +
      '<button type="button" class="btn btn-ghost btn-sm" data-mc-act="fontDown" aria-label="تصغير الخط">A−</button>' +
      '<button type="button" class="btn btn-ghost btn-sm" data-mc-act="fontUp" aria-label="تكبير الخط">A+</button>' +
      '<button type="button" class="btn btn-ghost btn-sm" data-mc-act="print">طباعة الدرس</button></div>';
  }

  function enhance() {
    var id = lessonId();
    var h = host();
    if (!h) return;
    var box = document.getElementById('mcToolsBox');
    if (!id) { if (box) box.remove(); return; }
    if (box && box.dataset.lessonId === id) {
      /* لو الريندر حطّه في #app قبل ما #mcScenes يتولد، ننقله للمكان الصح */
      if (box.parentElement !== host()) place(box, host());
      return;
    }
    if (box) box.remove();
    var found = findLesson(id);
    var sec = document.createElement('section');
    sec.id = 'mcToolsBox';
    sec.className = 'card mc-tools';
    sec.dataset.lessonId = id;
    sec.innerHTML = markup(id, found);
    place(sec, h);
    wire(sec, id);
  }

  function place(sec, h) {
    var anchor = document.getElementById('mcUpgradeBox') || h.querySelector('.sec-head') ||
      h.querySelector('.lesson-head') || h.firstElementChild;
    if (anchor && anchor.parentNode === h) anchor.insertAdjacentElement('afterend', sec);
    else h.insertBefore(sec, h.firstChild);
  }

  function wire(sec, id) {
    var ta = sec.querySelector('#mcNote');
    if (ta) {
      ta.addEventListener('input', function () {
        var count = sec.querySelector('#mcNoteCount');
        if (count) count.textContent = String(ta.value.length);
        var status = sec.querySelector('#mcNoteStatus');
        if (status) status.textContent = 'بيتحفظ…';
        clearTimeout(saveTimer);
        saveTimer = setTimeout(function () {
          var v = ta.value.replace(/\s+$/, '');
          if (v) data.notes[id] = v; else delete data.notes[id];
          var ok = persist();
          if (status) status.textContent = ok ? 'اتحفظت ✓' : 'تعذّر الحفظ';
        }, 500);
      });
    }
    sec.addEventListener('click', function (ev) {
      var btn = ev.target.closest('[data-mc-act]');
      if (!btn) return;
      var act = btn.getAttribute('data-mc-act');
      if (act === 'bookmark') {
        if (isSaved(id)) data.bookmarks = data.bookmarks.filter(function (x) { return x !== id; });
        else data.bookmarks.push(id);
        persist();
        var now = isSaved(id);
        btn.classList.toggle('btn-primary', now);
        btn.classList.toggle('btn-ghost', !now);
        btn.setAttribute('aria-pressed', String(now));
        btn.textContent = now ? '★ محفوظ' : '☆ احفظ الدرس';
        renderSaved();
      }
      if (act === 'clearNote' && ta) {
        ta.value = '';
        ta.dispatchEvent(new Event('input', { bubbles: true }));
        ta.focus();
      }
      if (act === 'saveVideo') {
        var input = sec.querySelector('#mcVideo');
        var url = input ? input.value.trim() : '';
        var hint = sec.querySelector('#mcVideoHint');
        if (!ytId(url)) {
          if (input) { input.setCustomValidity('اكتب رابط YouTube صح، زي youtu.be/…'); input.reportValidity(); }
          return;
        }
        if (input) input.setCustomValidity('');
        var map = videoMap();
        map[id] = url;
        try { localStorage.setItem(VIDEOS_KEY, JSON.stringify(map)); } catch (e) {}
        if (hint) hint.textContent = 'الفيديو بيظهر فوق الدرس على الجهاز ده.';
        refreshVideoBox();
      }
      if (act === 'fontUp' || act === 'fontDown') {
        var size = parseFloat(localStorage.getItem(FONT_KEY) || '16') || 16;
        size = Math.max(14, Math.min(21, size + (act === 'fontUp' ? 1 : -1)));
        try { localStorage.setItem(FONT_KEY, String(size)); } catch (e) {}
        document.documentElement.style.setProperty('--mc-reading-size', size + 'px');
      }
      if (act === 'print') window.print();
    });
  }

  /* upgrade.js بيرسم بلوك الفيديو مرة واحدة بس؛ نمسحه ونطلب منه يعيد الرسم */
  function refreshVideoBox() {
    var v = document.getElementById('mcUpgradeBox');
    if (v) v.remove();
    try { window.dispatchEvent(new HashChangeEvent('hashchange')); }
    catch (e) { window.dispatchEvent(new Event('hashchange')); }
    setTimeout(enhance, 120);
  }

  /* ترتيب: بلوك الأدوات يفضل تحت بلوك الفيديو لو الفيديو اترسم بعده */
  function reorder() {
    var v = document.getElementById('mcUpgradeBox');
    var t = document.getElementById('mcToolsBox');
    if (!v || !t || v.parentNode !== t.parentNode) return;
    if (v.nextElementSibling !== t) v.insertAdjacentElement('afterend', t);
  }

  function schedule() {
    clearTimeout(renderTimer);
    renderTimer = setTimeout(function () { enhance(); reorder(); }, 80);
  }

  try {
    var f = parseFloat(localStorage.getItem(FONT_KEY));
    if (f >= 14 && f <= 21) document.documentElement.style.setProperty('--mc-reading-size', f + 'px');
  } catch (e) {}

  window.addEventListener('hashchange', schedule);
  function boot() {
    attachGlobals();
    /* الراوتر بيستبدل عنصر #app نفسه، فالأوبزرفر على body (مش بيتستبدل) عشان البلوك يرجع لو الريندر مسحه */
    if (document.body && window.MutationObserver) new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    renderSaved();
    schedule();
    onScroll();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
