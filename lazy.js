/* MAHMOUD CODE — module 19: on-demand route chunks (keeps first paint light) */
(function () {
  var V = '?v=mc17a6';
  var MAP = {
    codereview: ['reviewer.js'],
    card: ['extras2.js'], 'vs-ai': ['extras2.js'],
    daily: ['daily.js'],
    smart: ['phase3.js'], 'track-quiz': ['phase3.js'],
    center: ['control.js'],
    skills: ['skills.js'],
    pricing: ['pay.js', 'wallet.js'], pay: ['pay.js'], 'admin-pay': ['admin-pay.js'],
    projects: ['reviewer.js', 'projects.js'],
    achievements: ['phase4.js'],
    profile: ['identity.js'], u: ['identity.js'],
    followers: ['community.js'], following: ['community.js'], group: ['community.js'], groups: ['community.js'], room: ['community.js'],
    career: ['career.js'], cv: ['career.js'], interview: ['career.js'],
    'class': ['classroom.js'], classroom: ['classroom.js'],
    wallet: ['wallet.js'], 'admin-wallet': ['wallet.js'],
    insights: ['phase5.js'], 'admin-tools': ['phase5.js'], 'admin-content': ['admin-content.js'],
    gigs: ['gigs.js'], gig: ['gigs.js'], 'my-applications': ['gigs.js'], 'my-reviews': ['gigs.js'], staff: ['gigs.js']
  };
  var state = {}; window.__mcWalletPrefetch = null; (function () { var t = ''; try { t = localStorage.getItem('mcode.token') || ''; } catch (e) { return; } if (!t) return; var url = 'https://mahmoud-code-api.mahmoud11ashraf2.workers.dev/v1/me/wallet'; var p = fetch(url, { headers: { authorization: 'Bearer ' + t } }).then(function (r) { return r.json().then(function (j) { if (!r.ok || (j && j.ok === false)) { var e = new Error('HTTP ' + r.status); e.status = r.status; throw e; } return j; }); }); p.catch(function () { }); window.__mcWalletPrefetch = p; })();
  function curPage() { return (location.hash || '#/').slice(2).split('?')[0].split('/')[0]; }
  function inject(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = src + V; s.async = false;
      s.onload = function () { res(); };
      s.onerror = function () { rej(new Error(src)); };
      document.body.appendChild(s);
    });
  }
  function render(p) {
    var a = document.getElementById('app'), fn = window.__mcRoutes && window.__mcRoutes[p];
    if (!a || !fn) return false;
    a.dataset.mcPage = '';
    try { fn(); } catch (e) { console.warn('[lazy]', p, e); }
    a.dataset.mcPage = p;
    return true;
  }
  function fail(p) {
    var a = document.getElementById('app');
    if (!a || curPage() !== p) return;
    a.innerHTML = '<div style="max-width:520px;margin:60px auto;padding:26px;text-align:center;border:1px solid #2a3350;border-radius:14px">' +
      '<p style="margin:0 0 14px;font-size:15px">مش قادر أحمّل الصفحة دي. اتأكد من اتصال النت وجرب تاني.</p>' +
      '<button id="lzRetry" style="padding:9px 18px;border-radius:9px;border:0;background:#3b82f6;color:#fff;font:inherit;cursor:pointer">حاول تاني</button></div>';
    var b = document.getElementById('lzRetry');
    if (b) b.onclick = function () { state[p] = ''; load(p); };
  }
  function load(p) {
    if (!MAP[p] || state[p] === 'loading' || state[p] === 'done') return;
    state[p] = 'loading';
    var files = MAP[p].slice();
    (function next() {
      if (!files.length) {
        state[p] = 'done';
        if (curPage() === p) render(p);
        return;
      }
      inject(files.shift()).then(next).catch(function () { state[p] = 'failed'; fail(p); });
    })();
  }

  /* compact header on desktop + hide QA account name */
  (function () {
    var css = '@media(min-width:901px){header{flex-wrap:nowrap;max-width:100%;overflow:hidden}.mainnav{flex-wrap:nowrap;gap:2px;min-width:0;flex:1 1 auto;overflow-x:auto;scrollbar-width:none}.mainnav::-webkit-scrollbar{display:none}.mainnav a{padding:6px 9px;font-size:12.5px;white-space:nowrap}.topstats{gap:6px;flex:0 0 auto}.topstats .chip{padding:5px 9px;font-size:12.5px}.chip-user b{max-width:88px}}' +
      'html,body{max-width:100%;overflow-x:hidden}' +
      '@media(min-width:901px){.mainnav a[href="#/map"],.mainnav a[href="#/cards"],.mainnav a[href="#/glossary"],.mainnav a[href="#/algo"],.mainnav a[href="#/algorithms"],.mainnav a[data-nav="tools"],.mainnav a[data-tools]{display:none}}';
    var st = document.createElement('style');
    st.textContent = css;
    document.head.appendChild(st);
  })();

  /* header: clear sign-in entry for guests */
  function authToggle() {
    var on = false;
    try { on = !!localStorage.getItem('mcode.token'); } catch (e) {}
    var lb = document.getElementById('loginBtn'), sb = document.getElementById('signupBtn'), cu = document.getElementById('chipUser');
    if (lb) lb.style.display = on ? 'none' : '';
    if (sb) sb.style.display = on ? 'none' : '';
    if (cu) cu.style.display = on ? '' : 'none';
    if (on && cu) {
      var b = cu.querySelector('b');
      var nm = (b && b.textContent) || '';
      if (b && /اختبار|^qa[._]/i.test(nm)) b.textContent = 'حسابي';
    }
  }
  window.__mcAuthToggle = authToggle;
  setTimeout(authToggle, 300);
  setTimeout(authToggle, 1200);
  window.addEventListener('hashchange', function () { setTimeout(authToggle, 300); });
  setInterval(authToggle, 2500);


  /* CodeMirror loads only on the pages that need it, then mounts into the editor already on screen.
     No route re-render: re-rendering #app once CM arrived is what caused the 0.6+ CLS on lesson pages. */
  var CM_BASE = 'https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.16/';
  var CM_URLS = [CM_BASE + 'codemirror.min.css', CM_BASE + 'codemirror.min.js', CM_BASE + 'mode/xml/xml.min.js',
    CM_BASE + 'mode/css/css.min.js', CM_BASE + 'mode/javascript/javascript.min.js', CM_BASE + 'mode/python/python.min.js',
    CM_BASE + 'addon/edit/closebrackets.min.js', CM_BASE + 'addon/edit/matchbrackets.min.js'];
  var cmP = null;
  function addAsset(u) {
    return new Promise(function (res) {
      var el;
      if (/\.css$/.test(u)) { el = document.createElement('link'); el.rel = 'stylesheet'; el.href = u; }
      else { el = document.createElement('script'); el.src = u; el.async = false; }
      el.onload = function () { res(); };
      el.onerror = function () { res(); };
      (el.tagName === 'LINK' ? document.head : document.body).appendChild(el);
    });
  }
  function loadCM() {
    if (window.CodeMirror) { try { window.__mcMountCM && window.__mcMountCM(); } catch (e) { } return Promise.resolve(); }
    if (cmP) return cmP;
    cmP = CM_URLS.reduce(function (chain, u) { return chain.then(function () { return addAsset(u); }); }, Promise.resolve())
      .then(function () { try { window.__mcMountCM && window.__mcMountCM(); } catch (e) { } });
    return cmP;
  }
  window.__mcLoadCM = loadCM;
  function cmRoute() {
    /* only the classic lesson editor uses CodeMirror: scenes pages and the playground do not */
    if (document.getElementById('editor')) loadCM();
  }
  window.addEventListener('hashchange', cmRoute);
  setTimeout(cmRoute, 300);

  window.__mcLazy = {
    needs: function (p) { return !!MAP[p] && state[p] !== 'done' && state[p] !== 'loading'; },
    load: load,
    render: render,
    state: state
  };
})();
