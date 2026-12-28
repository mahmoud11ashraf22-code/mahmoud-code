/* MAHMOUD CODE — lesson page chrome: collapsible lessons drawer + prev/next bar */
(function () {
  var API = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1';
  var prog = null, busy = false;

  function token() { try { return localStorage.getItem('mcode.token') || ''; } catch (e) { return ''; } }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function hash() { return (location.hash || '#/').slice(2); }
  function lessonId() { var h = hash(); return h.indexOf('lesson/') === 0 ? decodeURIComponent(h.slice(7).split('?')[0]) : ''; }
  function findLesson(id) {
    var ts = window.CURRICULUM || [];
    for (var i = 0; i < ts.length; i++) {
      var ls = ts[i].lessons || [];
      for (var k = 0; k < ls.length; k++) if (ls[k].id === id) return { track: ts[i], idx: k, lessons: ls };
    }
    return null;
  }
  function stateOf(id) {
    var p = prog && prog[id];
    if (p && p.status === 'completed') return ['مكتمل', '#4ade80'];
    if (p && (p.status === 'started' || p.attempts)) return ['قيد التعلم', '#fbbf24'];
    return ['لسه ما بدأش', '#9aa0b5'];
  }

  (function css() {
    var st = document.createElement('style');
    st.textContent = '#mcLessonsBar{position:sticky;bottom:0;z-index:40;display:flex;gap:8px;flex-wrap:wrap;align-items:center;' +
      'padding:10px 12px;margin-top:18px;border-top:1px solid var(--line);background:rgba(8,8,16,.92);backdrop-filter:blur(8px);border-radius:14px}' +
      '#mcLessonsDrawer{position:fixed;inset:0;z-index:80;display:none;background:rgba(4,4,10,.72)}' +
      '#mcLessonsDrawer.on{display:block}' +
      '#mcLessonsDrawer .box{position:absolute;inset-inline-start:0;top:0;bottom:0;width:min(88vw,360px);overflow:auto;' +
      'background:#0b0b16;border-inline-end:1px solid var(--line);padding:14px}' +
      '#mcLessonsDrawer a{display:flex;gap:8px;align-items:center;padding:9px 0;border-top:1px solid var(--line);text-decoration:none;color:inherit;font-size:13.5px}';
    document.head.appendChild(st);
  })();

  async function load() {
    if (prog || busy || !token()) return;
    busy = true;
    try { prog = (await (await fetch(API + '/me/progress', { headers: { authorization: 'Bearer ' + token() } })).json()).lessons || {}; } catch (e) { prog = {}; }
    busy = false;
  }

  function drawer(found, current) {
    var d = document.getElementById('mcLessonsDrawer');
    if (d) d.remove();
    var box = document.createElement('div');
    box.id = 'mcLessonsDrawer';
    box.innerHTML = '<div class="box"><div style="display:flex;gap:8px;align-items:center;justify-content:space-between;margin-bottom:8px">' +
      '<div><div class="crumb">دروس المسار</div><div style="font-weight:800">' + esc(found.track.title || '') + '</div></div>' +
      '<button class="btn btn-ghost btn-sm" id="mcDrawerClose">إغلاق</button></div>' +
      found.lessons.map(function (l, k) {
        var s = stateOf(l.id);
        var cur = l.id === current;
        return '<a href="#/lesson/' + esc(l.id) + '"' + (cur ? ' style="background:rgba(124,92,255,.16);border-radius:10px;padding-inline:8px"' : '') + '>' +
          '<span class="crumb" style="min-width:22px">' + (k + 1) + '</span>' +
          '<span style="flex:1">' + esc(l.title || l.id) + '</span>' +
          '<span style="color:' + s[1] + ';font-size:12px">' + s[0] + '</span></a>';
      }).join('') + '</div>';
    document.body.appendChild(box);
    box.classList.add('on');
    box.querySelector('#mcDrawerClose').onclick = function () { box.remove(); };
    box.onclick = function (ev) { if (ev.target === box) box.remove(); };
  }

  function bar(found, current) {
    var old = document.getElementById('mcLessonsBar');
    if (old) old.remove();
    var i = found.lessons.findIndex(function (l) { return l.id === current; });
    var prev = i > 0 ? found.lessons[i - 1] : null;
    var next = i >= 0 && i < found.lessons.length - 1 ? found.lessons[i + 1] : null;
    var el = document.createElement('div');
    el.id = 'mcLessonsBar';
    el.innerHTML = '<button class="btn btn-ghost btn-sm" id="mcDrawerOpen">دروس المسار (' + (i + 1) + '/' + found.lessons.length + ')</button>' +
      '<div style="flex:1"></div>' +
      (prev ? '<a class="btn btn-ghost btn-sm" href="#/lesson/' + esc(prev.id) + '">السابق</a>' : '') +
      (next ? '<a class="btn btn-primary btn-sm" href="#/lesson/' + esc(next.id) + '">الدرس التالي</a>'
            : '<a class="btn btn-primary btn-sm" href="#/track/' + esc(found.track.id) + '">خلصت — رجوع للمسار</a>');
    var a = document.getElementById('app');
    if (!a) return;
    a.appendChild(el);
    el.querySelector('#mcDrawerOpen').onclick = function () { drawer(found, current); };
  }

  function run() {
    var id = lessonId();
    if (!id) return;
    var found = findLesson(id);
    if (!found) return;
    bar(found, id);
    load().then(function () { if (lessonId() === id) bar(found, id); });
  }

  window.addEventListener('hashchange', function () { setTimeout(run, 400); setTimeout(run, 1400); });
  setTimeout(run, 1000);
})();
