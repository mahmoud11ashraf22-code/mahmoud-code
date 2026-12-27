/* MAHMOUD CODE — module 20: admin exam editor (create / edit exams, questions, answers, explanations) */
(function () {
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  var cur = null;          /* { id, exam, msg, busy } */
  var mountedAt = 0;

  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function app() { return document.getElementById('app'); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function isAdmin() { return (window.mcRole && window.mcRole()) === 'admin'; }
  function hash() { return (location.hash || '').slice(2).split('?')[0]; }

  async function api(path, opts) {
    opts = opts || {};
    var r = await fetch(API + path, {
      method: opts.method || 'GET',
      headers: Object.assign({ 'content-type': 'application/json' }, token() ? { authorization: 'Bearer ' + token() } : {}),
      body: opts.body ? JSON.stringify(opts.body) : undefined
    });
    var j = {};
    try { j = await r.json(); } catch (e) { j = {}; }
    if (!r.ok || j.ok === false) {
      var m = (j && j.error && j.error.message) || (j && j.error && j.error.code) || ('HTTP ' + r.status);
      var err = new Error(m);
      err.status = r.status;
      err.code = j && j.error && j.error.code;
      throw err;
    }
    return j;
  }

  function blankQuestion() {
    return { text: '', options: ['', ''], correct_index: 0, explain: '' };
  }
  function blankExam() {
    return { slug: '', title: '', track_id: '', minutes: 20, questions: [blankQuestion()] };
  }
  function slugify(t) {
    return String(t || '').toLowerCase().trim().replace(/[^a-z0-9\u0600-\u06FF]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
  }

  /* ---------------- list patching ---------------- */
  function paintList() {
    if (!isAdmin()) return;
    if (cur) return;                                  /* editor open */
    var h = hash();
    if (h !== 'admin-content') return;
    var box = document.getElementById('acBox');
    if (!box) return;
    var exBtn = document.querySelector('[data-tab="exams"]');
    if (!exBtn || !exBtn.className.match('btn-primary')) return;   /* exams tab not active */
    if (!document.getElementById('mcExamBar')) {
      var bar = document.createElement('div');
      bar.id = 'mcExamBar';
      bar.style.cssText = 'display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:10px 12px;border-bottom:1px solid var(--line)';
      bar.innerHTML = '<button class="btn btn-primary btn-sm" id="mcExamNew">اختبار جديد</button>' +
        '<span class="crumb">اضغط «تعديل» على أي اختبار لتغيير أسئلته والإجابة الصح</span>';
      var card = box.querySelector('.card') || box;
      card.insertBefore(bar, card.firstChild);
      bar.querySelector('#mcExamNew').onclick = function () { openEditor(null); };
    }
    box.querySelectorAll('[data-ex]').forEach(function (b) {
      var row = b.parentNode;
      if (!row || row.querySelector('[data-mc-edit]')) return;
      var eb = document.createElement('button');
      eb.className = 'btn btn-primary btn-sm';
      eb.setAttribute('data-mc-edit', '1');
      eb.textContent = 'تعديل';
      eb.onclick = function () { openEditor(b.dataset.ex); };
      row.insertBefore(eb, b);
    });
  }

  /* ---------------- editor ---------------- */
  function openEditor(id) {
    cur = { id: id || null, exam: blankExam(), msg: '', busy: false, tracks: [] };
    drawEditor('بجيب الاختبار…');
    loadEditor(id);
  }

  async function loadEditor(id) {
    var tracks = [];
    try {
      var t = await api('/skills/tree');
      tracks = (t.tracks || []).map(function (x) { return { id: x.id, title: x.title || x.id }; });
    } catch (e) { tracks = []; }
    if (!cur) return;
    cur.tracks = tracks;
    if (!id) { drawEditor(); return; }
    try {
      var j = await api('/admin/exams/' + encodeURIComponent(id));
      var x = j.exam || {};
      cur.exam = {
        slug: x.slug || '',
        title: x.title || '',
        track_id: x.track_id || '',
        minutes: x.minutes || 20,
        questions: (x.questions || []).map(function (q) {
          return {
            text: q.text || '',
            options: (q.options || []).slice(),
            correct_index: typeof q.correct_index === 'number' ? q.correct_index : 0,
            explain: q.explain || ''
          };
        })
      };
      if (!cur.exam.questions.length) cur.exam.questions = [blankQuestion()];
      drawEditor();
    } catch (e) {
      drawEditor('مش قادر أجيب الاختبار: ' + (e.message || ''));
    }
  }

  function collect() {
    var root = document.getElementById('mcExForm');
    if (!root || !cur) return;
    cur.exam.title = (root.querySelector('#mcTitle') || {}).value || '';
    cur.exam.slug = (root.querySelector('#mcSlug') || {}).value || '';
    cur.exam.track_id = (root.querySelector('#mcTrack') || {}).value || '';
    cur.exam.minutes = Number((root.querySelector('#mcMin') || {}).value || 0);
    root.querySelectorAll('[data-q]').forEach(function (card, i) {
      var q = cur.exam.questions[i];
      if (!q) return;
      q.text = (card.querySelector('[data-qtext]') || {}).value || '';
      q.explain = (card.querySelector('[data-qexp]') || {}).value || '';
      var opts = [];
      card.querySelectorAll('[data-opt]').forEach(function (inp, k) {
        opts.push(inp.value);
        if (inp.checked) q.correct_index = k;
      });
      card.querySelectorAll('[data-optval]').forEach(function (inp, k) { opts[k] = inp.value; });
      q.options = opts;
    });
  }

  function drawEditor(err) {
    if (!cur) return;
    var e = cur.exam;
    var tracks = cur.tracks || [];
    var dl = tracks.length ? '<datalist id="mcTracks">' + tracks.map(function (t) { return '<option value="' + esc(t.id) + '">' + esc(t.title) + '</option>'; }).join('') + '</datalist>' : '';
    var html = '<section class="sec" style="padding-top:10px"><div class="sec-head"><div><h2>' + (cur.id ? 'تعديل اختبار' : 'اختبار جديد') + '</h2>' +
      '<p>' + (cur.id ? 'الأسئلة والإجابة الصح والشرح — والحفظ بيحدّث الاختبار للطلاب فورًا.' : 'اكتب الاختبار وأسئلته، وحدّد الإجابة الصح لكل سؤال.') + '</p></div>' +
      '<div style="display:flex;gap:8px"><button class="btn btn-ghost btn-sm" id="mcBack">رجوع</button>' +
      '<button class="btn btn-primary btn-sm" id="mcSave">حفظ</button></div></div>' +
      (err ? '<div class="card" style="color:#f87171;margin-bottom:12px">' + esc(err) + '</div>' : '') +
      '<div id="mcExForm">' +
      '<div class="card" style="margin-bottom:14px">' +
      '<label class="field"><span>عنوان الاختبار</span><input id="mcTitle" value="' + esc(e.title) + '" placeholder="مثال: HTML — أساسيات الصفحة"></label>' +
      '<div class="grid g3" style="gap:10px">' +
      '<label class="field"><span>المعرّف (slug)</span><input id="mcSlug" value="' + esc(e.slug) + '" dir="ltr" placeholder="html-basics-1"></label>' +
      '<label class="field"><span>المسار (track)</span><input id="mcTrack" list="mcTracks" value="' + esc(e.track_id) + '" dir="ltr" placeholder="html"></label>' +
      '<label class="field"><span>الدقائق</span><input id="mcMin" type="number" min="1" value="' + (e.minutes || 20) + '"></label></div>' + dl + '</div>' +
      e.questions.map(questionCard).join('') +
      '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:4px 0 18px">' +
      '<button class="btn btn-ghost btn-sm" id="mcAddQ">+ إضافة سؤال</button>' +
      '<button class="btn btn-primary btn-sm" id="mcSave2">حفظ الاختبار</button>' +
      (cur.id ? '<button class="btn btn-ghost btn-sm" id="mcDel" style="color:#f87171;margin-inline-start:auto">حذف الاختبار</button>' : '') +
      '<span id="mcMsg" style="font-size:13px;color:' + (cur.msg.indexOf('✓') >= 0 ? '#4ade80' : '#f87171') + '">' + esc(cur.msg) + '</span></div>' +
      '</div></section>';
    app().innerHTML = html;
    document.getElementById('mcBack').onclick = function () { backToList(); };
    document.getElementById('mcSave').onclick = function () { save(); };
    document.getElementById('mcSave2').onclick = function () { save(); };
    var addQ = document.getElementById('mcAddQ');
    if (addQ) addQ.onclick = function () { collect(); cur.exam.questions.push(blankQuestion()); drawEditor(); };
    var del = document.getElementById('mcDel');
    if (del) del.onclick = function () { removeExam(); };
    document.querySelectorAll('[data-qdel]').forEach(function (b) {
      b.onclick = function () { collect(); cur.exam.questions.splice(Number(b.dataset.qdel), 1); if (!cur.exam.questions.length) cur.exam.questions.push(blankQuestion()); drawEditor(); };
    });
    document.querySelectorAll('[data-qup]').forEach(function (b) {
      b.onclick = function () { moveQ(Number(b.dataset.qup), -1); };
    });
    document.querySelectorAll('[data-qdn]').forEach(function (b) {
      b.onclick = function () { moveQ(Number(b.dataset.qdn), 1); };
    });
    document.querySelectorAll('[data-optadd]').forEach(function (b) {
      b.onclick = function () {
        collect();
        var q = cur.exam.questions[Number(b.dataset.optadd)];
        if (q.options.length >= 8) { cur.msg = 'الحد الأقصى ٨ اختيارات للسؤال.'; drawEditor(); return; }
        q.options.push('');
        drawEditor();
      };
    });
    document.querySelectorAll('[data-optdel]').forEach(function (b) {
      b.onclick = function () {
        collect();
        var parts = b.dataset.optdel.split(':');
        var q = cur.exam.questions[Number(parts[0])];
        if (!q || q.options.length <= 2) { cur.msg = 'السؤال لازم يكون فيه اختيارين على الأقل.'; drawEditor(); return; }
        q.options.splice(Number(parts[1]), 1);
        if (q.correct_index >= q.options.length) q.correct_index = 0;
        drawEditor();
      };
    });
    var title = document.getElementById('mcTitle');
    var slug = document.getElementById('mcSlug');
    if (title && slug) title.onblur = function () { if (!slug.value.trim() && title.value.trim()) slug.value = slugify(title.value); };
  }

  function questionCard(q, i) {
    return '<div class="card" data-q="' + i + '" style="margin-bottom:12px">' +
      '<div style="display:flex;gap:8px;align-items:center;margin-bottom:8px;flex-wrap:wrap">' +
      '<b style="font-size:14px">سؤال ' + (i + 1) + '</b>' +
      '<span class="crumb">اختار الإجابة الصح بالدايرة</span>' +
      '<span style="margin-inline-start:auto;display:flex;gap:6px">' +
      '<button class="btn btn-ghost btn-sm" data-qup="' + i + '" title="فوق">↑</button>' +
      '<button class="btn btn-ghost btn-sm" data-qdn="' + i + '" title="تحت">↓</button>' +
      '<button class="btn btn-ghost btn-sm" data-qdel="' + i + '" style="color:#f87171">حذف</button></span></div>' +
      '<label class="field"><span>نص السؤال</span><textarea data-qtext rows="2" style="width:100%;background:#0a0a14;border:1px solid var(--line);border-radius:10px;padding:10px;color:#eee;font-family:inherit">' + esc(q.text) + '</textarea></label>' +
      '<div style="margin:10px 0 4px;font-size:12.5px;color:var(--muted)">الاختيارات</div>' +
      q.options.map(function (o, k) {
        return '<div style="display:flex;gap:8px;align-items:center;margin-bottom:6px">' +
          '<input type="radio" name="correct_' + i + '" data-opt="' + k + '" ' + (k === q.correct_index ? 'checked' : '') + ' title="الإجابة الصح">' +
          '<input data-optval="' + k + '" value="' + esc(o) + '" dir="auto" style="flex:1;background:#0a0a14;border:1px solid var(--line);border-radius:9px;padding:8px;color:#eee">' +
          '<button class="btn btn-ghost btn-sm" data-optdel="' + i + ':' + k + '" title="احذف الاختيار">✕</button></div>';
      }).join('') +
      '<button class="btn btn-ghost btn-sm" data-optadd="' + i + '">+ اختيار</button>' +
      '<label class="field" style="margin-top:10px"><span>شرح الإجابة (يظهر للطالب بعد التسليم)</span>' +
      '<textarea data-qexp rows="2" style="width:100%;background:#0a0a14;border:1px solid var(--line);border-radius:10px;padding:10px;color:#eee;font-family:inherit">' + esc(q.explain) + '</textarea></label></div>';
  }

  function moveQ(i, dir) {
    collect();
    var j = i + dir;
    if (j < 0 || j >= cur.exam.questions.length) return;
    var q = cur.exam.questions[i];
    cur.exam.questions[i] = cur.exam.questions[j];
    cur.exam.questions[j] = q;
    drawEditor();
  }

  function validate(e) {
    if (!String(e.title || '').trim()) return 'اكتب عنوان الاختبار.';
    if (!String(e.slug || '').trim()) return 'اكتب معرّف الاختبار (slug) بالإنجليزي.';
    if (!/^[a-z0-9][a-z0-9-]*$/.test(e.slug)) return 'المعرّف لازم حروف إنجليزي صغيرة وأرقام وشرطات بس.';
    if (!e.questions.length) return 'الاختبار لازم يكون فيه سؤال واحد على الأقل.';
    for (var i = 0; i < e.questions.length; i++) {
      var q = e.questions[i];
      if (!String(q.text || '').trim()) return 'سؤال ' + (i + 1) + ': اكتب نص السؤال.';
      var opts = (q.options || []).map(function (o) { return String(o || '').trim(); });
      var filled = opts.filter(function (o) { return o; });
      if (opts.length < 2) return 'سؤال ' + (i + 1) + ': لازم اختيارين على الأقل.';
      if (filled.length !== opts.length) return 'سؤال ' + (i + 1) + ': فيه اختيار فاضي — اكتبه أو احذفه.';
      if (q.correct_index < 0 || q.correct_index >= opts.length) return 'سؤال ' + (i + 1) + ': حدّد الإجابة الصح.';
      var same = opts.filter(function (o) { return o === opts[q.correct_index]; }).length;
      if (same > 1) return 'سؤال ' + (i + 1) + ': فيه اختيارين بنفس النص — خليهم مختلفين.';
    }
    return '';
  }

  async function save() {
    collect();
    if (cur.busy) return;
    var e = cur.exam;
    e.questions = e.questions.map(function (q) {
      return { text: String(q.text || '').trim(), options: q.options.map(function (o) { return String(o || '').trim(); }), correct_index: q.correct_index, explain: String(q.explain || '').trim() };
    });
    var bad = validate(e);
    if (bad) { cur.msg = bad; drawEditor(); return; }
    cur.busy = true;
    cur.msg = 'بحفظ…';
    drawEditor();
    var body = { slug: e.slug, title: e.title.trim(), track_id: e.track_id || null, minutes: Number(e.minutes) || 20, questions: e.questions };
    try {
      if (cur.id) {
        await api('/admin/exams/' + encodeURIComponent(cur.id), { method: 'PATCH', body: body });
        cur.msg = '✓ اتحفظ — التعديل ظاهر للطلاب.';
      } else {
        var r = await api('/admin/exams', { method: 'POST', body: body });
        var created = (r && (r.exam && r.exam.id)) || (r && r.id) || '';
        if (created) cur.id = created;
        cur.msg = '✓ الاختبار اتعمل ونشر — ظاهر للطلاب دلوقتي.';
      }
    } catch (err) {
      cur.msg = 'مش قادر أحفظ: ' + (err.code === 'slug_taken' ? 'المعرّف ده مستخدم قبل كده' : (err.message || ''));
    }
    cur.busy = false;
    drawEditor();
  }

  async function removeExam() {
    if (!cur || !cur.id) return;
    if (!confirm('حذف الاختبار ده نهائي؟ الطلاب مش هيشوفوه تاني.')) return;
    cur.busy = true;
    try {
      await api('/admin/exams/' + encodeURIComponent(cur.id), { method: 'DELETE' });
      cur = null;
      backToList();
      return;
    } catch (e) {
      cur.busy = false;
      cur.msg = 'مش قادر أحذف: ' + (e.message || '');
      drawEditor();
    }
  }

  function backToList() {
    cur = null;
    mountedAt = 0;
    location.hash = '#/admin-content?r=' + Date.now();
    var tries = 0;
    var t = setInterval(function () {
      tries++;
      var tabBtn = document.querySelector('[data-tab="exams"]');
      if (tabBtn && !/btn-primary/.test(tabBtn.className)) tabBtn.click();
      paintList();
      if (document.getElementById('mcExamBar') || tries > 30) clearInterval(t);
    }, 200);
  }

  /* ---------------- mounting ---------------- */
  function tick() { if (cur && !document.getElementById('mcExForm')) cur = null;
    if (cur) return;
    paintList();
  }
  window.addEventListener('hashchange', function () { setTimeout(tick, 500); setTimeout(tick, 1400); });
  setInterval(tick, 900);
  window.__mcExamEditor = { open: openEditor, list: paintList };
})();
