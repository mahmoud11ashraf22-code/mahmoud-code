/* MAHMOUD CODE — first-run preview: welcome → free lesson → 5-question quiz */
(function () {
  var KEY = 'mc.onboard';
  var PKEY = 'mc.onboardAt';
  function app() { return document.getElementById('app'); }
  function tok() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function name() { try { return (JSON.parse(localStorage.getItem('mcode.user') || '{}').name) || ''; } catch (e) { return ''; } }
  function state() { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } }
  function setState(v) { try { localStorage.setItem(KEY, v); localStorage.setItem(PKEY, String(Date.now())); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  var QS = [
    { q: 'إيه اللي بيحدد للمتصفح إن ده عنوان كبير في الصفحة؟', o: ['<h1>', '<p>', '<img>', '<a>'], a: 0 },
    { q: 'الوسم اللي بيقفل صح هو:', o: ['</h1>', '<h1/>', '<\\h1>', '<!--h1-->'], a: 0 },
    { q: 'عايز تحط رابط يودّي على صفحة تانية. تستخدم:', o: ['<a href="…">', '<link>', '<url>', '<nav>'], a: 0 },
    { q: 'الصورة في HTML بتتكتب بالوسم:', o: ['<img src="…">', '<image>', '<pic>', '<src>'], a: 0 },
    { q: 'الوسم <p> بيعني:', o: ['فقرة نص', 'صورة', 'زر', 'جدول'], a: 0 }
  ];

  function welcome() {
    app().innerHTML = '<section class="sec" style="padding-top:30px"><div style="max-width:520px;margin:0 auto">' +
      '<div class="card" style="text-align:center;padding:30px 22px">' +
      '<div style="font-size:34px">🎉</div>' +
      '<h2 style="margin:10px 0 6px">أهلاً ' + esc(name() || 'بيك') + '</h2>' +
      '<p style="color:var(--muted);font-size:14px;margin:0 0 20px">حسابك جاهز. يلا نبدأ بدرس صغير — ٥ دقايق وهتلاقي نفسك كتبت أول صفحة.</p>' +
      '<button class="btn btn-primary" id="obStart" style="width:100%;justify-content:center">ابدأ</button>' +
      '<p style="margin:12px 0 0"><a href="#/roadmap" id="obSkip" style="color:var(--muted);font-size:12.5px">تخطي</a></p>' +
      '</div></div></section>';
    document.getElementById('obStart').onclick = function () {
      setState('lesson');
      try { sessionStorage.setItem('mc.preview', '1'); } catch (e) {}
      location.hash = '#/lesson/html-01';
    };
    document.getElementById('obSkip').onclick = function (e) { e.preventDefault(); finish(); };
  }

  function finish() {
    setState('done');
    try { sessionStorage.removeItem('mc.preview'); } catch (e) {}
    location.hash = '#/roadmap';
  }

  function quiz() {
    var answers = {};
    function paint(done) {
      var score = 0;
      QS.forEach(function (q, i) { if (answers[i] === q.a) score++; });
      app().innerHTML = '<section class="sec" style="padding-top:20px"><div style="max-width:640px;margin:0 auto">' +
        '<div class="card" style="padding:22px">' +
        '<div class="crumb">اختبار المعاينة · ٥ أسئلة</div>' +
        '<h2 style="margin:6px 0 14px;font-size:20px">' + (done ? 'نتيجتك: ' + score + ' من ٥' : 'جاوب الأسئلة دي عن درس «أول صفحة HTML»') + '</h2>' +
        QS.map(function (q, i) {
          var picked = answers[i];
          var answered = picked != null;
          return '<div style="padding:12px 0;border-top:1px solid var(--line)">' +
            '<div style="font-size:14px;margin-bottom:8px">' + (i + 1) + '. ' + esc(q.q) + '</div>' +
            '<div style="display:flex;gap:6px;flex-wrap:wrap">' + q.o.map(function (o, k) {
              var col = answered ? (k === q.a ? '#4ade80' : (k === picked ? '#f87171' : 'var(--muted)')) : 'var(--muted)';
              return '<button class="btn btn-ghost btn-sm" data-q="' + i + '" data-k="' + k + '" style="color:' + col + ';direction:ltr">' + esc(o) + '</button>';
            }).join('') + '</div>' +
            (answered ? '<div class="crumb" style="margin-top:6px;color:' + (picked === q.a ? '#4ade80' : '#f87171') + '">' + (picked === q.a ? 'صح ✓' : 'مش صح — الصح: ' + esc(q.o[q.a])) + '</div>' : '') +
            '</div>';
        }).join('') +
        (done
          ? '<div style="display:flex;gap:8px;margin-top:16px;flex-wrap:wrap"><button class="btn btn-primary btn-sm" id="obGo">كمّل من هنا</button>' +
            '<button class="btn btn-ghost btn-sm" id="obAgain">جرّب تاني</button></div>'
          : '<p class="crumb" style="margin-top:14px">جاوب كل الأسئلة عشان تظهر النتيجة.</p>') +
        '</div></div></section>';
      app().querySelectorAll('[data-q]').forEach(function (b) {
        b.onclick = function () {
          var i = Number(b.dataset.q);
          if (answers[i] != null) return;
          answers[i] = Number(b.dataset.k);
          var all = Object.keys(answers).length === QS.length;
          paint(all);
        };
      });
      var go = document.getElementById('obGo');
      if (go) go.onclick = finish;
      var ag = document.getElementById('obAgain');
      if (ag) ag.onclick = function () { answers = {}; paint(false); };
    }
    paint(false);
  }

  /* banner on the preview lesson + a way into the quiz once the lesson is done */
  function previewBanner() {
    var h = location.hash || '';
    var isPreview = false;
    try { isPreview = sessionStorage.getItem('mc.preview') === '1'; } catch (e) {}
    if (!isPreview || h.indexOf('#/lesson/') !== 0) return;
    var a = app();
    if (!a || document.getElementById('obBanner')) return;
    var bar = document.createElement('div');
    bar.id = 'obBanner';
    bar.style.cssText = 'max-width:720px;margin:0 0 14px;padding:10px 14px;border-radius:12px;background:rgba(34,225,255,.10);border:1px solid rgba(34,225,255,.35);font-size:13px;display:flex;gap:10px;align-items:center;flex-wrap:wrap';
    bar.innerHTML = '<span style="flex:1">دي معاينة — الدرس ده مجاني. خلّصه وبعدها اختبار قصير.</span>' +
      '<button class="btn btn-primary btn-sm" id="obQuiz">خد اختبار المعاينة</button>';
    a.insertBefore(bar, a.firstChild);
    document.getElementById('obQuiz').onclick = function () { location.hash = '#/preview-quiz'; };
  }

  function paintWelcome() {
    if (!tok()) return;
    if (state() === 'done') { location.hash = '#/roadmap'; return; }
    if (document.getElementById('obStart')) return;
    welcome();
  }
  function paintQuiz() {
    if (!tok()) return;
    if (document.querySelector('[data-q]')) return;
    quiz();
  }
  function route() {
    var h = location.hash || '#/';
    if (h.indexOf('#/welcome') === 0) {
      paintWelcome();
      [500, 1400, 2600, 4000].forEach(function (t) { setTimeout(paintWelcome, t); });
      return;
    }
    if (h.indexOf('#/preview-quiz') === 0) {
      paintQuiz();
      [500, 1400, 2600, 4000].forEach(function (t) { setTimeout(paintQuiz, t); });
      return;
    }
    [600, 1500, 2600, 4000].forEach(function (t) { setTimeout(previewBanner, t); });
  }

  window.__mcOnboardPaint = paintQuiz;   /* الراوتر بيناديها لما حد يفتح #/preview-quiz */
  window.addEventListener('hashchange', function () { setTimeout(route, 300); });
  setTimeout(route, 900);
})();
