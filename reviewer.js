/* MAHMOUD CODE — module 06: automatic code reviewer + quality score (frontend only) */
(function () {
  var RULES = [
    { id: 'var', cat: 'readability', w: 8, test: function (c) { return /\bvar\s+[A-Za-z_$]/.test(c); }, why: 'استخدم let أو const بدل var — نطاق أوضح وأخطاء أقل.' },
    { id: 'loose', cat: 'correctness', w: 10, test: function (c) { return /[^=!<>]==[^=]|[^!]!=[^=]/.test(c); }, why: 'المقارنة بـ == بتحوّل الأنواع تلقائيًا. استخدم === أو !==.' },
    { id: 'console', cat: 'cleanliness', w: 5, test: function (c) { return /console\.(log|debug)\s*\(/.test(c); }, why: 'سيب console.log للتجربة بس — شيلها قبل التسليم.' },
    { id: 'eval', cat: 'safety', w: 25, test: function (c) { return /\beval\s*\(|new Function\s*\(/.test(c); }, why: 'eval/new Function بينفّذوا أي نص — خطر أمني حقيقي. ممنوع في الإنتاج.' },
    { id: 'innerhtml', cat: 'safety', w: 20, test: function (c) { return /innerHTML\s*=\s*[^'"]/.test(c) || /innerHTML\s*=\s*`/.test(c); }, why: 'لو النص جاي من المستخدم، innerHTML بيفتح XSS. استخدم textContent أو نظّف المدخل.' },
    { id: 'docwrite', cat: 'safety', w: 15, test: function (c) { return /document\.write\s*\(/.test(c); }, why: 'document.write بيمسح الصفحة لو اتنفّذ بعد التحميل. استخدم DOM API.' },
    { id: 'longfn', cat: 'readability', w: 8, test: function (c) { return /function[^{]*\{[\s\S]{600,}?\n\}/.test(c); }, why: 'الدالة طويلة — قسّمها لدوال أصغر، كل واحدة مسؤولية واحدة.' },
    { id: 'awaitnocatch', cat: 'correctness', w: 10, test: function (c) { return /\bawait\b/.test(c) && !/try\s*\{/.test(c); }, why: 'في await من غير try/catch — أي فشل في الطلب هيوقف الكود بدون رسالة.' },
    { id: 'magicnum', cat: 'readability', w: 4, test: function (c) { return /[^0-9A-Za-z_.](1[0-9]{2,}|[2-9][0-9])\b/.test(c); }, why: 'أرقام غامضة وسط الكود — سمّها في const عشان المعنى يبان.' },
    { id: 'htmlalt', cat: 'a11y', w: 8, test: function (c) { return /<img(?![^>]*\balt=)[^>]*>/i.test(c); }, why: 'صورة من غير alt — قارئ الشاشة مش هيعرفها، ومحركات البحث كذلك.' },
    { id: 'inline', cat: 'cleanliness', w: 5, test: function (c) { return /<[a-z][^>]*\sstyle=/i.test(c); }, why: 'ستايل inline بيفصل الشكل عن الملف — حطّه في CSS.' },
    { id: 'cssimportant', cat: 'cleanliness', w: 6, test: function (c) { return /!important/.test(c); }, why: '!important بيكسر ترتيب الأولويات — استخدمه كحل أخير بس.' },
    { id: 'emptylink', cat: 'correctness', w: 6, test: function (c) { return /href\s*=\s*["']#["']/.test(c); }, why: 'href="#" بينط لفوق الصفحة. استخدم button أو لينك حقيقي.' },
    { id: 'todo', cat: 'cleanliness', w: 4, test: function (c) { return /TODO|FIXME/.test(c); }, why: 'فيه TODO سايب في الكود — اخلصه أو حوّله لمهمة مسجلة.' }
  ];
  var CATS = { safety: 'الأمان', correctness: 'الصحة', readability: 'الوضوح', cleanliness: 'النظافة', a11y: 'الوصولية' };
  var SAMPLE = 'var total = 0;\nfor (var i = 0; i < 3; i++) {\n  total = total + i;\n}\nconsole.log("total = " + total);\nif (total == 3) {\n  document.getElementById("out").innerHTML = "<b>3</b>";\n}';
  var key = 'mc.reviewer.code';

  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  function review(code) {
    var hits = RULES.filter(function (r) { return r.test(code); });
    var penalty = hits.reduce(function (a, r) { return a + r.w; }, 0);
    var score = Math.max(0, Math.min(100, 100 - penalty));
    var byCat = {};
    hits.forEach(function (h) { byCat[h.cat] = (byCat[h.cat] || 0) + h.w; });
    var lines = String(code).split('\n');
    var notes = hits.map(function (h) {
      var ln = 0;
      for (var i = 0; i < lines.length; i++) {
        try { if (h.test(lines[i])) { ln = i + 1; break; } } catch (e) {}
      }
      return { rule: h.id, cat: h.cat, catName: CATS[h.cat] || h.cat, why: h.why, line: ln, w: h.w };
    });
    return { score: score, notes: notes, byCat: byCat, len: lines.length };
  }

  function grade(score) {
    if (score >= 90) return { t: 'نضيف', c: '#4ade80' };
    if (score >= 75) return { t: 'كويس', c: '#22e1ff' };
    if (score >= 55) return { t: 'محتاج شغل', c: '#fbbf24' };
    return { t: 'فيه مشاكل جدية', c: '#f87171' };
  }

  function render() {
    var app = document.getElementById('app');
    if (!app) return;
    var saved = '';
    try { saved = localStorage.getItem(key) || ''; } catch (e) {}
    app.innerHTML = '<section class="sec" style="padding-top:28px">' +
      '<div class="sec-head"><div><h2>المراجع الآلي 🔍</h2><p>حطّ كودك، وهو يفحصه بقواعد حقيقية ويطلع لك درجة جودة وملاحظات بالأسطر.</p></div>' +
      '<button class="btn btn-primary btn-sm" id="rvRun">راجع الكود</button></div>' +
      '<div class="grid g2" style="align-items:start">' +
        '<div class="card"><div class="crumb">كودك</div>' +
          '<textarea id="rvCode" dir="ltr" spellcheck="false" style="width:100%;height:260px;margin-top:8px;background:#0a0a14;border:1px solid var(--line);border-radius:12px;padding:12px;color:#d8d3f5;font-family:var(--mono);font-size:13px;line-height:1.8"></textarea>' +
          '<div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap"><button class="btn btn-ghost btn-sm" id="rvSample">مثال</button><button class="btn btn-ghost btn-sm" id="rvClear">مسح</button><span class="crumb" id="rvSaved" style="margin-inline-start:auto"></span></div></div>' +
        '<div class="card"><div class="crumb">النتيجة</div><div id="rvOut"><p style="color:var(--muted);font-size:13px;margin:10px 0 0">لسه مفيش فحص — دوس «راجع الكود».</p></div></div>' +
      '</div></section>';

    var ta = document.getElementById('rvCode');
    ta.value = saved;
    var tmr = null;
    ta.addEventListener('input', function () {
      clearTimeout(tmr);
      tmr = setTimeout(function () {
        try { localStorage.setItem(key, ta.value); } catch (e) {}
        var s = document.getElementById('rvSaved');
        if (s) s.textContent = 'اتحفظ';
      }, 500);
    });
    document.getElementById('rvSample').onclick = function () { ta.value = SAMPLE; ta.dispatchEvent(new Event('input', { bubbles: true })); paint(); };
    document.getElementById('rvClear').onclick = function () { ta.value = ''; ta.dispatchEvent(new Event('input', { bubbles: true })); paint(); };
    document.getElementById('rvRun').onclick = paint;

    function paint() {
      var code = ta.value;
      var out = document.getElementById('rvOut');
      if (!code.trim()) { out.innerHTML = '<p style="color:var(--muted);font-size:13px;margin:10px 0 0">اكتب كود الأول.</p>'; return; }
      var r = review(code);
      var g = grade(r.score);
      var cats = Object.keys(r.byCat).map(function (k) {
        return '<span class="pill" style="margin:2px 0 2px 6px;border-color:' + (r.byCat[k] >= 15 ? '#f87171' : '#fbbf24') + '">' + CATS[k] + ' −' + r.byCat[k] + '</span>';
      }).join('');
      out.innerHTML = '<div style="display:flex;align-items:baseline;gap:10px;margin-top:8px"><b style="font-size:34px;color:' + g.c + '">' + r.score + '</b><span class="crumb">/100 · ' + g.t + ' · ' + r.len + ' سطر</span></div>' +
        '<div style="margin:8px 0 4px">' + (cats || '<span class="pill" style="border-color:#4ade80">مفيش مخالفات</span>') + '</div>' +
        (r.notes.length
          ? '<div style="margin-top:10px">' + r.notes.map(function (n) {
              return '<div style="padding:9px 0;border-top:1px solid var(--line)"><div style="font-size:13px"><b style="color:#c9b8ff">' + n.catName + '</b>' + (n.line ? ' · سطر ' + n.line : '') + '</div><div style="font-size:12.5px;color:var(--muted);margin-top:3px">' + esc(n.why) + '</div></div>';
            }).join('') + '</div>'
          : '<p style="color:#4ade80;font-size:13px;margin:10px 0 0">مفيش ملاحظات على الكود ده.</p>');
      try {
        var prev = JSON.parse(localStorage.getItem('mc.reviewer.last') || '{}');
        localStorage.setItem('mc.reviewer.last', JSON.stringify({ score: r.score, at: Date.now(), notes: r.notes.length }));
        if (prev && prev.score != null && prev.score !== r.score) out.innerHTML += '<div class="crumb" style="margin-top:10px">آخر مرة: ' + prev.score + ' → دلوقتي ' + r.score + '</div>';
      } catch (e) {}
    }
    if (ta.value.trim()) paint();
  }

  window.MCReview = { review: review, grade: grade };
  if (window.mcRoute) window.mcRoute('codereview', render);
  window.addEventListener('hashchange', function () { setTimeout(function () { if ((location.hash || '').indexOf('#/codereview') === 0) render(); }, 120); });
  setTimeout(function () {
    var nav = document.getElementById('mainnav');
    if (nav && !nav.querySelector('[data-nav="codereview"]')) {
      var a = document.createElement('a');
      a.href = '#/codereview'; a.dataset.nav = 'codereview'; a.textContent = 'المراجع الآلي';
      var anchor = nav.querySelector('[data-nav="review"]') || nav.querySelector('[data-nav="pricing"]');
      if (anchor) nav.insertBefore(a, anchor.nextSibling); else nav.appendChild(a);
    }
  }, 700);
})();
