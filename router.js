/* MAHMOUD CODE — unified route keeper for feature-chunk routes */
(function () {
  window.__mcRoutes = window.__mcRoutes || {};
  window.mcRoute = function (page, fn) { window.__mcRoutes[page] = fn; };
  window.mcRole = function () { try { var u = JSON.parse(localStorage.getItem('mcode.user') || 'null'); return (u && u.role) || ''; } catch (e) { return ''; } };
  window.mcStaff = function () { var r = window.mcRole(); return r === 'admin' || r === 'teacher'; };
  function curPage() { return (location.hash || '#/').slice(2).split('?')[0].split('/')[0]; }
  function app() { return document.getElementById('app'); }
  function looksHome() {
    var a = app();
    return !!a && (a.innerText || '').indexOf('ابدأ من الصفر') >= 0 && (a.innerText || '').indexOf('درس ومشروع') >= 0;
  }
  /* a fresh #app per navigation: any render still in flight keeps writing into the
     detached node, so a slow page can never paint over the route you just opened */
  function freshApp() {
    var a = app();
    if (!a || !a.parentNode) return a;
    var n = document.createElement('main');
    n.id = 'app';
    n.className = a.className;
    n.dataset.mcPage = '';
    a.id = 'app-stale';
    a.parentNode.replaceChild(n, a);
    return n;
  }
  function keep() {
    var p = curPage(), a = app();
    if (!a) return;
    if (window.__mcLazy && window.__mcLazy.needs(p)) { window.__mcLazy.load(p); return; }
    var fn = window.__mcRoutes[p];
    if (!fn) return;
    if (a.dataset.mcPage === p && !looksHome()) return;
    if (a.dataset.mcPage && a.dataset.mcPage !== p) a = freshApp();
    a.dataset.mcPage = p;
    try { fn(); } catch (e) { /* let the chunk's own handler surface errors */ }
    a.dataset.mcPage = p;
  }
  window.addEventListener('hashchange', function () { freshApp(); setTimeout(keep, 60); });
  setTimeout(keep, 300);
  setInterval(keep, 700);
})();
