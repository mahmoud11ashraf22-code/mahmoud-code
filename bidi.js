/* MAHMOUD CODE — bidi polish: isolate Latin runs inside Arabic text */
(function () {
  var RX = /[A-Za-z][A-Za-z0-9@._'+#-]*(?:[ \t]+[A-Za-z][A-Za-z0-9@._'+#-]*)*/g;
  var SKIP = { CODE: 1, PRE: 1, SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, BDI: 1, BDO: 1, KBD: 1, SAMP: 1 };
  var seen = new WeakSet();
  var obs = null, timer = null;

  function hasArabic(s) { return /[\u0600-\u06FF]/.test(s); }

  function wrapTextNode(tn) {
    if (seen.has(tn)) return;
    var p = tn.parentNode;
    if (!p || SKIP[p.nodeName]) return;
    if (p.closest && p.closest('pre, code, script, style, textarea, bdi, [dir="ltr"]')) return;
    var text = tn.nodeValue;
    if (!text || text.length < 3) return;
    if (!hasArabic(text)) return;
    RX.lastIndex = 0;
    var m = RX.exec(text);
    if (!m) return;
    seen.add(tn);
    var frag = document.createDocumentFragment();
    var i = 0;
    RX.lastIndex = 0;
    while ((m = RX.exec(text))) {
      if (m.index > i) frag.appendChild(document.createTextNode(text.slice(i, m.index)));
      var b = document.createElement('bdi');
      b.setAttribute('dir', 'ltr');
      b.textContent = m[0];
      frag.appendChild(b);
      i = m.index + m[0].length;
    }
    if (i < text.length) frag.appendChild(document.createTextNode(text.slice(i)));
    p.replaceChild(frag, tn);
  }

  function scan(root) {
    if (!root) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var batch = [];
    var n;
    while ((n = walker.nextNode())) batch.push(n);
    batch.forEach(wrapTextNode);
  }

  function run() {
    if (obs) obs.disconnect();
    try { scan(document.getElementById('app') || document.body); } catch (e) {}
    if (obs) obs.observe(document.getElementById('app') || document.body, { childList: true, subtree: true, characterData: true });
  }

  function schedule() {
    if (timer) return;
    timer = setTimeout(function () { timer = null; run(); }, 200);
  }

  function start() {
    var root = document.getElementById('app') || document.body;
    if (!root) { setTimeout(start, 300); return; }
    obs = new MutationObserver(schedule);
    obs.observe(root, { childList: true, subtree: true, characterData: true });
    run();
  }

  window.addEventListener('hashchange', function () { setTimeout(schedule, 350); setTimeout(schedule, 1400); });
  setTimeout(start, 500);
  setTimeout(schedule, 2500);
})();
